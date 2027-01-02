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
  for(const f of L){ /* Баасан нь өөрөө онцгой өдөр бол тэр өдрийн багийг, үгүй бол өмнөх Ням гарагийнхыг. Өмнөх оны хуваариас хэзээ ч хуулахгүй */
    const Df=schedDocs.get(f.slice(0,4)), sp=!!(Df&&(Df.special||{})[f]), s=sp?f:plAdd(f,-5), D=sp?Df:schedDocs.get(s.slice(0,4)); if(!D||s.slice(0,4)!==f.slice(0,4)) continue; let any=0; Object.values(F.cells).forEach(o=>delete o[f]); /* хуучин тэмдэглэгээг шинээр солино; хуулах эх байхгүй өдөрт хүрэхгүй */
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
/* Ням биш онцгой өдөрт ээлж өөрөө орохгүй, нүдээр нь сонгоно */
function mdDef(iso,k){ if(k!=="fri"&&!HOST&&new Date(iso+"T00:00").getDay()!==0) return []; return [...new Set(mdRot().filter(x=>x.s===k&&monOk(x.m,iso)).map(x=>String(x.n).trim()).filter(n=>!restOn(n,iso)))] }
function mdOn(iso){ const o=(((mdDoc()||{}).cells)||{})[iso]||{}; return Object.fromEntries(mdSlots().map(([k])=>[k,Array.isArray(o[k])?o[k]:mdDef(iso,k)])) }
/* Баасан гарагийн залбирлын медиа */
function mdFri(iso){ const o=((mdDoc()||{}).fcells||{})[iso]; return Array.isArray(o)?o:mdDef(iso,"fri") }
function frisIn(from,to){ const out=[]; for(let d=new Date(from+"T00:00"); ; d.setDate(d.getDate()+1)){ const i=schedIso(d); if(i>to) break; if(d.getDay()===5) out.push(i) } return out }
const mdCan=()=>offNow()?false:mode==="db"?(isOwner||perm("sched")||perm("msched")):canWrite;
window.mdOn=mdOn; window.mdCan=mdCan; window.mdSlots=mdSlots; window.mdFri=mdFri; window.frExNames=()=>exNames(); window.frRow=f=>exNames().map(pseudo).find(f);
/* Ээлжийн хүсэлтэд сонгогдох Баасан гарагууд: хүн томилогдсон нь */ window.frReqDays=ym=>fridays(ym).filter(f=>mdFri(f).length||Object.values((frDoc()||{}).cells||{}).some(o=>o&&o[f]));
/* Медиагийн хүснэгтэд мэдээлэл орсон бол үндсэн хуваарийн хуучин медиа мөрийг (засах үеэс бусад үед) харуулахгүй */ window.mdHide=r=>isMd(r)&&(mdRot().length>0||Object.keys((mdDoc()||{}).cells||{}).length>0);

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
  const rows=(X.rows||[]).filter(r=>!isMd(r)&&(ed||L.some(f=>frVal(X,r.id,f))));
  const nav=`<div class="fr-nav"><button class="icon" data-frm="-1" aria-label="${oL("Өмнөх сар","Previous month")}">‹</button><b>${schedMonthLbl(ym)}</b><button class="icon" data-frm="1" aria-label="${oL("Дараах сар","Next month")}">›</button><span style="flex:1"></span>${can?`<button class="btn small${ed?" primary":""}" data-fred="1">${ed?"✓ "+tr("Дуусгах"):"✎ "+tr("Засах")}</button>`:""}</div>`;
  const th=`<tr><th class="sc-n">#</th><th>${tr("Нэрс")}</th><th>${tr("Үйлчлэл")}</th>${L.map(f=>`<th class="sc-wk${f<t?" fr-past":""}"><small>${plMD(f)}</small></th>`).join("")}</tr>`;
  const body=rows.map((r,i)=>{ const same=i>0&&low(rows[i-1].name)===low(r.name); return `<tr><td class="sc-n">${i+1}</td><td class="sc-name${who&&who(r)?" fr-me":""}">${same?"":esc(r.name||"")}</td><td class="sc-role">${esc(tr(r.role||""))}</td>${L.map(f=>{ const v=frVal(X,r.id,f); return `<td class="sc-c${cls(r,v)}"${ed?` data-frc="${esc(r.id)}|${f}"`:""}>${v==="L"?"L":""}</td>` }).join("")}</tr>` }).join("");
  const table=!ed&&!(mc&&mdEd)?frDays(L,X,who,t):rows.length?`<div class="sched-wrap"><table class="sched-t fr-t"><thead>${th}</thead><tbody>${body}</tbody></table></div>`:`<div class="help" style="margin:10px 2px">${F?oL("Энэ сард Баасан гарагийн тэмдэглэгээ алга.","No Friday marks this month."):oL("Одоогоор хуулаагүй байна. «⤵ Хуваариас хуулах» дарж Ням гарагийн багийг хуулна.","Nothing copied yet. Tap «⤵ Copy from the schedule» to copy the Sunday team.")}</div>`;
  const tools=!ed&&!(mc&&mdEd)?(mc&&!can?`<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn small" data-mded="1">🎬 ${oL("Медиа засах","Edit media")}</button></div>`:can?`<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn small" data-frcopy="1">⤵ ${oL("Хуваариас хуулах","Copy from the schedule")}</button>${mc?`<button class="btn small" data-mded="1">🎬 ${oL("Медиа засах","Edit media")}</button>`:""}</div>`:""):can?`<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn small" data-frcopy="1">⤵ ${oL("Хуваариас хуулах","Copy from the schedule")}</button>${ed&&rows.length?`<button class="btn ghost small" data-frclear="1">🧹 ${oL("Энэ сарынхыг арилгах","Clear this month")}</button>`:""}</div>${ed?`<div class="sched-leg"><span class="sched-hint">${oL("Нүдэн дээр дарж: хоосон → ■ → L. Энд засах нь үндсэн хуваарьт нөлөөлөхгүй.","Tap a cell: empty → ■ → L. Changes here do not touch the main schedule.")}</span></div>`:""}`:"";
  return `<details class="tm-wrap" id="fr-wrap" data-noi18n${frOpen?" open":""}><summary><span>🙏 ${oL(FR_T,"Friday prayer")}</span><span class="tm-hint" style="white-space:nowrap;flex:none">${frOpen?oL("Нуух","Hide"):oL("Харах","Show")}</span></summary><div class="sched fr-box${ed?" editing":""}">${nav}${table}${tools}${ed||(mc&&mdEd)?mdFriHtml(L):""}</div></details>`;
}
/* Баасан гарагийн залбирал: дээр нь өдрүүд, доор нь сонгосон ганц оройн самбар (хуваарийн картаас өөр загвартай). Засахдаа «✎ Засах» дарж хүснэгтээр сольдог */
const grpOf=r=>schedIsVocal(r.role)?"v":/sound\s*mix/i.test(r.role||"")?"s":"p"; let frSel="";
const GRP=[["v","Вокал","Vocals"],["p","Хөгжим","Music"],["s","Дуу","Sound"],["md","Медиа","Media"]];
const frNote=iso=>(((frDoc()||{}).notes)||{})[iso]||{};
/* Тухайн Баасны хүмүүс: хүн бүр нэг удаа, удирдагч эхэнд */
function frCrew(X,f,who){
  const P=new Map(), put=(r,n,k,v,role)=>{ const p=P.get(low(n))||{n,r:[],l:0,k,me:0}; if(v==="L") p.l=1; if(role&&!p.r.includes(role)) p.r.push(role); if(who&&who(r)) p.me=1; P.set(low(n),p) };
  for(const r of X.rows||[]){ const v=frVal(X,r.id,f), n=(r.name||"").trim(); if(v&&n&&!isMd(r)) put(r,n,grpOf(r),v,tr(r.role||"")) }
  mdFri(f).forEach(n=>put(pseudo(n),n,"md","",oL("Медиа","Media")));
  return [...P.values()].sort((a,b)=>b.l-a.l);
}
const flame=`<svg viewBox="0 0 12 16" aria-hidden="true"><path d="M6 0C7 4 11 6 11 10.500A5 5 0 0 1 1 10.500C1 8 3 7 3.500 4.500C5 5.500 6 3 6 0Z"/></svg>`;
const sky=`<svg class="frn-bg" viewBox="0 0 360 200" preserveAspectRatio="xMaxYMin slice" aria-hidden="true"><path class="m" d="M322 22a22 22 0 1 0 14 38a26 26 0 0 1-14-38Z"/><g class="s"><circle cx="284" cy="24" r="1.600"/><circle cx="286" cy="62" r="1.100"/><circle cx="346" cy="92" r="1.400"/><circle cx="302" cy="104" r="1"/></g></svg>`;
function frDays(L,X,who,t){
  if(!L.length) return "";
  const A=new Map(L.map(f=>[f,frCrew(X,f,who)])), f=L.includes(frSel)?frSel:L.find(x=>x>=t)||L[L.length-1], P=A.get(f), N=frNote(f), me=P.find(x=>x.me), lead=P.filter(x=>x.l), past=f<t, can=canEditSched(), when=past?"":plWhen(f);
  const row=`<div class="frn-r" role="tablist">${L.map(x=>{ const m=A.get(x).some(p=>p.me); return `<button role="tab" aria-selected="${x===f}" data-frd="${x}" class="${x===f?"on":""}${x<t?" past":""}${m?" me":""}" aria-label="${plMD(x)}, ${plDay(x)}${m?", "+oL("та үйлчилнэ","you serve"):""}"><b>${+x.slice(8)}</b><span>${m?flame:""}</span></button>` }).join("")}</div>`;
  const line=(k,m,e)=>{ const G=P.filter(x=>x.k===k); return G.length?`<div class="frn-g"><dt>${oL(m,e)}</dt><dd>${G.map(x=>`<span class="${x.me?"me":""}">${esc(x.n)}${k==="p"?` <small>${esc(x.r.join(", "))}</small>`:""}</span>`).join("")}</dd></div>`:"" };
  return row+`<div class="frn${past?" past":""}" role="tabpanel">${sky}<div class="frn-h"><small>${plMD(f)}${when?" · "+when:""}</small>${N.t?`<h3>${esc(N.t)}</h3>`:`<h3>${oL("Оройн залбирал","Evening prayer")}</h3>`}${N.r?`<p>📖 ${esc(N.r)}</p>`:""}${me?`<div class="frn-me">${flame}<span>${me.l?oL("Та удирдана","You lead"):oL("Таны үүрэг: ","Your role: ")+esc(me.r.join(", "))}</span></div>`:""}</div>
    ${P.length?`<dl>${lead.length?`<div class="frn-g frn-l"><dt>${oL("Удирдагч","Leader")}</dt><dd>${lead.map(x=>`<span class="${x.me?"me":""}">${esc(x.n)}</span>`).join("")}</dd></div>`:""}${GRP.map(g=>line(...g)).join("")}</dl>`:`<div class="frn-e">${oL("Энэ Баасанд хүн тэмдэглээгүй байна.","Nobody is marked for this Friday.")}</div>`}
    ${can||(me&&!past)?`<div class="frn-f">${can?`<button data-frnote="${f}">✎ ${oL("Сэдэв, уншлага","Topic and reading")}</button>`:""}${me&&!past?`<button data-tvno="${f}">✕ ${oL("Ирж чадахгүй","I can't make it")}</button>`:""}</div>`:""}</div>`;
}
/* Хүсэлтийн цонхонд тухайн Баасан гараг гарахын тулд сарыг нь тааруулна */
document.addEventListener("click",e=>{ const b=e.target.closest("#fr-wrap [data-tvno]"); if(b) schedMonth=b.dataset.tvno.slice(0,7) },true);
document.addEventListener("click",e=>{ const b=e.target.closest("[data-frd]"); if(!b) return; frSel=b.dataset.frd; const w=E("fr-wrap"), h=frHtml(); if(w&&h){ w.outerHTML=h; const n=document.querySelector(`[data-frd="${frSel}"]`); if(n) n.focus({preventScroll:true}) } });
function frNoteOpen(iso){
  const N=frNote(iso);
  openModal(`<div data-noi18n><h2>📖 ${plMD(iso)}, ${oL(FR_T,"Friday prayer")}</h2><div class="help" style="margin:0 0 10px">${oL("Энэ Баасны залбирлын сэдэв, уншлагыг бичнэ. Баг бүхэлдээ харна.","Write this Friday's prayer topic and reading. The whole team sees it.")}</div>
    <label class="help" for="fr-nt" style="display:block;margin:0 0 4px">${oL("Сэдэв","Topic")}</label><input class="in" id="fr-nt" maxlength="80" value="${esc(N.t||"")}" style="width:100%">
    <label class="help" for="fr-nr" style="display:block;margin:10px 0 4px">${oL("Уншлага","Reading")}</label><input class="in" id="fr-nr" maxlength="120" value="${esc(N.r||"")}" placeholder="${oL("Жишээ нь: Дуулал 23","For example: Psalm 23")}" style="width:100%">
    <div class="row" style="gap:8px;margin-top:14px"><span style="flex:1"></span><button class="btn small" data-mclose>${tr("Болих")}</button><button class="btn primary small" id="fr-nok">${tr("Хадгалах")}</button></div></div>`);
  E("modalBox").onclick=e=>{ if(e.target.id!=="fr-nok") return; const F=frCur(), t=E("fr-nt").value.trim(), r=E("fr-nr").value.trim(); F.notes=F.notes||{}; if(t||r) F.notes[iso]={t,r}; else delete F.notes[iso]; closeModal(); saveSched(F,"friday") };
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

/* ---------- 🖼 Сарын хуваарийг зураг болгох, 📊 хэн хэдэн удаа ---------- */
/* 📊 зөвхөн эзэмшигчид, 🖼 эзэмшигч болон «🖼 Хуваарийг зураг болгох» эрхтэй хүнд */
const imgCnt=()=>mode!=="db"||isOwner, imgCan=()=>perm("schimg");
function xtraHtml(){
  if(!canSee("sched")) return ""; const D=schedDocs.get(schedMonth.slice(0,4)); if(!D||!(D.rows||[]).length) return ""; const cnt=imgCnt(), img=imgCan(); if(!cnt&&!img) return "";
  return `<div class="sx-x" data-noi18n>${img?`<button class="btn small" data-schimg="1">🖼 ${oL("Зураг болгох","Save as picture")}</button>`:""}${cnt?`<details class="sx-c" id="sx-c"><summary>📊 ${oL(schedMonth.slice(0,4)+" онд хэн хэдэн удаа","Who serves how often in "+schedMonth.slice(0,4))}</summary><div id="sx-cb"></div></details>`:""}</div>`;
}
function countHtml(){
  const yr=schedMonth.slice(0,4), D=schedDocs.get(yr)||{}, t=plNow(), N=new Map();
  [...(D.rows||[]).map(r=>(r.name||"").trim()),...exNames()].forEach(n=>{ if(n&&!N.has(low(n))) N.set(low(n),n) });
  const L=[...N.values()].map(n=>{ const X=plDuty(r=>low(r.name)===low(n),yr+"-01-01",yr+"-12-31"), c={n,s:0,f:0,m:0,done:0}; X.forEach(x=>{ const md=x.roles.some(r=>/^(Медиа|Media)/.test(r)), other=x.roles.some(r=>!/^(Медиа|Media)/.test(r)); if(x.fri){ if(other) c.f++; if(md&&!other) c.m++ } else { if(other) c.s++; if(md) c.m++ } if(x.iso<t) c.done++ }); c.all=c.s+c.f+c.m; return c }).filter(c=>c.all).sort((a,b)=>b.all-a.all||a.n.localeCompare(b.n,"mn"));
  if(!L.length) return `<div class="help">${oL("Энэ онд хуваарь алга.","No schedule this year.")}</div>`;
  return `<div class="help" style="margin:6px 0">${oL("Жилийн хуваарьт тэмдэглэгдсэн тоо. Хаалтанд өнөөдрийг хүртэл.","Times on this year's schedule. In brackets: so far.")}</div><div class="sched-wrap"><table class="sched-t sx-t"><thead><tr><th>${tr("Нэрс")}</th><th>${oL("Ням","Sun")}</th><th>${oL("Баасан","Fri")}</th><th>${oL("Медиа","Media")}</th><th>${oL("Нийт","Total")}</th></tr></thead><tbody>${L.map(c=>`<tr><td class="sc-name">${esc(c.n)}</td><td>${c.s||""}</td><td>${c.f||""}</td><td>${c.m||""}</td><td><b>${c.all}</b> <small>(${c.done})</small></td></tr>`).join("")}</tbody></table></div>`;
}
document.addEventListener("toggle",e=>{ if(e.target.id!=="sx-c"||!e.target.open) return; const b=E("sx-cb"); if(b) b.innerHTML=countHtml() },true);
function schImg(){
  const ym=schedMonth, D=schedDocs.get(ym.slice(0,4)); if(!D) return; const cols=schedCols(ym,D).filter(c=>c.iso.slice(0,7)===ym), SP=D.special||{}, at=(r,c)=>rested(D,(r.name||"").trim(),c.iso)?"":plGet(D,c.iso,r.id); /* ДаСэ сартай хүн зурагт орохгүй */
  const rows=(D.rows||[]).filter(r=>!isMd(r)&&(r.name||"").trim()&&cols.some(c=>at(r,c)));
  const F=frDoc()||{rows:[],cells:{}}, FL=fridays(ym), S=mdSlots();
  const W=Math.max(720,260+cols.length*86), rh=40, top=92, mdTop=top+34+rows.length*rh+26, frTop=mdTop+34+S.length*rh+30;
  const frLines=FL.map(f=>{ const L=(F.rows||[]).filter(r=>!isMd(r)&&frVal(F,r.id,f)), lead=L.filter(r=>frVal(F,r.id,f)==="L").map(r=>r.name).join(", "), ppl=[...new Set(L.map(r=>(r.name||"").trim()))].filter(n=>low(n)!==low(lead)), M=mdFri(f), N=frNote(f);
    return `${plMD(f)}  ${lead?oL("Удирдагч: ","Leader: ")+lead+"  ":""}${ppl.join(", ")}${M.length?"  · "+oL("Медиа: ","Media: ")+M.join(", "):""}${N.t?"  · "+N.t:""}` }).filter(x=>x);
  const H=frTop+34+FL.length*30+30, cv=document.createElement("canvas"), k=2; cv.width=W*k; cv.height=H*k; const g=cv.getContext("2d"); if(!g){ toast(oL("Зураг хийж чадсангүй","Could not make the picture")); return } g.scale(k,k);
  const font=(w,z)=>g.font=`${w} ${z}px -apple-system,system-ui,"Segoe UI",Roboto,sans-serif`, box=(x,y,w,h,c,r=8)=>{ g.fillStyle=c; g.beginPath(); g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h); g.fill() }, txt=(t,x,y,c,al="left")=>{ g.fillStyle=c; g.textAlign=al; g.fillText(t,x,y) };
  box(0,0,W,H,"#FBF4E2",0); font("700",26); txt(oL("Магтаалын баг","Worship team")+" · "+schedMonthLbl(ym),24,44,"#2b2418"); font("500",14); txt(oL("Ням гарагийн хуваарь","Sunday schedule"),24,70,"#7a6a52");
  const cx=i=>250+i*86; font("700",14); cols.forEach((c,i)=>{ box(cx(i),top,80,28,c.sp?"#B8862E":"#085041"); txt(plMD(c.iso),cx(i)+40,top+19,"#fff","center") });
  rows.forEach((r,j)=>{ const y=top+34+j*rh; font("700",15); txt(r.name||"",24,y+25,"#2b2418"); font("500",13); txt(tr(r.role||""),140,y+25,"#7a6a52");
    cols.forEach((c,i)=>{ const v=at(r,c); box(cx(i),y+4,80,rh-8,v==="L"?"#FAC775":v?(schedIsVocal(r.role)?"#0F6E56":/sound\s*mix/i.test(r.role||"")?"#B4532A":"#534AB7"):"#EFE6D2"); if(v==="L"){ font("800",14); txt("L",cx(i)+40,y+25,"#412402","center") } }) });
  font("700",16); txt("🎬 "+oL("Медиа баг","Media team"),24,mdTop+20,"#2b2418");
  S.forEach(([kk,tt],j)=>{ const y=mdTop+34+j*rh; font("700",15); txt(tt,24,y+25,"#2b2418"); cols.forEach((c,i)=>{ const n=mdOn(c.iso)[kk]||[]; box(cx(i),y+4,80,rh-8,n.length?"#D6409F":"#EFE6D2"); if(n.length){ font("700",12); txt(n.join(", ").slice(0,12),cx(i)+40,y+24,"#fff","center") } }) });
  font("700",16); txt("🙏 "+oL(FR_T,"Friday prayer"),24,frTop+20,"#2b2418"); font("500",14); frLines.forEach((l,j)=>txt(l.length>110?l.slice(0,108)+"…":l,24,frTop+48+j*30,"#2b2418"));
  cv.toBlob(async b=>{ if(!b){ toast(oL("Зураг хийж чадсангүй","Could not make the picture")); return } const f=new File([b],`magtaal-${ym}.png`,{type:"image/png"});
    try{ if(navigator.canShare&&navigator.canShare({files:[f]})){ await navigator.share({files:[f],title:schedMonthLbl(ym)}); return } }catch(e){ if(e&&e.name==="AbortError") return }
    const u=URL.createObjectURL(b); openModal(`<div data-noi18n><h2>🖼 ${esc(schedMonthLbl(ym))}</h2><img src="${u}" alt="" style="width:100%;border-radius:10px;border:1px solid var(--line)"><div class="help" style="margin:10px 0">${oL("Зураг дээр удаан дарж хадгална, эсвэл доорх товчоор татна.","Long-press the picture to save it, or use the button below.")}</div><div class="row" style="gap:8px"><a class="btn primary" href="${u}" download="magtaal-${ym}.png" style="flex:1;text-align:center;text-decoration:none">⬇ ${oL("Татах","Download")}</a><button class="btn" data-mclose>${tr("Хаах")}</button></div></div>`) },"image/png");
}

