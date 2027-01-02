/* 🔔 Утасны мэдэгдэл ба дүрсэн дээрх тоо (badge)
   Апп хаалттай үед ч ирнэ. Илгээгч нь Supabase дээрх «push» функц: хэнд очихыг тэр өөрөө Firestore-ийн эрхээр шалгаж шийднэ,
   энд зөвхөн «ямар баримт үүссэн» гэдгийг мэдэгдэнэ.   Хүлээн авах, товчлуур дээр дарахыг sw.js хийнэ */
const PN_URL="https://evhqlkworrwmtfxkgdba.supabase.co/functions/v1/push", PN_LS="magtaal-push-v1", PN_NO="magtaal-push-later";
const PN_T=[["duty","🎵","Миний үйлчлэл ойртоход","Before I serve"],["chk","✅","Үйлчлэх өдрийн 9:00 — checklist сануулга","Serving day 9:00 — checklist reminder"],["sch","📅","Миний хуваарь өөрчлөгдсөн","My schedule changed"],["ans","✅","Миний хүсэлт шийдэгдсэн","My request was answered"],["tk","☕","Ням 17:00 — «Мөргөлийн дараах яриа» сануулга","Sunday 17:00 — after-service chat reminder"],["vs","📖","Өдөр бүр 7:00 — Библийн эшлэл","Daily 7:00 — Bible verse"],["tip","💡","Апп-ын зөвлөмж (Да–Ба)","App tips (Mon–Fri)"],["nt","📣","Ахлагчийн зарлал","Leader's announcement"],["news","🆕","Апп-д шинэ зүйл орсон","New in the app"],["set","📋","Жагсаалт үүссэн","New setlist"],["group","🗂","Дууны багц үүссэн","New song group"],["book","📚","Гарын авлага нэмэгдсэн","New handbook"],["form","📝","Маягт бөглөсөн","Form submitted"],["talk","☕","Мөргөлийн дараах яриа","After-service chat"],["rx","🙏","Миний бичсэнд эможи дарсан","Reactions to my messages"],["shift","🔔","Ээлжийн хүсэлт","Shift request"],["req","📨","Дуу, жагсаалтын хүсэлт","Song and setlist requests"],["fb","💬","Санал хүсэлт","Feedback"],["pr","🙏","Залбирлын хүсэлт","Prayer request"]];
let pnEp="", pnT=null, pnBusy=false, pnGoing=null, pnQ=[], pnQt=null, pnTrT=null, pnBt=null;
const pnGet=()=>{ try{ return JSON.parse(localStorage.getItem(PN_LS)||"null")||{} }catch(e){ return {} } }, pnSet=o=>{ try{ localStorage.setItem(PN_LS,JSON.stringify({...pnGet(),...o})) }catch(e){} };
const pnIos=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1), pnAlone=()=>navigator.standalone===true||matchMedia("(display-mode: standalone)").matches;
const pnCan=()=>"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
const pnOn=()=>pnCan()&&!!pnGet().on&&Notification.permission==="granted";
/* Серверт бүртгэгдсэн эсэх: зөвшөөрөл өгсөн ч бүртгэл амжилтгүй бол «Идэвхтэй» гэж харуулахгүй, апп нээх бүрт дахин оролдоно */
const pnReg=()=>{ const g=pnGet(); return pnOn()&&!!g.ep&&(g.at||0)>0 };
async function pnCall(b){ const tok=me&&me.getIdToken?await me.getIdToken():""; const r=await fetch(PN_URL,{method:"POST",keepalive:true,body:JSON.stringify({c:HOST,tok,...b})}); const j=await r.json().catch(()=>({})); if(!r.ok) throw Object.assign(new Error(j.err||r.status),{status:r.status}); return j }

