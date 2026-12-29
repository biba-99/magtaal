/* Жагсаалт доторх дууг дангаар нь нээх: «Дуунууд» цэстэй адил харагдац, гэхдээ тухайн жагсаалтын ая, засварласан үг аккордтой.
   Том дэлгэц дээр жагсаалт зүүн талд баганаар үлдэж, дуу баруун талд гарна. «Удирдах» товч хэвээрээ */
{ const E=i=>document.getElementById(i), B=()=>document.body, on=i=>E(i).classList.contains("on");
const st=document.createElement("style"); st.textContent=`body.sset #songSheet{z-index:22}
body.sset.ss{--ssw:clamp(310px,34vw,400px)}body.sset.ss #setSheet .sl-ctl{flex-wrap:wrap}body.sset.ss #setSheet{right:auto;width:var(--ssw);max-width:none;border-right:1px solid var(--line)}body.sset.ss #editSheet{left:var(--ssw)}
body.sset.ss #setSheet .sl-song.now{background:var(--accent-soft);box-shadow:inset 4px 0 0 var(--accent)}
body.sset.ss:has(#editSheet.on) #setSheet{pointer-events:none}body.sset.ss:has(#editSheet.on) #setSheet .sl-top.open{pointer-events:auto}`; document.head.append(st);
const list=()=>((state.sets.get(cur.set)||{}).items)||[];
function itOf(){ const L=list(); if(!L[cur.idx]||L[cur.idx].songId!==cur.songId) cur.idx=L.findIndex(x=>x.songId===cur.songId); return L[cur.idx] }
/* Дууны сангийн оронд түр зуур жагсаалтын хувилбарыг нь харуулна */
function withIt(f){ const it=cur.set&&itOf(), s=it&&songOf(it); if(!s) return f(); const M=state.songs; state.songs=new Map(M).set(cur.songId,s); try{ return f() } finally{ state.songs=M } }
function keyIt(){ const it=itOf(), s=it&&songOf(it); if(!s) return; const k=(it.key||"")+"|"+(s.key||""); if(cur.k===k) return; const l=leadSteps(it,s); cur.k=k; cur.steps=(l.steps+12)%12; cur.flat=cur.steps?l.flat:null }
function mark(){ document.querySelectorAll("#sd-songs .sl-song.now").forEach(x=>x.classList.remove("now")); const t=B().classList.contains("sset")&&cur.set===curSet&&document.querySelector(`#sd-songs [data-sopen="${cur.idx}"]`), c=t&&t.closest(".sl-song"); if(c) c.classList.add("now"); return c }
function sync(){ if(cur.set&&on("songSheet")&&!on("setSheet")) hide("songSheet"); B().classList.toggle("sset",!!cur.set&&on("songSheet")); mark() }
function openIt(setId,i){ const it=((state.sets.get(setId)||{}).items||[])[i]; if(!it||!songOf(it)) return;
  cur={songId:it.songId,steps:0,flat:null,fs:cur.fs,chords:cur.chords,set:setId,idx:i}; show("songSheet"); renderSongView(); sync(); setTimeout(()=>{ const c=B().classList.contains("ss")&&mark(); if(c) c.scrollIntoView({block:"nearest"}) },60) }
document.addEventListener("DOMContentLoaded",()=>{
  const oLead=openLead, oView=renderSongView, oDet=renderSetDetail, oSet=openSet, oEd=openSetItemEditor;
  openLead=function(id,only){ only!=null?openIt(id,only):oLead(id) };
  renderSongView=function(){ let n=E("ss-note"); if(!n){ n=document.createElement("div"); n.id="ss-note"; n.className="meta"; n.dataset.noi18n="1"; E("sv-meta").after(n) }
    if(!cur.set){ n.style.display="none"; return oView() } const it=itOf(); if(!it||!songOf(it)){ hide("songSheet"); return }
    keyIt(); withIt(oView); n.textContent=it.note?"📝 "+it.note:""; n.style.display=it.note?"":"none"; E("sv-edit").style.display=canEditSet()&&canWrite&&perm("sets")&&(canEditSongs()||lyricsByRequest())?"":"none" };
  renderSetDetail=function(...a){ const r=oDet(...a); if(cur.set&&on("songSheet")){ renderSongView(); mark() } return r };
  openSet=function(id){ if(cur.set&&cur.set!==id&&on("songSheet")) hide("songSheet"); return oSet(id) };
  openSetItemEditor=function(id,i){ if(cur.set===id&&on("songSheet")&&cur.idx!==i) openIt(id,i); return oEd(id,i) };
  const e0=E("sv-edit").onclick; E("sv-edit").onclick=e=>cur.set?openSetItemEditor(cur.set,(itOf(),cur.idx)):e0(e);
  for(const b of ["tg-flat","sv-addset"]){ const f=E(b).onclick; E(b).onclick=e=>withIt(()=>f(e)) }
  /* Баруун талд засаж байхад жагсаалтаас өөр дуу дарвал: засварыг хадгалаад тэр дууг нээнэ */
  let next=null, busy=false; document.addEventListener("click",async e=>{ if(!B().classList.contains("sset")||!B().classList.contains("ss")||!on("editSheet")) return; const t=e.target.closest("#sd-songs [data-sopen]"); if(!t) return; e.stopPropagation(); next=+t.dataset.sopen; if(busy) return; busy=true;
    try{ await finishEditing(); if(!on("editSheet")) openIt(curSet,next) }finally{ busy=false } },true);
  const o=new MutationObserver(sync); for(const i of ["songSheet","setSheet"]) o.observe(E(i),{attributes:true,attributeFilter:["class"]});
}); }
