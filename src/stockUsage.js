import {previousQuantity} from './previousStockCount.js';
export function stockUsage(item,previous,{movements=[],receipts=[],trackingStart,complete=false}={}) {
 const opening=previousQuantity(previous,item.key),from=Date.parse(previous?.closed_at);
 if(!complete||opening===null||!Number.isFinite(from)||!Number.isFinite(Date.parse(trackingStart))||from<Date.parse(trackingStart))return null;
 let added=0;
 for(const row of movements) {const value=Number(row.quantities?.[item.key]??0);if(!Number.isFinite(value))return null;added+=value;}
 for(const row of receipts) {
  if(!Object.hasOwn(row.counts??{},item.key))continue;
  if(row.kind!=='add')return null;
  const value=Number(row.counts[item.key]);if(!Number.isFinite(value))return null;added+=value;
 }
 const used=Math.round((opening+added-item.quantity)*1000)/1000;
 return used<0?null:used;
}
