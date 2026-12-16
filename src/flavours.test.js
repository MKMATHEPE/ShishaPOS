import test from 'node:test';
import assert from 'node:assert/strict';
import {FLAVOURS,makeMix,mixParts,flavourServing} from './flavours.js';
import {salePayload} from './salePersistence.js';
test('new flavours are available and mixes require exactly two different flavours',()=>{
 assert.ok(FLAVOURS.some(f=>f.name==='Love 66'));assert.ok(FLAVOURS.some(f=>f.name==='Sheik Money'));
 assert.equal(makeMix([]),null);assert.equal(makeMix([FLAVOURS[0]]),null);assert.equal(makeMix([FLAVOURS[0],FLAVOURS[0]]),null);
});
test('mix is canonical regardless of selection order and survives offline string serialization',()=>{
 const parts=FLAVOURS.slice(0,2),mix=makeMix(parts);
 assert.deepEqual(makeMix([...parts].reverse()),mix);
 assert.deepEqual(makeMix(mixParts(mix.name)),mix);
 const order={id:1,flavour:mix,time:'2026-12-16T12:00:00Z',type:'full',payment:'cash',price:170};
 assert.deepEqual(salePayload(order),salePayload({...order,flavour:mix.name}));
 assert.equal(flavourServing(mix,parts[0].name),.5);assert.equal(flavourServing(mix,parts[1].name),.5);
 assert.equal(flavourServing(parts[0],parts[0].name),1);assert.equal(flavourServing(mix,'Joker'),0);
 assert.equal(mixParts('Mix: Joker + Joker'),null);
});
