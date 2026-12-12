// © 2026 Apoorva Deep Singh. All rights reserved. HOPE is original work created by Apoorva Deep Singh.
import jwt from 'jsonwebtoken';
import {createHash,randomBytes,timingSafeEqual} from 'node:crypto';
import {cfg,HttpError} from './config.js';
import {db} from './db.js';
const cookie={httpOnly:true,secure:cfg.production,sameSite:'lax',path:'/'};
const tokenOptions={algorithm:'HS256',issuer:'hope',audience:'hope-web'};
function sign(data,expiresIn){return jwt.sign(data,cfg.jwtSecret,{...tokenOptions,expiresIn});}
function verify(token){return jwt.verify(token,cfg.jwtSecret,{algorithms:['HS256'],issuer:'hope',audience:'hope-web'});}
export function readUser(req,_res,next){try{const d=verify(req.cookies.hope_session);if(d.kind==='session'&&/^\d+$/.test(d.sub))req.userId=d.sub;}catch{/* Anonymous session. */}next();}
export function requireUser(req,_res,next){if(!req.userId)return next(new HttpError(401,'Sign in with GitHub first.'));next();}
const rand=()=>randomBytes(32).toString('base64url');
const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const callback=()=>`${cfg.publicUrl}/api/auth/github/callback`;
export function startGithub(_req,res){if(!cfg.githubId||!cfg.githubSecret)throw new HttpError(503,'GitHub login is not configured.');db();const state=rand(),verifier=rand();res.cookie('hope_oauth',sign({kind:'oauth',state,verifier},'10m'),{...cookie,maxAge:600000});const q=new URLSearchParams({client_id:cfg.githubId,redirect_uri:callback(),scope:'read:user',state,code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256'});res.redirect('https://github.com/login/oauth/authorize?'+q);}
export async function finishGithub(req,res){let data;try{data=verify(req.cookies.hope_oauth);}catch{throw new HttpError(400,'OAuth session expired. Start login again.');}res.clearCookie('hope_oauth',cookie);if(data.kind!=='oauth'||!equal(data.state,req.query.state)||typeof req.query.code!=='string')throw new HttpError(400,'Invalid OAuth callback.');
 const result=await fetch('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify({client_id:cfg.githubId,client_secret:cfg.githubSecret,code:req.query.code,redirect_uri:callback(),code_verifier:data.verifier}),signal:AbortSignal.timeout(8000),redirect:'error'});const t=await result.json();if(!result.ok||!t.access_token)throw new HttpError(502,'GitHub authorization failed.');
 const p=await fetch('https://api.github.com/user',{headers:{Accept:'application/vnd.github+json',Authorization:`Bearer ${t.access_token}`,'User-Agent':'HOPE'},signal:AbortSignal.timeout(8000),redirect:'error'});const u=await p.json();if(!p.ok||!u.id||!u.login)throw new HttpError(502,'GitHub profile request failed.');
 const row=(await db().query(`INSERT INTO users(github_id,username,avatar) VALUES ($1,$2,$3) ON CONFLICT(github_id) DO UPDATE SET username=excluded.username,avatar=excluded.avatar RETURNING id`,[String(u.id),u.login,u.avatar_url||null])).rows[0];res.cookie('hope_session',sign({kind:'session',sub:String(row.id)},'7d'),{...cookie,maxAge:604800000});res.redirect(cfg.production?cfg.publicUrl:cfg.frontendUrl);}
export function logout(_req,res){res.clearCookie('hope_session',cookie);res.json({ok:true});}
