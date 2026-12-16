import {latestStockCount,stockCountRecorder} from './stockCountRecorder.js';
import {stockUsage} from './stockUsage.js';
import {fetchStockUsage} from './stockUsageDb.js';
import {previousStockCount,previousQuantity} from './previousStockCount.js';
import {readStockCount,writeStockCount,clearStockCount} from './stockCountRecovery.js';
import StockSurvey from './StockSurvey.jsx';
import {surveyDraft,stockCountSummary,retainedCountDraft,isRemainingStockItem,remainingStockName} from './stockSurveyModel.js';
import {createPortal} from 'react-dom';
import { formHasChanges } from './formDirty.js';
import { confirmDiscard, useUnsavedChanges } from "./unsavedChanges";
import { useCallback, useEffect, useRef, useState } from 'react';
import StockItemPhoto from './StockItemPhoto.jsx';
import { supabase } from './supabase';
import { stockLines, countPayload } from './stockTakingModel';

export default function StockTaking({ users=[], canViewRecorder=false, ownerId, stock, refreshStock, pendingOrders, isAdmin, actionsHost, showRecordAction=true, onCountingChange }) {
  const [sessions, setSessions] = useState([]);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState(null);
  const [restoredProgress,setRestoredProgress]=useState(null);
  const [recoveryAvailable,setRecoveryAvailable]=useState(()=>{try{return !!readStockCount(window.localStorage,ownerId);}catch{return true;}});
  const [skipHost,setSkipHost]=useState(null);
  useEffect(()=>{onCountingChange?.(!!mode);},[mode,onCountingChange]);
  const [draft, setDraft] = useState({});
  const [baseline, setBaseline] = useState([]);
  const [message, setMessage] = useState('');
  const persistProgress=useCallback(progress=>{
    if(!mode)return;
    try { writeStockCount(window.localStorage,ownerId,{baseline,draft,progress}); setRecoveryAvailable(true); }
    catch { setMessage('Your count is kept on this page, but this device could not save a recovery copy.'); }
  },[mode,ownerId,baseline,draft]);

  const [busy, setBusy] = useState(false);
  const saveRunning = useRef(false);
  const [historyId, setHistoryId] = useState(null);
  const [editingKey, setEditingKey] = useState(null);
  useUnsavedChanges(mode !== null && formHasChanges(draft,surveyDraft(baseline)));
  const lines = stockLines(stock);
  const load = async () => {
    const { data, error } = await supabase.from('pos_stocktakes').select('*').order('opened_at', { ascending: false }).limit(20);
    setReady(!error);
    setSessions(data ?? []);
    setLoading(false);
    if (error) setMessage('Stock taking is awaiting database activation. You can preview a count below.');
  };
  useEffect(() => {
    let alive = true;
    supabase.from('pos_stocktakes').select('*').order('opened_at', { ascending: false }).limit(20).then(({data,error}) => {
      if (!alive) return;
      setSessions(data ?? []); setReady(!error); setLoading(false);
      if (error) setMessage('Stock taking is awaiting database activation. You can preview a count below.');
    });
    return () => { alive = false; };
  }, []);
  const start = async action => {
    setBusy(true); setMessage('');
    try {
      const latest = await refreshStock();
      if (!latest) throw new Error('Connect to refresh stock before counting.');
      const snapshot = stockLines(latest);
      const saved=readStockCount(window.localStorage,ownerId);
      setRestoredProgress(saved?.progress??null);
      setEditingKey(null); setBaseline(saved?.baseline??snapshot); setDraft(saved?.draft??surveyDraft(snapshot)); setMode(action);
      if(saved)setMessage('Unfinished count restored.');
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  };
  const save = async () => {
    if (!ready || busy || pendingOrders || saveRunning.current) return;
    saveRunning.current = true;
    setBusy(true); setMessage('');
    try {
      const counts = countPayload(baseline, retainedCountDraft(baseline,draft));
      const expected = Object.fromEntries(baseline.map(item => [item.key, item.quantity]));
      const { data, error } = await supabase.rpc('record_pos_stocktake', { action: mode, counts, expected_counts: expected, closing_note: '' });
      if (error) throw error;
      if (!data) throw new Error("Stock count was not confirmed. Please try again.");
      try { clearStockCount(window.localStorage,ownerId); } catch { /* Saving is already confirmed by the database. */ }
      setRecoveryAvailable(false); setMode(null); setEditingKey(null);
      await refreshStock(); await load(); setMessage(`Stock record saved. ${stockCountSummary(baseline,draft)}.`);
    } catch(error) { setMessage(error.message || 'Could not save. Refresh stock and try again.'); }
    finally { saveRunning.current = false; setBusy(false); }
  };
  function renderCountRow(item) {
    const editing = editingKey === item.key;
    return <div className="stock-taking-row stock-count-row" key={item.key}>
      <label htmlFor={`count-${item.key}`}><span className="stock-item-name"><StockItemPhoto name={item.name} />{remainingStockName(item)}</span><small>{item.unit}</small></label>
      <span>{item.quantity.toFixed(2)}</span>
      {editing ? <input disabled={busy} autoFocus id={`count-${item.key}`} aria-label={`${item.name} counted ${item.unit}`} type="number" inputMode="decimal" min="0" step="0.001" placeholder="Count" value={draft[item.key] ?? ''} onChange={event=>setDraft(prev=>({...prev,[item.key]:event.target.value}))} /> : <strong>{draft[item.key] ?? '—'}</strong>}
      <button disabled={busy} onClick={()=>setEditingKey(editing ? null : item.key)}>{editing ? 'Done' : 'Edit'}</button>
    </div>;
  }
  const previousCount=previousStockCount(sessions);
  const [usageData,setUsageData]=useState(null);
  const previousTime=previousCount?.closed_at;
  useEffect(()=>{
    let alive=true;
    if(!previousTime||!isAdmin)return;
    fetchStockUsage(previousTime,new Date().toISOString()).then(data=>{if(alive)setUsageData({...data,from:previousTime,stock});}).catch(()=>{if(alive)setUsageData(null);});
    return ()=>{alive=false;};
  },[previousTime,isAdmin,stock]);
  const usageFor=item=>stockUsage(item,previousCount,isAdmin&&usageData?.from===previousTime&&usageData?.stock===stock?usageData:undefined);
  const latestCount=latestStockCount(sessions);
  const history = sessions.find(row => row.id === historyId);
  const formatTime = value => new Date(value).toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg', dateStyle: 'medium', timeStyle: 'short' });
  return <section className="stock-taking">
    {showRecordAction && actionsHost && createPortal(<button className="record-stock-inline" aria-pressed={!!mode} disabled={loading || busy || !!mode} onClick={()=>start('count')}>Stock Taking</button>,actionsHost)}
    <div className="stock-taking-heading"><h2>Remaining stock</h2><span>Physical count</span></div>
    <div className="stock-count-instruction"><p>Record what is physically remaining.</p><span ref={setSkipHost}/></div>
    {pendingOrders > 0 && <p role="status">Sync offline orders before confirming a count.</p>}
    {message && <p role="status">{message}</p>}
    {!mode&&recoveryAvailable&&<div className="stock-taking-actions"><button type="button" disabled={busy} onClick={()=>start('count')}>Resume unfinished count</button><button type="button" disabled={busy} onClick={()=>{try{clearStockCount(window.localStorage,ownerId);setRecoveryAvailable(false);setMessage('Unfinished count discarded.');}catch{setMessage('Could not discard the saved draft. Please try again.');}}}>Discard draft</button></div>}
    {!mode && <><div className="stock-taking-available"><h3>Available stock</h3>{canViewRecorder&&latestCount&&<p className="stock-count-recorder">Counted by {stockCountRecorder(latestCount,users)} · {formatTime(latestCount.closed_at)}</p>}<div className="stock-comparison-labels"><span>Item</span><span title={previousCount?formatTime(previousCount.closed_at):'No earlier saved count'}>Previous</span><span>Current</span><span title="Consumables used; reusable equipment missing">Used</span></div>{lines.filter(isRemainingStockItem).map(item=><div className="stock-taking-available-row stock-comparison-row" key={item.key}><span className="stock-item-name">{remainingStockName(item)}</span><span className="stock-previous-quantity">{previousQuantity(previousCount,item.key)===null?'—':`${previousQuantity(previousCount,item.key).toFixed(2)} ${item.unit}`}</span><strong>{item.quantity.toFixed(2)} {item.unit}</strong><span className="stock-used-quantity" title={usageFor(item)===null?'Usage needs complete purchase history':item.category==='equipment'?'Missing equipment':'Previous + stock added − current'}>{usageFor(item)===null?'—':`${usageFor(item).toFixed(2)} ${item.unit}${item.category==='equipment'?' missing':''}`}</span></div>)}{isAdmin && <details><summary>Equipment inventory</summary>{lines.filter(item=>!isRemainingStockItem(item)).map(item=><p key={item.key}>{item.name}: {item.quantity} {item.unit}</p>)}</details>}</div>{!actionsHost && <div className="stock-taking-actions"><button disabled={loading || busy} onClick={()=>start('count')}>Stock Taking</button></div>}</>}
    {mode && <>
      <StockSurvey initialProgress={restoredProgress} onProgress={persistProgress} skipHost={skipHost} key={mode} lines={baseline} draft={draft} onChange={setDraft} busy={busy} ready={ready} pendingOrders={pendingOrders} onSave={save} onCancel={async()=>{if(await confirmDiscard()){try{clearStockCount(window.localStorage,ownerId);}catch{setMessage('Could not clear the saved draft. Please try again.');return;}setRecoveryAvailable(false);setMode(null);setEditingKey(null);}}}/>
      {isAdmin && <details><summary>Equipment inventory (unchanged unless edited)</summary>{baseline.filter(item=>!isRemainingStockItem(item)).map(renderCountRow)}</details>}
    </>}
    {isAdmin && sessions.filter(row=>row.status==='closed').length > 0 && <details><summary>Previous remaining counts</summary><div className="stock-taking-history-dates" role="group" aria-label="Previous count dates">{sessions.filter(row=>row.status==='closed').map(row=><button type="button" className="stock-taking-history" aria-pressed={historyId===row.id} key={row.id} onClick={()=>setHistoryId(row.id===historyId?null:row.id)}>{formatTime(row.closed_at)} · {stockCountRecorder(row,users)}</button>)}</div>{history && <div><p className="stock-count-recorder">Counted by {stockCountRecorder(history,users)} · {formatTime(history.closed_at)}</p>{Object.entries(history.closing).sort(([aKey,aCount],[bKey,bCount])=>{const a=lines.find(item=>item.key===aKey),b=lines.find(item=>item.key===bKey);return Number(!!a?.flavour)-Number(!!b?.flavour) || (a?.flavour && b?.flavour ? Number(bCount)-Number(aCount) : 0);}).filter(([key,count])=>lines.find(item=>item.key===key)?.category !== 'equipment' && (Number(count) !== 0 || Number(history.expected[key] ?? 0) !== 0)).map(([key,count])=><p key={key}>{lines.find(item=>item.key===key)?.name ?? key}: {count} · difference {(count-(history.expected[key]??0)).toFixed(3)}</p>)}{history.note && <p>{history.note}</p>}</div>}</details>}
  </section>;
}
