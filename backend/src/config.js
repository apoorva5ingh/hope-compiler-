// © 2026 Apoorva Deep Singh. All rights reserved. HOPE is original work created by Apoorva Deep Singh.
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
dotenv.config({path:fileURLToPath(new URL('../../.env',import.meta.url)),quiet:true});
const e=process.env;
const production=e.NODE_ENV==='production';
const origin = v => new URL(v).origin;
const publicUrl=origin(e.PUBLIC_URL||e.RENDER_EXTERNAL_URL||'http://localhost:3001');
const frontendUrl=origin(e.FRONTEND_URL||publicUrl);
const jwtSecret=e.JWT_SECRET || ((!e.GITHUB_CLIENT_ID&&!e.GITHUB_CLIENT_SECRET&&!e.GOOGLE_CLIENT_ID&&!e.GOOGLE_CLIENT_SECRET)||!production?randomBytes(32).toString('hex'):'');
if(jwtSecret.length<32) throw new Error('JWT_SECRET must contain at least 32 characters');
const encryptionKey=e.LEETCODE_ENCRYPTION_KEY||'';
const allowSession=e.ALLOW_LEETCODE_SESSION==='true';
if(allowSession&&!/^[a-f0-9]{64}$/i.test(encryptionKey)) throw new Error('LEETCODE_ENCRYPTION_KEY must be 64 hex characters');
const executor=e.EXECUTOR||'rapidapi';
if(!['rapidapi','selfhost'].includes(executor)) throw new Error('Unsupported EXECUTOR');
const integer=(v,d,min,max)=>{const n=Number(v||d);if(!Number.isInteger(n)||n<min||n>max)throw new Error('Invalid numeric configuration');return n;};
export const cfg={production,publicUrl,frontendUrl,jwtSecret,encryptionKey,allowSession,executor,
 port:integer(e.PORT,3001,1,65535),trustProxy:integer(e.TRUST_PROXY,0,0,5),
 origins:new Set([publicUrl,frontendUrl,...(e.CORS_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean).map(origin)]),
 databaseUrl:e.DATABASE_URL,judgeUrl:(e.JUDGE0_URL||'https://judge0-ce.p.rapidapi.com').replace(/\/$/,''),
 rapidKey:e.JUDGE0_RAPIDAPI_KEY,rapidHost:e.JUDGE0_RAPIDAPI_HOST||'judge0-ce.p.rapidapi.com',judgeAuth:e.JUDGE0_AUTH_TOKEN,judgeUser:e.JUDGE0_USER_TOKEN,
 googleId:e.GOOGLE_CLIENT_ID,googleSecret:e.GOOGLE_CLIENT_SECRET,githubId:e.GITHUB_CLIENT_ID,githubSecret:e.GITHUB_CLIENT_SECRET,dailyLimit:integer(e.DAILY_RUN_LIMIT,100,1,100000),guestLimit:integer(e.GUEST_RUNS_PER_MINUTE,4,1,60)};
export class HttpError extends Error {constructor(status,message){super(message);this.status=status;}}