/* ---------- Юу үүссэнийг мэдэх: Firestore руу бичих үйлдлийг ажиглана (offInit-ээс өмнө дуудна) ---------- */
function pnHook(){
  const F=firebase.firestore, D=F.DocumentReference&&F.DocumentReference.prototype; if(!D||D.__pn) return; D.__pn=1;
  const cut=p=>{ if(!HOST) return p; const r="churches/"+HOST+"/"; return p.startsWith(r)?p.slice(r.length):"" };
  const after=(p,f)=>{ p.then(f).catch(()=>{}); return p }, rights=c=>c==="editors"||c==="team"||c==="config";
  const set=D.set; D.set=function(d,...a){ const [c,id,x]=cut(this.path).split("/"), p=set.call(this,d,...a); if(!id||x) return p; if(rights(c)) return after(p,pnTrim); const ev=pnNew(c,id,d||{}); return ev?after(p,()=>pnSend(ev)):p };
  const up=D.update; D.update=function(d,...a){ const [c,id,x]=cut(this.path).split("/"), p=up.call(this,d,...a); if(!id||x) return p; if(rights(c)) return after(p,pnTrim);
    if((c==="requests"&&/^(approved|rejected)$/.test(d&&d.status))||(c==="shiftReq"&&/^(approved|rejected)$/.test(d&&d.state))) return after(p,()=>pnSend({t:"ans",id,k:c==="requests"?"req":"shift"}));
    if(c==="books"&&d&&Array.isArray(d.mails)){ const old=((typeof bkGet==="function"&&bkGet(id))||{}).mails||[], to=d.mails.filter(m=>!old.includes(m)); if(to.length) return after(p,()=>pnSend({t:"book",id,to})) } return p };
  const del=D.delete; D.delete=function(){ const [c,id,x]=cut(this.path).split("/"), p=del.call(this); return id&&!x&&rights(c)?after(p,pnTrim):p };
  const C=F.CollectionReference&&F.CollectionReference.prototype; if(C){ const add=C.add; C.add=function(d){ const p=add.call(this,d); return cut(this.path)==="shiftReq"?after(p,r=>pnSend({t:"shift",id:r.id,x:{name:d.name,status:d.status,date:d.date}})):p } }
}
/* Жагсаалт, багц: шинээр үүссэн эсвэл «Зөвхөн надад» байснаа бусдад нээгдсэн үед */
function pnNew(c,id,d){
  if(c==="sets"||c==="groups"){ const m=offRaw[c]; if(!m||d.vis==="owner") return null; const o=m.get(id); return !o||o.vis==="owner"?{t:c==="sets"?"set":"group",id}:null }
  if(c==="formSub") return d.state==="new"?{t:"form",id}:null; if(c==="talk") { const r=id.startsWith("rx_"), m=r&&rxMsg(id), o=m&&fmTalk.find(x=>x.id===m[1]); return !r?{t:"talk",id}:o&&o.by&&o.by!==myEmail()?{t:"rx",id}:null } if(c==="requests") return d.status==="pending"?{t:"req",id}:null;
  if(c==="prayer") return {t:"pr",id}; if(c==="feedback") return {t:"fb",id,x:{name:d.name||""}}; return null;
}
function pnSend(ev){ pnQ.push(ev); clearTimeout(pnQt); pnQt=setTimeout(pnFlush,900) }
function pnFlush(){ clearTimeout(pnQt); const L=pnQ.splice(0), many=L.filter(x=>x.t==="set"||x.t==="group").length>4; /* олноор нь оруулах үед мэдэгдэхгүй */ for(const ev of L) if(!(many&&(ev.t==="set"||ev.t==="group"))) pnCall({act:"send",ep:pnEp,...ev}).catch(e=>console.warn("push",e&&e.message)) }
addEventListener("pagehide",pnFlush);
/* Эрх өөрчлөгдвөл илгээгч дэх эрхийг шинэчилнэ: хасагдсан хүнд мэдэгдэл очихоо шууд болино */
function pnTrim(){ clearTimeout(pnTrT); pnTrT=setTimeout(()=>{ if(me) pnCall({act:"trim"}).catch(()=>{}) },1500) }

