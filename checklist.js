/* ✅ Бэлтгэлийн checklist: хуваарийн хэсэгт, «Ээлжийн хүсэлтүүд»-ийн яг дээр.
   Хүн бүр дараагийн үйлчлэх өдрийнхөө үүргийн дагуу харна. Тэмдэглэгээ өдөр бүрд тусдаа: утсанд,
   мөн checks/{өдөр_gmail} {date,by,names[],done[],at} дотор. Эзэмшигч ба түүний зөвшөөрсөн хүн (perm.r_chk) бүгдийнхийг «Багийн бэлтгэл» хэсгээс харна, бусад нь зөвхөн өөрийнхийгөө.
   Үүрэг бүрийн жагсаалтыг гарчиг дээр нь дарж нууна (тухайн өдөрт л; дараагийн өдөр дахин бүгд нээлттэй).
   Хуваарь засах эрхтэй хүн жагсаалтыг өөрчилбөл schedule/checklist {lists:{үүрэг:[мөр…]}} дотор хадгалагдана.
   Ням гараг, онцгой өдрийн 09:00-ийн мэдэгдлийг илгээгч (Supabase «push» → check) явуулна */
(()=>{
const LS="magtaal-chk|"+HOST, E=i=>document.getElementById(i);
const T={
all:["🙏","Бүгд","Everyone",[
  ["Жагсаалтаа нээж, дуунуудын ая, дарааллыг шалгасан","Checked the setlist: keys and order"],
  ["Ус бэлдсэн","Water is ready"],
  ["Утсаа дуугүй болгосон","Phone is on silent"],
  ["Багтайгаа хамт залбирсан","Prayed with the team"]]],
lead:["🎤","Удирдагч","Leader",[
  ["Дууны дараалал, аяыг багтайгаа тохирсон","Agreed the order and keys with the team"],
  ["Эхлэх, давтах, төгсгөх дохиогоо тохирсон","Agreed the cues for starting, repeating and ending"],
  ["Дуу хооронд хэлэх үг, эшлэлээ бэлдсэн","Words and Scripture between songs are ready"],
  ["Микрофон, чихний монитор бэлэн","Microphone and in-ear monitor are ready"],
  ["Дэлгэц дээрх дууны үг жагсаалттай таарч байгаа","Lyrics on the screen match the setlist"]]],
voc:["🎙","Vocal","Vocal",[
  ["Хоолойгоо халаасан","Voice is warmed up"],
  ["Микрофон ажиллаж байгаа, зай нь хангалттай","Microphone works and its battery is fine"],
  ["Чихний монитор бэлэн, өөрийгөө сонсож байгаа","In-ear monitor is ready and I can hear myself"],
  ["Дууны үг, өөрийн хоолойн хэсгийг давтсан","Went over the lyrics and my part"]]],
key:["🎹","Keyboard","Keyboard",[
  ["Тэжээл, кабель холбогдсон, дуу гарч байгаа","Power and cables are connected, sound comes through"],
  ["Дуу бүрийн өнгө (piano, pad) бэлэн","Sounds for each song (piano, pad) are ready"],
  ["Transpose 0 дээр байгаа","Transpose is at 0"],
  ["Дөрөө (sustain) ажиллаж байгаа","Sustain pedal works"],
  ["Чихний монитор бэлэн, өөрийгөө сонсож байгаа","In-ear monitor is ready and I can hear myself"],
  ["Гараа угаасан","Washed my hands"]]],
gtr:["🎸","Guitar","Guitar",[
  ["Гитараа хөглөсөн","Guitar is tuned"],
  ["Кабель, холболт бэлэн, дуу гарч байгаа","Cables are connected, sound comes through"],
  ["Гитар, педалийн зай, тэжээл хангалттай","Guitar and pedal batteries or power are fine"],
  ["Медиатор, капо, нөөц чавхдас бэлэн","Picks, capo and spare strings are ready"],
  ["Чихний монитор бэлэн, өөрийгөө сонсож байгаа","In-ear monitor is ready and I can hear myself"],
  ["Гараа угаасан","Washed my hands"]]],
solo:["🎸","Solo","Solo",[
  ["Гитараа хөглөсөн","Guitar is tuned"],
  ["Кабель, холболт бэлэн, дуу гарч байгаа","Cables are connected, sound comes through"],
  ["Педаль, эффектийн тэжээл болон дуу бүрийн өнгө бэлэн","Pedal power and the tone for each song are ready"],
  ["Соло тоглох үеийн дууны түвшнээ шалгасан","Checked my level for solo parts"],
  ["Медиатор, нөөц чавхдас бэлэн","Picks and spare strings are ready"],
  ["Чихний монитор бэлэн, өөрийгөө сонсож байгаа","In-ear monitor is ready and I can hear myself"],
  ["Гараа угаасан","Washed my hands"]]],
bass:["🎸","Bass","Bass",[
  ["Бассаа хөглөсөн","Bass is tuned"],
  ["Кабель, холболт бэлэн, дуу гарч байгаа","Cables are connected, sound comes through"],
  ["Бассын зай хангалттай","Bass battery is fine"],
  ["Эхлэл, зогсолтоо бөмбөрчинтэй тохирсон","Agreed starts and stops with the drummer"],
  ["Чихний монитор бэлэн, өөрийгөө сонсож байгаа","In-ear monitor is ready and I can hear myself"],
  ["Гараа угаасан","Washed my hands"]]],
drum:["🥁","Drum","Drum",[
  ["Сандал, бөмбөр, тавгаа өөртөө тааруулсан","Seat, drums and cymbals are set for me"],
  ["Дөрөө, бэхэлгээнүүд чанга","Pedals and stands are tight"],
  ["Савх, нөөц савх бэлэн","Sticks and a spare pair are ready"],
  ["Дуу бүрийн хэмнэлийг (BPM) шалгасан","Checked the tempo (BPM) of each song"],
  ["Микрофонууд байрандаа, дуу авиатай шалгасан","Microphones are in place and checked with sound"],
  ["Чихний монитор бэлэн, өөрийгөө сонсож байгаа","In-ear monitor is ready and I can hear myself"],
  ["Гараа угаасан","Washed my hands"]]],
mix:["🎚","Sound Mixing","Sound Mixing",[
  ["9:00-өөс өмнө X32, чанга яригчдыг асаасан","X32 and speakers are on before 9:00"],
  ["Өнөөдрийн тохиргоо (scene) ачаалсан","Today's scene is loaded"],
  ["Суваг бүрийг нэг нэгээр нь шалгасан","Checked every channel one by one"],
  ["Микрофонуудын зай хангалттай","Microphone batteries are fine"],
  ["Хүн бүрийн чихний монитор ажиллаж байгаа","Everyone's in-ear monitor works"],
  ["Мөргөлийн өмнөх залбирлын хөгжим бэлэн","Prayer music before the service is ready"]]]};
const docs=()=>HOST?hostAll:schedDocs, saved=()=>(docs().get("checklist")||{}).lists||{};
const items=k=>{ const c=saved()[k]; return Array.isArray(c)?c.map(x=>String(x)):((T[k]||[])[3]||[]).map(x=>oL(x[0],x[1])) };
/* Тэмдэглэгээний түлхүүр: анхны мөр бол дугаар (хэл солиход хэвээр), өөрчилсөн мөр бол бичвэр нь */
const key=(k,i,t)=>k+"|"+(Array.isArray(saved()[k])?t:"#"+i);
const label=(k,role)=>T[k]?T[k][0]+" "+oL(T[k][1],T[k][2]):(SCH_MEDIA.test(role||k)?"🎬 ":"🎵 ")+(role||k);
let all=null; const load=()=>{ if(!all){ try{ all=JSON.parse(localStorage.getItem(LS))||{} }catch(e){ all={} } } return all };
function mark(iso,id,on){ const A=load(), d=A[iso]=A[iso]||{}; on?d[id]=1:delete d[id]; const K=Object.keys(A).sort(); while(K.length>6) delete A[K.shift()]; try{ localStorage.setItem(LS,JSON.stringify(A)) }catch(e){} }
/* Тухайн өдөр хэн ямар үүрэгтэй вэ: үүрэг → {нэрс, role} */
function onDay0(iso){
  const yr=iso.slice(0,4), D=schedDocs.get(yr), M=new Map(); if(!D) return M; const add=(k,r)=>{ const o=M.get(k)||{role:r.role||"",who:[],rows:[]}, n=(r.name||"").trim(); if(n&&!o.who.includes(n)) o.who.push(n); o.rows.push(r); M.set(k,o) };
  for(const r of D.rows||[]){ if(sndRest(D,(r.name||"").trim(),yr).includes(+iso.slice(5,7))) continue; const v=plGet(D,iso,r.id); if(!v) continue; if(v==="L") add("lead",r); const k=plInst(r.role); if(k&&k!=="lead") add(k,r) }
  return M;
}
/* Баасан гарагийн баг, медиа (fri.js) ч орно. Медиа мөргөл бүрээрээ биш, нэг жагсаалттай */
const mdK=()=>{ for(const [y,D] of schedDocs) if(/^\d{4}$/.test(y)) for(const r of D.rows||[]) if(SCH_MEDIA.test(r.role||"")) return plInst(r.role); return "медиа" };
function onDay(iso){ const M=new Map(); for(const [k,o] of ckApi.onDay(iso)){ const md=/^md(fri$|\d|s)/.test(k), q=md?mdK():k, x=M.get(q); if(!x) M.set(q,{role:md?oL("Медиа","Media"):o.role,who:[...o.who],rows:[...o.rows]}); else { o.who.forEach(n=>{ if(!x.who.includes(n)) x.who.push(n) }); x.rows.push(...o.rows) } } return M }
function nextDay(){ const t=plNow(); let ym=t.slice(0,7); for(let i=0;i<3;i++,ym=schedShift(ym,1)){ const D=schedDocs.get(ym.slice(0,4)); if(!D||!(D.rows||[]).length) continue; const c=schedCols(ym,D).find(x=>x.iso.slice(0,7)===ym&&x.iso>=t); if(c) return c.iso } return "" }
const ORD=["lead","voc","key","gtr","solo","bass","drum","mix"], sortK=L=>L.sort((a,b)=>(ORD.indexOf(a)+99)%99-(ORD.indexOf(b)+99)%99);
/* ---- Санд хадгалах, хянах ---- */
const HID="-h|", doneOf=iso=>Object.keys(load()[iso]||{}).filter(x=>!x.startsWith(HID)).slice(0,120), boss=()=>mode==="db"&&!!fdb&&!hostSuper&&perm("r_chk"), seers=()=>[...state.editors.values()].filter(x=>permOf(x.perm).r_chk).length;
let mySig="", myUn=null, noPut=false, bossSig="", bossUn=null, seen=[];
function put(iso,who){ if(mode!=="db"||!fdb||!isEditor||noPut) return; const em=myEmail(), N=[...new Set([...onDay(iso)].flatMap(([,o])=>o.rows.filter(who).map(r=>low(r.name))))].slice(0,6);
  return fdb.collection("checks").doc(iso+"_"+em).set({date:iso,by:em,names:N,done:doneOf(iso),at:Date.now()}).catch(e=>{ if(e&&e.code==="permission-denied") noPut=true }) }
function watch(m,who,crew){
  const a=mode==="db"&&fdb&&isEditor&&m?m.iso+"_"+myEmail():"";
  if(a!==mySig){ mySig=a; if(myUn) myUn(); myUn=null; noPut=false; if(a) myUn=fdb.collection("checks").doc(a).onSnapshot(q=>{ if(q.metadata.hasPendingWrites) return; const now=doneOf(m.iso);
    if(!q.exists){ if(!q.metadata.fromCache&&now.length) put(m.iso,plMine()||who); return }
    const D=q.data().done||[]; if(D.length===now.length&&D.every(x=>now.includes(x))) return; now.forEach(x=>mark(m.iso,x,false)); D.forEach(x=>mark(m.iso,x,true)); paint() },()=>{}) }
  const b=boss()&&crew?crew:""; if(b!==bossSig){ bossSig=b; if(bossUn) bossUn(); bossUn=null; seen=[]; if(b) bossUn=fdb.collection("checks").where("date","==",b).onSnapshot(q=>{ seen=q.docs.map(d=>d.data()); paint() },()=>{}) }
}
/* Хамгийн ойрын, хүн томилогдсон өдөр ба түүний хүмүүс */
function crewDay(){ const t=plNow(); let ym=t.slice(0,7); for(let i=0;i<3;i++,ym=schedShift(ym,1)){ const D=schedDocs.get(ym.slice(0,4)); if(!D||!(D.rows||[]).length) continue; for(const c of schedCols(ym,D)) if(c.iso.slice(0,7)===ym&&c.iso>=t&&onDay(c.iso).size) return c.iso } return "" }
function crew(iso){
  const M=onDay(iso), P=new Map(); for(const k of sortK([...M.keys()])) for(const r of M.get(k).rows){ const n=(r.name||"").trim(); if(!n) continue; const id=r.mid||low(n), o=P.get(id)||{name:n,names:new Set(),ks:[]}; o.names.add(low(n)); if(!o.ks.includes(k)) o.ks.push(k); P.set(id,o) }
  return [...P.values()].map(o=>{ const d=seen.filter(x=>(x.names||[]).some(n=>o.names.has(n))).sort((a,b)=>(b.at||0)-(a.at||0))[0], S=new Set(d?d.done:[]), G=[...o.ks,"all"].map(k=>[k,items(k).map((t,i)=>[t,S.has(key(k,i,t))])]), A=G.flatMap(x=>x[1]); return {...o,G,come:S.has("go|yes"),cant:shiftReqs.some(r=>r.date===iso&&r.status==="cant"&&r.state!=="rejected"&&o.names.has(low(r.name))),role:k=>label(k,(M.get(k)||{}).role),n:A.length,ok:A.filter(x=>x[1]).length} });
}
let bOpen=true; const bSub=new Set();
function bossHtml(iso){
  if(!iso) return ""; const ns=isOwner?seers():0, L=crew(iso), full=L.filter(x=>x.ok===x.n).length, cm=L.filter(x=>x.come&&!x.cant).length;
  return `<details class="ck-b" id="ck-b" ${bOpen?"open":""}><summary><span>👥 <b>${oL("Багийн бэлтгэл","Team readiness")}</b><small>${plMD(iso)}, ${plDay(iso)} · ${!isOwner?oL("ахлагчийн зөвшөөрсөн хүн харна","for people your leader allows"):ns?oL(`танд ба ${ns} хүнд харагдана`,`you and ${ns} more see this`):oL("зөвхөн танд харагдана","only you see this")}</small></span><span class="ck-n${full===L.length?" ok":""}">${full}/${L.length} ${oL("бэлэн","ready")}</span></summary><p class="ck-cm">🙋 ${oL("Ирнэ гэж баталсан","Confirmed they are coming")}: <b>${cm}/${L.length}</b></p>
    ${L.map(x=>`<details data-ckb="${esc(low(x.name))}" ${bSub.has(low(x.name))?"open":""}><summary><span><b>${esc(x.name)}</b><small>${esc(x.ks.map(x.role).join(", "))} · ${x.cant?`<u class="no">✕ ${oL("Ирж чадахгүй","Cannot come")}</u>`:x.come?`<u>✓ ${oL("Ирнэ","Coming")}</u>`:oL("хариу өгөөгүй","no answer yet")}</small></span>${x.ok===x.n?`<span class="ck-n ok">✓ ${oL("Бэлэн","Ready")}</span>`:x.ok?`<span class="ck-n">${x.ok}/${x.n}</span>`:`<span class="ck-n no">${oL("Эхлээгүй","Not started")}</span>`}</summary>${x.G.map(([k,I])=>`<div class="ck-h">${esc(x.role(k))}</div><ul>${I.map(([t,y])=>`<li class="${y?"y":""}"><span>${y?"✅":"⬜"}</span><span>${esc(t)}</span></li>`).join("")}</ul>`).join("")}</details>`).join("")}${isOwner?`<button class="btn small" id="ck-see" style="margin-top:6px">👁 ${oL("Хэн харах вэ","Who can see this")}: <b>${ns?ns+" "+oL("хүн","people"):oL("Зөвхөн та","Only you")}</b> ▾</button>`:""}</details>`;
}
let open=true, oth=false; const sub=new Set();
function html(){
  const who=plMine(), mine=who?plDuty(who,plNow())[0]:null, iso=mine?mine.iso:nextDay(), can=canEditSched(); if(!iso) return "";
  const M=onDay(iso), sp=((schedDocs.get(iso.slice(0,4))||{}).special||{})[iso]||(mine&&mine.sp?{name:mine.sp}:null), my=mine?sortK([...M].filter(([,o])=>o.rows.some(who)).map(([k])=>k)):[], d=load()[iso]||{};
  const G=my.length?[...my.filter(k=>items(k).length),"all"]:[], n=G.reduce((s,k)=>s+items(k).length,0), ok=G.reduce((s,k)=>s+items(k).filter((t,i)=>d[key(k,i,t)]).length,0);
  const list=k=>`<details class="ck-g" data-ckg="${esc(k)}" ${d[HID+k]?"":"open"}><summary class="ck-h"><span>${esc(label(k,(M.get(k)||{}).role))}</span><i>${items(k).filter((t,i)=>d[key(k,i,t)]).length}/${items(k).length}</i></summary>${items(k).map((t,i)=>{ const id=key(k,i,t); return `<label class="fm-ck"><input type="checkbox" data-ck="${esc(id)}" ${d[id]?"checked":""}> <span>${esc(t)}</span></label>` }).join("")}</details>`;
  const R=sortK([...new Set([...M.keys()])]).filter(k=>!my.includes(k)); if(!my.length) R.push("all");
  const view=k=>{ const o=M.get(k)||{who:[]}; return `<details data-cks="${esc(k)}" ${sub.has(k)?"open":""}><summary>${esc(label(k,o.role))}${o.who.length?` <small>${esc(o.who.join(", "))}</small>`:""}</summary><ul>${items(k).map(t=>`<li>${esc(t)}</li>`).join("")}</ul></details>` };
  return `<details id="ck-d" ${open?"open":""}><summary><span>✅ <b>${oL("Бэлтгэлийн checklist","Preparation checklist")}</b><small>${plMD(iso)}, ${plDay(iso)}${sp?" · "+esc(tr(sp.name||"")):""} · ${plWhen(iso)}</small></span>${n?`<span class="ck-n${ok===n?" ok":""}">${ok}/${n}</span>`:""}</summary>
    ${my.length?G.map(list).join("")+`<div class="ck-ok" ${ok===n?"":"hidden"}>🎉 ${oL("Бүгд бэлэн! ЭЗЭН үйлчлэлийг тань ерөөг.","All set! May the LORD bless your service.")}</div>${mode==="db"&&isEditor&&!isOwner?`<div class="help" style="margin-top:8px">${oL("Гарчиг дээр дарвал жагсаалт нуугдаж, гарна. Тэмдэглэсэн зүйлийг тань багийн ахлагч болон түүний зөвшөөрсөн хүн харна.","Tap a heading to hide or show its list. The team leader and people they allow can see what you tick.")}</div>`:""}`:who?`<div class="help">${oL("Хуваарьт танд үйлчлэх өдөр алга. Доорх нь дараагийн өдрийн жагсаалт.","You have no serving day on the schedule. Below are the lists for the next one.")}</div>`:`<div class="help">${mode==="db"&&!me?oL("Нэвтэрвэл өөрийн үүргийн checklist гарна.","Sign in to get the checklist for your role."):oL("Таны хаяг хуваарьтай холбогдоогүй байна. Хуваарьт үйлчилдэг бол ахлагчдаа хэлээрэй.","Your account is not linked to the schedule. If you serve, tell your leader.")}</div>`}
    ${boss()?bossHtml(crewDay()):""}
    ${R.length?`<details class="ck-o" id="ck-o" ${oth||!my.length?"open":""}><summary>${my.length?oL("Бусад үүргийн checklist","Checklists for other roles"):oL("Үүрэг тус бүрийн checklist","Checklist for each role")}</summary>${R.map(view).join("")}</details>`:""}
    ${can?`<button class="btn small" id="ck-ed" style="margin-top:10px">✎ ${oL("Checklist засах","Edit checklists")}</button>`:""}</details>`;
}
function paint(){
  const L=E("teamlist"); if(!L) return; const old=E("ck-box"); if(old) old.remove(); if(mode==="loading"||!canSee("sched")||!schedDocs.size) return;
  const r=L.querySelector(".sched .shreq"), S=r?r.closest(".sched"):L.querySelector(".sched"); if(!S) return; const who=plMine(), m=who&&plDuty(who,plNow())[0]; watch(m,who,boss()?crewDay():""); const h=html(); if(!h) return;
  const b=document.createElement("div"); b.id="ck-box"; b.dataset.noi18n="1"; b.innerHTML=h; r?r.before(b):S.append(b);
  E("ck-d").ontoggle=e=>{ if(e.target===E("ck-d")) open=e.target.open }; if(E("ck-o")) E("ck-o").addEventListener("toggle",e=>{ if(e.target.id==="ck-o"&&m) oth=e.target.open });
  b.querySelectorAll("[data-cks]").forEach(x=>x.addEventListener("toggle",()=>x.open?sub.add(x.dataset.cks):sub.delete(x.dataset.cks)));
  if(E("ck-b")) E("ck-b").addEventListener("toggle",e=>{ if(e.target.id==="ck-b") bOpen=e.target.open });
  b.querySelectorAll("[data-ckb]").forEach(x=>x.addEventListener("toggle",()=>x.open?bSub.add(x.dataset.ckb):bSub.delete(x.dataset.ckb)));
  if(m) b.querySelectorAll("[data-ckg]").forEach(x=>x.addEventListener("toggle",()=>mark(m.iso,HID+x.dataset.ckg,!x.open)));
  b.addEventListener("change",e=>{ const c=e.target.closest("[data-ck]"); if(!c||!m) return; mark(m.iso,c.dataset.ck,c.checked); put(m.iso,who); const g=c.closest("[data-ckg]"), I=[...g.querySelectorAll("[data-ck]")]; g.querySelector(".ck-h i").textContent=I.filter(x=>x.checked).length+"/"+I.length; const A=[...b.querySelectorAll("[data-ck]")], k=A.filter(x=>x.checked).length, N=b.querySelector(".ck-n"); N.textContent=k+"/"+A.length; N.classList.toggle("ok",k===A.length); b.querySelector(".ck-ok").hidden=k!==A.length });
  if(E("ck-ed")) E("ck-ed").onclick=edit; if(E("ck-see")) E("ck-see").onclick=()=>openRgRead("r_chk",true);
}
function edit(){
  if(offNeed()) return; const L=structuredClone(saved()), extra=new Map(); [...schedDocs].filter(([k])=>/^\d{4}$/.test(k)).forEach(([,D])=>(D.rows||[]).forEach(r=>{ const k=plInst(r.role); if(k&&!T[k]) extra.set(k,r.role) })); if(typeof mdOn==="function"&&!extra.has(mdK())) extra.set(mdK(),oL("Медиа","Media")); const K=[...ORD,...extra.keys(),"all"]; let cur=K[0];
  openModal(`<div data-noi18n><h2>✎ ${oL("Checklist засах","Edit checklists")}</h2><div class="chips" id="ck-r">${K.map(k=>`<button class="chip" data-ckr="${esc(k)}">${esc(label(k,extra.get(k)))}</button>`).join("")}</div>
    <div class="help" style="margin:10px 0 6px">${oL("Мөр бүрд нэг зүйл бичнэ. Хадгалахад бүх хүнд өөрчлөгдөнө.","Write one item per line. Saving changes it for everyone.")}</div><textarea class="in" id="ck-t" rows="9" maxlength="2400" style="width:100%;font-family:inherit;min-height:220px"></textarea>
    <button class="btn ghost small" id="ck-def" style="margin-top:6px">↺ ${oL("Анхны жагсаалт руу буцаах","Back to the original list")}</button>
    <div class="row" style="gap:8px;margin-top:14px"><button class="btn" data-mclose style="flex:1">${oL("Болих","Cancel")}</button><button class="btn primary" id="ck-save" style="flex:1">${oL("Хадгалах","Save")}</button></div></div>`);
  const ta=E("ck-t"), base=k=>((T[k]||[])[3]||[]).map(x=>oL(x[0],x[1])), show=()=>{ ta.value=(Array.isArray(L[cur])?L[cur]:base(cur)).join("\n"); document.querySelectorAll("[data-ckr]").forEach(b=>b.classList.toggle("on",b.dataset.ckr===cur)) };
  const keep=()=>{ const v=[...new Set(ta.value.split("\n").map(x=>x.replace(/^\s*[-•*✓☐]\s*/,"").trim().slice(0,140)).filter(Boolean))].slice(0,20); if(v.join("\n")===base(cur).join("\n")) delete L[cur]; else L[cur]=v }; show();
  E("ck-r").onclick=e=>{ const b=e.target.closest("[data-ckr]"); if(b){ keep(); cur=b.dataset.ckr; show() } }; E("ck-def").onclick=()=>{ delete L[cur]; show() };
  E("ck-save").onclick=async()=>{ keep(); closeModal(); await saveSched({lists:L},"checklist"); toast(oL("Хадгаллаа","Saved")) };
}
/* Нүүр хуудсанд (home.js): тухайн өдрийн баг, миний бэлтгэлийн явц */ window.ckApi={onDay:onDay0,nextDay:crewDay,mine:()=>{ const who=plMine(), m=who&&plDuty(who,plNow())[0]; if(!m) return null; const d=load()[m.iso]||{}, my=sortK([...onDay(m.iso)].filter(([,o])=>o.rows.some(who)).map(([k])=>k)), L=[...my,"all"].flatMap(k=>items(k).map((t,i)=>[t,!!d[key(k,i,t)]])); const I=my.length?[...my,"all"].flatMap(k=>items(k).map((t,i)=>{ const id=key(k,i,t); return {id,t,ok:!!d[id]} })):[]; return {iso:m.iso,items:I,n:my.length?L.length:0,ok:L.filter(x=>x[1]).length,next:(L.find(x=>!x[1])||[""])[0]} },
  /* «Ирнэ» (go|yes), сонссон дуу (s|дууны id) ч энэ өдрийн тэмдэглэгээтэй хамт хадгалагдана. Буцаах утга: санд очсон эсэх */
  can:()=>mode==="db"&&!!fdb&&isEditor&&!noPut, has:(iso,id)=>!!(load()[iso]||{})[id], set:async(iso,id,on)=>{ mark(iso,id,on); const w=plMine(); let late=false; /* интернэтгүй үед Firestore хариугаа хүлээгээд гацдаг тул удаан хүлээхгүй */ if(w) await Promise.race([Promise.resolve(put(iso,w)),new Promise(r=>setTimeout(()=>{ late=true; r() },2500))]); return ckApi.can()&&(late?"late":true) }}; window.ckShow=()=>{ open=true; paint(); return !!E("ck-box") };
document.head.insertAdjacentHTML("beforeend",`<style>.ck-cm{margin:10px 0 0;font-size:14.5px}.ck-b u{text-decoration:none;color:var(--ok);font-weight:600}.ck-b u.no{color:#c0392b}[data-dark] .ck-b u{color:#6fd3a0}[data-dark] .ck-b u.no{color:#ff9c8f}#ck-box{margin-top:14px;border-top:1px dashed var(--line);padding-top:12px}#ck-box summary{cursor:pointer}#ck-d>summary{display:flex;align-items:center;gap:10px;list-style:none}#ck-d>summary::-webkit-details-marker{display:none}#ck-d>summary>span:first-child{flex:1}#ck-d>summary small{display:block;color:var(--muted);font-size:12.5px;margin-top:2px}.ck-n{background:var(--accent-soft);color:var(--accent);font-weight:700;border-radius:999px;padding:4px 11px;font-size:14px}.ck-n.ok{background:var(--ok);color:#fff}.ck-h{font-weight:700;margin:12px 0 2px;font-size:14px}summary.ck-h{display:flex;align-items:center;gap:8px;list-style:none;margin:8px 0 0;padding:8px 0;font-size:15px}summary.ck-h::-webkit-details-marker{display:none}summary.ck-h span{flex:1}summary.ck-h i{font-style:normal;font-weight:600;color:var(--muted);font-size:13px}summary.ck-h::after{content:"▸";color:var(--muted);font-size:17px;line-height:1}[open]>summary.ck-h::after{transform:rotate(90deg)}.ck-n{white-space:nowrap}.ck-n.no{background:none;color:var(--muted);border:1px solid var(--line);font-weight:500}.ck-b{margin-top:16px;border:1px solid var(--line);border-radius:14px;padding:10px 12px}.ck-b summary{display:flex;align-items:center;gap:10px;list-style:none}.ck-b summary::-webkit-details-marker{display:none}.ck-b summary>span:first-child{flex:1;min-width:0}.ck-b small{display:block;color:var(--muted);font-size:12.5px;margin-top:2px}.ck-b details{border-top:1px solid var(--line);padding:9px 0;margin-top:9px}.ck-b details+details{margin-top:0}.ck-b ul{list-style:none;margin:4px 0 6px;padding:0;line-height:1.55;font-size:14px}.ck-b li{display:flex;gap:8px;margin:4px 0}.ck-b li.y{color:var(--muted)}.ck-g .fm-ck{border-bottom:1px solid var(--line)}.ck-g .fm-ck:last-child{border-bottom:0}.ck-g .fm-ck:has(:checked) span{color:var(--muted);text-decoration:line-through}.ck-ok{margin-top:10px;font-weight:700;color:var(--ok)}.ck-o{margin-top:12px}.ck-o>summary{font-size:13.5px;color:var(--muted);padding:6px 0}.ck-o details{border-top:1px solid var(--line);padding:9px 2px}.ck-o details summary{font-weight:600;font-size:14px}.ck-o details small{color:var(--muted);font-weight:400}.ck-o ul{margin:6px 0 2px;padding-left:22px;line-height:1.6;font-size:14px}</style>`);
document.addEventListener("DOMContentLoaded",()=>{ const o=renderTeam; renderTeam=function(){ o(); try{ paint() }catch(e){ console.warn("checklist",e) } } });
})();
