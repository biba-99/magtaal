/* Магтаалын баг: хэнд юу харагдах
   editors/{gmail} — зөвшөөрөгдсөн хүмүүс: яриа, маягтыг хэнд харуулахыг зөвхөн эндээс сонгоно
   team/{gmail} — {mid, name, talk, forms[]}: тухайн хүнд аль нь харагдахыг зөвхөн эзэмшигч сонгоно
   members/{id}.email — гишүүний Gmail */
const FORM_DEF=["ready","month","year","rest"];
/* mo:1 — сарын, жилийн яриаг тусад нь сонгосон бүртгэл. Хуучин бүртгэлд жилийнх нь харагддаг хүнд сарынх нь ч харагдана */
const teamForms=d=>{ const f=d.forms||FORM_DEF; return d.mo||!f.includes("year")||f.includes("month")?f:[...f,"month"] };
let teamM=new Map(), myTeam=null, teamUn=null;
const okMail=x=>/^[^@\s\/]+@[^@\s\/]+\.[a-z]+$/.test(x), low=x=>String(x||"").trim().toLowerCase();

function watchTeam(){
  if(teamUn){ try{teamUn()}catch(e){} teamUn=null } teamM=new Map(); myTeam=null; if(mode!=="db"||!fdb||!myEmail()) return;
  const c=fdb.collection("team");
  try{ teamUn=perm("vis")||perm("admin")?c.onSnapshot(q=>{ teamM=new Map(q.docs.map(d=>[d.id,d.data()])); myTeam=teamM.get(myEmail())||null; renderForms() },()=>{})
    :c.doc(myEmail()).onSnapshot(d=>{ myTeam=d.exists?d.data():null; renderForms() },()=>{}) }catch(e){}
}
/* Зөвшөөрөл: team бүртгэлтэй бол түүгээр, бүртгэлгүй засах эрхтэй хүнд анхны тохиргоогоор */
function allowed(d,ed,k){ return d?(k==="talk"?d.talk!==false:teamForms(d).includes(k)):!!ed&&k!=="listen"&&!!vis.editor[k==="talk"?"talk":"forms"] }
function iSee(k){ return perm(k==="talk"?"talk":"r_"+k)||(!!me&&allowed(myTeam,isEditor,k)) }
const nowOk=(mail,k)=>allowed(teamM.get(mail)||null,state.editors.has(mail),k);
const teamDoc=(mail,x)=>({at:Date.now(),mo:1,talk:nowOk(mail,"talk"),forms:Object.keys(FM_KINDS).filter(k=>nowOk(mail,k)),...x});

/* Гишүүний Gmail: бүртгэлээс нь, байхгүй бол ижил нэртэй засах эрхтэй хүнээс */
function mailOf(m){ if(!m) return ""; if(m.email) return m.email; const n=low(m.name); if(n) for(const [e,x] of state.editors) if(low(x.name)===n) return e; return "" }
function teamList(){ const g=m=>(m.groups||[]).includes(SCHED_GROUP)?0:1; return [...state.members.entries()].sort((a,b)=>g(a[1])-g(b[1])||(a[1].name||"").localeCompare(b[1].name||"","mn")) }
function memberOpts(cur){ const L=teamList(), o=([i,m])=>`<option value="${esc(i)}" ${i===cur?"selected":""}>${esc(m.name||"")}</option>`, inG=x=>(x[1].groups||[]).includes(SCHED_GROUP), B=L.filter(x=>!inG(x));
  return `<option value="">${tr("— Багаас сонгох —")}</option>${L.filter(inG).map(o).join("")}${B.length?`<optgroup label="${tr("Бусад")}">${B.map(o).join("")}</optgroup>`:""}` }
/* Сонгох жагсаалт: зөвшөөрөгдсөн хүмүүс. Эрх нь хасагдсан ч харах эрх үлдсэн хүн байвал хасаж болохоор мөн гарна */
const noneLeft=d=>d.talk===false&&!teamForms(d).length;
function people(){ const own=myEmail(), P=[...state.editors].map(([mail,x])=>({mail,name:nameOf(mail)||x.name||mail,ed:true}));
  for(const [mail,d] of teamM) if(!state.editors.has(mail)&&!noneLeft(d)) P.push({mail,name:nameOf(mail)||d.name||mail,ed:false});
  return P.filter(p=>p.mail!==own).sort((a,b)=>b.ed-a.ed||a.name.localeCompare(b.name,"mn")) }
/* Засах эрхийг хасахад харах эрх нь хамт хасагдана */
const teamGone=mail=>teamM.has(mail)?fdb.collection("team").doc(mail).delete():Promise.resolve();

