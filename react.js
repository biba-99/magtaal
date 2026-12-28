/* 👍 Мөргөлийн дараах ярианы хариу дээрх эможи.
   Шинэ дүрэм шаардахгүй: talk цуглуулгад rx_<мессеж>_<санамсаргүй> нэртэй, week нь RX_W бичлэг болж хадгална (ярианд харагдахгүй, мэдэгдэл явуулахгүй).
   Нэг хүн нэг мессежид нэг эможи: өөрийг сонговол солигдоно, ижлийг дарвал буцна */
const RX_W="0000-00-00", RX_Q=["👍","❤️","😆","😮","😢","🙏"], RX_LS="magtaal-rx-v1",
  RX_ALL=["🙌","👏","🎉","🔥","💯","✨","🌟","💪","🤝","🫶","🤗","🥰","😍","😊","😄","😂","🤣","😇","🥹","😭","🤔","😅","😎","🥳","👌","✅","🎵","🎶","🎸","🎹","🥁","🎤","🎧","📖","✝️","🕊️","⛪","☕","🌈","🌹","💛","💚","💙","💜"];
const RX_RE=/\p{RI}{2}|[0-9#*]\uFE0F?⃣|\p{Extended_Pictographic}[\u{E0020}-\u{E007F}\p{EMod}\uFE0F]*(?:\u200D\p{Extended_Pictographic}[\p{EMod}\uFE0F]*)*/gu;
const rxFind=s=>String(s||"").match(RX_RE)||[], rxKey=s=>s.replace(/\uFE0F/g,"");
let rxOpen="";
const rxMe=()=>mode==="db"?myEmail():"", rxMsg=id=>/^rx_(.+)_[^_]+$/.exec(id);
/* Мессеж бүрийн эможи: хүн бүрийн хамгийн сүүлийнх нь л тооцогдоно */
function rxOf(id){
  const by=new Map(); fmTalk.forEach(x=>{ if(x.week!==RX_W) return; const m=rxMsg(x.id), e=rxFind(x.text)[0]; if(!m||m[1]!==id||!e) return; const o=by.get(x.by||""); if(!o||x.createdAt>o.at) by.set(x.by||"",{id:x.id,e,by:x.by||"",name:x.name,at:x.createdAt}) });
  return [...by.values()].sort((a,b)=>a.at-b.at);
}
const rxMine=id=>rxOf(id).find(r=>r.by===rxMe());
const rxLast=()=>{ try{ return JSON.parse(localStorage.getItem(RX_LS)||"[]").filter(e=>rxFind(e)[0]===e).slice(0,1) }catch(e){ return [] } };
function rxHtml(m,me){
  const G=new Map(); rxOf(m.id).forEach(r=>{ const k=rxKey(r.e), g=G.get(k)||{e:r.e,n:0}; g.n++; if(r.by===rxMe()) g.me=true; G.set(k,g) });
  const L=[...G.values()].sort((a,b)=>b.n-a.n), mine=L.find(g=>g.me), k=mine?rxKey(mine.e):"";
  const pick=rxOpen===m.id?`<div class="rx-p">${[...RX_Q,...rxLast()].map(e=>`<button data-rxe="${e}" class="${rxKey(e)===k?"on":""}">${e}</button>`).join("")}<button data-rxmore aria-label="${oL("Өөр эможи","Another emoji")}">＋</button></div>`:"";
  return `<div class="rx${me?" me":""}" data-rx="${esc(m.id)}" data-noi18n>${L.map(g=>`<button class="rx-c${g.me?" on":""}" data-rxwho>${g.e}<b>${g.n}</b></button>`).join("")}<button class="rx-a" data-rxadd aria-label="${oL("Эможи дарах","Add a reaction")}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M20 11.5A8.5 8.5 0 1 1 12.5 4"/><path d="M8.5 14.5q3 3 6 0M9 10v.5M14 10v.5M19 2.5v6M16 5.5h6"/></svg></button>${pick}</div>`;
}
async function rxPick(id,e){
  e=rxFind(e)[0]; if(!e) return; if(mode==="db"&&!rxMe()) return toast(oL("Эхлээд нэвтэрнэ үү","Sign in first")); if(offNeed()) return;
  const m=fmTalk.find(x=>x.id===id); if(!m) return; const cur=rxMine(id), old=fmTalk.filter(x=>x.week===RX_W&&(x.by||"")===rxMe()&&(rxMsg(x.id)||[])[1]===id).map(x=>x.id);
  if(!RX_Q.some(q=>rxKey(q)===rxKey(e))) try{ localStorage.setItem(RX_LS,JSON.stringify([e])) }catch(_){}
  rxOpen="";
  try{
    if(!cur||rxKey(cur.e)!==rxKey(e)) await fmPut("talk","rx_"+id+"_"+newId().replace(/_/g,""),{week:RX_W,q:m.q,text:e,name:(fmAuthor()||rxMe()||tr("Би")).slice(0,80),by:rxMe(),createdAt:Date.now()});
    await Promise.all(old.map(x=>fmDel("talk",x)));
  }catch(err){ fmFail(err) }
  renderForms();
}
/* Мессеж устахад эможиг нь хамт цэвэрлэнэ (эрх хүрэхгүй нь үлдэвч хаана ч харагдахгүй) */
const rxDrop=id=>fmTalk.filter(x=>x.week===RX_W&&(rxMsg(x.id)||[])[1]===id).forEach(x=>fmDel("talk",x.id).catch(()=>{}));
function rxMore(id){
  openModal(`<div data-noi18n><h2>${oL("Эможи сонгох","Pick an emoji")}</h2><input class="in" id="rx-in" autocomplete="off" style="font-size:20px" placeholder="${oL("Гараасаа эможи оруулна","Type any emoji")}"><div class="rx-g">${[...RX_Q,...RX_ALL].map(e=>`<button data-e="${e}">${e}</button>`).join("")}</div><div class="row" style="margin-top:12px"><span style="flex:1"></span><button class="btn small" data-mclose>${oL("Хаах","Close")}</button></div></div>`);
  const go=e=>{ closeModal(); rxPick(id,e) }, i=document.getElementById("rx-in");
  document.getElementById("modalBox").onclick=e=>{ const b=e.target.closest("[data-e]"); if(b) go(b.dataset.e) };
  /* ZWJ, арьсны өнгөтэй эможи хэсэгчилж орж ирж болох тул түр хүлээнэ */
  let t; i.oninput=()=>{ clearTimeout(t); const L=rxFind(i.value), e=L[L.length-1]; if(e) t=setTimeout(()=>{ if(i.isConnected&&document.getElementById("modal").classList.contains("on")) go(e) },350); else if(i.value.trim()) i.value="" };
}
function rxWho(id){
  const L=rxOf(id), me=rxMine(id); if(!L.length) return;
  openModal(`<div data-noi18n><h2>${oL("Эможи дарсан хүмүүс","Reactions")} (${L.length})</h2>${L.map(r=>`<div class="rx-w"><span>${r.e}</span><b>${esc((r.by&&nameOf(r.by))||r.name||r.by)}</b>${me&&r.id===me.id?`<button class="btn small" id="rx-un">${oL("Буцаах","Remove")}</button>`:""}</div>`).join("")}<div class="row" style="margin-top:12px"><span style="flex:1"></span><button class="btn small" data-mclose>${oL("Хаах","Close")}</button></div></div>`);
  document.getElementById("modalBox").onclick=e=>{ if(e.target.id==="rx-un"){ closeModal(); rxPick(id,me.e) } };
}
document.addEventListener("click",e=>{
  const w=e.target.closest("[data-rx]"), b=w&&e.target.closest("button"), id=w&&w.dataset.rx;
  if(!b){ if(rxOpen&&!w){ rxOpen=""; document.querySelectorAll(".rx-p").forEach(x=>x.remove()) } return }
  if("rxadd" in b.dataset){ rxOpen=rxOpen===id?"":id; renderForms(); return }
  if("rxwho" in b.dataset) return rxWho(id);
  if("rxmore" in b.dataset){ rxOpen=""; renderForms(); return rxMore(id) }
  if(b.dataset.rxe) rxPick(id,b.dataset.rxe);
});
document.head.insertAdjacentHTML("beforeend",`<style>.rx{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin:4px 0 0 26px}.rx.me{justify-content:flex-end;margin-right:4px}.rx-c,.rx-a{border:1px solid var(--line);background:var(--card);border-radius:999px;height:30px;padding:0 9px;font-size:15px;display:inline-flex;align-items:center;gap:4px}.rx-c b{font-size:12.5px;color:var(--muted)}.rx-c.on{border-color:var(--accent);background:var(--accent-soft)}.rx-c.on b{color:var(--accent)}.rx-a{color:var(--muted);padding:0 7px}
.rx-p{flex-basis:100%;display:flex;max-width:360px;padding:4px;border:1px solid var(--line);border-radius:999px;background:var(--card);box-shadow:0 6px 20px rgba(0,0,0,.18);animation:rxp .15s ease-out}.rx.me .rx-p{margin-left:auto}.rx-p button{flex:1;min-width:0;height:42px;border:0;border-radius:50%;background:none;font-size:25px;padding:0;line-height:1}.rx-p button.on{background:var(--accent-soft)}.rx-p button:active,.rx-g button:active{transform:scale(1.25)}.rx-p [data-rxmore]{font-size:20px;color:var(--muted)}@keyframes rxp{from{opacity:0;transform:scale(.9)}}
.rx-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:2px;margin-top:10px}.rx-g button{border:0;background:none;font-size:27px;height:46px;padding:0;line-height:1}.rx-w{display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--line)}.rx-w span{font-size:24px}.rx-w b{flex:1;font-weight:500}</style>`);
