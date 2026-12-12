// © 2026 Apoorva Deep Singh. All rights reserved. HOPE is original work created by Apoorva Deep Singh.
import pg from 'pg';
import {cfg,HttpError} from './config.js';
export const pool=cfg.databaseUrl?new pg.Pool({connectionString:cfg.databaseUrl,max:5,connectionTimeoutMillis:4000,idleTimeoutMillis:10000}):null;
pool?.on('error',()=>console.error('Database connection error'));
export function db(){if(!pool)throw new HttpError(503,'Database is not configured.');return pool;}
export async function init(){if(!pool)return;await pool.query(`
 CREATE TABLE IF NOT EXISTS users(id BIGSERIAL PRIMARY KEY,github_id TEXT UNIQUE NOT NULL,username TEXT NOT NULL,avatar TEXT,leetcode_username TEXT,leetcode_secret TEXT,created_at TIMESTAMPTZ DEFAULT now());
 CREATE TABLE IF NOT EXISTS snippets(id TEXT PRIMARY KEY,user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,language_id INTEGER NOT NULL,language_name TEXT NOT NULL,code TEXT NOT NULL,stdin TEXT NOT NULL,created_at TIMESTAMPTZ DEFAULT now());
 CREATE TABLE IF NOT EXISTS runs(id BIGSERIAL PRIMARY KEY,user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,language_id INTEGER NOT NULL,language_name TEXT NOT NULL,code TEXT NOT NULL,stdin TEXT NOT NULL,result JSONB NOT NULL,created_at TIMESTAMPTZ DEFAULT now());
 CREATE INDEX IF NOT EXISTS runs_user_time ON runs(user_id,created_at DESC);
 CREATE INDEX IF NOT EXISTS snippets_user_time ON snippets(user_id,created_at DESC);
 CREATE TABLE IF NOT EXISTS daily_quota(day DATE PRIMARY KEY,used INTEGER NOT NULL);
 `);}
let day='',used=0;
export async function reserveRun(){if(!pool){const now=new Date().toISOString().slice(0,10);if(day!==now){day=now;used=0;}if(used>=cfg.dailyLimit)throw new HttpError(429,'Daily execution quota reached.');used++;return;}
 const result=await pool.query(`INSERT INTO daily_quota(day,used) VALUES ((now() AT TIME ZONE 'UTC')::date,1) ON CONFLICT(day) DO UPDATE SET used=daily_quota.used+1 WHERE daily_quota.used<$1 RETURNING used`,[cfg.dailyLimit]);if(!result.rowCount)throw new HttpError(429,'Daily execution quota reached.');}
