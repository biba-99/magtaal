/* 🙏 Баасан гарагийн залбирал (schedule/friday) ба 🎬 Медиа баг (schedule/media)
   Баасан: «⤵ Хуваариас хуулах» дарахад Ням гарагийн магтаалын баг дараагийн Баасанд нь (+5 хоног) хуулагдана. Энд зассан зүйл үндсэн хуваарьт хүрэхгүй,
     хуваарьт дараа нь хийсэн засвар ч энд өөрөө орохгүй (дахин хуулна). ДаСэ сартай хүн хуулагдахгүй. Хадгалалт: {rows:[{id,name,role,mid}], cells:{мөр:{огноо:"x"|"L"}}}
   Медиа: магтаалын багийн хуваариас тусдаа. Мөргөл бүрд (анх 11:00, 13:00, цагийг нь засна) ээлжийн дүрмээр хүн зоогдоно:
     «Хатнаа · 11:00 · бүх сар», «Ёок · 13:00 · сондгой сар», «Мөнкээ · Баасан · бүх сар». Нүдээр нь тухайн өдөр өөрчилж болно.
     Хадгалалт: {slots:[{k,t:"11:00"},…], rot:[{n,s:түлхүүр|"fri",m:"all"|"odd"|"even"}], cells:{огноо:{түлхүүр:[нэр…]}}, fcells:{Баасан:[нэр…]}, resp:gmail}. Засах: эзэмшигч, «📅 Хуваарь засах» эсвэл «🎬 Медиа багийн хуваарь засах» (perm.msched) эрхтэй хүн.
   Хоёулаа нүүр, «Өдрөөр», сануулгад (plDuty) бусад үйлчлэлтэй адил орно. */
