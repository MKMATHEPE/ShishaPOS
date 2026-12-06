import test from 'node:test';
import assert from 'node:assert/strict';
import {calendarDays,moveCalendar,orderedDates} from './calendarModel.js';
import {periodRecords} from './overviewModel.js';
test('December grid starts on Sunday and contains every date in order',()=>{
 const days=calendarDays('2026-12');assert.equal(days[0],'2026-11-29');assert.equal(days.at(-1),'2027-01-02');assert.equal(days.length,35);assert.equal(new Set(days).size,35);assert.equal(days.filter(d=>d.startsWith('2026-12')).length,31);
});
test('calendar navigation handles year changes and leap February',()=>{
 assert.equal(moveCalendar('2026-12',1),'2027-01');assert.equal(moveCalendar('2026-01',-1),'2025-12');assert.ok(calendarDays('2024-02').includes('2024-02-29'));assert.ok(!calendarDays('2026-02').includes('2026-02-29'));
});
test('changing either date keeps the range ordered',()=>{
 assert.deepEqual(orderedDates('2026-12-01','2026-12-05','from','2026-12-06'),{from:'2026-12-06',to:'2026-12-06'});
 assert.deepEqual(orderedDates('2026-12-01','2026-12-05','to','2026-11-29'),{from:'2026-11-29',to:'2026-11-29'});
 assert.deepEqual(orderedDates('2026-12-01','2026-12-05','from','2026-12-02'),{from:'2026-12-02',to:'2026-12-05'});
});
test('selected overnight hours include both sides of midnight in a working day',()=>{
 const orders=['2026-12-05T18:30:00+02:00','2026-12-06T02:30:00+02:00','2026-12-06T04:00:00+02:00'].map(time=>({time,price:170}));
 assert.equal(periodRecords(orders,'2026-12-05','2026-12-05','18:00','03:00').length,2);
});

test('sales dots follow the 7am cutoff, deduplicate and ignore cancellations and offline drafts',async()=>{
 const {salesWorkingDates}=await import('./calendarModel.js');
 const orders=[{time:'2026-12-06T02:00:00+02:00'},{time:'2026-12-05T18:00:00+02:00'},{time:'2026-12-06T07:00:00+02:00'},{time:'2026-12-04T12:00:00+02:00',status:'cancelled'},{time:'2026-12-03T12:00:00+02:00',pendingSync:true},{time:'bad'}];
 assert.deepEqual([...salesWorkingDates(orders)],['2026-12-05','2026-12-06']);
});

test('calendar highlights tied busiest days only within the displayed working month',async()=>{
 const {calendarSales}=await import('./calendarModel.js');
 const rows=[...Array(4).fill({time:'2026-11-29T12:00:00+02:00'}),{time:'2026-12-04T18:00:00+02:00'},{time:'2026-12-05T02:00:00+02:00'},{time:'2026-12-05T17:00:00+02:00'},{time:'2026-12-06T03:00:00+02:00'},{time:'2026-12-06T12:00:00+02:00'}];
 const result=calendarSales(rows,'2026-12');assert.deepEqual([...result.best],['2026-12-04','2026-12-05']);assert.equal(result.counts.get('2026-12-04'),2);assert.deepEqual([...calendarSales([],'2026-12').best],[]);
});