/* ---------- Хуваарийг цэгцлэх: өнгөрсөн өдөр бүдэг, дараагийн мөргөл хүрээтэй (өнгө өөрчлөхгүй) ---------- */
function tidy(){
  const t=plNow(), y=+schedMonth.slice(0,4), m=+schedMonth.slice(5,7);
  document.querySelectorAll("#v-team .sched-t:not(.sx-t)").forEach(T=>{ const hr=T.tHead&&T.tHead.rows[0]||T.rows[0]; if(!hr) return; const pos=[]; let x=0, iso={};
    [...hr.cells].forEach(c=>{ const d=/(\d{1,2})\/(\d{1,2})/.exec((c.querySelector("small")||c).textContent||""); if(d&&c.classList.contains("sc-wk")){ const mm=+d[1], yy=m===1&&mm===12?y-1:m===12&&mm===1?y+1:y; iso[x]=yy+"-"+String(mm).padStart(2,"0")+"-"+String(+d[2]).padStart(2,"0") } x+=c.colSpan||1 });
    const ks=Object.keys(iso).map(Number), nx=ks.find(i=>iso[i]>=t); if(!ks.length) return;
    [...T.rows].forEach(r=>{ let i=0; [...r.cells].forEach(c=>{ if(c.colSpan===1&&iso[i]){ c.classList.toggle("tdy-p",iso[i]<t); c.classList.toggle("tdy-n",i===nx) } i+=c.colSpan||1 }) }) });
}

