export function latestStockCount(sessions) {
 return sessions.filter(row=>row.status==='closed'&&Number.isFinite(Date.parse(row.closed_at))).sort((a,b)=>Date.parse(b.closed_at)-Date.parse(a.closed_at))[0]??null;
}
export function stockCountRecorder(count,users) {
 const id=count?.closed_by??count?.opened_by;
 return users.find(user=>user.id===id)?.name?.trim()||'User unavailable';
}
