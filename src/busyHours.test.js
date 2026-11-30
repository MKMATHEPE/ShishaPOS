import test from 'node:test';
import assert from 'node:assert/strict';
import {busyHours,hourLabel} from './busyHours.js';
test('24 hourly buckets follow the working day, including overnight hours',()=>{
 const result=busyHours([{time:'2026-11-29T21:30:00Z',price:170},{time:'2026-11-29T22:05:00Z',price:120},{time:'2026-11-30T04:59:59Z',price:170}]);
 assert.deepEqual(result.hours.map(r=>r.hour),[7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,0,1,2,3,4,5,6]);
 assert.equal(result.hours.find(r=>r.hour===23).count,1);assert.equal(result.hours.find(r=>r.hour===0).revenue,120);assert.equal(result.hours.find(r=>r.hour===6).count,1);assert.equal(result.total,3);
 assert.equal(hourLabel(23),'23:00–00:00');
});
test('peak counts, ties and revenue are exact; cancelled and pending orders are excluded',()=>{
 const row={time:'2026-11-29T18:00:00Z',price:170};
 const result=busyHours([row,row,{...row,price:120},{...row,status:'cancelled'},{...row,pendingSync:true},{...row,time:'invalid'}]);
 assert.equal(result.max,3);assert.equal(result.peaks[0].hour,20);assert.equal(result.peaks[0].revenue,460);assert.equal(result.total,3);
 const tie=busyHours([row,{...row,time:'2026-11-29T19:00:00Z'}]);assert.equal(tie.peaks.length,2);
});
test('empty data shows zeros without a fake peak',()=>{
 const result=busyHours([]);assert.equal(result.total,0);assert.equal(result.max,0);assert.deepEqual(result.peaks,[]);assert.equal(result.hours.length,24);
});
