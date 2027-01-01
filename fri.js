/* 🙏 Баасан гарагийн залбирал (schedule/friday) ба 🎬 Медиа баг (schedule/media)
   Баасан: «⤵ Хуваариас хуулах» дарахад Ням гарагийн баг (медиагийн хүснэгтийн хүмүүс ч) дараагийн Баасанд нь (+5 хоног) хуулагдана. Энд зассан зүйл үндсэн хуваарьт хүрэхгүй,
     хуваарьт дараа нь хийсэн засвар ч энд өөрөө орохгүй (дахин хуулна). ДаСэ сартай хүн хуулагдахгүй. Хадгалалт: {rows:[{id,name,role,mid}], cells:{мөр:{огноо:"x"|"L"}}}
   Медиа: Мөргөл бүрд (анх 10:00, 13:00, цагийг нь засна) тусдаа хүн. Засаагүй нүдэнд үндсэн хуваарийн медиагийн тэмдэглэгээ хоёуланд нь харагдана.
     Хадгалалт: {slots:[{k,t:"10:00"},…], cells:{огноо:{түлхүүр:[нэр…]}}, resp:gmail}. Засах: эзэмшигч, «📅 Хуваарь засах» эсвэл «🎬 Медиа багийн хуваарь засах» (perm.msched) эрхтэй хүн.
   Хоёулаа нүүр, «Өдрөөр», сануулгад (plDuty) бусад үйлчлэлтэй адил орно. */
