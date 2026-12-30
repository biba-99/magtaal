/* Эрхийн тохиргоо: бүх эрхийг зөвхөн ⚙ Тохиргоо дотроос өөрчилнө.
   edbox — хүн бүрийн эрх, rg-fm — маягт ба яриа, rg-bk — гарын авлага, rg-set — жагсаалт бүр, visbox — хэсгүүд */
const RG_EN={"Эрхийн тохиргоо":"Permissions","Бэлтгэлийн checklist":"Preparation checklist","Багийн бэлтгэлийг унших":"Read team readiness","✅ Багийн checklist унших":"✅ Read the team's checklists","Сонгосон хүмүүс хэн юуг бэлдсэнийг харна. Өөрчилж чадахгүй.":"The people you pick can see who has ticked what. They cannot change it.","Хэн юу харах, юуг засахыг бүгдийг нь эндээс сонгоно.":"Choose who sees and who edits everything here.","Маягт ба яриа":"Forms and chat","Харж, бөглөх":"See and fill in","Хариуг унших":"Read answers","Уншиж, бичих":"Read and write","Удирдах":"Manage","Шинэ гишүүний эхний 90 хоног":"New member's first 90 days","Зөвхөн та":"Only you","Бүгд":"Everyone","хүн":"people","Гарын авлага":"Handbooks","Одоогоор файл алга. Баг → «📚 Гарын авлага» дотор PDF оруулна.":"No files yet. Upload a PDF under Team → 📚 Handbooks.","Үйлчлэлийн жагсаалт":"Setlists","Өнгөрсөн жагсаалтууд":"Past setlists","Удахгүй болох жагсаалт алга.":"No upcoming setlists.","Хуваарь, гишүүд зэрэг хэсгүүд":"Schedule, members and other sections","Хэн унших вэ?":"Who can read?","Хэн удирдах вэ?":"Who can manage?","Сонгосон хүмүүс ирсэн хариуг бүгдийг уншина. Устгахыг зөвхөн та хийнэ.":"The people you pick can read every answer. Only you can delete them.","Сонгосон хүмүүс бусдын бичсэнийг устгаж чадна.":"The people you pick can delete what others wrote.","Сонгосон хүмүүс шинэ гишүүн нэмж, явцыг нь тэмдэглэнэ.":"The people you pick can add new members and track their progress.","Юу харагдах вэ?":"What can they see?","маягтыг бөглөх":"form","Юуг засах, удирдах вэ?":"What can they edit and manage?","Хэнд харуулахыг ⚙ → 🔐 Эрхийн тохиргоо дотор сонгоно.":"Choose who sees it under ⚙ → 🔐 Permissions.","Орлоо. Хэнд харуулахаа эндээс сонгоно уу.":"Uploaded. Choose who can see it here."};
let rgEn=false; function rgT(s){ if(!rgEn){ rgEn=true; for(const k in RG_EN) if(I18N[k]===undefined) I18N[k]=RG_EN[k] } return tr(s) }
const rgEl=i=>document.getElementById(i), rgHas=(x,k)=>!!permOf(x.perm)[k];

/* Хүн сонгох цонхнууд: медиа багийн хүн байвал хоёр багаар бүлэглэж, багийг бүхэлд нь сонгоно */ function rgGrp(P,mail,row){ const M=ED_GRP.map(([g,i,l])=>[i+" "+tr(l),P.filter(x=>edGrp(mail(x))===g)]); if(!M[1][1].length) return P.map(row).join(""); setTimeout(rgGrpRef); return M.filter(x=>x[1].length).map(([t,X])=>`<div data-gg><label class="fm-ck ed-gh"><input type="checkbox" data-ga> <b>${t} (${X.length})</b></label>${X.map(row).join("")}</div>`).join("") } function rgGrpRef(){ document.querySelectorAll("#modalBox [data-gg]").forEach(d=>{ const a=d.querySelector("[data-ga]"), C=[...d.querySelectorAll("input:not([data-ga])")]; a.checked=C.every(c=>c.checked); a.indeterminate=!a.checked&&C.some(c=>c.checked) }) } document.addEventListener("change",e=>{ const t=e.target; if(!t.closest||!t.closest("#modalBox")) return; if(t.matches("[data-ga]")){ const on=t.checked; t.closest("[data-gg]").querySelectorAll("input:not([data-ga])").forEach(c=>{ if(c.checked!==on){ c.checked=on; if(c.onchange) c.onchange() } }) } rgGrpRef() }); /* ⚙ руу буцаж, тухайн хэсгийг нээлттэй үлдээнэ */
function rgBack(id){ openSettings(false); const d=rgEl(id); if(!d) return; d.open=true; const b=rgEl("modalBox"); b.scrollTop+=d.getBoundingClientRect().top-b.getBoundingClientRect().top-12 }

