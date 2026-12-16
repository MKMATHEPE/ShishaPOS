import test from 'node:test';
import assert from 'node:assert/strict';
import {readStockCount,writeStockCount,clearStockCount} from './stockCountRecovery.js';
const storage=()=>{const data=new Map();return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key)};};
const record={baseline:[{key:'c',name:'Coal',quantity:36}],draft:{c:'0'},progress:{index:0,review:true,mouthpieceMethod:'Estimate',editingReview:false}};
test('stock recovery preserves zero, baseline and review progress across reloads, isolated per user',()=>{
 const disk=storage();writeStockCount(disk,'one',record);
 assert.deepEqual(readStockCount(disk,'one'),{...record,version:1,ownerId:'one'});
 assert.equal(readStockCount(disk,'two'),null);
 clearStockCount(disk,'two');assert.ok(readStockCount(disk,'one'));
 clearStockCount(disk,'one');assert.equal(readStockCount(disk,'one'),null);
});
test('corrupt or mismatched recovery cannot silently replace entered stock',()=>{
 const disk=storage();disk.setItem('chill-pipe:stock-count:v1:one','broken');assert.throws(()=>readStockCount(disk,'one'));
 writeStockCount(disk,'one',{...record,baseline:[{key:'c',name:'Coal',quantity:-1}]});assert.throws(()=>readStockCount(disk,'one'),/invalid/);
 disk.setItem('chill-pipe:stock-count:v1:one',JSON.stringify({...record,version:1,ownerId:'two'}));assert.throws(()=>readStockCount(disk,'one'),/cannot be restored/);
 assert.throws(()=>writeStockCount(disk,null,record),/Sign in/);
});
test('storage errors propagate so the form can warn instead of claiming recovery is saved',()=>{
 const disk={setItem:()=>{throw new Error('full');}};assert.throws(()=>writeStockCount(disk,'one',record),/full/);
});
