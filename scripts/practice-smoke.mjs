// © 2026 Apoorva Deep Singh. All rights reserved.
import {spawn} from 'node:child_process';
const port=39181, root='http://127.0.0.1:'+port;
const child=spawn(process.execPath,['backend/src/server.js'],{env:{...process.env,PORT:String(port),EXECUTOR:'selfhost',JUDGE0_URL:'https://ce.judge0.com',DAILY_RUN_LIMIT:'2'},stdio:'inherit'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(path){const res=await fetch(root+'/api'+path,{signal:AbortSignal.timeout(55000)});const data=await res.json();if(!res.ok)throw Error(path+': '+res.status+' '+data.error);return data;}
let failed=false;
try{for(let i=0;i<20;i++){try{await get('/health');break;}catch(e){if(i===19)throw e;await sleep(500);}}
for(const [name,test] of [['Daily challenge',async()=>{const d=await get('/practice/daily');if(!d.problem?.titleSlug||!d.date)throw Error('Missing daily data');console.log('Daily:',d.date,d.problem.titleSlug);}],['Public profile',async()=>{const p=await get('/practice/profile/lee215');if(!p.username)throw Error('Missing public profile');}],['Execution engine',async()=>{const ls=await get('/languages');if(!ls.length)throw Error('No languages');const l=ls.find(x=>/^Python/i.test(x.name)&&!/Python\s*\(2/i.test(x.name));if(!l)throw Error('Python unavailable');const p=await get('/practice/problem/two-sum');if(!p.examples?.length)throw Error('No sample');const response=await fetch(root+'/api/practice/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:'two-sum',languageId:l.id,code:'class Solution:\n    def twoSum(self, nums, target):\n        for i in range(len(nums)):\n            for j in range(i+1,len(nums)):\n                if nums[i]+nums[j]==target: return [i,j]',args:p.examples[0].args,sample:0}),signal:AbortSignal.timeout(60000)});const d=await response.json();if(!response.ok||d.verdict!=='Sample passed')throw Error(JSON.stringify(d));}]]){
try{await test();console.log('PASS '+name);}catch(e){failed=true;console.error('FAIL '+name+': '+e.message);}}
}finally{child.kill('SIGTERM');if(failed)process.exitCode=1;}
