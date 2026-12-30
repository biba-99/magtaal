/* ✅ Бэлтгэлийн checklist: хуваарийн хэсэгт, «Ээлжийн хүсэлтүүд»-ийн яг дээр.
   Хүн бүр дараагийн үйлчлэх өдрийнхөө үүргийн дагуу харна. Тэмдэглэгээ зөвхөн тухайн утсанд, өдөр бүрд тусдаа.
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
  ["Чихний монитор бэлэн, өөрийгөө сонсож байгаа","In-ear monitor is ready and I can hear myself"]]],
gtr:["🎸","Guitar","Guitar",[
  ["Гитараа хөглөсөн","Guitar is tuned"],
  ["Кабель, холболт бэлэн, дуу гарч байгаа","Cables are connected, sound comes through"],
  ["Гитар, педалийн зай, тэжээл хангалттай","Guitar and pedal batteries or power are fine"],
  ["Медиатор, капо, нөөц чавхдас бэлэн","Picks, capo and spare strings are ready"],
  ["Чихний монитор бэлэн, өөрийгөө сонсож байгаа","In-ear monitor is ready and I can hear myself"]]],
solo:["🎸","Solo","Solo",[
  ["Гитараа хөглөсөн","Guitar is tuned"],
  ["Кабель, холболт бэлэн, дуу гарч байгаа","Cables are connected, sound comes through"],
  ["Педаль, эффектийн тэжээл болон дуу бүрийн өнгө бэлэн","Pedal power and the tone for each song are ready"],
  ["Соло тоглох үеийн дууны түвшнээ шалгасан","Checked my level for solo parts"],
  ["Медиатор, нөөц чавхдас бэлэн","Picks and spare strings are ready"],
  ["Чихний монитор бэлэн, өөрийгөө сонсож байгаа","In-ear monitor is ready and I can hear myself"]]],
bass:["🎸","Bass","Bass",[
  ["Бассаа хөглөсөн","Bass is tuned"],
  ["Кабель, холболт бэлэн, дуу гарч байгаа","Cables are connected, sound comes through"],
  ["Бассын зай хангалттай","Bass battery is fine"],
  ["Эхлэл, зогсолтоо бөмбөрчинтэй тохирсон","Agreed starts and stops with the drummer"],
  ["Чихний монитор бэлэн, өөрийгөө сонсож байгаа","In-ear monitor is ready and I can hear myself"]]],
drum:["🥁","Drum","Drum",[
  ["Сандал, бөмбөр, тавгаа өөртөө тааруулсан","Seat, drums and cymbals are set for me"],
  ["Дөрөө, бэхэлгээнүүд чанга","Pedals and stands are tight"],
  ["Савх, нөөц савх бэлэн","Sticks and a spare pair are ready"],
  ["Дуу бүрийн хэмнэлийг (BPM) шалгасан","Checked the tempo (BPM) of each song"],
  ["Микрофонууд байрандаа, дуу авиатай шалгасан","Microphones are in place and checked with sound"],
  ["Чихний монитор бэлэн, өөрийгөө сонсож байгаа","In-ear monitor is ready and I can hear myself"]]],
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
const label=(k,role)=>T[k]?T[k][0]+" "+oL(T[k][1],T[k][2]):"🎵 "+(role||k);
let all=null; const load=()=>{ if(!all){ try{ all=JSON.parse(localStorage.getItem(LS))||{} }catch(e){ all={} } } return all };
function mark(iso,id,on){ const A=load(), d=A[iso]=A[iso]||{}; on?d[id]=1:delete d[id]; const K=Object.keys(A).sort(); while(K.length>6) delete A[K.shift()]; try{ localStorage.setItem(LS,JSON.stringify(A)) }catch(e){} }
/* Тухайн өдөр хэн ямар үүрэгтэй вэ: үүрэг → {нэрс, role} */
function onDay(iso){
  const yr=iso.slice(0,4), D=schedDocs.get(yr), M=new Map(); if(!D) return M; const add=(k,r)=>{ const o=M.get(k)||{role:r.role||"",who:[],rows:[]}, n=(r.name||"").trim(); if(n&&!o.who.includes(n)) o.who.push(n); o.rows.push(r); M.set(k,o) };
  for(const r of D.rows||[]){ if(sndRest(D,(r.name||"").trim(),yr).includes(+iso.slice(5,7))) continue; const v=plGet(D,iso,r.id); if(!v) continue; if(v==="L") add("lead",r); const k=plInst(r.role); if(k&&k!=="lead") add(k,r) }
  return M;
}
function nextDay(){ const t=plNow(); let ym=t.slice(0,7); for(let i=0;i<3;i++,ym=schedShift(ym,1)){ const D=schedDocs.get(ym.slice(0,4)); if(!D||!(D.rows||[]).length) continue; const c=schedCols(ym,D).find(x=>x.iso.slice(0,7)===ym&&x.iso>=t); if(c) return c.iso } return "" }
const ORD=["lead","voc","key","gtr","solo","bass","drum","mix"], sortK=L=>L.sort((a,b)=>(ORD.indexOf(a)+99)%99-(ORD.indexOf(b)+99)%99);
let open=true, oth=false; const sub=new Set();
function html(){
  const who=plMine(), mine=who?plDuty(who,plNow())[0]:null, iso=mine?mine.iso:nextDay(), can=canEditSched(); if(!iso) return "";
  const M=onDay(iso), sp=((schedDocs.get(iso.slice(0,4))||{}).special||{})[iso], my=mine?sortK([...M].filter(([,o])=>o.rows.some(who)).map(([k])=>k)):[], d=load()[iso]||{};
  const G=my.length?[...my,"all"]:[], n=G.reduce((s,k)=>s+items(k).length,0), ok=G.reduce((s,k)=>s+items(k).filter((t,i)=>d[key(k,i,t)]).length,0);
  const list=k=>`<div class="ck-g"><div class="ck-h">${esc(label(k,(M.get(k)||{}).role))}</div>${items(k).map((t,i)=>{ const id=key(k,i,t); return `<label class="fm-ck"><input type="checkbox" data-ck="${esc(id)}" ${d[id]?"checked":""}> <span>${esc(t)}</span></label>` }).join("")}</div>`;
  const R=sortK([...new Set([...M.keys()])]).filter(k=>!my.includes(k)); if(!my.length) R.push("all");
  const view=k=>{ const o=M.get(k)||{who:[]}; return `<details data-cks="${esc(k)}" ${sub.has(k)?"open":""}><summary>${esc(label(k,o.role))}${o.who.length?` <small>${esc(o.who.join(", "))}</small>`:""}</summary><ul>${items(k).map(t=>`<li>${esc(t)}</li>`).join("")}</ul></details>` };
  return `<details id="ck-d" ${open?"open":""}><summary><span>✅ <b>${oL("Бэлтгэлийн checklist","Preparation checklist")}</b><small>${plMD(iso)}, ${plDay(iso)}${sp?" · "+esc(tr(sp.name||"")):""} · ${plWhen(iso)}</small></span>${n?`<span class="ck-n${ok===n?" ok":""}">${ok}/${n}</span>`:""}</summary>
    ${my.length?G.map(list).join("")+`<div class="ck-ok" ${ok===n?"":"hidden"}>🎉 ${oL("Бүгд бэлэн! ЭЗЭН үйлчлэлийг тань ерөөг.","All set! May the LORD bless your service.")}</div>`:who?`<div class="help">${oL("Хуваарьт танд үйлчлэх өдөр алга. Доорх нь дараагийн өдрийн жагсаалт.","You have no serving day on the schedule. Below are the lists for the next one.")}</div>`:`<div class="help">${mode==="db"&&!me?oL("Нэвтэрвэл өөрийн үүргийн checklist гарна.","Sign in to get the checklist for your role."):oL("Таны хаяг хуваарьтай холбогдоогүй байна. Хуваарьт үйлчилдэг бол ахлагчдаа хэлээрэй.","Your account is not linked to the schedule. If you serve, tell your leader.")}</div>`}
    ${R.length?`<details class="ck-o" id="ck-o" ${oth||!my.length?"open":""}><summary>${my.length?oL("Бусад үүргийн checklist","Checklists for other roles"):oL("Үүрэг тус бүрийн checklist","Checklist for each role")}</summary>${R.map(view).join("")}</details>`:""}
    ${can?`<button class="btn small" id="ck-ed" style="margin-top:10px">✎ ${oL("Checklist засах","Edit checklists")}</button>`:""}</details>`;
}
function paint(){
  const L=E("teamlist"); if(!L) return; const old=E("ck-box"); if(old) old.remove(); if(mode==="loading"||!canSee("sched")||!schedDocs.size) return;
  const r=L.querySelector(".sched .shreq"), S=r?r.closest(".sched"):L.querySelector(".sched"); if(!S) return; const h=html(); if(!h) return;
  const b=document.createElement("div"); b.id="ck-box"; b.dataset.noi18n="1"; b.innerHTML=h; r?r.before(b):S.append(b);
  E("ck-d").ontoggle=e=>{ if(e.target===E("ck-d")) open=e.target.open }; if(E("ck-o")) E("ck-o").addEventListener("toggle",e=>{ if(e.target.id==="ck-o") oth=e.target.open });
  b.querySelectorAll("[data-cks]").forEach(x=>x.addEventListener("toggle",()=>x.open?sub.add(x.dataset.cks):sub.delete(x.dataset.cks)));
  const who=plMine(), m=who&&plDuty(who,plNow())[0];
  b.addEventListener("change",e=>{ const c=e.target.closest("[data-ck]"); if(!c||!m) return; mark(m.iso,c.dataset.ck,c.checked); const A=[...b.querySelectorAll("[data-ck]")], k=A.filter(x=>x.checked).length, N=b.querySelector(".ck-n"); N.textContent=k+"/"+A.length; N.classList.toggle("ok",k===A.length); b.querySelector(".ck-ok").hidden=k!==A.length });
  if(E("ck-ed")) E("ck-ed").onclick=edit;
}
function edit(){
  if(offNeed()) return; const L=structuredClone(saved()), extra=new Map(); [...schedDocs].filter(([k])=>/^\d{4}$/.test(k)).forEach(([,D])=>(D.rows||[]).forEach(r=>{ const k=plInst(r.role); if(k&&!T[k]) extra.set(k,r.role) })); const K=[...ORD,...extra.keys(),"all"]; let cur=K[0];
  openModal(`<div data-noi18n><h2>✎ ${oL("Checklist засах","Edit checklists")}</h2><div class="chips" id="ck-r">${K.map(k=>`<button class="chip" data-ckr="${esc(k)}">${esc(label(k,extra.get(k)))}</button>`).join("")}</div>
    <div class="help" style="margin:10px 0 6px">${oL("Мөр бүрд нэг зүйл бичнэ. Хадгалахад бүх хүнд өөрчлөгдөнө.","Write one item per line. Saving changes it for everyone.")}</div><textarea class="in" id="ck-t" rows="9" maxlength="2400" style="width:100%;font-family:inherit;min-height:220px"></textarea>
    <button class="btn ghost small" id="ck-def" style="margin-top:6px">↺ ${oL("Анхны жагсаалт руу буцаах","Back to the original list")}</button>
    <div class="row" style="gap:8px;margin-top:14px"><button class="btn" data-mclose style="flex:1">${oL("Болих","Cancel")}</button><button class="btn primary" id="ck-save" style="flex:1">${oL("Хадгалах","Save")}</button></div></div>`);
  const ta=E("ck-t"), base=k=>((T[k]||[])[3]||[]).map(x=>oL(x[0],x[1])), show=()=>{ ta.value=(Array.isArray(L[cur])?L[cur]:base(cur)).join("\n"); document.querySelectorAll("[data-ckr]").forEach(b=>b.classList.toggle("on",b.dataset.ckr===cur)) };
  const keep=()=>{ const v=[...new Set(ta.value.split("\n").map(x=>x.replace(/^\s*[-•*✓☐]\s*/,"").trim().slice(0,140)).filter(Boolean))].slice(0,20); if(v.join("\n")===base(cur).join("\n")) delete L[cur]; else L[cur]=v }; show();
  E("ck-r").onclick=e=>{ const b=e.target.closest("[data-ckr]"); if(b){ keep(); cur=b.dataset.ckr; show() } }; E("ck-def").onclick=()=>{ delete L[cur]; show() };
  E("ck-save").onclick=async()=>{ keep(); closeModal(); await saveSched({lists:L},"checklist"); toast(oL("Хадгаллаа","Saved")) };
}
window.ckShow=()=>{ open=true; paint(); return !!E("ck-box") };
document.head.insertAdjacentHTML("beforeend",`<style>#ck-box{margin-top:14px;border-top:1px dashed var(--line);padding-top:12px}#ck-box summary{cursor:pointer}#ck-d>summary{display:flex;align-items:center;gap:10px;list-style:none}#ck-d>summary::-webkit-details-marker{display:none}#ck-d>summary>span:first-child{flex:1}#ck-d>summary small{display:block;color:var(--muted);font-size:12.5px;margin-top:2px}.ck-n{background:var(--accent-soft);color:var(--accent);font-weight:700;border-radius:999px;padding:4px 11px;font-size:14px}.ck-n.ok{background:var(--ok);color:#fff}.ck-h{font-weight:700;margin:12px 0 2px;font-size:14px}.ck-g .fm-ck{border-bottom:1px solid var(--line)}.ck-g .fm-ck:last-child{border-bottom:0}.ck-g .fm-ck:has(:checked) span{color:var(--muted);text-decoration:line-through}.ck-ok{margin-top:10px;font-weight:700;color:var(--ok)}.ck-o{margin-top:12px}.ck-o>summary{font-size:13.5px;color:var(--muted);padding:6px 0}.ck-o details{border-top:1px solid var(--line);padding:9px 2px}.ck-o details summary{font-weight:600;font-size:14px}.ck-o details small{color:var(--muted);font-weight:400}.ck-o ul{margin:6px 0 2px;padding-left:22px;line-height:1.6;font-size:14px}</style>`);
document.addEventListener("DOMContentLoaded",()=>{ const o=renderTeam; renderTeam=function(){ o(); try{ paint() }catch(e){ console.warn("checklist",e) } } });
})();
