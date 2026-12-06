import test from 'node:test';
import assert from 'node:assert/strict';
import {mouthpieceTotal} from './mouthpieceCount.js';
test('mouthpiece bag conversion requires the actual capacity',()=>{
 assert.equal(mouthpieceTotal(1,25,100),'125');assert.equal(mouthpieceTotal(1,25,50),'75');assert.equal(mouthpieceTotal(0,0,50),'0');
 for(const args of [[1,25,undefined],[1,25,72],[-1,25,50],[1,2.5,100]])assert.throws(()=>mouthpieceTotal(...args));
});