/* ---------- 📣 Ахлагчийн зарлал: нүүрний дээд талд бүх хүнд (schedule/notice: {t, by, at, to}) ---------- */
const ntDoc=()=>schedDocs.get("notice")||null, ntCan=()=>!offNow()&&(mode!=="db"||isOwner);
window.hmNotice=function(){
  if(!canSee("sched")) return ""; const N=ntDoc(), on=N&&String(N.t||"").trim()&&(!N.to||N.to>=plNow()), can=ntCan();
  if(!on) return can?`<button class="btn small hm-ntadd" data-ntedit="1" data-noi18n>📣 ${oL("Зарлал бичих","Write an announcement")}</button>`:"";
  const d=N.at?new Date(N.at):null, when=d?`${d.getMonth()+1}/${d.getDate()}`:"";
  return `<div class="hm-nt" data-noi18n><div class="hm-nt-h"><b>📣 ${oL("Зарлал","Announcement")}</b><small>${esc([N.by||"",when].filter(Boolean).join(" · "))}</small>${can?`<button class="btn ghost small" data-ntedit="1" aria-label="${tr("Засах")}">✎</button>`:""}</div><div class="hm-nt-t">${esc(N.t).replace(/\n/g,"<br>")}</div>${N.to?`<small class="hm-nt-to">${oL(plMD(N.to)+" хүртэл","Until "+plMD(N.to))}</small>`:""}</div>`;
};
function ntOpen(){
  const N=ntDoc()||{}, on=!!String(N.t||"").trim();
  openModal(`<div data-noi18n><h2>📣 ${oL("Ахлагчийн зарлал","Leader's announcement")}</h2><div class="help" style="margin:0 0 10px">${oL("Хуваарь хардаг бүх хүний нүүрний дээд талд харагдана. Доорх 🔔-г чагталбал утсанд нь мэдэгдэл бас очно.","Shows at the top of the home screen for everyone who sees the schedule. With 🔔 ticked below, they also get a notification.")}</div>
    <textarea class="in" id="nt-t" maxlength="300" rows="4" style="width:100%;font-size:16px" placeholder="${oL("Жишээ нь: Энэ Бямба 18:00-д бэлтгэлтэй","For example: Rehearsal this Saturday at 18:00")}">${esc(N.t||"")}</textarea>
    <label class="help" for="nt-to" style="display:block;margin:10px 0 4px">${oL("Хэдий хүртэл харагдах (заавал биш)","Show until (optional)")}</label><input class="in" id="nt-to" type="date" value="${esc(N.to||"")}" style="width:100%;font-size:16px">
    ${mode==="db"?`<label style="display:flex;align-items:center;gap:8px;margin-top:12px;font-size:15px"><input type="checkbox" id="nt-pn" checked style="width:20px;height:20px"> 🔔 ${oL("Бүх хүнд мэдэгдэл илгээх","Notify everyone")}</label>`:""}
    <div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap">${on?`<button class="btn danger small" id="nt-del">✕ ${oL("Арилгах","Remove")}</button>`:""}<span style="flex:1"></span><button class="btn small" data-mclose>${tr("Болих")}</button><button class="btn primary small" id="nt-ok">${tr("Хадгалах")}</button></div></div>`);
  E("modalBox").onclick=e=>{ const b=e.target.closest("button"); if(!b||!ntCan()) return;
    if(b.id==="nt-del"){ closeModal(); saveSched({t:"",at:Date.now()},"notice"); return }
    if(b.id!=="nt-ok") return; const t=E("nt-t").value.trim(), to=/^\d{4}-\d\d-\d\d$/.test(E("nt-to").value)?E("nt-to").value:""; if(!t){ toast(oL("Зарлалаа бичнэ үү","Write the announcement")); return }
    const by=(typeof meName==="function"&&meName())||(isOwner&&typeof OWNER_NAME!=="undefined"?OWNER_NAME:"")||"", at=Date.now(), tell=!!(E("nt-pn")&&E("nt-pn").checked); closeModal();
    saveSched({t,to,by,at},"notice").then(()=>{ if(tell) ntTell(at) }) };
}
/* Мэдэгдлийг «notice» функц илгээнэ: зарлалыг Firestore-оос өөрөө уншиж, эзэмшигч мөн эсэхийг шалгана */
const NT_URL="https://evhqlkworrwmtfxkgdba.supabase.co/functions/v1/notice";
async function ntTell(at){
  if(mode!=="db"||!me||!me.getIdToken) return;
  try{ const r=await fetch(NT_URL,{method:"POST",body:JSON.stringify({c:HOST,tok:await me.getIdToken(),act:"nt",id:at.toString(36),ep:(typeof pnEp!=="undefined"&&pnEp)||""})}), j=await r.json().catch(()=>({}));
    toast(r.ok&&j.n!=null?oL(`Зарлалын мэдэгдэл ${j.n} утсанд илгээгдлээ`,`Announcement sent to ${j.n} phones`):r.ok?oL("Зарлал хадгалагдлаа","Announcement saved"):oL("Зарлал хадгалагдсан ч мэдэгдэл илгээж чадсангүй","Saved, but the notification could not be sent")) }
  catch(e){ toast(oL("Зарлал хадгалагдсан ч мэдэгдэл илгээж чадсангүй","Saved, but the notification could not be sent")) }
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
  const t=e.target.closest("[data-frm],[data-fred],[data-frc],[data-frcopy],[data-frclear],[data-mded],[data-mdc],[data-mdresp],[data-mdslot],[data-mdslotadd],[data-mdrot],[data-frnote],[data-schimg],[data-ntedit]"); if(!t) return; const d=t.dataset;
  if(d.frm){ frMonth=schedShift(frMonth,+d.frm); renderTeam(); return }
  if(d.fred){ frEd=!frEd; renderTeam(); return }
  if(d.frcopy){ if(!canEditSched()) return; frCopyOpen(); return }
  if(d.frclear){ confirmBox(oL("Энэ сарын Баасан гарагийн тэмдэглэгээг арилгах уу?","Clear this month's Friday marks?"),oL("Нэрсийн жагсаалт үлдэнэ.","The names stay."),()=>{ const F=frCur(), L=fridays(frMonth); Object.values(F.cells||{}).forEach(o=>L.forEach(f=>delete o[f])); saveSched(F,"friday") }); return }
  if(d.frc){ if(!canEditSched()) return; const i=d.frc.lastIndexOf("|"), rid=d.frc.slice(0,i), f=d.frc.slice(i+1), F=frCur(); F.cells=F.cells||{}; const o=F.cells[rid]=F.cells[rid]||{}, v=o[f]||"", nv=v===""?"x":v==="x"?"L":""; if(nv) o[f]=nv; else delete o[f]; if(!Object.keys(o).length) delete F.cells[rid]; saveSched(F,"friday"); return }
  if(d.mded){ mdEd=!mdEd; renderTeam(); return }
  if(d.mdc){ if(!mdCan()) return; const [iso,k]=d.mdc.split("|"); mdPick(iso,k); return }
  if(d.mdresp){ mdRespOpen(); return }
  if(d.mdrot){ if(!mdCan()) return; mdRotOpen(); return }
  if(d.frnote){ if(!canEditSched()) return; frNoteOpen(d.frnote); return }
  if(d.schimg){ if(!imgCan()) return; schImg(); return }
  if(d.ntedit){ if(!ntCan()) return; ntOpen(); return }
  if(d.mdslot||d.mdslotadd){ if(!mdCan()) return; mdSlotOpen(d.mdslot||null); return }
});
document.addEventListener("toggle",e=>{ if(e.target.id!=="fr-wrap") return; frOpen=e.target.open; const h=e.target.querySelector(".tm-hint"); if(h) h.textContent=frOpen?oL("Нуух","Hide"):oL("Харах","Show") },true);

