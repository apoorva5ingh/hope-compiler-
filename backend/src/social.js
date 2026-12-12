// © 2026 Apoorva Deep Singh. All rights reserved. HOPE is original work created by Apoorva Deep Singh.
import express from 'express';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
import {cfg} from './config.js';
import {pool} from './db.js';
const router=express.Router();
const cookie={httpOnly:true,secure:cfg.production,sameSite:'lax',path:'/'};
const opts={algorithm:'HS256',issuer:'hope-social',audience:'hope-web'};
const sign=(data,ttl)=>jwt.sign(data,cfg.jwtSecret,{...opts,expiresIn:ttl});
function read(token,kind){try{const d=jwt.verify(token,cfg.jwtSecret,{algorithms:['HS256'],issuer:opts.issuer,audience:opts.audience});return d.kind===kind?d:null;}catch{return null;}}
const providers={
 google:{id:cfg.googleId,secret:cfg.googleSecret,authorize:'https://accounts.google.com/o/oauth2/v2/auth',token:'https://oauth2.googleapis.com/token',userinfo:'https://openidconnect.googleapis.com/v1/userinfo',scope:'openid profile'},
 github:{id:cfg.githubId,secret:cfg.githubSecret,authorize:'https://github.com/login/oauth/authorize',token:'https://github.com/login/oauth/access_token',userinfo:'https://api.github.com/user',scope:'read:user'}
};
const get=p=>Object.hasOwn(providers,p)?providers[p]:null;
const enabled=p=>Boolean(p?.id&&p?.secret);
const callback=p=>cfg.publicUrl+'/api/social/'+p+'/callback';
const random=()=>randomBytes(32).toString('base64url');
const same=(a,b)=>typeof a==='string'&&typeof b==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const back=(view,err)=>{const u=new URL(cfg.production?cfg.publicUrl:cfg.frontendUrl);if(view==='compiler')u.searchParams.set('view','compiler');if(err)u.searchParams.set('login_error',err);return u.href;};
const limiter=rateLimit({windowMs:60000,limit:12,standardHeaders:'draft-8',legacyHeaders:false,message:{error:'Too many login requests. Try again shortly.'}});
router.get('/status',(req,res)=>{const s=read(req.cookies.hope_social,'account');res.json({user:s?{id:s.sub,name:s.name,provider:s.provider}:null,providers:{google:enabled(providers.google),github:enabled(providers.github)}});});
router.get('/:provider/start',limiter,(req,res)=>{const key=req.params.provider,p=get(key),view=req.query.view==='compiler'?'compiler':'daily';if(!enabled(p))return res.redirect(back(view,'not_configured'));const state=random(),verifier=random();res.cookie('hope_social_flow',sign({kind:'flow',provider:key,state,verifier,view},'10m'),{...cookie,maxAge:600000});const u=new URL(p.authorize);u.search=new URLSearchParams({client_id:p.id,redirect_uri:callback(key),response_type:'code',scope:p.scope,state,code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256'}).toString();if(key==='google')u.searchParams.set('prompt','select_account');res.redirect(u.href);});
router.get('/:provider/callback',limiter,async(req,res)=>{const key=req.params.provider,p=get(key),flow=read(req.cookies.hope_social_flow,'flow');res.clearCookie('hope_social_flow',cookie);
 if(!enabled(p)||!flow||flow.provider!==key||!same(flow.state,req.query.state))return res.redirect(back(flow?.view,'invalid_session'));
 if(req.query.error||typeof req.query.code!=='string'||!req.query.code)return res.redirect(back(flow.view,'cancelled'));
 try{
 const params=new URLSearchParams({client_id:p.id,client_secret:p.secret,code:req.query.code,grant_type:'authorization_code',redirect_uri:callback(key),code_verifier:flow.verifier});
 const t=await fetch(p.token,{method:'POST',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},body:params,redirect:'error',signal:AbortSignal.timeout(10000)});
 const token=await t.json();if(!t.ok||typeof token.access_token!=='string')throw Error('Token exchange failed');
 const profileResponse=await fetch(p.userinfo,{headers:{Accept:'application/json',Authorization:'Bearer '+token.access_token,'User-Agent':'HOPE'},redirect:'error',signal:AbortSignal.timeout(10000)});const u=await profileResponse.json();
 const subject=key==='google'?u.sub:String(u.id??'');const name=String(key==='google'?(u.name||'Google user'):(u.login||'GitHub user')).slice(0,100);
 if(!profileResponse.ok||typeof subject!=='string'||!/^[A-Za-z0-9_-]{1,200}$/.test(subject))throw Error('Invalid user profile');
 if(pool){const id=key==='github'?subject:'google:'+subject;const row=(await pool.query('INSERT INTO users(github_id,username,avatar) VALUES ($1,$2,NULL) ON CONFLICT(github_id) DO UPDATE SET username=excluded.username RETURNING id',[id,name])).rows[0];res.cookie('hope_session',jwt.sign({kind:'session',sub:String(row.id)},cfg.jwtSecret,{algorithm:'HS256',issuer:'hope',audience:'hope-web',expiresIn:'7d'}),{...cookie,maxAge:604800000});}
 res.cookie('hope_social',sign({kind:'account',sub:key+':'+subject,name,provider:key},'7d'),{...cookie,maxAge:604800000});res.redirect(back(flow.view));
 }catch{return res.redirect(back(flow.view,'provider_error'));}});
router.post('/logout',(_req,res)=>{for(const n of ['hope_social','hope_social_flow','hope_session','hope_oauth','hope_lc_identity','hope_lc_challenge'])res.clearCookie(n,cookie);res.json({ok:true});});
export default router;
