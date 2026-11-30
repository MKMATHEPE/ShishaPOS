import test from 'node:test';
import assert from 'node:assert/strict';
import {pipeReturns} from './pipeReturns.js';
const pipe=(id,time,extra={})=>({id,time,type:'full',status:'delivered',pipeReturned:false,...extra});
test('pipes remain in the same working day across midnight and move to earlier at 7am',()=>{
 const rows=[pipe(1,'2026-11-29T16:00:00+02:00'),pipe(2,'2026-11-30T03:00:00+02:00')];
 assert.equal(pipeReturns(rows,[],'2026-11-30T06:59:59+02:00').current.length,2);
 const next=pipeReturns(rows,[],'2026-11-30T07:00:00+02:00');assert.equal(next.current.length,0);assert.equal(next.earlier.length,2);assert.equal(next.total,2);
});
test('current and earlier working days stay separate and old pipes stay returnable',()=>{
 const result=pipeReturns([pipe(2,'2026-11-30T15:00:00+02:00')],[pipe(1,'2026-11-29T16:00:00+02:00')],'2026-11-30T17:00:00+02:00');
 assert.deepEqual(result.current.map(p=>p.id),[2]);assert.deepEqual(result.earlier.map(p=>p.id),[1]);assert.equal(result.total,2);
});
test('returned pipes, refills, preparing and unsynced orders are excluded; duplicates count once',()=>{
 const rows=[pipe(1,'2026-11-30T15:00:00+02:00'),pipe(2,'2026-11-29T15:00:00+02:00',{pipeReturned:true}),pipe(3,'2026-11-30T15:00:00+02:00',{type:'refill'}),pipe(4,'2026-11-30T15:00:00+02:00',{status:'preparing'}),pipe(5,'2026-11-30T15:00:00+02:00',{pendingSync:true})];
 const result=pipeReturns(rows,[rows[0],pipe(2,'2026-11-29T15:00:00+02:00')],'2026-11-30T16:00:00+02:00');assert.equal(result.total,1);
});
