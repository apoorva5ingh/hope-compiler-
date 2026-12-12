// © 2026 Apoorva Deep Singh. All rights reserved. HOPE is original work created by Apoorva Deep Singh.
export const API_ORIGIN=(import.meta.env.VITE_API_URL||'').replace(/\/$/,'');
export const remote=Boolean(API_ORIGIN&&new URL(API_ORIGIN,location.href).origin!==location.origin);
export const authHome=API_ORIGIN||location.origin;
export async function api(path,options={}){const headers={Accept:'application/json',...(options.body?{'Content-Type':'application/json'}:{})};let res;try{res=await fetch(`${API_ORIGIN}/api${path}`,{...options,headers,credentials:remote?'omit':'same-origin',signal:AbortSignal.timeout(60000)});}catch{throw new Error('Could not reach HOPE API. Check the connection or try again.');}const data=await res.json().catch(()=>null);if(!res.ok||data===null)throw new Error(data?.error||`API returned HTTP ${res.status}.`);return data;}
export const post=(path,data)=>api(path,{method:'POST',body:JSON.stringify(data)});
export const remove=path=>api(path,{method:'DELETE'});
export function getLocal(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
export function putLocal(key,val){try{localStorage.setItem(key,JSON.stringify(val));}catch{/* Storage may be disabled or full. */}}
