import {useState} from 'react';
import {busyHours,hourLabel} from './busyHours.js';
const money=value=>`R${value.toLocaleString('en-ZA',{maximumFractionDigits:2})}`;
export default function BusyHours({orders,ready=true}) {
  const [selected,setSelected]=useState(null);
  const {hours,max,peaks,total}=busyHours(orders);
  const active=hours.find(row=>row.hour===selected);
  return <details className="overview-card overview-collapsible busy-hours-card">
    <summary><h2>Busy hours</h2></summary>
    <div className="overview-collapsible-content">
      <small className="busy-hours-caption">Orders per hour · South African time</small>
      {!ready?<p>Load this period to view busy hours.</p>:<>
        <p className="busy-hours-peak">{peaks.length?<><i aria-hidden="true"/>Peak {hourLabel(peaks[0].hour)} · {max} {max===1?'order':'orders'}{peaks.length>1?` · ${peaks.length-1} other tied ${peaks.length===2?'hour':'hours'}`:''}</>:'No recorded orders in this period.'}</p>
        <div className="busy-hours-scroll" role="region" aria-label="Hourly orders, scroll horizontally for all hours" tabIndex={0}>
          <div className="busy-hours-chart">
            {hours.map(row=><button type="button" key={row.hour} className={`busy-hour${max&&row.count===max?' is-peak':''}${row.hour===0?' is-midnight':''}`} aria-pressed={selected===row.hour} aria-label={`${hourLabel(row.hour)}: ${row.count} orders, ${money(row.revenue)}`} onClick={()=>setSelected(row.hour)}>
              <span className="busy-hour-track"><span className="busy-hour-column" style={{height:`${max?row.count/max*100:0}%`}}><b>{row.count}</b></span></span>
              <span className="busy-hour-label">{String(row.hour).padStart(2,'0')}</span>
            </button>)}
          </div>
        </div>
        <div className="busy-hours-detail" role="status">{active?<><strong>{hourLabel(active.hour)}</strong><span>{active.count} {active.count===1?'order':'orders'} · {money(active.revenue)}</span></>:<span>Tap an hour for orders and revenue.</span>}</div>
        <div className="busy-hours-footer"><span>Working day: 07:00 → 07:00 next day</span><span>{total} {total===1?'order':'orders'}</span></div>
      </>}
    </div>
  </details>;
}
