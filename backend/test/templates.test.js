// © 2026 Apoorva Deep Singh. All rights reserved. HOPE is original work created by Apoorva Deep Singh.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {languageInfo,leetMode} from '../../frontend/src/templates.js';
test('versioned Judge0 runtime names map to nonempty templates',()=>{for(const [name,mode] of [['C (GCC 9.2.0)','c'],['C++ (GCC 9.2.0)','cpp'],['Python (3.8.1)','python'],['C# (Mono 6.6.0.161)','csharp'],['SQL (SQLite 3.27.2)','sql'],['JavaScript (Node.js 12.14.0)','javascript']]){assert.equal(languageInfo(name).mode,mode);assert.ok(languageInfo(name).code);}});
test('unknown runtime uses plaintext without invented syntax',()=>assert.deepEqual(languageInfo('Unrecognized Runtime'),{mode:'plaintext',code:''}));
test('LeetCode slugs map to Monaco modes',()=>{assert.equal(leetMode('python3'),'python');assert.equal(leetMode('golang'),'go');});