const rgCnt=(n,all)=>!n?rgT("Зөвхөн та"):all&&n===all?`${rgT("Бүгд")} (${n})`:`${n} ${rgT("хүн")}`;
const rgBtn=(act,k,i,l,n,all)=>`<button class="btn small" data-rg="${act}|${esc(k)}" style="flex:1 1 140px;text-align:left;white-space:normal">${i} ${rgT(l)}: <b>${rgCnt(n,all)}</b> ▾</button>`;
const rgRow=(t,b)=>`<div style="padding:10px 0;border-top:1px solid var(--line)"><div style="font-weight:600;margin-bottom:6px;overflow-wrap:anywhere">${t}</div><div class="row" style="gap:8px;flex-wrap:wrap">${b}</div></div>`;
const rgBox=(id,t,h)=>`<details class="st-ntfy" id="${id}"><summary>${t}</summary><div style="margin-top:8px">${h}</div></details>`;

function rgFormsHtml(){
  const P=people(), E=[...state.editors.values()], see=(k,l)=>rgBtn("who",k,"👁",l,P.filter(p=>nowOk(p.mail,k)).length,P.length), read=(k,i,l)=>isOwner?rgBtn("read",k,i,l,E.filter(x=>rgHas(x,k)).length,E.length):"";
  return Object.keys(FM_KINDS).map(k=>rgRow(whoTitle(k),see(k,"Харж, бөглөх")+read("r_"+k,"📥","Хариуг унших"))).join("")+rgRow(whoTitle("talk"),see("talk","Уншиж, бичих")+read("talk","🛠","Удирдах"))+(isOwner?rgRow("🌱 "+rgT("Шинэ гишүүний эхний 90 хоног"),read("onb","🛠","Удирдах"))+rgRow("✅ "+rgT("Бэлтгэлийн checklist"),read("r_chk","👁","Багийн бэлтгэлийг унших")):"");
}
function rgBooksHtml(){ bkWatch(); const n=state.editors.size; return bks.map(b=>rgRow(`📘 <span data-noi18n>${esc(b.t||"PDF")}</span>`,rgBtn("book",b.id,"👁","Харах",bkWho(b).length,n))).join("")||`<div class="shreq-empty">${rgT("Одоогоор файл алга. Баг → «📚 Гарын авлага» дотор PDF оруулна.")}</div>` }
function rgSetsHtml(){
  const t=schedIso(new Date()), L=[...state.sets].sort((a,b)=>(a[1].date||"9").localeCompare(b[1].date||"9")), up=L.filter(([,s])=>!s.date||s.date>=t), old=L.filter(([,s])=>s.date&&s.date<t).reverse().slice(0,30);
  const row=([id,s])=>rgRow(`<span data-noi18n>${esc(s.name||"Үйлчлэл")}</span>${s.date?` <small style="color:var(--muted);font-weight:400" data-noi18n>${esc(s.date)}</small>`:""}`,`<div class="sd-seg">${SET_VIS.map(([k,i,l])=>`<button type="button" class="${k===(s.vis||"all")?"on":""}" data-rg="set|${esc(id)}|${k}">${i} ${tr(l)}</button>`).join("")}</div>`);
  return (up.map(row).join("")||`<div class="shreq-empty">${rgT("Удахгүй болох жагсаалт алга.")}</div>`)+(old.length?`<details class="shreq-done" style="margin-top:8px"><summary>${rgT("Өнгөрсөн жагсаалтууд")} (${old.length})</summary>${old.map(row).join("")}</details>`:"");
}
function rgHtml(){
  if(mode!=="db"||!me) return ""; const v=perm("vis"), a=perm("admin"), g=perm("vg"); if(!v&&!a&&!g) return "";
  return `<h3 class="sub">🔐 ${rgT("Эрхийн тохиргоо")}</h3><div class="help" style="margin:0">${rgT("Хэн юу харах, юуг засахыг бүгдийг нь эндээс сонгоно.")}</div>`
    +(a?`<details class="st-ntfy" id="edbox"><summary>✏️ ${tr("Засах эрхтэй хүмүүс")} <span class="tm-cnt" id="edcnt">${state.editors.size}</span></summary><div class="help" style="margin:8px 0">${tr("Энд нэмсэн Gmail хаягтай хүн нэвтэрмэгц засах эрхтэй болно. «✎ Эрх» товчоор хүн бүрийн нэр, юуг засахыг сонгоно.")}</div><div id="edlist">${editorsListHtml()}</div><div class="row" style="margin-top:8px;flex-wrap:wrap"><input class="in" id="newEditorName" maxlength="60" autocomplete="off" placeholder="${tr("Нэр")}" style="flex:1;min-width:150px"><input class="in" id="newEditor" type="email" placeholder="нэр@gmail.com" style="flex:2;min-width:160px"><button class="btn primary" id="addEditor">${tr("Нэмэх")}</button></div>${typeof edSeg==="function"?edSeg("newEdGrp","w"):""}<div class="help" style="margin:6px 0 0">${tr("Медиа багт нэмсэн хүн эхэндээ зөвхөн үзнэ. Эрхийг нь «✎ Эрх» дотроос асаана.")}</div></details>`:"")
    +(!v&&!a?"":rgBox("rg-fm","📝 "+rgT("Маягт ба яриа"),rgFormsHtml()))
    +(isOwner?rgBox("rg-bk","📚 "+rgT("Гарын авлага"),rgBooksHtml()):"")
    +(g?rgBox("rg-gr","🗂 "+rgT("Дууны багцыг хэнд харуулах"),vsGroupsHtml()):"") /* Жагсаалт бүрийг хэнд харуулахыг тухайн жагсаалтын дотор сонгоно */
    +(v?rgBox("visbox","👁 "+rgT("Хуваарь, гишүүд зэрэг хэсгүүд"),visHtml()):"");
}

