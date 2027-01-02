/* ⛪ Өөр чуулганд ашиглуулах
   ?c=код гэж нээвэл апп тэр чуулганы орон зайд ажиллана: бүх өгөгдөл churches/{код}/… дотор тусдаа хадгалагдана.
   ?c-гүй бол энэ файл зөвхөн ⚙ доторх «Чуулганууд» / «Өөр чуулганд ашиглах» хэсгийг нэмнэ, бусад нь огт өөрчлөгдөхгүй.
   Дууны сан: үндсэн сангийн дуу (зөвхөн үзнэ) + тухайн чуулганы өөрийн дуу.
   churches/{c} {name,on,createdAt} · churchHosts/{c} {mail,name,phone} · churchReq/{uid} — хүсэлт
   hostSuper — үндсэн эзэмшигч хянагчаар орсон үе: маягтын хариу, яриа, 90 хоног харагдахгүй (Firestore дүрэм ч хаасан) */
const HOST=(()=>{ try{ const c=new URLSearchParams(location.search).get("c")||""; return /^[a-z0-9-]{3,40}$/.test(c)?c:"" }catch(e){ return "" } })();
let hostRaw=null, hostSuper=false, hostInfo=null, hostErr="", hostOwn=new Map(), hostBase=new Map(), hostAll=new Map(), hostView=null, hostSvc="", hostCfg=null, hostEvEd="", hostOwnSet=()=>{}, hostHosts=new Map(), hostList=[], hostReqs=[], hostMine=null, hostUn=[], hostSig="";
const hostEvOpen=new Set(), hEl=i=>document.getElementById(i), HOST_PATH=()=>location.origin+location.pathname, hostUrl=c=>HOST_PATH()+"?c="+c;
const HOST_EN={"Чуулганууд":"Churches","Өөр чуулганд ашиглах":"Use this app at another church","Энэ апп-ыг өөрийн чуулганы магтаалын багт ашиглах бол хүсэлт илгээнэ үү. Зөвшөөрсний дараа танд тусдаа орон зай нээгдэж, та ахлагчаар нь ажиллана.":"To use this app with your own church's worship team, send a request. Once approved you get a separate space and run it as the leader.","Чуулганы нэр":"Church name","Таны нэр":"Your name","Утас (заавал биш)":"Phone (optional)","Товч тайлбар (заавал биш)":"Short note (optional)","Хүсэлт илгээсэн. Зөвшөөрмөгц энд холбоос гарна.":"Request sent. The link appears here once it is approved.","Чуулганаа нээх":"Open your church","Чуулганы нэрээ бичнэ үү":"Enter the church name","Хүсэлтийг зөвшөөрөөгүй байна.":"The request was declined.","Шинэ хүсэлт":"New requests","Шууд нээх":"Open one directly","Ахлагчийн Gmail":"Leader's Gmail","Ахлагчийн нэр":"Leader's name","Нээх":"Open","Холбоос хуулах":"Copy link","Холбоос хуулагдлаа":"Link copied","Түр хаах":"Suspend","Дахин нээх":"Reactivate","Хаалттай":"Suspended","Ахлагч солих":"Change leader","Тоо харах":"Show counts","Одоогоор өөр чуулган алга.":"No other churches yet.","Чуулган бүр тусдаа орон зайтай. Тэдний засвар таны апп-д нөлөөлөхгүй. Маягтын хариу, яриаг зөвхөн тэр чуулганы ахлагч уншина.":"Each church has its own space. Their changes never affect your app. Only that church's leader reads form answers and chats.","Түр хаах уу?":"Suspend this church?","Хаавал тэр чуулганы хүмүүс апп-аа нээж чадахгүй. Мэдээлэл нь устахгүй.":"People from that church will not be able to open the app. No data is deleted.","Та хянагчаар орсон":"You are viewing as overseer","Буцах":"Back","Ийм чуулган олдсонгүй.":"This church was not found.","Энэ чуулганы апп түр хаалттай байна.":"This church's app is suspended.","Ахлагчтайгаа холбогдоно уу.":"Please contact your leader.","Үндсэн апп руу очих":"Go to the main app","Миний чуулган":"My church","Багийнхаа хүмүүст энэ холбоосыг явуулна. Тэд ⚙ → «Засах эрхтэй хүмүүс» дотор нэмсэн Gmail-ээрээ нэвтэрнэ.":"Send this link to your team. They sign in with the Gmail you add under ⚙ → People who can edit.","Мөргөл, цуглаан":"Services and meetings","Эндээс эхэлнэ":"Start here","Баг цэсний «+» товчоор гишүүдээ нэмнэ.":"Add your members with the “+” button on the Team tab.","⚙ → «Засах эрхтэй хүмүүс» дотор Gmail хаягийг нь оруулна.":"Enter their Gmail addresses under ⚙ → People who can edit.","«Мөргөл, цуглаан» дотор мөргөлийнхөө гараг, цагийг тохируулна.":"Set the day and time of your services under Services and meetings.","Холбоосоо багийнхандаа явуулна.":"Send the link to your team.","Мөргөл, цуглаан бүр тусдаа хуваарьтай.":"Each service or meeting has its own schedule.","Мөргөл нэмэх":"Add a service","Нэрийг нь бичнэ үү":"Enter its name","Нэр (жишээ: Залуучуудын цуглаан)":"Name (e.g. Youth meeting)","Энэ мөргөлийг хасах уу?":"Remove this service?","Хуваарь нь жагсаалтаас алга болно.":"Its schedule disappears from the list.","Тусгай үйл ажиллагаа":"Special events","Тусгай үйл ажиллагаа нэмэх":"Add a special event","Нэг удаагийн буюу хэд хоногийн үйл ажиллагаа (семинар, хуаран, баяр) дээр хэн аль ээлжинд үйлчлэхийг тэмдэглэнэ.":"Mark who serves in which shift at a one-off or multi-day event (seminar, camp, celebration).","Ээлжүүд — мөр бүрт нэг":"Shifts — one per line","Ядаж нэг ээлж бичнэ үү":"Enter at least one shift","Гишүүдээс нэмэх":"Add from members","хуваарийн нэрсийг хуулах":"— copy names from this schedule","Ерөнхий сангийн дууг эндээс засахгүй. Жагсаалт дотроос засвал зөвхөн тэр жагсаалтад өөрчлөгдөнө.":"Songs from the shared library cannot be edited here. Edit them inside a setlist to change them for that setlist only.","Ерөнхий сангийн дуу":"Shared library song","хүн эрхтэй":"people with access","өөрийн дуу":"own songs","Сүүлд":"Last change","Зөв Gmail хаяг оруулна уу":"Enter a valid Gmail address","Чуулган нээгдлээ. Холбоосыг ахлагчид нь явуулаарай.":"The church is open. Send the link to its leader.","Энэ хүсэлтийг татгалзах уу?":"Decline this request?","Шинэ чуулган апп ашиглах хүсэлт":"New church request","Firebase дээр энэ хэсгийн дүрэм хараахан нэмэгдээгүй байна.":"The Firebase rules for this section have not been added yet.","Даваа":"Monday","Мягмар":"Tuesday","Лхагва":"Wednesday","Пүрэв":"Thursday","Бямба":"Saturday","Гараг":"Day","Цаг":"Time","Өөрийн чуулганы нэр":"Your church's name","чуулганд":"at the church"};
const HOST_DAYS=["Ням","Даваа","Мягмар","Лхагва","Пүрэв","Баасан","Бямба"], HOST_SVC0=[{id:"",name:"Ням гарагийн мөргөл",day:0,time:""}];

