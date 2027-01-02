/* 🏠 Нүүр: апп нээхэд хүн бүр өөрийн дараагийн үйлчлэлээ нэг дороос харна (өдөр, үүрэг, бэлтгэл, дуу, хамт үйлчлэх хүмүүс).
   Толгойн зураг өглөө, өдөр, оройд өөр; өнгө нь сонгосон загварыг (🎨 Харагдац) дагана. Шинэ өгөгдөл уншихгүй, ачаалсан зүйлээс л бүтнэ.
   «Дуунууд» дээр байсан «Миний дараагийн үйлчлэл» карт (plCard) үүнд шилжсэн */
(()=>{
const E=i=>document.getElementById(i), H=()=>new Date().getHours();
const part=h=>h>=5&&h<11?"am":h>=11&&h<18?"day":"pm";
const hi=p=>({am:oL("Өглөөний мэнд","Good morning"),day:oL("Өдрийн мэнд","Good afternoon"),pm:oL("Оройн мэнд","Good evening")})[p];
const mon=iso=>LANG==="en"?["January","February","March","April","May","June","July","August","September","October","November","December"][+iso.slice(5,7)-1]:+iso.slice(5,7)+"-р сар";
const pt=(x,y,r,a)=>(x+r*Math.cos(a)).toFixed(0)+" "+(y+r*Math.sin(a)).toFixed(0);
function scene(p){
  const W=Math.min(innerWidth,760)>=560?760:390, k=W/390, X=W-84, Y=p==="day"?186:212, q=d=>d.replace(/(\d+) (\d+)/g,(m,x,y)=>Math.round(x*k)+" "+y); let r="";
  if(p!=="pm") for(let i=.5;i<24;i+=2) r+=`M${X} ${Y}L${pt(X,Y,900,Math.PI*i/12)}L${pt(X,Y,900,Math.PI*(i+1)/12)}Z`;
  const st=[[16,186],[284,74],[318,98],[346,66],[374,88],[366,124],[290,128],[376,184],[52,192]].map(([x,y])=>`M${Math.round(x*k)} ${y}h.1`).join("");
  return `<svg viewBox="0 0 ${W} 270" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${p==="pm"?`<path d="${st}" class="s"/><path d="M322 146a24 24 0 1 0 22 34a20 20 0 0 1-22-34z" transform="translate(${W-390} 0)" class="o"/>`:`<path d="${r}" class="r"/><circle cx="${X}" cy="${Y}" r="${p==="day"?34:42}" class="o"/>`}<path d="${q("M0 226C40 204 78 190 112 200C150 212 168 230 214 214C262 196 300 176 390 204L390 270L0 270Z")}" class="b"/><path d="${q("M0 248C70 224 120 230 176 244C246 260 316 230 390 236L390 270L0 270Z")}" class="f"/></svg>`;
}
/* Тухайн өдрийн баг: хүн бүр нэг удаа, удирдагч нь эхэнд */
function crew(iso){
  const P=new Map(); for(const [k,o] of ckApi.onDay(iso)) for(const n of o.who){ const p=P.get(low(n))||{n,r:[],l:0}; const t=k==="lead"?oL("Удирдагч","Leader"):tr(o.role||""); if(k==="lead") p.l=1; if(t&&!p.r.includes(t)) k==="lead"?p.r.unshift(t):p.r.push(t); P.set(low(n),p) }
  return [...P.values()].sort((a,b)=>b.l-a.l);
}
const sunIso=()=>thisSundayIso();
function html(){
  const p=part(H()), db=mode==="db", load=mode==="loading", see=!load&&canSee("sched")&&schedDocs.size>0, who=see?plMine():null, L=who?plDuty(who,plNow()):[], d=L[0]||null, near=see?ckApi.nextDay():"", iso=d?d.iso:near||sunIso();
  const nm=(db&&me?meName():(plPick()!=="-"&&plPick())||"").trim(), sp=d?d.sp:see?((((schedDocs.get(iso.slice(0,4))||{}).special||{})[iso]||{}).name||""):"", C=see?crew(iso):[], lead=C.find(x=>x.l);
  const big=d?d.roles.join(", "):sp?tr(sp):oL("Мөргөл","Service"), sub=d?oL("үйлчлэлтэй байна",""):lead?oL("Удирдагч: ","Leader: ")+lead.n:"";
  let h=`<div class="hm-h ${p}" id="hm-top">${scene(p)}<div class="hm-t"><span>${hi(p)}${nm?`<strong>${esc(nm)}</strong>`:""}</span>${load?"":`<b>${plWhen(iso)}</b>`}</div>${load?"":`<div class="hm-d"><i>${+iso.slice(8)}</i><div><small>${mon(iso)}, ${d&&d.fri?esc(oL("Баасан гарагийн залбирал","Friday prayer")):plDay(iso)+(d&&sp?" · "+esc(tr(sp)):"")}</small>${d?`<small class="me">${oL("Та энэ өдөр","On this day you serve:")}</small>`:""}<h2>${esc(big)}</h2>${sub?`<small>${esc(sub)}</small>`:""}</div></div>`}</div>`;
  if(load) return h+`<div class="empty">${oL("Ачаалж байна…","Loading…")}</div>`;
  if(typeof hmNotice==="function") try{ h+=hmNotice() }catch(e){ console.warn("notice",e) } /* 📣 Ахлагчийн зарлал: fri.js */
  const G=[], F=typeof fdHtml==="function"?fdHtml():""; if(!me) h+=F;
  /* Өөрт нь үйлчлэл байхгүй ойрын мөргөл */
  if(d&&near&&near<d.iso){ const l=crew(near).find(x=>x.l); h+=`<button class="hm-n" data-hm="sched"><span>${plMD(near)}, ${plDay(near)}: ${oL("танд үйлчлэл алга","you are not serving")}${l?`. ${oL("Удирдагч","Leader")} ${esc(l.n)}`:""}</span><em>›</em></button>` }
  if(see&&who&&!d) h+=`<div class="hm-n">${oL("Хуваарьт танд үйлчлэх өдөр үлдээгүй байна.","You have no more serving days on the schedule.")}</div>`;
  if(see&&!who) h+=db&&me?`<div class="hm-n">${oL("Таны хаяг хуваарьтай холбогдоогүй байна. Хуваарьт үйлчилдэг бол ахлагчдаа хэлээрэй.","Your account is not linked to the schedule. If you serve, tell your leader.")}</div>`:`<button class="hm-n" data-pl="pick"><span>${oL("Багт үйлчилдэг бол нэрээ сонгоорой","Serving in the team? Pick your name")}</span><em>›</em></button>`;
  const k=d&&ckApi.mine(); if(k&&k.n){ const all=k.ok===k.n, c=2*Math.PI*21; G.push(`<button class="hm-c hm-p${all?" ok":""}" data-hm="chk"><svg viewBox="0 0 52 52" width="52" height="52" aria-hidden="true"><circle cx="26" cy="26" r="21"/><circle cx="26" cy="26" r="21" class="v" stroke-dasharray="${(c*k.ok/k.n).toFixed(1)} 200" ${k.ok?"":'style="display:none"'}/></svg><span><b>${all?oL("Бүгд бэлэн","All set"):oL("Бэлтгэл","Preparation")+" "+k.ok+"/"+k.n}</b><small>${all?oL("ЭЗЭН үйлчлэлийг тань ерөөг","May the LORD bless your service"):oL("Дараагийнх: ","Next: ")+esc(k.next)}</small></span><em>›</em></button>`) }
  if(me&&F) G.push(F); const TR=typeof trHome==="function"?trHome():""; if(TR) G.push(TR);
  const S=visSets().filter(([,s])=>s.date===iso); let s1=S.map(([id,s])=>{ const I=(s.items||[]).map((it,i)=>[it,i,songOf(it)]).filter(x=>x[2]); return `<div class="hm-c"><div class="hm-l"><b>${esc(s.name||oL("Жагсаалт","Setlist"))}</b><small>${I.length} ${oL("дуу",I.length===1?"song":"songs")}</small></div>${I.map(([it,i,x])=>`<button class="hm-s" data-hms="${esc(id)}" data-i="${i}"><span class="keybadge">${esc(it.key||x.key||"–")}</span><b>${esc(x.title||"")}</b><small>${x.bpm?esc(x.bpm)+" BPM":""}</small></button>`).join("")||`<div class="hm-e">${oL("Дуу хараахан ороогүй","No songs yet")}</div>`}<div class="row" style="gap:8px;margin-top:10px"><button class="btn small" style="flex:1" data-hms="${esc(id)}">${oL("Жагсаалт нээх","Open setlist")}</button>${I.length?`<button class="btn primary small" style="flex:1" data-hml="${esc(id)}">▶ ${oL("Удирдах","Lead")}</button>`:""}</div></div>` }).join("");
  G.push(s1||`<div class="hm-c"><div class="hm-l"><b>${oL("Дууны жагсаалт","Setlist")}</b></div><div class="hm-e">${oL("Энэ өдрийн жагсаалт хараахан гараагүй байна.","The setlist for this day is not ready yet.")}</div></div>`);
  if(C.length) G.push(`<div class="hm-c"><div class="hm-l"><b>${d?oL("Хамт үйлчлэх хүмүүс","Serving together"):oL("Үйлчлэх хүмүүс","Who serves")}</b><small>${C.length} ${oL("хүн",C.length===1?"person":"people")}</small></div><div class="hm-w">${C.map(x=>`<div><span class="avatar${x.l?" head":""}">${esc([...x.n][0]||"")}</span><b>${esc(x.n)}</b><small>${esc(x.r.join(", "))}</small></div>`).join("")}</div></div>`);
  if(d) G.push(`<div class="hm-c"><div class="hm-l"><b>${oL("Дараагийн өдрүүд","After that")}</b></div>${L.length>1?`<div class="chips" style="margin-top:6px">${L.slice(1,7).map(x=>`<span class="chip">${plMD(x.iso)}${x.sp?" "+esc(tr(x.sp)):""} · ${esc(x.roles.join(", "))}</span>`).join("")}</div>`:`<div class="hm-e">${oL("Өөр өдөр алга","No other days")}</div>`}<div class="row" style="gap:8px;margin-top:12px"><button class="btn small" style="flex:1" data-hm="sched">${oL("Хуваарь харах","Open schedule")}</button><button class="btn small" style="flex:1" data-pl="cant">${oL("Ирж чадахгүй","I can't make it")}</button></div>${db&&me?"":`<button class="btn ghost small" data-pl="pick" style="margin-top:6px">${oL("Нэр солих","Change name")}</button>`}</div>`);
  return h+`<div class="hm-g">${G.join("")}</div>`;
}
let last="";
function paint(){ const v=E("v-home"); if(!v) return; let h; try{ h=html() }catch(e){ console.warn("home",e); return } if(h===last&&v.firstChild) return; last=h; v.innerHTML=h }
plCard=paint; /* renderTeam, renderSets бүрийн дараа дуудагдана */
const go=k=>{ const b=document.querySelector(`.tabs [data-tab="${k}"]`); if(b) b.click() };
document.addEventListener("click",e=>{
  if(e.target.closest('.tabs [data-tab="home"]')) return paint(); const t=e.target.closest("#v-home [data-hm],#v-home [data-hms],#v-home [data-hml]"); if(!t) return; const D=t.dataset;
  if(D.hml) return openLead(D.hml); if(D.hms){ openSet(D.hms); if(D.i) openLead(D.hms,+D.i); return }
  go("team"); if(D.hm==="chk"){ ckShow(); setTimeout(()=>E("ck-box")&&E("ck-box").scrollIntoView({block:"start"}),120) }
});
document.addEventListener("DOMContentLoaded",()=>{ const o=renderSongs; renderSongs=function(){ o(); paint() }; paint(); setInterval(paint,60000); addEventListener("resize",paint) });
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) paint() });
document.head.insertAdjacentHTML("beforeend",`<style>.hm-h{position:relative;min-height:270px;border-radius:calc(var(--radius) + 6px);overflow:hidden;background:var(--accent-soft);--g:var(--bg);background:color-mix(in srgb,var(--accent) 27%,var(--g));color:var(--ink)}.hm-h svg{position:absolute;inset:0;width:100%;height:100%}
.hm-h .r{fill:color-mix(in srgb,var(--accent) 17%,var(--g))}.hm-h .o{fill:#fff0c2}.hm-h .b{fill:color-mix(in srgb,var(--accent) 62%,var(--g))}.hm-h .f{fill:var(--accent)}.hm-h .s{stroke:#ffe9c9;stroke-width:3;stroke-linecap:round;fill:none}
[data-dark] .hm-h .o{fill:#f3d79a}[data-dark] .hm-h .b{fill:color-mix(in srgb,var(--accent) 45%,var(--g))}[data-dark] .hm-h .f{fill:color-mix(in srgb,var(--accent) 68%,var(--g))}.hm-h.pm{--g:#151021;color:#fff}.hm-h.pm .b{fill:color-mix(in srgb,var(--accent) 48%,var(--g))}.hm-h.pm .f{fill:color-mix(in srgb,var(--accent) 76%,var(--g))}
.hm-t,.hm-d{position:relative}.hm-t{display:flex;align-items:flex-start;gap:10px;padding:16px 16px 0;font-weight:500;font-size:14.5px}.hm-t span{flex:1;min-width:0}.hm-t b{background:var(--card);color:var(--ink);border-radius:99px;padding:6px 12px;font-size:13px;font-weight:700;white-space:nowrap}.hm-t strong{display:block;font-size:18px;font-weight:700;line-height:1.25;overflow-wrap:anywhere}
.hm-d{display:flex;align-items:center;gap:16px;padding:12px 16px 104px}.hm-d i{font-style:normal;font-weight:700;font-size:104px;line-height:.9;letter-spacing:-.06em;padding-right:.04em}.hm-d>div{min-width:0}.hm-d small{display:block;font-size:14.5px;font-weight:500}.hm-d .me{margin-top:8px}.hm-d .me,.hm-d .me~small{font-size:16px;font-weight:600}.hm-d h2{font-size:26px;line-height:1.12;margin:3px 0 4px;font-weight:700;letter-spacing:-.01em;overflow-wrap:anywhere}
.hm-n{display:flex;width:100%;align-items:center;gap:10px;text-align:left;margin-top:10px;padding:12px 14px;border:0;border-radius:var(--radius);background:var(--accent-soft);color:var(--ink);font-size:14.5px;line-height:1.4}.hm-n span{flex:1}#v-home em{font-style:normal;font-size:24px;line-height:1;color:var(--accent)}
.hm-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:10px;margin-top:10px;align-items:start}.hm-c{min-width:0;background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:13px 14px;text-align:left;color:var(--ink)}.hm-p{grid-column:1/-1;display:flex;align-items:center;gap:14px;width:100%}.hm-p span{flex:1;min-width:0}.hm-p b{display:block;font-size:17px}.hm-c small{color:var(--muted);font-size:13.5px}
.hm-p circle{fill:none;stroke:var(--line);stroke-width:7}.hm-p .v{stroke:var(--accent);stroke-linecap:round;transform:rotate(-90deg);transform-origin:center}.hm-p.ok .v{stroke:var(--ok)}.hm-l{display:flex;align-items:baseline;gap:10px;margin-bottom:4px}.hm-l b{flex:1;font-size:16.5px}.hm-e{color:var(--muted);font-size:14.5px;line-height:1.45;padding:4px 0}
.hm-s{display:flex;align-items:center;gap:12px;width:100%;min-height:48px;padding:5px 0;border:0;border-top:1px solid var(--line);background:none;text-align:left;color:inherit}.hm-s b{flex:1;min-width:0;font-weight:600;font-size:16px;overflow-wrap:anywhere}.hm-s small{white-space:nowrap}.hm-s .keybadge{flex:none}
.hm-w{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:14px 6px;margin-top:10px}.hm-w>div{display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0}.hm-w .avatar{width:44px;height:44px;font-size:17px}.hm-w b{font-size:13.5px;margin-top:5px;max-width:100%;overflow-wrap:anywhere}.hm-w small{font-size:12px;line-height:1.25}
[data-skin=ray] .hm-c{border-color:transparent;box-shadow:0 1px 2px rgba(29,39,56,.05),0 6px 18px rgba(29,39,56,.06)}[data-skin=ray] .hm-d i{font-weight:800}[data-skin=book] .hm-h{border-radius:3px}[data-skin=desk] .hm-h{border-radius:6px}@media(max-width:350px){.hm-d i{font-size:84px}.hm-d h2{font-size:22px}}</style>`);
})();
