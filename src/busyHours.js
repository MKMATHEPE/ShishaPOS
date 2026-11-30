import {zaTime} from './overviewModel.js';
export const hourLabel=hour=>`${String(hour).padStart(2,'0')}:00–${String((hour+1)%24).padStart(2,'0')}:00`;
export function busyHours(orders) {
  const hours=Array.from({length:24},(_,index)=>({hour:(index+7)%24,count:0,revenue:0}));
  for(const order of orders){
    if(order.pendingSync||['cancelled','canceled'].includes(order.status)||!Number.isFinite(+new Date(order.time)))continue;
    const hour=Number(zaTime(order.time).slice(0,2));
    const row=hours[(hour+17)%24];row.count++;row.revenue+=Number(order.price)||0;
  }
  const max=Math.max(0,...hours.map(row=>row.count));
  return {hours,max,peaks:max?hours.filter(row=>row.count===max):[],total:hours.reduce((sum,row)=>sum+row.count,0)};
}
