import test from 'node:test';
import assert from 'node:assert/strict';
import {stockUsage} from './stockUsage.js';
const previous={closed_at:'2026-12-10T10:00:00Z',closing:{f:2}};
const known={complete:true,trackingStart:'2026-10-20T00:00:00Z'};
test('usage includes purchases and manual additions and reversals exactly once',()=>{
 assert.equal(stockUsage({key:'f',quantity:1.5},previous,{...known,movements:[{quantities:{f:2}},{quantities:{f:-1}}],receipts:[{kind:'add',counts:{f:1}}]}),2.5);
});
test('missing history, adjustments and unexplained increases never become false usage',()=>{
 assert.equal(stockUsage({key:'f',quantity:1},previous),null);
 assert.equal(stockUsage({key:'f',quantity:3},previous,known),null);
 assert.equal(stockUsage({key:'f',quantity:1},previous,{...known,receipts:[{kind:'adjust',counts:{f:2}}]}),null);
 assert.equal(stockUsage({key:'f',quantity:2},previous,known),0);
});
