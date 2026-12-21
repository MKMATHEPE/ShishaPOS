import {fetchOrdersByDateRange} from './db.js';
import {tradingBounds} from './tradingDay.js';
import {useEffect,useRef,useState} from 'react';
import {calendarDays,moveCalendar,orderedDates,calendarSales} from './calendarModel.js';
const pad=value=>String(value).padStart(2,'0');
const formatDate=date=>new Date(`${date}T12:00:00+02:00`).toLocaleDateString('en-ZA',{day:'2-digit',month:'short',year:'numeric'});
function TimePart({label,value,max,onChange}) {
  const [draft,setDraft]=useState(null);
  return <input aria-label={label} type="text" inputMode="numeric" maxLength={2}
    value={draft??value} onFocus={event=>event.target.select()}
    onChange={event=>{
      const next=event.target.value;
      if(!/^[0-9]{0,2}$/.test(next)||Number(next)>max)return;
      setDraft(next);
      if(next)onChange(pad(Number(next)));
    }}
    onBlur={()=>setDraft(null)}
    onKeyDown={event=>{if(event.key==='Enter'){event.preventDefault();event.currentTarget.blur();}}}/>;
}
function Calendar({date,time,today,title,onDate,onTime}) {
  const [month,setMonth]=useState(date.slice(0,7));
  const [sales,setSales]=useState({month:'',counts:new Map(),best:new Set()});
  useEffect(()=>{
    let active=true;
    const days=calendarDays(month),bounds=tradingBounds(days[0],days.at(-1));
    fetchOrdersByDateRange(bounds.from,bounds.to).then(orders=>{
      if(active)setSales({month,...calendarSales(orders??[],month)});
    }).catch(()=>{if(active)setSales({month,counts:new Map(),best:new Set()});});
    return()=>{active=false;};
  },[month]);
  const hasSales=day=>sales.month===month&&sales.counts.has(day);
  const isBest=day=>sales.month===month&&sales.best.has(day);
  const [hour,minute]=time.split(':');
  const maxMonth=today.slice(0,7);
  return <div className="calendar-time-popup" role="dialog" aria-label={`${title} calendar and time`}>
    <header><button type="button" aria-label="Previous month" onClick={()=>setMonth(moveCalendar(month,-1))}>‹</button><label><span className="calendar-month-title">{new Date(`${month}-01T12:00:00Z`).toLocaleDateString('en-ZA',{month:'long',year:'numeric',timeZone:'UTC'})}</span><input aria-label="Calendar month" type="month" value={month} max={maxMonth} onChange={e=>{if(e.target.value&&e.target.value<=maxMonth)setMonth(e.target.value);}}/></label><button type="button" aria-label="Next month" disabled={month>=maxMonth} onClick={()=>setMonth(moveCalendar(month,1))}>›</button></header>
    <div className="calendar-day-grid">{['S','M','T','W','T','F','S'].map((label,index)=><span key={index} aria-hidden="true">{label}</span>)}{calendarDays(month).map(day=><button type="button" key={day} disabled={day>today} aria-label={`${formatDate(day)}${hasSales(day)?`, ${sales.counts.get(day)} orders${isBest(day)?', busiest day':''}`:''}`} aria-pressed={day===date} className={day.slice(0,7)!==month?'outside-month':''} onClick={()=>onDate(day)}>{Number(day.slice(-2))}{hasSales(day)&&<i className={`calendar-sales-dot${isBest(day)?' is-best':''}`} aria-hidden="true"/>}</button>)}</div>
    <footer><span aria-hidden="true">◷</span><TimePart label={`${title} hour`} value={hour} max={23} onChange={h=>onTime(`${h}:${minute}`)}/><span>:</span><TimePart label={`${title} minute`} value={minute} max={59} onChange={m=>onTime(`${hour}:${m}`)}/><button type="button" onClick={()=>{setMonth(maxMonth);onDate(today);}}>Today</button></footer>
  </div>;
}
export default function CalendarTimeRange({from,to,timeFrom,timeTo,today,onChange}) {
  const [open,setOpen]=useState(null);
  const root=useRef(null),fromTrigger=useRef(null),toTrigger=useRef(null);
  useEffect(()=>{
    if(!open)return;
    const outside=e=>{if(root.current&&!root.current.contains(e.target))setOpen(null);};
    document.addEventListener('pointerdown',outside);return()=>document.removeEventListener('pointerdown',outside);
  },[open]);
  const dateChange=(edge,date)=>onChange({...orderedDates(from,to,edge,date),timeFrom,timeTo});
  return <div className="calendar-time-range" ref={root} onKeyDown={e=>{if(e.key==='Escape'&&open){e.stopPropagation();(open==='from'?fromTrigger:toTrigger).current?.focus();setOpen(null);}}}>
    {[['from','From',from,timeFrom,fromTrigger],['to','To',to,timeTo,toTrigger]].map(([edge,title,date,time,ref])=><div className={`calendar-time-field calendar-time-${edge}`} key={edge}>
      <button type="button" ref={ref} className="calendar-time-trigger" aria-expanded={open===edge} aria-haspopup="dialog" onClick={()=>setOpen(open===edge?null:edge)}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6m10-6v6M3 11h18"/></svg><span><small>{title}</small><strong>{formatDate(date)} <span>· {time}</span></strong></span></button>
      {open===edge&&<Calendar date={date} time={time} today={today} title={title} onDate={value=>dateChange(edge,value)} onTime={value=>onChange({from,to,timeFrom:edge==='from'?value:timeFrom,timeTo:edge==='to'?value:timeTo})}/>}
    </div>)}
  </div>;
}
