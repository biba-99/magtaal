/* ⚙ Тохиргоо: нэг урт жагсаалтын оронд 4 бүлэг. Мөр бүр одоогийн төлөвөө харуулж, дарахад тусдаа хуудас болж нээгдэнэ.
   Энд шинэ тохиргоо үүсгэхгүй: бусад файлын оруулсан хэсгүүдийг (skin, push, rights, host, plus, books, news, seen) зөөж эрэмбэлнэ.
   Шинэ хэсэг нэмбэл #modalBox дотор <details class="st-ntfy" id="…"> хэлбэрээр оруулахад «Нэмэлт» бүлэгт өөрөө орно */
(()=>{
const E=i=>document.getElementById(i), mk=(t,c,h)=>{ const x=document.createElement(t); if(c) x.className=c; if(h) x.innerHTML=h; return x };
const chev=(ic,t,v,on)=>`${ic} ${t}${v?` <span class="stx-v${on?" on":""}">${v}</span>`:""}`;
function row(id,ic,t,v,on,nodes){ const d=mk("details","st-ntfy"); d.id=id; d.dataset.noi18n="1"; d.append(mk("summary","",chev(ic,t,v,on)),...nodes.filter(Boolean)); return d }
const skName=()=>{ const m=skM.find(x=>x[0]===skO.m)||skM[0], s=skCur(); return (skO.s?oL(s[1],s[2])+", ":"")+oL(m[2],m[3]) };
/* Нээлттэй мөр байвал зөвхөн түүнийг хуудас болгож харуулна */
function sync(){ const X=E("stx"); if(!X) return; const o=X.querySelector(".stx-l>details[open]"), was=X.dataset.pg||"", id=o?o.id:"";
  X.querySelectorAll(".stx-l>details[open]").forEach(d=>{ if(d!==o) d.open=false }); X.querySelectorAll(".cur").forEach(x=>x.classList.remove("cur"));
  if(o){ X.dataset.pg=id; o.classList.add("cur"); o.closest(".stx-g").classList.add("cur") } else delete X.dataset.pg;
  if(was!==id){ const b=E("modalBox"); if(o){ X._y=X._y||b.scrollTop; b.scrollTop=0 } else { b.scrollTop=X._y||0; X._y=0 } } }
function build(needKey){
  const B=E("modalBox"), db=mode==="db"; if(!B||!E("st-key")||E("stx")) return; const X=mk("div"); X.id="stx"; X.dataset.noi18n="1";
  const take=i=>{ const x=E(i); if(x){ x.open=false; x.remove() } return x };
  const key=E("st-key"), save=E("st-save"), imp=E("st-imp"), nb=E("ntfybox"), ka=E("ka-sw")&&E("ka-sw").closest(".st-ntfy"), acc=E("st-out")?E("st-out").closest(".sl-song"):null, sin=E("st-in"), gd=E("st-guide"), nw=E("nw-btn"), lb=E("langBtn");
  const pn=take("pn-box"), sk=take("sk-box"), lg=take("lg-box");
  /* 1. Миний бүртгэл */
  const G1=[]; if(acc){ const out=E("st-out"), nm=E("st-name"); [nm,out].forEach(b=>{ if(b) b.className="stx-b" }); [nm,out].forEach(b=>b&&b.remove()); G1.push(acc); if(nm) G1.push(nm); G1.push(out) } else if(sin) G1.push(mk("div","stx-p")), G1[0].append(sin,mk("div","stx-h",oL("Үзэхэд нэвтрэх шаардлагагүй. Багт үйлчилдэг бол нэвтэрнэ үү.","You can look without signing in. Sign in if you serve in the team.")));
  /* 2. Энэ утас */
  if(sk) sk.querySelector("summary").insertAdjacentHTML("beforeend",` <span class="stx-v" id="stx-sk">${skName()}</span>`);
  const lang=lb&&mk("button","stx-r",chev("🌐",oL("Хэл","Language"),LANG==="en"?"English":"Монгол")); if(lang) lang.dataset.stx="lang";
  if(pn){ const s=pn.querySelector("#pn-st"); if(s) s.dataset.off=oL("Унтраалттай","Off");
    if(nb){ const old=nb.closest("details"), on=!!(old&&old.querySelector(".st-on")); pn.append(mk("div","stx-n",`<b>📲 ntfy</b> <span class="stx-v${on?" on":""}" style="margin:0">${on?oL("Идэвхтэй","On"):oL("Нэмэлт суваг","Extra channel")}</span>`),nb); if(old) old.remove() } }
  /* 3. Багийн удирдлага */
  const G3=["edbox","visbox","rg-fm","rg-bk","rg-gr"].map(take); const host=take("host-box"), hOwn=isOwner; if(hOwn) G3.push(host);
  /* 4. Нэмэлт */
  const pb=take("pb-box"); let im=null; if(imp){ const h=imp.previousElementSibling, m=E("st-impmsg"), ib=E("st-impbtn"); im=row("stx-imp","⬆",oL("Өгөгдөл оруулах","Import data"),"",0,[h,imp,ib,m]) }
  save.style.width="100%"; const kh=key.previousElementSibling, kv=!!getApiKey(); const kr=row("stx-key","📷",oL("Зургаас дуу таних","Read a song from a photo"),kv?oL("Асаалттай","On"):oL("Заавал биш","Optional"),kv,[kh,key,save]); key.style.marginBottom="10px";
  if(nw){ nw.className="stx-r"; nw.removeAttribute("style"); nw.innerHTML=chev("🆕",oL("Апп-д орсон шинэ зүйлс","What's new in the app")) }
  const rest=[...B.querySelectorAll("details.st-ntfy")].filter(d=>!d.closest("#st-guide")); rest.forEach(d=>{ d.open=false; d.remove() });
  const G=[["👤 "+oL("Миний бүртгэл","My account"),db?G1:[]],["📱 "+oL("Энэ утас","This phone"),[sk,lg,pn,lang,ka]],["👥 "+oL("Багийн удирдлага","Team management"),G3],["🛠 "+oL("Нэмэлт","More"),[nw,pb,im,kr,...rest,hOwn?null:host]]];
  X.append(mk("div","stx-top",`<button class="stx-bk" data-stx="back">‹ ${oL("Тохиргоо","Settings")}</button><h2>⚙ ${oL("Тохиргоо","Settings")}</h2><button class="icon" data-mclose aria-label="${oL("Хаах","Close")}">✕</button>`));
  if(gd) X.append(gd);
  for(const [t,L] of G){ const N=L.filter(Boolean); if(!N.length) continue; const g=mk("section","stx-g",`<h3>${t}</h3>`), l=mk("div","stx-l"); l.append(...N); g.append(l); X.append(g) }
  B.replaceChildren(X); X.addEventListener("toggle",e=>{ if(e.target.matches&&e.target.matches(".stx-l>details")) sync() },true);
  if(needKey) kr.open=true;
  /* seen.js pn-box-ийн дараа тайлбар нэмдэг: түүнийг хуудас дотор нь оруулна */
  setTimeout(()=>{ const n=pn&&pn.nextElementSibling; if(n&&n.classList.contains("help")) pn.append(n) });
}
document.addEventListener("DOMContentLoaded",()=>{ const o=openSettings; openSettings=function(k){ o(k); try{ build(k) }catch(e){ console.warn("settings",e) } } });
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-stx]"); if(b){ if(b.dataset.stx==="back") E("stx").querySelectorAll(".stx-l>details[open]").forEach(d=>d.open=false); else { E("langBtn").click(); openSettings(false) } return }
});
document.addEventListener("click",e=>{ if(e.target.closest&&e.target.closest("#sk-box")) setTimeout(()=>{ const s=E("stx-sk"); if(s) s.textContent=skName() }) },true);
document.head.insertAdjacentHTML("beforeend",`<style>.stx-top{position:sticky;top:-16px;z-index:3;background:var(--bg);display:flex;align-items:center;gap:10px;margin:-16px -2px 0;padding:14px 2px 8px}.stx-top h2{flex:1;margin:0;font-size:20px}.stx-top .icon{margin-left:auto;flex:none}.stx-bk{display:none;border:0;background:none;color:var(--accent);font-weight:600;font-size:16px;padding:8px 8px 8px 0;min-height:40px}
.stx-g{margin-top:16px}.stx-g>h3{margin:0 4px 7px;font-size:14px;font-weight:700;color:var(--muted)}.stx-l{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);overflow:hidden}.stx-l>*+*{border-top:1px solid var(--line)!important}
.stx-l>.st-ntfy,.stx-l>.sl-song{margin:0;border:0;border-radius:0;background:none;padding:0}.stx-l>.sl-song{padding:12px 14px}.stx-l>.st-ntfy>summary,.stx-r,.stx-b{position:relative;display:flex;align-items:center;gap:8px;width:100%;min-height:52px;padding:10px 36px 10px 14px;border:0;border-radius:0;background:none;text-align:left;font-size:16px;font-weight:500;line-height:1.3;color:var(--ink);cursor:pointer}
.stx-l>.st-ntfy>summary::after,.stx-l>.st-ntfy[open]>summary::after,.stx-r::after{content:"›";position:absolute;right:14px;top:50%;transform:translateY(-54%);font-size:22px;font-weight:400;color:var(--muted)}.stx-l>*>summary>span:first-of-type,.stx-r>span{margin-left:auto}.stx-v,.stx-l summary .st-on{font-size:14px;font-weight:500;color:var(--muted);text-align:right}.stx-v.on,.stx-l #pn-st:not(:empty){color:var(--ok)}#pn-st:empty::before{content:attr(data-off)}
.stx-b{color:var(--accent)}#st-out.stx-b{color:#c0392b}[data-dark] #st-out.stx-b{color:#ff8f7d}.stx-l>div.st-ntfy{padding:12px 14px}.stx-l>div.st-ntfy b{font-weight:500;font-size:16px}.stx-l>div.st-ntfy .help{border:0;background:none;padding:0;margin-top:4px}.stx-p{padding:14px}.stx-h{font-size:14px;color:var(--muted);line-height:1.45;margin-top:10px}.stx-n{margin:20px 0 4px;padding-top:14px;border-top:1px solid var(--line)}.stx-l>details.st-ntfy>:not(summary){margin-left:14px!important;margin-right:14px!important}.stx-l>.st-ntfy>:is(input,textarea,button):not(summary){width:calc(100% - 28px)!important}.stx-l>.st-ntfy>:last-child:not(summary){margin-bottom:14px}
#stx[data-pg] .stx-top h2,#stx[data-pg] #st-guide,#stx[data-pg] .stx-g:not(.cur),#stx[data-pg] .stx-g>h3,#stx[data-pg] .stx-l>:not(.cur){display:none!important}#stx[data-pg] .stx-bk{display:block}#stx[data-pg]{min-height:60vh}#stx[data-pg] .stx-l{border:0;background:none;overflow:visible}#stx[data-pg] .stx-g{margin-top:0}
#stx[data-pg] .stx-l>.cur{border:0!important}#stx[data-pg] .cur>summary{padding:4px 2px 10px;font-size:20px;font-weight:700;pointer-events:none;min-height:0}#stx[data-pg] .cur>summary::after{display:none}#stx[data-pg] .stx-l>.cur>:not(summary){margin-left:0!important;margin-right:0!important}#stx[data-pg] .cur>:is(input,textarea,button):not(summary){width:100%!important}</style>`);
})();
