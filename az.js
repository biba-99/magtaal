/* 🔤 «Дуунууд», нэрээр эрэмбэлсэн үед: баруун талд үсгийн босоо багана. Дарж чирэхэд хурууны доорх үсэг томорч,
   хажуугийнх нь аажмаар жижгэрч, жагсаалт тэр үсэг рүү шууд шилжинэ. Зөвхөн дэлгэц дээрх мөрүүдээс бүтнэ */
const AZ="АБВГДЕЁЖЗИЙКЛМНОӨПРСТУҮФХЦЧШЩЪЫЬЭЮЯABCDEFGHIJKLMNOPQRSTUVWXYZ";
const azL=t=>{ const m=/[\p{L}\p{N}]/u.exec(String(t||"")), c=m?m[0].toUpperCase():"#"; return AZ.includes(c)?c:"#" }, azR=t=>{ const i=AZ.indexOf(azL(t)); return i<0?999:i };
(()=>{
const $=s=>document.querySelector(s); let bar=null, I=[], on=false, y=0, a=0, to=0, raf=0, last=0, pick=-1, M=null, step=18, H=0, F=10;
const box=()=>document.body.classList.contains("ss")?$(".app"):null, heads=()=>[...document.querySelectorAll("#songlist .az-h")], edge=()=>{ const b=box(), q=b&&$(".qrow"); return q?q.getBoundingClientRect().bottom+6:10 };
/* Дууг дахин зурах бүрд: толгой үсгүүд, багана */
window.azPaint=show=>{
  const B=[...document.querySelectorAll("#songlist [data-song]")]; document.querySelectorAll("#songlist .az-h").forEach(x=>x.remove()); let L=[];
  if(show){ let p=""; for(const b of B){ const c=azL(b.querySelector(".t").textContent); if(c!==p){ L.push(c); p=c; const h=document.createElement("div"); h.className="az-h"; h.dataset.c=c; h.dataset.noi18n="1"; h.textContent=c; b.before(h) } } }
  on=show&&L.length>2; $("#v-songs").classList.toggle("az",on); if(!bar) make(); bar.hidden=!on; if(!on) return;
  const k=L.join(""); if(bar.dataset.k!==k){ bar.dataset.k=k; bar.querySelectorAll("b").forEach(x=>x.remove()); I=L.map(c=>{ const e=document.createElement("b"); e.textContent=c; bar.append(e); return e }) } place();
};
function make(){ bar=document.createElement("div"); bar.id="az"; bar.hidden=true; bar.dataset.noi18n="1"; bar.tabIndex=0; bar.setAttribute("role","slider"); bar.setAttribute("aria-orientation","vertical"); bar.setAttribute("aria-label",typeof oL==="function"?oL("Үсгээр шилжих","Jump to letter"):"Үсгээр шилжих"); $("#v-songs").append(bar);
  const Y=e=>e.clientY-bar.getBoundingClientRect().top;
  bar.addEventListener("pointerdown",e=>{ if(e.button) return; e.preventDefault(); try{ bar.setPointerCapture(e.pointerId) }catch(_){} y=Y(e); pick=-1; M=null; to=1; move(); run() });
  bar.addEventListener("pointermove",e=>{ if(!to) return; y=Y(e); move(); run() }); const up=()=>{ if(!to) return; flush(); to=0; run() }; bar.addEventListener("pointerup",up); bar.addEventListener("pointercancel",up); bar.addEventListener("contextmenu",e=>e.preventDefault());
  bar.addEventListener("keydown",e=>{ const d={ArrowDown:1,ArrowUp:-1}[e.key]; if(!d||!I.length) return; e.preventDefault(); go(Math.max(0,Math.min(I.length-1,now()+d))) });
  addEventListener("resize",place); new ResizeObserver(place).observe($("#songlist")); new MutationObserver(()=>{ place(); setTimeout(place,80) }).observe(document.body,{attributes:true,attributeFilter:["class"]}); let t=0; addEventListener("scroll",()=>{ if(on&&!t&&!to&&!a) t=requestAnimationFrame(()=>{ t=0; mark() }) },{passive:true,capture:true}) }
/* Байрлал: хайлтын мөрнөөс доош, «Дуу нэмэх» товчноос дээш */
function place(){ if(!on||!bar||to||a) return; const l=$("#songlist").getBoundingClientRect(); if(!l.width) return; const ss=box(), sc=ss?ss.scrollTop:scrollY, q=$(".qrow").getBoundingClientRect(), top=(ss?q.bottom:q.bottom+sc)+14, low=[".fab",".selbar",".tabs"].map(s=>$(s)).filter(x=>x&&x.offsetParent!==null||x&&getComputedStyle(x).position==="fixed"&&getComputedStyle(x).display!=="none").map(x=>x.getBoundingClientRect()).filter(r=>r.height&&r.right>l.right-60&&r.left<l.right+60&&r.top>innerHeight/2).map(r=>r.top), bot=Math.min(innerHeight-10,...low)-20;
  const h=Math.max(120,bot-top); step=Math.min(24,h/I.length); H=step*I.length; F=Math.max(8,Math.min(10.5,step*.58)); bar.style.cssText=`top:${top+(h-H)/2}px;height:${H}px;left:${l.right-5}px;--f:${F.toFixed(1)}px`; I.forEach((e,i)=>e.style.top=(i+.5)*step+"px"); mark(); draw() }
/* Одоо дэлгэцийн дээд талд байгаа үсэг */
function now(){ if(pick>=0&&to) return pick; let n=0; const t=edge()+30; heads().forEach((h,i)=>{ if(h.getBoundingClientRect().top<=t) n=i }); return n }
function mark(i=now()){ I.forEach((e,k)=>{ if(e.classList.contains("on")!==(k===i)) e.classList.toggle("on",k===i) }); if(bar&&I[i]) bar.setAttribute("aria-valuetext",I[i].textContent) }
/* Хуруу хөдөлж байхад зөвхөн үсэг томорно; жагсаалт хуруу үсэг дээр түр тогтох эсвэл авахад л нэг удаа шилжинэ.
   Үсэг бүрд мянга гаруй дууг гүйлгэвэл утас гацаж, хуудас дахин ачаалагддаг байсан */
let jt=0; function move(){ const i=Math.max(0,Math.min(I.length-1,Math.floor(y/step))); if(i===pick) return; pick=i; mark(i); clearTimeout(jt); jt=setTimeout(()=>{ jt=0; go(pick) },110) }
const flush=()=>{ if(jt){ clearTimeout(jt); jt=0; go(pick) } };
function go(i){ pick=i; const ss=box(), sy=()=>ss?ss.scrollTop:scrollY; if(!M||!to||!M.h[i]||!M.h[i].isConnected){ const L=heads(), s0=sy(), e0=edge(); M={h:L,p:L.map(x=>x.getBoundingClientRect().top+s0-e0)} } const h=M.h[i]; if(!h) return; ss?ss.scrollTop=M.p[i]:scrollTo(0,M.p[i]); if(go.h) go.h.classList.remove("hit"); go.h=h; h.classList.add("hit"); clearTimeout(go.t); go.t=setTimeout(()=>h.classList.remove("hit"),1400); mark(i); try{ navigator.vibrate&&navigator.vibrate(5) }catch(e){} }
/* Долгион: хуруунд ойр байх тусам том, зүүн тийш түрэгдэнэ */
function draw(){ bar.style.setProperty("--a",a.toFixed(2)); const p=Math.max(0,Math.min(H,y)); I.forEach((e,i)=>{ const d=(i+.5)*step-p, g=Math.exp(-(d*d)/2592)*a, k=pick===i&&to, t=!a||Math.abs(d)>230?"":`translate(-50%,-50%) translate(${(-56*g).toFixed(1)}px,${(d*.88*Math.exp(-(d*d)/10500)*a).toFixed(1)}px) scale(${(1+g*((k?33:30)/F-1)).toFixed(2)})`; if(e._t!==t) e.style.transform=e._t=t; if(e._k!==k){ e._k=k; e.classList.toggle("sel",!!k) } }) }
function run(){ if(raf){ return } last=performance.now(); raf=requestAnimationFrame(tick) }
function tick(t){ const dt=Math.min(.04,(t-last)/1000||.016); last=t; a+=(to-a)*(matchMedia("(prefers-reduced-motion:reduce)").matches?1:1-Math.exp(-dt*(to?16:11))); if(!to&&a<.004){ a=0; pick=-1 } bar.classList.toggle("act",a>0); draw(); raf=to?(Math.abs(1-a)>.004?requestAnimationFrame(tick):0):a?requestAnimationFrame(tick):0 }
document.head.insertAdjacentHTML("beforeend",`<style>#az{position:fixed;z-index:5;width:30px;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;cursor:pointer;outline-offset:-2px}#az.act{z-index:8}#az[hidden]{display:none}#az::before{content:"";position:absolute;right:-6px;top:-70px;bottom:-70px;width:150px;background:radial-gradient(ellipse 100% 50% at 100% 50%,var(--bg) 55%,transparent);opacity:var(--a,0);pointer-events:none}
#az b{position:absolute;left:14px;min-width:1.55em;height:1.55em;line-height:1.55em;text-align:center;border-radius:50%;font-size:var(--f,12px);font-weight:700;color:var(--accent);transform:translate(-50%,-50%);pointer-events:none}#az b.on{color:var(--ink)}#az b.sel{z-index:2;background:var(--accent);color:var(--on)}
#v-songs.az :is(#songlist,#sg-so,#sg-wk,#tagchips){margin-right:17px!important}.az-h{font-weight:700;font-size:15px;line-height:1.2;color:var(--muted);padding:9px 6px 0;border-radius:8px;transition:color .3s}#songlist .az-h:first-child{padding-top:0}.az-h.hit{color:var(--accent)}</style>`);
})();
