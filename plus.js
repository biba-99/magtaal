/* Миний үйлчлэл + сануулга · Метроном · Дууны түүх · Орлох хүн · Хоолойн бичлэг · Нөөц хуулбар */
const $p=id=>document.getElementById(id), PL_ME="magtaal-duty-me", PL_BK="magtaal-backup-at";
const plAdd=(iso,n)=>{ const [y,m,d]=iso.split("-").map(Number); return schedIso(new Date(y,m-1,d+n)) }, plNow=()=>schedIso(new Date());
const plMD=iso=>+iso.slice(5,7)+"/"+ +iso.slice(8), plPick=()=>{ try{ return localStorage.getItem(PL_ME)||"" }catch(e){ return "" } };
const plDay=iso=>{ const [y,m,d]=iso.split("-").map(Number), w=new Date(y,m-1,d).getDay(); return oL(["Ням","Даваа","Мягмар","Лхагва","Пүрэв","Баасан","Бямба"][w]+" гараг",["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][w]) };

/* ---------- Миний үйлчлэл ---------- */
/* Хуваарь дээрх аль мөр нь би вэ: бүртгэлээрээ, олдохгүй бол өөрөө сонгосон нэрээр */
function plMine(){
  const Y=[...schedDocs].filter(([k])=>/^\d{4}$/.test(k)).flatMap(([,D])=>D.rows||[]), em=mode==="db"?myEmail():"";
  if(em){ const mid=(myTeam&&myTeam.mid)||([...state.members].find(([,m])=>m.email===em)||[])[0]||"", n=names.get(em)||{}, L=new Set([n.name,...(n.old||[]),myTeam&&myTeam.name,isOwner?OWNER_NAME:myName,meName()].map(low).filter(Boolean));
    const f=r=>mid&&r.mid?r.mid===mid:L.has(low(r.name)); if(Y.some(f)) return f }
  const p=low(plPick()); return p&&Y.some(r=>low(r.name)===p)?r=>low(r.name)===p:null;
}
/* Медиагийн ээлж, Баасан гарагийн хүснэгтийн нэрс (fri.js) ч хуваарийн нэр гэж тооцогдоно */
const plEx=()=>{ try{ return typeof frExNames==="function"?frExNames().map(n=>({name:n})):[] }catch(e){ return [] } };
/* Хуваарьтай холбогдоогүй хаяг: нэвтрэх Gmail нь гишүүний бүртгэлд ч, хуваарийн нэрэнд ч таараагүй хүн. Ахлагч нэг удаа холбоход л болно */
function plLoose(){
  const R=[...[...schedDocs].filter(([k])=>/^\d{4}$/.test(k)&&k>=plNow().slice(0,4)).flatMap(([,D])=>D.rows||[]),...plEx()]; if(!R.length) return [];
  return [...state.editors].filter(([em,x])=>{ const mid=(teamM.get(em)||{}).mid||([...state.members].find(([,m])=>m.email===em)||[])[0]||"", n=names.get(em)||{}, L=new Set([n.name,...(n.old||[]),(teamM.get(em)||{}).name,x.name].map(low).filter(Boolean)); return !R.some(r=>mid&&r.mid?r.mid===mid:L.has(low(r.name))) }).map(([em,x])=>[em,nameOf(em)||x.name||""]);
}
function plLinkPaint(){
  const old=$p("pl-lk"); if(old) old.remove(); if(mode!=="db"||!isOwner||!canSee("sched")||!schedDocs.size) return; const L=plLoose(), at=document.querySelector("#teamlist [data-shreq]"); if(!L.length||!at) return;
  const W=new Map(); [...schedDocs].filter(([k])=>/^\d{4}$/.test(k)&&k>=plNow().slice(0,4)).forEach(([,D])=>(D.rows||[]).forEach(r=>{ const n=(r.name||"").trim(), m=r.mid&&state.members.has(r.mid)?r.mid:([...state.members].find(([,m])=>low(m.name)===low(n))||[])[0]; if(n&&m&&!state.members.get(m).email) W.set(m,n) }));
  plEx().forEach(r=>{ const n=r.name, m=([...state.members].find(([,m])=>low(m.name)===low(n))||[])[0]; if(n&&m&&!state.members.get(m).email&&!W.has(m)) W.set(m,n) });
  at.closest(".row").insertAdjacentHTML("afterend",`<details class="pl-c" id="pl-lk" data-noi18n style="margin-top:10px"><summary><span style="flex:1">🔗 ${oL("Хуваарьтай холбогдоогүй хаяг","Accounts not linked to the schedule")}</span><b>${L.length}</b></summary><div class="help" style="margin:8px 0">${oL("Нэрийг нь нэг удаа сонгоход үүрэг, checklist, сануулга нь дараа нь өөрөө холбогдоно. Хуваарьт үйлчилдэггүй хүнийг хэвээр нь үлдээнэ.","Pick their name once; role, checklist and reminders then link by themselves. Leave people who do not serve.")}</div>${L.map(([em,n])=>`<label style="display:block;margin:8px 0"><small>${n?`<b>${esc(n)}</b> · `:""}${esc(em)}</small><select class="in" data-pllk="${esc(em)}" style="width:100%;margin-top:4px"><option value="">${oL("— Хуваарь дээрх нэр —","— Name on the schedule —")}</option>${[...W].map(([m,x])=>`<option value="${esc(m)}">${esc(x)}</option>`).join("")}</select></label>`).join("")}</details>`);
  const b=$p("pl-lk"); b.open=plLkOpen; b.ontoggle=()=>plLkOpen=b.open;
  b.onchange=e=>{ const s=e.target.closest("[data-pllk]"), m=s&&s.value&&state.members.get(s.value); if(!m||offNeed()) return; save("members",s.value,{...m,email:s.dataset.pllk}); toast(oL("Холболоо: ","Linked: ")+(m.name||"")) };
}
let plLkOpen=false;
/* Тухайн хүний үйлчлэх өдрүүд: ДаСэ сар, сарын өөрчлөлт, баярын өдрийг тооцно */
function plDuty(who,from,to){
  const out=[]; if(!who) return out;
  for(const [yr,D] of schedDocs){ if(!/^\d{4}$/.test(yr)||yr<from.slice(0,4)) continue; const R=(D.rows||[]).filter(who); if(!R.length) continue; const rest=sndRest(D,(R[0].name||"").trim(),yr);
    for(let m=1;m<=12;m++){ const ym=yr+"-"+String(m).padStart(2,"0"); if(ym<from.slice(0,7)||(to&&ym>to.slice(0,7))||rest.includes(m)) continue;
      for(const c of schedCols(ym,D)){ if(c.iso.slice(0,7)!==ym||c.iso<from||(to&&c.iso>to)) continue; const S=c.sp&&D.special[c.sp];
        const r=R.map(x=>[x.role,S?(S.cells||{})[x.id]:schedVal(D,ym,x.id,c.wi)]).filter(x=>x[1]);
        if(r.length) out.push({iso:c.iso,sp:S?S.name||"":"",roles:[...new Set(r.map(([a,v])=>v==="L"?tr("Удирдагч"):tr(a||"")))]}) } } }
  return out.sort((a,b)=>a.iso.localeCompare(b.iso));
}
let plOpen=false, plSig="";
const plWhen=iso=>{ const n=Math.round((new Date(iso+"T00:00")-new Date(plNow()+"T00:00"))/864e5); return n===0?oL("Өнөөдөр","Today"):n===1?oL("Маргааш","Tomorrow"):oL(n+" хоногийн дараа","in "+n+" days") };
function plCard(){
  const v=$p("v-songs"); if(!v) return; let b=$p("pl-my"); const show=mode!=="loading"&&canSee("sched")&&schedDocs.size, who=show&&plMine();
  if(!who){ if(b) b.remove(); return }
  if(!b){ b=document.createElement("div"); b.id="pl-my"; b.dataset.noi18n="1"; v.prepend(b) }
  const L=plDuty(who,plNow()), d=L[0], own=!(mode==="db"&&me);
  if(!d){ b.innerHTML=`<div class="pl-c">🎵 ${oL("Энэ жилийн хуваарьт танд үйлчлэх өдөр үлдээгүй байна.","You have no more serving days on the schedule.")}</div>`; return }
  const sets=visSets().filter(([,s])=>s.date===d.iso);
  const h=`<details class="pl-c" id="pl-d" ${plOpen?"open":""}><summary><span class="pl-i">🎵</span><span style="flex:1;min-width:0"><small>${oL("Миний дараагийн үйлчлэл","My next service")}</small><b>${plMD(d.iso)}, ${plDay(d.iso)}${d.sp?" · "+esc(tr(d.sp)):""}</b><small>${esc(d.roles.join(", "))}</small></span><span class="pl-w">${plWhen(d.iso)}</span></summary>
    ${sets.map(([id,s])=>`<button class="btn small pl-s" data-plset="${esc(id)}">📋 <b>${esc(s.name||oL("Жагсаалт","Setlist"))}</b><br>${(s.items||[]).map((i,k)=>{ const x=songOf(i); return x?`${k+1}. ${esc(x.title)}${i.key||x.key?" ("+esc(i.key||x.key)+")":""}`:"" }).filter(Boolean).join("<br>")||oL("Дуу хараахан ороогүй","No songs yet")}</button>`).join("")||`<div class="help">${oL("Энэ өдрийн дууны жагсаалт хараахан гараагүй байна.","The setlist for this day is not ready yet.")}</div>`}
    ${L.length>1?`<div class="cp-lbl" style="margin-top:10px">${oL("Дараагийн өдрүүд","After that")}</div><div class="chips" style="margin-top:4px">${L.slice(1,9).map(x=>`<span class="chip">${plMD(x.iso)}${x.sp?" "+esc(tr(x.sp)):""} · ${esc(x.roles.join(", "))}</span>`).join("")}</div>`:""}
    <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn small" data-pl="cant">✕ ${oL("Ирж чадахгүй","I can't make it")}</button>${own?`<button class="btn ghost small" data-pl="pick">${oL("Нэр солих","Change name")}</button>`:""}</div></details>`;
  if(b.dataset.h!==h||!b.firstChild){ b.innerHTML=h; b.dataset.h=h; $p("pl-d").ontoggle=e=>plOpen=e.target.open }
}
function plPickOpen(){
  const D=schedDocs.get(plNow().slice(0,4))||{}, N=schedDocs.get(String(+plNow().slice(0,4)+1))||{}, L=[...new Set([...(D.rows||[]),...(N.rows||[])].map(r=>(r.name||"").trim()).filter(Boolean))], cur=plPick();
  openModal(`<div data-noi18n><h2>🎵 ${oL("Та хуваарь дээр хэн бэ?","Who are you on the schedule?")}</h2><div class="help" style="margin:0 0 10px">${oL("Зөвхөн энэ утсан дээр хадгалагдана.","Saved on this phone only.")}</div><div class="chips">${L.map(n=>`<button class="chip${low(n)===low(cur)?" on":""}" data-pln="${esc(n)}">${esc(n)}</button>`).join("")}</div><div class="row" style="margin-top:14px">${cur&&cur!=="-"?`<button class="btn small" data-pln="">${oL("Арилгах","Clear")}</button>`:""}<span style="flex:1"></span><button class="btn small" data-mclose>${oL("Хаах","Close")}</button></div></div>`);
  $p("modalBox").onclick=e=>{ const b=e.target.closest("[data-pln]"); if(!b) return; try{ b.dataset.pln?localStorage.setItem(PL_ME,b.dataset.pln):localStorage.removeItem(PL_ME) }catch(x){} closeModal(); renderTeam(); if(b.dataset.pln){ document.querySelector('.tabs [data-tab="home"]').click() } };
}
/* Сануулга: ойрын 120 хоногийн өдрүүдийг мэдэгдэл илгээгчид өгнө (push.js бүртгэх үед) */
let plWait=0; /* null — хуваарь хараахан ачаалаагүй: илгээгч дэх өдрүүдийг хөндөхгүй */
const plNm=()=>{ if(!schedDocs.size) return null; const f=plMine(); if(!f) return ""; for(const [k,D] of schedDocs) if(/^\d{4}$/.test(k)){ const r=(D.rows||[]).find(f); if(r) return low(r.name) } return "" };
const plDays=()=>{ if(!schedDocs.size) return null; try{ return canSee("sched")?plDuty(plMine(),plNow(),plAdd(plNow(),120)).map(x=>x.iso):[] }catch(e){ return [] } };
/* Хуваарь засагдмагц багийн бүх хүний сануулгыг шинэчилнэ */
let plT=null;
function plTell(){ clearTimeout(plT); plT=setTimeout(()=>{ if(mode!=="db"||!me||!canEditSched()) return; const map={}, N=new Set([...schedDocs].filter(([k])=>/^\d{4}$/.test(k)).flatMap(([,D])=>(D.rows||[]).map(r=>low(r.name)))); N.forEach(n=>{ if(n) map[n]=plDuty(r=>low(r.name)===n,plNow(),plAdd(plNow(),120)).map(x=>x.iso) }); pnCall({act:"duty",map}).catch(e=>console.warn("duty",e&&e.message)) },6000) }

/* ---------- Орлох хүн ---------- */
const plInst=r=>{ r=low(r); return /sound|mix/.test(r)?"mix":/vocal|вокал|дуучин/.test(r)?"voc":/bass|басс/.test(r)?"bass":/drum|бөмбөр|cajon/.test(r)?"drum":/key|piano|пиано|төгөлдөр|синте|synth/.test(r)?"key":/solo|соло/.test(r)?"solo":/guitar|гитар|acoustic/.test(r)?"gtr":/удирдагч|leader/.test(r)?"lead":r };
/* Нэг өдрийн нүдийг олж: get — утга, put — тавих (сар дамнасан долоо хоногийн хоёр сард нь, баярын өдөрт ч) */
function plCols(D,iso){ const ym=iso.slice(0,7), out=[]; [schedShift(ym,-1),ym,schedShift(ym,1)].forEach(y=>{ if(y.slice(0,4)===iso.slice(0,4)) schedWeekList(y,D).forEach((d,wi)=>{ if(schedIso(d)===iso) out.push([y,wi]) }) }); return out }
function plGet(D,iso,rid){ const S=(D.special||{})[iso]; if(S) return (S.cells||{})[rid]||""; const c=plCols(D,iso).find(([y])=>y===iso.slice(0,7)); return c?schedVal(D,c[0],rid,c[1]):"" }
function plPut(D,iso,rid,v){ plCols(D,iso).forEach(([y,wi])=>schedSetMo(D,y,rid,wi,v)); const S=(D.special||{})[iso]; if(S){ S.cells=S.cells||{}; if(v) S.cells[rid]=v; else delete S.cells[rid] } }
function plSubs(q){
  const D=schedDocs.get(q.date.slice(0,4)); if(!D) return []; const mon=+q.date.slice(5,7), yr=q.date.slice(0,4), P=new Map();
  (D.rows||[]).forEach(r=>{ const n=(r.name||"").trim(); if(!n) return; const p=P.get(n)||{n,I:new Set(),rows:[]}; p.I.add(plInst(r.role)); p.rows.push(r); if(Object.values((D.cells||{})[r.id]||{}).includes("L")) p.I.add("lead"); P.set(n,p) });
  state.members.forEach((m,id)=>{ const n=(m.name||"").trim(); if(!n||!(P.has(n)||(m.groups||[]).includes(SCHED_GROUP))) return; const p=P.get(n)||{n,I:new Set(),rows:[]}; p.mid=id; p.ph=m.phone||""; (m.roles||[]).forEach(r=>p.I.add(plInst(r))); P.set(n,p) });
  const cant=new Set(shiftReqs.filter(x=>x.date===q.date&&x.status==="cant"&&x.state!=="rejected").map(x=>low(x.name))), from=yr+"-"+q.date.slice(5,7)+"-01", to=plAdd(schedShift(q.date.slice(0,7),1)+"-01",-1);
  const free=[...P.values()].filter(p=>low(p.n)!==low(q.name)&&!cant.has(low(p.n))&&!sndRest(D,p.n,yr).includes(mon)&&!p.rows.some(r=>plGet(D,q.date,r.id))).map(p=>({...p,c:plDuty(r=>(r.name||"").trim()===p.n,from,to).length}));
  return (D.rows||[]).filter(r=>low(r.name)===low(q.name)).map(r=>({r,v:plGet(D,q.date,r.id)})).filter(x=>x.v).map(x=>{ const k=x.v==="L"?"lead":plInst(x.r.role), one=a=>free.filter(p=>p.I.has(a)); let L=one(k); if(k==="solo"&&!L.length) L=one("gtr"); return {...x,what:x.v==="L"?tr("Удирдагч"):tr(x.r.role||""),L:L.sort((a,b)=>a.c-b.c||a.n.localeCompare(b.n,"mn"))} });
}
function plSubPaint(){
  if(mode!=="db"||!canDecideShift()) return;
  document.querySelectorAll('.shr [data-shset$="|approved"]').forEach(b=>{ const id=b.dataset.shset.split("|")[0], q=shiftReqs.find(x=>x.id===id), box=b.closest(".shr"); if(!q||q.status!=="cant"||q.date<plNow()||box.querySelector(".pl-sub")) return;
    const N=plSubs(q); box.querySelector(".shr-foot").insertAdjacentHTML("beforebegin",`<div class="pl-sub" data-noi18n>${N.length?N.map((x,i)=>`<div><small>🔁 ${esc(x.what)} — ${oL("орлож болох хүн","who could step in")}:</small><div class="chips" style="margin-top:4px">${x.L.map(p=>`<button class="chip" data-plsub="${esc(id)}|${i}|${esc(p.n)}">${esc(p.n)} <small>${oL("энэ сард "+p.c,p.c+" this month")}</small></button>`).join("")||`<small>${oL("Энэ өдөр сул хүн олдсонгүй.","Nobody is free that day.")}</small>`}</div></div>`).join(""):`<small>${typeof frRow==="function"&&plDuty(r=>low(r.name)===low(q.name),q.date,q.date).length?oL("Энэ хүнийг «🙏 Баасан гарагийн залбирал» эсвэл «🎬 Медиа баг» хүснэгтээс өөрөө солино.","Change this person yourself in the «🙏 Friday prayer» or «🎬 Media team» table."):oL("Энэ өдрийн хуваарьт нэр нь алга. Орлох хүн хэрэггүй.","Not on the schedule that day, so no replacement is needed.")}</small>`}</div>`) });
}
function plSubAsk(id,i,n){
  const q=shiftReqs.find(x=>x.id===id), x=q&&plSubs(q)[i], p=x&&x.L.find(y=>y.n===n); if(!p) return; const can=canEditSched();
  openModal(`<div data-noi18n><h2>🔁 ${esc(p.n)}</h2><p style="line-height:1.6;margin:0 0 12px">${plMD(q.date)}, ${plDay(q.date)} · <b>${esc(x.what)}</b><br>${esc(q.name)} → <b>${esc(p.n)}</b></p>${p.ph?`<a class="btn" href="tel:${esc(p.ph)}" style="display:block;text-align:center;text-decoration:none;margin-bottom:8px">📞 ${esc(p.ph)}</a>`:""}<div class="help" style="margin:0 0 12px">${oL("Эхлээд өөрөөс нь асуугаарай. Апп түүнд автоматаар хүсэлт явуулахгүй.","Ask them first. The app does not send them a request.")}</div><div class="row" style="gap:8px"><button class="btn" data-mclose style="flex:1">${oL("Болих","Cancel")}</button>${can?`<button class="btn primary" id="pl-ok" style="flex:1">${oL("Зөвшөөрсөн, хуваарьт оруулах","Agreed, put on schedule")}</button>`:""}</div></div>`);
  if(can) $p("pl-ok").onclick=async()=>{ const yr=q.date.slice(0,4), D=structuredClone(schedDocs.get(yr)), same=r=>(r.name||"").trim()===p.n, k=x.v==="L"?plInst(x.r.role):plInst(x.r.role);
    let row=D.rows.find(r=>same(r)&&plInst(r.role)===k)||(x.v==="L"&&D.rows.find(r=>same(r)&&schedIsVocal(r.role))); if(!row){ row={id:newId(),name:p.n,role:x.r.role||""}; if(p.mid) row.mid=p.mid; const at=D.rows.map(same).lastIndexOf(true); at<0?D.rows.push(row):D.rows.splice(at+1,0,row) }
    plPut(D,q.date,x.r.id,""); plPut(D,q.date,row.id,x.v); closeModal(); await saveSched(D,yr);
    if(!plSubs(q).length) try{ await fdb.collection("shiftReq").doc(id).update({state:"approved"}) }catch(e){}
    toast(oL("Хуваарьт орлоо: ","On the schedule: ")+p.n) };
}

/* ---------- Дууны түүх ---------- */
/* Дуулсан өдрийн дуунуудыг жагсаалтаас тусад нь үлдээнэ (sets/h_<id>_<огноо>): жагсаалтыг устгах, дахин ашиглахад түүх алдагдахгүй.
   Эх жагсаалт нь тэр огноотойгоо байгаа бол үлдээснийг тоолохгүй. */
const plGone=new Map(), plRoll=new Map(), plIds=s=>[...new Set((s&&s.items||[]).map(i=>i.songId).filter(Boolean))];
function plKeep(id,s){
  const L=plIds(s); if(!s||s.hist||!s.date||s.date>plNow()||!L.length) return null; const {items,team,prayer,autoSun,updatedBy,...o}=s;
  return ["h_"+id+"_"+s.date,{hist:true,src:id,name:s.name||"",date:s.date,items:L.map(x=>({songId:x})),of:JSON.parse(JSON.stringify(o)),vis:"owner",createdAt:Date.now(),updatedAt:Date.now()}];
}
async function plPutGone(k){ if(!k||!canSaveCol("sets")) return; const [h,d]=k; plGone.set(h,d); if(mode!=="db") return; if(offPut("sets",h,d,0,null,"")) return; try{ await fdb.collection("sets").doc(h).set(d) }catch(e){ console.warn("plus hist",e&&e.message) } }
function plRollGo(){ if(!plRoll.size||!canSaveCol("sets")||mode==="db"&&!loadedCols.has("sets")) return; const L=[...plRoll]; plRoll.clear(); L.forEach(k=>{ if(!plGone.has(k[0])) plPutGone(k) }) }
const plGoneL=()=>[...plGone].filter(([,g])=>{ const s=state.sets.get(g.src); return !(s&&s.date===g.date)&&setVisOk(g.of||{}) }).sort((a,b)=>b[1].date.localeCompare(a[1].date));
function plHist(from){
  const t=plNow(), M=new Map(), D=new Set(), add=(x,date)=>{ const o=M.get(x)||{n:0,last:"",next:""}; if(date<=t){ if(!from||date>=from) o.n++; if(date>o.last) o.last=date } else if(!o.next||date<o.next) o.next=date; M.set(x,o) };
  visSets().forEach(([,s])=>{ if(s.date) plIds(s).forEach(x=>{ add(x,s.date); D.add(s.date+x) }) });
  plGoneL().forEach(([,g])=>plIds(g).forEach(x=>{ if(!D.has(g.date+x)){ add(x,g.date); D.add(g.date+x) } })); return M;
}
const plHTx=o=>o&&(o.last||o.next)?[o.last?oL("сүүлд ","last ")+fmtDate(o.last):"",o.n?oL(o.n+" удаа",o.n+"×"):"",o.next?oL("дараа нь ","next ")+plMD(o.next):""].filter(Boolean).join(" · "):oL("жагсаалтад ороогүй","never on a setlist");
function plHistOpen(){
  let by="old", per="0"; const from=()=>per==="0"?"":plAdd(plNow(),-per);
  openModal(`<div data-noi18n><h2>🕘 ${oL("Дууны түүх","Song history")}</h2><div class="help" style="margin:0 0 8px">${oL("Бүх жагсаалтаас тооцов. Устгасан жагсаалтын дуу ч орсон.","Counted from all setlists, deleted ones too.")}</div><div class="chips" id="ph-b"></div><div class="chips" id="ph-p" style="margin:6px 0 10px"></div><div id="ph-l"></div><div id="ph-g"></div><div class="row" style="margin-top:12px"><span style="flex:1"></span><button class="btn small" data-mclose>${oL("Хаах","Close")}</button></div></div>`);
  const draw=()=>{ const H=plHist(from()), g=id=>H.get(id)||{n:0,last:"",next:""}, B=[["old",oL("Удаан дуулаагүй","Longest ago")],["top",oL("Их дуулсан","Most sung")],["none",oL("Огт дуулаагүй","Never sung")]], P=[["0",oL("Бүх хугацаа","All time")],["183",oL("6 сар","6 months")],["365",oL("1 жил","1 year")]];
    $p("ph-b").innerHTML=B.map(([k,l])=>`<button class="chip${k===by?" on":""}" data-phb="${k}">${l}</button>`).join(""); $p("ph-p").style.display=by==="top"?"":"none"; $p("ph-p").innerHTML=P.map(([k,l])=>`<button class="chip${k===per?" on":""}" data-php="${k}">${l}</button>`).join("");
    const T=(a,b)=>(a[1].title||"").localeCompare(b[1].title||"","mn"), S=[...state.songs].filter(([id])=>by==="none"?!g(id).last:by==="old"?g(id).last:g(id).n).sort((a,b)=>by==="old"?g(a[0]).last.localeCompare(g(b[0]).last)||T(a,b):by==="top"?g(b[0]).n-g(a[0]).n||T(a,b):T(a,b));
    $p("ph-l").innerHTML=(S.length?`<div class="help" style="margin:0 0 6px">${S.length} ${oL("дуу","songs")}</div>`:`<div class="empty" style="padding:16px">${oL("Дуу алга","No songs")}</div>`)+S.slice(0,400).map(([id,s])=>`<button class="ph-r" data-phs="${esc(id)}"><b>${esc(s.title||"")}</b><small>${plHTx(g(id))}</small></button>`).join("");
    const Z=plGoneL(), op=!!$p("ph-g").querySelector("details[open]"); $p("ph-g").innerHTML=Z.length?`<details class="st-ntfy" style="margin-top:12px"${op?" open":""}><summary>🗂 ${oL("Устгасан, дахин ашигласан жагсаалтаас","From deleted or reused setlists")}: ${Z.length}</summary>${canSaveCol("sets")?`<div class="help" style="margin:6px 0">${oL("Үнэндээ дуулаагүй бол ✕ дарж түүхээс хасна.","If it was not really sung, tap ✕ to take it out of the history.")}</div>`:""}${Z.map(([h,x])=>`<div class="row" style="gap:8px;padding:6px 0;align-items:flex-start"><span style="flex:1;min-width:0"><b>${fmtDate(x.date)}</b> ${esc(x.name)}<br><small style="color:var(--muted)">${plIds(x).map(i=>state.songs.get(i)).filter(Boolean).map(q=>esc(q.title||"")).join(", ")}</small></span>${canSaveCol("sets")?`<button class="btn ghost small" data-phx="${esc(h)}" aria-label="${oL("Хасах","Remove")}">✕</button>`:""}</div>`).join("")}</details>`:"" };
  draw(); $p("modalBox").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; if(b.dataset.phb){ by=b.dataset.phb; draw() } else if(b.dataset.php){ per=b.dataset.php; draw() } else if(b.dataset.phx){ const h=b.dataset.phx, d=plGone.get(h); if(!d||!canSaveCol("sets")) return; plGone.delete(h); draw(); if(mode==="db"&&!offPut("sets",h,null,d.updatedAt,d,"")) fdb.collection("sets").doc(h).delete().catch(handleWriteErr) } else if(b.dataset.phs){ closeModal(); openSong(b.dataset.phs) } };
}

/* ---------- Метроном ---------- */
const mt={bpm:72,ts:"4/4",on:false,mute:false,ac:null,at:0,k:0,tm:0,sid:"",where:"",tap:[]};
/* 6/8, 9/8, 12/8-д BPM нь гурвалсан цохилт (цэгтэй дөрөвний), бусад /8-д дөрөвний */
function mtPlan(){ const [n,d]=mt.ts.split("/").map(Number), t=d===8&&n>3&&n%3===0; return {n,sec:t?20/mt.bpm:d===8?30/mt.bpm:60/mt.bpm,lv:i=>!i?2:t&&i%3?0:1} }
const mtSheet=()=>$p(mt.where), mtSong=()=>{ if(mt.where!=="lead") return cur.songId; const s=state.sets.get(lead.setId), it=s&&(s.items||[])[lead.idx]; return it?it.songId:"" };
function mtLoad(){ const s=state.songs.get(mt.sid=mtSong()||"")||{}, b=parseInt(s.bpm,10); mt.has=b>=20&&b<=300; if(mt.has) mt.bpm=b; mt.ts=tsOf(s.ts)||"4/4"; mt.k=0; mtPaint() }
function mtOpen(where){
  let b=$p("mt"); if(b&&mt.where===where&&b.isConnected){ mtClose(); return } if(b) mtClose(); mt.where=where; b=document.createElement("div"); b.id="mt"; b.dataset.noi18n="1"; b.className="mt";
  where==="lead"?document.querySelector("#lead .asbar").before(b):$p(where).append(b); mtLoad(); mt.w=setInterval(()=>{ if(!mtSheet().classList.contains("on")) mtClose(); else if((mtSong()||"")!==mt.sid) mtLoad() },400);
  if(where!=="lead"){ /* сүүлийн мөр метрономын ард далдлагдахгүй */ const d=$p(where).querySelector(".body"); mt.pad=()=>{ d.style.paddingBottom=b.isConnected?b.offsetHeight+40+"px":"" }; mt.pad(); addEventListener("resize",mt.pad) }
}
function mtClose(){ mtStop(); clearInterval(mt.w); const b=$p("mt"); if(b) b.remove(); if(mt.pad){ mt.pad(); removeEventListener("resize",mt.pad); mt.pad=null } }
function mtPaint(){
  const b=$p("mt"); if(!b) return; const s=state.songs.get(mt.sid), dirty=s&&mode==="db"&&canEditSongs()&&!offNow()&&(parseInt(s.bpm,10)!==mt.bpm||(tsOf(s.ts)||"4/4")!==mt.ts);
  b.innerHTML=`<div class="mt-d">${[...Array(mtPlan().n)].map((_,i)=>`<i class="l${mtPlan().lv(i)}"></i>`).join("")}<button data-mt="x" class="mt-x" aria-label="${oL("Хаах","Close")}">✕</button></div><div class="mt-r"><button data-mt="go" class="mt-go${mt.on?" on":""}" aria-label="${mt.on?oL("Зогсоох","Stop"):oL("Эхлүүлэх","Start")}">${mt.on?"■":"▶"}</button><button data-mt="-1" aria-label="−1">−</button><b class="mt-v">${mt.bpm}<small>BPM</small></b><button data-mt="1" aria-label="+1">＋</button><button data-mt="tap" class="mt-tap">${oL("Товших","Tap")}</button><select id="mt-ts" aria-label="${oL("Темпер","Time signature")}">${[...new Set([...TS_L,mt.ts])].map(x=>`<option ${x===mt.ts?"selected":""}>${x}</option>`).join("")}</select><button data-mt="mute" aria-label="${oL("Дуу","Sound")}">${mt.mute?"🔇":"🔊"}</button></div>${!mt.has?`<div class="mt-n">${oL("Энэ дуунд BPM бичээгүй байна. Дуугаа тоглуулаад цохилтоор нь «Товших» дарж олно.","This song has no BPM yet. Play it and tap along to find it.")}</div>`:""}${dirty?`<button data-mt="save" class="mt-s">💾 ${oL("Дуунд хадгалах","Save to the song")}: ${mt.bpm} BPM · ${mt.ts}</button>`:""}`;
  if(mt.pad) mt.pad();
}
function mtClick(t,lv){ if(mt.mute) return; const o=mt.ac.createOscillator(), g=mt.ac.createGain(); o.frequency.value=[900,1200,1700][lv]; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime([.18,.5,.9][lv],t+.002); g.gain.exponentialRampToValueAtTime(.0001,t+.05); o.connect(g); g.connect(mt.ac.destination); o.start(t); o.stop(t+.06) }
function mtTick(){ const P=mtPlan(); while(mt.at<mt.ac.currentTime+.15){ const k=mt.k%P.n; mtClick(mt.at,P.lv(k)); setTimeout(()=>{ if(mt.on) document.querySelectorAll("#mt .mt-d i").forEach((x,i)=>x.classList.toggle("on",i===k)) },Math.max(0,(mt.at-mt.ac.currentTime)*1000)); mt.at+=P.sec; mt.k=(k+1)%P.n } }
function mtStart(){ const A=window.AudioContext||window.webkitAudioContext; if(!A) return; mt.ac=mt.ac||new A(); mt.ac.resume(); mt.on=true; mt.k=0; mt.at=mt.ac.currentTime+.08; clearInterval(mt.tm); mt.tm=setInterval(mtTick,30); mtPaint() }
function mtStop(){ mt.on=false; clearInterval(mt.tm); mtPaint() }
const mtSet=n=>{ mt.bpm=Math.max(20,Math.min(300,Math.round(n))); mtPaint() };
function mtTap(){ const t=performance.now(); if(t-(mt.tap[mt.tap.length-1]||0)>2500) mt.tap=[]; mt.tap=[...mt.tap,t].slice(-8); if(mt.tap.length>2) mtSet(6e4*(mt.tap.length-1)/(t-mt.tap[0])) }
async function mtSave(){ const s=structuredClone(state.songs.get(mt.sid)); if(!s) return; s.bpm=String(mt.bpm); s.ts=mt.ts; mt.has=true; await save("songs",mt.sid,s); mtPaint(); toast(oL("Хадгаллаа","Saved")) }

/* ---------- Хоолойн бичлэг ---------- */
const VC=()=>[["Сопрано","Soprano"],["Альт","Alto"],["Тенор","Tenor"],["Басс","Bass"],["Үндсэн ая","Melody"],["2-р хоолой","2nd voice"]], vcT=v=>{ const x=VC().find(a=>a[0]===v); return x?oL(...x):v };
function vcView(s){
  const a=$p("sv-audio"); let b=$p("sv-voices"); if(!b){ b=document.createElement("div"); b.id="sv-voices"; b.dataset.noi18n="1"; a.after(b) }
  const L=mode==="db"&&s&&s.voices||[], k=cur.songId+L.map(x=>x.id+x.v).join(); if(b.dataset.k===k) return; b.dataset.k=k;
  b.innerHTML=L.length?`<div class="chips" style="margin:0 0 6px">${L.map((x,i)=>`<button class="chip" data-vc="${i}">🎤 ${esc(vcT(x.v))}</button>`).join("")}</div><div class="audiobox" id="vc-p" style="display:none"></div>`:"";
}
function vcPlay(i,b){ const s=state.songs.get(cur.songId), x=s&&(s.voices||[])[i]; if(!x) return; document.querySelectorAll("#sv-voices .chip").forEach(c=>c.classList.toggle("on",c===b)); const p=$p("vc-p"); p.style.display=""; playInto(p,x) }
function vcEd(){
  const a=$p("ed-audio"); if(!a) return; let b=$p("ed-voices"); if(!b){ b=document.createElement("div"); b.id="ed-voices"; b.dataset.noi18n="1"; a.after(b) }
  const L=(state.songs.get(editId)||{}).voices||[];
  b.innerHTML=`<label class="f">🎤 ${oL("Хоолой тус бүрийн бичлэг (заавал биш)","Recordings by voice part (optional)")}</label>${L.map((x,i)=>`<div class="audiobox"><b>${esc(vcT(x.v))}</b><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--muted);font-size:13px">${esc(x.name||"")} · ${mb(x.size||0)}</span><button class="btn danger small" type="button" data-vcdel="${i}">${oL("Устгах","Delete")}</button></div>`).join("")}<div class="row" style="gap:8px"><select class="in" id="vc-v" style="flex:1">${VC().map(([v])=>`<option value="${v}">${vcT(v)}</option>`).join("")}</select><label class="btn" style="cursor:pointer;white-space:nowrap">⬆ ${oL("Файл сонгох","Choose file")}<input type="file" accept="audio/*" id="vc-f" hidden></label></div><div id="vc-g" class="help" style="display:none"></div>`;
  $p("vc-f").onchange=e=>{ const f=e.target.files[0], v=$p("vc-v").value; e.target.value=""; if(f) vcAdd(f,v) };
}
async function vcAdd(f,v){
  if(!canEditSongs()||mode!=="db"||offNeed()) return; if(f.size>AUDIO_MAX) return toast(oL("Файл хэт том байна (15 MB хүртэл)","File too large (15 MB max)")); if(!$p("ed-title").value.trim()) return toast(oL("Эхлээд дууны нэрээ бичнэ үү","Enter the song title first"));
  await doAutosave(); await saveChain; const id=editId, g=()=>$p("vc-g"), old=((state.songs.get(id)||{}).voices||[]).find(x=>x.v===v); if(!state.songs.get(id)) return; if(g()) g().style.display="";
  try{ const m=await uploadAudio(f,p=>{ if(g()) g().textContent=oL("Оруулж байна… ","Uploading… ")+Math.round(p*100)+"%" }), s=structuredClone(state.songs.get(id)), O=VC().map(x=>x[0]);
    s.voices=[...(s.voices||[]).filter(x=>x.v!==v),{v,...m}].sort((a,b)=>O.indexOf(a.v)-O.indexOf(b.v)); await save("songs",id,s); if(old) deleteAudio(old); toast(oL("Бичлэг нэмэгдлээ","Recording added")) }
  catch(e){ toast(oL("Оруулж чадсангүй — интернэтээ шалгаад дахин оролдоно уу","Upload failed — check your internet and try again")) }
  if(editId===id) vcEd();
}
function vcDel(i){ const id=editId, x=((state.songs.get(id)||{}).voices||[])[i]; if(!x) return; confirmBox(oL("Бичлэгийг устгах уу?","Delete this recording?"),esc(vcT(x.v)),async()=>{ const s=structuredClone(state.songs.get(id)); s.voices=(s.voices||[]).filter(y=>y.id!==x.id); if(!s.voices.length) delete s.voices; await save("songs",id,s); deleteAudio(x); vcEd() }) }

/* ---------- Нөөц хуулбар (зөвхөн эзэмшигч) ---------- */
const PB_ALL=["songs","sets","groups","members","schedule","editors","team","names","config","requests","shiftReq","feedback","formSub","onboard","talk"];
const PB_BACK=()=>[["songs",oL("Дуу","Songs")],["sets",oL("Жагсаалт","Setlists")],["groups",oL("Багц","Groups")],["members",oL("Гишүүн","Members")],["schedule",oL("Хуваарь","Schedule")]];
const pbRead=async c=>Object.fromEntries((await fdb.collection(c).get({source:"server"})).docs.map(d=>[d.id,d.data()]));
async function pbSave(b){
  if(offNeed()) return; b.disabled=true; const m=$p("pb-m"), o={app:"magtaal",v:1,church:HOST||"",at:new Date().toISOString(),data:{}}, no=[];
  try{ for(const c of PB_ALL){ m.textContent=oL("Татаж байна: ","Reading: ")+c; try{ o.data[c]=await pbRead(c) }catch(e){ if(e&&e.code!=="permission-denied") throw e; no.push(c) } }
    const name="magtaal-nuuts-"+plNow()+".json", f=new Blob([JSON.stringify(o)],{type:"application/json"}), F=new File([f],name,{type:"application/json"});
    m.innerHTML=`✓ ${oL("Бэлэн боллоо","Ready")}: ${Object.keys(o.data.songs||{}).length} ${oL("дуу","songs")}, ${Object.keys(o.data.sets||{}).length} ${oL("жагсаалт","setlists")}, ${mb(f.size)}<br><button class="btn small primary" id="pb-dl" style="margin-top:6px">⬇ ${oL("Файлаа хадгалах","Save the file")}</button>`;
    $p("pb-dl").onclick=async()=>{ let ok=false; if(pnIos()&&navigator.canShare&&navigator.canShare({files:[F]})) try{ await navigator.share({files:[F]}); ok=true }catch(e){ if(e&&e.name==="AbortError") return } if(!ok){ const a=document.createElement("a"); a.href=URL.createObjectURL(f); a.download=name; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),6e4) } try{ localStorage.setItem(PL_BK,plNow()) }catch(e){} };
  }catch(e){ m.textContent=oL("Татаж чадсангүй — интернэтээ шалгаад дахин оролдоно уу","Could not read the data — check your internet and try again") } b.disabled=false;
}
const pbSame=(a,b)=>{ const f=x=>JSON.stringify(x,(k,v)=>k==="updatedAt"||k==="updatedBy"?undefined:v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort((p,q)=>p[0]<q[0]?-1:1)):v); return f(a)===f(b) };
async function pbLoad(file){
  const m=$p("pb-m"); let o; try{ o=JSON.parse(await file.text()) }catch(e){} if(!o||o.app!=="magtaal"||!o.data) return m.textContent=oL("Энэ бол апп-ын нөөц файл биш байна.","This is not a backup file from the app."); if((o.church||"")!==(HOST||"")) return m.textContent=oL("Энэ файл өөр чуулганых байна.","This file belongs to another church."); if(offNeed()) return;
  m.textContent=oL("Тулгаж байна…","Comparing…"); const G=[], C=[]; try{ for(const [c] of PB_BACK()){ const now=await pbRead(c); for(const [id,d] of Object.entries(o.data[c]||{})) !now[id]?G.push([c,id,d]):pbSame(now[id],d)||C.push([c,id,d]) } }catch(e){ return m.textContent=oL("Уншиж чадсангүй","Could not read the data") } m.textContent="";
  const sum=L=>PB_BACK().map(([c,t])=>[t,L.filter(x=>x[0]===c).length]).filter(x=>x[1]).map(x=>x[0]+" "+x[1]).join(", ")||oL("байхгүй","none");
  openModal(`<div data-noi18n><h2>♻️ ${oL("Нөөцөөс сэргээх","Restore from backup")}</h2><div class="help" style="margin:0 0 10px">${oL("Хуулбарын огноо","Backup date")}: <b>${esc(String(o.at||"").slice(0,10))}</b></div><label class="row" style="gap:10px;padding:8px 0"><input type="checkbox" id="pb-g" ${G.length?"checked":"disabled"} style="width:20px;height:20px"><span><b>${oL("Устсаныг буцаах","Bring back what was deleted")}</b><br><small>${sum(G)}</small></span></label><label class="row" style="gap:10px;padding:8px 0"><input type="checkbox" id="pb-c" ${C.length?"":"disabled"} style="width:20px;height:20px"><span><b>${oL("Өөрчлөгдсөнийг хуучнаар нь болгох","Undo changes made since")}</b><br><small>${sum(C)}</small><br><small style="color:#c0392b">${oL("Хуулбарын дараа хийсэн засвар арилна.","Edits made after the backup will be lost.")}</small></span></label><div class="row" style="gap:8px;margin-top:12px"><button class="btn" data-mclose style="flex:1">${oL("Болих","Cancel")}</button><button class="btn primary" id="pb-ok" style="flex:1">${oL("Сэргээх","Restore")}</button></div></div>`);
  $p("pb-ok").onclick=async e=>{ const L=[...($p("pb-g").checked?G:[]),...($p("pb-c").checked?C:[])]; if(!L.length) return; e.target.disabled=true; let n=0, bad=0;
    const put=async([c,id,d])=>{ const r=fdb.collection(c).doc(id), x={...d,updatedAt:Date.now()}; try{ await r.set(x) }catch(z){ if(c==="groups") try{ await r.set({...x,by:myEmail()}); return n++ }catch(y){} bad++; return } n++ };
    for(let i=0;i<L.length;i+=8){ e.target.textContent=Math.round(i/L.length*100)+"%"; await Promise.all(L.slice(i,i+8).map(put)) } closeModal(); toast(oL(n+" зүйл сэргээлээ",n+" restored")+(bad?oL(", "+bad+" болсонгүй",", "+bad+" failed"):"")) };
}
function pbBox(){
  const g=$p("st-guide"); if(!g||mode!=="db"||!isOwner||(typeof hostSuper!=="undefined"&&hostSuper)) return; let at=""; try{ at=localStorage.getItem(PL_BK)||"" }catch(e){}
  g.insertAdjacentHTML("afterend",`<details class="st-ntfy" id="pb-box" data-noi18n><summary>💾 ${oL("Нөөц хуулбар","Backup")}${at?` <span class="st-on">${oL("сүүлд","last")} ${fmtDate(at)}</span>`:""}</summary><div style="margin-top:8px"><div class="help" style="margin:0 0 8px">${oL("Дуу, жагсаалт, гишүүд, хуваарь, маягт бүгдийг нэг файлд хадгална. Аудио бичлэг, гарын авлагын PDF орохгүй. Сард нэг удаа татаж аваарай.","Saves songs, setlists, members, schedule and forms in one file. Recordings and handbook PDFs are not included. Do this once a month.")}<br><b>${oL("Утасны дугаар, хувийн хариулт орсон тул файлыг хүнд бүү өгөөрэй.","It holds phone numbers and private answers, so do not share it.")}</b></div><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn small primary" id="pb-s">⬇ ${oL("Бүгдийг татаж авах","Download everything")}</button><label class="btn small" style="cursor:pointer">♻️ ${oL("Файлаас сэргээх","Restore from a file")}<input type="file" id="pb-f" accept=".json,application/json" hidden></label></div><div id="pb-m" class="help" style="border:0;padding:6px 0 0"></div></div></details>`);
  $p("pb-s").onclick=e=>pbSave(e.currentTarget); $p("pb-f").onchange=e=>{ const f=e.target.files[0]; e.target.value=""; if(f) pbLoad(f) };
}

