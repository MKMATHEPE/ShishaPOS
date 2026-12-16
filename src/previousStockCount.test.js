import test from 'node:test';
import assert from 'node:assert/strict';
import {previousStockCount,previousQuantity} from './previousStockCount.js';
test('previous column uses the count before the latest completed count regardless of input order',()=>{
 const rows=[{id:'a',status:'closed',closed_at:'2026-12-10T10:00:00Z',closing:{coal:72}},{id:'c',status:'open',opened_at:'2026-12-16T10:00:00Z'},{id:'b',status:'closed',closed_at:'2026-12-16T09:00:00Z',closing:{coal:36}}];
 assert.equal(previousStockCount(rows).id,'a');assert.equal(rows[0].id,'a');
 assert.equal(previousQuantity(previousStockCount(rows),'coal'),72);
 assert.equal(previousStockCount([rows[2]]),null);
});
test('missing previous quantities are distinct from recorded zero',()=>{
 assert.equal(previousQuantity({closing:{coal:0}},'coal'),0);
 assert.equal(previousQuantity(null,'coal'),null);
 assert.equal(previousQuantity({closing:{}},'coal'),null);
 assert.equal(previousQuantity({closing:{coal:'bad'}},'coal'),null);
});
