import {tradingDay} from './tradingDay.js';
const DAY=86400000;
export function calendarDays(month) {
  const start=new Date(`${month}-01T00:00:00Z`);
  if(!Number.isFinite(+start))return [];
  const last=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0));
  const count=Math.ceil((start.getUTCDay()+last.getUTCDate())/7)*7;
  return Array.from({length:count},(_,i)=>new Date(+start+(i-start.getUTCDay())*DAY).toISOString().slice(0,10));
}
export function moveCalendar(month,direction) {
  const date=new Date(`${month}-01T00:00:00Z`);date.setUTCMonth(date.getUTCMonth()+direction);return date.toISOString().slice(0,7);
}
export function orderedDates(from,to,edge,date) {
  return edge==='from'?{from:date,to:date>to?date:to}:{from:date<from?date:from,to:date};
}

export function salesWorkingDates(orders) {
  return new Set(orders.filter(order=>!order.pendingSync&&!['cancelled','canceled'].includes(order.status)&&Number.isFinite(+new Date(order.time))).map(order=>tradingDay(order.time)));
}

export function calendarSales(orders,month) {
  const counts=new Map();
  for(const order of orders){
    if(order.pendingSync||['cancelled','canceled'].includes(order.status)||!Number.isFinite(+new Date(order.time)))continue;
    const day=tradingDay(order.time);counts.set(day,(counts.get(day)??0)+1);
  }
  const max=Math.max(0,...[...counts].filter(([day])=>day.startsWith(month+'-')).map(([,count])=>count));
  const best=new Set([...counts].filter(([day,count])=>max>0&&day.startsWith(month+'-')&&count===max).map(([day])=>day));
  return {counts,best};
}
