import test from 'node:test';
import assert from 'node:assert/strict';
import {latestStockCount,stockCountRecorder} from './stockCountRecorder.js';
test('show the person who saved the completed count, not the opening user',()=>{
 const users=[{id:'a',name:'Koki'},{id:'b',name:'Shibu'}];
 assert.equal(stockCountRecorder({opened_by:'a',closed_by:'b'},users),'Shibu');
 assert.equal(stockCountRecorder({opened_by:'a'},users),'Koki');
 assert.equal(stockCountRecorder({closed_by:'missing'},users),'User unavailable');
});
test('latest completed count is selected by completion time, excluding open and invalid records',()=>{
 const old={id:'old',status:'closed',closed_at:'2026-12-15T10:00:00Z'},latest={id:'new',status:'closed',closed_at:'2026-12-16T10:00:00Z'};
 const rows=[old,{status:'open',closed_at:'2026-12-17T10:00:00Z'},latest,{status:'closed',closed_at:null}];
 assert.equal(latestStockCount(rows),latest);assert.equal(rows[0],old);assert.equal(latestStockCount([]),null);
});
