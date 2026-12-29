/* Сарын дүгнэх яриа: kind:"month" + body.mo ("2027-01"). Харах, унших эрх нь жилийн яриаг дагахгүй, тусдаа.
   Өмнө нь kind:"year" гэж хадгалсныг эзэмшигчийн апп "month" болгож зөөнө */
const MO_EN={"🗓 Сарын дүгнэх яриа унших":"🗓 Read monthly reviews","Сарын дүгнэх яриа":"Monthly review chat","Сар бүрийн эцэст 2 минут бодоод илгээнэ.":"Two minutes at the end of each month.","Аль сар?":"Which month?","Энэ сар танд ямар байв?":"How was this month for you?","Сайхан байсан":"Good","Дундаж":"So-so","Хүнд байсан":"Hard","Цаг чөлөө":"Some time off","Үйлчлэлд тань юу сайхан болов?":"What went well in your serving?","Юу хэцүү байв?":"What was hard?","Өнгөрсөн сард сонгосон алхмаа хийсэн үү?":"Did you take the step you chose last month?","Хийсэн":"Done","Зарим нь":"Partly","Амжаагүй":"Not yet","Ирэх сард ахих нэг алхам":"One step to grow in next month","Ирэх сарын үйлчлэл танд зүгээр юу?":"Is next month's serving load okay for you?","Зүгээр":"Okay","Нэмж үйлчилж чадна":"I can serve more","Багасгамаар байна":"I'd like less","Амармаар байна":"I'd like to rest","Ахлагчид хэлэх зүйл, залбирлын сэдэв (заавал биш)":"Anything for the leader, prayer needs (optional)","Уулзаж ярилцсан":"Met and talked","Нэг магтаал хэлсэн":"Gave one word of praise","Дараагийн алхмыг нь тохирсон":"Agreed on the next step","Таны сонгосон алхам":"The step you chose","Сарын дүгнэлт гаргах":"Create monthly summary","Сарын дүгнэлт":"Monthly summary","Энэ сар ямар байв":"How the month was","Ирэх сарын үйлчлэл":"Next month's serving","Өнгөрсөн сарын алхам":"Last month's step","Юу сайхан болов":"What went well","Юу хэцүү байв":"What was hard","Ирэх сарын алхам":"Next step","Ахлагчид хэлсэн зүйл":"Notes for the leader","Энэ сард илгээсэн маягт алга.":"No forms for this month.","Зөвхөн энэ маягтыг унших эрхтэй хүнд харагдана.":"Only people allowed to read this form can see it.","Жилийн, сарын дүгнэх яриа":"Yearly and monthly review chats"};
let moEn=false, moCur="", moAnon=false;
function moT(s){ if(!moEn){ moEn=true; for(const k in MO_EN) if(I18N[k]===undefined) I18N[k]=MO_EN[k] } return typeof ysTr==="function"?ysTr(s):tr(s) }
const moKey=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
const moPrev=(m,n=1)=>{ const [y,k]=m.split("-").map(Number); return moKey(new Date(y,k-1-n,1)) };
/* Сарын эхний 10 хоногт өмнөх сарыг санал болгоно */
const moDef=()=>{ const d=new Date(), c=moKey(d); return d.getDate()<=10?moPrev(c):c };
const moLbl=m=>{ const [y,k]=String(m).split("-"); return LANG==="en"?`${y}.${k}`:`${y} оны ${+k}-р сар` };
/* Өөрийн өмнөх сард сонгосон алхам */
function moStep(mo){ const em=myEmail(), L=fmSubs.filter(x=>x.kind==="month"&&(mode!=="db"||x.by===em)).map(x=>fmP(x.body)).filter(b=>b.e&&b.mo<mo).sort((a,b)=>b.mo.localeCompare(a.mo)); return L[0]&&L[0].mo>=moPrev(mo,2)?L[0].e:"" }
function moInit(){
  FM_KINDS.month={i:"🗓",t:"Сарын дүгнэх яриа",s:"Сар бүрийн эцэст 2 минут бодоод илгээнэ.",
   get f(){ const c=moKey(new Date()); return [
    ["mo","Аль сар?","one",[moPrev(c),c]],
    ["a","Энэ сар танд ямар байв?","one",["Сайхан байсан","Дундаж","Хүнд байсан"]],
    ["b","Үйлчлэлд тань юу сайхан болов?","long"],
    ["c","Юу хэцүү байв?","long"],
    ["d","Өнгөрсөн сард сонгосон алхмаа хийсэн үү?","one",["Хийсэн","Зарим нь","Амжаагүй"]],
    ["e","Ирэх сард ахих нэг алхам","short"],
    ["f","Ирэх сарын үйлчлэл танд зүгээр юу?","one",["Зүгээр","Нэмж үйлчилж чадна","Багасгамаар байна","Амармаар байна"]],
    ["g","Бид юугаар туслах вэ?","many",["Хичээл","Зөвлөгч","Видео хичээл","Хамт дасгал хийх","Цаг чөлөө"]],
    ["h","Ахлагчид хэлэх зүйл, залбирлын сэдэв (заавал биш)","long"]] },
   lead:["Уулзаж ярилцсан","Нэг магтаал хэлсэн","Дараагийн алхмыг нь тохирсон"]};
  for(const k of ["year","rest","listen"]){ const v=FM_KINDS[k]; delete FM_KINDS[k]; FM_KINDS[k]=v } /* дараалал: сар, жил */
}
const moMoved=new Set();
function moFix(){ moT("Аль сар?"); const em=myEmail(); fmSubs.forEach(x=>{ if(x.kind!=="year"||!String(x.body).includes('"mo":"')) return; x.kind="month";
    if(mode==="db"&&isOwner&&!moMoved.has(x.id)){ moMoved.add(x.id); fmPut("formSub",x.id,{kind:"month"},true).catch(()=>{}) } });
  if(mode==="db"&&!fmRd("month")) fmSubs=fmSubs.filter(x=>x.kind!=="month"||x.by===em) }