/* ---------- Энэ утсыг бүртгэх ---------- */
async function pnSub(){
  const reg=await navigator.serviceWorker.ready; let k=pnGet().key; if(!k){ k=(await (await fetch(PN_URL)).json()).key; pnSet({key:k}) }
  const raw=Uint8Array.from(atob(k.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)); let s=await reg.pushManager.getSubscription();
  if(s&&s.options&&s.options.applicationServerKey){ const o=new Uint8Array(s.options.applicationServerKey); if(o.length!==raw.length||o.some((x,i)=>x!==raw[i])){ await s.unsubscribe(); s=null } }
  return s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:raw});
}
const pnSig=()=>JSON.stringify(["m4",myEmail(),isOwner,isEditor,myPerm,myTeam&&[myTeam.talk,myTeam.forms],vis.editor,LANG,pnGet().off||[],plNm(),plDays()]);
async function pnTick(force){
  if(pnBusy||mode!=="db"||!pnOn()||offNow()) return; if(!force&&!schedDocs.size&&canSee("sched")&&!plWait){ plWait=1; return pnSoon() } const sig=pnSig(), g=pnGet(); pnBusy=true;
  try{ const s=await pnSub(); pnEp=s.endpoint; if(!force&&g.ep===pnEp&&g.sig===sig&&Date.now()-(g.at||0)<432e5) return;
    const r=await pnCall({act:"sub",sub:s.toJSON(),off:g.off||[],l:LANG,nm:plNm(),duty:plDays(),see:canSee("sched")?1:0}); pnSet({ep:pnEp,sig,at:Date.now(),cats:r.cats||[],ed:!!r.ed}); pnPaint() }
  finally{ pnBusy=false }
}
function pnSoon(){ clearTimeout(pnT); pnT=setTimeout(()=>{ pnTick().catch(e=>console.warn("push",e&&e.message)); pnBar() },3500) }
async function pnEnable(b){
  if(offNeed()) return; if(!pnCan()) return pnHelp(); if(b) b.disabled=true;
  try{ const p=await Notification.requestPermission(); if(p!=="granted"){ pnPaint(); if(p==="denied") pnHelp(); return }
    pnSet({on:true,sig:"",at:0}); while(pnBusy) await new Promise(r=>setTimeout(r,100)); await pnTick(true); pnBar();
    toast(pnReg()?oL("Мэдэгдэл аслаа","Notifications are on"):mode!=="db"||offNow()?oL("Интернэтэд холбогдоод дахин оролдоно уу","Connect to the internet and try again"):oL("Мэдэгдэл бүртгэгдсэнгүй. Дахин оролдоно уу","Notifications were not registered. Please try again")); pnPaint() }
  catch(e){ console.warn("push",e); pnSet({on:false,key:"",at:0}); toast(oL("Асааж чадсангүй — интернэтээ шалгаад дахин оролдоно уу","Could not turn on — check your internet and try again")) }
  finally{ if(b) b.disabled=false; pnPaint() }
}
async function pnDisable(){ const ep=pnEp||pnGet().ep; pnSet({on:false,sig:"",at:0}); pnPaint(); try{ if(ep) await pnCall({act:"unsub",ep}) }catch(e){} toast(oL("Мэдэгдэл унтарлаа","Notifications are off")) }