if(HOST){
  /* Энэ төхөөрөмж дээрх ноорог, буцаах түүх чуулган бүрт тусдаа */
  const own=k=>/^(magtaal-(?!autoscroll)|worship-(undo|leader))/.test(k)?HOST+":"+k:k, P=Storage.prototype;
  for(const f of ["getItem","setItem","removeItem"]){ const o=P[f]; P[f]=function(k,...a){ return o.call(this,own(String(k)),...a) } }
  /* Нүүр дэлгэцэнд нэмэхэд энэ чуулганы холбоосоор нээгдэнэ */
  document.addEventListener("DOMContentLoaded",()=>{ const m=document.querySelector('link[rel="manifest"]'); if(m) m.remove() });
}
function hostDb(raw){
  hostRaw=raw; if(!HOST) return raw; const root=raw.collection("churches").doc(HOST);
  return {batch:()=>raw.batch(),collection:n=>root.collection(n),doc:p=>{ const [a,b]=p.split("/"), d=root.collection(a).doc(b); if(p!=="meta/ownercheck") return d;
    return {get:async o=>{ const r=await d.get(o); let s=false; try{ await raw.doc("meta/ownercheck").get(o); const h=await raw.collection("churchHosts").doc(HOST).get(o); s=!(h.exists&&h.data().mail===String(auth.currentUser.email).toLowerCase()) }catch(e){ if(typeof offLost==="function"&&offLost(e)) throw e } hostSuper=s; return r }} }};
}
const hostShared=id=>!!HOST&&hostBase.has(id)&&!hostOwn.has(id);