/* Хариуг унших, удирдах хүмүүс: editors/{gmail}.perm дотор хадгална. Зөвхөн эзэмшигч */
function openRgRead(k,here){
  if(!isOwner) return; const ck=k==="r_chk", E=[...state.editors].map(([m,x])=>({m,n:nameOf(m)||x.name||m,on:rgHas(x,k)})).sort((a,b)=>a.n.localeCompare(b.n,"mn")), f=k.startsWith("r_");
  openModal(`<h2>${f?(ck?"✅ ":"📥 ")+rgT("Хэн унших вэ?"):"🛠 "+rgT("Хэн удирдах вэ?")}</h2><div class="help" style="margin:0 0 8px"><b>${ck?"✅ "+rgT("Бэлтгэлийн checklist"):k==="onb"?"🌱 "+rgT("Шинэ гишүүний эхний 90 хоног"):whoTitle(f?k.slice(2):k)}</b><br>${rgT(ck?"Сонгосон хүмүүс хэн юуг бэлдсэнийг харна. Өөрчилж чадахгүй.":f?"Сонгосон хүмүүс ирсэн хариуг бүгдийг уншина. Устгахыг зөвхөн та хийнэ.":k==="talk"?"Сонгосон хүмүүс бусдын бичсэнийг устгаж чадна.":"Сонгосон хүмүүс шинэ гишүүн нэмж, явцыг нь тэмдэглэнэ.")}</div>
    ${rgGrp(E,p=>p.m,p=>`<label class="fm-ck"><input type="checkbox" data-rr="${esc(p.m)}" ${p.on?"checked":""}> <span data-noi18n>${esc(p.n)}</span></label>`)||`<div class="shreq-empty">${tr("Зөвшөөрөгдсөн хүн алга.")}</div>`}
    <div class="row" style="gap:8px;margin-top:16px"><button class="btn" ${here?"data-mclose":'data-rg="back|rg-fm"'} style="flex:1">${tr("Болих")}</button><button class="btn primary" id="rr-ok" style="flex:1">${tr("Хадгалах")}</button></div>`);
  rgEl("rr-ok").onclick=async()=>{ const b=rgEl("rr-ok"), was=new Map(E.map(p=>[p.m,p.on])); b.disabled=true;
    try{ await Promise.all([...document.querySelectorAll("[data-rr]")].filter(c=>c.checked!==was.get(c.dataset.rr)&&state.editors.has(c.dataset.rr)).map(c=>fdb.collection("editors").doc(c.dataset.rr).set({perm:{...permOf(state.editors.get(c.dataset.rr).perm),[k]:c.checked,forms:false}},{merge:true}))); here?(closeModal(),renderTeam()):rgBack("rg-fm"); toast(tr("Хадгаллаа")) }
    catch(e){ b.disabled=false; toast(tr("Хадгалж чадсангүй")) } };
}

