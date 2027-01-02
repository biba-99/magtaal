/* 📝 «Баг → Маягт» цэс: хавтангууд (Ахлагчид · Бичиж илгээх · Унших · Түүх), дарахад тусдаа хуудас болж нээгдэнэ.
   Хуучин хэсгүүдийг (#formsbox, #fbbox) зөөхгүй, #v-team[data-mg]-ээр зөвхөн харуулж/нууна. Шинэ өгөгдөл уншихгүй.
   data-mg: "" — цэс, "off" — цэсгүй (нэвтрээгүй хүнд зөвхөн санал хүсэлт), бусад нь нээлттэй хуудас */
(()=>{
const E=i=>document.getElementById(i), q=s=>document.querySelector(s);
let page="", y0=0; const drafts={};
/* хуудас → [гарчиг, харагдах хэсэг] */
const P={
  inb:["📥",()=>oL("Ирсэн маягт","Forms received"),"#fm-wrap .fm-in"],
  ifb:["📨",()=>oL("Ирсэн санал хүсэлт","Feedback received"),"#fbbox [data-s=fbi]>*"],
  onb:["🌱",()=>tr("Шинэ гишүүний эхний 90 хоног"),"#fm-wrap [data-s=onb]>*"],
  talk:["☕",()=>tr("Мөргөлийн дараах яриа"),"#tk-wrap"],
  fb:["💬",()=>tr("Санал хүсэлт"),"#fb-text"],
  pray:["🙏",()=>oL("Залбирлын хүсэлт","Prayer request"),"#fb-text"],
  bib:["📖",()=>`Ариун Библи <span class="vs-y">2019</span>`,"#vs-wrap"],
  book:["📚",()=>bkT("Гарын авлага"),"#bk-wrap"],
  mine:["📤",()=>tr("Миний илгээсэн"),"#fm-wrap [data-s=mine]>*"]};
const has=k=>!!q(P[k][2]), shown=()=>!E("formsbox").firstChild?"off":page==="inb"&&!has("inb")&&has("mine")?"mine":page&&has(page)?page:"";
const num=(n,red)=>n?`<em${red?' class="n"':""}>${n}</em>`:"";
const tile=(at,i,t,s,n="")=>`<button class="mg-t" ${at}><i>${i}</i>${n}<b>${t}</b><small>${s}</small></button>`, row=(at,i,t,s,n="")=>`<button class="mg-r" ${at}><i>${i}</i><span><b>${t}</b><small>${s}</small></span>${n}<u>›</u></button>`;
const pg=(k,s,n,f=tile)=>has(k)?f(`data-mgp="${k}"`,P[k][0],P[k][1](),s,n):"";
const SUB={month:["Сар бүрийн эцэст, 2 минут","End of each month, 2 minutes"],year:["Уулзахын өмнө бодох асуултууд","Questions before we meet"],rest:["Ахлагч тантай ярилцана","The leader will talk with you"],listen:["Шинэ хүнийг сонсох үед","When hearing a new person"]};
const fm=k=>q(`#formsbox [data-fm="${k}"]`)?tile(`data-mgf="${k}"`,FM_KINDS[k].i,tr(FM_KINDS[k].t),SUB[k]?oL(...SUB[k]):tr(FM_KINDS[k].s)):"";
const grp=(h,s,T,R="")=>T||R?`<h3>${h}${s?`<small>${s}</small>`:""}</h3>${T?`<div class="mg-g">${T}</div>`:""}${R?`<div class="mg-l">${R}</div>`:""}`:"";
function html(){
  const em=myEmail(), mon=new Date(); mon.setHours(0,0,0,0); mon.setDate(mon.getDate()-(mon.getDay()+6)%7); const sent=em&&fmSubs.some(x=>x.kind==="ready"&&x.by===em&&(x.createdAt||0)>=+mon);
  const now=q('#formsbox [data-fm="ready"]')?`<button class="mg-n" data-mgf="ready"><small>🎯 ${tr("Энэ долоо хоногийн бэлтгэл")}</small><b>${sent?oL("Энэ долоо хоногт илгээсэн ✓","Sent this week ✓"):oL("Ням гарагийн дуунууд хэр бэлэн бэ?","How ready are Sunday's songs?")}</b><u>${sent?oL("Дахин бөглөх","Fill in again"):oL("Бөглөх, 1 минут","Fill in, 1 minute")}</u></button>`:"";
  const ni=fmNew(), nf=[...fbList.values()].filter(f=>f.status==="new").length+prNew(), un=n=>n?oL("Уншаагүй "+n,n+" unread"):oL("Шинэ зүйл алга","Nothing new"), lead=has("inb")||has("ifb");
  const sums=(fmRd("month")&&typeof openMonthSum==="function"&&fmSubs.some(x=>x.kind==="month")?row(`data-mgs="m"`,"🗓",oL("Сарын дүгнэлт гаргах","Monthly summary"),oL("Ирсэн маягтаас нэгтгэнэ","Put together from the forms")):"")+(fmRd("year")&&typeof openYearSum==="function"?row(`data-mgs="y"`,"📊",oL("Жилийн дүгнэлт гаргах","Yearly summary"),oL("Ирсэн маягтаас нэгтгэнэ","Put together from the forms")):"");
  const rest=Object.keys(FM_KINDS).filter(k=>!["ready","listen","month","year","rest"].includes(k)), rules=[...document.querySelectorAll("#tr-wrap [data-tr]")].map(b=>tile(`data-tr="${b.dataset.tr}"`,b.querySelector("i").textContent,b.querySelector("b").textContent,b.dataset.tr==="rules"?oL("Юуг баримтлах вэ","What we hold to"):oL("Цаг, бэлтгэл, үүрэг","Times, rehearsals, duties"))).join("");
  const my=fmSubs.filter(x=>!fmRd(x.kind)).length;
  return now+grp(lead?oL("Ахлагчид","For leaders"):oL("Танд хариуцуулсан","Assigned to you"),lead?oL("эрхтэй хүнд л харагдана","only people with access see this"):"",pg("inb",un(ni),num(ni,1))+pg("ifb",un(nf),num(nf,1))+pg("onb",oL("Явцыг тэмдэглэнэ","Track the steps"),num(fmOn.length))+fm("listen"),sums)
   +grp(oL("Бичиж илгээх","Write and send"),"",pg("talk",oL("Юу сайхан болов, юуг засах вэ","What went well, what to fix"))+pg("fb",oL("Апп болон багийн талаар","About the app and the team"))+pg("pray",oL("Зөвхөн ахлагч уншина","Only the leader reads it"))+["month","year","rest",...rest].map(fm).join(""))
   +grp(oL("Унших","Read"),"",(has("bib")?pg("bib",oL("Өнөөдөр: ","Today: ")+esc((v=>(LANG==="en"?v.e:v.n)+" "+v.r)(vsToday()))):"")+pg("book","PDF",num(bks.length))+rules)
   +grp(oL("Түүх","History"),"","",pg("mine",oL("Үзсэн эсэх нь харагдана","Shows whether it was read"),num(my),row));
}
function paint(){
  const v=E("v-team"), f=E("formsbox"); if(!v||!f) return; let m=E("mg"); if(!m){ m=document.createElement("div"); m.id="mg"; m.dataset.noi18n="1"; f.before(m) }
  const s=shown(); if(v.dataset.mg!==s) v.dataset.mg=s;
  const h=s==="off"?"":s?`<button class="mg-b" data-mgp="">‹ ${oL("Маягт","Forms")}</button><h2>${P[s][0]} ${P[s][1]()}</h2>`:html(); if(m.dataset.h!==h){ m.innerHTML=h; m.dataset.h=h }
  /* нээлттэй хуудасны хэсэг үргэлж дэлгээтэй: толгойг нь нуусан тул хүн өөрөө нээж чадахгүй */
  const d={bib:"vs-wrap",book:"bk-wrap",talk:"tk-wrap",inb:"fm-wrap",onb:"fm-wrap",mine:"fm-wrap"}[s], w=d&&E(d); if(w&&!w.open) w.open=true;
  if(s==="mine"){ const x=q("#fm-wrap [data-k=mine]"); if(x&&!x.open) x.open=true }
}
const safe=()=>{ try{ paint() }catch(e){ console.warn("menu",e); const v=E("v-team"); if(v) v.dataset.mg="off" } };
/* Санал, залбирлын ноорог хоорондоо холилдохгүй: нууцаар бичсэн нь нөгөө талбарт гарахгүй */
function kind(k){ const on=k==="pray", t=E("fb-text"); if(prOn===on||!t) return; drafts[prOn]=t.value; t.value=""; prOn=on; renderFeedback(); E("fb-text").value=drafts[on]||"" }
function go(k,keep){ if(!P[k]) k=""; if(k&&!page) y0=scrollY; if(k==="fb"||k==="pray") kind(k); const back=!k&&page; page=k; safe(); if(!keep) scrollTo(0,back?y0:0) }
window.mgGo=go;
document.addEventListener("click",e=>{
  const t=e.target.closest("[data-mgp],[data-mgf],[data-mgs]"); if(!t) return; const D=t.dataset;
  if(D.mgp!==undefined) return go(D.mgp); if(D.mgf){ const b=q(`#formsbox [data-fm="${D.mgf}"]`); if(b) b.click(); return } D.mgs==="m"?openMonthSum():openYearSum();
});
/* «Маягт» хэсэг эсвэл доод цэсийн «Баг»-ийг дахин дарахад цэс рүүгээ буцна */
document.addEventListener("click",e=>{ if(e.target.closest("[data-tvs=more]")&&page) go("") },true);
let lg=""; document.addEventListener("click",()=>setTimeout(()=>{ if(lg!==LANG){ lg=LANG; safe() } },0)); /* хэл солиход */
document.addEventListener("nvtap",()=>{ if(page){ page=""; safe() } });
document.addEventListener("DOMContentLoaded",()=>{
  const f=renderForms; renderForms=function(){ f(); safe() }; const b=renderFeedback; renderFeedback=function(){ b(); safe() }; const g=renderFbBadge; renderFbBadge=function(){ g(); safe() };
  const p=pnGo; pnGo=function(t,id){ const k={form:"inb",talk:"talk",rx:"talk",tk:"talk",book:"book",fb:"ifb",pr:"ifb",vs:"bib"}[t], x=t==="form"&&fmSubs.find(s=>s.id===id); const r=p(t,id); if(k){ go(x&&!fmRd(x.kind)?"mine":k,true); if(t!=="form"&&t!=="rx") setTimeout(()=>scrollTo(0,0),260) } return r };
});
const on=(k,s)=>`#v-team[data-tv=more]:not([data-mg=off])${k.split(" ").map(x=>`:not([data-mg=${x}])`).join("")} ${s}{display:none}`;
document.head.insertAdjacentHTML("beforeend",`<style>${on("bib","#vs-wrap")}${on("book","#bk-wrap")}${on("talk","#tk-wrap")}${on("inb onb mine","#fm-wrap")}${on("inb","#fm-wrap [data-s=inb]")}${on("onb","#fm-wrap [data-s=onb]")}${on("mine","#fm-wrap [data-s=mine]")}${on("fb pray","#fbbox [data-s=fbw]")}${on("ifb","#fbbox [data-s=fbi]")}
#v-team:not([data-mg=off]) :is(#tr-wrap,#formsbox>.tm-wrap>summary,#fm-wrap>[data-s=cards],#fbbox [data-s=fbw]>h3,#fbbox .row:has(>[data-prk]),#fm-wrap [data-k=mine]>summary,#fm-wrap [data-s=onb]>.shreq-h,.fm-in>.shreq-h){display:none}#v-team:not([data-tv=more]) #mg{display:none}#v-team:not([data-mg=off]) #formsbox>.tm-wrap{margin:0;border:0;padding:0;background:none}
#mg h3{font-size:16px;margin:22px 4px 9px;font-weight:700}#mg h3 small{font-weight:500;font-size:13px;color:var(--muted);margin-left:7px}#mg h2{font-size:23px;line-height:1.2;margin:2px 4px 14px}#mg h2 .vs-y{font-weight:400}
.mg-b{border:0;background:none;color:var(--accent);font-weight:600;font-size:16px;min-height:44px;padding:0 12px 0 4px;margin-top:-6px}
.mg-n{display:block;width:100%;text-align:left;border:0;border-radius:calc(var(--radius) + 5px);background:var(--accent);color:var(--on,#fff);padding:16px 18px}[data-dark] .mg-n{color:var(--on,#1b130d)}.mg-n small{font-size:13.5px}.mg-n b{display:block;font-size:20px;line-height:1.2;margin:4px 0 11px}.mg-n u{text-decoration:none;display:inline-block;background:var(--card);color:var(--ink);font-weight:600;font-size:15px;border-radius:10px;padding:8px 14px}
.mg-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}@media(min-width:620px){.mg-g{grid-template-columns:repeat(4,minmax(0,1fr))}}
.mg-t{position:relative;display:flex;flex-direction:column;min-width:0;min-height:112px;padding:13px;text-align:left;border:1px solid var(--line);background:var(--card);border-radius:calc(var(--radius) + 2px)}.mg-t i,.mg-r i{font-style:normal;font-size:27px;line-height:1.1}.mg-t i{margin-bottom:auto}.mg-t b{font-weight:600;font-size:16px;line-height:1.22;margin-top:11px;overflow-wrap:anywhere}#mg .mg-t small,#mg .mg-r small{color:var(--muted);font-size:13px;line-height:1.3;margin-top:3px}
#mg em{font-style:normal;font-size:13px;color:var(--muted);font-weight:600}.mg-t em{position:absolute;top:14px;right:13px}#mg em.n{background:#d92d20;color:#fff;border-radius:10px;min-width:20px;padding:0 6px;text-align:center;font-size:12px;font-weight:700;line-height:20px}
.mg-l{background:var(--card);border:1px solid var(--line);border-radius:calc(var(--radius) + 2px);overflow:hidden}.mg-g+.mg-l{margin-top:10px}.mg-r{display:flex;align-items:center;gap:12px;width:100%;min-height:62px;padding:10px 14px;border:0;background:none;text-align:left}.mg-r+.mg-r{border-top:1px solid var(--line)}.mg-r i{font-size:24px;width:30px;text-align:center}.mg-r span{flex:1;min-width:0}.mg-r b{display:block;font-weight:600;font-size:16px;line-height:1.25}.mg-r small{display:block}.mg-r u{text-decoration:none;color:var(--muted);font-size:22px;line-height:1}
:is(.mg-t,.mg-r):active{background:var(--accent-soft)}[data-skin=ray] :is(.mg-t,.mg-l){border-color:transparent;box-shadow:0 1px 2px rgba(29,39,56,.05),0 6px 18px rgba(29,39,56,.06)}</style>`);
})();
