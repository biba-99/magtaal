/* Магтаалын баг: гишүүн ↔ Gmail ↔ хэнд юу харагдах
   members/{id}.email — гишүүний Gmail (нэг л газар бүртгэнэ)
   team/{gmail} — {mid, name, talk, forms[]}: яриа, маягтуудаас аль нь харагдахыг зөвхөн эзэмшигч сонгоно */
const FORM_DEF=["ready","year","rest"];
let teamM=new Map(), myTeam=null, teamUn=null;
const okMail=x=>/^[^@\s\/]+@[^@\s\/]+\.[a-z]+$/.test(x), low=x=>String(x||"").trim().toLowerCase();

function watchTeam(){
  if(teamUn){ try{teamUn()}catch(e){} teamUn=null } teamM=new Map(); myTeam=null; if(mode!=="db"||!fdb||!myEmail()) return;
  const c=fdb.collection("team");
  try{ teamUn=isOwner?c.onSnapshot(q=>{ teamM=new Map(q.docs.map(d=>[d.id,d.data()])); renderForms() },()=>{})
    :c.doc(myEmail()).onSnapshot(d=>{ myTeam=d.exists?d.data():null; renderForms() },()=>{}) }catch(e){}
}
/* Зөвшөөрөл: team бүртгэлтэй бол түүгээр, бүртгэлгүй засах эрхтэй хүнд анхны тохиргоогоор */
function allowed(d,ed,k){ return d?(k==="talk"?d.talk!==false:(d.forms||FORM_DEF).includes(k)):!!ed&&k!=="listen"&&!!vis.editor[k==="talk"?"talk":"forms"] }
function iSee(k){ return mode!=="db"||isOwner||(!!me&&allowed(myTeam,isEditor,k)) }
const nowOk=(mail,k)=>allowed(teamM.get(mail)||null,state.editors.has(mail),k);
const teamDoc=(mail,x)=>({at:Date.now(),talk:nowOk(mail,"talk"),forms:Object.keys(FM_KINDS).filter(k=>nowOk(mail,k)),...x});

/* Гишүүний Gmail: бүртгэлээс нь, байхгүй бол ижил нэртэй засах эрхтэй хүнээс */
function mailOf(m){ if(!m) return ""; if(m.email) return m.email; const n=low(m.name); if(n) for(const [e,x] of state.editors) if(low(x.name)===n) return e; return "" }
function teamList(){ const g=m=>(m.groups||[]).includes(SCHED_GROUP)?0:1; return [...state.members.entries()].sort((a,b)=>g(a[1])-g(b[1])||(a[1].name||"").localeCompare(b[1].name||"","mn")) }
function memberOpts(cur){ const L=teamList(), o=([i,m])=>`<option value="${esc(i)}" ${i===cur?"selected":""}>${esc(m.name||"")}</option>`, inG=x=>(x[1].groups||[]).includes(SCHED_GROUP), B=L.filter(x=>!inG(x));
  return `<option value="">${tr("— Багаас сонгох —")}</option>${L.filter(inG).map(o).join("")}${B.length?`<optgroup label="${tr("Бусад")}">${B.map(o).join("")}</optgroup>`:""}` }
/* Гишүүнтэй холбогдоогүй Gmail-үүд */
function looseMails(){ const have=new Set([...state.members.values()].map(mailOf).filter(Boolean)); return [...new Set([...state.editors.keys(),...teamM.keys(),myEmail()])].filter(e=>e&&!have.has(e)).map(e=>({mail:e,name:(state.editors.get(e)||{}).name||(teamM.get(e)||{}).name||(e===myEmail()&&me.displayName)||""})) }
function people(){ const seen=new Set([myEmail()]), P=[]; for(const [mid,m] of teamList()){ const mail=mailOf(m); if(mail){ if(seen.has(mail)) continue; seen.add(mail) } P.push({mid,name:m.name||"",mail}) }
  for(const x of looseMails()) if(!seen.has(x.mail)) P.push({mid:"",name:x.name||x.mail,mail:x.mail}); return P }