/* Гишүүн хадгалах, устгах бүрт team ба засах эрхийн нэрийг дагуулж шинэчилнэ */
function teamSync(mid,prev,data){
  if(mode!=="db"||!(perm("vis")||perm("admin"))) return Promise.resolve();
  const a=(prev&&prev.email)||"", b=(data&&data.email)||"", own=myEmail(), c=fdb.collection("team"), W=[];
  if(b&&b!==own){ const cur=teamM.get(b), old=a!==b&&teamM.get(a), src=cur||old, ed=state.editors.has(b);
    if((src||ed)&&(!cur||cur.mid!==mid||cur.name!==data.name)) W.push(c.doc(b).set(src?{at:Date.now(),mo:1,talk:src.talk!==false,forms:teamForms(src),mid,name:data.name}:teamDoc(b,{mid,name:data.name}))) }
  if(a&&a!==b&&![...state.members].some(([i,m])=>i!==mid&&m.email===a)&&teamM.has(a)) W.push(c.doc(a).delete());
  const ed=b&&state.editors.get(b); if(ed&&!ed.name&&canPermOf(b)) W.push(fdb.collection("editors").doc(b).set({name:data.name},{merge:true}));
  return Promise.all(W).catch(()=>toast(tr("Хадгалж чадсангүй")));
}

/* ---------- Хэнд харагдах ---------- */
const whoTitle=k=>k==="talk"?"☕ "+tr("Мөргөлийн дараах яриа"):FM_KINDS[k].i+" "+tr(FM_KINDS[k].t);
function whoBtn(k){ const P=people(), n=P.filter(p=>nowOk(p.mail,k)).length;
  return `<button class="btn small" data-who="${k}" style="margin:0 0 6px;align-self:flex-start">👁 ${!n?tr("Зөвхөн танд харагдана"):n===P.length?`${tr("Зөвшөөрөгдсөн бүх хүнд харагдана")} (${n})`:`${n} ${tr("хүнд харагдана")}`} ▾</button>` }
function openWho(k){
  const P=people();
  openModal(`<h2>👁 ${tr("Хэнд харагдах вэ?")}</h2><div class="help" style="margin:0 0 8px"><b>${whoTitle(k)}</b><br>${k==="talk"?tr("Сонгосон хүмүүс яриаг уншиж, бичнэ. Та үргэлж харна."):tr("Сонгосон хүмүүст маягт харагдаж, бөглөж болно. Бөглөсөн хариуг илгээсэн хүн өөрөө, ахлагч, унших эрхтэй хүн харна.")}${isOwner&&k!=="talk"?`<br><b>${tr("Хариуг уншдаг хүн")}:</b> <span data-noi18n>${[meName(),...[...state.editors].filter(([,x])=>permOf(x.perm)["r_"+k]).map(([m,x])=>nameOf(m)||x.name||m)].map(esc).join(", ")}</span>`:""}</div>
    ${P.length>1?`<label class="fm-ck"><input type="checkbox" id="wh-all"> <b>${tr("Бүгд")}</b></label>`:""}${rgGrp(P,p=>p.mail,p=>`<label class="fm-ck"><input type="checkbox" data-wh="${esc(p.mail)}" ${nowOk(p.mail,k)?"checked":""}> <span><span data-noi18n>${esc(p.name)}</span>${p.ed?"":` <small style="color:var(--muted)">· ${tr("засах эрхгүй")}</small>`}</span></label>`)||`<div class="shreq-empty">${tr("Зөвшөөрөгдсөн хүн алга.")}</div>`}
    <div class="help">${tr("Энд ⚙ Тохиргоо → «Засах эрхтэй хүмүүс» жагсаалтын хүмүүс гарна.")}</div>
    <div class="row" style="gap:8px;margin-top:16px"><button class="btn" data-rg="back|rg-fm" style="flex:1">${tr("Болих")}</button><button class="btn primary" id="wh-ok" style="flex:1">${tr("Хадгалах")}</button></div>`);
  const $=i=>document.getElementById(i), C=[...document.querySelectorAll("[data-wh]")], all=$("wh-all"), ref=()=>{ if(all){ all.checked=C.every(c=>c.checked); all.indeterminate=!all.checked&&C.some(c=>c.checked) } };
  C.forEach(c=>c.onchange=ref); if(all) all.onchange=()=>C.forEach(c=>c.checked=all.checked); ref();
  $("wh-ok").onclick=async()=>{ $("wh-ok").disabled=true; const by=new Map(P.map(p=>[p.mail,p]));
    try{ await Promise.all(C.filter(c=>c.checked!==nowOk(c.dataset.wh,k)).map(c=>{ const e=c.dataset.wh, p=by.get(e), d=teamDoc(e,{mid:(teamM.get(e)||{}).mid||"",name:p.name}); if(k==="talk") d.talk=c.checked; else d.forms=c.checked?[...d.forms,k]:d.forms.filter(x=>x!==k); return !p.ed&&noneLeft(d)?teamGone(e):fdb.collection("team").doc(e).set(d) })); rgBack("rg-fm"); toast(tr("Хадгаллаа")) }
    catch(e){ if($("wh-ok")) $("wh-ok").disabled=false; toast(tr("Хадгалж чадсангүй")) } };
}

/* ---------- Апп дээр харагдах нэр: names/{gmail} = {name, old[], at} ----------
   Зөвшөөрөгдсөн хүн зөвхөн өөрийнхөө нэрийг солино; эзэмшигч бүгдийнхийг. old = өмнөх нэрнүүд */
