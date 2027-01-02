/* 🔔 Нүүр дээрх «Мэдэгдэл»: утсанд ирдэг мэдэгдлүүд апп дотор жагсаж харагдана (сүүлийн 14 хоног). Мэдэгдэл асаагаагүй хүнд ч гарна.
   Ихэнхийг апп-д аль хэдийн ачаалсан зүйлээс бүтээнэ, шинэ уншилт хийхгүй. Хуваарийн өөрчлөлт зэргийг sw.js утсан дээр хадгалсан тэмдэглэлээс авна.
   ⚙ дотор унтраасан төрөл энд ч гарахгүй. Нэвтрээгүй хүнд «Өнөөдрийн үг» өдөр бүр солигдоно.
   FD_TIPS — Supabase «push» функцийн TIPS-тэй ИЖИЛ дараалалтай байх ёстой (тэнд өөрчилбөл энд ч өөрчилнө) */
const FD_TIPS=[
["📖 Багийн «Гарын авлага»-аа цаг гаргаж уншаарай. Уншсанаа өөрийн болговол үйлчлэл тань илүү гүнзгий болно.","📖 Take time to read the team handbook. Making it your own will deepen your service."],
["💬 Магтаал бол дуу биш, амьдрал юм. Өнөөдөр ЭЗЭНийг бүх зүйлдээ магтаарай.","💬 Worship is not just songs, it is life. Praise the LORD in everything today."],
["📅 «Хуваарь»-аа шалгаж, дараагийн ээлжээ мэдэж аваарай.","📅 Check the schedule and note your next turn."],
["🤝 Өнөөдөр багийнхаа нэг хүний төлөө залбираарай. Түүндээ урмын үг илгээвэл бүр сайхан.","🤝 Pray for one person on the team today. Sending them a kind word is even better."],
["🎵 Энэ долоо хоногийн жагсаалтыг нээж, дуунуудаа урьдчилан сонсоорой.","🎵 Open this week's setlist and listen to the songs ahead of time."],
["📖 Энэ долоо хоногийн нэг дууныхаа үгийг тайван уншаарай. Тэр үг таны залбирал болог.","📖 Slowly read the words of one of this week's songs. Let them become your prayer."],
["🎚 Дууны ая тохирохгүй байна уу? Дуугаа нээгээд «− +» товчоор аяыг нь солиорой. Зөвхөн таны дэлгэц өөрчлөгдөнө.","🎚 Is the key not right for you? Open the song and change it with «− +». Only your screen changes."],
["🚪 Хүмүүсийн өмнө зогсохоосоо өмнө ЭЗЭНтэй ганцаараа уулзаарай. (Матай 6:6)","🚪 Before you stand in front of people, meet with the LORD alone. (Matthew 6:6)"],
["🎯 Бэлтгэлээс өмнө «Энэ долоо хоногийн бэлтгэл» хэсэгт тэмдэглэлээ хийгээрэй. 1 минут л болно.","🎯 Before rehearsal, fill in «This week's preparation». It takes just a minute."],
["❤️ Ур чадвараас хайр илүү чухал. Өнөөдөр нэг хүнд хайраа үйлдлээр харуулаарай. (1 Коринт 13:1)","❤️ Love matters more than skill. Show someone love in action today. (1 Corinthians 13:1)"],
["🎶 Дууны аккорд дээр дарвал дуугардаг. Дуунуудаа давтахдаа ашиглаарай.","🎶 Tap a chord in a song to hear it. Use it when you practise."],
["🌿 Өнөөдөр ЭЗЭНд талархах гурван зүйлээ нэрлээрэй. Талархал магтаалын эхлэл болдог.","🌿 Name three things to thank the LORD for today. Thanksgiving is where praise begins."],
["🥁 Дууны хэмнэлийг барьж сурахад метроном тусална. Дуугаа нээгээд «♩ Метроном»-ыг дараарай.","🥁 The metronome helps you keep a song's tempo. Open a song and tap «♩ Metronome»."],
["☕ Мөргөлөөр ЭЗЭН танд юу хэлсэн бэ? «Мөргөлийн дараах яриа» хэсэгт бичиж, багтайгаа хуваалцаарай.","☕ What did the LORD say to you at the service? Share it with the team in the after-service talk."],
["📝 «Баг» цэсний «Маягтууд» хэсэгт бөглөх маягт байвал мэдээллээ оруулаарай.","📝 If there is a form for you under «Forms» in the Team menu, please fill it in."],
["🙏 ЭЗЭН чамтай үргэлж хамт байдгийг санаарай. Өнөөдөр Түүнтэй хамт цаг гаргаарай.","🙏 Remember the LORD is always with you. Spend some time with Him today."],
["🔎 Дууны нэрийг мартсан уу? Хайлтад үгийнх нь нэг хэсгийг бичээд олоорой.","🔎 Forgot a song's name? Type part of its words in the search."],
["🎼 Дуулал 100-г уншаарай. ЭЗЭНд баяртайгаар үйлчлэхийг сануулдаг богино дуулал.","🎼 Read Psalm 100, a short psalm that reminds us to serve the LORD with gladness."],
["🔄 Ээлжээ солих шаардлага гарвал «Ээлжийн хүсэлт» илгээж болно. Хэрхэн илгээх алхмыг «Гарын авлага»-аас хараарай.","🔄 Need to swap a shift? Send a shift request. See the handbook for the steps."],
["🙌 Хэн ч анзаараагүй үйлчлэлийг тань ЭЗЭН хардаг. Бүхнийг Түүнд зориулж хийгээрэй. (Колоссай 3:23)","🙌 The LORD sees the service no one else notices. Do everything for Him. (Colossians 3:23)"],
["📶 Апп-аа интернэттэй газар нэг нээсэн бол дуу, жагсаалт тань интернэтгүй ч нээгдэнэ.","📶 Once you have opened the app online, your songs and setlists open without internet too."],
["🤲 Даруу хандлага багийг нэгтгэдэг. Өнөөдөр нэг хүнийг өөрөөсөө түрүүнд тавиарай. (Филиппой 2:3)","🤲 Humility brings a team together. Put someone ahead of yourself today. (Philippians 2:3)"],
["➕ Дууны санд байхгүй дуу дуулмаар байна уу? «Дуу нэмэх хүсэлт» илгээгээрэй.","➕ Want to sing a song that is not in the library? Send a song request."],
["🕊 Ядарсан бол ЭЗЭН дээр очиж амраарай. Үйлчлэхээсээ өмнө Түүнээс хүч аваарай. (Матай 11:28)","🕊 If you are tired, come to the LORD and rest. Receive strength from Him before you serve. (Matthew 11:28)"],
["🕘 Удаан дуулаагүй дуу олмоор байвал хайлтын хажуугийн 🕘 товчийг дараарай.","🕘 To find songs you have not sung for a while, tap 🕘 next to the search."],
["🫂 Хэн нэгэнд сэтгэл дундуур байна уу? Эхлээд эвлэрээд, дараа нь магтаалаа өргөөрэй. (Матай 5:23–24)","🫂 Are you upset with someone? Make peace first, then offer your praise. (Matthew 5:23–24)"],
["😴 Амрах эсвэл ДаСэ амралтаа авах шаардлага гарвал «Маягтууд» доторх «Амралт & Багаас гарах» маягтыг бөглөөрэй.","😴 Need a break or your rest month? Fill in the rest form under «Forms»."],
["⛪ Өнөөдөр пастор болон чуулганыхаа төлөө залбираарай. Мөргөлд ирэх хүн бүр ЭЗЭНтэй уулзаг.","⛪ Pray for your pastor and church today. May everyone who comes to the service meet the LORD."],
["🔆 Бэлтгэлийн үед утасны дэлгэц унтраад байвал ⚙ тохиргооноос «Дэлгэц унтраахгүй»-г асаагаарай.","🔆 If your screen keeps turning off at rehearsal, turn on «Keep screen on» in ⚙ settings."],
["🌙 Унтахынхаа өмнө өнөөдрийг ЭЗЭНд талархалтайгаар өргөөрэй. Маргааш ч Тэр тантай хамт.","🌙 Before you sleep, offer today to the LORD with thanks. He is with you tomorrow too."],
["🙏 Залбирлын хүсэлт байгаа юу? «Санал хүсэлт» хэсгийн «🙏 Залбирлын хүсэлт»-ийг сонгоод залбирлаа оруулаарай. Зөвхөн ахлагч унших учир бүү санаа зовоорой. Харин бусадтай хуваалцахыг хүсвэл ахлагчдаа мэдэгдээрэй.","🙏 Do you have a prayer request? Choose «🙏 Prayer request» under «Feedback» and write it there. Only the leader reads it, so don't worry. If you want to share it with others, tell the leader."],
["📖 Өнөөдөр Бурханы үгийг уншиж, ЭЗЭНтэй харилцаарай.","📖 Read God's Word today and spend time talking with the LORD."]
];
const FD_WORD=[1, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25, 27, 29, 31]; /* сүнслэг, багийн дотоод ажилтай холбоогүй нь: нэвтрээгүй хүнд */
(()=>{
const DAY=864e5, LS="magtaal-feed-v1", NK="./note-log", ub=t=>t+8*36e5, X=(v,n=80)=>String(v==null?"":v).replace(/\s+/g," ").trim().slice(0,n), dot=(...a)=>a.filter(Boolean).join(" · ");
const get=()=>{ try{ return JSON.parse(localStorage.getItem(LS)||"null")||{} }catch(e){ return {} } }, put=o=>{ try{ localStorage.setItem(LS,JSON.stringify({...get(),...o})) }catch(e){} };
/* Уншсан тэмдэглэгээ: зүйл бүрийн түлхүүрийг (төрөл|id) утсан дээр, мөн checks/0000-00-00_{и-мэйл} баримтад хадгална.
   Ингэснээр өөр төхөөрөмж дээр, эсвэл утас санах ойгоо цэвэрлэсэн ч дахин «уншаагүй» болохгүй. Хуучирсныг нэгтгэж л авна, буцааж устгахгүй */
const RD="0000-00-00", uniq=a=>[...new Set(a)].slice(-110), kOf=x=>x.t+"|"+x.id; let cSig="", cUn=null, cNo=false;
const cDoc=()=>fdb.collection("checks").doc(RD+"_"+myEmail()), cOk=()=>mode==="db"&&!!fdb&&!!me&&isEditor&&!cNo;
function up(){ if(!cOk()) return; const g=get(); cDoc().set({date:RD,by:myEmail(),names:[],done:uniq(g.r||[]),at:Math.round(g.s||0)}).catch(e=>{ if(e&&e.code==="permission-denied") cNo=true }) }
function mark(K,s){ const g=get(), now=Date.now(); put({s:Math.max(s||0,g.s||now-2*DAY),r:uniq([...(g.r||[]),...K])}); up() }
function sync(){ const a=mode==="db"&&fdb&&me&&isEditor?(HOST||"")+"|"+myEmail():""; if(a===cSig) return; cSig=a; cNo=false; if(cUn) cUn(); cUn=null; if(!a) return;
  cUn=cDoc().onSnapshot(q=>{ if(q.metadata.hasPendingWrites||get().u!==me?.uid) return; const g=get(), D=q.exists?q.data():{}, R=D.done||[], r=uniq([...R,...(g.r||[])]), s=Math.max(D.at||0,g.s||0);
    const more=!q.metadata.fromCache&&(s>(D.at||0)||r.some(k=>!R.includes(k))); if(s!==(g.s||0)||r.length!==(g.r||[]).length||r.some(k=>!(g.r||[]).includes(k))){ put({s,r}); plCard() } if(more&&(s||r.length)) up() },()=>{ cUn=null }) }
const key=()=>new URL(NK,location.href.split(/[?#]/)[0]).href; let log=[];
/* Хамгийн сүүлд очсон зөвлөмж: Да–Ба 13:00, 19:00 (push функцтэй ижил тоолол) */
function tip(now){ for(let i=0,d=Math.floor(ub(now)/DAY);i<4;i++,d--){ const w=(d+3)%7; if(w>4) continue; for(const s of [1,0]){ const at=d*DAY-8*36e5+(s?19:13)*36e5; if(at<=now) { const m=/^(\S+)\s+(.+)$/u.exec(FD_TIPS[(2*(5*Math.floor((d+3)/7)+w)+s+14)%FD_TIPS.length][LANG==="en"?1:0]); return {t:"tip",id:"",at,i:m[1],h:oL("Өдрийн зөвлөмж","Tip of the day"),b:m[2]} } } } return null }
const rq=r=>r.type==="song"?oL("дуу нэмүүлэх","add a song"):r.type==="lyrics"?oL("дууны үг солих","change lyrics"):oL("жагсаалт засах","edit a setlist"), cn=r=>r.status==="can"?oL("амжина","can make it"):oL("амжихгүй","can't make it"), md=x=>/^\d{4}-\d\d-\d\d$/.test(x||"")?plMD(x):"";
function items(now){
  const me1=myEmail(), L=[], off=pnGet().off||[], add=(t,id,at,i,h,b)=>{ if(at&&at<=now+6e4&&now-at<14*DAY&&!off.includes(t)) L.push({t,id:String(id),at,i,h,b}) }, not=x=>String(x||"").toLowerCase()!==me1;
  const T=tip(now); if(T&&!off.includes("tip")) L.push(T);
  if(typeof vsToday==="function"){ const v=vsToday(); add("vs",v.d,v.at,"📖",(LANG==="en"?v.e:v.n)+" "+v.r,v.t) }
  NEWS.slice(0,3).forEach(n=>add("news",n.id,Date.parse(n.d+"T00:00:00+08:00"),"🆕",oL("Апп-д шинэ зүйл орлоо","New in the app"),LANG==="en"&&n.te||n.t));
  visSets().forEach(([id,s])=>{ if(s.vis!=="owner"&&not(s.updatedBy)) add("set",id,s.createdAt,"📋",oL("Шинэ жагсаалт","New setlist"),dot(X(s.name),md(s.date))) });
  state.groups.forEach((g,id)=>{ if(g.vis!=="owner"&&not(g.by)&&groupVisOk(g)) add("group",id,g.createdAt,"🗂",oL("Шинэ дууны багц","New song group"),X(g.name)) });
  if(canSee("shreq")||isOwner) shiftReqs.forEach(r=>{ if(not(r.by)&&(r.state||"new")==="new") add("shift",r.id,r.createdAt,"🔔",oL("Ээлжийн хүсэлт","Shift request"),dot(X(r.name),cn(r),md(r.date))) });
  shiftReqs.forEach(r=>{ if(r.by&&!not(r.by)&&/^(approved|rejected)$/.test(r.state)) add("ans","shift-"+r.id,r.createdAt,r.state==="approved"?"✅":"🔔",r.state==="approved"?oL("Ээлжийн хүсэлтийг зөвшөөрлөө","Shift request approved"):oL("Ээлжийн хүсэлтийг зөвшөөрсөнгүй","Shift request declined"),dot(md(r.date),cn(r))) });
  pendReqs.forEach((r,id)=>{ if(not(r.by)) add("req",id,r.createdAt,"📨",oL("Шинэ хүсэлт","New request"),dot(X(r.byName),rq(r),X(r.songTitle||r.setName))) });
  myReqs.forEach((r,id)=>{ if(/^(approved|rejected)$/.test(r.status)) add("ans",(r.type==="song"?"songs-":"sets-")+id,r.decidedAt||r.createdAt,r.status==="approved"?"✅":"📨",r.status==="approved"?oL("Таны хүсэлтийг зөвшөөрлөө","Your request was approved"):oL("Таны хүсэлтийг зөвшөөрсөнгүй","Your request was declined"),dot(rq(r),X(r.songTitle||r.setName))) });
  /* «Амралт, багаас гарах» маягтын нэрийг энд ч бичихгүй */
  fmSubs.forEach(x=>{ if(not(x.by)&&fmRd(x.kind)) add("form",x.id,x.createdAt,"📝",oL("Маягт бөглөлөө","Form submitted"),dot(X(x.name),x.kind==="rest"?"":tr((FM_KINDS[x.kind]||{}).t||""))) });
  const tk=fmTalk.filter(m=>!rxMsg(m.id)&&not(m.by)).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0))[0]; if(tk) add("talk",tk.id,tk.createdAt,"☕",oL("Мөргөлийн дараах яриа","After-service chat"),X(tk.name)+oL(" шинээр бичлээ"," wrote something new"));
  const own=new Set(fmTalk.filter(m=>!not(m.by)).map(m=>m.id)), one=new Set(); fmTalk.forEach(x=>{ const m=rxMsg(x.id); if(m&&own.has(m[1])&&not(x.by)&&!one.has(m[1])){ one.add(m[1]); add("rx",m[1],x.createdAt,"☕",oL("Мөргөлийн дараах яриа","After-service chat"),X(x.name)+oL(" таны бичсэнд "," reacted ")+X(x.text,12)+oL(" дарлаа"," to your message")) } });
  fbList.forEach((f,id)=>{ if(not(f.by)&&f.status==="new") add("fb",id,f.createdAt,"💬",oL("Шинэ санал хүсэлт","New feedback"),X(f.name)||oL("Нэргүй","Anonymous")) });
  if(isOwner) prList.forEach((f,id)=>{ if(not(f.by)&&f.status==="new") add("pr",id,f.createdAt,"🙏",oL("Залбирлын хүсэлт","Prayer request"),oL("Шинэ хүсэлт ирлээ","A new request has arrived")) });
  const w=new Date(ub(now)); if(w.getUTCDay()===0&&w.getUTCHours()>=17){ const n=plMine(), t=plNow(); if(n&&plDuty(n,t).some(d=>d.iso===t)) add("tk",t,Date.parse(t+"T17:00:00+08:00"),"☕",oL("Мөргөлийн дараах яриа","After-service chat"),oL("Өнөөдрийн мөргөлийн талаар бодлоо хуваалцаарай","Share your thoughts on today's service")) }
  /* Утсан дээр хадгалсан: апп-ын өгөгдлөөс мэдэх боломжгүй төрөл (хуваарь, гарын авлага, шийдвэр) */
  for(const x of log) if((x.c||"")===(HOST||"")&&["sch","book","ans"].includes(x.t)){ const o=x.t!=="sch"&&L.find(y=>y.t===x.t&&y.id===x.id); if(!o) { const m=/^(\S+)\s+(.+)$/u.exec(x.h||"")||[0,"🔔",x.h||""]; add(x.t,x.id||x.at,x.at,m[1],m[2],x.b) } }
  return L.sort((a,b)=>b.at-a.at).slice(0,100);
}
const when=(at,now)=>{ const a=new Date(ub(at)).toISOString(), d=Math.floor(ub(now)/DAY)-Math.floor(ub(at)/DAY); return d<=0?(a.slice(11,16)==="00:00"?oL("Өнөөдөр","Today"):a.slice(11,16)):d===1?oL("Өчигдөр","Yesterday"):plMD(a.slice(0,10)) };
window.fdHtml=function(){
  if(mode==="loading") return ""; const now=Date.now();
  if(!me){ const x=FD_TIPS[FD_WORD[Math.floor(ub(now)/DAY)%FD_WORD.length]][LANG==="en"?1:0], m=/^(\S+)\s+(.+)$/u.exec(x); return `<div class="hm-c fd-w" id="fd-word" data-noi18n><i>${m[1]}</i><div><small>${oL("Өнөөдрийн үг","Word for today")}</small><p>${esc(m[2])}</p></div></div>` }
  if(mode!=="db") return ""; const L=items(now), g=get(), s=g.s||now-2*DAY, R=g.r||[], nw=x=>x.t!=="tip"&&x.at>s&&!R.includes(kOf(x)), n=L.filter(nw).length, V=L; fdN=n;
  return `<div class="hm-c" id="fd-box" data-noi18n><div class="hm-l"><b>${oL("Мэдэгдэл","Notifications")}${n?` <span class="fd-n">${n}</span>`:""}</b>${n?`<button class="btn ghost small" data-fd="read">${oL("Бүгдийг уншсан","Mark all read")}</button>`:""}</div>${!n?`<div class="hm-e">✓ ${oL("Шинэ мэдэгдэл алга","Nothing new")}</div>`:""}${V.map(x=>{ const c=`<i>${x.i}</i><span><b>${esc(x.h)}</b>${x.b?`<small>${esc(x.b)}</small>`:""}</span><time>${when(x.at,now)}</time>`; return x.t==="tip"?`<div class="fd-i tip">${c}</div>`:`<button class="fd-i${nw(x)?" new":""}" data-fdt="${esc(x.t)}" data-fdi="${esc(x.id)}">${c}</button>` }).join("")}</div>`;
};
/* Толгойн 🔔: шинэ мэдэгдлийн тоо. Нэвтэрсэн хүнд EN товчны оронд гарна (хэл солих нь ⚙ дотор) */
let fdN=0, fdH="";
window.fdBell=function(){
  const s=document.getElementById("setBtn"); if(!s) return; let b=document.getElementById("fd-bell"); if(!b){ b=document.createElement("button"); b.id="fd-bell"; b.className="icon"; b.dataset.noi18n="1"; b.innerHTML=`<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9M10 20a2 2 0 0 0 4 0"/></svg><em></em>`; b.onclick=()=>{ openModal(`<div data-noi18n><div id="fd-m">${fdHtml()}</div><button class="btn" data-mclose style="width:100%;margin-top:14px">${oL("Хаах","Close")}</button></div>`); document.getElementById("modalBox").scrollTop=0 }; s.before(b) }
  const on=!!me&&mode==="db"; b.style.display=on?"":"none"; document.documentElement.toggleAttribute("data-bell",on); const h=on?fdHtml():"", e=b.lastChild; e.textContent=fdN>9?"9+":fdN||""; e.hidden=!fdN; b.setAttribute("aria-label",oL("Мэдэгдэл","Notifications")+(fdN?", "+fdN:""));
  const m=document.getElementById("fd-m"); if(m&&on&&fdH!==h) m.innerHTML=h; fdH=h;
};
const go=(k,i)=>{ closeModal(); document.querySelector('.tabs [data-tab="team"]').click(); if(typeof tvGo==="function") tvGo(k); if(i) setTimeout(()=>document.getElementById(i)?.scrollIntoView({block:"start"}),200) };
document.addEventListener("click",e=>{
  const b=e.target.closest("#fd-box [data-fd],#fd-box [data-fdt]"); if(!b) return; const D=b.dataset;
  if(D.fd==="read"){ mark(items(Date.now()).filter(x=>x.t!=="tip").map(kOf),Date.now()); return plCard() }
  mark([D.fdt+"|"+D.fdi]); if(D.fdt==="sch") go("plan"); else pnGo(D.fdt,D.fdi); plCard();
});
/* Энэ утсан дээр өөр хүн нэвтэрвэл өмнөх хүний тэмдэглэлийг устгана */
async function load(){ try{ const c=await caches.open("magtaal-note"); if(me){ const u=get().u; if(u!==me.uid){ if(u) await c.delete(key()); put({u:me.uid,...(u?{s:0,r:[]}:{})}) } } const r=await c.match(key()); log=r?await r.json():[]; if(!Array.isArray(log)) log=[] }catch(e){ log=[] } plCard() }
let T=null; const soon=()=>{ clearTimeout(T); T=setTimeout(()=>plCard(),250) };
document.addEventListener("DOMContentLoaded",()=>{
  const p=pnGo; pnGo=function(t,id){ /* утасны мэдэгдэл дээр дарж нээсэн нь ч уншсанд тооцогдоно */ if(t&&t!=="tip"){ const K=id?[t+"|"+id]:items(Date.now()).filter(x=>x.t===t).map(kOf), R=get().r||[]; if(K.some(k=>!R.includes(k))){ mark(K); soon() } } if(t==="tk"){ tkOpen=true; renderForms(); return go("more","tk-wrap") } return p(t,id) };
  const a=renderAuth; renderAuth=function(){ a(); load().then(sync) }; const f=renderFbBadge; renderFbBadge=function(){ f(); soon() }; const q=renderReqBadge; renderReqBadge=function(){ q(); soon() };
  if("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message",e=>{ if(e.data&&e.data.log) load() }); load().then(sync);
});
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) load() });
document.head.insertAdjacentHTML("beforeend",`<style>#fd-bell{position:relative;display:inline-grid;place-items:center;flex:none}#fd-bell em{position:absolute;top:-6px;right:-6px;min-width:19px;padding:0 5px;border-radius:10px;background:#d92d20;color:#fff;font:700 11.5px/19px "Golos Text",sans-serif;text-align:center}[data-bell] #langBtn{display:none}#fd-m .hm-c{border:0;padding:0;background:none}#fd-m .hm-l b{font-size:20px}.fd-i{display:flex;align-items:flex-start;gap:11px;width:100%;min-height:48px;padding:10px 0;border:0;border-top:1px solid var(--line);background:none;text-align:left;color:inherit}.fd-i i,.fd-w i{font-style:normal;font-size:20px;line-height:1.2;flex:none}.fd-i span{flex:1;min-width:0}.fd-i b{display:block;font-weight:600;font-size:15px;line-height:1.35}.fd-i small{display:block;line-height:1.45;overflow-wrap:anywhere;margin-top:1px}
.fd-i:not(.tip) small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.fd-i time{flex:none;font-size:12.5px;color:var(--muted);line-height:1.6}.fd-i.new b{font-weight:700}.fd-i.new time::after{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--accent);margin-left:6px}.fd-n{display:inline-block;min-width:21px;padding:0 6px;border-radius:99px;background:var(--accent);color:var(--on);font-size:12.5px;line-height:21px;text-align:center;vertical-align:2px}
.fd-w{display:flex;gap:13px;align-items:flex-start;margin-top:10px}.fd-w i{font-size:26px}.fd-w p{margin:3px 0 0;font-size:16.5px;line-height:1.5}</style>`);
})();
