/* Доод цэс: шилэн дусал цэснээс цэс рүү гүйнэ, хуруугаар чирж болно */
(()=>{
const nav=document.querySelector("nav.tabs"); if(!nav) return;
const css=document.createElement("style"); css.textContent=`
html nav.tabs{position:fixed;z-index:6;left:14px;right:14px;bottom:calc(10px + env(safe-area-inset-bottom)*.6);max-width:500px;margin:0 auto;height:64px;padding:0 6px;border:0;border-radius:32px;display:flex;overflow:visible;
 background:color-mix(in srgb,var(--card) 76%,transparent);-webkit-backdrop-filter:blur(14px) saturate(1.7);backdrop-filter:blur(14px) saturate(1.7);
 box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 9%,transparent),inset 0 1px 0 color-mix(in srgb,#fff 45%,transparent),0 10px 30px rgba(0,0,0,.2);touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;transition:transform .28s cubic-bezier(.3,1.5,.5,1)}
html nav.tabs.nv-dn{transform:scale(1.025)}
html nav.tabs>button,html nav.tabs :is(.nv-t,.nv-b)>span{flex:1 1 0;min-width:0;max-width:none;height:64px;margin:0;padding:0;border:0;border-radius:32px;background:none;box-shadow:none;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:12.5px;font-weight:600;line-height:1.15;color:var(--ink);text-decoration:none;-webkit-tap-highlight-color:transparent}
html nav.tabs>button.on{background:none;text-decoration:none;box-shadow:none}
html nav.tabs>button,html nav.tabs>button.on{color:transparent}html nav.tabs>button>*{opacity:0}
html nav.tabs svg{display:block;width:23px;height:23px;pointer-events:none}
html nav.tabs>button:focus-visible{outline:2px solid var(--accent);outline-offset:-5px}
.nv-p,.nv-t,.nv-b{position:absolute;pointer-events:none}
.nv-p{left:0;top:0;height:56px;margin-top:4px;border-radius:40px;will-change:transform,width}
.nv-p i{position:absolute;inset:0;border-radius:inherit}
.nv-f{background:color-mix(in srgb,var(--ink) 11%,transparent)}
.nv-l{background:linear-gradient(180deg,color-mix(in srgb,#fff 20%,transparent),transparent 32%,transparent 70%,color-mix(in srgb,#fff 12%,transparent));
 box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 16%,transparent),inset 0 2px 3px color-mix(in srgb,#fff 60%,transparent),inset 9px 0 11px -9px #4fc3ff,inset -9px 0 11px -9px #ff7ac0,inset 0 -5px 7px -5px #ffc76b,0 5px 16px rgba(0,0,0,.18)}
.nv-t,.nv-b{inset:-12px 0;padding:12px 6px;display:flex;border-radius:0}
html nav.tabs .nv-t>span{color:var(--accent)}html .nv-t>span>*{transform:scale(var(--z,1))}
html :is(.selbar,.draftbar){bottom:calc(86px + env(safe-area-inset-bottom)*.6)}html nav.tabs .nbadge{top:7px;left:calc(50% + 6px);right:auto;transform:none}
`; document.head.appendChild(css);
const P=document.createElement("div"); P.className="nv-p"; P.innerHTML='<i class="nv-f"></i><i class="nv-l"></i>';
const T=document.createElement("div"); T.className="nv-t"; T.setAttribute("aria-hidden","true");
const N=T.cloneNode(); N.className="nv-b"; nav.prepend(P); nav.append(N,T);
const B=()=>[...nav.querySelectorAll(":scope>button")], F=P.children[0], L=P.children[1], still=matchMedia("(prefers-reduced-motion:reduce)");
let x=null,v=0,g=0,w=0,down=false,px=0,moved=false,run=0,last=0,sig="";
/* x: дуслын төв, v: хурд, g: 0 — амарсан, 1 — шил болсон */
const mid=b=>b.offsetLeft+b.offsetWidth/2, cur=()=>B().find(b=>b.classList.contains("on"))||B()[0];
const copy=()=>{ const s=B().map(b=>b.innerHTML).join("|"); if(s===sig) return; sig=s; N.innerHTML=T.innerHTML=B().map(b=>`<span>${b.innerHTML}</span>`).join("") };
const near=c=>B().reduce((a,b)=>Math.abs(mid(b)-c)<Math.abs(mid(a)-c)?b:a);
const clampX=c=>{ const A=B(); return Math.max(mid(A[0]),Math.min(mid(A[A.length-1]),c)) };
function draw(){ const W=nav.clientWidth, st=Math.min(26,Math.abs(v)*.016), pw=w+g*14+st, ph=56+g*18-st*.25, l=x-pw/2, t=(64-ph)/2;
  P.style.width=pw+"px"; P.style.height=ph+"px"; P.style.marginTop="0"; P.style.transform=`translate(${l}px,${t}px)`; F.style.opacity=1-g; L.style.opacity=g;
  T.style.setProperty("--z",1+g*.14); const c=`inset(${t+12}px ${W-l-pw}px ${64-t-ph+12}px ${l}px round ${ph/2}px)`; T.style.clipPath=c; T.style.webkitClipPath=c;
  /* доод давхарга: дуслын доторх хэсгийг нүхэлнэ, эс бөгөөс дүрс давхарлана */
  const h=ph/2, q=`path(evenodd,"M0 0H${W}V88H0ZM${l+h} ${t+12}H${l+pw-h}A${h} ${h} 0 0 1 ${l+pw-h} ${t+12+ph}H${l+h}A${h} ${h} 0 0 1 ${l+h} ${t+12}Z")`; N.style.clipPath=q; N.style.webkitClipPath=q }
function step(now){ const dt=Math.min(.032,(now-last)/1000||.016); last=now; const to=down?clampX(px):mid(cur()), k=down?620:300, d=down?44:25;
  for(let i=0;i<2;i++){ v+=((to-x)*k-v*d)*dt/2; x+=v*dt/2 }
  const far=Math.abs(to-x), G=down||far>5?1:0; g+=(G-g)*Math.min(1,dt*(G?16:9)); draw();
  if(down||far>.2||Math.abs(v)>2||g>.01) run=requestAnimationFrame(step); else { x=to; v=0; g=0; run=0; draw() } }
const go=()=>{ if(!nav.clientWidth) return; w=B()[0].offsetWidth; if(x==null||still.matches){ x=mid(cur()); v=g=0; return draw() } if(!run){ last=performance.now(); run=requestAnimationFrame(step) } };
const at=e=>{ const r=nav.getBoundingClientRect(); return (e.clientX-r.left)*nav.offsetWidth/r.width };
nav.addEventListener("pointerdown",e=>{ if(e.button) return; down=true; moved=false; px=at(e); nav.dataset.sx=px; nav.classList.add("nv-dn"); try{ nav.setPointerCapture(e.pointerId) }catch(_){} go() });
nav.addEventListener("pointermove",e=>{ if(!down) return; px=at(e); if(Math.abs(px-nav.dataset.sx)>8) moved=true });
const up=e=>{ if(!down) return; down=false; nav.classList.remove("nv-dn"); if(e.type==="pointerup") { const b=near(moved?clampX(x+v*.04):px); document.dispatchEvent(new CustomEvent("nvtap")); b.click() } go() };
nav.addEventListener("pointerup",up); nav.addEventListener("pointercancel",up);
/* Хуруугаар дарсныг дээр шийдсэн тул хөтчийн давхар click-ийг хаяна (гар товчлуурынх detail=0) */
nav.addEventListener("click",e=>{ if(e.isTrusted&&e.detail>0){ e.stopImmediatePropagation(); e.preventDefault() } },true);
nav.addEventListener("contextmenu",e=>e.preventDefault());
new MutationObserver(M=>{ if(M.every(m=>T.contains(m.target)||N.contains(m.target)||P.contains(m.target)||m.target===nav)) return; copy(); go() }).observe(nav,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["class","style"]});
new ResizeObserver(()=>{ if(nav.clientWidth){ w=B()[0].offsetWidth; if(!down&&!run){ x=mid(cur()); draw() } } }).observe(nav);
copy(); go();
})();
