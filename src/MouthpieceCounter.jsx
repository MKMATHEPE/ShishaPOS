import {validCount} from './stockSurveyModel.js';
import {mouthpieceTotal} from './mouthpieceCount.js';
export default function MouthpieceCounter({value,onChange,method,onMethod}) {
 const counted=validCount(value),total=counted?Number(value):0,full=Math.floor(total/100),loose=total%100;
 const update=(bags,pieces)=>{try{onChange(mouthpieceTotal(bags,pieces,100));}catch{/* Retain the last valid whole-piece count. */}};
 const input=(raw,kind)=>{if(raw===''){onChange('');return;}if(/^\d+$/.test(raw))update(kind==='full'?Number(raw):full,kind==='loose'?Number(raw):loose);};
 return <>
   <div className="survey-full-row"><label className="survey-whole-label" htmlFor="mouthpiece-bags">Full bags</label><div className="survey-stepper"><button type="button" aria-label="Fewer mouthpiece bags" disabled={!full} onClick={()=>update(full-1,loose)}>−</button><input id="mouthpiece-bags" type="number" min="0" max="100000" step="1" inputMode="numeric" placeholder="0" value={counted?full:''} onChange={e=>input(e.target.value,'full')}/><button type="button" aria-label="More mouthpiece bags" onClick={()=>update(full+1,loose)}>＋</button></div></div>
   <div className="mouthpiece-method"><span>Open bag</span><div role="group" aria-label="Open bag count method">{['Estimate','Exact'].map(label=><button type="button" key={label} aria-pressed={method===label} onClick={()=>onMethod(label)}>{label}</button>)}</div></div>
   {method==='Exact'?<div className="survey-full-row mouthpiece-loose-row"><label className="survey-whole-label" htmlFor="mouthpiece-loose">Loose pieces</label><div className="survey-stepper"><button type="button" aria-label="Fewer loose mouthpieces" disabled={!total} onClick={()=>onChange(String(total-1))}>−</button><input id="mouthpiece-loose" type="number" min="0" max="99" step="1" inputMode="numeric" placeholder="0" value={counted?loose:''} onChange={e=>input(e.target.value,'loose')}/><button type="button" aria-label="More loose mouthpieces" onClick={()=>update(full,loose+1)}>＋</button></div></div>:<div className="mouthpiece-estimates" role="group" aria-label="Estimated open bag remaining">{[['None',0],['¼',25],['½',50],['¾',75]].map(([label,pieces])=><button type="button" key={label} aria-pressed={counted&&loose===pieces} onClick={()=>{update(full,pieces);}}>{label}</button>)}</div>}
   <div className="survey-total"><span>{method==='Estimate'?'Estimated total':'Total'}</span><strong>{counted?`${full} ${full===1?'bag':'bags'} + ${loose} pieces`:'Not counted'}</strong></div>
 </>;
}
