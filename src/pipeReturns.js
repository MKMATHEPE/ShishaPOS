import {tradingDay} from './tradingDay.js';

export function pipeReturns(orders,olderOrders,now=new Date()) {
  // Current records override older refresh results for the same pipe.
  const unique=new Map([...olderOrders,...orders].map(order=>[String(order.id),order]));
  const day=tradingDay(now);
  const outstanding=[...unique.values()].filter(order=>order.type==='full'&&order.status==='delivered'&&!order.pipeReturned&&!order.pendingSync);
  return {current:outstanding.filter(order=>tradingDay(order.time)===day),earlier:outstanding.filter(order=>tradingDay(order.time)<day),total:outstanding.length};
}