/* Нэг хүний «✎ Эрх» цонхны харагдах хэсэг */
function rgSee(em){
  setTimeout(()=>{ rgEl("modalBox").scrollTop=0 }); if(!fmWho()) return ""; const r=(a,l,on)=>`<tr><td>${l}</td><td style="text-align:right"><label class="vis-sw"><input type="checkbox" data-rs="${esc(a)}" ${on?"checked":""}><span></span></label></td></tr>`;
  return `<div class="cp-lbl" style="margin-top:14px">👁 ${rgT("Юу харагдах вэ?")}</div><table class="vis-t"><tbody>${[...Object.keys(FM_KINDS),"talk"].map(k=>r("f|"+k,whoTitle(k),nowOk(em,k))).join("")}${isOwner?bks.map(b=>r("b|"+b.id,`📘 <span data-noi18n>${esc(b.t||"PDF")}</span>`,(b.mails||[]).includes(em))).join(""):""}</tbody></table>`;
}
async function rgSeeSave(em){
  const C=[...document.querySelectorAll("[data-rs]")].map(c=>[...c.dataset.rs.split("|"),c.checked]), W=[]; if(!C.length) return;
  const F=C.filter(c=>c[0]==="f"); if(F.some(([,k,on])=>on!==nowOk(em,k))) W.push(fdb.collection("team").doc(em).set(teamDoc(em,{mid:(teamM.get(em)||{}).mid||"",name:edName(em)||em,talk:F.some(([,k,on])=>k==="talk"&&on),forms:F.filter(([,k,on])=>k!=="talk"&&on).map(c=>c[1])})));
  C.filter(c=>c[0]==="b").forEach(([,id,on])=>{ const b=bkGet(id); if(b&&(b.mails||[]).includes(em)!==on) W.push(fdb.collection("books").doc(id).update({mails:on?[...(b.mails||[]),em]:b.mails.filter(m=>m!==em)})) });
  await Promise.all(W);
}

document.addEventListener("click",e=>{
  const b=e.target.closest("[data-rg]"); if(!b) return; const [a,k,v]=b.dataset.rg.split("|");
  if(a==="back") return rgBack(k); if(a==="who"&&fmWho()) openWho(k); else if(a==="read") openRgRead(k); else if(a==="book") openBkWho(k);
  else if(a==="set"&&perm("vis")&&perm("sets")&&state.sets.has(k)){ const s=structuredClone(state.sets.get(k)); if(v==="all") delete s.vis; else s.vis=v; save("sets",k,s); b.parentNode.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); return toast(v==="all"?tr("Бүгдэд харагдана"):v==="editors"?tr("Зөвхөн зөвшөөрөгдсөн хүмүүст харагдана"):tr("Зөвхөн танд харагдана")) }
  rgEl("modalBox").scrollTop=0;
});
