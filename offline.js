/* 📴 Офлайн ажиллагаа
   1) sw.js — апп өөрөө интернэтгүй нээгдэнэ   2) Firestore-ийн сан утсан дээр хадгалагдана
   3) Жагсаалт, дуу, багцын офлайн засвар «дараалал»-д орж, интернэт ормогц илгээгдэнэ. Тэр хооронд өөр хүн
      зассан бол дарж бичихгүй, алийг нь үлдээхийг асууна.   4) Хуваарь, гишүүдийг офлайн үед зөвхөн үзнэ */
const OFF_ROLE="magtaal-role-v1", OFF_BOX="magtaal-outbox-v1", oL=(m,e)=>LANG==="mn"?m:e;
let offNet=false, offKeep=false, offBox={}, offRaw={}, offClash={}, offBusy=false, offT=null, offWas=false, offLate=0, offRoleOld=false, offReady=false;
const offNow=()=>mode==="db"&&(navigator.onLine===false||offNet);
const offN=()=>Object.keys(offBox).length;

/* ---------- Эхлэл: init()-д Firestore-ийг анх ашиглахын өмнө ---------- */
function offInit(raw){
  try{ if(raw.enablePersistence){ offKeep=true; raw.enablePersistence({synchronizeTabs:true}).catch(e=>{ offKeep=false; console.warn("offline",e&&e.code) }) } }catch(e){ offKeep=false }
  const F=firebase.firestore; if(!F.DocumentReference||F.DocumentReference.__off) return; F.DocumentReference.__off=1;
  /* Интернэтгүй үед бичилт утсан дээр хадгалагдмагц цонх хүлээлгүй хаагдана */
  const quick=p=>{ if(!offKeep) return p; let slow=false; offLate++;
    p.then(()=>{ offLate--; offBar() },e=>{ offLate--; offBar(); if(slow) toast(oL("Нэг засварыг сан хүлээж авсангүй","One change was rejected by the server")) });
    return Promise.race([p,new Promise(r=>setTimeout(()=>{ slow=true; r() },offNow()?250:8000))]) };
  const D=F.DocumentReference.prototype;
  for(const k of ["set","update","delete"]){ const o=D[k]; D[k]=function(...a){ const p=o.apply(this,a); return /(^|\/)(audio|bookParts)\//.test(this.path)?p:quick(p) } }
  const g=D.get; D.get=function(o){ return g.call(this,o||(offNow()&&offKeep?{source:"cache"}:undefined)) };
  const B=F.WriteBatch&&F.WriteBatch.prototype; if(B){ const o=B.commit; B.commit=function(){ return quick(o.call(this)) } }
}
/* Холболтыг мэдэх: сангийн нэг баримтыг ажиглана (vis аль хэдийн сонсдог тул нэмэлт уншилтгүй) */
function offWatch(){
  try{ fdb.doc("config/visibility").onSnapshot({includeMetadataChanges:true},d=>{ clearTimeout(offT); if(d.metadata&&d.metadata.fromCache) offT=setTimeout(()=>offSet(true),5000); else offSet(false) },()=>clearTimeout(offT)) }catch(e){}
  clearTimeout(offT); if(offKeep) offT=setTimeout(()=>offSet(true),12000); offPaint();
}
function offSet(v){ if(offNet!==v){ offNet=v; } offPaint() }
function offPaint(){
  const v=offNow(); if(v!==offWas){ offWas=v; document.body.classList.toggle("is-off",v); try{ renderAll() }catch(e){} }
  offBar(); if(!v) setTimeout(offSync,400);
}
addEventListener("offline",()=>offPaint()); addEventListener("online",()=>setTimeout(offPaint,300));

function offBar(){
  const h=document.querySelector("header.top"); if(!h) return; let b=document.getElementById("off-bar"); const n=offN(), c=Object.keys(offClash).length, off=offNow();
  if(!off&&!n){ if(b) b.remove(); return }
  if(!b){ b=document.createElement("button"); b.id="off-bar"; b.dataset.noi18n="1"; b.style.cssText="display:block;width:100%;text-align:left;border:0;border-radius:12px;padding:9px 12px;margin:0 0 10px;font:inherit;font-size:14px;line-height:1.35;background:#57534e;color:#fff"; b.onclick=()=>{ if(Object.keys(offClash).length) offAsk(); else if(!offNow()) offSync() }; h.after(b) }
  b.style.background=c&&!off?"#b4532a":"#57534e";
  b.textContent=off?"📴 "+oL("Интернэтгүй — хадгалсан хувилбар","Offline — showing the saved copy")+(n?" · "+oL(n+" засвар хүлээгдэж байна",n+(n>1?" changes":" change")+" waiting"):"")
    :c?"⚠ "+oL(c+" засвар өөр хүнийхтэй зөрлөө — энд дарж сонгоно уу",c+" of your changes clash with someone else's — tap to choose"):"⏳ "+oL(n+" засвар илгээж байна…","Sending "+n+(n>1?" changes…":" change…"));
}

/* ---------- Эрх: интернэтгүй үед сүүлд мэдэгдсэн эрхээр ажиллана ---------- */
function offRoleGet(u){ try{ const r=JSON.parse(localStorage.getItem(OFF_ROLE)||"null"); return r&&u&&r.u===u.uid?r:null }catch(e){ return null } }
const offLost=e=>!!e&&(e.code==="unavailable"||e.code==="deadline-exceeded"||/offline/i.test(String(e.message||"")));
async function offAskRole(u){
  let o=false,ed=false; try{ await fdb.doc("meta/ownercheck").get({source:"server"}); o=true }catch(e){ if(offLost(e)) throw e }
  if(!o){ try{ ed=(await fdb.collection("editors").doc(u.email.toLowerCase()).get({source:"server"})).exists }catch(e){ if(offLost(e)) throw e } }
  return {u:u.uid,o,e:o||ed,s:hostSuper};
}
async function offRole(u){
  if(!u){ offRoleOld=false; return {o:false,e:false} }
  const old=offRoleGet(u), keep=r=>{ try{ localStorage.setItem(OFF_ROLE,JSON.stringify(r)) }catch(e){} return r };
  const ask=offAskRole(u).then(r=>{ offRoleOld=false; return r }), use=()=>{ offRoleOld=true; hostSuper=!!old.s; return old };
  if(!old) return ask.then(keep,()=>({o:false,e:false}));
  if(navigator.onLine===false){ ask.catch(()=>{}); return use() }
  let late=false; const r=await Promise.race([ask.catch(()=>null),new Promise(k=>setTimeout(()=>{ late=true; k(null) },4000))]);
  if(r){ if((old.o&&!r.o)||(old.e&&!r.e)){ keep(r); await offWipe(); location.reload() } return keep(r) }
  if(late) ask.then(offRoleNew).catch(()=>{}); return use();
}
/* Интернэт орсны дараа эрхийг дахин шалгана; өөрчлөгдсөн бол хадгалсан мэдээллийг цэвэрлэж шинээр нээнэ */
async function offRoleNew(r){
  const old=offRoleGet(me); if(!me||r.u!==me.uid||!old) return; try{ localStorage.setItem(OFF_ROLE,JSON.stringify(r)) }catch(e){} offRoleOld=false;
  if(old.o!==r.o||old.e!==r.e||!!old.s!==!!r.s){ if((old.o&&!r.o)||(old.e&&!r.e)) await offWipe(); location.reload() }
}

/* ---------- Офлайн засварын дараалал ---------- */
const OFF_COLS=["sets","songs","groups"], offKey=(c,i)=>c+"/"+i;
function offBoxSave(){ try{ if(offN()) localStorage.setItem(OFF_BOX,JSON.stringify({u:me?me.email:"",d:offBox})); else localStorage.removeItem(OFF_BOX) }catch(e){ toast(oL("Утасны санах ой дүүрсэн байна","This device's storage is full")) } offBar() }
function offBoxLoad(){ offClash={}; try{ const o=JSON.parse(localStorage.getItem(OFF_BOX)||"{}"); offBox=me&&o.u===me.email?(o.d||{}):{} }catch(e){ offBox={} } offReady=true; offRelay(); offBar(); setTimeout(offSync,1500) }
/* Сангаас ирсэн жагсаалт дээр илгээгээгүй засварыг давхарлана */
function offLay(col,m){ offRaw[col]=new Map(m); let r=m; for(const k in offBox) if(k.startsWith(col+"/")){ if(r===m) r=new Map(m); const i=k.slice(col.length+1), x=offBox[k]; if(x.data) r.set(i,x.data); else r.delete(i) } return r }
function offRelay(){
  if(offRaw.sets){ serverSets=offLay("sets",offRaw.sets); overlayDrafts() } if(offRaw.groups) state.groups=offLay("groups",offRaw.groups);
  if(HOST){ if(offRaw.songs) hostOwnSet(offRaw.songs) } else if(window.songShow) songShow(); else if(offRaw.songs) state.songs=offLay("songs",offRaw.songs);
}
/* save()/remove()-ээс: true буцаавал дараалалд орсон */
function offPut(col,id,data,base,had,line){
  if(!OFF_COLS.includes(col)) return false; const k=offKey(col,id), x=offBox[k]; if(!x&&!offNow()) return false;
  offBox[k]={data:data?JSON.parse(JSON.stringify(data)):null,base:x?x.base:(base||0),had:x?x.had:!!had,line:line||"",at:Date.now()}; delete offClash[k];
  if(!data&&!offBox[k].had) delete offBox[k];
  offBoxSave(); if(!offNow()) setTimeout(offSync,400); return true;
}
async function offWrite(k,x){ const [c,i]=[k.slice(0,k.indexOf("/")),k.slice(k.indexOf("/")+1)], r=fdb.collection(c).doc(i), d=x.data&&{...x.data,updatedAt:Date.now()}; /* бусад утас шинэ засвар гэж таньж авна */
  if(d) await r.set(d); else await r.delete(); if(x.line) notifyOwner(x.line); if(!d&&c==="songs"&&!HOST&&window.songGone) songGone([i]);
  const m=offRaw[c]&&new Map(offRaw[c]); if(m){ if(d) m.set(i,d); else m.delete(i); offRaw[c]=m } }
async function offSync(){
  if(offBusy||!offReady||offNow()||!me||!fdb) return; offBusy=true; let sent=0;
  try{
    if(offRoleOld){ try{ await offRoleNew(await offAskRole(me)) }catch(e){ return } }
    for(const k of Object.keys(offBox)){ if(offClash[k]) continue; const x=offBox[k], c=k.slice(0,k.indexOf("/")), i=k.slice(k.indexOf("/")+1); let sv;
      try{ sv=await fdb.collection(c).doc(i).get({source:"server"}) }catch(e){ if(offLost(e)) return; offDrop(k,true); continue }
      const cur=sv.exists?sv.data():null; if(offBox[k]!==x) continue;
      if(cur?uSame(cur,x.data):!x.data){ offDrop(k); continue }
      if(cur?!x.had||(cur.updatedAt||0)!==x.base:x.had){ offClash[k]={cur}; continue }
      try{ await offWrite(k,x); if(offBox[k]===x) delete offBox[k]; sent++; offBoxSave() }catch(e){ if(offLost(e)) return; offDrop(k,true) }
    }
  } finally{ offBusy=false; offBar(); if(sent){ offRelay(); renderAll(); toast("✓ "+oL("Офлайн засвар илгээгдлээ","Offline changes sent")) } if(offN()&&!offNow()&&!Object.keys(offClash).length) setTimeout(offSync,15000) }
}
function offDrop(k,no){ delete offBox[k]; delete offClash[k]; offBoxSave(); offRelay(); renderAll(); if(no) toast(oL("Танд үүнийг засах эрх алга — засвар орсонгүй","No permission — the change was not saved")) }

/* Зөрсөн засвар: нэг нэгээр нь асууна */
function offAsk(){
  const k=Object.keys(offClash)[0]; if(!k) return closeModal(); const x=offBox[k], cur=offClash[k].cur, c=k.slice(0,k.indexOf("/")); if(!x){ delete offClash[k]; return offAsk() }
  const d=x.data||cur||{}, nm=d.name||d.title||"—", who=cur&&cur.updatedBy?(nameOf(cur.updatedBy)||cur.updatedBy.split("@")[0]):"", T=t=>t?new Date(t).toLocaleString(LANG==="mn"?"mn-MN":"en-GB",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}):"";
  openModal(`<div data-noi18n><h2>${oL("Аль засварыг үлдээх вэ?","Which version should stay?")}</h2><p style="margin:0 0 6px"><b>${esc(nm)}</b></p><p style="margin:0 0 14px;color:var(--muted)">${cur?oL("Таныг интернэтгүй байхад","While you were offline,")+" "+(who?`<b>${esc(who)}</b>`:oL("өөр хүн","someone else"))+" "+oL("үүнийг зассан","edited this")+" ("+T(cur.updatedAt)+").":oL("Таныг интернэтгүй байхад үүнийг устгасан байна.","This was deleted while you were offline.")}</p>
  <div style="display:flex;flex-direction:column;gap:8px"><button class="btn primary" data-offc="me">${x.data?oL("Миний засварыг үлдээх","Keep my version"):oL("Устгах","Delete it")}</button><button class="btn" data-offc="sv">${cur?oL("Нөгөө хүнийхийг үлдээх","Keep the other version"):oL("Устгасан хэвээр үлдээх","Leave it deleted")}</button>${c==="sets"&&x.data&&cur?`<button class="btn" data-offc="two">${oL("Хоёуланг үлдээх (минийх хуулбар болно)","Keep both (mine becomes a copy)")}</button>`:""}</div></div>`);
  document.querySelectorAll("[data-offc]").forEach(b=>b.onclick=async()=>{ const a=b.dataset.offc; b.disabled=true;
    try{ if(a==="me") await offWrite(k,x); else if(a==="two") await offWrite("sets/"+newId(),{...x,data:{...x.data,name:(x.data.name||"")+oL(" (хуулбар)"," (copy)")}}) }catch(e){ b.disabled=false; return handleWriteErr(e) }
    offDrop(k); offAsk() });
}

/* ---------- Гарах: энэ утсан дээр хадгалсан мэдээллийг цэвэрлэнэ ---------- */
async function offWipe(){ try{ localStorage.removeItem(OFF_ROLE) }catch(e){} if(!hostRaw||!hostRaw.terminate) return; try{ await hostRaw.terminate(); await hostRaw.clearPersistence() }catch(e){ console.warn("offline wipe",e&&e.code) } }
function offOut(){
  const go=async()=>{ offReady=false; offBox={}; offBoxSave(); try{ await auth.signOut() }catch(e){} if(offKeep){ await offWipe(); location.reload() } };
  if(!(offN()||offLate||offNow())) return go();
  openModal(`<div data-noi18n><h2>${oL("Гарах уу?","Sign out?")}</h2><p style="color:var(--muted);margin:4px 0 14px">${[offN()||offLate?oL("Илгээгдээгүй засвар тань устна.","Changes that were not sent yet will be lost."):"",offNow()?oL("Интернэтгүй үед буцаж нэвтэрч чадахгүй.","You cannot sign back in without internet."):""].filter(Boolean).join(" ")}</p><div class="row"><button class="btn" data-mclose style="flex:1">${oL("Болих","Cancel")}</button><button class="btn primary" id="off-out" style="flex:1">${oL("Гарах","Sign out")}</button></div></div>`);
  document.getElementById("off-out").onclick=()=>{ closeModal(); go() };
}
const offNeed=()=>{ if(!offNow()) return false; toast(oL("Үүнд интернэт хэрэгтэй","This needs internet")); return true };

if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost")) addEventListener("load",()=>{ navigator.serviceWorker.register("sw.js").catch(e=>console.warn("sw",e)); try{ navigator.storage&&navigator.storage.persist&&navigator.storage.persist() }catch(e){} });