/* ---------- Апп-тай холбох ---------- */
document.addEventListener("click",e=>{
  const t=e.target, b=t.closest("[data-pl],[data-plset],[data-plsub],[data-mt],[data-vc],[data-vcdel],#pl-hist,#mt-b,#mt-l"); if(!b) return; const D=b.dataset;
  if(b.id==="pl-hist") return plHistOpen(); if(b.id==="mt-b") return mtOpen("songSheet"); if(b.id==="mt-l") return mtOpen("lead");
  if(D.plset) return openSet(D.plset); if(D.plsub){ const [id,i,...n]=D.plsub.split("|"); return plSubAsk(id,+i,n.join("|")) } if(D.vc) return vcPlay(+D.vc,b); if(D.vcdel) return vcDel(+D.vcdel);
  if(D.pl==="pick") return plPickOpen(); if(D.pl==="no"){ try{ localStorage.setItem(PL_ME,"-") }catch(x){} return plCard() }
  if(D.pl==="cant"){ const f=plMine(), d=plDuty(f,plNow())[0]; if(!d) return; const r=((schedDocs.get(d.iso.slice(0,4))||{}).rows||[]).find(f); schedMonth=d.iso.slice(0,7); shiftFor=((r||(typeof frRow==="function"&&frRow(f))||{}).name||"").trim(); schedOpenRequest(); const s=$p("shr-date"); if(s) s.value=d.iso; return }
  if(D.mt==="go") mt.on?mtStop():mtStart(); else if(D.mt==="x") mtClose(); else if(D.mt==="tap") mtTap(); else if(D.mt==="mute"){ mt.mute=!mt.mute; mtPaint() } else if(D.mt==="save") mtSave(); else if(D.mt) mtSet(mt.bpm+ +D.mt);
});
document.addEventListener("change",e=>{ if(e.target.id==="mt-ts"){ mt.ts=e.target.value; mt.k=0; mtPaint() } });
document.addEventListener("visibilitychange",()=>{ if(document.hidden&&mt.on) mtStop() });
function plStart(){
  const $f=offLay; offLay=function(c,m){ const q=$f(c,m); if(c!=="sets") return q; const o=new Map(); plGone.clear(); q.forEach((d,i)=>d&&d.hist?plGone.set(i,d):o.set(i,d)); return o };
  const $r=remove; remove=async function(c,id,no){ const k=c==="sets"&&canSaveCol(c)?plKeep(id,state.sets.get(id)):null; if(k) plPutGone(k); return $r(c,id,no) };
  /* Өнгөрсөн өдрийн жагсаалтыг шинэ долоо хоногт дахин ашиглах: хуучин дуунуудыг нь үлдээнэ */
  const $w=save; save=async function(c,id,d){ if(c==="sets"&&canSaveCol(c)){ const o=serverSets.get(id); if(o&&o.date<plNow()&&Date.now()-(o.updatedAt||0)>432e5&&(o.date!==d.date||plIds(o).join()!==plIds(d).join())) plPutGone(plKeep(id,o)) } return $w(c,id,d) };
  const $u=applyAutoSun; applyAutoSun=function(){ const n=thisSundayIso(); state.sets.forEach((s,id)=>{ if(s&&s.autoSun&&s.date&&s.date<n){ const k=plKeep(id,s); if(k) plRoll.set(...k) } }); $u(); if(plRoll.size) plRollGo() }; setInterval(plRollGo,5000);
  const $t=renderTeam; renderTeam=function(){ $t(); try{ plCard(); plSubPaint(); plLinkPaint(); const s=JSON.stringify([plNm(),plDays()]); if(s!==plSig){ plSig=s; pnSoon() } }catch(e){ console.warn("plus",e) } };
  const $s=saveSched; saveSched=async function(d,yr){ const r=await $s(d,yr); if((yr||"")!=="encounter") plTell(); return r };
  const $v=renderSongView; renderSongView=function(){ $v(); const s=state.songs.get(cur.songId); if(!s) return; vcView(s); const m=$p("sv-meta"); let h=$p("sv-hist"); if(!h){ h=document.createElement("div"); h.id="sv-hist"; h.className="meta"; h.dataset.noi18n="1"; m.after(h) } h.style.display=visSets().length?"":"none"; h.textContent="🕘 "+plHTx(plHist().get(cur.songId)); const x=$p("mt-b"); if(x) x.textContent="♩ "+oL("Метроном","Metronome") };
  const $a=renderEdAudio; renderEdAudio=function(){ $a(); vcEd() };
  const $l=applyLang; applyLang=function(){ $l(); try{ renderTeam() }catch(e){} };
  const $x=renderSets; renderSets=function(){ $x(); try{ $p("pl-hist").style.display=visSets().length?"":"none"; plCard() }catch(e){} };
  const $o=openSettings; openSettings=function(k){ $o(k); try{ pbBox() }catch(e){ console.warn("backup",e) } };
  document.querySelector("#songSheet .tools").insertAdjacentHTML("beforeend",'<button class="btn small" id="mt-b" data-noi18n>♩</button>');
  document.querySelector("#lead .asbar").insertAdjacentHTML("beforeend",'<button class="icon" id="mt-l" data-noi18n aria-label="Metronome" style="font-size:20px">♩</button>');
  $p("selBtn").insertAdjacentHTML("beforebegin",'<button class="icon" id="pl-hist" data-noi18n aria-label="Song history" style="flex:none">🕘</button>');
}
document.head.insertAdjacentHTML("beforeend",`<style>.pl-c{border:1.5px solid var(--accent);background:var(--accent-soft);border-radius:14px;padding:10px 12px;margin:0 0 12px;font-size:14px}.pl-c summary{display:flex;align-items:center;gap:10px;cursor:pointer;list-style:none}.pl-c summary::-webkit-details-marker{display:none}.pl-c small{display:block;color:var(--muted);font-size:12.5px}.pl-c summary b{font-size:16px}.pl-i{font-size:22px}.pl-w{font-size:12.5px;font-weight:700;color:var(--accent);text-align:right;max-width:86px}.pl-c .chip{font-size:12.5px}.pl-s{display:block;width:100%;text-align:left;line-height:1.55;margin-top:10px}.pl-sub{border-top:1px dashed var(--line);margin-top:8px;padding-top:8px}.pl-sub>div+div{margin-top:8px}.pl-sub small{color:var(--muted)}.ph-r{display:flex;width:100%;gap:10px;align-items:baseline;text-align:left;border:0;border-bottom:1px solid var(--line);background:none;padding:9px 2px}.ph-r b{flex:1;font-weight:500}.ph-r small{color:var(--muted);text-align:right;max-width:48%}
.mt{background:#1c1814;color:#f5efe6;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #3a3028;z-index:3}.sheet .mt{position:fixed;left:0;right:0;bottom:0;box-shadow:0 -6px 22px rgba(0,0,0,.25)}.lead .mt{padding-bottom:10px}.mt-r{display:flex;gap:6px;align-items:center;max-width:620px;margin:0 auto}.mt-r button,.mt-r select{height:42px;min-width:36px;flex:1;border:1px solid #3a3028;border-radius:10px;background:#2a2420;color:#f5efe6;font-weight:700;padding:0 4px;font-size:15px}.mt-r select{min-width:56px}.mt-go{font-size:18px!important;background:#b4532a!important}.mt-tap{min-width:62px!important;font-size:13px!important}.mt-v{min-width:44px;text-align:center;font-size:21px;line-height:1}.mt-v small{display:block;font-size:10px;color:#a59a8d;font-weight:500}.mt-x{position:absolute;right:0;top:-8px;width:40px;height:32px;border:0;background:none;color:#cbbfb0;font-size:16px}.mt-d{position:relative;max-width:620px;margin-left:auto;margin-right:auto;display:flex;gap:7px;justify-content:center;height:16px;align-items:center;margin-bottom:10px}.mt-d i{width:9px;height:9px;border-radius:50%;background:#4a4038}.mt-d i.l0{width:6px;height:6px}.mt-d i.l2{width:12px;height:12px}.mt-d i.on{background:#f0a070;box-shadow:0 0 10px #f0a070}.mt-n{font-size:12.5px;color:#cbbfb0;margin:8px auto 0;max-width:620px;line-height:1.4}.mt-s{display:block;width:100%;max-width:620px;margin:8px auto 0;height:38px;border:1px solid #f0a070;border-radius:10px;background:none;color:#f0a070;font-weight:600}</style>`);