const OWNER_NAME=HOST?"":"Бямбаа"; let names=new Map(), namesUn=null, nmBusy=false, nmAgain=false;
const nameOf=mail=>(names.get(mail)||{}).name||"", sameNm=(a,b)=>!!low(a)&&low(a)===low(b);
const meName=()=>nameOf(myEmail())||(isOwner?OWNER_NAME:myName)||(me&&me.displayName)||"";
/* Илгээсэн маягт: өмнөх нэрээрээ илгээсэн бол шинэ нэрийг нь, өөр хүний нэр бичсэн бол хэвээр нь */
const subWho=x=>{ const n=names.get(x.by); return n&&(n.old||[]).some(o=>sameNm(o,x.name))?n.name:x.name||"" };
function watchNames(){
  if(namesUn){ try{namesUn()}catch(e){} namesUn=null } names=new Map(); if(mode!=="db"||!fdb||!isEditor) return;
  try{ let nm1=false, nm2=false; namesUn=fdb.collection("names").onSnapshot({includeMetadataChanges:true},q=>{ const same=nm1&&!q.docChanges().length; nm1=true; if(!same){ names=new Map(q.docs.map(d=>[d.id,d.data()])); renderAuth(); renderAll() } if(isOwner&&!(q.metadata&&q.metadata.fromCache)&&(!same||!nm2)){ nm2=true; nameSync() } },()=>{}) }catch(e){}
}
function putName(mail,name,more){ const c=names.get(mail)||{}; return fdb.collection("names").doc(mail).set({name,old:[...new Set([...(c.old||[]),c.name,...(more||[])])].filter(x=>x&&x!==name).slice(-20),at:Date.now()}) }
/* Шинэ нэрийг гишүүний бүртгэл, хуваарь, засах эрхийн жагсаалтад тараана (эзэмшигчийн төхөөрөмж дээр) */
async function nameSpread(mail,was,now){
  const F={source:"server"}, c=n=>fdb.collection(n), M=(await c("members").get(F)).docs.map(d=>({id:d.id,...d.data()}));
  const by=M.filter(m=>m.email===mail), nm=M.filter(m=>sameNm(m.name,was)), hit=by[0]||(nm.length===1&&!nm[0].email?nm[0]:null), prev=hit?hit.name:was, one=M.filter(m=>sameNm(m.name,prev)).length<=1;
  if(hit||!nm.length) for(const d of (await c("schedule").get(F)).docs){ let ch=false;
    const rows=(d.data().rows||[]).map(r=>(r.mid&&M.some(m=>m.id===r.mid)?hit&&r.mid===hit.id:one&&sameNm(r.name,prev))&&r.name!==now?(ch=true,{...r,name:now}):r);
    if(ch) await c("schedule").doc(d.id).update({rows}) }
  if(hit&&(hit.name!==now||hit.email!==mail)) await c("members").doc(hit.id).set({name:now,email:mail},{merge:true});
  if(teamM.has(mail)) await c("team").doc(mail).set({name:now},{merge:true});
  if(mail!==myEmail()) await c("editors").doc(mail).set({name:now},{merge:true});
}
/* Хүн өөрөө нэрээ сольсон бол editors дэх нэр зөрнө: тэр үед тараана */
async function nameSync(){
  if(nmBusy){ nmAgain=true; return } nmBusy=true;
  try{ do{ nmAgain=false; const own=myEmail();
    if(!names.has(own)) await putName(own,OWNER_NAME,[me&&me.displayName]);
    for(const d of (await fdb.collection("editors").get({source:"server"})).docs){ const was=d.data().name||"", n=nameOf(d.id);
      if(!n){ if(was) await putName(d.id,was) } else if(n!==was) await nameSpread(d.id,was,n) }
  }while(nmAgain) }catch(e){ console.warn("names",e&&e.code) } nmBusy=false;
}
function openMyName(){
  if(!me||!isEditor) return; const was=meName(), mail=myEmail();
  openModal(`<h2>✎ ${tr("Миний нэр")}</h2><label class="f">${tr("Апп дээр харагдах нэр")}</label><input class="in" id="my-n" maxlength="40" autocomplete="off" data-noi18n value="${esc(was)}">
    <div class="help">${isOwner?tr("Яриа, маягт, багийн жагсаалт, хуваарь дээр энэ нэрээр харагдана."):tr("Яриа, маягт дээр шууд солигдоно. Багийн жагсаалт, хуваарь дээр ахлагч апп-аа нээхэд солигдоно.")}</div>
    <div class="row" style="gap:8px;margin-top:16px"><button class="btn" data-mclose style="flex:1">${tr("Болих")}</button><button class="btn primary" id="my-ok" style="flex:1">${tr("Хадгалах")}</button></div>`);
  const b=document.getElementById("my-ok");
  b.onclick=async()=>{ const v=document.getElementById("my-n").value.trim().replace(/\s+/g," "); if(!v){ toast(tr("Нэрээ бичнэ үү")); return } if(v===was){ closeModal(); return }
    b.disabled=true; try{ await putName(mail,v,[was,me.displayName]); if(isOwner) await nameSpread(mail,was,v); closeModal(); toast(tr("Хадгаллаа")) }catch(e){ b.disabled=false; toast(tr("Хадгалж чадсангүй")) } };
}
document.addEventListener("click",e=>{ if(e.target.closest("#st-name")) openMyName() });
/* Маягтын өмнө илгээсэн хуучин нэршлийг шинээр нь харуулна */
const FM_OLD={"1 сар амармаар байна":"ДаСэ амралтаа авах","Багаас гармаар байна":"Багаас гарах хүсэлтэй байна"}, fmNow=v=>FM_OLD[v]||v;

