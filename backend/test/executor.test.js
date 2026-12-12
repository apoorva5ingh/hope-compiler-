// © 2026 Apoorva Deep Singh. All rights reserved. HOPE is original work created by Apoorva Deep Singh.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {encode,decode,normalize} from '../src/executor.js';
test('base64 preserves Unicode input',()=>assert.equal(decode(encode('Hello, 世界\n')),'Hello, 世界\n'));
test('normalizes accepted execution',()=>assert.deepEqual(normalize({status:{id:3,description:'Accepted'},stdout:encode('ok'),time:'0.01',memory:123}),{status:{id:3,description:'Accepted'},stdout:'ok',stderr:'',compileOutput:'',message:'',time:'0.01',memory:123}));
test('normalizes compile errors without stdout',()=>assert.equal(normalize({status:{id:6,description:'Compilation Error'},compile_output:encode('error')}).compileOutput,'error'));
test('output bounded',()=>assert.equal(decode(encode('x'.repeat(120000))).length,100000));
