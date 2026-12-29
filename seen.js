/* 👀 «Багийн гишүүд» дэх нэр бүр дээр: апп-д сүүлд хэзээ орсон, мэдэгдлээ асаасан эсэх. Зөвхөн эзэмшигчид харагдана.
   Мэдээлэл нь Supabase дээрх «seen» функцэд: и-мэйл биш, зөвхөн хэш ба өдөр хадгалагдана */
const SN_URL="https://evhqlkworrwmtfxkgdba.supabase.co/functions/v1/seen", SN_LS="magtaal-seen-hi";
let snD=null, snAt=0, snBusy=false, snErr=false, snT=null;
const snDay=()=>new Date(Date.now()+288e5).toISOString().slice(0,10), snOk=()=>mode==="db"&&me&&me.getIdToken&&!offNow();
async function snCall(act){ const r=await fetch(SN_URL,{method:"POST",body:JSON.stringify({c:HOST,tok:await me.getIdToken(),act})}); if(!r.ok) throw new Error(r.status); return r.json() }
/* Нэвтэрсэн хүн апп-аа нээхэд өдөрт нэг удаа тэмдэглэнэ */
async function snHi(){ if(!snOk()) return; const k=[HOST,myEmail(),snDay()].join("|"); try{ if(localStorage.getItem(SN_LS)===k) return; await snCall("hi"); localStorage.setItem(SN_LS,k) }catch(e){ console.warn("seen",e&&e.message) } }
const snSoon=()=>{ clearTimeout(snT); snT=setTimeout(snHi,3000) };
async function snLoad(){ if(snBusy||!isOwner||!snOk()||Date.now()-snAt<(snErr?3e4:3e5)) return; snBusy=true; snAt=Date.now(); try{ snD=await snCall("list"); snErr=false }catch(e){ snErr=true; console.warn("seen",e&&e.message) } snBusy=false; snPaint() }
function snOf(m){ const e=mailOf(m), n=low(m.name).slice(0,60), H=[e&&vsHash(e),n&&vsHash("nm|"+n)].filter(Boolean); return {mail:!!e,day:H.map(h=>snD.day[h]||"").sort().pop()||"",on:H.some(h=>snD.on.includes(h))} }
function snWhen(d){ const n=Math.round((Date.parse(snDay())-Date.parse(d))/864e5); return n<=0?oL("Өнөөдөр орсон","Opened today"):n===1?oL("Өчигдөр орсон","Opened yesterday"):n<7?oL(n+" хоногийн өмнө орсон","Opened "+n+" days ago"):oL(d.replace(/-/g,"/")+"-нд орсон","Opened "+d) }
function snPaint(){
  const w=document.getElementById("mem-wrap"); if(!w) return; w.querySelectorAll(".sn").forEach(x=>x.remove()); if(!isOwner||mode!=="db") return;
  const top=h=>w.querySelector("summary").insertAdjacentHTML("afterend",`<div class="sn help" data-noi18n style="margin:0 0 10px">${h}</div>`);
  if(!snD){ if(snErr) top(oL("Апп-д орсон эсэхийг одоо уншиж чадсангүй.","Could not load who opened the app.")); return }
  const X=new Map([...state.members].map(([i,m])=>[i,snOf(m)])), V=[...X.values()];
  top(`📱 ${oL("Апп-д орсон","Opened the app")}: <b>${V.filter(x=>x.day).length}/${V.length}</b> · 🔔 ${oL("Мэдэгдэл асаасан","Notifications on")}: <b>${V.filter(x=>x.on).length}/${V.length}</b><br>${oL("Зөвхөн танд харагдана. Апп-д орсныг 2026/12/29-өөс тоолж байна.","Only you see this. Opens are counted from 2026/12/29.")}`);
  w.querySelectorAll("[data-member]").forEach(b=>{ const x=X.get(b.dataset.member), g=b.querySelector(".grow"); if(!x||!g) return; const c=(on,t)=>`<span style="color:var(${on?"--ok":"--muted"});${on?"font-weight:600":""}">${t}</span>`;
    g.insertAdjacentHTML("beforeend",`<div class="sn s" data-noi18n style="margin-top:4px;display:flex;flex-wrap:wrap;gap:2px 12px">${c(x.day,"📱 "+(x.day?snWhen(x.day):x.mail?oL("Ороогүй","Not opened"):oL("И-мэйл бүртгээгүй","No e-mail added")))}${c(x.on,x.on?"🔔 "+oL("Асаасан","On"):"🔕 "+oL("Асаагаагүй","Off"))}</div>`) });
}
document.addEventListener("DOMContentLoaded",()=>{
  const t=renderTeam; renderTeam=function(){ t(); try{ snPaint(); if(tab==="team") snLoad() }catch(e){ console.warn("seen",e) } };
  const a=renderAuth; renderAuth=function(){ a(); if(!isOwner) snD=null; snSoon() };
  const o=openSettings; openSettings=function(k){ o(k); setTimeout(()=>{ const g=document.getElementById("pn-box"); if(g&&me&&!isOwner) g.insertAdjacentHTML("afterend",`<div class="help" data-noi18n style="margin:6px 0 0">${oL("Апп-д сүүлд орсон өдөр, мэдэгдэл асаасан эсэх нь тань багийн ахлагчид харагдана.","Your team leader can see the day you last opened the app and whether your notifications are on.")}</div>`) }) };
  document.addEventListener("click",e=>{ if(e.target.closest('.tabs [data-tab="team"]')) setTimeout(snLoad) });
  document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible") snSoon() }); snSoon();
});
