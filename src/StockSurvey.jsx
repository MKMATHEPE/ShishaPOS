import {createPortal} from 'react-dom';
import MouthpieceCounter from './MouthpieceCounter.jsx';
import CoalCounter from './CoalCounter.jsx';
import {useEffect,useState} from 'react';
import {boxParts,boxCount,boxValue,toggleBoxPart,validCount,isRemainingStockItem,remainingStockName} from './stockSurveyModel.js';
function FillBox({fill=1,small=false}) {return <span className={`survey-fill-box${small?' is-small':''}`} aria-hidden="true"><i style={{height:`${fill*100}%`}}/></span>;}
export default function StockSurvey({lines,draft,onChange,busy,ready,pendingOrders,onSave,onCancel,skipHost,initialProgress,onProgress}) {
 const items=lines.filter(isRemainingStockItem);
 const [index,setIndex]=useState(()=>Math.max(0,Math.min(items.length-1,Number.isInteger(initialProgress?.index)?initialProgress.index:0))),[review,setReview]=useState(initialProgress?.review===true);
 const [mouthpieceMethod,setMouthpieceMethod]=useState(initialProgress?.mouthpieceMethod==='Estimate'?'Estimate':'Exact');
 const [editingReview,setEditingReview]=useState(initialProgress?.editingReview===true);
 useEffect(()=>{onProgress?.({index,review,mouthpieceMethod,editingReview});},[onProgress,index,review,mouthpieceMethod,editingReview]);
 const item=items[index],answered=items.filter(row=>validCount(draft[row.key])).length;
 const write=(key,value)=>onChange(current=>({...current,[key]:value}));
 const next=()=>{if(editingReview){setEditingReview(false);setReview(true);return;}if(index<items.length-1)setIndex(index+1);else setReview(true);};
 const parts=item?boxCount(draft[item.key]):null;
 const invalid=items.some(row=>draft[row.key]!==''&&draft[row.key]!=null&&!validCount(draft[row.key]));
 const changed=row=>validCount(draft[row.key])&&Math.abs(Number(draft[row.key])-row.quantity)>.001;
 return <div className={`stock-survey${review?' is-review':''}`}>
   {!review && item && skipHost && createPortal(<button type="button" className="stock-survey-skip" disabled={busy} onClick={next}><span aria-hidden="true">»</span><span>SKIP</span></button>,skipHost)}
   <div className="stock-survey-heading"><h3>{review?'Review counts':item?remainingStockName(item):'Stock Taking'}</h3><small>{review?`${answered}/${items.length} counted`:`${index+1} of ${items.length}`}</small></div>
   {review?<>
     {items.map((row,i)=>({row,index:i})).sort((a,b)=>Number(validCount(draft[a.row.key]))-Number(validCount(draft[b.row.key]))).map(({row,index:rowIndex})=><button type="button" className="survey-review-row" key={row.key} disabled={busy} aria-label={`Edit ${remainingStockName(row)} count`} onClick={()=>{setIndex(rowIndex);setEditingReview(true);setReview(false);}}><span className="survey-review-item"><span className="stock-item-name">{remainingStockName(row)}</span>{changed(row)&&<small>Previous: {row.quantity} {row.unit}</small>}</span><strong className={validCount(draft[row.key])?'':'is-uncounted'}>{validCount(draft[row.key])&&row.name==='Mouth Pieces'&&mouthpieceMethod==='Estimate'?'≈ ':''}{validCount(draft[row.key])?`${row.flavour?boxCount(draft[row.key]).label:draft[row.key]} ${row.unit}`:`${row.flavour?boxCount(row.quantity).label:row.quantity} ${row.unit}`}</strong><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m16 3 5 5-12 12-6 1 1-6Z"/><path d="m14 5 5 5"/></svg></button>)}
     {answered<items.length&&<p className="survey-review-notice" role="status">{items.length-answered} {items.length-answered===1?'skipped item keeps its previous count':'skipped items keep their previous counts'}.</p>}
     <div className="stock-taking-actions"><button disabled={busy} onClick={onCancel}>Cancel</button><button disabled={busy||!ready||!!pendingOrders||invalid||!items.length} onClick={onSave}>{busy?'Saving…':'Save stock count'}</button></div>
   </>:item?<fieldset disabled={busy} className="survey-question">
     {item.name==='Mouth Pieces'?<MouthpieceCounter value={draft[item.key]??''} method={mouthpieceMethod} onMethod={setMouthpieceMethod} onChange={value=>write(item.key,value)}/>:item.name==='Coal'?<CoalCounter value={draft[item.key]??''} onChange={value=>write(item.key,value)}/>:item.flavour?<>
       <div className="survey-full-row"><label className="survey-whole-label" htmlFor="survey-whole">Full boxes</label>
       <div className="survey-stepper"><button type="button" aria-label="Fewer full boxes" onClick={()=>write(item.key,boxValue(Math.max(0,parts.full-1),parts.part))}>−</button><input id="survey-whole" type="number" min="0" max="10000000" step="1" inputMode="numeric" placeholder="Count" value={draft[item.key]===''?'':parts.full} onChange={e=>{const value=e.target.value;if(value===''){write(item.key,'');return;}if(/^\d+$/.test(value))write(item.key,boxValue(value,parts.part));}}/><button type="button" aria-label="More full boxes" onClick={()=>write(item.key,boxValue(parts.full+1,parts.part))}>＋</button></div></div>
       <p className="survey-whole-label">Part box</p><div className="survey-fractions" role="group" aria-label="Part of another box">{boxParts.filter(part=>part.value!==0&&part.value!==1/4).map(part=><button type="button" key={part.label} aria-pressed={validCount(draft[item.key])&&parts.part===part.value} onClick={()=>write(item.key,toggleBoxPart(draft[item.key],part.value))}><FillBox small fill={part.value}/><span>{part.label}</span></button>)}</div>
       <div className="survey-total"><span>Total</span><strong>{validCount(draft[item.key])?`${parts.label} boxes`:'Not counted'}</strong></div>
     </>:<div className="survey-unit-count">
       <label className="survey-whole-label" htmlFor="survey-quantity">Remaining {item.unit}</label>
       <div className="survey-stepper">
         <button type="button" aria-label="Fewer remaining units" disabled={!Number(draft[item.key])} onClick={()=>write(item.key,String(Math.max(0,Number(draft[item.key])-1)))}>−</button>
         <input id="survey-quantity" type="number" min="0" max="10000000" step="1" inputMode="numeric" placeholder="Enter count" value={draft[item.key]??''} onChange={e=>{const value=e.target.value;if(value===''||(/^\d+$/.test(value)&&Number(value)<=10000000))write(item.key,value);}}/>
         <button type="button" aria-label="More remaining units" disabled={Number(draft[item.key])>=10000000} onClick={()=>write(item.key,String(Number(draft[item.key]||0)+1))}>＋</button>
       </div>
     </div>}
     <div className="stock-taking-actions"><button type="button" disabled={busy||(!editingReview&&index===0)} onClick={()=>{if(editingReview){setEditingReview(false);setReview(true);}else setIndex(index-1);}}>Back</button><button type="button" disabled={!validCount(draft[item.key])} onClick={next}>{editingReview?'Done':index===items.length-1?'Review counts':'Next →'}</button></div>
   </fieldset>:<p>No stock items available to count.</p>}
 </div>;
}
