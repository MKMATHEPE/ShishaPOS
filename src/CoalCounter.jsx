import {coalCount,coalPieces,validCount} from './stockSurveyModel.js';
export default function CoalCounter({value,size,onSize,onChange}) {
 const {full,loose,total}=coalCount(value,size);
 const counted=validCount(value),kind=size===72?'large':'small';
 const update=(boxes,pieces)=>{try{onChange(coalPieces(boxes,pieces,size));}catch{/* Invalid values leave the confirmed count unchanged. */}};
 const field=(raw,which)=>{if(raw===''){onChange('');return;}if(!/^\d+$/.test(raw))return;update(which==='full'?Number(raw):full,which==='loose'?Number(raw):loose);};
 return <>
   <p className="survey-whole-label">Box size</p>
   <div className="coal-box-sizes" role="group" aria-label="Coal box size">{[72,36].map(pack=><button type="button" key={pack} aria-pressed={pack===size} onClick={()=>{onSize(pack);if(counted){try{onChange(coalPieces(full,loose,pack));}catch{/* Retain a valid total. */}}}}>{pack===72?'Large':'Small'} · {pack} pieces</button>)}</div>
   <div className="survey-full-row"><label className="survey-whole-label" htmlFor="coal-boxes">Full boxes</label><div className="survey-stepper"><button type="button" aria-label="Fewer coal boxes" disabled={full===0} onClick={()=>update(Math.max(0,full-1),loose)}>−</button><input id="coal-boxes" type="number" min="0" max="277777" step="1" inputMode="numeric" placeholder="0" value={counted?full:''} onChange={e=>field(e.target.value,'full')}/><button type="button" aria-label="More coal boxes" onClick={()=>update(full+1,loose)}>＋</button></div></div>
   <div className="survey-full-row"><label className="survey-whole-label" htmlFor="coal-loose">Loose pieces</label><div className="survey-stepper"><button type="button" aria-label="Fewer loose coal pieces" disabled={total===0} onClick={()=>onChange(String(total-1))}>−</button><input id="coal-loose" type="number" min="0" max={size-1} step="1" inputMode="numeric" placeholder="0" value={counted?loose:''} onChange={e=>field(e.target.value,'loose')}/><button type="button" aria-label="More loose coal pieces" onClick={()=>update(full,loose+1)}>＋</button></div></div>
   <div className="survey-total"><span>Total</span><strong>{counted?<>{full} {kind} {full===1?'box':'boxes'} + {loose} pieces<small>{total} pieces altogether</small></>:'Not counted'}</strong></div>
 </>;
}