/* ---------- Харагдац ---------- */
function pnAllowed(){ const g=pnGet(), C=g.cats||[]; return PN_T.filter(([t])=>t==="set"||t==="group"||t==="tip"||t==="vs"||t==="news"||t==="nt"||((t==="duty"||t==="chk"||t==="tk"||t==="sch")&&plNm())||(t==="ans"&&me)||(t==="book"?g.ed:t==="form"?C.some(x=>x.startsWith("form:")):C.includes(t==="rx"?"talk":t))) }
const pnHome=()=>oL("iPhone дээр: доод талын <b>Хуваалцах</b> (□↑) товч → <b>Add to Home Screen</b> (Нүүр дэлгэцэнд нэмэх). Дараа нь нүүр дэлгэцийн дүрсээр нээж, нэвтрээд, мэдэгдлээ асаана.","On iPhone: tap <b>Share</b> (□↑) → <b>Add to Home Screen</b>. Then open the app from that icon, sign in and turn notifications on.");
function pnWhy(){ return pnIos()&&!pnAlone()?pnHome():!pnCan()?oL("Энэ хөтөч мэдэгдэл дэмжихгүй байна. Апп-аа Chrome эсвэл Safari-аар нээнэ үү (Messenger, Facebook дотроос биш).","This browser does not support notifications. Open the app in Chrome or Safari, not inside Messenger or Facebook."):Notification.permission==="denied"?(pnIos()?oL("Мэдэгдлийг хориглосон байна. Утасныхаа <b>Settings → Notifications → Магтаалын баг</b> дотор зөвшөөрнө үү.","Notifications are blocked. Allow them in <b>Settings → Notifications → Магтаалын баг</b>."):oL("Мэдэгдлийг хориглосон байна. Утасныхаа тохиргоо → Апп → Chrome (эсвэл Магтаалын баг) → <b>Мэдэгдэл</b> дотор зөвшөөрнө үү.","Notifications are blocked. Allow them in your phone's settings → Apps → Chrome (or this app) → <b>Notifications</b>.")):"" }
function pnHelp(){ openModal(`<div data-noi18n><h2>🔔 ${oL("Мэдэгдэл асаах","Turn on notifications")}</h2><p style="line-height:1.6">${pnWhy()}</p><div class="row" style="margin-top:14px"><button class="btn primary" data-mclose style="flex:1">${oL("Ойлголоо","Got it")}</button></div></div>`) }
function pnBox(){
  const on=pnOn(), w=on?"":pnWhy(), off=pnGet().off||[];
  if(on&&!pnReg()) return `<div style="margin-top:8px"><div class="help" style="margin:0 0 8px;line-height:1.6">⚠️ ${oL("Мэдэгдлийн зөвшөөрөл өгсөн ч энэ утас хараахан бүртгэгдээгүй тул мэдэгдэл ирэхгүй. Интернэтэд холбогдсон эсэхээ шалгаад дахин оролдоно уу.","Notifications are allowed, but this phone is not registered yet, so nothing will arrive. Check your internet and try again.")}</div><button class="btn primary" data-pn="on" style="width:100%">🔄 ${oL("Дахин оролдох","Try again")}</button></div>`;
  return `<div style="margin-top:8px">${on?`<div class="help" style="margin:0 0 6px">${oL("Апп хаалттай байсан ч эдгээр үед мэдэгдэл ирж, дүрсэн дээр нь улаан тоо гарна. Өөрийн хийсэн үйлдэлд ирэхгүй.","You get these even when the app is closed, with a red number on its icon. Your own actions do not notify you.")}</div><table class="vis-t"><tbody>${pnAllowed().map(([t,i,m,e])=>`<tr><td>${i} ${oL(m,e)}</td><td style="text-align:right"><label class="vis-sw"><input type="checkbox" data-pnt="${t}" ${off.includes(t)?"":"checked"}><span></span></label></td></tr>`).join("")}</tbody></table><div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn small primary" data-pn="test">🔔 ${oL("Туршиж үзэх","Send a test")}</button><button class="btn small" data-pn="off">${oL("Унтраах","Turn off")}</button></div>`
    :w?`<div class="help" style="margin:0;line-height:1.6">${w}</div>`:`<div class="help" style="margin:0 0 8px">${oL("Шинэ жагсаалт, багц, гарын авлага зэрэг нэмэгдэхэд апп хаалттай байсан ч утсанд тань мэдэгдэнэ.","Get told about new setlists, groups, handbooks and more, even when the app is closed.")}</div><button class="btn primary" data-pn="on" style="width:100%">🔔 ${oL("Мэдэгдэл асаах","Turn on notifications")}</button>`}</div>`;
}
const pnSt=()=>pnReg()?"● "+oL("Идэвхтэй","On"):pnOn()?"⚠ "+oL("Бүртгэгдээгүй","Not registered"):"";
function pnPaint(){ const b=document.getElementById("pn-in"); if(b) b.innerHTML=pnBox(); const s=document.getElementById("pn-st"); if(s) s.textContent=pnSt() }
function pnSettings(){ const g=document.getElementById("st-guide"); if(mode!=="db"||!g) return; g.insertAdjacentHTML("afterend",`<details class="st-ntfy" id="pn-box" data-noi18n ${pnReg()?"":"open"}><summary>🔔 ${oL("Мэдэгдэл","Notifications")} <span class="st-on" id="pn-st">${pnSt()}</span></summary><div id="pn-in">${pnBox()}</div></details>`) }
/* Дээд талын урилга: нэвтэрсэн, хараахан асаагаагүй хүнд. «Дараа» гэвэл 7 хоногийн дараа, хоёр удаа гэвэл дахиж гарахгүй */
function pnBarTxt(den){ return pnOn()&&!pnReg()?"⚠️ "+oL("Мэдэгдэл асаасан ч энэ утас бүртгэгдээгүй тул ирэхгүй байна. Дахин оролдох уу?","Notifications are on but this phone is not registered, so nothing arrives. Try again?"):den?"🔕 "+oL("Мэдэгдэл хаалттай байна. Үйлчлэлийн сануулга болон шинэ мэдээ авахын тулд асаагаарай.","Notifications are blocked. Turn them on to get service reminders and news."):"🔔 "+oL("Үйлчлэлийн сануулга, шинэ зүйл нэмэгдэхэд утсандаа мэдэгдэл авах уу?","Get service reminders and news on your phone?") }
function pnBar(){
  /* Мэдэгдэл асаагаагүй (эсвэл хориглосон) хүнд асаах хүртэл нь апп нээх бүрт харагдана; «Дараа» нь зөвхөн энэ удаад нуудаг */
  let b=document.getElementById("pn-bar"), later=false; try{ later=sessionStorage.getItem(PN_NO+"-s")==="1" }catch(e){}
  const den=pnCan()&&Notification.permission==="denied";
  const show=mode==="db"&&!offNow()&&(me||pnAlone())&&!pnReg()&&(pnCan()||pnIos())&&!later;
  if(!show){ if(b) b.remove(); return } if(b){ const s=b.querySelector("[data-pn-t]"); if(s) s.innerHTML=pnBarTxt(den); const y=b.querySelector('[data-pn="on"]'); if(y) y.textContent=pnOn()?oL("Дахин оролдох","Try again"):oL("Асаах","Turn on"); return } const h=document.querySelector("header.top"); if(!h) return;
  b=document.createElement("div"); b.id="pn-bar"; b.dataset.noi18n="1"; b.style.cssText="display:flex;align-items:center;gap:8px;border:1px solid var(--line);background:var(--accent-soft);border-radius:12px;padding:10px 12px;margin:0 0 10px;font-size:14px;line-height:1.35";
  b.innerHTML=`<span style="flex:1" data-pn-t>${pnBarTxt(den)}</span><button class="btn small" data-pn="later">${oL("Дараа","Later")}</button><button class="btn small primary" data-pn="on">${pnOn()?oL("Дахин оролдох","Try again"):oL("Асаах","Turn on")}</button>`; h.after(b);
}
document.addEventListener("click",async e=>{ const b=e.target.closest("[data-pn]"); if(!b) return; const a=b.dataset.pn;
  if(a==="on") return pnWhy()?pnHelp():pnEnable(b); if(a==="off") return pnDisable();
  if(a==="later"){ try{ sessionStorage.setItem(PN_NO+"-s","1") }catch(x){} return document.getElementById("pn-bar")?.remove() }
  if(a==="test"){ if(offNeed()) return; b.disabled=true; try{ await pnTick(true); const r=await pnCall({act:"test",ep:pnEp}); toast(r.n?oL("Илгээлээ — хэдэн секундэд ирнэ","Sent — it arrives in a few seconds"):oL("Илгээж чадсангүй. Унтраагаад дахин асаана уу","Could not send. Turn it off and on again")) }catch(x){ toast(oL("Илгээж чадсангүй","Could not send")) } b.disabled=false } });
document.addEventListener("change",e=>{ const t=e.target.dataset&&e.target.dataset.pnt; if(!t) return; const s=new Set(pnGet().off||[]); e.target.checked?s.delete(t):s.add(t); pnSet({off:[...s]}); pnSoon() });

/* ---------- Дүрсэн дээрх тоо: шийдээгүй хүсэлт + үзээгүй маягт, санал. Апп хаалттай үед sw.js нэмж тоолно ---------- */
function pnBadge(){ clearTimeout(pnBt); pnBt=setTimeout(async()=>{ if(document.visibilityState==="hidden") return; let n=0; try{ n=pendReqs.size+[...fbList.values()].filter(f=>f.status==="new").length+prNew()+(mode==="db"?fmNew():0) }catch(e){}
  try{ await (await caches.open("magtaal-note")).put(new URL("./badge-n",location.href.split(/[?#]/)[0]).href,new Response(String(n))) }catch(e){} try{ if(navigator.setAppBadge) await (n?navigator.setAppBadge(n):navigator.clearAppBadge()) }catch(e){} },400) }
async function pnSeen(){ pnBadge(); try{ const r=await navigator.serviceWorker.getRegistration(); if(r&&r.getNotifications) (await r.getNotifications()).forEach(n=>n.close()) }catch(e){} }
document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible"){ pnSeen(); pnSoon() } });

/* ---------- Мэдэгдэл дээр дарахад тухайн зүйл рүү очно ---------- */
function pnGo(t,id){
  const at=Date.now(), tabTo=k=>{ closeModal(); const b=document.querySelector(`.tabs [data-tab="${k}"]`); if(b) b.click() }, see=i=>setTimeout(()=>{ const x=typeof i==="string"?document.getElementById(i):i(); if(x) x.scrollIntoView({block:"start"}) },150); clearInterval(pnGoing);
  const go=()=>{ if(t==="news"){ if(typeof newsOpen==="function") newsOpen() } else if(t==="set"){ if(!state.sets.has(id)) return false; tabTo("sets"); openSet(id) }
    else if(t==="group"){ if(!state.groups.has(id)) return false; tabTo("songs"); tagFilter=id; renderSongs() }
    else if(t==="book"){ if(!bkGet(id)) return false; tabTo("team"); bkOpen=true; renderForms(); see("bk-wrap"); openBook(id) }
    else if(t==="form"){ if(!fmSubs.some(x=>x.id===id)) return false; tabTo("team"); fmOpen=true; renderForms(); see(()=>{ const d=document.querySelector(`#fm-wrap [data-k="${CSS.escape(id)}"]`); for(let p=d;p;p=p.parentElement) if(p.tagName==="DETAILS") p.open=true; return d }) }
    else if(t==="talk"||t==="rx"){ const m=fmTalk.find(x=>x.id===id); if(!m) return false; tabTo("team"); tkWeek=m.week; tkOpen=true; renderForms(); if(t==="talk") see("tk-wrap"); else setTimeout(()=>document.querySelector(`[data-rx="${CSS.escape(id)}"]`)?.scrollIntoView({block:"center"}),150) }
    else if(t==="shift"){ if(!shiftReqs.some(x=>x.id===id)) return false; tabTo("team"); see(()=>document.querySelector(".shreq")) }
    else if(t==="req"){ const r=pendReqs.get(id); if(!r) return false; tabTo(isSongReq(r)?"songs":"sets") }
    else if(t==="ans"){ const [k]=String(id).split("-"); if(k==="shift"){ if(!shiftReqs.length) return false; tabTo("team"); see(()=>document.querySelector(".shreq")) } else tabTo(k==="sets"?"sets":"songs") }
    else if(t==="nt"){ tabTo("home"); see("hm-top") }
    else if(t==="chk"){ tabTo("team"); if(!ckShow()) return false; see("ck-box") } else if(t==="duty"||t==="sch"){ if(!plMine()) return false; tabTo("home"); see("hm-top") } else if(t==="fb"){ tabTo("team"); see("fbbox") } else if(t==="pr"){ if(!prList.has(id)) return false; tabTo("team"); see("pr-list") } return true };
  const tick=()=>{ let ok=false; try{ ok=go() }catch(e){ ok=true; console.warn("push go",e) } if(ok||Date.now()-at>12000){ clearInterval(pnGoing); if(!ok){ const k={set:"sets",req:"sets",group:"songs"}[t]||"team"; tabTo(k) } } }; pnGoing=setInterval(tick,300); tick();
}
function pnStart(){
  const oS=openSettings; openSettings=function(k){ oS(k); try{ pnSettings() }catch(e){ console.warn("push",e) } };
  const oA=renderAuth; renderAuth=function(){ oA(); pnSoon() }; const oR=renderReqBadge; renderReqBadge=function(){ oR(); pnBadge() }; const oF=renderFbBadge; renderFbBadge=function(){ oF(); pnBadge() };
  const m=/^#n=(\w+)\|([\w-]*)/.exec(decodeURIComponent(location.hash)); if(m){ history.replaceState(null,"",location.pathname+location.search); setTimeout(()=>pnGo(m[1],m[2]),300) }
  if("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message",e=>{ if(e.data&&e.data.pn) pnGo(e.data.t,e.data.id) }); pnSeen(); pnSoon();
}
