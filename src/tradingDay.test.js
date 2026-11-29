import test from 'node:test';
import assert from 'node:assert/strict';
import {tradingDay,tradingBounds} from './tradingDay.js';
import {salePayload} from './salePersistence.js';
import {periodRecords} from './overviewModel.js';
import {salesDays} from './salesPerformanceModel.js';
test('midnight continues the previous working day; exactly 7am starts a new one',()=>{
 for(const [time,day] of [['2026-11-28T15:00:00+02:00','2026-11-28'],['2026-11-29T00:00:00+02:00','2026-11-28'],['2026-11-29T06:59:59.999+02:00','2026-11-28'],['2026-11-29T07:00:00+02:00','2026-11-29'],['2026-11-29T16:00:00+02:00','2026-11-29'],['2027-01-01T01:00:00+02:00','2026-12-31']])assert.equal(tradingDay(time),day);
});
test('working-day bounds are timezone-independent and consecutive without gaps',()=>{
 const a=tradingBounds('2026-11-28'),b=tradingBounds('2026-11-29');
 assert.equal(a.from,'2026-11-28T05:00:00.000Z');assert.equal(a.until,b.from);assert.equal(+new Date(a.to)+1,+new Date(b.from));
});
test('queued sale retains its stable saved date for idempotent retries',()=>{
 const row={id:1,time:'2026-11-29T03:00:00+02:00',price:170};
 assert.equal(salePayload(row).session_date,'2026-11-29');
 assert.equal(salePayload({...row,sessionDate:'2026-11-29'}).session_date,'2026-11-29');
});
test('orders, charts and date filters agree across midnight; dated expenses stay on their date',()=>{
 const rows=[{time:'2026-11-29T03:00:00+02:00',price:170},{time:'2026-11-29T15:00:00+02:00',price:120}];
 assert.equal(periodRecords(rows,'2026-11-28','2026-11-28').length,1);
 assert.deepEqual(salesDays(rows,['2026-11-28','2026-11-29']).map(r=>r.revenue),[170,120]);
 assert.equal(periodRecords([{time:rows[0].time,amount:10}],'2026-11-29','2026-11-29').length,1);
});