/* index.html-ийн init()-ийн өмнө нэг удаа дуудна */
function hostStart(){
  const oSet=openSettings; openSettings=function(k){ oSet(k); try{ hostSettings() }catch(e){ console.warn("host",e) } };
  const oAll=renderAll; renderAll=function(){ oAll(); hostTick() };
  if(!HOST) return;
  SCHED_LOGO=""; SCHED_GROUP="Манай чуулган"; { const v=VIS_KEYS.find(x=>x[0]==="enc"); if(v) v[1]="🏕 Тусгай үйл ажиллагаа" }
  /* ---- Эрх ---- */
  const priv=k=>hostSuper&&/^(r_|onb$|talk$)/.test(k), oPerm=perm, oSee=canSee;
  perm=function(k){ return priv(k)?false:oPerm(k) };
  canSee=function(k){ return hostSuper&&(k==="talk"||k==="forms")?false:oSee(k) };
  const oEp=openEditorPerm; openEditorPerm=function(em){ oEp(em); if(hostSuper) document.querySelectorAll("[data-ep]").forEach(c=>{ if(/^(r_|onb$|talk$)/.test(c.dataset.ep)) c.disabled=true }) };
  const oNs=nameSync; nameSync=async function(){ if(hostSuper) return; const own=myEmail(); if(!names.has(own)){ const n=(hostInfo&&hostInfo.hn)||(me&&me.displayName)||own.split("@")[0]; try{ await putName(own,n); names.set(own,{name:n,old:[]}) }catch(e){ return } } return oNs() };
  migrateTags=async function(){};
  /* ---- Дууны сан: ерөнхий + өөрийн ---- */
  let mix=new Map(); const remix=()=>{ mix=new Map([...hostBase,...hostOwn]) };
  Object.defineProperty(state,"songs",{get:()=>mix,set:m=>{ hostBase=m; remix() },configurable:true});
  hostOwnSet=m=>{ hostOwn=typeof offLay==="function"?offLay("songs",m):m; remix(); renderAll() }; const ownSub=()=>fdb.collection("songs").onSnapshot(q=>hostOwnSet(new Map(q.docs.map(d=>[d.id,d.data()]))),()=>{});
  const oSub=subscribe; subscribe=function(col,onErr){ if(col!=="songs") return oSub(col,onErr); if(!window.songCache) ownSub(); return hostRaw.collection("songs").onSnapshot(q=>{ state.songs=new Map(q.docs.map(d=>[d.id,d.data()])); renderAll() },()=>{}) };
  if(window.songCache){ const oC=window.songCache; window.songCache=(f,c)=>{ ownSub(); return oC(hostRaw,c) } }
  const no=()=>toast(tr("Ерөнхий сангийн дууг эндээс засахгүй. Жагсаалт дотроос засвал зөвхөн тэр жагсаалтад өөрчлөгдөнө."));
  const oSave=save, oRem=remove, oBulk=bulkDeleteSongs, oBs=bulkSaveSongs, oView=renderSongView, oAu=audioUrl, oCtx=setEditorCtx, oItem=openSetItemEditor;
  save=async function(col,id,d){ if(col==="songs"&&hostShared(id)) return no(); if(col==="songs") hostOwn.set(id,d); return oSave(col,id,d) };
  remove=async function(col,id,u){ if(col==="songs"&&hostShared(id)) return no(); if(col==="songs"){ const r=oRem(col,id,u); hostOwn.delete(id); return r } return oRem(col,id,u) };
  bulkDeleteSongs=async function(ids){ const L=ids.filter(id=>!hostShared(id)); if(!L.length) return no(); const r=oBulk(L); L.forEach(id=>hostOwn.delete(id)); return r };
  bulkSaveSongs=async function(l,ids,fn){ return oBs(l,ids.filter(id=>!hostShared(id)),fn) };
  renderSongView=function(){ oView(); if(hostShared(cur.songId)) hEl("sv-edit").style.display="none" };
  { const o=hEl("sv-edit").onclick; hEl("sv-edit").onclick=e=>hostShared(cur.songId)?no():o(e) }
  audioUrl=async function(a){ if(audioUrls.has(a.id)||![...hostBase.values()].some(s=>s.audio&&s.audio.id===a.id)) return oAu(a); const f=fdb; let p; fdb=hostRaw; try{ p=oAu(a) } finally{ fdb=f } return p };
  const META=["ed-title","ed-author","ed-bpm","ed-link","ed-link-name","ed-link-add","ed-ts"];
  setEditorCtx=function(on){ oCtx(on); if(!on) META.forEach(i=>hEl(i).disabled=false) };
  openSetItemEditor=function(s,i){ oItem(s,i); if(!editCtx||editCtx.req||!hostShared(editCtx.songId)) return; META.forEach(k=>hEl(k).disabled=true); document.querySelectorAll("#ed-links-more input,#ed-links-more button").forEach(x=>x.disabled=true); hEl("ed-ctx").innerHTML=`✎ <b>${tr("Үг, аккорд, ая")}</b> ${tr("нь зөвхөн энэ жагсаалтад өөрчлөгдөнө.")}` };
  /* ---- Гишүүн: чуулганы нэр бүлэг болж бэлэн сонгогдоно ---- */
  let inMem=false; const oAg=allGroups, oMem=openMember; allGroups=function(){ const L=oAg(); return inMem&&!L.includes(SCHED_GROUP)?[SCHED_GROUP,...L]:L };
  openMember=function(id){ inMem=true; try{ oMem(id) } finally{ inMem=false } if(!id&&oAg().length<2){ const b=[...document.querySelectorAll("#mm-groups [data-g]")].find(x=>x.dataset.g===SCHED_GROUP); if(b&&!b.classList.contains("on")) b.click() } };
  /* ---- Хуваарь: мөргөл бүр schedule/{он}_{мөргөл}; schedDocs-д зөвхөн сонгосон мөргөлийнх нь харагдана ---- */
  schedWeeks=function(ym){ const [y,m]=ym.split("-").map(Number), wd=hostSv().day, out=[]; for(let d=new Date(y,m-1,1+((7+wd-new Date(y,m-1,1).getDay())%7));d.getMonth()===m-1;d=new Date(y,m-1,d.getDate()+7)) out.push(d); return out };
  saveSched=async function(doc,yr){ const k=yr||schedYear(), id=/^\d{4}$/.test(k)&&hostSvc?k+"_"+hostSvc:k; doc.updatedAt=Date.now(); hostAll.set(id,doc); schedDocs=hostAll; renderTeam(); try{ await fdb.collection("schedule").doc(id).set(doc) }catch(e){ toast(tr("Хуваарийг хадгалж чадсангүй")) } };
  const oTeam=renderTeam, oSh=schedHtml; renderTeam=function(){ hostSched(); oTeam(); hostTeam() };
  schedHtml=function(){ return oSh().replace('<div class="sched-head">',hostTabs()+'<div class="sched-head">') };
  encHtml=hostEvents;
  hostWatch();
}
/* Огноо/мөргөлийн харагдац: loadSched шинэ Map өгсөн бол түүнийг бүтнээр нь авч, сонгосон мөргөлийнхийг ялгана */
function hostSched(){
  if(schedDocs!==hostView) hostAll=schedDocs;
  const m=new Map(); for(const [k,v] of hostAll){ const x=k.match(/^(\d{4})(?:_(.+))?$/); if(x&&(x[2]||"")===hostSvc) m.set(x[1],v); else if(k==="friday"||k==="media"||k==="notice") m.set(k,v) } schedDocs=hostView=m;
}
const hostSvcs=()=>hostCfg&&Array.isArray(hostCfg.services)&&hostCfg.services.length?hostCfg.services:HOST_SVC0;
function hostSv(){ const L=hostSvcs(); return L.find(s=>s.id===hostSvc)||L[0] }
const hostSvL=s=>`${esc(s.name===HOST_SVC0[0].name?tr(s.name):s.name)}`;
function hostTabs(){
  const L=hostSvcs(), can=canEditSched(), c=hostSv(), yr=schedYear(); if(L.length<2&&!can&&!c.time) return "";
  const src=can&&!((schedDocs.get(yr)||{}).rows||[]).length?L.find(s=>s.id!==c.id&&((hostAll.get(s.id?yr+"_"+s.id:yr)||{}).rows||[]).length):null;
  return `<div style="margin:0 0 10px">${L.length>1?`<div class="chips hscroll" style="margin:0 0 8px">${L.map(s=>`<button class="chip ${s.id===c.id?"on":""}" data-hs="tab|${esc(s.id)}" data-noi18n>${hostSvL(s)}</button>`).join("")}</div>`:""}<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><span style="flex:1;font-size:13px;color:var(--muted)">🕘 ${tr(HOST_DAYS[c.day])}${c.time?` <span data-noi18n>${esc(c.time)}</span>`:""}</span>${can?`<button class="btn small" data-hs="svc">⛪ ${tr("Мөргөл, цуглаан")}</button>`:""}</div>${src?`<button class="btn small" data-hs="copy|${esc(src.id)}" style="margin-top:8px">⤵ <span data-noi18n>${hostSvL(src)}</span> ${tr("хуваарийн нэрсийг хуулах")}</button>`:""}</div>`;
}
/* Гишүүн нэмээгүй шинэ чуулганд эхлэх алхмууд */
function hostTeam(){
  const el=hEl("teamlist"); if(!isOwner||hostSuper||mode!=="db"||state.members.size||!loadedCols.has("members")) return;
  el.insertAdjacentHTML("afterbegin",`<div class="tm-card" style="margin:0 0 14px"><b>👋 ${tr("Эндээс эхэлнэ")}</b><ol style="margin:8px 0 10px;padding-left:20px;line-height:1.7;font-size:14px"><li>${tr("Баг цэсний «+» товчоор гишүүдээ нэмнэ.")}</li><li>${tr("⚙ → «Засах эрхтэй хүмүүс» дотор Gmail хаягийг нь оруулна.")}</li><li>${tr("«Мөргөл, цуглаан» дотор мөргөлийнхөө гараг, цагийг тохируулна.")}</li><li>${tr("Холбоосоо багийнхандаа явуулна.")}</li></ol><button class="btn small" data-hs="link|${HOST}">🔗 ${tr("Холбоос хуулах")}</button></div>`);
}

