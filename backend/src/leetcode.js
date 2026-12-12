// © 2026 Apoorva Deep Singh. All rights reserved. HOPE is original work created by Apoorva Deep Singh.
import {createCipheriv,createDecipheriv,randomBytes} from 'node:crypto';
import {cfg,HttpError} from './config.js';
export function seal(value){const iv=randomBytes(12);const c=createCipheriv('aes-256-gcm',Buffer.from(cfg.encryptionKey,'hex'),iv);const ct=Buffer.concat([c.update(value,'utf8'),c.final()]);return [iv,c.getAuthTag(),ct].map(x=>x.toString('base64url')).join('.');}
export function unseal(value){const [iv,tag,ct]=value.split('.').map(x=>Buffer.from(x,'base64url'));const d=createDecipheriv('aes-256-gcm',Buffer.from(cfg.encryptionKey,'hex'),iv);d.setAuthTag(tag);return Buffer.concat([d.update(ct),d.final()]).toString('utf8');}
export async function gql(query,variables={},session){const headers={'Content-Type':'application/json','Accept':'application/json','Referer':'https://leetcode.com/','Origin':'https://leetcode.com'};if(session)headers.Cookie=`LEETCODE_SESSION=${session}`;let res;try{res=await fetch('https://leetcode.com/graphql/',{method:'POST',headers,body:JSON.stringify({query,variables}),redirect:'error',signal:AbortSignal.timeout(8000)});}catch{throw new HttpError(502,'LeetCode is temporarily unavailable.');}if(!res.ok)throw new HttpError(502,'LeetCode rejected this unofficial API request.');const data=await res.json().catch(()=>null);if(!data?.data||data.errors?.length)throw new HttpError(502,'LeetCode API response changed or access was denied.');return data.data;}
export async function profile(username){const d=await gql(`query Profile($username:String!){matchedUser(username:$username){username profile{realName ranking userAvatar} submitStatsGlobal{acSubmissionNum{difficulty count}}}}`,{username});if(!d.matchedUser)throw new HttpError(404,'LeetCode user not found.');return d.matchedUser;}
export async function verifySession(session,username){const d=await gql('query { userStatus { isSignedIn username } }',{},session);if(!d.userStatus?.isSignedIn||d.userStatus.username?.toLowerCase()!==username.toLowerCase())throw new HttpError(400,'Session could not be verified for this username.');}
export async function problem(slug){const d=await gql(`query Problem($titleSlug:String!){question(titleSlug:$titleSlug){title titleSlug difficulty content isPaidOnly hints topicTags{name slug} metaData exampleTestcases codeSnippets{lang langSlug code}}}`,{titleSlug:slug});if(!d.question)throw new HttpError(404,'Problem not found.');if(d.question.isPaidOnly)throw new HttpError(403,'Premium problems are not available in HOPE.');return d.question;}

let dailyCache=null,dailyPending=null;
export async function daily(){
 const today=new Date().toISOString().slice(0,10);
 if(dailyCache?.date===today&&Date.now()-dailyCache.cachedAt<300000)return dailyCache;
 if(!dailyPending)dailyPending=(async()=>{
 const d=await gql('query Daily{activeDailyCodingChallengeQuestion{date link question{title titleSlug difficulty}}}');
 const q=d.activeDailyCodingChallengeQuestion;if(!q?.question?.titleSlug||q.date!==today)throw new HttpError(502,'The current daily challenge is not available yet.');
 let detail;try{detail=await problem(q.question.titleSlug);}catch(e){if(e.status!==403)throw e;detail={...q.question,isPaidOnly:true,codeSnippets:[],hints:[]};}
 dailyCache={...detail,date:q.date,link:q.link,cachedAt:Date.now()};return dailyCache;
 })().finally(()=>{dailyPending=null;});
 return dailyPending;
}
