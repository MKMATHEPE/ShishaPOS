import BusyHours from './BusyHours.jsx';
import {tradingBounds} from './tradingDay.js';
import { recordDiagnostic } from './monitoring';
import SalesPerformance from './SalesPerformance.jsx';
import MonthlyWeeks from './MonthlyWeeks.jsx';
import { useEffect, useState } from 'react';
import { fetchOrdersByDateRange } from './db';
import { customBounds, periodDays, previousPeriod, periodRecords, performance, changeLabel } from './overviewModel';

const money=value=>`R${Number(value).toLocaleString('en-ZA',{maximumFractionDigits:0})}`;
const photo={lk:'lady-killer.webp',mc:'cream-mint.webp',bn:'berlin-nights.jpg',gm:'gum-mint.webp',jk:'joker.jpg',hh:'honey-hunter.jpg',l66:'love-66.png',sm:'sheik-money.png'};
export default function ManagementOverview({orders,expenses,from,to,timeFrom,timeTo,custom=false,loading,manualSales=[]}) {
  const [comparison,setComparison]=useState({key:'',orders:null});
  const previous=previousPeriod(from,to);
  const bounds=custom?customBounds(previous.from,previous.to,timeFrom,timeTo):tradingBounds(previous.from,previous.to);
  const key=`${bounds.from}/${bounds.to}`;
  useEffect(()=>{
    let alive=true;
    fetchOrdersByDateRange(bounds.from,bounds.to).then(rows=>{if(alive)setComparison({key,orders:rows});}).catch(()=>{if(alive)recordDiagnostic("error","comparison_load_failed");});
    return ()=>{alive=false;};
  },[key,bounds.from,bounds.to]);
  const current=periodRecords(orders,from,to,timeFrom,timeTo,custom);
  const prior=comparison.key===key&&comparison.orders?periodRecords(comparison.orders,previous.from,previous.to,timeFrom,timeTo,custom):null;
  const metrics=performance(current), before=prior?performance(prior):null;
  const cashOrders=current.filter(order=>order.payment==="cash").length;
  const cardOrders=current.filter(order=>order.payment==="card").length;
  const cashAmount=current.filter(order=>order.payment==="cash").reduce((sum,order)=>sum+Number(order.price||0),0);
  const cardAmount=current.filter(order=>order.payment==="card").reduce((sum,order)=>sum+Number(order.price||0),0);
  const newPipes=current.filter(order=>order.type==='full');
  const refills=current.filter(order=>order.type==='refill');
  const newPipeAmount=newPipes.reduce((sum,order)=>sum+Number(order.price||0),0);
  const refillAmount=refills.reduce((sum,order)=>sum+Number(order.price||0),0);
  const spent=periodRecords(expenses,from,to,timeFrom,timeTo,custom).reduce((s,e)=>s+Number(e.amount),0);
  const priorSpent=periodRecords(expenses,previous.from,previous.to,timeFrom,timeTo,custom).reduce((s,e)=>s+Number(e.amount),0);
  const days=periodDays(from,to);
  const flavours=Object.values(current.reduce((all,o)=>{
    const id=o.flavour?.id??o.flavour,name=o.flavour?.name??String(o.flavour??'Unknown');
    all[id]??={id,name,count:0,revenue:0};all[id].count++;all[id].revenue+=Number(o.price);return all;
  },{})).sort((a,b)=>b.count-a.count);
  const percent=value=>metrics.orders?Math.round(value/metrics.orders*100):0;
  return <div className="management-overview" aria-busy={loading}>
    <section className="overview-card overview-performance-summary"><h2>Performance summary</h2><div className="overview-kpis">{[
      ['Revenue',money(metrics.revenue),before?changeLabel(metrics.revenue,before.revenue):'Loading comparison…'],
      ['Orders',metrics.orders,before?changeLabel(metrics.orders,before.orders):'Loading comparison…'],
      ['Average sale',metrics.orders?money(metrics.average):'—',before?changeLabel(metrics.average,before.average):'Loading comparison…'],
      ['Expenses',money(spent),changeLabel(spent,priorSpent)],
    ].map(([label,value,change])=><div className="overview-kpi" data-metric={label} key={label}><span>{label}</span><strong>{value}</strong><small data-trend={change.startsWith('+') ? (label==='Expenses' ? 'negative' : 'positive') : change.startsWith('-') ? (label==='Expenses' ? 'positive' : 'negative') : 'neutral'}>{comparison.key===key&&comparison.orders===null&&label!=='Expenses'?'Comparison unavailable':change.replace('No prior sales','No comparison')}</small></div>)}</div><div className="overview-payment-counts" aria-label="Sales by payment method"><div><span>Cash sales</span><span className="payment-sale-count">{!loading?cashOrders:'—'}</span><strong>{!loading?money(cashAmount):'—'}</strong></div><div><span>Card sales</span><span className="payment-sale-count">{!loading?cardOrders:'—'}</span><strong>{!loading?money(cardAmount):'—'}</strong></div></div><div className="overview-payment-counts" aria-label="Sales by order type"><div><span>New pipes</span><span className="payment-sale-count">{!loading?newPipes.length:'—'}</span><strong>{!loading?money(newPipeAmount):'—'}</strong></div><div><span>Refills</span><span className="payment-sale-count">{!loading?refills.length:'—'}</span><strong>{!loading?money(refillAmount):'—'}</strong></div></div></section>
    <SalesPerformance month={to.slice(0,7)} allExpenses={expenses} manualSales={manualSales} days={days} />
    <MonthlyWeeks month={to.slice(0,7)} liveOrders={orders} />
    <details className="overview-card overview-collapsible"><summary><h2>Top flavours</h2></summary><div className="overview-collapsible-content">{!flavours.length?<p>No flavour sales in this period.</p>:<table><thead><tr><th>Flavour</th><th>Orders</th><th>Revenue</th><th>Share</th></tr></thead><tbody>{flavours.map(f=><tr key={f.id}><td><span className="overview-flavour">{photo[f.id]&&<img src={`/brand/${photo[f.id]}`} alt=""/>}{f.name}</span></td><td>{f.count}</td><td>{money(f.revenue)}</td><td>{percent(f.count)}%</td></tr>)}</tbody></table>}</div></details>
    <BusyHours key={`${from}/${to}/${timeFrom}/${timeTo}`} orders={current}/>

  </div>;
}
