import test from 'node:test';
import assert from 'node:assert/strict';
import {boxParts,boxValue,boxCount,surveyDraft,validCount} from './stockSurveyModel.js';
import {countPayload} from './stockTakingModel.js';
test('survey begins with blank stock answers while retaining equipment quantities',()=>{
 const lines=[{key:'f',name:'Mint',quantity:2,flavour:{}},{key:'c',name:'Coal',quantity:5},{key:'e',name:'Pipe',quantity:18,category:'equipment'}];
 const draft=surveyDraft(lines);assert.deepEqual(draft,{f:'',c:'',e:'18'});assert.throws(()=>countPayload(lines,draft),/Mint/);assert.equal(validCount(''),false);assert.equal(validCount('0'),true);
});
test('full boxes and visual parts round-trip at stock precision',()=>{
 for(const part of boxParts){const raw=boxValue(1,part.value);const result=boxCount(raw);assert.equal(result.full,1);assert.equal(result.part,part.value);assert.equal(validCount(raw),true);}
 assert.equal(boxValue(1,2/3),'1.667');assert.equal(boxCount('1.667').label,'1⅔');assert.equal(boxCount('1.5').label,'1½');assert.equal(boxCount('0').label,'0');assert.equal(boxCount('0.333').label,'⅓');
});
test('negative, excessive and invalid counts cannot be confirmed',()=>{
 for(const raw of ['',null,undefined,'bad','-1','Infinity','10000001'])assert.equal(validCount(raw),false);
 const lines=[{key:'a',name:'Mint',quantity:1},{key:'e',name:'Pipe',quantity:18,category:'equipment'}];
 assert.deepEqual(countPayload(lines,{a:boxValue(1,1/2),e:'18'}),{a:1.5,e:18});
});

test('coal boxes convert to pieces for both pack sizes and retain exact loose pieces',async()=>{
 const {coalCount,coalPieces}=await import('./stockSurveyModel.js');
 assert.equal(coalPieces(1,12,72),'84');assert.equal(coalPieces(1,12,36),'48');
 assert.deepEqual(coalCount('84',72),{full:1,loose:12,total:84});assert.deepEqual(coalCount('48',36),{full:1,loose:12,total:48});
 assert.deepEqual(coalCount(coalPieces(1,36,36),36),{full:2,loose:0,total:72});
 assert.deepEqual(coalCount('0',72),{full:0,loose:0,total:0});
 for(const args of [[-1,0,72],[1,1.5,72],[1,0,50],[10000000,0,72]])assert.throws(()=>coalPieces(...args));
 const lines=[{key:'c',name:'Coal',unit:'pieces',quantity:72}];assert.deepEqual(countPayload(lines,{c:coalPieces(1,12,36)}),{c:48});
});

 test('remaining equipment is counted explicitly without changing inventory keys',async()=>{
 const {isRemainingStockItem,remainingStockName}=await import('./stockSurveyModel.js');
 const lines=[{key:'9',name:'Kops',quantity:18,category:'equipment'},{key:'10',name:'Rotas',quantity:18,category:'equipment'},{key:'11',name:'Rota Tops',quantity:18,category:'equipment'},{key:'12',name:'Stove',quantity:2,category:'equipment'}];
 assert.deepEqual(lines.filter(isRemainingStockItem).map(remainingStockName),['Rubber kops','Rotas','Rota lids']);
 assert.deepEqual(surveyDraft(lines),{'9':'','10':'','11':'','12':'2'});
 assert.deepEqual(countPayload(lines,{'9':'17','10':'16','11':'15','12':'2'}),{'9':17,'10':16,'11':15,'12':2});
 });

test('skipped counts retain the baseline while explicit zero and new counts are saved',async()=>{
 const {retainedCountDraft}=await import('./stockSurveyModel.js');
 const lines=[{key:'a',name:'Mint',quantity:1.5},{key:'b',name:'Coal',quantity:36},{key:'c',name:'Kops',quantity:18},{key:'d',name:'Rotas',quantity:17}];
 assert.deepEqual(countPayload(lines,retainedCountDraft(lines,{a:'',b:'0',c:'16'})),{a:1.5,b:0,c:16,d:17});
 assert.deepEqual(countPayload(lines,retainedCountDraft(lines,{})),{a:1.5,b:36,c:18,d:17});
 assert.throws(()=>countPayload(lines,retainedCountDraft(lines,{a:'bad'})),/Mint/);
});

test('tapping a selected part clears the fraction and preserves full boxes',async()=>{
 const {toggleBoxPart}=await import('./stockSurveyModel.js');
 for(const part of [1/3,1/2,2/3,3/4]) {
  const selected=toggleBoxPart('2',part);
  assert.equal(boxCount(selected).part,part);
  assert.equal(toggleBoxPart(selected,part),'2');
 }
 assert.equal(toggleBoxPart('1.5',3/4),'1.75');
 assert.equal(toggleBoxPart('',1/2),'0.5');
 assert.equal(toggleBoxPart('0.5',1/2),'0');
});

test('save summary separates freshly counted items from retained counts',async()=>{
 const {stockCountSummary}=await import('./stockSurveyModel.js');
 const lines=[{key:'f',name:'Mint',quantity:2,flavour:{}},{key:'c',name:'Coal',quantity:36},{key:'e',name:'Stove',category:'equipment',quantity:2}];
 assert.equal(stockCountSummary(lines,{f:'0',c:'',e:'2'}),'1 counted · 1 kept unchanged');
 assert.equal(stockCountSummary(lines,{f:'2',c:'36',e:'2'}),'2 counted · 0 kept unchanged');
 assert.equal(stockCountSummary(lines,{}),'0 counted · 2 kept unchanged');
});

test('hookahs hoses and metalic pipes are included as remaining equipment',async()=>{
 const {isRemainingStockItem,remainingStockName}=await import('./stockSurveyModel.js');
 const rows=[{key:'13',name:'Hookah Pipe',category:'equipment',quantity:20},{key:'15',name:'Silicon Hose',category:'equipment',quantity:0},{key:'16',name:'Metalic Pipes',category:'equipment',quantity:0}];
 assert.deepEqual(rows.filter(isRemainingStockItem).map(remainingStockName),['Hookahs','Silicon Hose','Metalic Pipes']);
 assert.deepEqual(surveyDraft(rows),{'13':'','15':'','16':''});
});
