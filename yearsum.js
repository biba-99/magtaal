/* Жилийн дүгнэх ярианы нэгтгэл: маягтыг унших эрхтэй хүнд (эзэмшигч + «Жилийн дүгнэх яриа унших») л товч гарна.
Тооцоог утсан дээр нь хийнэ, хаашаа ч илгээхгүй, хадгалахгүй */
let ysYear=null, ysAnon=false, ysEn=false;
const YS_EN={"Ням гараг":"Sunday(s)","хүн":"people","Хууллаа":"Copied","Хуулж чадсангүй":"Couldn't copy","Жилийн дүгнэлт гаргах":"Create yearly summary","Жилийн дүгнэлт":"Yearly summary","Нэр нуух":"Hide names","Энэ жил илгээсэн маягт алга.":"No forms were sent this year.","гишүүн бөглөсөн":"members answered","Бөглөөгүй":"Not answered yet","Эхэлж ярилцах":"Talk to first","Цаашид":"Going forward","Сард хэдэн Ням гарагт үйлчлэх":"Sundays per month","Бүгдийн саналыг нийлбэл":"Added together","удаагийн үйлчлэл сард":"servings a month","Хэрэгтэй тусламж":"Help needed","Одоо хэцүү байгаа зүйл":"What is hard now","Өсөх, шинээр үзэх үйлчлэл":"Where they want to grow","Сурмаар байгаа зүйл":"What they want to learn","Ахлагчид өгсөн санал":"Feedback for the leader","Сүүлийн үеийн байдал":"How they have been","Хариулаагүй":"No answer","Хуулах":"Copy","Хаах":"Close","Нэр нуусан ч бичсэн зүйлээс нь хэн болохыг таньж болно. Бусдад үзүүлэхээсээ өмнө уншаарай.":"Even without names, people may be recognised by what they wrote. Read it before you share it.","Зөвхөн энэ маягтыг унших эрхтэй хүнд харагдана. 1, 2-р сард ирсэн маягтыг өмнөх жилд тооцно.":"Only people who can read this form see this. Forms sent in January and February count for the year before."};
function ysTr(s){ if(!ysEn){ ysEn=true; for(const k in YS_EN) if(I18N[k]===undefined) I18N[k]=YS_EN[k] } return tr(s) }
const ysOf=x=>{ const d=new Date(x.createdAt||0); return d.getMonth()<2?d.getFullYear()-1:d.getFullYear() };
function ySumBtn(){ return `<button class="btn primary" style="width:100%;margin:6px 0 10px" onclick="openYearSum()">📊 ${ysTr("Жилийн дүгнэлт гаргах")}</button>` }