/* ---------- Шинэ гишүүн + зөвлөгч ---------- */
/* 30, 60, 90 хоногийн уулзалтын сануулга: урд өдрөөс нь эхлээд 5 өдөр, апп руу орох бүрд, зөвхөн эзэмшигч ба тухайн хүний зөвлөгчид. «Уулзсан» дарвал тэр сануулга бүгдэд гарахаа болино */
const OB_M=[[30,"d1"],[60,"m60"],[90,"m90"]]; let obSeen=false, obHid=0, obTm=0;
function obDue(){ const t=schedIso(new Date()), L=[]; fmOn.forEach(o=>{ if(o.first&&(isOwner||low(o.mentorEmail)===myEmail())) OB_M.forEach(([n,k])=>{ const d=fmAdd(o.first,n); if(!(o.checks||{})[k]&&t>=fmAdd(d,-1)&&t<=fmAdd(d,3)) L.push({o,n,k,d}) }) }); return L.sort((a,b)=>a.d.localeCompare(b.d)) }
function obWhen(d){ const t=schedIso(new Date()), i=[-1,0,1,2,3].find(x=>fmAdd(d,x)===t); return i===-1?tr("Маргааш"):i===0?tr("Өнөөдөр"):i===1?tr("Өчигдөр байсан"):i+" "+tr("өдрийн өмнө байсан") }
function obPaint(){ const L=obDue(), open=document.getElementById("modal").classList.contains("on")&&document.getElementById("ob-list"); if(!L.length){ if(open) closeModal(); return }
  const h=L.map(x=>{ return `<div class="shr"><div class="shr-top"><b data-noi18n>${esc(x.o.name)}</b><span class="shr-st ok">${x.n} ${tr("хоног")}</span><span class="shr-d"><b>${obWhen(x.d)}</b> · <span data-noi18n>${fmDate(x.d)}</span></span></div><div class="shr-r">${tr("Шинэ гишүүнтэй уулзаж ярилцаарай.")}${x.o.mentor?` ${tr("Зөвлөгч")}: <span data-noi18n>${esc(nameOf(x.o.mentorEmail)||x.o.mentor)}</span>`:""}</div><div class="row" style="gap:8px;margin-top:10px"><button class="btn small" data-obsee="${esc(x.o.id)}">${tr("Хуудсыг нээх")}</button><span style="flex:1"></span><button class="btn small shr-yes" data-obok="${esc(x.o.id)}|${x.k}">✓ ${tr("Уулзсан")}</button></div></div>` }).join("");
  if(open){ open.innerHTML=h; return }
  document.getElementById("modalBox").onclick=null; fmCur=null;
  openModal(`<h2>🌱 ${tr("Уулзалтын сануулга")}</h2><div id="ob-list">${h}</div><div class="help" style="margin-top:8px">${tr("«Уулзсан» гэж дарвал энэ сануулга дахин гарахгүй.")}</div><div class="row" style="margin-top:12px"><button class="btn" data-mclose style="flex:1">${tr("Дараа сануулна")}</button></div>`);
  document.getElementById("modalBox").scrollTop=0;
  document.getElementById("ob-list").onclick=async e=>{ const b=e.target.closest("button"); if(!b) return; if(b.dataset.obsee){ openOn(b.dataset.obsee); return } if(!b.dataset.obok) return;
    const [id,k]=b.dataset.obok.split("|"), o=fmOn.find(x=>x.id===id); if(!o) return; b.disabled=true;
    try{ await fmPut("onboard",id,{checks:{...(o.checks||{}),[k]:true}},true); toast(tr("Тэмдэглэлээ. Дахин сануулахгүй.")) }catch(err){ b.disabled=false; fmFail(err) } };
}
/* Өөр цонх, дуу засвар, «Удирдах» горим нээлттэй бол хүлээгээд дараа нь гаргана */
function obTick(){ clearTimeout(obTm); if(document.getElementById("ob-list")&&document.getElementById("modal").classList.contains("on")){ obPaint(); return } if(obSeen||document.hidden||!obDue().length) return;
  if(document.querySelector("#modal.on,#lead.on,#editSheet.on")){ obTm=setTimeout(obTick,3000); return } obSeen=true; obPaint() }
document.addEventListener("visibilitychange",()=>{ if(document.hidden) obHid=Date.now(); else if(obHid&&Date.now()-obHid>60000){ obSeen=false; obTick() } });