/* Гишүүн хадгалах, устгах бүрт team ба засах эрхийн нэрийг дагуулж шинэчилнэ */
function teamSync(mid,prev,data){
  if(mode!=="db"||!isOwner) return Promise.resolve();
  const a=(prev&&prev.email)||"", b=(data&&data.email)||"", own=myEmail(), c=fdb.collection("team"), W=[];
  if(b&&b!==own){ const cur=teamM.get(b), old=a!==b&&teamM.get(a), src=cur||old;
    if(!cur||cur.mid!==mid||cur.name!==data.name) W.push(c.doc(b).set(src?{at:Date.now(),talk:src.talk!==false,forms:src.forms||FORM_DEF,mid,name:data.name}:state.editors.has(b)?teamDoc(b,{mid,name:data.name}):{at:Date.now(),talk:true,forms:FORM_DEF,mid,name:data.name})) }
  if(a&&a!==b&&![...state.members].some(([i,m])=>i!==mid&&m.email===a)&&teamM.has(a)) W.push(c.doc(a).delete());
  const ed=b&&state.editors.get(b); if(ed&&ed.name!==data.name) W.push(fdb.collection("editors").doc(b).set({name:data.name},{merge:true}));
  return Promise.all(W).catch(()=>toast(tr("Хадгалж чадсангүй")));
}

/* ---------- Хэнд харагдах ---------- */
const whoTitle=k=>k==="talk"?"☕ "+tr("Мөргөлийн дараах яриа"):FM_KINDS[k].i+" "+tr(FM_KINDS[k].t);
function whoBtn(k){ const P=people().filter(p=>p.mail), n=P.filter(p=>nowOk(p.mail,k)).length;
  return `<button class="btn small" data-who="${k}" style="margin:0 0 6px;align-self:flex-start">👁 ${!n?tr("Зөвхөн танд харагдана"):n===P.length?`${tr("Бүх багт харагдана")} (${n})`:`${n} ${tr("хүнд харагдана")}`} ▾</button>` }
function linkBtn(){ const n=teamList().filter(([,m])=>(m.groups||[]).includes(SCHED_GROUP)&&(!m.email||m.email!==myEmail()&&!teamM.has(m.email))).length+looseMails().length;
  return `<button class="btn small" data-link="1" style="margin:0 0 10px">🔗 ${tr("Гишүүд ба Gmail")}${n?` <span class="shreq-n">${n}</span>`:""}</button>` }