/* Хүн бүрийн тухайн жилийн хамгийн сүүлийн маягт */
function ysData(y){
  const m=new Map(); fmSubs.filter(x=>x.kind==="year"&&ysOf(x)===y).sort((a,b)=>(a.createdAt||0)-(b.createdAt||0)).forEach(x=>m.set(x.by||low(x.name),x));
  const R=[...m.values()].map(x=>({by:x.by||"",name:String(subWho(x)||"?").trim(),b:fmP(x.body)})).sort((a,b)=>a.name.localeCompare(b.name,"mn"));
  const all=teamList(), T=all.filter(x=>(x[1].groups||[]).includes(SCHED_GROUP)), own=isOwner?myEmail():"";
  const miss=(T.length?T:all).map(x=>x[1]).filter(q=>{ const e=mailOf(q); return !(own&&(e===own||sameNm(q.name,meName())))&&!R.some(r=>(e&&e===r.by)||sameNm(r.name,q.name)) }).map(q=>q.name||"");
  return {R,miss};
}
/* Хэсэг бүр: {t гарчиг, rows:[[нэр, тоо, хүмүүс]]} эсвэл {t, says:[[хүн, бичсэн зүйл]]} */
function ysParts(y){
  const {R,miss}=ysData(y), F=k=>FM_KINDS.year.f.find(f=>f[0]===k), val=(r,k)=>{ const v=r.b[k]; return Array.isArray(v)?v.map(fmNow):v==null||v===""?[]:[fmNow(String(v).trim())] };
  const count=(k,t,e)=>{ const o=[...F(k)[3]]; R.forEach(r=>val(r,k).forEach(v=>{ if(v&&!o.includes(v)) o.push(v) }));
    const rows=o.map(v=>{ const w=R.filter(r=>val(r,k).includes(v)).map(r=>r.name); return [v,w.length,w] }), no=R.filter(r=>!val(r,k).filter(Boolean).length).map(r=>r.name);
    return {t,e,u:k==="b"?" "+ysTr("Ням гараг"):"",rows:rows.filter(q=>q[1]||k!=="f"),no} };
  const says=(k,t,e)=>({t,e,says:R.map(r=>[r.name,val(r,k).join(", ")]).filter(q=>q[1])});
  const first=R.map(r=>{ const w=[], h=val(r,"h")[0]; if(h&&h!==F("h")[3][0]) w.push(h); if(val(r,"f").includes("Цаг чөлөө")) w.push("Цаг чөлөө"); return [r.name,w,h===F("h")[3][2]?0:h===F("h")[3][1]?1:2] }).filter(q=>q[1].length).sort((a,b)=>a[2]-b[2]);
  const b=count("b","Сард хэдэн Ням гарагт үйлчлэх","📅"); b.sum=R.reduce((n,r)=>n+(parseInt(val(r,"b")[0])||0),0);
  return {R,miss,first,P:[count("h","Цаашид","🧭"),b,count("f","Хэрэгтэй тусламж","🤝"),says("d","Одоо хэцүү байгаа зүйл","⛰"),says("e","Сурмаар байгаа зүйл","📖"),says("c","Өсөх, шинээр үзэх үйлчлэл","🌱"),says("g","Ахлагчид өгсөн санал","💬"),says("a","Сүүлийн үеийн байдал","🌤")]};
}
/* Нэр нуусан үед дарааллаар нь хүнийг тааж болохгүйн тулд хариултыг цагаан толгойгоор эрэмбэлнэ */
const ysSays=p=>ysAnon?[...p.says].sort((a,b)=>a[1].localeCompare(b[1],"mn")):p.says;
function openYearSum(){
  if(!fmRd("year")) return; const Y=[...new Set(fmSubs.filter(x=>x.kind==="year").map(ysOf))].sort((a,b)=>b-a);
  if(!Y.includes(ysYear)) ysYear=Y[0]||ysOf({createdAt:Date.now()});
  const box=document.getElementById("modalBox"), top=document.querySelector("#ys")?box.scrollTop:0, D=ysParts(ysYear), n=D.R.length, sm="color:var(--muted);font-size:13px", H=(e,t)=>`<h3 style="margin:20px 0 6px;font-size:16px">${e} ${ysTr(t)}</h3>`, names=L=>`<div data-noi18n style="${sm}">${L.map(esc).join(", ")}</div>`;
  const part=p=>{
    if(p.says){ const L=ysSays(p); return L.length?H(p.e,p.t)+L.map(q=>`<div style="padding:8px 12px;margin-bottom:6px;border:1px solid var(--line);border-radius:10px;background:var(--card);font-size:14px">${ysAnon?"":`<b data-noi18n>${esc(q[0])}</b>`}<div data-noi18n style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(q[1])}</div></div>`).join(""):"" }
    if(!p.rows.some(q=>q[1])) return "";
    return H(p.e,p.t)+p.rows.map(q=>`<div style="margin-bottom:10px;font-size:14px"><div style="display:flex;gap:8px"><span style="flex:1">${tr(esc(q[0]))}${p.u}</span><b>${q[1]} ${ysTr("хүн")}</b></div><div style="height:8px;border-radius:4px;background:var(--line);margin:3px 0;overflow:hidden"><div style="height:100%;width:${Math.round(q[1]/n*100)}%;background:var(--accent)"></div></div>${ysAnon||!q[1]?"":names(q[2])}</div>`).join("")+(p.sum?`<div style="${sm}">${ysTr("Бүгдийн саналыг нийлбэл")}: <b>${p.sum}</b> ${ysTr("удаагийн үйлчлэл сард")}</div>`:"")+(p.no.length?`<div style="${sm}">${ysTr("Хариулаагүй")}: <b>${p.no.length}</b>${ysAnon?"":` <span data-noi18n>(${p.no.map(esc).join(", ")})</span>`}</div>`:"");
  };
  openModal(`<div id="ys"><h2>📊 ${ysTr("Жилийн дүгнэлт")} ${ysYear}</h2><div class="help" style="margin:0 0 8px">🔒 ${ysTr("Зөвхөн энэ маягтыг унших эрхтэй хүнд харагдана. 1, 2-р сард ирсэн маягтыг өмнөх жилд тооцно.")}</div>
    ${Y.length>1?`<div class="chips hscroll" style="margin:0 0 8px">${Y.map(y=>`<button class="chip ${y===ysYear?"on":""}" data-ysy="${y}">${y}</button>`).join("")}</div>`:""}
    ${n?`<label class="fm-ck"><input type="checkbox" id="ys-an" ${ysAnon?"checked":""}> <span>${ysTr("Нэр нуух")}</span></label>${ysAnon?`<div class="help" style="margin:0">⚠ ${ysTr("Нэр нуусан ч бичсэн зүйлээс нь хэн болохыг таньж болно. Бусдад үзүүлэхээсээ өмнө уншаарай.")}</div>`:""}
    <div style="margin-top:10px;font-size:15px"><b style="font-size:22px;color:var(--accent)">${n}</b> ${ysTr("гишүүн бөглөсөн")}</div>${D.miss.length&&!ysAnon?`<div style="${sm}">${ysTr("Бөглөөгүй")} (${D.miss.length}): <span data-noi18n>${D.miss.map(esc).join(", ")}</span></div>`:""}
    ${D.first.length&&!ysAnon?`<div style="margin-top:14px;padding:10px 12px;border-radius:12px;background:var(--accent-soft)"><b>❗ ${ysTr("Эхэлж ярилцах")}</b>${D.first.map(q=>`<div style="font-size:14px;margin-top:4px"><b data-noi18n>${esc(q[0])}</b>: ${q[1].map(v=>tr(esc(v))).join(", ")}</div>`).join("")}</div>`:""}
    ${D.P.map(part).join("")}`:`<div class="shreq-empty">${ysTr("Энэ жил илгээсэн маягт алга.")}</div>`}
    <div class="row" style="gap:8px;margin-top:18px"><button class="btn" data-mclose style="flex:1">${ysTr("Хаах")}</button>${n?`<button class="btn primary" id="ys-cp" style="flex:1">📋 ${ysTr("Хуулах")}</button>`:""}</div></div>`);
  box.onclick=null; box.scrollTop=top;
  box.querySelectorAll("[data-ysy]").forEach(b=>b.onclick=()=>{ ysYear=+b.dataset.ysy; openYearSum() });
  const $=i=>document.getElementById(i); if($("ys-an")) $("ys-an").onchange=e=>{ ysAnon=e.target.checked; openYearSum() };
  if($("ys-cp")) $("ys-cp").onclick=async()=>{ try{ await navigator.clipboard.writeText(ysText(D)); toast(tr("Хууллаа")) }catch(e){ toast(tr("Хуулж чадсангүй")) } };
}
function ysText(D){
  const o=[`${ysTr("Жилийн дүгнэлт")} ${ysYear}`,`${D.R.length} ${ysTr("гишүүн бөглөсөн")}`];
  if(!ysAnon){ if(D.miss.length) o.push(`${ysTr("Бөглөөгүй")}: ${D.miss.join(", ")}`); if(D.first.length) o.push("",ysTr("Эхэлж ярилцах"),...D.first.map(q=>`- ${q[0]}: ${q[1].map(v=>tr(v)).join(", ")}`)) }
  D.P.forEach(p=>{ if(p.says){ const L=ysSays(p); if(L.length) o.push("",ysTr(p.t),...L.map(q=>ysAnon?`- ${q[1]}`:`- ${q[0]}: ${q[1]}`)) }
    else if(p.rows.some(q=>q[1])){ o.push("",ysTr(p.t),...p.rows.filter(q=>q[1]).map(q=>`- ${tr(q[0])}${p.u}: ${q[1]} ${ysTr("хүн")}${ysAnon?"":` (${q[2].join(", ")})`}`)); if(p.sum) o.push(`${ysTr("Бүгдийн саналыг нийлбэл")}: ${p.sum} ${ysTr("удаагийн үйлчлэл сард")}`) } });
  return o.join("\n");
}