function openOnEdit(id){
  const o=id?fmOn.find(x=>x.id===id):{}; if(!o) return; fmCur=null;
  const cur=o.mentorId||(teamList().find(([,m])=>o.mentor&&low(m.name)===low(o.mentor))||[""])[0], known=mailOf(state.members.get(cur));
  const mail=o.email||(o.emails||[]).find(x=>x!==(o.mentorEmail||known))||"", box='type="email" inputmode="email" autocapitalize="off" autocorrect="off" spellcheck="false"';
  openModal(`<h2>🌱 ${id?tr("Мэдээлэл засах"):tr("Шинэ гишүүн")}</h2><label class="f">${tr("Шинэ гишүүний нэр")}</label><input class="in" id="on-n" maxlength="60" value="${esc(o.name||"")}">
    <label class="f">${tr("Шинэ гишүүний Gmail")}</label><input class="in" id="on-e" ${box} value="${esc(mail)}">
    <label class="f">${tr("Зөвлөгч")}</label><select class="in" id="on-m" data-noi18n>${memberOpts(cur)}</select>
    <div id="on-mw"><label class="f">${tr("Зөвлөгчийн Gmail")}</label><input class="in" id="on-me" ${box}><div class="help" id="on-mh">${tr("Энэ хүний Gmail бүртгэлгүй байна. Нэг удаа бичвэл гишүүний бүртгэлд хадгалагдаж, дараа нь өөрөө гарна.")}</div></div>
    ${id?`<label class="f">${tr("Анх үйлчлэх Ням гараг (тодорхой болсны дараа)")}</label><input class="in" type="date" id="on-f" value="${esc(o.first||"")}">`:""}
    <div class="row" style="gap:8px;margin-top:16px">${id?`<button class="btn danger" id="on-del">🗑</button>`:""}<button class="btn" data-mclose style="flex:1">${tr("Болих")}</button><button class="btn primary" id="on-ok" style="flex:1">${tr("Хадгалах")}</button></div>`);
  const $=i=>document.getElementById(i), sel=$("on-m"), mb=$("on-me");
  const pick=()=>{ const m=state.members.get(sel.value), e=mailOf(m); $("on-mw").style.display=m?"":"none"; mb.value=e; mb.readOnly=!!e; mb.style.opacity=e?".7":""; $("on-mh").style.display=e?"none":"" };
  sel.onchange=pick; pick();
  $("on-ok").onclick=async()=>{ const name=$("on-n").value.trim(), email=low($("on-e").value), mid=sel.value, m=state.members.get(mid), mm=m?low(mb.value):"";
    if(!name){ toast(tr("Нэрээ бичнэ үү")); return } if((email||!id)&&!okMail(email)||mm&&!okMail(mm)){ toast(tr("Зөв и-мэйл хаяг оруулна уу")); return }
    const d={name,email,mentor:m?m.name:(id&&!cur?o.mentor||"":""),mentorId:mid,mentorEmail:mm,emails:[...new Set([email,mm].filter(Boolean))],first:id?$("on-f").value:""};
    $("on-ok").disabled=true;
    try{ if(id) await fmPut("onboard",id,d,true); else await fmPut("onboard",newId(),{...d,checks:{},createdAt:Date.now()});
      closeModal(); toast(tr("Хадгаллаа")); if(m&&mm&&m.email!==mm&&canEditMembers()) save("members",mid,{...m,email:mm}) }catch(e){ if($("on-ok")) $("on-ok").disabled=false; fmFail(e) } };
  if(id) $("on-del").onclick=()=>confirmBox(tr("Устгах уу?"),o.name,()=>fmDel("onboard",id).catch(fmFail));
}

/* ---------- Эрх шилжүүлэх: эзэмшигч editors/{gmail}.perm дотор үйлдэл бүрийг асаана ---------- */
let mySubs="";
function permSubs(){ const s=JSON.stringify([myPerm,isEditor,isOwner,myEmail()]); if(s===mySubs) return; mySubs=s; watchTeam(); applyVisSubs(); watchReqs() }
/* Эрх олгох эрхтэй хүн: өөрийнхөө болон бусад «эрх олгогч»-ийн эрхийг хөндөхгүй, 🔑 эрхийг өөрөө өгч чадахгүй */
const canPermOf=em=>isOwner||(perm("admin")&&em!==myEmail()&&!((state.editors.get(em)||{}).perm||{}).admin);
let reqUn=null, byReq=false;
function watchReqs(){
  if(unsubReq){ try{unsubReq()}catch(e){} unsubReq=null } if(reqUn){ try{reqUn()}catch(e){} reqUn=null } pendReqs=new Map(); myReqs=new Map(); if(mode!=="db"||!fdb||!me) return;
  const c=fdb.collection("requests"), m=sn=>new Map(sn.docs.map(d=>[d.id,d.data()]));
  if(perm("reqs")) unsubReq=c.where("status","==","pending").onSnapshot(sn=>{ pendReqs=m(sn); renderAll() },()=>{});
  if(!isOwner) reqUn=c.where("by","==",myEmail()).onSnapshot(sn=>{ myReqs=m(sn); renderAll() },()=>{});
}
/* Хүсэлт зөвшөөрөх эрхтэй хүн дуу, жагсаалт засах эрхгүй ч зөвшөөрсөн зүйлээ хадгална */
function saveReq(col,id,data){ byReq=true; try{ return save(col,id,data) } finally{ byReq=false } }

