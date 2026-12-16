export const FLAVOURS = [
  { id: "lk", name: "Lady Killer", short: "LK", icon: "🌹", bg: "#fff1f2", color: "#be123c", border: "#fecdd3" },
  { id: "mc", name: "Mint Cream", short: "MC", icon: "🍃", bg: "#ecfdf5", color: "#047857", border: "#a7f3d0" },
  { id: "bn", name: "Berlin Nights", short: "BN", icon: "🌙", bg: "#f6f4ef", color: "#4a4843", border: "#d8d4cb" },
  { id: "gm", name: "Gum & Mint", short: "GM", icon: "🫧", bg: "#f0fdfa", color: "#0f766e", border: "#99f6e4" },
  { id: "jk", name: "Joker", short: "JK", icon: "🃏", bg: "#fffbeb", color: "#b45309", border: "#fde68a" },
  { id: "hh", name: "Honey Hunter", short: "HH", icon: "🍯", bg: "#fff7ed", color: "#c2410c", border: "#fed7aa" },
  { id: "l66", name: "Love 66", short: "L66", icon: "♥", bg: "#fff1f2", color: "#9f3656", border: "#fecdd3" },
  { id: "sm", name: "Sheik Money", short: "SM", icon: "♛", bg: "#ecfdf5", color: "#25705a", border: "#a7f3d0" },
];
export function makeMix(parts) {
 if(parts.length!==2||parts[0].id===parts[1].id)return null;
 const sorted=[...parts].sort((a,b)=>a.id.localeCompare(b.id));
 return {id:`mix-${sorted.map(p=>p.id).join('-')}`,name:`Mix: ${sorted.map(p=>p.name).join(' + ')}`,short:'Mix',icon:'↔',bg:'#f6f4ef',color:'#48463f',border:'#d8d4cb'};
}
export function mixParts(flavour) {
 const name=typeof flavour==='string'?flavour:flavour?.name;
 if(!name?.startsWith('Mix: '))return null;
 const names=name.slice(5).split(' + ');
 const parts=names.map(name=>FLAVOURS.find(f=>f.name===name));
 return parts.length===2&&parts.every(Boolean)&&parts[0].id!==parts[1].id?parts:null;
}
export function flavourServing(flavour,name) {
 const parts=mixParts(flavour);
 const key=value=>String(value??'').toLowerCase().replace(/[^a-z0-9]/g,'');
 return parts?parts.some(p=>key(p.name)===key(name))?0.5:0:key(typeof flavour==='string'?flavour:flavour?.name)===key(name)?1:0;
}