(()=>{
const E=i=>document.getElementById(i);
const FR_T="Баасан гарагийн залбирал", SLOTS_DEF=[["10","10:00"],["13","13:00"]];
let frMonth="", frEd=false, frOpen=true, mdEd=false;
const frDoc=()=>schedDocs.get("friday")||null, frCur=()=>structuredClone(frDoc()||{rows:[],cells:{}});
const mdDoc=()=>schedDocs.get("media")||null, mdCur=()=>structuredClone(mdDoc()||{cells:{}});
/* Мөргөлийн цагууд: media.slots=[{k:түлхүүр,t:"10:00"},…]. Цагийг солиход сонгосон хүмүүс хэвээр үлдэнэ */
const tm=x=>{ const m=/^(\d{1,2}):(\d{2})$/.exec(String(x||"").trim()); return m&&+m[1]<24&&+m[2]<60?String(+m[1]).padStart(2,"0")+":"+m[2]:"" };
const mdSlots=()=>{ const L=(mdDoc()||{}).slots; return Array.isArray(L)&&L.length&&L.every(x=>x&&x.k&&tm(x.t))?L.map(x=>[String(x.k),tm(x.t)]).sort((a,b)=>a[1].localeCompare(b[1])):SLOTS_DEF }; /* Firestore массив дотор массив хадгалдаггүй тул {k,t} */
const slotsOut=L=>L.map(([k,t])=>({k,t}));
const isMd=r=>SCH_MEDIA.test((r&&r.role)||"");
const mdRole=t=>oL("Медиа · ","Media · ")+t;
function fridays(ym){ const [y,m]=ym.split("-").map(Number), out=[]; for(const d=new Date(y,m-1,1); d.getMonth()===m-1; d.setDate(d.getDate()+1)) if(d.getDay()===5) out.push(schedIso(d)); return out }
const rested=(D,n,iso)=>sndRest(D,n,iso.slice(0,4)).includes(+iso.slice(5,7));
const frVal=(F,rid,iso)=>(((F&&F.cells)||{})[rid]||{})[iso]||"";
const memOf=(()=>{ let at=null, M=new Map(); return n=>{ if(at!==state.members){ at=state.members; M=new Map([...state.members].map(([id,m])=>[low(m.name),id])) } return M.get(low(n))||"" } })();
const pseudo=n=>({name:n,role:"Media",mid:memOf(n)});

/* ---------- Баасан: хуваариас хуулах ---------- */
function frCopy(yms){
  const F=frCur(); F.rows=F.rows||[]; F.cells=F.cells||{}; const key=r=>low(r.name)+"|"+low(r.role), L=yms.flatMap(fridays); let n=0;
  L.forEach(f=>Object.values(F.cells).forEach(o=>delete o[f])); /* тэр Баасан гарагуудын хуучин тэмдэглэгээг шинээр солино */
  for(const f of L){ const s=plAdd(f,-5), D=schedDocs.get(s.slice(0,4)); if(!D) continue; let any=0;
    for(const r of D.rows||[]){ const nm=(r.name||"").trim(); if(!nm||isMd(r)) continue; const v=plGet(D,s,r.id); if(!v||rested(D,nm,s)||rested(D,nm,f)) continue;
      let x=F.rows.find(y=>key(y)===key(r)); if(!x){ x={id:F.rows.some(y=>y.id===r.id)?newId():r.id,name:nm,role:r.role||""}; if(r.mid) x.mid=r.mid; F.rows.push(x) } else if(r.mid) x.mid=r.mid;
      (F.cells[x.id]=F.cells[x.id]||{})[f]=v; any=1 }
    /* Медиа баг: тэр Ням гарагийн медиагийн хүснэгтийн (аль ч цагийн) хүмүүс Баасанд орно */
    const Mn=[...new Set(Object.values(mdOn(s)).flat())];
    for(const nm of Mn){ if(rested(D,nm,s)||rested(D,nm,f)) continue; const src=(D.rows||[]).find(r=>isMd(r)&&low(r.name)===low(nm)), role=src?src.role||"Media":"Media";
      let x=F.rows.find(y=>isMd(y)&&low(y.name)===low(nm)); if(!x){ x={id:src&&!F.rows.some(y=>y.id===src.id)?src.id:newId(),name:nm,role}; const mid=(src&&src.mid)||memOf(nm); if(mid) x.mid=mid; F.rows.push(x) }
      (F.cells[x.id]=F.cells[x.id]||{})[f]="x"; any=1 }
    if(any) n++ }
  Object.keys(F.cells).forEach(k=>{ if(!Object.keys(F.cells[k]).length) delete F.cells[k] });
  saveSched(F,"friday"); return n;
}

/* ---------- Медиа: тухайн өдрийн хүмүүс ---------- */
function mdDef(iso){ const D=schedDocs.get(iso.slice(0,4)); if(!D) return []; return [...new Set((D.rows||[]).filter(r=>isMd(r)&&(r.name||"").trim()&&plGet(D,iso,r.id)&&!rested(D,(r.name||"").trim(),iso)).map(r=>(r.name||"").trim()))] }
function mdOn(iso){ const o=(((mdDoc()||{}).cells)||{})[iso]||{}, d=mdDef(iso); return Object.fromEntries(mdSlots().map(([k])=>[k,Array.isArray(o[k])?o[k]:d])) }
const mdCan=()=>offNow()?false:mode==="db"?(isOwner||perm("sched")||perm("msched")):canWrite;
window.mdOn=mdOn; window.mdCan=mdCan; window.mdSlots=mdSlots;

/* ---------- Үйлчлэх өдрүүд: Баасан ба медиа нэмэгдэнэ, үндсэн хуваарийн медиа мөрийг медиагийн хүснэгт орлоно ---------- */
function extra(who,from,to){
  const out=[], inR=iso=>iso>=from&&(!to||iso<=to), F=frDoc();
  if(F) for(const r of (F.rows||[]).filter(who)) for(const [iso,v] of Object.entries((F.cells||{})[r.id]||{})) if(v&&inR(iso)) out.push({iso,sp:FR_T,fri:1,roles:[v==="L"?tr("Удирдагч"):tr(r.role||"")]});
  for(const [yr,D] of schedDocs){ if(!/^\d{4}$/.test(yr)||yr<from.slice(0,4)||(to&&yr>to.slice(0,4))) continue; const seen=new Set();
    for(let m=1;m<=12;m++){ const ym=yr+"-"+String(m).padStart(2,"0"); if(ym<from.slice(0,7)||(to&&ym>to.slice(0,7))) continue;
      for(const c of schedCols(ym,D)){ if(c.iso.slice(0,7)!==ym||!inR(c.iso)||seen.has(c.iso)) continue; seen.add(c.iso); const M=mdOn(c.iso), S=c.sp&&(D.special||{})[c.sp];
        const R=mdSlots().filter(([k])=>M[k].some(n=>who(pseudo(n)))).map(([,t])=>mdRole(t)); if(R.length) out.push({iso:c.iso,sp:S?S.name||"":"",roles:R}) } } }
  return out;
}
const $duty=plDuty;
plDuty=function(who,from,to){
  if(!who) return []; const base=$duty(r=>!isMd(r)&&who(r),from,to), M=new Map();
  for(const x of [...base,...extra(who,from,to)]){ const o=M.get(x.iso); if(!o){ M.set(x.iso,{...x,roles:[...x.roles]}); continue } x.roles.forEach(t=>{ if(!o.roles.includes(t)) o.roles.push(t) }); if(!o.sp&&x.sp) o.sp=x.sp; if(x.fri) o.fri=1 }
  return [...M.values()].sort((a,b)=>a.iso.localeCompare(b.iso));
};
/* Хуваарь засагдахад хүн бүрийн өдрийг мэдэгдэл илгээгчид өгнө: Баасан, медиагийн нэрс ч орно. Медиа засах эрхтэй хүнээс ч илгээнэ */
let tellT=0;
plTell=function(){ clearTimeout(tellT); tellT=setTimeout(()=>{
  if(mode!=="db"||!me||!(canEditSched()||mdCan())) return; const N=new Set();
  for(const [k,D] of schedDocs) if(/^\d{4}$/.test(k)||k==="friday") (D.rows||[]).forEach(r=>N.add(low(r.name)));
  Object.values(((mdDoc()||{}).cells)||{}).forEach(o=>Object.values(o||{}).forEach(a=>Array.isArray(a)&&a.forEach(n=>N.add(low(n)))));
  const map={}; N.forEach(n=>{ if(n) map[n]=plDuty(r=>low(r.name)===n,plNow(),plAdd(plNow(),120)).map(x=>x.iso) });
  pnCall({act:"duty",map}).catch(e=>console.warn("duty",e&&e.message)) },6000) };

/* Нүүрний «Хамт үйлчлэх хүмүүс»: Баасан гарагт Баасны баг, Ням гарагт медиа нь 10:00, 13:00-оор */
if(window.ckApi){ const od=ckApi.onDay; ckApi.onDay=function(iso){
  const F=frDoc(); if(F&&new Date(iso+"T00:00").getDay()===5&&(F.rows||[]).some(r=>frVal(F,r.id,iso))){ const M=new Map();
    for(const r of F.rows||[]){ const v=frVal(F,r.id,iso), n=(r.name||"").trim(); if(!v||!n) continue; const add=(k,role)=>{ const o=M.get(k)||{role,who:[],rows:[]}; if(!o.who.includes(n)) o.who.push(n); o.rows.push(r); M.set(k,o) };
      if(v==="L") add("lead",r.role||""); const k=plInst(r.role); if(k&&k!=="lead") add(k,r.role||"") }
    return M }
  const M=od(iso);
  for(const [k,o] of [...M]){ const rows=o.rows.filter(r=>!isMd(r)); if(rows.length===o.rows.length) continue; if(!rows.length) M.delete(k); else M.set(k,{...o,rows,who:[...new Set(rows.map(r=>(r.name||"").trim()))]}) }
  const Md=mdOn(iso); mdSlots().forEach(([k,t])=>{ if(Md[k].length) M.set("md"+k,{role:mdRole(t),who:Md[k].slice(),rows:Md[k].map(pseudo)}) });
  return M } }

/* ---------- 🙏 Баасан гарагийн залбирал: Энкаунтын яг дээр ---------- */
const cls=(r,v)=>v==="L"?" L":v?(schedIsVocal(r.role)?" v":/sound\s*mix/i.test(r.role||"")?" p s":isMd(r)?" p md":" p"):"";
function frHtml(){
  if(!canSee("sched")) return ""; const F=frDoc(), can=canEditSched(); if(!F&&!can) return "";
  const ym=frMonth, L=fridays(ym), ed=can&&frEd, t=plNow(), who=plMine(), X=F||{rows:[],cells:{}};
  const rows=(X.rows||[]).filter(r=>ed||L.some(f=>frVal(X,r.id,f))), mine=who?L.filter(f=>(X.rows||[]).some(r=>who(r)&&frVal(X,r.id,f))):[];
  const nav=`<div class="fr-nav"><button class="icon" data-frm="-1" aria-label="${oL("Өмнөх сар","Previous month")}">‹</button><b>${schedMonthLbl(ym)}</b><button class="icon" data-frm="1" aria-label="${oL("Дараах сар","Next month")}">›</button><span style="flex:1"></span>${can?`<button class="btn small${ed?" primary":""}" data-fred="1">${ed?"✓ "+tr("Дуусгах"):"✎ "+tr("Засах")}</button>`:""}</div>`;
  const me=mine.length?`<div class="fr-my">${oL("Та","You")}: <b>${mine.map(plMD).join(", ")}</b></div>`:"";
  const th=`<tr><th class="sc-n">#</th><th>${tr("Нэрс")}</th><th>${tr("Үйлчлэл")}</th>${L.map(f=>`<th class="sc-wk${f<t?" fr-past":""}"><small>${plMD(f)}</small></th>`).join("")}</tr>`;
  const body=rows.map((r,i)=>{ const same=i>0&&low(rows[i-1].name)===low(r.name); return `<tr><td class="sc-n">${i+1}</td><td class="sc-name${who&&who(r)?" fr-me":""}">${same?"":esc(r.name||"")}</td><td class="sc-role">${esc(tr(r.role||""))}</td>${L.map(f=>{ const v=frVal(X,r.id,f); return `<td class="sc-c${cls(r,v)}"${ed?` data-frc="${esc(r.id)}|${f}"`:""}>${v==="L"?"L":""}</td>` }).join("")}</tr>` }).join("");
  const table=rows.length?`<div class="sched-wrap"><table class="sched-t fr-t"><thead>${th}</thead><tbody>${body}</tbody></table></div>`:`<div class="help" style="margin:10px 2px">${F?oL("Энэ сард Баасан гарагийн тэмдэглэгээ алга.","No Friday marks this month."):oL("Одоогоор хуулаагүй байна. «⤵ Хуваариас хуулах» дарж Ням гарагийн багийг хуулна.","Nothing copied yet. Tap «⤵ Copy from the schedule» to copy the Sunday team.")}</div>`;
  const tools=can?`<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn small" data-frcopy="1">⤵ ${oL("Хуваариас хуулах","Copy from the schedule")}</button>${ed&&rows.length?`<button class="btn ghost small" data-frclear="1">🧹 ${oL("Энэ сарынхыг арилгах","Clear this month")}</button>`:""}</div>${ed?`<div class="sched-leg"><span class="sched-hint">${oL("Нүдэн дээр дарж: хоосон → ■ → L. Энд засах нь үндсэн хуваарьт нөлөөлөхгүй.","Tap a cell: empty → ■ → L. Changes here do not touch the main schedule.")}</span></div>`:""}`:"";
  return `<details class="tm-wrap" id="fr-wrap" data-noi18n${frOpen?" open":""}><summary><span>🙏 ${oL(FR_T,"Friday prayer")}</span><span class="tm-hint" style="white-space:nowrap;flex:none">${frOpen?oL("Нуух","Hide"):oL("Харах","Show")}</span></summary><div class="sched fr-box${ed?" editing":""}">${nav}${me}${table}${tools}</div></details>`;
}
function frCopyOpen(){
  const y=frMonth.slice(0,4), m=+frMonth.slice(5), rest=[]; for(let i=m;i<=12;i++) rest.push(y+"-"+String(i).padStart(2,"0"));
  openModal(`<div data-noi18n><h2>⤵ ${oL("Хуваариас хуулах","Copy from the schedule")}</h2><div class="help" style="margin:0 0 12px">${oL("Ням гарагийн баг дараагийн Баасанд нь орно. Жишээ нь 1/3-ны баг 1/8-нд. Медиа баг ч хуулагдана. ДаСэ сартай хүн хуулагдахгүй. Тэр Баасан гарагуудад өмнө нь тэмдэглэсэн нь шинээр солигдоно.","Each Sunday team goes to the Friday after it, e.g. the 1/3 team to 1/8. The media team is copied too. People on their rest month are not copied. Earlier marks on those Fridays are replaced.")}</div>
    <div style="display:grid;gap:8px"><button class="btn" data-frgo="1">${oL(m+"-р сар",["January","February","March","April","May","June","July","August","September","October","November","December"][m-1])}</button>${m<12?`<button class="btn" data-frgo="2">${oL(`${m}–12-р сар (жилийн эцэс хүртэл)`,"Until the end of the year")}</button>`:""}<button class="btn ghost" data-mclose>${tr("Болих")}</button></div></div>`);
  E("modalBox").onclick=e=>{ const b=e.target.closest("[data-frgo]"); if(!b) return; closeModal(); const n=frCopy(b.dataset.frgo==="1"?[frMonth]:rest); toast(n?oL(`${n} Баасан гарагт хууллаа`,`Copied to ${n} Fridays`):oL("Хуулах тэмдэглэгээ олдсонгүй","Nothing to copy")) };
}

/* ---------- 🎬 Медиа баг: хуваарийн яг доор ---------- */
function mdHtml(){
  if(!canSee("sched")) return ""; const ym=schedMonth, D=schedDocs.get(ym.slice(0,4)); if(!D||!(D.rows||[]).length) return "";
  const M=mdDoc()||{}, can=mdCan(), ed=can&&mdEd; if(!(D.rows||[]).some(isMd)&&!Object.keys(M.cells||{}).length&&!can) return "";
  const cols=schedCols(ym,D).filter(c=>c.iso.slice(0,7)===ym), t=plNow(), who=plMine(), SP=D.special||{}, resp=M.resp?((typeof edName==="function"&&edName(M.resp))||M.respName||M.resp):"";
  const head=`<div class="md-h"><b>🎬 ${oL("Медиа баг","Media team")}</b>${mode==="db"&&(isOwner||perm("admin"))?`<button class="btn small" data-mdresp="1">👤 ${oL("Хариуцах хүн","Person in charge")}</button>`:""}${can?`<button class="btn small${ed?" primary":""}" data-mded="1">${ed?"✓ "+tr("Дуусгах"):"✎ "+tr("Засах")}</button>`:""}</div>${resp?`<div class="md-r">${oL("Хариуцах","In charge")}: <b>${esc(resp)}</b></div>`:""}`;
  const th=`<tr><th class="sc-n">#</th><th>${oL("Мөргөл","Service")}</th>${cols.map(c=>`<th class="sc-wk${c.sp?" sc-sph"+(spType(SP[c.sp])==="special"?" sx":""):""}${c.iso<t?" fr-past":""}"${c.sp?` title="${esc(SP[c.sp].name||"")}"`:""}><small>${plMD(c.iso)}</small></th>`).join("")}</tr>`;
  const body=mdSlots().map(([k,tt],i)=>`<tr><td class="sc-n">${i+1}</td><td class="sc-name"${ed?` data-mdslot="${esc(k)}" title="${oL("Цагийг өөрчлөх","Change the time")}"`:""}>${esc(tt)}${ed?" ✎":""}</td>${cols.map(c=>{ const L=mdOn(c.iso)[k], o=(((M.cells||{})[c.iso])||{})[k], mine=who&&L.some(n=>who(pseudo(n))); return `<td class="md-c${L.length?" on":""}${mine?" me":""}${Array.isArray(o)?" mo":""}"${ed?` data-mdc="${c.iso}|${k}"`:""}>${L.map(esc).join("<br>")}</td>` }).join("")}</tr>`).join("");
  const leg=ed?`<div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn small" data-mdslotadd="1">＋ ${oL("Мөргөл нэмэх","Add a service")}</button></div><div class="sched-leg"><span class="sched-hint">${oL("Цаг дээр дарж цагийг нь өөрчилнө. Нүдэн дээр дарж тухайн мөргөлийн хүнийг сонгоно. Засаагүй нүдэнд хуваарийн медиагийн тэмдэглэгээ харагдана.","Tap a time to change it. Tap a cell to choose who serves at that service. Cells you have not changed show the schedule's media marks.")}</span></div>`:"";
  return `<div class="md-box" id="md-box" data-noi18n>${head}<div class="sched-wrap"><table class="sched-t md-t"><thead>${th}</thead><tbody>${body}</tbody></table></div>${leg}</div>`;
}
function mdPick(iso,k){
  const D=schedDocs.get(iso.slice(0,4))||{}, cur=mdOn(iso)[k], sel=new Set(cur), slot=(mdSlots().find(x=>x[0]===k)||[])[1]||"";
  const grp=[...state.editors].filter(([,d])=>d&&d.perm&&d.perm.media).map(([em,d])=>(typeof edName==="function"&&edName(em))||d.name||"").filter(Boolean);
  const cand=[...new Set([...cur,...mdDef(iso),...(D.rows||[]).filter(isMd).map(r=>(r.name||"").trim()),...grp].filter(Boolean))];
  openModal(`<div data-noi18n><h2>🎬 ${plMD(iso)}, ${slot}</h2><div class="help" style="margin:0 0 10px">${oL("Энэ мөргөлд медиад үйлчлэх хүмүүсийг сонгоно.","Choose who serves media at this service.")}</div><div class="chips">${cand.map(n=>`<button class="chip${sel.has(n)?" on":""}" data-mdn="${esc(n)}">${esc(n)}</button>`).join("")||`<span class="help">${oL("Хуваарьт медиагийн хүн алга. Доор нэрийг нь бичнэ үү.","No media people on the schedule. Type a name below.")}</span>`}</div>
    <input class="in" id="md-new" maxlength="40" placeholder="${oL("Өөр нэр бичих","Type another name")}" style="width:100%;margin-top:10px">
    <div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap"><button class="btn small" data-mdreset="1">↺ ${oL("Хуваарийнхаар","As on the schedule")}</button><span style="flex:1"></span><button class="btn small" data-mclose>${tr("Болих")}</button><button class="btn primary small" id="md-ok">${tr("Хадгалах")}</button></div></div>`);
  E("modalBox").onclick=e=>{ const b=e.target.closest("button"); if(!b) return;
    if(b.dataset.mdn!=null){ const n=b.dataset.mdn; sel.has(n)?sel.delete(n):sel.add(n); b.classList.toggle("on",sel.has(n)); return }
    const M=mdCur(); M.cells=M.cells||{};
    if(b.dataset.mdreset){ const o=M.cells[iso]; if(o){ delete o[k]; if(!Object.keys(o).length) delete M.cells[iso] } closeModal(); saveSched(M,"media"); return }
    if(b.id==="md-ok"){ const x=E("md-new").value.trim(); const L=[...cand.filter(n=>sel.has(n)),...(x&&!cand.includes(x)?[x]:[])]; (M.cells[iso]=M.cells[iso]||{})[k]=L; closeModal(); saveSched(M,"media") } };
}
function mdRespOpen(){
  const M=mdDoc()||{}, cur=M.resp||"", L=[...state.editors.entries()].sort((a,b)=>(!!(b[1].perm||{}).media-!!(a[1].perm||{}).media)||((a[1].name||a[0]).localeCompare(b[1].name||b[0],"mn")));
  const nm=em=>(typeof edName==="function"&&edName(em))||(state.editors.get(em)||{}).name||"";
  openModal(`<div data-noi18n><h2>👤 ${oL("Медиа багийн хариуцах хүн","Media team person in charge")}</h2><div class="help" style="margin:0 0 10px">${oL("Сонгосон хүн медиагийн хүснэгтийг засна («🎬 Медиа багийн хуваарь засах» эрх). Үндсэн хуваарьт хүрэхгүй.","The person you pick can edit the media table («🎬 Edit the media team schedule»). They cannot change the main schedule.")}</div>
    <div class="list">${L.map(([em,d])=>`<button class="btn${em===cur?" primary":""}" data-mdrp="${esc(em)}" style="justify-content:flex-start;text-align:left;width:100%;margin-bottom:6px">${(d.perm||{}).media?"🎬 ":"🎵 "}<b>${esc(nm(em)||em)}</b>${nm(em)?` <small style="opacity:.7">${esc(em)}</small>`:""}</button>`).join("")||`<div class="help">${tr("Одоогоор хэн ч алга.")}</div>`}</div>
    <div class="row" style="gap:8px;margin-top:12px">${cur?`<button class="btn ghost small" data-mdrp="">✕ ${oL("Хэн ч биш","Nobody")}</button>`:""}<span style="flex:1"></span><button class="btn small" data-mclose>${tr("Болих")}</button></div></div>`);
  E("modalBox").onclick=async e=>{ const b=e.target.closest("[data-mdrp]"); if(!b||offNeed()) return; const em=b.dataset.mdrp; closeModal();
    try{ if(cur&&cur!==em&&state.editors.has(cur)) await fdb.collection("editors").doc(cur).set({perm:{msched:false}},{merge:true});
      if(em) await fdb.collection("editors").doc(em).set({perm:{msched:true}},{merge:true});
      const M2=mdCur(); if(em){ M2.resp=em; M2.respName=nm(em) } else { delete M2.resp; delete M2.respName } await saveSched(M2,"media"); toast(tr("Хадгаллаа")) }catch(err){ handleWriteErr(err) } };
}

/* Мөргөлийн цаг өөрчлөх, нэмэх, хасах */
function mdSlotOpen(k){
  const L=mdSlots(), cur=k?L.find(x=>x[0]===k):null; if(k&&!cur) return;
  openModal(`<div data-noi18n><h2>🕙 ${k?oL("Мөргөлийн цаг","Service time"):oL("Мөргөл нэмэх","Add a service")}</h2><div class="help" style="margin:0 0 10px">${oL("Медиагийн хүснэгтийн бүх Ням гарагт энэ цаг харагдана. Цагийг солиход сонгосон хүмүүс хэвээр үлдэнэ.","This time shows for every Sunday in the media table. Changing it keeps the people chosen.")}</div>
    <input class="in" id="md-tm" type="time" value="${esc(cur?tm(cur[1]):"")}" style="width:100%;font-size:18px">
    <div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap">${k&&L.length>1?`<button class="btn danger small" data-mdsdel="1">✕ ${oL("Энэ мөргөлийг хасах","Remove this service")}</button>`:""}<span style="flex:1"></span><button class="btn small" data-mclose>${tr("Болих")}</button><button class="btn primary small" id="md-tok">${tr("Хадгалах")}</button></div></div>`);
  E("modalBox").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; const M=mdCur();
    if(b.dataset.mdsdel){ confirmBox(oL(`${cur[1]}-ийн мөргөлийг хасах уу?`,`Remove the ${cur[1]} service?`),oL("Энэ цагт сонгосон хүмүүс арилна.","The people chosen for this time are cleared."),()=>{ const M2=mdCur(); M2.slots=slotsOut(mdSlots().filter(x=>x[0]!==k)); Object.keys(M2.cells||{}).forEach(d=>{ const o=M2.cells[d]; delete o[k]; if(!Object.keys(o).length) delete M2.cells[d] }); saveSched(M2,"media") }); return }
    if(b.id!=="md-tok") return; const v=tm(E("md-tm").value); if(!v){ toast(oL("Цагаа оруулна уу","Enter a time")); return }
    if(L.some(x=>x[0]!==k&&tm(x[1])===v)){ toast(oL("Энэ цаг аль хэдийн байна","That time is already there")); return }
    M.slots=slotsOut(k?L.map(x=>x[0]===k?[k,v]:x):[...L,["s"+Date.now().toString(36),v]]); closeModal(); saveSched(M,"media") };
}

/* ---------- Товчлуурууд ---------- */
document.addEventListener("click",e=>{
  const t=e.target.closest("[data-frm],[data-fred],[data-frc],[data-frcopy],[data-frclear],[data-mded],[data-mdc],[data-mdresp],[data-mdslot],[data-mdslotadd]"); if(!t) return; const d=t.dataset;
  if(d.frm){ frMonth=schedShift(frMonth,+d.frm); renderTeam(); return }
  if(d.fred){ frEd=!frEd; renderTeam(); return }
  if(d.frcopy){ if(!canEditSched()) return; frCopyOpen(); return }
  if(d.frclear){ confirmBox(oL("Энэ сарын Баасан гарагийн тэмдэглэгээг арилгах уу?","Clear this month's Friday marks?"),oL("Нэрсийн жагсаалт үлдэнэ.","The names stay."),()=>{ const F=frCur(), L=fridays(frMonth); Object.values(F.cells||{}).forEach(o=>L.forEach(f=>delete o[f])); saveSched(F,"friday") }); return }
  if(d.frc){ if(!canEditSched()) return; const i=d.frc.lastIndexOf("|"), rid=d.frc.slice(0,i), f=d.frc.slice(i+1), F=frCur(); F.cells=F.cells||{}; const o=F.cells[rid]=F.cells[rid]||{}, v=o[f]||"", nv=v===""?"x":v==="x"?"L":""; if(nv) o[f]=nv; else delete o[f]; if(!Object.keys(o).length) delete F.cells[rid]; saveSched(F,"friday"); return }
  if(d.mded){ mdEd=!mdEd; renderTeam(); return }
  if(d.mdc){ if(!mdCan()) return; const [iso,k]=d.mdc.split("|"); mdPick(iso,k); return }
  if(d.mdresp){ mdRespOpen(); return }
  if(d.mdslot||d.mdslotadd){ if(!mdCan()) return; mdSlotOpen(d.mdslot||null); return }
});
document.addEventListener("toggle",e=>{ if(e.target.id!=="fr-wrap") return; frOpen=e.target.open; const h=e.target.querySelector(".tm-hint"); if(h) h.textContent=frOpen?oL("Нуух","Hide"):oL("Харах","Show") },true);

document.addEventListener("DOMContentLoaded",()=>{
  frMonth=schedMonth;
  const s=schedHtml; schedHtml=function(){ const h=s(); try{ const m=mdHtml(); return m&&/<\/div>$/.test(h)?h.replace(/<\/div>$/,()=>m+"</div>"):h }catch(e){ console.warn("media",e); return h } };
  const n=encHtml; encHtml=function(){ let f=""; try{ f=frHtml() }catch(e){ console.warn("friday",e) } return f+n() };
});
document.head.insertAdjacentHTML("beforeend",`<style>
.fr-box{padding:12px}.fr-nav{display:flex;align-items:center;gap:6px}.fr-nav b{font-size:17px;white-space:nowrap}.fr-nav .icon{flex:none;width:40px;height:40px;font-size:18px}.fr-my{margin:8px 2px 4px;font-size:15px}.fr-my b{font-weight:700}
.sched-t td.sc-name.fr-me{color:var(--accent);font-weight:700}.sched-t th.fr-past{opacity:.55}
td[data-frc],td[data-mdc],td[data-mdslot]{cursor:pointer}td[data-frc]:hover,td[data-mdc]:hover,td[data-mdslot]:hover{outline:2px solid var(--accent);outline-offset:-2px}
.md-box{margin-top:12px;background:var(--card);border:1px solid var(--line);border-top:3px solid #D6409F;border-radius:14px;padding:12px}.md-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.md-h b{flex:1;font-size:16.5px;white-space:nowrap}.md-r{font-size:13.5px;color:var(--muted);margin:4px 2px 0}.md-r b{color:var(--ink)}
.md-box .sched-wrap{margin-top:8px}.md-t td.sc-name{font-weight:700}.md-t td.md-c{border-radius:9px;min-width:64px;height:40px;padding:4px 5px;font-size:12.5px;font-weight:700;line-height:1.2;text-align:center;color:#fff;background:color-mix(in srgb,var(--ink) 5%,transparent)}.md-t td.md-c.on{background:#B83A8E}.md-t td.md-c.me{box-shadow:inset 0 0 0 2px #FAC775}.md-t td.md-c.mo{position:relative}.md-t td.md-c.mo::after{content:"";position:absolute;top:0;right:0;border:5px solid;border-color:#E0402F #E0402F transparent transparent;border-top-right-radius:9px}
#v-team .md-box{border-radius:var(--radius)}#v-team .md-box .sched-wrap{padding:0}</style>`);
})();