/* ---------- Дуу нэмэх хүсэлт: requests/{id} {type:"song", data:{…}, note} ---------- */
const askSong=()=>mode==="db"&&!!me&&!canEditSongs();
function fabLabel(){ return tr(tab==="songs"?(askSong()?"Дуу нэмэх хүсэлт":"Дуу нэмэх"):tab==="sets"?"Жагсаалт нэмэх":"Гишүүн нэмэх") }
function openSongRequest(){
  openEditor(); editCtx={req:true,song:true}; setEditorCtx(true); setEdStatus("");
  document.getElementById("ed-head").textContent=tr("Дуу нэмэх хүсэлт"); document.getElementById("ed-save").textContent=tr("Илгээх");
  document.getElementById("ed-ctx").innerHTML=`🎵 <b>${tr("Нэр нь заавал, бусад нь мэдэж байгаагаараа.")}</b> ${tr("Холбоос, үг, аккорд бичвэл илүү хурдан нэмэгдэнэ. Зөвшөөрсний дараа дууны санд орно.")}`;
}
function closeSongRequest(){ editCtx=null; setEditorCtx(false); hide("editSheet"); document.getElementById("ed-save").textContent=tr("Болсон") }
function leaveSongRequest(){ const d=editorData(); if(!d.title&&!d.body.trim()&&!d.link) return closeSongRequest(); confirmBox(tr("Хүсэлтээ илгээхгүй гарах уу?"),tr("Бичсэн зүйл тань устна."),closeSongRequest) }
const sameSong=t=>[...state.songs.values()].find(s=>low(s.title).replace(/\s*мд\s*\d+$/,"")===low(t).replace(/\s*мд\s*\d+$/,""));
function sendSongRequest(){
  const d=editorData(); if(!d.title){ toast(tr("Дууны нэрээ бичнэ үү")); document.getElementById("ed-title").focus(); return }
  const dup=sameSong(d.title);
  openModal(`<h2>🎵 ${tr("Дуу нэмэх хүсэлт")}</h2><div style="font-weight:700" data-noi18n>${esc(d.title)}</div>
    ${dup?`<div class="offline" style="display:block;margin-top:8px">⚠ ${tr("Ийм нэртэй дуу санд байна.")}</div>`:""}
    <label class="f">${tr("Тайлбар (заавал биш)")}</label><textarea class="in" id="sr-note" maxlength="500" rows="3" style="font-family:inherit;min-height:90px" placeholder="${tr("Яагаад нэмүүлэх гэсэн, хэзээ хэрэгтэй вэ…")}"></textarea>
    <div class="row" style="gap:8px;margin-top:16px"><button class="btn" data-mclose style="flex:1">${tr("Болих")}</button><button class="btn primary" id="sr-ok" style="flex:1">${tr("Илгээх")}</button></div>`);
  const b=document.getElementById("sr-ok");
  b.onclick=async()=>{ b.disabled=true; const note=document.getElementById("sr-note").value.trim();
    try{ await fdb.collection("requests").doc(newId()).set({type:"song",songTitle:d.title,data:JSON.parse(JSON.stringify(d)),note,by:myEmail(),byName:meName()||me.email,createdAt:Date.now(),status:"pending"});
      closeModal(); closeSongRequest(); toast(tr("Хүсэлт илгээлээ — зөвшөөрөхөд дууны санд нэмэгдэнэ")); notifyOwner(`🎵 «${d.title}» дууг нэмүүлэх хүсэлт илгээлээ`,true)
    }catch(e){ b.disabled=false; toast(tr("Илгээж чадсангүй — дахин оролдоно уу")) } };
}
const isSongReq=r=>r.type==="song";
function songReqHtml(){
  let h=""; const L=[...pendReqs].filter(([,r])=>isSongReq(r)).sort((a,b)=>(b[1].createdAt||0)-(a[1].createdAt||0));
  if(L.length) h+=`<div class="reqbox"><div style="font-weight:700;margin:2px 4px 8px">🎵 ${tr("Дуу нэмэх хүсэлт")} (<span data-noi18n>${L.length}</span>)</div><div class="list" style="margin:0">${L.map(([id,r])=>`<button class="item" data-req="${id}"><span class="grow"><div class="t" data-noi18n>${esc(r.songTitle||"")}</div><div class="s" data-noi18n>${esc(nameOf(r.by)||r.byName||r.by)} · ${fmtTime(r.createdAt)}</div></span><span class="rqst pending">${tr("Хянах ›")}</span></button>`).join("")}</div></div>`;
  const lbl={pending:"Хүлээгдэж байна",approved:"Зөвшөөрсөн ✓",rejected:"Татгалзсан"}, wk=Date.now()-7*864e5;
  const M=[...myReqs.values()].filter(r=>isSongReq(r)&&(r.status==="pending"||(r.decidedAt||0)>wk)).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)).slice(0,5);
  if(M.length) h+=`<div style="margin:0 0 14px"><div class="cp-lbl" style="margin:0 4px 6px">${tr("Таны хүссэн дуунууд")}</div><div class="list" style="margin:0">${M.map(r=>`<div class="item" style="cursor:default"><span class="grow"><div class="t" data-noi18n>${esc(r.songTitle||"")}</div><div class="s" data-noi18n>${fmtTime(r.createdAt)}</div></span><span class="rqst ${r.status}">${tr(lbl[r.status]||r.status)}</span></div>`).join("")}</div></div>`;
  return h;
}
function renderSongReqs(){
  let el=document.getElementById("songreqs"); const L=document.getElementById("songlist"); if(!L) return;
  if(!el){ el=document.createElement("div"); el.id="songreqs"; el.style.marginTop="12px"; L.before(el); el.onclick=e=>{ const b=e.target.closest("[data-req]"); if(b) openSongReview(b.dataset.req) } }
  const h=songReqHtml(); if(el._h!==h){ el._h=h; el.innerHTML=h }
}
function openSongReview(rid){
  const r=pendReqs.get(rid); if(!r||!perm("reqs")) return; const d=r.data||{}, dup=sameSong(d.title), links=songLinks(d);
  openModal(`<h2 data-noi18n>${esc(d.title||"")}</h2><div class="help" style="margin-top:0" data-noi18n>${esc(nameOf(r.by)||r.byName||r.by)} · ${fmtTime(r.createdAt)}</div>
    ${dup?`<div class="offline" style="display:block">⚠ ${tr("Ийм нэртэй дуу санд байна.")}</div>`:""}${r.note?`<div class="shr-r" data-noi18n style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(r.note)}</div>`:""}
    <div style="margin:8px 0;color:var(--muted)" data-noi18n>${[d.author,d.key,bpmTx(d)].filter(Boolean).map(esc).join(" · ")}</div>
    ${links.map(u=>`<a class="btn small" href="${esc(u)}" target="_blank" rel="noopener" style="text-decoration:none;margin:0 6px 6px 0" data-noi18n>🔗 ${esc(linkName(d,u)||linkLabel(u))}</a>`).join("")}
    <div class="song" style="--fs:15px;max-height:42vh;overflow:auto;margin:8px 0" data-noi18n>${String(d.body||"").trim()?renderSong(d.body,0,null):`<span style="color:var(--muted)">${tr("Үг бичээгүй байна.")}</span>`}</div>
    <div class="row" style="margin-top:12px;gap:8px"><button class="btn danger" id="rv-no">${tr("Татгалзах")}</button><span style="flex:1"></span><button class="btn" data-mclose>${tr("Хаах")}</button><button class="btn primary" id="rv-ok">${tr("Зөвшөөрөх")}</button></div>
    ${canEditSongs()?`<button class="btn" id="rv-ed" style="width:100%;margin-top:8px">✎ ${tr("Зөвшөөрөөд засах")}</button>`:""}`);
  const decide=async(ok,ed)=>{ closeModal();
    try{ const x=await fdb.collection("requests").doc(rid).get(); if(!x.exists||x.data().status!=="pending"){ toast(tr("Энэ хүсэлтийг аль хэдийн шийдсэн байна")); return }
      if(ok&&!state.songs.has(rid)) await saveReq("songs",rid,{...JSON.parse(JSON.stringify(d)),tags:[]});
      await fdb.collection("requests").doc(rid).update({status:ok?"approved":"rejected",decidedAt:Date.now(),decidedBy:myEmail()});
      toast(ok?tr("Дуу санд нэмэгдлээ"):tr("Татгалзлаа")); if(ed) openEditor(rid) }catch(e){ handleWriteErr(e) } };
  document.getElementById("rv-ok").onclick=()=>decide(true); document.getElementById("rv-no").onclick=()=>decide(false);
  const e=document.getElementById("rv-ed"); if(e) e.onclick=()=>decide(true,true);
}
addEventListener("DOMContentLoaded",()=>Object.assign(I18N,{"Дуу нэмэх хүсэлт":"Request a song","Нэр нь заавал, бусад нь мэдэж байгаагаараа.":"Only the title is required.","Холбоос, үг, аккорд бичвэл илүү хурдан нэмэгдэнэ. Зөвшөөрсний дараа дууны санд орно.":"A link, lyrics or chords help it get added faster. It joins the songbook once approved.",
"Хүсэлтээ илгээхгүй гарах уу?":"Leave without sending?","Бичсэн зүйл тань устна.":"What you wrote will be lost.","Дууны нэрээ бичнэ үү":"Enter the song title","Ийм нэртэй дуу санд байна.":"A song with this title is already in the songbook.","Тайлбар (заавал биш)":"Note (optional)","Яагаад нэмүүлэх гэсэн, хэзээ хэрэгтэй вэ…":"Why, and when do you need it…",
"Хүсэлт илгээлээ — зөвшөөрөхөд дууны санд нэмэгдэнэ":"Request sent — it joins the songbook once approved","Таны хүссэн дуунууд":"Songs you requested","Хянах ›":"Review ›","Үг бичээгүй байна.":"No lyrics yet.","Зөвшөөрөөд засах":"Approve and edit","Энэ хүсэлтийг аль хэдийн шийдсэн байна":"This request was already decided","Дуу санд нэмэгдлээ":"Song added","Татгалзлаа":"Declined",
"📨 Дуу, жагсаалтын хүсэлт шийдэх":"📨 Decide song and setlist requests","🗃 Бүх багцыг засах, устгах":"🗃 Edit and delete all groups","☑ Дууг олноор нь засах, устгах":"☑ Bulk edit and delete songs","👁 Хэнд харагдахыг тохируулах":"👁 Visibility settings","📝 Маягт, 90 хоног, яриа удирдах":"📝 Manage forms, 90 days, chat","💬 Санал хүсэлт унших":"💬 Read feedback","📲 Утасны мэдэгдэл тохируулах":"📲 Phone notification settings","🔑 Хүн нэмэх, эрх өөрчлөх":"🔑 Add people, change permissions","Маягт удирдах эрхтэй хүнд харагдана":"Visible to people who manage forms","Апптай холбоотой санал, хүсэлт, алдаагаа бичээрэй. Ахлагч болон түүний эрх өгсөн хүн уншина.":"Share ideas, requests or bugs about the app. The leader and people they authorise read them.","Унтраасан зүйлийг тэр хүн хийж чадахгүй.":"They cannot do anything that is turned off.","Энэ хүн жагсаалтад байна":"This person is already on the list","Бүгдийг асаах":"Turn all on","Бүгдийг унтраах":"Turn all off",
"🔑-г зөвхөн та өөрөө асаана. «Бүгдийг асаах» товч түүнд хүрэхгүй. 🔑-тэй хүн бусдад эрх өгч, хүн нэмж чадна, харин таны эрхийг хөндөж чадахгүй.":"Only you can turn on 🔑, and “Turn all on” leaves it alone. Someone with 🔑 can add people and give permissions, but cannot touch yours."}));