/* ---------- Мөргөл, цуглааны тохиргоо: config/church {services:[{id,name,day,time}]} ---------- */
function hostSvcEdit(L){
  if(!canEditSched()) return; L=L||structuredClone(hostSvcs());
  openModal(`<h2>⛪ ${tr("Мөргөл, цуглаан")}</h2><div class="help" style="margin:0 0 6px">${tr("Мөргөл, цуглаан бүр тусдаа хуваарьтай.")}</div>${L.map((s,i)=>`<div data-hsv="${esc(s.id)}" style="padding:10px 0;border-top:1px solid var(--line)"><div class="row" style="gap:8px"><input class="in" data-k="name" maxlength="50" autocomplete="off" data-noi18n style="flex:1;min-width:0" value="${esc(s.name)}" placeholder="${tr("Нэр (жишээ: Залуучуудын цуглаан)")}">${i?`<button class="btn ghost small" data-hsx="${i}" aria-label="${tr("Устгах")}">✕</button>`:""}</div><div class="row" style="gap:8px;margin-top:8px"><select class="in" data-k="day" aria-label="${tr("Гараг")}" style="flex:1">${HOST_DAYS.map((d,k)=>`<option value="${k}" ${k===+s.day?"selected":""}>${tr(d)}</option>`).join("")}</select><input class="in" type="time" data-k="time" aria-label="${tr("Цаг")}" style="flex:1" value="${esc(s.time||"")}"></div></div>`).join("")}
    ${L.length<8?`<button class="btn small" id="hsv-add" style="margin-top:6px">＋ ${tr("Мөргөл нэмэх")}</button>`:""}<div class="row" style="gap:8px;margin-top:16px"><button class="btn" data-mclose style="flex:1">${tr("Болих")}</button><button class="btn primary" id="hsv-ok" style="flex:1">${tr("Хадгалах")}</button></div>`);
  const read=()=>[...document.querySelectorAll("[data-hsv]")].map(r=>{ const v=k=>r.querySelector(`[data-k="${k}"]`).value.trim(); return {id:r.dataset.hsv,name:v("name"),day:+v("day"),time:v("time")} });
  if(hEl("hsv-add")) hEl("hsv-add").onclick=()=>{ hostSvcEdit([...read(),{id:newId(),name:"",day:6,time:""}]); const I=document.querySelectorAll('[data-hsv] [data-k="name"]'); I[I.length-1].focus() };
  document.querySelectorAll("[data-hsx]").forEach(b=>b.onclick=()=>{ const X=read(), s=X.splice(+b.dataset.hsx,1)[0], used=hostSvcs().some(q=>q.id===s.id); if(!used) return hostSvcEdit(X); confirmBox(tr("Энэ мөргөлийг хасах уу?"),esc(s.name)+". "+tr("Хуваарь нь жагсаалтаас алга болно."),()=>hostSvcSave(X)) });
  hEl("hsv-ok").onclick=()=>{ const X=read(); if(X.some(s=>!s.name)) return toast(tr("Нэрийг нь бичнэ үү")); closeModal(); hostSvcSave(X) };
}
async function hostSvcSave(services){ try{ await fdb.collection("config").doc("church").set({services,updatedAt:Date.now()}); toast(tr("Хадгаллаа")) }catch(e){ handleWriteErr(e) } }

