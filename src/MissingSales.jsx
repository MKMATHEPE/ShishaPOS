import {useRef,useState} from 'react';
import {confirmDiscard,useUnsavedChanges} from './unsavedChanges';
import {formHasChanges} from './formDirty.js';

export default function MissingSales({sales,today,lockedThrough,onUpdate,onDelete}) {
  const [original,setOriginal]=useState(null);
  const [draft,setDraft]=useState(null);
  const [deleting,setDeleting]=useState(null);
  const [busy,setBusy]=useState(false);
  const running=useRef(false);
  const [error,setError]=useState('');
  const [message,setMessage]=useState('');
  useUnsavedChanges(busy || (!!draft && formHasChanges(draft,original)));
  const locked=sale=>!!lockedThrough && sale.date<=lockedThrough;
  const money=value=>`R${Number(value).toLocaleString('en-ZA',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  const choose=async(sale,remove=false)=>{
    if(running.current || !await confirmDiscard())return;
    setError('');setMessage('');setOriginal(remove?null:sale);setDraft(remove?null:{...sale});setDeleting(remove?sale.id:null);
  };
  const run=async task=>{
    if(running.current)return;
    running.current=true;setBusy(true);setError('');setMessage('');
    try {await task();setDraft(null);setOriginal(null);setDeleting(null);setMessage('Missing sale updated.');}
    catch(error){setError(error.message || 'Change not confirmed. Your entries are kept. Please retry.');}
    finally{running.current=false;setBusy(false);}
  };
  const save=()=>{
    const amount=Number(draft.amount);
    if(!Number.isFinite(amount)||amount<=0||Math.abs(amount*100-Math.round(amount*100))>0.00001||!draft.description.trim()||!draft.reason.trim()||!draft.date||draft.date>today||locked(draft)){
      setError('Enter a positive amount with up to two decimals, description, reason and an unlocked date up to today.');return;
    }
    run(()=>onUpdate({...draft,amount,description:draft.description.trim(),reason:draft.reason.trim()}));
  };
  return <details className="paid-expenses-group missing-sales-history">
    <summary>Missing sales <span>{sales.length}</span></summary>
    {message && <p role="status">{message}</p>}
    {error && <p role="alert">{error}</p>}
    {!sales.length && <p>No missing sales in this period.</p>}
    {sales.map(sale=><article key={sale.id} className="missing-sale-row">
      <div className="missing-sale-row-heading"><strong>{sale.description}</strong><strong>{money(sale.amount)}</strong></div>
      <p>{sale.date} · {sale.payment==='card'?'Card':'Cash'}</p><p>{sale.reason}</p>
      {draft?.id===sale.id ? <fieldset disabled={busy} className="missing-sale-editor">
        <label>Sale date<input type="date" max={today} value={draft.date} onChange={e=>setDraft({...draft,date:e.target.value})}/></label>
        <label>Payment<select value={draft.payment} onChange={e=>setDraft({...draft,payment:e.target.value})}><option value="cash">Cash</option><option value="card">Card</option></select></label>
        <label>Amount (R)<input type="number" min="0.01" step="0.01" inputMode="decimal" value={draft.amount} onChange={e=>setDraft({...draft,amount:e.target.value})}/></label>
        <label>Description<input value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/></label>
        <label>Reason<input value={draft.reason} onChange={e=>setDraft({...draft,reason:e.target.value})}/></label>
        <div className="expense-actions"><button onClick={async()=>{if(await confirmDiscard()){setDraft(null);setOriginal(null);}}}>Cancel</button><button onClick={save}>{busy?'Saving…':'Save changes'}</button></div>
      </fieldset> : deleting===sale.id ? <div><p>Delete this missing sale of {money(sale.amount)}? Finance totals will change. This cannot be undone.</p><div className="expense-actions"><button disabled={busy} onClick={()=>setDeleting(null)}>Keep sale</button><button className="expense-danger" disabled={busy} onClick={()=>run(()=>onDelete(sale.id))}>{busy?'Deleting…':'Confirm delete'}</button></div></div> : <div className="expense-actions"><button disabled={busy||locked(sale)} onClick={()=>choose(sale)}>Edit</button><button disabled={busy||locked(sale)} onClick={()=>choose(sale,true)}>Delete</button>{locked(sale)&&<span>Locked period</span>}</div>}
    </article>)}
  </details>;
}