/* Англи орчуулга */
addEventListener("DOMContentLoaded",()=>Object.assign(I18N,{
"— Багаас сонгох —":"— Choose from the team —","Зөвшөөрөгдсөн бүх хүнд харагдана":"Visible to everyone allowed","хүнд харагдана":"people can see this","Хэнд харагдах вэ?":"Who can see this?",
"Сонгосон хүмүүс яриаг уншиж, бичнэ. Та үргэлж харна.":"The people you pick can read and write in the chat. You always see it.","Сонгосон хүмүүст маягт харагдаж, бөглөж болно. Бөглөсөн хариуг илгээсэн хүн өөрөө болон маягт удирдах эрхтэй хүн харна.":"The people you pick can see and fill in this form. The sender and people who manage forms see the answers.",
"Сонгосон хүмүүст маягт харагдаж, бөглөж болно. Бөглөсөн хариуг илгээсэн хүн өөрөө, ахлагч, унших эрхтэй хүн харна.":"The people you pick can see and fill in this form. The sender, the leader and people with reading permission see the answers.","Хариуг уншдаг хүн":"Who reads the answers","Илгээсэн маягтаас юуг унших вэ?":"Which submitted forms can they read?","Бусад эрх":"Other permissions","🎯 Бэлтгэлийн маягт унших":"🎯 Read weekly prep forms","🌤 Жилийн дүгнэх яриа унших":"🌤 Read yearly reviews","😴 Амралт, багаас гарах маягт унших":"😴 Read rest and leaving forms","🎧 Хөгжмийн сонсголын маягт унших":"🎧 Read musical assessments","🌱 Шинэ гишүүний 90 хоног удирдах":"🌱 Manage new members’ 90 days","☕ Мөргөлийн дараах яриа удирдах":"☕ Manage after-service chat","Унших эрхтэй хүнд харагдана":"Visible to people allowed to read","Унших эрхтэй хүмүүст харагдана.":"Visible to people allowed to read.","Ахлагч болон энэ маягтыг унших эрх авсан хүн уншина. Бүгдийг бөглөх албагүй.":"The leader and people given permission to read this form can see it. You can skip questions.","Маягт унших эрх болон 🔑-г зөвхөн та асаана. «Бүгдийг асаах» товч тэдгээрт хүрэхгүй, нэг бүрчлэн асаана. 🔑-тэй хүн бусдад өөр эрх өгч, хүн нэмж чадна.":"Only you can turn on form reading and 🔑. “Turn all on” leaves them alone; switch each one on yourself. Someone with 🔑 can add people and give the other permissions.","Зөвшөөрөгдсөн хүн алга.":"Nobody has been allowed yet.","засах эрхгүй":"not an editor","Энд ⚙ Тохиргоо → «Засах эрхтэй хүмүүс» жагсаалтын хүмүүс гарна.":"This lists the people under ⚙ Settings → Editors.",
"Шинэ гишүүний нэр":"New member's name","Шинэ гишүүний Gmail":"New member's Gmail","Зөвлөгчийн Gmail":"Mentor's Gmail",
"Энэ хүний Gmail бүртгэлгүй байна. Нэг удаа бичвэл гишүүний бүртгэлд хадгалагдаж, дараа нь өөрөө гарна.":"No Gmail on file for this person. Type it once and it is saved to their member record.",
"Шинэ хүнийг сонсох үед бөглөнө.":"Fill in while hearing a new person.","Ахлагч руу илгээгдэнэ.":"This is sent to the leader.","Нэрийг нь бичнэ үү":"Enter their name","Миний нэр":"My name","Апп дээр харагдах нэр":"Name shown in the app","Нэр солих":"Change name",
"Яриа, маягт, багийн жагсаалт, хуваарь дээр энэ нэрээр харагдана.":"This name appears in the chat, forms, team list and schedule.","Яриа, маягт дээр шууд солигдоно. Багийн жагсаалт, хуваарь дээр ахлагч апп-аа нээхэд солигдоно.":"Changes right away in the chat and forms. The team list and schedule follow once the leader opens the app."}));