(()=>{
const E=i=>document.getElementById(i);
const FR_T="Баасан гарагийн залбирал", SLOTS_DEF=[["11","11:00"],["13","13:00"]];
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
  for(const f of L){ /* Баасан нь өөрөө онцгой өдөр бол тэр өдрийн багийг, үгүй бол өмнөх Ням гарагийнхыг. Өмнөх оны хуваариас хэзээ ч хуулахгүй */
    const Df=schedDocs.get(f.slice(0,4)), sp=!!(Df&&(Df.special||{})[f]), s=sp?f:plAdd(f,-5), D=sp?Df:schedDocs.get(s.slice(0,4)); if(!D||s.slice(0,4)!==f.slice(0,4)) continue; let any=0;
    for(const r of D.rows||[]){ const nm=(r.name||"").trim(); if(!nm||isMd(r)) continue; const v=plGet(D,s,r.id); if(!v||rested(D,nm,s)||rested(D,nm,f)) continue;
      let x=F.rows.find(y=>key(y)===key(r)); if(!x){ x={id:F.rows.some(y=>y.id===r.id)?newId():r.id,name:nm,role:r.role||""}; if(r.mid) x.mid=r.mid; F.rows.push(x) } else if(r.mid) x.mid=r.mid;
      (F.cells[x.id]=F.cells[x.id]||{})[f]=v; any=1 }
    if(any) n++ }
  Object.keys(F.cells).forEach(k=>{ if(!Object.keys(F.cells[k]).length) delete F.cells[k] });
  saveSched(F,"friday"); return n;
}

/* ---------- Медиа: тухайн өдрийн хүмүүс ---------- */
/* Ээлжийн дүрэм: {n:нэр, s:мөргөлийн түлхүүр эсвэл "fri", m:"all"|"odd"|"even"} */
const MON={all:["Бүх сар","Every month"],odd:["Сондгой сар","Odd months"],even:["Тэгш сар","Even months"]};
const mdRot=()=>{ const L=(mdDoc()||{}).rot; return Array.isArray(L)?L.filter(x=>x&&String(x.n||"").trim()&&x.s&&MON[x.m]):[] };
const monOk=(m,iso)=>{ const mo=+iso.slice(5,7); return m==="all"||(m==="odd"?mo%2===1:mo%2===0) };
const restOn=(n,iso)=>{ const D=schedDocs.get(iso.slice(0,4)); return !!D&&rested(D,n,iso) };
function mdDef(iso,k){ return [...new Set(mdRot().filter(x=>x.s===k&&monOk(x.m,iso)).map(x=>String(x.n).trim()).filter(n=>!restOn(n,iso)))] }
function mdOn(iso){ const o=(((mdDoc()||{}).cells)||{})[iso]||{}; return Object.fromEntries(mdSlots().map(([k])=>[k,Array.isArray(o[k])?o[k]:mdDef(iso,k)])) }
/* Баасан гарагийн залбирлын медиа */
function mdFri(iso){ const o=((mdDoc()||{}).fcells||{})[iso]; return Array.isArray(o)?o:mdDef(iso,"fri") }
function frisIn(from,to){ const out=[]; for(let d=new Date(from+"T00:00"); ; d.setDate(d.getDate()+1)){ const i=schedIso(d); if(i>to) break; if(d.getDay()===5) out.push(i) } return out }
const mdCan=()=>offNow()?false:mode==="db"?(isOwner||perm("sched")||perm("msched")):canWrite;
window.mdOn=mdOn; window.mdCan=mdCan; window.mdSlots=mdSlots; window.mdFri=mdFri; window.frExNames=()=>exNames();

/* ---------- Үйлчлэх өдрүүд: Баасан ба медиа нэмэгдэнэ, үндсэн хуваарийн медиа мөрийг медиагийн хүснэгт орлоно ---------- */
function extra(who,from,to){
  const out=[], inR=iso=>iso>=from&&(!to||iso<=to), F=frDoc();
  if(F) for(const r of (F.rows||[]).filter(r=>!isMd(r)&&who(r))) for(const [iso,v] of Object.entries((F.cells||{})[r.id]||{})) if(v&&inR(iso)) out.push({iso,sp:FR_T,fri:1,roles:[v==="L"?tr("Удирдагч"):tr(r.role||"")]});
  for(const f of frisIn(from,to||plAdd(from,400))) if(mdFri(f).some(n=>who(pseudo(n)))) out.push({iso:f,sp:FR_T,fri:1,roles:[oL("Медиа","Media")]});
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
/* Медиа, Баасан гарагт л үйлчилдэг хүн (магтаалын хуваарьт нэр нь байхгүй) ч «Та» гэж танигдана */
const exNames=()=>{ const M=mdDoc()||{}, N=new Set(); mdRot().forEach(x=>N.add(String(x.n).trim())); Object.values(M.cells||{}).forEach(o=>Object.values(o||{}).forEach(a=>Array.isArray(a)&&a.forEach(n=>N.add(String(n).trim())))); Object.values(M.fcells||{}).forEach(a=>Array.isArray(a)&&a.forEach(n=>N.add(String(n).trim()))); ((frDoc()||{}).rows||[]).forEach(r=>N.add((r.name||"").trim())); N.delete(""); return [...N] };
const $mine=plMine;
plMine=function(){
  const f=$mine(); if(f) return f; const X=new Set(exNames().map(low)); if(!X.size) return null;
  const em=mode==="db"?myEmail():"";
  if(em){ const mid=(myTeam&&myTeam.mid)||([...state.members].find(([,m])=>m.email===em)||[])[0]||"", n=names.get(em)||{}, L=new Set([n.name,...(n.old||[]),myTeam&&myTeam.name,isOwner?OWNER_NAME:myName,meName()].map(low).filter(Boolean));
    if([...L].some(x=>X.has(x))) return r=>mid&&r.mid?r.mid===mid:L.has(low(r.name)) }
  const p=low(plPick()); return p&&X.has(p)?r=>low(r.name)===p:null;
};
const $pick=plPickOpen;
plPickOpen=function(){ $pick(); const C=document.querySelector("#modalBox .chips"); if(!C) return; const have=new Set([...C.querySelectorAll("[data-pln]")].map(b=>low(b.dataset.pln))), cur=low(plPick());
  exNames().filter(n=>!have.has(low(n))).forEach(n=>C.insertAdjacentHTML("beforeend",`<button class="chip${low(n)===cur?" on":""}" data-pln="${esc(n)}">${esc(n)}</button>`)) };
/* Хуваарь засагдахад хүн бүрийн өдрийг мэдэгдэл илгээгчид өгнө: Баасан, медиагийн нэрс ч орно. Медиа засах эрхтэй хүнээс ч илгээнэ */
let tellT=0;
plTell=function(){ clearTimeout(tellT); tellT=setTimeout(()=>{
  if(mode!=="db"||!me||!(canEditSched()||mdCan())) return; const N=new Set();
  for(const [k,D] of schedDocs) if(/^\d{4}$/.test(k)||k==="friday") (D.rows||[]).forEach(r=>N.add(low(r.name)));
  const MD=mdDoc()||{}; Object.values(MD.cells||{}).forEach(o=>Object.values(o||{}).forEach(a=>Array.isArray(a)&&a.forEach(n=>N.add(low(n))))); Object.values(MD.fcells||{}).forEach(a=>Array.isArray(a)&&a.forEach(n=>N.add(low(n)))); mdRot().forEach(x=>N.add(low(x.n)));
  const map={}; N.forEach(n=>{ if(n) map[n]=plDuty(r=>low(r.name)===n,plNow(),plAdd(plNow(),120)).map(x=>x.iso) });
  pnCall({act:"duty",map}).catch(e=>console.warn("duty",e&&e.message)) },6000) };

/* Нүүрний «Хамт үйлчлэх хүмүүс»: Баасан гарагт Баасны баг, Ням гарагт медиа нь 10:00, 13:00-оор */
if(window.ckApi){ const od=ckApi.onDay; ckApi.onDay=function(iso){
  const F=frDoc()||{rows:[],cells:{}}, Mf=new Date(iso+"T00:00").getDay()===5?mdFri(iso):[]; if(new Date(iso+"T00:00").getDay()===5&&((F.rows||[]).some(r=>!isMd(r)&&frVal(F,r.id,iso))||Mf.length)){ const M=new Map();
    for(const r of F.rows||[]){ const v=frVal(F,r.id,iso), n=(r.name||"").trim(); if(!v||!n||isMd(r)) continue; const add=(k,role)=>{ const o=M.get(k)||{role,who:[],rows:[]}; if(!o.who.includes(n)) o.who.push(n); o.rows.push(r); M.set(k,o) };
      if(v==="L") add("lead",r.role||""); const k=plInst(r.role); if(k&&k!=="lead") add(k,r.role||"") }
    if(Mf.length) M.set("mdfri",{role:oL("Медиа","Media"),who:Mf.slice(),rows:Mf.map(pseudo)});
    return M }
  const M=od(iso);
  for(const [k,o] of [...M]){ const rows=o.rows.filter(r=>!isMd(r)); if(rows.length===o.rows.length) continue; if(!rows.length) M.delete(k); else M.set(k,{...o,rows,who:[...new Set(rows.map(r=>(r.name||"").trim()))]}) }
  const Md=mdOn(iso); mdSlots().forEach(([k,t])=>{ if(Md[k].length) M.set("md"+k,{role:mdRole(t),who:Md[k].slice(),rows:Md[k].map(pseudo)}) });
  return M } }

/* ---------- 🙏 Баасан гарагийн залбирал: Энкаунтын яг дээр ---------- */
const cls=(r,v)=>v==="L"?" L":v?(schedIsVocal(r.role)?" v":/sound\s*mix/i.test(r.role||"")?" p s":isMd(r)?" p md":" p"):"";
function frHtml(){
  if(!canSee("sched")) return ""; const F=frDoc(), can=canEditSched(), mc=mdCan(); if(!F&&!can&&!mc&&!mdRot().some(x=>x.s==="fri")&&!Object.keys((mdDoc()||{}).fcells||{}).length) return "";
  const ym=frMonth, L=fridays(ym), ed=can&&frEd, t=plNow(), who=plMine(), X=F||{rows:[],cells:{}};
  const rows=(X.rows||[]).filter(r=>!isMd(r)&&(ed||L.some(f=>frVal(X,r.id,f)))), mine=who?L.filter(f=>(X.rows||[]).some(r=>!isMd(r)&&who(r)&&frVal(X,r.id,f))||mdFri(f).some(n=>who(pseudo(n)))):[];
  const nav=`<div class="fr-nav"><button class="icon" data-frm="-1" aria-label="${oL("Өмнөх сар","Previous month")}">‹</button><b>${schedMonthLbl(ym)}</b><button class="icon" data-frm="1" aria-label="${oL("Дараах сар","Next month")}">›</button><span style="flex:1"></span>${can?`<button class="btn small${ed?" primary":""}" data-fred="1">${ed?"✓ "+tr("Дуусгах"):"✎ "+tr("Засах")}</button>`:""}</div>`;
  const me=mine.length?`<div class="fr-my">${oL("Та","You")}: <b>${mine.map(plMD).join(", ")}</b></div>`:"";
  const th=`<tr><th class="sc-n">#</th><th>${tr("Нэрс")}</th><th>${tr("Үйлчлэл")}</th>${L.map(f=>`<th class="sc-wk${f<t?" fr-past":""}"><small>${plMD(f)}</small></th>`).join("")}</tr>`;
  const body=rows.map((r,i)=>{ const same=i>0&&low(rows[i-1].name)===low(r.name); return `<tr><td class="sc-n">${i+1}</td><td class="sc-name${who&&who(r)?" fr-me":""}">${same?"":esc(r.name||"")}</td><td class="sc-role">${esc(tr(r.role||""))}</td>${L.map(f=>{ const v=frVal(X,r.id,f); return `<td class="sc-c${cls(r,v)}"${ed?` data-frc="${esc(r.id)}|${f}"`:""}>${v==="L"?"L":""}</td>` }).join("")}</tr>` }).join("");
  const table=rows.length?`<div class="sched-wrap"><table class="sched-t fr-t"><thead>${th}</thead><tbody>${body}</tbody></table></div>`:`<div class="help" style="margin:10px 2px">${F?oL("Энэ сард Баасан гарагийн тэмдэглэгээ алга.","No Friday marks this month."):oL("Одоогоор хуулаагүй байна. «⤵ Хуваариас хуулах» дарж Ням гарагийн багийг хуулна.","Nothing copied yet. Tap «⤵ Copy from the schedule» to copy the Sunday team.")}</div>`;
  const tools=can?`<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn small" data-frcopy="1">⤵ ${oL("Хуваариас хуулах","Copy from the schedule")}</button>${ed&&rows.length?`<button class="btn ghost small" data-frclear="1">🧹 ${oL("Энэ сарынхыг арилгах","Clear this month")}</button>`:""}</div>${ed?`<div class="sched-leg"><span class="sched-hint">${oL("Нүдэн дээр дарж: хоосон → ■ → L. Энд засах нь үндсэн хуваарьт нөлөөлөхгүй.","Tap a cell: empty → ■ → L. Changes here do not touch the main schedule.")}</span></div>`:""}`:"";
  return `<details class="tm-wrap" id="fr-wrap" data-noi18n${frOpen?" open":""}><summary><span>🙏 ${oL(FR_T,"Friday prayer")}</span><span class="tm-hint" style="white-space:nowrap;flex:none">${frOpen?oL("Нуух","Hide"):oL("Харах","Show")}</span></summary><div class="sched fr-box${ed?" editing":""}">${nav}${me}${table}${tools}${mdFriHtml(L)}</div></details>`;
}
/* Баасны медиа: магтаалын хүснэгтийн яг доор наалдсан тусдаа хүснэгт */
function mdFriHtml(L){
  const M=mdDoc()||{}, can=mdCan(), ed=can&&mdEd, t=plNow(), who=plMine(); if(!can&&!L.some(f=>mdFri(f).length)) return "";
  const head=`<div class="md-h"><b>🎬 ${oL("Медиа баг","Media team")}</b>${can?`<button class="btn small" data-mdrot="1">🔁 ${oL("Ээлж","Rotation")}</button><button class="btn small${ed?" primary":""}" data-mded="1">${ed?"✓ "+tr("Дуусгах"):"✎ "+tr("Засах")}</button>`:""}</div>`;
  const th=`<tr><th class="sc-n">#</th><th>${oL("Мөргөл","Service")}</th>${L.map(f=>`<th class="sc-wk${f<t?" fr-past":""}"><small>${plMD(f)}</small></th>`).join("")}</tr>`;
  const row=`<tr><td class="sc-n">1</td><td class="sc-name">${oL("Баасан","Friday")}</td>${L.map(f=>{ const N=mdFri(f), o=(M.fcells||{})[f], mine=who&&N.some(n=>who(pseudo(n))); return `<td class="md-c${N.length?" on":""}${mine?" me":""}${Array.isArray(o)?" mo":""}"${ed?` data-mdc="${f}|fri"`:""}>${N.map(esc).join("<br>")}</td>` }).join("")}</tr>`;
  return `<div class="md-box md-fri" data-noi18n>${head}<div class="sched-wrap"><table class="sched-t md-t"><thead>${th}</thead><tbody>${row}</tbody></table></div>${ed?`<div class="sched-leg"><span class="sched-hint">${oL("Нүдэн дээр дарж тухайн Баасан гарагийн хүнийг өөрчилнө. Бусад нь «🔁 Ээлж»-ээр зоогдоно.","Tap a cell to change who serves that Friday. The rest follow «🔁 Rotation».")}</span></div>`:""}</div>`;
}
function frCopyOpen(){
  const y=frMonth.slice(0,4), m=+frMonth.slice(5), rest=[]; for(let i=m;i<=12;i++) rest.push(y+"-"+String(i).padStart(2,"0"));
  openModal(`<div data-noi18n><h2>⤵ ${oL("Хуваариас хуулах","Copy from the schedule")}</h2><div class="help" style="margin:0 0 12px">${oL("Ням гарагийн баг дараагийн Баасанд нь орно. Жишээ нь 1/3-ны баг 1/8-нд. Баасан гараг онцгой өдөр таарвал тэр онцгой өдрийн баг орно. Медиа баг хуулагдахгүй, «🔁 Ээлж»-ээрээ зоогдоно. ДаСэ сартай хүн хуулагдахгүй. Тэр Баасан гарагуудад өмнө нь тэмдэглэсэн нь шинээр солигдоно.","Each Sunday team goes to the Friday after it, e.g. the 1/3 team to 1/8. A Friday that is a special day gets that day's team. The media team is not copied; it follows «🔁 Rotation». People on their rest month are not copied. Earlier marks on those Fridays are replaced.")}</div>
    <div style="display:grid;gap:8px"><button class="btn" data-frgo="1">${oL(m+"-р сар",["January","February","March","April","May","June","July","August","September","October","November","December"][m-1])}</button>${m<12?`<button class="btn" data-frgo="2">${oL(`${m}–12-р сар (жилийн эцэс хүртэл)`,"Until the end of the year")}</button>`:""}<button class="btn ghost" data-mclose>${tr("Болих")}</button></div></div>`);
  E("modalBox").onclick=e=>{ const b=e.target.closest("[data-frgo]"); if(!b) return; closeModal(); const n=frCopy(b.dataset.frgo==="1"?[frMonth]:rest); toast(n?oL(`${n} Баасан гарагт хууллаа`,`Copied to ${n} Fridays`):oL("Хуулах тэмдэглэгээ олдсонгүй","Nothing to copy")) };
}

/* ---------- 🎬 Медиа баг: хуваарийн яг доор ---------- */
function mdHtml(){
  if(!canSee("sched")) return ""; const ym=schedMonth, D=schedDocs.get(ym.slice(0,4)); if(!D||!(D.rows||[]).length) return "";
  const M=mdDoc()||{}, can=mdCan(), ed=can&&mdEd; if(!mdRot().length&&!Object.keys(M.cells||{}).length&&!can) return "";
  const cols=schedCols(ym,D).filter(c=>c.iso.slice(0,7)===ym), t=plNow(), who=plMine(), SP=D.special||{}, resp=M.resp?((typeof edName==="function"&&edName(M.resp))||M.respName||M.resp):"";
  const head=`<div class="md-h"><b>🎬 ${oL("Медиа баг","Media team")}</b>${mode==="db"&&(isOwner||perm("admin"))?`<button class="btn small" data-mdresp="1">👤 ${oL("Хариуцах хүн","Person in charge")}</button>`:""}${can?`<button class="btn small" data-mdrot="1">🔁 ${oL("Ээлж","Rotation")}</button>`:""}${can?`<button class="btn small${ed?" primary":""}" data-mded="1">${ed?"✓ "+tr("Дуусгах"):"✎ "+tr("Засах")}</button>`:""}</div>${resp?`<div class="md-r">${oL("Хариуцах","In charge")}: <b>${esc(resp)}</b></div>`:""}`;
  const th=`<tr><th class="sc-n">#</th><th>${oL("Мөргөл","Service")}</th>${cols.map(c=>`<th class="sc-wk${c.sp?" sc-sph"+(spType(SP[c.sp])==="special"?" sx":""):""}${c.iso<t?" fr-past":""}"${c.sp?` title="${esc(SP[c.sp].name||"")}"`:""}><small>${plMD(c.iso)}</small></th>`).join("")}</tr>`;
  const body=mdSlots().map(([k,tt],i)=>`<tr><td class="sc-n">${i+1}</td><td class="sc-name"${ed?` data-mdslot="${esc(k)}" title="${oL("Цагийг өөрчлөх","Change the time")}"`:""}>${esc(tt)}${ed?" ✎":""}</td>${cols.map(c=>{ const L=mdOn(c.iso)[k], o=(((M.cells||{})[c.iso])||{})[k], mine=who&&L.some(n=>who(pseudo(n))); return `<td class="md-c${L.length?" on":""}${mine?" me":""}${Array.isArray(o)?" mo":""}"${ed?` data-mdc="${c.iso}|${k}"`:""}>${L.map(esc).join("<br>")}</td>` }).join("")}</tr>`).join("");
  const leg=ed?`<div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn small" data-mdslotadd="1">＋ ${oL("Мөргөл нэмэх","Add a service")}</button></div><div class="sched-leg"><span class="sched-hint">${oL("Цаг дээр дарж цагийг нь өөрчилнө. Нүдэн дээр дарж тухайн мөргөлийн хүнийг сонгоно. Бусад нүд «🔁 Ээлж»-ийн дүрмээр зоогдоно. Магтаалын багийн хуваарьт хамааралгүй.","Tap a time to change it. Tap a cell to choose who serves at that service. Other cells follow «🔁 Rotation». This is separate from the worship team schedule.")}</span></div>`:"";
  return `<div class="md-box" id="md-box" data-noi18n>${head}<div class="sched-wrap"><table class="sched-t md-t"><thead>${th}</thead><tbody>${body}</tbody></table></div>${leg}</div>`;
}
function mdPick(iso,k){
  const fri=k==="fri", cur=fri?mdFri(iso):mdOn(iso)[k], sel=new Set(cur), slot=fri?oL("Баасан гарагийн залбирал","Friday prayer"):(mdSlots().find(x=>x[0]===k)||[])[1]||"";
  const grp=[...state.editors].filter(([,d])=>d&&d.perm&&d.perm.media).map(([em,d])=>(typeof edName==="function"&&edName(em))||d.name||"").filter(Boolean);
  const cand=[...new Set([...cur,...mdDef(iso,k),...mdRot().map(x=>String(x.n).trim()),...grp].filter(Boolean))];
  openModal(`<div data-noi18n><h2>🎬 ${plMD(iso)}, ${slot}</h2><div class="help" style="margin:0 0 10px">${oL("Энэ мөргөлд медиад үйлчлэх хүмүүсийг сонгоно.","Choose who serves media at this service.")}</div><div class="chips">${cand.map(n=>`<button class="chip${sel.has(n)?" on":""}" data-mdn="${esc(n)}">${esc(n)}</button>`).join("")||`<span class="help">${oL("Одоогоор нэр алга. Доор нэрийг нь бичнэ үү.","No names yet. Type a name below.")}</span>`}</div>
    <input class="in" id="md-new" maxlength="40" placeholder="${oL("Өөр нэр бичих","Type another name")}" style="width:100%;margin-top:10px">
    <div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap"><button class="btn small" data-mdreset="1">↺ ${oL("Ээлжийнхээр","As in the rotation")}</button><span style="flex:1"></span><button class="btn small" data-mclose>${tr("Болих")}</button><button class="btn primary small" id="md-ok">${tr("Хадгалах")}</button></div></div>`);
  E("modalBox").onclick=e=>{ const b=e.target.closest("button"); if(!b) return;
    if(b.dataset.mdn!=null){ const n=b.dataset.mdn; sel.has(n)?sel.delete(n):sel.add(n); b.classList.toggle("on",sel.has(n)); return }
    const M=mdCur(); M.cells=M.cells||{}; M.fcells=M.fcells||{};
    if(b.dataset.mdreset){ if(fri) delete M.fcells[iso]; else { const o=M.cells[iso]; if(o){ delete o[k]; if(!Object.keys(o).length) delete M.cells[iso] } } closeModal(); saveSched(M,"media"); return }
    if(b.id==="md-ok"){ const x=E("md-new").value.trim(); const L=[...cand.filter(n=>sel.has(n)),...(x&&!cand.includes(x)?[x]:[])]; if(fri) M.fcells[iso]=L; else (M.cells[iso]=M.cells[iso]||{})[k]=L; closeModal(); saveSched(M,"media") } };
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

/* 🔁 Ээлжийн дүрэм: хэн, аль мөргөлд, аль сард */
function mdRotOpen(){
  const SL=[...mdSlots(),["fri",oL("Баасан","Friday")]], sn=k=>(SL.find(x=>x[0]===k)||[])[1]||"?";
  const grp=[...state.editors].filter(([,d])=>d&&d.perm&&d.perm.media).map(([em,d])=>(typeof edName==="function"&&edName(em))||d.name||"").filter(Boolean);
  const names=[...new Set([...mdRot().map(x=>String(x.n).trim()),...grp])];
  let L=mdRot().map(x=>({n:String(x.n).trim(),s:x.s,m:x.m}));
  const list=()=>L.length?L.map((x,i)=>`<div class="md-rot"><b>${esc(x.n)}</b><span>${esc(sn(x.s))} · ${oL(...MON[x.m])}</span><button class="btn ghost small" data-rdel="${i}" aria-label="${tr("Устгах")}">✕</button></div>`).join(""):`<div class="help">${oL("Одоогоор ээлж алга.","No rotation yet.")}</div>`;
  openModal(`<div data-noi18n><h2>🔁 ${oL("Медиа багийн ээлж","Media team rotation")}</h2><div class="help" style="margin:0 0 10px">${oL("Дүрэм бүр тухайн мөргөлийн бүх өдөрт хүнийг зооно. Жишээ нь «Ёок · 13:00 · Сондгой сар». Тухайн өдрийг хүснэгтийн нүдээр нь өөрчилж болно.","Each rule places a person on every day of that service, e.g. «Yok · 13:00 · Odd months». You can still change a single day in the table.")}</div>
    <div id="md-rl">${list()}</div>
    <div class="md-radd"><input class="in" id="md-rn" maxlength="40" list="md-rnl" placeholder="${oL("Нэр","Name")}"><datalist id="md-rnl">${names.map(n=>`<option value="${esc(n)}">`).join("")}</datalist>
      <select class="in" id="md-rs">${SL.map(([k,t])=>`<option value="${esc(k)}">${esc(t)}</option>`).join("")}</select>
      <select class="in" id="md-rm">${Object.entries(MON).map(([k,v])=>`<option value="${k}">${oL(...v)}</option>`).join("")}</select>
      <button class="btn small" id="md-radd">＋ ${oL("Нэмэх","Add")}</button></div>
    <div class="row" style="gap:8px;margin-top:14px"><span style="flex:1"></span><button class="btn small" data-mclose>${tr("Болих")}</button><button class="btn primary small" id="md-rok">${tr("Хадгалах")}</button></div></div>`);
  E("modalBox").onclick=e=>{ const b=e.target.closest("button"); if(!b) return;
    if(b.dataset.rdel!=null){ L.splice(+b.dataset.rdel,1); E("md-rl").innerHTML=list(); return }
    if(b.id==="md-radd"){ const n=E("md-rn").value.trim(), x={n,s:E("md-rs").value,m:E("md-rm").value}; if(!n){ toast(oL("Нэрээ бичнэ үү","Enter a name")); return } if(!L.some(y=>low(y.n)===low(n)&&y.s===x.s&&y.m===x.m)) L.push(x); E("md-rn").value=""; E("md-rl").innerHTML=list(); return }
    if(b.id==="md-rok"){ const n=E("md-rn").value.trim(); if(n&&!L.some(y=>low(y.n)===low(n)&&y.s===E("md-rs").value&&y.m===E("md-rm").value)) L.push({n,s:E("md-rs").value,m:E("md-rm").value}); const M=mdCur(); M.rot=L; closeModal(); saveSched(M,"media") } };
}

/* Мөргөлийн цаг өөрчлөх, нэмэх, хасах */
function mdSlotOpen(k){
  const L=mdSlots(), cur=k?L.find(x=>x[0]===k):null; if(k&&!cur) return;
  openModal(`<div data-noi18n><h2>🕙 ${k?oL("Мөргөлийн цаг","Service time"):oL("Мөргөл нэмэх","Add a service")}</h2><div class="help" style="margin:0 0 10px">${oL("Медиагийн хүснэгтийн бүх Ням гарагт энэ цаг харагдана. Цагийг солиход сонгосон хүмүүс хэвээр үлдэнэ.","This time shows for every Sunday in the media table. Changing it keeps the people chosen.")}</div>
    <input class="in" id="md-tm" type="time" value="${esc(cur?tm(cur[1]):"")}" style="width:100%;font-size:18px">
    <div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap">${k&&L.length>1?`<button class="btn danger small" data-mdsdel="1">✕ ${oL("Энэ мөргөлийг хасах","Remove this service")}</button>`:""}<span style="flex:1"></span><button class="btn small" data-mclose>${tr("Болих")}</button><button class="btn primary small" id="md-tok">${tr("Хадгалах")}</button></div></div>`);
  E("modalBox").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; const M=mdCur();
    if(b.dataset.mdsdel){ confirmBox(oL(`${cur[1]}-ийн мөргөлийг хасах уу?`,`Remove the ${cur[1]} service?`),oL("Энэ цагт сонгосон хүмүүс, ээлжийн дүрэм арилна.","The people and rotation rules for this time are cleared."),()=>{ const M2=mdCur(); M2.slots=slotsOut(mdSlots().filter(x=>x[0]!==k)); if(Array.isArray(M2.rot)) M2.rot=M2.rot.filter(x=>x.s!==k); Object.keys(M2.cells||{}).forEach(d=>{ const o=M2.cells[d]; delete o[k]; if(!Object.keys(o).length) delete M2.cells[d] }); saveSched(M2,"media") }); return }
    if(b.id!=="md-tok") return; const v=tm(E("md-tm").value); if(!v){ toast(oL("Цагаа оруулна уу","Enter a time")); return }
    if(L.some(x=>x[0]!==k&&tm(x[1])===v)){ toast(oL("Энэ цаг аль хэдийн байна","That time is already there")); return }
    M.slots=slotsOut(k?L.map(x=>x[0]===k?[k,v]:x):[...L,["s"+Date.now().toString(36),v]]); closeModal(); saveSched(M,"media") };
}

/* ---------- Товчлуурууд ---------- */
document.addEventListener("click",e=>{
  const t=e.target.closest("[data-frm],[data-fred],[data-frc],[data-frcopy],[data-frclear],[data-mded],[data-mdc],[data-mdresp],[data-mdslot],[data-mdslotadd],[data-mdrot]"); if(!t) return; const d=t.dataset;
  if(d.frm){ frMonth=schedShift(frMonth,+d.frm); renderTeam(); return }
  if(d.fred){ frEd=!frEd; renderTeam(); return }
  if(d.frcopy){ if(!canEditSched()) return; frCopyOpen(); return }
  if(d.frclear){ confirmBox(oL("Энэ сарын Баасан гарагийн тэмдэглэгээг арилгах уу?","Clear this month's Friday marks?"),oL("Нэрсийн жагсаалт үлдэнэ.","The names stay."),()=>{ const F=frCur(), L=fridays(frMonth); Object.values(F.cells||{}).forEach(o=>L.forEach(f=>delete o[f])); saveSched(F,"friday") }); return }
  if(d.frc){ if(!canEditSched()) return; const i=d.frc.lastIndexOf("|"), rid=d.frc.slice(0,i), f=d.frc.slice(i+1), F=frCur(); F.cells=F.cells||{}; const o=F.cells[rid]=F.cells[rid]||{}, v=o[f]||"", nv=v===""?"x":v==="x"?"L":""; if(nv) o[f]=nv; else delete o[f]; if(!Object.keys(o).length) delete F.cells[rid]; saveSched(F,"friday"); return }
  if(d.mded){ mdEd=!mdEd; renderTeam(); return }
  if(d.mdc){ if(!mdCan()) return; const [iso,k]=d.mdc.split("|"); mdPick(iso,k); return }
  if(d.mdresp){ mdRespOpen(); return }
  if(d.mdrot){ if(!mdCan()) return; mdRotOpen(); return }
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
.md-rot{display:flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;margin-bottom:6px}.md-rot b{flex:1}.md-rot span{font-size:13.5px;color:var(--muted)}
.md-radd{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.md-radd #md-rn{grid-column:1/-1}.md-radd button{grid-column:1/-1}
#v-team .md-box{border-radius:var(--radius)}#v-team .md-box .sched-wrap{padding:0}</style>`);
})();