/* ---------- Тусгай үйл ажиллагаа: schedule/ev_{id} {title,note,slots:[{id,t}],rows,cells} ---------- */
const hostEv=id=>{ const d=hostAll.get("ev_"+id); return d?structuredClone(d):null };
function hostEvents(){
  if(!canSee("enc")) return ""; const can=canEditSched(), L=[...hostAll].filter(([k])=>k.startsWith("ev_")).sort((a,b)=>(b[1].at||0)-(a[1].at||0));
  return L.map(([k,D])=>{ const id=k.slice(3), ed=can&&hostEvEd===id, S=D.slots||[], C=D.cells||{}, R=D.rows||[], open=hostEvOpen.has(id);
    return `<details class="tm-wrap" data-hev="${esc(id)}"${open?" open":""}><summary><span>🏕 <span data-noi18n>${esc(D.title)}</span>${D.note?` <small data-noi18n style="color:var(--muted);font-weight:500">${esc(D.note)}</small>`:""}</span><span class="tm-hint" style="white-space:nowrap;flex:none">${open?tr("Нуух"):tr("Харах")}</span></summary><div class="sched enc${ed?" editing":""}">${can?`<div class="row" style="gap:8px;justify-content:flex-end;margin-bottom:8px">${ed?`<button class="btn small" data-hs="evt|${esc(id)}">✎ ${tr("Гарчиг")}</button>`:""}<button class="btn small${ed?" primary":""}" data-hs="eved|${esc(id)}">${ed?"✓ "+tr("Дуусгах"):"✎ "+tr("Засах")}</button></div>`:""}<div class="sched-wrap"><table class="sched-t enc-t"><thead><tr><th class="sc-n">#</th><th>${tr("Нэрс")}</th>${S.map(s=>`<th class="enc-s"><div data-noi18n>${esc(s.t)}</div></th>`).join("")}</tr></thead><tbody>${R.map((r,i)=>`<tr><td class="sc-n">${i+1}</td><td class="sc-name"${ed?` data-hs="evr|${esc(id)}|${esc(r.id)}"`:""} data-noi18n>${esc(r.name)}</td>${S.map(s=>{ const v=(C[r.id]||{})[s.id]||""; return `<td class="enc-c${v==="x"?" on":v?" off":""}"${ed?` data-hs="evc|${esc(id)}|${esc(r.id)}|${esc(s.id)}"`:""}>${v==="ч"?"ч":""}</td>` }).join("")}</tr>`).join("")}<tr class="enc-sum"><td></td><td>${tr("Нийт")}</td>${S.map(s=>`<td>${R.filter(r=>(C[r.id]||{})[s.id]==="x").length}</td>`).join("")}</tr></tbody></table></div><div class="sched-leg"><span><i class="enc-i"></i>${tr("Үйлчилнэ")}</span><span><i class="enc-i ch">ч</i>${tr("Чөлөөтэй")}</span>${ed?`<span class="sched-hint">${tr("Нүдэн дээр дарж: хоосон → ■ → ч. Нэр дээр дарж засна.")}</span>`:""}</div>${ed?`<div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn small" data-hs="evr|${esc(id)}|">＋ ${tr("Мөр нэмэх")}</button><button class="btn small" data-hs="evm|${esc(id)}">👥 ${tr("Гишүүдээс нэмэх")}</button><button class="btn danger small" data-hs="evx|${esc(id)}">🗑 ${tr("Устгах")}</button></div>`:""}</div></details>` }).join("")
    +(can?`<div style="margin:0 0 12px"><button class="btn small" data-hs="evt|">＋ 🏕 ${tr("Тусгай үйл ажиллагаа нэмэх")}</button></div>`:"");
}
const hostEvSave=(id,D)=>saveSched(D,"ev_"+id);
function hostEvTitle(id){
  const D=id?hostEv(id):{title:"",note:"",slots:[],rows:[],cells:{},at:Date.now()}; if(!D) return;
  openModal(`<h2>🏕 ${tr("Тусгай үйл ажиллагаа")}</h2><div class="help" style="margin:0 0 8px">${tr("Нэг удаагийн буюу хэд хоногийн үйл ажиллагаа (семинар, хуаран, баяр) дээр хэн аль ээлжинд үйлчлэхийг тэмдэглэнэ.")}</div><label class="f">${tr("Гарчиг")}</label><input class="in" id="hev-t" maxlength="60" autocomplete="off" data-noi18n value="${esc(D.title)}"><label class="f">${tr("Тайлбар (жишээ: огноо, газар)")}</label><input class="in" id="hev-n" maxlength="60" autocomplete="off" data-noi18n value="${esc(D.note||"")}"><label class="f">${tr("Ээлжүүд — мөр бүрт нэг")}</label><textarea class="in" id="hev-s" rows="4" data-noi18n placeholder="${tr("Баасан")} 18:00–22:00&#10;${tr("Бямба")} 09:00–13:00">${esc((D.slots||[]).map(s=>s.t).join("\n"))}</textarea><div class="row" style="gap:8px;margin-top:16px"><button class="btn" data-mclose style="flex:1">${tr("Болих")}</button><button class="btn primary" id="hev-ok" style="flex:1">${tr("Хадгалах")}</button></div>`);
  hEl("hev-ok").onclick=()=>{ const t=hEl("hev-t").value.trim(), T=hEl("hev-s").value.split("\n").map(x=>x.trim().slice(0,40)).filter(Boolean).slice(0,10), O=D.slots||[]; if(!t) return toast(tr("Нэрийг нь бичнэ үү")); if(!T.length) return toast(tr("Ядаж нэг ээлж бичнэ үү"));
    /* Нэр нь хэвээр, эсвэл тоо нь ижил бол тэмдэглэгээ хадгалагдана */ const used=new Set(); D.slots=T.map((x,i)=>{ const o=O.find(s=>s.t===x&&!used.has(s.id))||(O.length===T.length&&!T.includes(O[i].t)?O[i]:null), k=o?o.id:newId(); used.add(k); return {id:k,t:x} });
    D.title=t; D.note=hEl("hev-n").value.trim(); const k=id||newId(); hostEvOpen.add(k); hostEvEd=k; closeModal(); hostEvSave(k,D) };
}
function hostEvRow(id,rid){
  const D=hostEv(id); if(!D) return; const r=D.rows.find(x=>x.id===rid);
  openModal(`<h2>${r?tr("Мөр засах"):tr("Мөр нэмэх")}</h2><label class="f">${tr("Нэр")}</label><input class="in" id="her-n" maxlength="40" autocomplete="off" data-noi18n value="${esc(r?r.name:"")}"><div class="row" style="gap:8px;margin-top:16px">${r?`<button class="btn danger" id="her-x">✕ ${tr("Устгах")}</button>`:""}<span style="flex:1"></span><button class="btn" data-mclose>${tr("Болих")}</button><button class="btn primary" id="her-ok">${tr("Хадгалах")}</button></div>`);
  enterOk(hEl("her-n"),"her-ok"); if(r) hEl("her-x").onclick=()=>{ D.rows=D.rows.filter(x=>x!==r); delete (D.cells||{})[rid]; closeModal(); hostEvSave(id,D) };
  hEl("her-ok").onclick=()=>{ const n=hEl("her-n").value.trim(); if(!n) return toast(tr("Нэрээ бичнэ үү")); if(r) r.name=n; else D.rows.push({id:newId(),name:n}); closeModal(); hostEvSave(id,D) };
}

/* ---------- Чуулганы төлөв (?c=) ---------- */
function hostWatch(){
  const h=document.querySelector("header.top h1"); if(h){ h.dataset.noi18n="1"; h.textContent="⛪" }
  const go=()=>{ if(!hostRaw) return setTimeout(go,50);
    hostRaw.collection("churches").doc(HOST).onSnapshot(d=>{ if(!d.exists&&d.metadata&&d.metadata.fromCache) return; hostErr=d.exists?"":"none"; hostInfo=d.exists?{...hostInfo,...d.data()}:null; if(hostInfo){ SCHED_GROUP=hostInfo.name; if(h) h.textContent=hostInfo.name } renderAll() },()=>{ hostErr="none"; renderAll() });
    fdb.collection("config").doc("church").onSnapshot(d=>{ hostCfg=d.exists?d.data():null; hostSvc=hostSv().id; renderTeam() },()=>{});
  }; if(typeof firebase!=="undefined") setTimeout(go);
}
function hostGate(){
  const off=hostErr==="none"||(hostInfo&&hostInfo.on===false&&!hostSuper); let g=hEl("host-gate");
  if(off){ if(!g){ g=document.createElement("div"); g.id="host-gate"; g.style.cssText="position:fixed;inset:0;z-index:9000;background:var(--bg);display:flex;align-items:center;justify-content:center;text-align:center;padding:24px"; document.body.appendChild(g) }
    g.innerHTML=`<div><div style="font-size:44px">⛪</div><h2 style="margin:8px 0">${tr(hostErr?"Ийм чуулган олдсонгүй.":"Энэ чуулганы апп түр хаалттай байна.")}</h2><p style="color:var(--muted)">${tr("Ахлагчтайгаа холбогдоно уу.")}</p><a class="btn" style="text-decoration:none;display:inline-block" href="${HOST_PATH()}">${tr("Үндсэн апп руу очих")}</a>${me?"":` <button class="btn" onclick="signIn()">${tr("Нэвтрэх")}</button>`}</div>` } else if(g) g.remove();
  let b=hEl("host-bar"); if(hostSuper&&!off){ if(!b){ b=document.createElement("div"); b.id="host-bar"; b.style.cssText="display:flex;align-items:center;gap:10px;background:#1e3a8a;color:#fff;border-radius:12px;padding:8px 12px;margin:0 0 10px;font-size:14px"; document.querySelector("header.top").after(b) }
    b.innerHTML=`<span style="flex:1">👁 ${tr("Та хянагчаар орсон")}${hostInfo&&hostInfo.on===false?` · ${tr("Хаалттай")}`:""}</span><a href="${HOST_PATH()}" style="color:#fff;font-weight:700">← ${tr("Буцах")}</a>` } else if(b) b.remove();
}

/* ---------- Үндсэн апп: хүсэлт ба чуулгануудын жагсаалт ---------- */
function hostTick(){
  if(HOST){ hostGate(); if(isOwner&&!hostSuper&&me&&hostInfo&&hostInfo.hn===undefined){ hostInfo.hn=""; hostRaw.collection("churchHosts").doc(HOST).get().then(d=>{ if(d.exists&&hostInfo) hostInfo.hn=d.data().name||"" }).catch(()=>{}) } return }
  if(mode!=="db"||!hostRaw) return; const s=me?[me.uid,isOwner].join("|"):""; if(s!==hostSig){ hostSig=s; hostUn.forEach(u=>{ try{u()}catch(e){} }); hostUn=[]; hostList=[]; hostReqs=[]; hostMine=null; hostErr="";
    const on=(q,f)=>{ try{ hostUn.push(q.onSnapshot(x=>{ f(x); hostPaint() },()=>{ hostErr="rules"; hostPaint() })) }catch(e){} }, docs=q=>q.docs.map(d=>({id:d.id,...d.data()}));
    if(me&&isOwner){ on(hostRaw.collection("churches"),q=>hostList=docs(q).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0))); on(hostRaw.collection("churchHosts"),q=>hostHosts=new Map(q.docs.map(d=>[d.id,d.data()]))); on(hostRaw.collection("churchReq").where("status","==","pending"),q=>hostReqs=docs(q)) }
    else if(me) on(hostRaw.collection("churchReq").doc(me.uid),d=>hostMine=d.exists?d.data():null) }
  const b=hEl("setBtn"), n=isOwner?hostReqs.length:0; if(b&&(b.dataset.hn||"0")!==String(n)){ b.dataset.hn=n; b.innerHTML="⚙"+(n?` <span class="shreq-n" style="font-size:11px">${n}</span>`:"") }
}
function hostPaint(){ hostTick(); const x=hEl("host-box"); if(x&&!x.contains(document.activeElement)){ const o=x.open; x.outerHTML=hostHtml(); const y=hEl("host-box"); if(y&&o) y.open=true } }
function hostSettings(){
  if(mode!=="db") return; const box=hEl("modalBox"), S=[...box.querySelectorAll("details.st-ntfy")], h=hostHtml(); if(!h) return;
  if(HOST){ const i=hEl("st-imp"); if(i){ i.previousElementSibling.previousElementSibling.remove(); i.previousElementSibling.remove(); hEl("st-impbtn").remove(); i.remove() } if(hostSuper&&hEl("rg-fm")) hEl("rg-fm").remove(); hEl("st-guide").insertAdjacentHTML("afterend",h) }
  else if(S.length) S[S.length-1].insertAdjacentHTML("afterend",h); else hEl("st-guide").insertAdjacentHTML("afterend",h);
}
const hostRules=()=>hostErr==="rules"?`<div class="help" style="margin:0 0 8px">⚠ ${tr("Firebase дээр энэ хэсгийн дүрэм хараахан нэмэгдээгүй байна.")}</div>`:"";
function hostHtml(){
  if(HOST) return isOwner?`<details class="st-ntfy" id="host-box"><summary>⛪ ${tr("Миний чуулган")}</summary><div style="margin-top:8px"><label class="f">${tr("Чуулганы нэр")}</label><div class="row" style="gap:8px"><input class="in" id="hc-n" maxlength="60" autocomplete="off" data-noi18n style="flex:1;min-width:0" value="${esc((hostInfo&&hostInfo.name)||"")}"><button class="btn primary" data-hs="rename">${tr("Хадгалах")}</button></div><div class="help">${tr("Багийнхаа хүмүүст энэ холбоосыг явуулна. Тэд ⚙ → «Засах эрхтэй хүмүүс» дотор нэмсэн Gmail-ээрээ нэвтэрнэ.")}</div><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn small" data-hs="link|${HOST}">🔗 ${tr("Холбоос хуулах")}</button><button class="btn small" data-hs="svc">🕘 ${tr("Мөргөл, цуглаан")}</button></div></div></details>`:"";
  if(isOwner) return `<details class="st-ntfy" id="host-box"${hostReqs.length?" open":""}><summary>⛪ ${tr("Чуулганууд")} <span class="tm-cnt">${hostList.length}</span>${hostReqs.length?` <span class="shreq-n">${hostReqs.length}</span>`:""}</summary><div class="help" style="margin:8px 0">${tr("Чуулган бүр тусдаа орон зайтай. Тэдний засвар таны апп-д нөлөөлөхгүй. Маягтын хариу, яриаг зөвхөн тэр чуулганы ахлагч уншина.")}</div>${hostRules()}
    ${hostReqs.length?`<div class="shreq-h">📨 ${tr("Шинэ хүсэлт")}</div>${hostReqs.map(r=>`<div class="shr"><b data-noi18n>${esc(r.church)}</b><div data-noi18n style="font-size:13px;color:var(--muted);overflow-wrap:anywhere">${esc(r.name)} · ${esc(r.by)}${r.phone?" · "+esc(r.phone):""}</div>${r.note?`<div class="shr-r" data-noi18n>${esc(r.note)}</div>`:""}<div class="row" style="gap:8px;margin-top:8px"><button class="btn small shr-yes" data-hs="ok|${esc(r.id)}">✓ ${tr("Зөвшөөрөх")}</button><button class="btn small shr-no" data-hs="no|${esc(r.id)}">✕ ${tr("Татгалзах")}</button></div></div>`).join("")}`:""}
    ${hostList.map(c=>{ const h=hostHosts.get(c.id)||{}; return `<div style="padding:12px 0;border-top:1px solid var(--line)"><div style="font-weight:700"><span data-noi18n>${esc(c.name)}</span>${c.on===false?` <span class="shr-st no">${tr("Хаалттай")}</span>`:""}</div><div data-noi18n style="font-size:13px;color:var(--muted);overflow-wrap:anywhere">👤 ${esc(h.name||"")} · ${esc(h.mail||"")}${h.phone?" · "+esc(h.phone):""}</div><div id="hn-${esc(c.id)}" style="font-size:13px"></div><div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><a class="btn small primary" style="text-decoration:none" href="${hostUrl(c.id)}">👁 ${tr("Нээх")}</a><button class="btn small" data-hs="link|${esc(c.id)}">🔗 ${tr("Холбоос хуулах")}</button><button class="btn small" data-hs="cnt|${esc(c.id)}">📊 ${tr("Тоо харах")}</button><button class="btn small" data-hs="mail|${esc(c.id)}">👤 ${tr("Ахлагч солих")}</button><button class="btn small${c.on===false?"":" danger"}" data-hs="on|${esc(c.id)}">${c.on===false?"▶ "+tr("Дахин нээх"):"⏸ "+tr("Түр хаах")}</button></div></div>` }).join("")||`<div class="shreq-empty">${tr("Одоогоор өөр чуулган алга.")}</div>`}
    <button class="btn small" data-hs="new" style="margin-top:8px">＋ ${tr("Шууд нээх")}</button></details>`;
  const m=hostMine; return `<details class="st-ntfy" id="host-box"><summary>⛪ ${tr("Өөр чуулганд ашиглах")}</summary><div style="margin-top:8px">${m&&m.status==="approved"&&m.cid?`<div style="font-weight:700;margin-bottom:8px" data-noi18n>${esc(m.church)}</div><a class="btn primary" style="display:block;text-align:center;text-decoration:none" href="${hostUrl(m.cid)}">⛪ ${tr("Чуулганаа нээх")}</a>`:m&&m.status==="pending"?`<div class="help" style="margin:0">⏳ <b data-noi18n>${esc(m.church)}</b><br>${tr("Хүсэлт илгээсэн. Зөвшөөрмөгц энд холбоос гарна.")}</div>`:m?`<div class="help" style="margin:0">${tr("Хүсэлтийг зөвшөөрөөгүй байна.")}</div>`:`<div class="help" style="margin:0 0 8px">${tr("Энэ апп-ыг өөрийн чуулганы магтаалын багт ашиглах бол хүсэлт илгээнэ үү. Зөвшөөрсний дараа танд тусдаа орон зай нээгдэж, та ахлагчаар нь ажиллана.")}</div>${me?`<label class="f">${tr("Чуулганы нэр")}</label><input class="in" id="hr-c" maxlength="60" autocomplete="off" data-noi18n><label class="f">${tr("Таны нэр")}</label><input class="in" id="hr-n" maxlength="60" autocomplete="off" data-noi18n value="${esc(meName())}"><label class="f">${tr("Утас (заавал биш)")}</label><input class="in" id="hr-p" type="tel" maxlength="30" autocomplete="off" data-noi18n><label class="f">${tr("Товч тайлбар (заавал биш)")}</label><textarea class="in" id="hr-t" rows="2" maxlength="500" data-noi18n></textarea><button class="btn primary" data-hs="ask" style="width:100%;margin-top:10px">${tr("Хүсэлт илгээх")}</button>`:`<button class="btn primary" style="width:100%" data-hs="in">${tr("Google-ээр нэвтрэх")}</button>`}`}</div></details>`;
}
/* Чуулганы код: нэрийг латинаар + 4 санамсаргүй тэмдэгт */
function hostCode(n){ const T={а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"yo",ж:"j",з:"z",и:"i",й:"i",к:"k",л:"l",м:"m",н:"n",о:"o",ө:"u",п:"p",р:"r",с:"s",т:"t",у:"u",ү:"u",ф:"f",х:"h",ц:"ts",ч:"ch",ш:"sh",щ:"sh",ъ:"",ы:"y",ь:"",э:"e",ю:"yu",я:"ya"};
  const s=[...n.toLowerCase().replace(/чуулган|сүм\b/g,"")].map(c=>T[c]??c).join("").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,20)||"church"; return s+"-"+Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>"abcdefghjkmnpqrstuvwxyz23456789"[x%31]).join("") }
