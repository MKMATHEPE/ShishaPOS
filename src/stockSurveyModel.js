export const boxParts=[{label:'None',value:0},{label:'¼',value:1/4},{label:'⅓',value:1/3},{label:'½',value:1/2},{label:'⅔',value:2/3},{label:'¾',value:3/4}];
export function isRemainingStockItem(item) {return item.category!=='equipment'||['Kops','Rubber kops','Rotas','Rota Tops','Rota lids','Hookah Pipe','Hookahs','Silicon Hose','Metalic Pipes'].includes(item.name);}
export function remainingStockName(item) {return ({Kops:'Rubber kops','Rota Tops':'Rota lids','Hookah Pipe':'Hookahs'})[item.name]??item.name;}
export function surveyDraft(lines) {return Object.fromEntries(lines.map(item=>[item.key,!isRemainingStockItem(item)?String(item.quantity):'']));}
export function validCount(raw) {return raw!==''&&raw!=null&&Number.isFinite(Number(raw))&&Number(raw)>=0&&Number(raw)<=10000000;}
export function boxValue(full,part) {return String(Math.round((Number(full)+Number(part))*1000)/1000);}
export function boxCount(raw) {
 const value=validCount(raw)?Number(raw):0,full=Math.floor(value),fraction=value-full;
 const part=boxParts.find(p=>Math.abs(p.value-fraction)<.001)?.value??fraction;
 return {full,part,label:part?`${full||''}${boxParts.find(p=>p.value===part)?.label??fraction.toFixed(3)}`:String(full)};
}

export function coalCount(raw,size=72) {
 const total=validCount(raw)?Number(raw):0;
 return {full:Math.floor(total/size),loose:total%size,total};
}
export function coalPieces(full,loose,size) {
 if(![36,72].includes(size)||![full,loose].every(n=>Number.isInteger(Number(n))&&Number(n)>=0))throw new Error('Enter whole boxes and pieces.');
 const total=Number(full)*size+Number(loose);
 if(total>10000000)throw new Error('Coal count is too large.');
 return String(total);
}

export function retainedCountDraft(lines,draft) {return Object.fromEntries(lines.map(item=>[item.key,draft[item.key]===''||draft[item.key]==null?String(item.quantity):draft[item.key]]));}

export function toggleBoxPart(raw,selectedPart) {
 const {full,part}=boxCount(raw);
 return boxValue(full,validCount(raw)&&part===selectedPart?0:selectedPart);
}

export function stockCountSummary(lines,draft) {
 const items=lines.filter(isRemainingStockItem);
 const counted=items.filter(item=>validCount(draft[item.key])).length;
 return `${counted} counted · ${items.length-counted} kept unchanged`;
}
