import {tradingDay} from './tradingDay.js';
const DAY = 86400000;
const dayFormatter = new Intl.DateTimeFormat('en-CA', {timeZone:'Africa/Johannesburg',year:'numeric',month:'2-digit',day:'2-digit'});
const timeFormatter = new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Johannesburg',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
export const zaDay = value => dayFormatter.format(new Date(value));
export const zaTime = value => timeFormatter.format(new Date(value));
export function periodDays(from, to) {
  const days=[];
  for(let date=new Date(`${from}T00:00:00Z`); date<=new Date(`${to}T00:00:00Z`); date=new Date(+date+DAY)) days.push(date.toISOString().slice(0,10));
  return days;
}
export function previousPeriod(from,to) {
  const shift=Math.ceil(periodDays(from,to).length/7)*7*DAY;
  return {from:new Date(+new Date(`${from}T00:00:00Z`)-shift).toISOString().slice(0,10),to:new Date(+new Date(`${to}T00:00:00Z`)-shift).toISOString().slice(0,10)};
}
// Custom dates are Johannesburg calendar dates. An earlier end on the
// same date means the shift continues into the following morning.
export function customBounds(from,to,start,end) {
  const first=Date.parse(`${from}T${start}:00+02:00`);
  const last=Date.parse(`${to}T${end}:59.999+02:00`);
  return {from:new Date(first).toISOString(),to:new Date(last+(last<first?DAY:0)).toISOString()};
}
export function periodRecords(records,from,to,timeFrom='00:00',timeTo='23:59',custom=false) {
  const bounds=custom?customBounds(from,to,timeFrom,timeTo):null;
  const start=bounds&&Date.parse(bounds.from),end=bounds&&Date.parse(bounds.to);
  return records.filter(row=>{
    if(['cancelled','canceled'].includes(row.status)||row.pendingSync) return false;
    if(bounds){
      const timestamp=+new Date(row.time);
      return timestamp>=start&&timestamp<=end;
    }
    const day=row.price!==undefined?tradingDay(row.time):zaDay(row.time);
    const time=zaTime(row.time);
    return day>=from&&day<=to&&(timeFrom<=timeTo?(time>=timeFrom&&time<=timeTo):(time>=timeFrom||time<=timeTo));
  });
}
export function performance(orders) {
  const revenue=orders.reduce((sum,row)=>sum+Number(row.price),0);
  return {revenue,orders:orders.length,average:orders.length?revenue/orders.length:0};
}
export function changeLabel(current,previous) {
  if(!previous) return current?'No prior sales':'No change';
  const change=(current-previous)/previous*100;
  return `${change>0?'+':''}${change.toFixed(0)}%`;
}

export function chartTotals(orders, days) {
  const daily = new Map();
  const hours = Array.from({length:12},(_,index)=>({hour:index*2,count:0}));
  for (const order of orders) {
    const day=tradingDay(order.time);
    daily.set(day,(daily.get(day)??0)+Number(order.price));
    hours[Math.floor(Number(zaTime(order.time).slice(0,2))/2)].count++;
  }
  return {values:days.map(day=>daily.get(day)??0),hours};
}