/* Маягт бөглөх: өмнөх алхам байхгүй бол «хийсэн үү» асуултыг гаргахгүй */
function moBody(d){ const F=FM_KINDS.month.f; if(!F[0][3].includes(d.mo)) d.mo=moDef(); const st=moStep(d.mo); if(!st) delete d.d;
  return F.filter(f=>f[0]!=="d"||st).map(f=>fmField(f,d[f[0]])+(f[0]==="d"?`<div class="help" style="margin:6px 0 0">${moT("Таны сонгосон алхам")}: <b data-noi18n>${esc(st)}</b></div>`:"")).join("") }

/* ---------- Нэгтгэл ---------- */
const moBtn=()=>fmSubs.some(x=>x.kind==="month")?`<button class="btn" style="width:100%;margin:0 0 10px" onclick="openMonthSum()">🗓 ${moT("Сарын дүгнэлт гаргах")}</button>`:"";
function moData(mo){
  const m=new Map(); fmSubs.filter(x=>x.kind==="month").map(x=>({x,b:fmP(x.body)})).filter(q=>q.b.mo===mo).sort((a,b)=>(a.x.createdAt||0)-(b.x.createdAt||0)).forEach(q=>m.set(q.x.by||low(q.x.name),q));
  const R=[...m.values()].map(({x,b})=>({by:x.by||"",name:String(subWho(x)||"?").trim(),b})).sort((a,b)=>a.name.localeCompare(b.name,"mn"));
  const miss=fmWho()?people().filter(p=>p.ed&&nowOk(p.mail,"month")&&!R.some(r=>r.by===p.mail||sameNm(r.name,p.name))).map(p=>p.name):[];
  const vals=(r,k)=>[].concat(r.b[k]||[]).filter(Boolean), opt=k=>FM_KINDS.month.f.find(f=>f[0]===k)[3];
  const count=(k,t,e)=>({t,e,rows:opt(k).map(v=>[v,R.filter(r=>vals(r,k).includes(v)).map(r=>r.name)]).filter(q=>q[1].length)});
  const says=(k,t,e)=>({t,e,says:R.map(r=>[r.name,vals(r,k).join(", ")]).filter(q=>q[1])});
  const first=R.map(r=>[r.name,[...vals(r,"a").filter(v=>v==="Хүнд байсан"),...vals(r,"f").filter(v=>v==="Багасгамаар байна"||v==="Амармаар байна"),...vals(r,"g").filter(v=>v==="Цаг чөлөө")]]).filter(q=>q[1].length).sort((a,b)=>b[1].length-a[1].length);
  return {R,miss,first,P:[count("a","Энэ сар ямар байв","🗓"),count("f","Ирэх сарын үйлчлэл","📅"),count("d","Өнгөрсөн сарын алхам","👣"),count("g","Хэрэгтэй тусламж","🤝"),says("b","Юу сайхан болов","👏"),says("c","Юу хэцүү байв","⛰"),says("e","Ирэх сарын алхам","🌱"),says("h","Ахлагчид хэлсэн зүйл","💬")]};
}
const moSays=p=>moAnon?[...p.says].sort((a,b)=>a[1].localeCompare(b[1],"mn")):p.says;
function openMonthSum(){
  if(!fmRd("month")) return; const M=[...new Set(fmSubs.filter(x=>x.kind==="month").map(x=>fmP(x.body).mo))].filter(Boolean).sort().reverse().slice(0,12); if(!M.includes(moCur)) moCur=M[0]||moDef();
  const box=document.getElementById("modalBox"), top=document.getElementById("mo-sum")?box.scrollTop:0, D=moData(moCur), n=D.R.length, sm="color:var(--muted);font-size:13px";
  const H=p=>`<h3 style="margin:20px 0 6px;font-size:16px">${p.e} ${moT(p.t)}</h3>`;
  const part=p=>p.says?(p.says.length?H(p)+moSays(p).map(q=>`<div style="padding:8px 12px;margin-bottom:6px;border:1px solid var(--line);border-radius:10px;background:var(--card);font-size:14px">${moAnon?"":`<b data-noi18n>${esc(q[0])}</b>`}<div data-noi18n style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(q[1])}</div></div>`).join(""):"")
    :(p.rows.length?H(p)+p.rows.map(q=>`<div style="margin-bottom:10px;font-size:14px"><div style="display:flex;gap:8px"><span style="flex:1">${tr(q[0])}</span><b>${q[1].length} ${moT("хүн")}</b></div><div style="height:8px;border-radius:4px;background:var(--line);margin:3px 0;overflow:hidden"><div style="height:100%;width:${Math.round(q[1].length/n*100)}%;background:var(--accent)"></div></div>${moAnon?"":`<div data-noi18n style="${sm}">${q[1].map(esc).join(", ")}</div>`}</div>`).join(""):"");
  openModal(`<div id="mo-sum"><h2>🗓 ${moT("Сарын дүгнэлт")}</h2><div class="help" style="margin:0 0 8px">🔒 ${moT("Зөвхөн энэ маягтыг унших эрхтэй хүнд харагдана.")}</div>
    <div class="chips hscroll" style="margin:0 0 8px">${(M.length?M:[moCur]).map(m=>`<button class="chip ${m===moCur?"on":""}" data-mom="${esc(m)}" data-noi18n>${esc(moLbl(m))}</button>`).join("")}</div>
    ${n?`<label class="fm-ck"><input type="checkbox" id="mo-an" ${moAnon?"checked":""}> <span>${moT("Нэр нуух")}</span></label>${moAnon?`<div class="help" style="margin:0">⚠ ${moT("Нэр нуусан ч бичсэн зүйлээс нь хэн болохыг таньж болно. Бусдад үзүүлэхээсээ өмнө уншаарай.")}</div>`:""}
    <div style="margin-top:10px;font-size:15px"><b style="font-size:22px;color:var(--accent)">${n}</b> ${moT("гишүүн бөглөсөн")}</div>${D.miss.length&&!moAnon?`<div style="${sm}">${moT("Бөглөөгүй")} (${D.miss.length}): <span data-noi18n>${D.miss.map(esc).join(", ")}</span></div>`:""}
    ${D.first.length&&!moAnon?`<div style="margin-top:14px;padding:10px 12px;border-radius:12px;background:var(--accent-soft)"><b>❗ ${moT("Эхэлж ярилцах")}</b>${D.first.map(q=>`<div style="font-size:14px;margin-top:4px"><b data-noi18n>${esc(q[0])}</b>: ${q[1].map(v=>tr(v)).join(", ")}</div>`).join("")}</div>`:""}
    ${D.P.map(part).join("")}`:`<div class="shreq-empty">${moT("Энэ сард илгээсэн маягт алга.")}</div>`}
    <div class="row" style="gap:8px;margin-top:18px"><button class="btn" data-mclose style="flex:1">${moT("Хаах")}</button>${n?`<button class="btn primary" id="mo-cp" style="flex:1">📋 ${moT("Хуулах")}</button>`:""}</div></div>`);
  box.onclick=null; box.scrollTop=top;
  box.querySelectorAll("[data-mom]").forEach(b=>b.onclick=()=>{ moCur=b.dataset.mom; openMonthSum() });
  const an=document.getElementById("mo-an"), cp=document.getElementById("mo-cp"); if(an) an.onchange=()=>{ moAnon=an.checked; openMonthSum() };
  if(cp) cp.onclick=async()=>{ try{ await navigator.clipboard.writeText(moText(D)); toast(tr("Хууллаа")) }catch(e){ toast(tr("Хуулж чадсангүй")) } };
}
function moText(D){ const o=[`${moT("Сарын дүгнэлт")}: ${moLbl(moCur)}`,`${D.R.length} ${moT("гишүүн бөглөсөн")}`];
  if(!moAnon){ if(D.miss.length) o.push(`${moT("Бөглөөгүй")}: ${D.miss.join(", ")}`); if(D.first.length) o.push("",moT("Эхэлж ярилцах"),...D.first.map(q=>`- ${q[0]}: ${q[1].map(v=>tr(v)).join(", ")}`)) }
  D.P.forEach(p=>{ if(p.says){ if(p.says.length) o.push("",moT(p.t),...moSays(p).map(q=>moAnon?`- ${q[1]}`:`- ${q[0]}: ${q[1]}`)) } else if(p.rows.length) o.push("",moT(p.t),...p.rows.map(q=>`- ${tr(q[0])}: ${q[1].length} ${moT("хүн")}${moAnon?"":` (${q[1].join(", ")})`}`)) });
  return o.join("\n") }