function openWho(k){
  const P=people(), H=P.filter(p=>p.mail), N=P.filter(p=>!p.mail);
  openModal(`<h2>👁 ${tr("Хэнд харагдах вэ?")}</h2><div class="help" style="margin:0 0 8px"><b>${whoTitle(k)}</b><br>${k==="talk"?tr("Сонгосон хүмүүс яриаг уншиж, бичнэ. Та үргэлж харна."):tr("Сонгосон хүмүүст маягт харагдаж, бөглөж болно. Бөглөсөн хариуг зөвхөн та болон илгээсэн хүн өөрөө харна.")}</div>
    ${H.length>1?`<label class="fm-ck"><input type="checkbox" id="wh-all"> <b>${tr("Бүгд")}</b></label>`:""}${H.map(p=>`<label class="fm-ck"><input type="checkbox" data-wh="${esc(p.mail)}" ${nowOk(p.mail,k)?"checked":""}> <span data-noi18n>${esc(p.name)}</span></label>`).join("")||`<div class="shreq-empty">${tr("Gmail бүртгэсэн гишүүн алга.")}</div>`}
    ${N.length?`<div class="help"><b>${tr("Gmail бүртгээгүй тул сонгож болохгүй:")}</b> <span data-noi18n>${N.map(p=>esc(p.name)).join(", ")}</span><br><button class="btn small" id="wh-link" style="margin-top:8px">🔗 ${tr("Gmail нэмэх")}</button></div>`:""}
    <div class="row" style="gap:8px;margin-top:16px"><button class="btn" data-mclose style="flex:1">${tr("Болих")}</button><button class="btn primary" id="wh-ok" style="flex:1">${tr("Хадгалах")}</button></div>`);
  const $=i=>document.getElementById(i), C=[...document.querySelectorAll("[data-wh]")], all=$("wh-all"), ref=()=>{ if(all){ all.checked=C.every(c=>c.checked); all.indeterminate=!all.checked&&C.some(c=>c.checked) } };
  C.forEach(c=>c.onchange=ref); if(all) all.onchange=()=>C.forEach(c=>c.checked=all.checked); ref();
  if($("wh-link")) $("wh-link").onclick=openLink;
  $("wh-ok").onclick=async()=>{ $("wh-ok").disabled=true; const by=new Map(H.map(p=>[p.mail,p]));
    try{ await Promise.all(C.filter(c=>c.checked!==nowOk(c.dataset.wh,k)).map(c=>{ const e=c.dataset.wh, p=by.get(e), d=teamDoc(e,{mid:p.mid,name:p.name}); if(k==="talk") d.talk=c.checked; else d.forms=c.checked?[...d.forms,k]:d.forms.filter(x=>x!==k); return fdb.collection("team").doc(e).set(d) })); closeModal(); toast(tr("Хадгаллаа")) }
    catch(e){ if($("wh-ok")) $("wh-ok").disabled=false; toast(tr("Хадгалж чадсангүй")) } };
}

/* ---------- Гишүүд ба Gmail-ийг холбох ---------- */
function openLink(){
  const T=teamList(), L=looseMails(), fill=new Map(T.map(([i,m])=>[i,mailOf(m)])), toks=x=>low(x).split(/[\s.\-]+/).filter(t=>t.length>1), left=[];
  for(const x of L){ const t=toks(x.name), c=T.filter(([i,m])=>!fill.get(i)&&toks(m.name).some(q=>t.includes(q))); if(c.length===1) fill.set(c[0][0],x.mail); else left.push(x) }
  openModal(`<h2>🔗 ${tr("Гишүүд ба Gmail")}</h2><div class="help" style="margin:0 0 6px">${tr("Нэр бүрийн доор тухайн хүний Gmail-ийг бичнэ. Ижил нэртэй засах эрхтэй хүмүүсийг өөрөө холбосон, шалгаад «Хадгалах» дарна уу.")}</div>
    ${left.length?`<div class="tm-card" style="margin:0 0 8px"><b>${tr("Эдгээр Gmail хэнийх вэ?")}</b>${left.map(x=>`<label class="f" data-noi18n>${esc(x.name?x.name+" · ":"")}${esc(x.mail)}</label><select class="in" data-lk="${esc(x.mail)}" data-noi18n>${memberOpts("")}</select>`).join("")}</div>`:""}
    ${T.map(([i,m])=>`<label class="f" data-noi18n>${esc(m.name||"")}</label><input class="in" data-lm="${esc(i)}" type="email" inputmode="email" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="gmail" value="${esc(fill.get(i))}">`).join("")}
    <div class="row" style="gap:8px;margin-top:16px"><button class="btn" data-mclose style="flex:1">${tr("Болих")}</button><button class="btn primary" id="lk-ok" style="flex:1">${tr("Хадгалах")}</button></div>`);
  const I=[...document.querySelectorAll("[data-lm]")];
  document.querySelectorAll("[data-lk]").forEach(s=>s.onchange=()=>{ I.forEach(i=>{ if(low(i.value)===s.dataset.lk) i.value="" }); const i=I.find(x=>x.dataset.lm===s.value); if(i) i.value=s.dataset.lk });
  document.getElementById("lk-ok").onclick=async e=>{ const V=I.map(i=>[i.dataset.lm,low(i.value)]), bad=V.find(([,v])=>v&&!okMail(v)), used=V.map(x=>x[1]).filter(Boolean), dup=used.find((v,i)=>used.indexOf(v)!==i);
    if(bad){ toast(tr("Зөв и-мэйл хаяг оруулна уу")+": "+bad[1]); return } if(dup){ toast(tr("Нэг Gmail хоёр хүнд бичигдсэн байна")+": "+dup); return }
    e.target.disabled=true; const W=[]; quietSave=true;
    try{ for(const [i,v] of V){ const m=state.members.get(i); if(!m) continue; if((m.email||"")!==v) W.push(save("members",i,{...m,email:v})); else if(v) W.push(teamSync(i,m,m)) } }finally{ quietSave=false }
    await Promise.all(W); closeModal(); toast(tr("Хадгаллаа")) };
}
/* Засах эрх нэмэхэд нэрийг багаас сонгоход Gmail нь гарна */
function edPick(s){ const m=state.members.get(s.value), e=document.getElementById("newEditor"); if(e) e.value=mailOf(m) }

