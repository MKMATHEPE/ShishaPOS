import test from 'node:test';
import assert from 'node:assert/strict';
import { previousPeriod, periodRecords, performance, changeLabel, chartTotals } from './overviewModel.js';
test('comparison preserves weekdays without overlapping the selected range',()=>{
 assert.deepEqual(previousPeriod('2026-10-09','2026-10-13'),{from:'2026-10-02',to:'2026-10-06'});
 assert.deepEqual(previousPeriod('2026-10-01','2026-10-13'),{from:'2026-09-17',to:'2026-09-29'});
});
test('filters by Johannesburg dates and hours and excludes cancellations and offline drafts',()=>{
 const orders=[{time:'2026-10-12T22:30:00Z',price:170},{time:'2026-10-13T09:00:00Z',price:120},{time:'2026-10-13T09:00:00Z',price:170,status:'cancelled'},{time:'2026-10-13T09:00:00Z',price:170,pendingSync:true}];
 assert.equal(periodRecords(orders,'2026-10-13','2026-10-13').length,1);
 assert.deepEqual(performance(periodRecords(orders,'2026-10-13','2026-10-13','10:00','12:00')),{revenue:120,orders:1,average:120});
});
test('empty periods have defined averages and comparisons never divide by zero',()=>{
 assert.deepEqual(performance([]),{revenue:0,orders:0,average:0});
 assert.equal(changeLabel(12,0),'No prior sales');
 assert.equal(changeLabel(120,100),'+20%');
});

test('single-pass charts preserve revenue, empty days and all overnight hours',()=>{
 const result=chartTotals([{time:'2026-10-12T22:30:00Z',price:170},{time:'2026-10-13T19:00:00Z',price:120}],['2026-10-12','2026-10-13','2026-10-14']);
 assert.deepEqual(result.values,[170,120,0]);
 assert.equal(result.hours[0].count,1);
 assert.equal(result.hours[10].count,1);
 assert.equal(result.hours.reduce((sum,h)=>sum+h.count,0),2);
});

test('Custom includes the whole intervening day and the final minute in South Africa',()=>{
 const rows=['04T17:59:59','04T18:00:00','05T12:00:00','06T03:00:59.999','06T03:01:00']
   .map(t=>({time:`2026-12-${t}+02:00`,price:120}));
 assert.deepEqual(periodRecords(rows,'2026-12-04','2026-12-06','18:00','03:00',true),rows.slice(1,4));
 assert.deepEqual(periodRecords(rows,'2026-12-04','2026-12-04','18:00','03:00',true),[rows[1]]);
});
test('Custom calendar day and 07:00 preset include different early mornings',()=>{
 const rows=['04T02:00','04T07:00','05T02:00'].map(t=>({time:`2026-12-${t}:00+02:00`,price:120}));
 const day='2026-12-04';
 assert.deepEqual(periodRecords(rows,day,day,'00:00','23:59',true),rows.slice(0,2));
 assert.deepEqual(periodRecords(rows,day,day,'18:00','03:00',true),[rows[2]]);
 assert.deepEqual(periodRecords(rows,day,day),rows.slice(1));
});