document.addEventListener("DOMContentLoaded",()=>{
  frMonth=schedMonth;
  const s=schedHtml; schedHtml=function(){ const h=s(); try{ const m=mdHtml(), x=xtraHtml(), t="</table></div>", i=h.indexOf(t); /* яг хуваарийн хүснэгтийн доор */ const o=!m?h:i>0?h.slice(0,i+t.length)+m+h.slice(i+t.length):h.replace(/<\/div>$/,()=>m+"</div>"); return x&&/<\/div>$/.test(o)?o.replace(/<\/div>$/,()=>x+"</div>"):o }catch(e){ console.warn("media",e); return h } };
  const rt=renderTeam; renderTeam=function(){ rt(); try{ tidy() }catch(e){ console.warn("tidy",e) } };
  const n=encHtml; encHtml=function(){ let f=""; try{ f=frHtml() }catch(e){ console.warn("friday",e) } return f+n() };
});
document.head.insertAdjacentHTML("beforeend",`<style>
.fr-box{padding:12px}.fr-nav{display:flex;align-items:center;gap:6px}.fr-nav b{font-size:17px;white-space:nowrap}.fr-nav .icon{flex:none;width:40px;height:40px;font-size:18px}.fr-box.editing .sched-wrap{margin-top:12px}
.frn-r{display:flex;margin:10px 0 0;border-bottom:1px solid var(--line)}.frn-r button{flex:1;min-width:0;border:0;background:none;color:var(--ink);padding:6px 0 7px;min-height:58px;display:flex;flex-direction:column;align-items:center;gap:3px;border-bottom:3px solid transparent;margin-bottom:-1px;border-radius:0}.frn-r b{font-size:20px;font-weight:600;line-height:1.2}.frn-r span{height:14px}.frn-r svg{width:10px;height:14px;fill:#DB8A1C}.frn-r .past{opacity:.5}.frn-r .on{border-bottom-color:#3A4680;opacity:1}.frn-r .on b{font-weight:800}[data-dark] .frn-r .on{border-bottom-color:#A9B6F2}
.frn{position:relative;overflow:hidden;margin-top:12px;border-radius:var(--radius);color:#F3F1EA;background:linear-gradient(168deg,#1E2750 0%,#343E78 58%,#7A5578 100%)}.frn.past{background:linear-gradient(168deg,#3B4058,#565B78)}.frn-bg{position:absolute;inset:0 0 auto 0;width:100%;height:200px}.frn-bg .m{fill:#F8E3AE}.frn-bg .s{fill:#fff;opacity:.75}.frn>:not(svg){position:relative}
.frn-h{padding:18px 16px 14px;padding-right:84px}.frn-h small{font-size:14px;color:#D6DAF0}.frn-h h3{margin:4px 0 0;font-size:24px;line-height:1.2;font-weight:700;color:#fff;overflow-wrap:anywhere}.frn-h p{margin:6px 0 0;font-size:15.5px;color:#F3F1EA}.frn-me{display:flex;align-items:center;gap:8px;margin-top:12px;font-size:16px;font-weight:700;color:#FFD98A}.frn-me svg{width:13px;height:17px;fill:#FFC04D;flex:none}
.frn dl{margin:0;padding:2px 16px 8px}.frn-g{display:grid;grid-template-columns:88px minmax(0,1fr);gap:10px;padding:10px 0;border-top:1px solid rgba(255,255,255,.17)}.frn-g dt{font-size:14px;color:#D6DAF0;line-height:1.5}.frn-g dd{margin:0;display:flex;flex-wrap:wrap;gap:3px 16px;font-size:16px;font-weight:600;line-height:1.4}.frn-g small{font-size:13.5px;font-weight:400;color:#D6DAF0}.frn-g .me{color:#FFD98A}.frn-l dd{font-size:18px;font-weight:700}
.frn-e{padding:4px 16px 18px;color:#D6DAF0;font-size:15px}.frn-f{display:flex;flex-wrap:wrap;gap:8px;padding:6px 16px 16px}.frn-f button{flex:1 1 auto;min-height:42px;border:1px solid rgba(255,255,255,.38);border-radius:10px;background:rgba(20,26,58,.35);color:#fff;font-size:14.5px;font-weight:600;padding:0 12px}
.sched-t td.sc-name.fr-me{color:var(--accent);font-weight:700}.sched-t th.fr-past{opacity:.55}
td[data-frc],td[data-mdc],td[data-mdslot]{cursor:pointer}td[data-frc]:hover,td[data-mdc]:hover,td[data-mdslot]:hover{outline:2px solid var(--accent);outline-offset:-2px}
.md-box{margin-top:6px;background:var(--card);border:1px solid var(--line);border-top:3px solid #D6409F;border-radius:14px;padding:12px}.md-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.md-h b{flex:1;font-size:16.5px;white-space:nowrap}.md-r{font-size:13.5px;color:var(--muted);margin:4px 2px 0}.md-r b{color:var(--ink)}
.md-box .sched-wrap{margin-top:8px}.md-t td.sc-name{font-weight:700}.md-t td.md-c{border-radius:9px;min-width:64px;height:40px;padding:4px 5px;font-size:12.5px;font-weight:700;line-height:1.2;text-align:center;color:#fff;background:color-mix(in srgb,var(--ink) 5%,transparent)}.md-t td.md-c.on{background:#B83A8E}.md-t td.md-c.me{box-shadow:inset 0 0 0 2px #FAC775}.md-t td.md-c.mo{position:relative}.md-t td.md-c.mo::after{content:"";position:absolute;top:0;right:0;border:5px solid;border-color:#E0402F #E0402F transparent transparent;border-top-right-radius:9px}
.md-rot{display:flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;margin-bottom:6px}.md-rot b{flex:1}.md-rot span{font-size:13.5px;color:var(--muted)}
.md-radd{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.md-radd #md-rn{grid-column:1/-1}.md-radd button{grid-column:1/-1}
#v-team .md-box{border-radius:var(--radius)}
.hm-nt{margin:10px 0 0;background:var(--accent-soft);border-radius:var(--radius);padding:12px 14px;border-left:4px solid var(--accent)}.hm-nt-h{display:flex;align-items:center;gap:8px}.hm-nt-h b{font-size:15.5px}.hm-nt-h small{flex:1;color:var(--muted);font-size:13px}.hm-nt-h .btn{min-width:40px;min-height:36px}
.hm-nt-t{margin-top:6px;font-size:16px;line-height:1.5;white-space:normal;overflow-wrap:anywhere}.hm-nt-to{display:block;margin-top:6px;color:var(--muted);font-size:12.5px}.hm-ntadd{margin-top:10px}
#v-team .sched-t .tdy-p{opacity:.45}#v-team .sched-t th.tdy-n{box-shadow:inset 0 0 0 2px var(--accent)}#v-team .sched-t td.tdy-n{box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--accent) 60%,transparent)}
.sx-x{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start;margin-top:10px}.sx-c{flex:1 1 100%;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px}.sx-c summary{cursor:pointer;font-weight:700}
#v-team .sx-t td,#v-team .sx-t th{text-align:center}#v-team .sx-t td.sc-name{text-align:left}#v-team .md-box .sched-wrap{padding:0}</style>`);
})();
