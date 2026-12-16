export function previousStockCount(sessions) {
 const closed=sessions.filter(row=>row.status==='closed'&&row.closed_at&&Number.isFinite(Date.parse(row.closed_at)))
  .sort((a,b)=>Date.parse(b.closed_at)-Date.parse(a.closed_at)||String(b.id).localeCompare(String(a.id)));
 return closed[1]??null;
}
export function previousQuantity(count,key) {
 const raw=count?.closing?.[key];
 if(raw==null||raw===''||!Number.isFinite(Number(raw))||Number(raw)<0)return null;
 return Number(raw);
}
