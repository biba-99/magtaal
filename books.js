/* Гарын авлага (PDF): books/{id} = {t нэр, f файлын дугаар, n хэсэг, size, mails[] харах хүмүүс, at}; агуулга нь bookParts/{f}_{i} = {b, i, d}.
   Зөвхөн эзэмшигч оруулж, сольж, устгаж, хэнд харуулахаа сонгоно. Бусад нь зөвхөн өөрт нь нээсэн файлыг харна (Firestore дүрэм давхар шалгана) */
const BK_MAX=15*1024*1024, BK_PART=900*1024;
let bks=[], bkUn=null, bkSig="", bkErr="", bkOpen=false, bkFor="", bkEn=false; const bkUrls=new Map();
const BK_EN={"Гарын авлага":"Handbooks","Баг → «📚 Гарын авлага» дотор файл оруулж, хэнд харуулахаа сонгоно.":"Add files and choose who sees them under Team → 📚 Handbooks.","PDF оруулах":"Upload PDF","Одоогоор файл алга.":"No files yet.","Нээх":"Open","Нэр":"Name","Солих":"Replace","Файл солих":"Replace file","Гарын авлага засах":"Edit handbook","Зөвхөн PDF файл оруулна":"Only PDF files","Файл 15 MB-аас том байна":"The file is over 15 MB","Оруулж байна…":"Uploading…","Орлоо. Одоо хэнд харуулахаа сонгоно уу.":"Uploaded. Now choose who can see it.","Файл солигдлоо":"File replaced","Файлыг ачаалж чадсангүй":"Couldn't load the file","Утсандаа татах":"Download","Утсандаа хадгалах":"Save to phone","Энд нээж унших":"Open and read","Сонгосон хүмүүс энэ файлыг нээж, татаж чадна. Та үргэлж харна.":"The people you pick can open and download this file. You always see it.","Татаж авсан файлыг буцааж авах боломжгүй.":"A downloaded file can't be taken back.","Шинээр оруулсан файл эхэндээ зөвхөн танд харагдана.":"A new file is visible only to you at first."};
function bkT(s){ if(!bkEn){ bkEn=true; for(const k in BK_EN) if(I18N[k]===undefined) I18N[k]=BK_EN[k] } return tr(s) }
const bkGet=id=>bks.find(b=>b.id===id), bkEl=i=>document.getElementById(i);

function bkWatch(){
  const em=myEmail(), sig=mode==="db"&&fdb&&em&&(isOwner||isEditor)?[em,isOwner].join("|"):""; if(sig===bkSig) return; bkSig=sig;
  if(bkUn){ try{bkUn()}catch(e){} bkUn=null } bks=[]; bkErr=""; bkUrls.forEach(u=>URL.revokeObjectURL(u)); bkUrls.clear(); if(!sig) return;
  const c=fdb.collection("books"); try{ bkUn=(isOwner?c:c.where("mails","array-contains",em)).onSnapshot(q=>{ bkErr=""; bks=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.at||0)-(b.at||0)); renderForms() },e=>{ bkErr=e&&e.code||"err"; bks=[]; renderForms() }) }catch(e){}
}
/* Харуулахаар сонгосон, одоо ч засах эрхтэй хэвээр байгаа хүмүүс */
const bkWho=b=>people().filter(p=>p.ed&&(b.mails||[]).includes(p.mail));
function booksHtml(){
  bkWatch(); if(!isOwner&&!bks.length) return ""; if(mode!=="db"||!myEmail()) return "";
  const row=b=>{ const n=isOwner?bkWho(b).length:0; return `<button class="item" data-bkopen="${esc(b.id)}"><span style="font-size:22px">📘</span><span class="grow"><div class="t" data-noi18n style="white-space:normal">${esc(b.t||"PDF")}</div><div class="s">PDF · <span data-noi18n>${mb(b.size||0)}</span></div></span></button>`+(isOwner?`<div class="row" style="gap:8px;margin:0 0 6px"><button class="btn small" data-bkwho="${esc(b.id)}">👁 ${n?`${n} ${tr("хүнд харагдана")}`:tr("Зөвхөн танд харагдана")} ▾</button><button class="btn small" data-bkedit="${esc(b.id)}">✎ ${tr("Засах")}</button></div>`:"") };
  return `<details class="tm-wrap" id="bk-wrap" ${bkOpen?"open":""}><summary>📚 ${bkT("Гарын авлага")} <span class="tm-cnt">${bks.length}</span><span class="tm-hint">${bkOpen?tr("Нуух"):tr("Харах")}</span></summary>
    ${bkErr&&isOwner?`<div class="help" style="margin:0 0 10px">${tr("Firebase дээр энэ хэсгийн дүрэм нэмэгдээгүй байна. Rules хэсэгт шинэ дүрмээ нэмээд Publish дарна уу.")}</div>`:`<div class="list" style="margin-top:0">${bks.map(row).join("")||`<div class="shreq-empty">${bkT("Одоогоор файл алга.")}</div>`}</div>${isOwner?`<button class="btn small" id="bk-new" data-bknew="1">⬆ ${bkT("PDF оруулах")}</button><div class="help">${bkT("Шинээр оруулсан файл эхэндээ зөвхөн танд харагдана.")}</div>`:""}`}</details>`;
}