async function hostOpen(name,mail,hname,phone,reqId){
  const c=hostCode(name), b=hostRaw.batch(), C=n=>hostRaw.collection(n);
  b.set(C("churches").doc(c),{name,on:true,createdAt:Date.now()}); b.set(C("churchHosts").doc(c),{mail,name:hname||"",phone:phone||"",at:Date.now()}); if(reqId) b.update(C("churchReq").doc(reqId),{status:"approved",cid:c}); await b.commit(); return c;
}
function hostDone(c,name){ openModal(`<h2>✅ <span data-noi18n>${esc(name)}</span></h2><div class="help" style="margin:0 0 10px">${tr("Чуулган нээгдлээ. Холбоосыг ахлагчид нь явуулаарай.")}</div><input class="in" readonly data-noi18n value="${esc(hostUrl(c))}"><div class="row" style="gap:8px;margin-top:14px"><button class="btn" data-hs="back" style="flex:1">${tr("Хаах")}</button><button class="btn primary" data-hs="link|${esc(c)}" style="flex:1">🔗 ${tr("Холбоос хуулах")}</button></div>`) }
function hostForm(c){ /* c: ахлагч солих, хоосон бол шинээр нээх */
  const h=c?hostHosts.get(c)||{}:{}, f=(i,l,v,t)=>`<label class="f">${tr(l)}</label><input class="in" id="${i}" ${t||""} maxlength="100" autocomplete="off" data-noi18n value="${esc(v||"")}">`;
  openModal(`<h2>⛪ ${tr(c?"Ахлагч солих":"Шууд нээх")}</h2>${c?"":f("hf-c","Чуулганы нэр")}${f("hf-n","Ахлагчийн нэр",h.name)}${f("hf-m","Ахлагчийн Gmail",h.mail,'type="email"')}<div class="row" style="gap:8px;margin-top:16px"><button class="btn" data-hs="back" style="flex:1">${tr("Болих")}</button><button class="btn primary" id="hf-ok" style="flex:1">${tr("Хадгалах")}</button></div>`);
  hEl("hf-ok").onclick=async()=>{ const m=hEl("hf-m").value.trim().toLowerCase(), n=hEl("hf-n").value.trim(), t=c?"":hEl("hf-c").value.trim().slice(0,60), b=hEl("hf-ok"); if(!c&&!t) return toast(tr("Чуулганы нэрээ бичнэ үү")); if(!okMail(m)) return toast(tr("Зөв Gmail хаяг оруулна уу"));
    b.disabled=true; try{ if(c){ await hostRaw.collection("churchHosts").doc(c).set({mail:m,name:n,phone:m===h.mail?h.phone||"":"",at:Date.now()}); hostBack(); toast(tr("Хадгаллаа")) } else hostDone(await hostOpen(t,m,n),t) }catch(e){ b.disabled=false; handleWriteErr(e) } };
}
function hostBack(){ openSettings(false); const d=hEl("host-box"); if(d){ d.open=true; d.scrollIntoView() } }
async function hostCount(c){
  const el=hEl("hn-"+c); if(!el) return; el.textContent="…"; const R=hostRaw.collection("churches").doc(c);
  try{ const [M,S,E,G]=await Promise.all(["members","sets","editors","songs"].map(n=>R.collection(n).get())), last=Math.max(0,...[M,S,G].flatMap(q=>q.docs.map(d=>d.data().updatedAt||0)));
    el.innerHTML=`👥 ${M.docs.length} ${tr("гишүүн")} · ✏️ ${E.docs.length} ${tr("хүн эрхтэй")} · 📋 ${S.docs.length} ${tr("жагсаалт")} · 🎵 ${G.docs.length} ${tr("өөрийн дуу")}${last?` · ${tr("Сүүлд")}: <span data-noi18n>${new Date(last).toLocaleDateString("mn-MN")}</span>`:""}` }catch(e){ el.textContent=tr("Алдаа") }
}
document.addEventListener("toggle",e=>{ const d=e.target, k=d.dataset&&d.dataset.hev; if(!k) return; d.open?hostEvOpen.add(k):hostEvOpen.delete(k); const h=d.querySelector(".tm-hint"); if(h) h.textContent=d.open?tr("Нуух"):tr("Харах") },true);
document.addEventListener("click",async e=>{
  const b=e.target.closest("[data-hs]"); if(!b) return; const [a,x,y,z]=b.dataset.hs.split("|"), R=n=>hostRaw.collection(n);
  if(a==="link"){ const u=hostUrl(x); try{ await navigator.clipboard.writeText(u); toast(tr("Холбоос хуулагдлаа")) }catch(err){ prompt(tr("Холбоос хуулах"),u) } return }
  if(a==="in"){ closeModal(); return signIn() }
  if(a==="back") return hostBack();
  if(HOST){
    if(a==="rename"&&isOwner){ const n=hEl("hc-n").value.trim(); if(!n) return toast(tr("Чуулганы нэрээ бичнэ үү")); const o=hostInfo&&hostInfo.name; try{ await R("churches").doc(HOST).update({name:n}); for(const [id,m] of state.members) if(o!==n&&(m.groups||[]).includes(o)){ const s=q=>q===o?n:q, d={...m,groups:m.groups.map(s)}; if(Array.isArray(m.leadOf)) d.leadOf=m.leadOf.map(s); if(m.teamRoles&&m.teamRoles[o]){ d.teamRoles={...m.teamRoles,[n]:m.teamRoles[o]}; delete d.teamRoles[o] } await save("members",id,d) } toast(tr("Хадгаллаа")) }catch(err){ handleWriteErr(err) } return }
    if(a==="tab"){ hostSvc=x; schedEditing=false; return renderTeam() }
    if(!canEditSched()) return;
    if(a==="svc") return hostSvcEdit();
    if(a==="copy"){ const s=hostAll.get(x?schedYear()+"_"+x:schedYear()); if(s) saveSched({rows:schedNoRest(s.rows),cells:{}}); return }
    if(a==="evt") return hostEvTitle(x); if(a==="eved"){ hostEvEd=hostEvEd===x?"":x; return renderTeam() } if(a==="evr") return hostEvRow(x,y);
    const D=hostEv(x); if(!D) return; D.cells=D.cells||{};
    if(a==="evc"){ const o=D.cells[y]=D.cells[y]||{}, v=o[z]||"", n=v===""?"x":v==="x"?"ч":""; if(n) o[z]=n; else delete o[z]; return hostEvSave(x,D) }
    if(a==="evm"){ const H=new Set(D.rows.map(r=>r.name)), N=[...state.members.values()].map(m=>(m.name||"").trim()).filter(n=>n&&!H.has(n)).sort((p,q)=>p.localeCompare(q,"mn")); N.forEach(n=>D.rows.push({id:newId(),name:n})); if(!N.length) return toast(tr("Бүх нэр аль хэдийн байна")); return hostEvSave(x,D) }
    if(a==="evx") confirmBox(tr("Устгах уу?"),esc(D.title),async()=>{ hostAll.delete("ev_"+x); schedDocs=hostAll; renderTeam(); try{ await fdb.collection("schedule").doc("ev_"+x).delete() }catch(err){ handleWriteErr(err) } });
    return;
  }
  if(a==="ask"){ const v=i=>hEl(i).value.trim(), c=v("hr-c"), n=v("hr-n"); if(!c) return toast(tr("Чуулганы нэрээ бичнэ үү")); if(!n) return toast(tr("Нэрээ бичнэ үү")); b.disabled=true;
    try{ await R("churchReq").doc(me.uid).set({by:myEmail(),church:c,name:n,phone:v("hr-p"),note:v("hr-t"),status:"pending",createdAt:Date.now()}); b.blur(); hostPaint(); toast(tr("Хүсэлт илгээгдлээ. Баярлалаа!")); ntfySend("⛪ Шинэ чуулган апп ашиглах хүсэлт",c+" — "+n) }catch(err){ b.disabled=false; toast(tr("Илгээж чадсангүй")) } return }
  if(!isOwner) return; const q=hostReqs.find(r=>r.id===x), c=hostList.find(r=>r.id===x);
  if(a==="ok"&&q){ b.disabled=true; try{ hostDone(await hostOpen(q.church,q.by,q.name,q.phone,x),q.church) }catch(err){ b.disabled=false; handleWriteErr(err) } }
  if(a==="no"&&q) confirmBox(tr("Энэ хүсэлтийг татгалзах уу?"),esc(q.church),async()=>{ try{ await R("churchReq").doc(x).update({status:"declined"}); hostBack() }catch(err){ handleWriteErr(err) } });
  if(a==="new") hostForm(""); if(a==="mail"&&c) hostForm(x); if(a==="cnt") hostCount(x);
  if(a==="on"&&c){ const f=async()=>{ try{ await R("churches").doc(x).update({on:c.on===false}); hostBack() }catch(err){ handleWriteErr(err) } }; c.on===false?f():confirmBox(tr("Түр хаах уу?"),tr("Хаавал тэр чуулганы хүмүүс апп-аа нээж чадахгүй. Мэдээлэл нь устахгүй."),f) }
});
