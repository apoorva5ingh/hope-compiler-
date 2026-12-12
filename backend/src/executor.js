// © 2026 Apoorva Deep Singh. All rights reserved. HOPE is original work created by Apoorva Deep Singh.
import {cfg,HttpError} from './config.js';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export const encode=s=>Buffer.from(s,'utf8').toString('base64');
export const decode=s=>typeof s==='string'?Buffer.from(s,'base64').subarray(0,100000).toString('utf8'):'';
export const normalize=r=>({status:{id:r.status?.id??0,description:r.status?.description||'Unknown'},stdout:decode(r.stdout),stderr:decode(r.stderr),compileOutput:decode(r.compile_output),message:decode(r.message),time:r.time??null,memory:r.memory??null});
export const executorReady=()=>cfg.executor==='selfhost'||Boolean(cfg.rapidKey);
class Judge0 {
 cache=[];expiry=0;pending=null;
 async request(path,options={}){if(!executorReady())throw new HttpError(503,'Execution engine is not configured. Add the Judge0 API key.');
 const headers={'Accept':'application/json','Content-Type':'application/json'};
 if(cfg.executor==='rapidapi'){headers['X-RapidAPI-Key']=cfg.rapidKey;headers['X-RapidAPI-Host']=cfg.rapidHost;}
 else {if(cfg.judgeAuth)headers['X-Auth-Token']=cfg.judgeAuth;if(cfg.judgeUser)headers['X-Auth-User']=cfg.judgeUser;}
 let res;try{res=await fetch(cfg.judgeUrl+path,{...options,headers,signal:AbortSignal.timeout(8000),redirect:'error'});}catch{throw new HttpError(502,'Execution engine unavailable or timed out.');}
 if(!res.ok){if(res.status===429)throw new HttpError(429,'Execution provider quota exceeded.');if([401,403].includes(res.status))throw new HttpError(503,'Execution provider credentials or subscription rejected.');throw new HttpError(502,`Execution provider returned HTTP ${res.status}.`);}
 try{return await res.json();}catch{throw new HttpError(502,'Invalid execution provider response.');}}
 async languages(){if(this.cache.length&&Date.now()<this.expiry)return this.cache;if(!this.pending){this.pending=this.request('/languages').then(rows=>{if(!Array.isArray(rows))throw new HttpError(502,'Invalid language list.');this.cache=rows.filter(x=>Number.isInteger(x.id)&&typeof x.name==='string'&&!x.is_archived).map(x=>({id:x.id,name:x.name}));this.expiry=Date.now()+3600000;return this.cache;}).catch(e=>{if(this.cache.length)return this.cache;throw e;}).finally(()=>{this.pending=null;});}return this.pending;}
 async run({languageId,code,stdin}){const created=await this.request('/submissions?base64_encoded=true&wait=false',{method:'POST',body:JSON.stringify({language_id:languageId,source_code:encode(code),stdin:encode(stdin),cpu_time_limit:3,wall_time_limit:8,memory_limit:128000,enable_network:false})});if(typeof created.token!=='string'||!/^[\w-]{8,100}$/.test(created.token))throw new HttpError(502,'Execution provider did not return a token.');
 const deadline=Date.now()+22000;let delay=800;while(Date.now()<deadline){await sleep(delay);const r=await this.request(`/submissions/${encodeURIComponent(created.token)}?base64_encoded=true&fields=status,stdout,stderr,compile_output,message,time,memory`);if(r.status?.id>2)return normalize(r);delay=Math.min(2500,Math.ceil(delay*1.45));}throw new HttpError(504,'Execution result timed out. The remote job may still finish.');}
}
// Adapter contract: languages() and run({languageId,code,stdin}). Add new engines here.
export const engine=new Judge0();