/* ⚙ Тохиргоо дээрх хэсэг: өөрт нь харагдах гарын авлагууд л гарна */
function bkSettings(){
  bkWatch(); if(!bks.length&&!(isOwner&&mode==="db")) return "";
  return `<div style="padding:14px;border:2px solid var(--accent);border-radius:14px;background:var(--accent-soft)"><div style="font-weight:700;font-size:17px;margin-bottom:8px">📚 ${bkT("Гарын авлага")}</div>${bks.map(b=>`<button class="btn primary" data-bkopen="${esc(b.id)}" style="display:block;width:100%;margin-top:8px;font-size:16px;white-space:normal">⬇ <span data-noi18n>${esc(b.t||"PDF")}</span></button>`).join("")}${isOwner?`<div style="font-size:13px;margin-top:8px">${bkT("Баг → «📚 Гарын авлага» дотор файл оруулж, хэнд харуулахаа сонгоно.")}</div>`:""}</div>`;
}

/* ---------- Нээх, татах ---------- */
async function bkUrl(b){
  if(bkUrls.has(b.f)) return bkUrls.get(b.f);
  const D=await Promise.all([...Array(b.n)].map((_,i)=>fdb.collection("bookParts").doc(b.f+"_"+i).get())); if(D.some(d=>!d.exists)) throw new Error("missing");
  const u=URL.createObjectURL(new Blob(D.map(d=>d.data().d.toUint8Array()),{type:"application/pdf"})); bkUrls.set(b.f,u); return u;
}
async function openBook(id){
  const b=bkGet(id); if(!b) return; const name=(b.t||"PDF").replace(/[\\\/:*?"<>|]/g," ")+".pdf";
  openModal(`<h2 data-noi18n>📘 ${esc(b.t||"PDF")}</h2><div id="bk-go" style="color:var(--muted)">${tr("Ачаалж байна…")}</div><div class="row" style="margin-top:16px"><button class="btn" data-mclose style="flex:1">${tr("Хаах")}</button></div>`);
  let h; try{ const u=await bkUrl(b), st="display:block;text-align:center;text-decoration:none;width:100%;margin-top:8px;font-size:16px";
    /* iPhone дээр нүүр дэлгэцийн апп-аас файл шууд татагддаггүй тул хуваалцах цонхоор хадгална */
    let file=null; if(/iPhone|iPad|iPod/.test(navigator.userAgent)&&navigator.canShare){ const f=new File([await (await fetch(u)).blob()],name,{type:"application/pdf"}); if(navigator.canShare({files:[f]})) file=f }
    h=()=>{ bkEl("bk-go").innerHTML=(file?`<button class="btn primary" id="bk-sh" style="${st}">⬇ ${bkT("Утсандаа хадгалах")}</button>`:`<a class="btn primary" href="${u}" download="${esc(name)}" style="${st}">⬇ ${bkT("Утсандаа татах")}</a>`)+`<a class="btn" href="${u}" target="_blank" rel="noopener" style="${st};color:var(--ink)">👁 ${bkT("Энд нээж унших")}</a>`; if(file) bkEl("bk-sh").onclick=()=>navigator.share({files:[file]}).catch(()=>{}) }
  }catch(e){ h=()=>{ bkEl("bk-go").textContent=bkT("Файлыг ачаалж чадсангүй") } }
  if(bkEl("bk-go")) h();
}

/* ---------- Эзэмшигч: оруулах, солих, засах ---------- */
function bkPick(id){ bkFor=id||""; let i=bkEl("bk-file"); if(!i){ i=document.createElement("input"); i.type="file"; i.id="bk-file"; i.accept="application/pdf,.pdf"; i.hidden=true; document.body.appendChild(i); i.onchange=()=>{ const f=i.files[0]; i.value=""; if(f) bkUpload(f,bkFor) } } i.click() }
const bkDrop=(f,n)=>Promise.all([...Array(n||0)].map((_,i)=>fdb.collection("bookParts").doc(f+"_"+i).delete().catch(()=>{})));
async function bkUpload(file,id){
  if(!isOwner) return; const old=id&&bkGet(id); if(id&&!old) return;
  if(file.size>BK_MAX){ toast(bkT("Файл 15 MB-аас том байна")); return }
  const u8=new Uint8Array(await file.arrayBuffer()); if(String.fromCharCode(...u8.subarray(0,1024)).indexOf("%PDF-")<0){ toast(bkT("Зөвхөн PDF файл оруулна")); return }
  const bid=id||newId(), f=newId(), n=Math.ceil(u8.length/BK_PART), t=file.name.normalize("NFC").replace(/\.pdf$/i,"").replace(/\s*\(\d+\)$/,"").trim().slice(0,100)||"PDF";
  toast(bkT("Оруулж байна…"));
  try{
    for(let i=0;i<n;i++) await fdb.collection("bookParts").doc(f+"_"+i).set({b:bid,i,d:firebase.firestore.Blob.fromUint8Array(u8.subarray(i*BK_PART,(i+1)*BK_PART))});
    const d={f,n,size:u8.length}; if(old){ await fdb.collection("books").doc(bid).update(d); bkDrop(old.f,old.n); closeModal(); toast(bkT("Файл солигдлоо")); return }
    const doc={t,...d,mails:[],at:Date.now()}; await fdb.collection("books").doc(bid).set(doc); bkOpen=true; if(!bkGet(bid)) bks.push({id:bid,...doc}); renderForms(); toast(bkT("Орлоо. Одоо хэнд харуулахаа сонгоно уу.")); openBkWho(bid);
  }catch(e){ bkDrop(f,n); toast(e&&e.code==="permission-denied"?tr("Firebase дээр энэ хэсгийн дүрэм нэмэгдээгүй байна. Rules хэсэгт шинэ дүрмээ нэмээд Publish дарна уу."):tr("Хадгалж чадсангүй")) }
}
function openBkWho(id){
  const b=bkGet(id); if(!b||!isOwner) return; const P=people().filter(p=>p.ed), M=new Set(b.mails||[]);
  openModal(`<h2>👁 ${tr("Хэнд харагдах вэ?")}</h2><div class="help" style="margin:0 0 8px"><b data-noi18n>📘 ${esc(b.t)}</b><br>${bkT("Сонгосон хүмүүс энэ файлыг нээж, татаж чадна. Та үргэлж харна.")} ${bkT("Татаж авсан файлыг буцааж авах боломжгүй.")}</div>
    ${P.length>1?`<label class="fm-ck"><input type="checkbox" id="bw-all"> <b>${tr("Бүгд")}</b></label>`:""}${P.map(p=>`<label class="fm-ck"><input type="checkbox" data-bw="${esc(p.mail)}" ${M.has(p.mail)?"checked":""}> <span data-noi18n>${esc(p.name)}</span></label>`).join("")||`<div class="shreq-empty">${tr("Зөвшөөрөгдсөн хүн алга.")}</div>`}
    <div class="help">${tr("Энд ⚙ Тохиргоо → «Засах эрхтэй хүмүүс» жагсаалтын хүмүүс гарна.")}</div>
    <div class="row" style="gap:8px;margin-top:16px"><button class="btn" data-mclose style="flex:1">${tr("Болих")}</button><button class="btn primary" id="bw-ok" style="flex:1">${tr("Хадгалах")}</button></div>`);
  const C=[...document.querySelectorAll("[data-bw]")], all=bkEl("bw-all"), ref=()=>{ if(all){ all.checked=C.every(c=>c.checked); all.indeterminate=!all.checked&&C.some(c=>c.checked) } };
  C.forEach(c=>c.onchange=ref); if(all) all.onchange=()=>C.forEach(c=>c.checked=all.checked); ref();
  bkEl("bw-ok").onclick=async()=>{ const k=bkEl("bw-ok"); k.disabled=true; try{ await fdb.collection("books").doc(id).update({mails:C.filter(c=>c.checked).map(c=>c.dataset.bw)}); closeModal(); toast(tr("Хадгаллаа")) }catch(e){ k.disabled=false; toast(tr("Хадгалж чадсангүй")) } };
}
function openBkEdit(id){
  const b=bkGet(id); if(!b||!isOwner) return;
  openModal(`<h2>✎ ${bkT("Гарын авлага засах")}</h2><label class="f">${bkT("Нэр")}</label><input class="in" id="be-t" maxlength="100" autocomplete="off" data-noi18n value="${esc(b.t||"")}">
    <div class="row" style="gap:8px;margin-top:14px"><button class="btn" id="be-f" style="flex:1">⬆ ${bkT("Файл солих")}</button><button class="btn danger" id="be-x">🗑 ${tr("Устгах")}</button></div>
    <div class="row" style="gap:8px;margin-top:16px"><button class="btn" data-mclose style="flex:1">${tr("Болих")}</button><button class="btn primary" id="be-ok" style="flex:1">${tr("Хадгалах")}</button></div>`);
  bkEl("be-f").onclick=()=>bkPick(id);
  bkEl("be-x").onclick=()=>confirmBox(tr("Устгах уу?"),esc(b.t||""),async()=>{ try{ await bkDrop(b.f,b.n); await fdb.collection("books").doc(id).delete(); toast(tr("Устгалаа")) }catch(e){ toast(tr("Хадгалж чадсангүй")) } });
  bkEl("be-ok").onclick=async()=>{ const t=bkEl("be-t").value.trim(); if(!t){ toast(tr("Нэрээ бичнэ үү")); return } try{ await fdb.collection("books").doc(id).update({t}); closeModal(); toast(tr("Хадгаллаа")) }catch(e){ toast(tr("Хадгалж чадсангүй")) } };
}
document.addEventListener("click",e=>{ const b=e.target.closest("[data-bkopen],[data-bkwho],[data-bkedit],[data-bknew]"); if(!b) return; const D=b.dataset; if(D.bkopen) openBook(D.bkopen); else if(D.bkwho) openBkWho(D.bkwho); else if(D.bkedit) openBkEdit(D.bkedit); else bkPick("") });
document.addEventListener("toggle",e=>{ if(e.target.id!=="bk-wrap") return; bkOpen=e.target.open; const h=e.target.querySelector(".tm-hint"); if(h) h.textContent=bkOpen?tr("Нуух"):tr("Харах") },true);