/* ---------- Шинэ гишүүн + зөвлөгч ---------- */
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
      closeModal(); toast(tr("Хадгаллаа")); if(m&&mm&&m.email!==mm) save("members",mid,{...m,email:mm}) }catch(e){ if($("on-ok")) $("on-ok").disabled=false; fmFail(e) } };
  if(id) $("on-del").onclick=()=>confirmBox(tr("Устгах уу?"),o.name,()=>fmDel("onboard",id).catch(fmFail));
}

/* Англи орчуулга */
addEventListener("DOMContentLoaded",()=>Object.assign(I18N,{
"— Багаас сонгох —":"— Choose from the team —","Бүх багт харагдана":"Visible to the whole team","хүнд харагдана":"people can see this","Гишүүд ба Gmail":"Members and Gmail","Хэнд харагдах вэ?":"Who can see this?",
"Сонгосон хүмүүс яриаг уншиж, бичнэ. Та үргэлж харна.":"The people you pick can read and write in the chat. You always see it.","Сонгосон хүмүүст маягт харагдаж, бөглөж болно. Бөглөсөн хариуг зөвхөн та болон илгээсэн хүн өөрөө харна.":"The people you pick can see and fill in this form. Only you and the sender see the answers.",
"Gmail бүртгэсэн гишүүн алга.":"No member has a Gmail on file yet.","Gmail бүртгээгүй тул сонгож болохгүй:":"Cannot be picked, no Gmail on file:","Gmail нэмэх":"Add Gmail","Эдгээр Gmail хэнийх вэ?":"Whose Gmail is this?",
"Нэр бүрийн доор тухайн хүний Gmail-ийг бичнэ. Ижил нэртэй засах эрхтэй хүмүүсийг өөрөө холбосон, шалгаад «Хадгалах» дарна уу.":"Type each person's Gmail under their name. Editors with a matching name are already filled in: check them and press Save.",
"Нэг Gmail хоёр хүнд бичигдсэн байна":"The same Gmail is used for two people","Шинэ гишүүний нэр":"New member's name","Шинэ гишүүний Gmail":"New member's Gmail","Зөвлөгчийн Gmail":"Mentor's Gmail",
"Энэ хүний Gmail бүртгэлгүй байна. Нэг удаа бичвэл гишүүний бүртгэлд хадгалагдаж, дараа нь өөрөө гарна.":"No Gmail on file for this person. Type it once and it is saved to their member record.",
"Шинэ хүнийг сонсох үед бөглөнө.":"Fill in while hearing a new person.","Ахлагч руу илгээгдэнэ.":"This is sent to the leader.","Багийн гишүүнээс сонгоно уу":"Choose a team member"}));
