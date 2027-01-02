/* ⚡ Урт дууны жагсаалт: дэлгэц дээр болон ойр орчимд нь байгаа хэдэн арван мөрийг л зурна. Мөр бүр ижил өндөртэй тул
   бусад хэсгийн зай яг хэвээр, гүйлгэх зурвас үсрэхгүй. 1000 ч, 10000 ч дуутай байсан утасны ачаалал адил */
const vl=(()=>{
const N=16; let V=null, rh=0, hh=0, gap=8, sig="", raf=0;
const ok=()=>V&&V.C.length&&V.C[0].e.isConnected, hd=c=>`<div class="az-h" data-noi18n data-c="${esc(c)}">${esc(c)}</div>`;
/* Мөр, гарчгийн өндрийг загвар, дэлгэц солигдох бүрд нэг удаа хэмжинэ */
function measure(){
  const w=V.el.clientWidth; if(!w) return false; const s=[w,document.documentElement.dataset.skin||"",document.body.className,selMode,document.fonts?document.fonts.status:""].join("|"); if(s===sig&&rh) return false;
  const p=document.createElement("div"); p.className="vc vp"; p.innerHTML=hd("А")+V.row([" ",{title:"Ая Wg",key:"C",bpm:"70",ts:"4/4"}]); V.el.append(p); const a=p.firstChild.getBoundingClientRect().height, b=p.lastChild.getBoundingClientRect().height, g=parseFloat(getComputedStyle(V.el).rowGap)||0; p.remove();
  sig=s; if(!b||(Math.abs(a-hh)<.1&&Math.abs(b-rh)<.1&&g===gap)) return false; hh=a; rh=b; gap=g; return true }
function lay(){ let y=0; for(const c of V.C){ c.y=y; c.h=(c.c?hh+gap:0)+(c.b-c.a)*(rh+gap)-gap; c.e.style.height=c.h+"px"; y+=c.h+gap } V.el.style.setProperty("--rh",rh+"px"); V.el.style.setProperty("--hh",hh+"px") }
const put=c=>{ if(c.on) return; c.on=true; c.e.innerHTML=(c.c?hd(c.c):"")+V.list.slice(c.a,c.b).map(V.row).join(""); try{ if(window.vlFix) vlFix(c.e) }catch(e){ console.warn("vl",e) } };
function fill(){ raf=0; if(!ok()) return; const r=V.el.getBoundingClientRect(), h=innerHeight; if(!r.width||!rh){ put(V.C[0]); return } const t=-r.top; for(const c of V.C){ const d=c.y+c.h<t?t-c.y-c.h:c.y>t+h?c.y-t-h:0; if(d<h*1.3) put(c); else if(c.on&&d>h*3){ c.on=false; c.e.textContent="" } } }
function fit(){ if(!ok()) return; if(measure()) lay(); fill() }
addEventListener("scroll",()=>{ if(!raf&&ok()) raf=requestAnimationFrame(fill) },{passive:true,capture:true}); addEventListener("resize",fit); if(document.fonts) document.fonts.ready.then(fit);
document.head.insertAdjacentHTML("beforeend",`<style>.vc{display:flex;flex-direction:column;gap:inherit;flex:none}.vp{position:absolute;visibility:hidden;left:0;right:0}#songlist{position:relative}#songlist .vc:not(.vp)>.item{height:var(--rh);flex:none}#songlist .vc:not(.vp)>.az-h{height:var(--hh);flex:none}#songlist .vc .s{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}</style>`);
return {
  set(el,list,row,letter){ const C=[]; let i=0; while(i<list.length){ const c=letter?letter(list[i][1].title):null; let j=i; while(j<list.length&&(!letter||letter(list[j][1].title)===c)) j++; for(let a=i;a<j;a+=N) C.push({a,b:Math.min(j,a+N),c:a===i?c:null,e:document.createElement("div"),on:false}); i=j } C.forEach(c=>c.e.className="vc");
    const first=!V||V.el!==el; V={el,list,row,C}; el.replaceChildren(...C.map(c=>c.e)); measure(); if(rh) lay(); fill(); if(first) new ResizeObserver(()=>requestAnimationFrame(fit)).observe(el) },
  count:()=>ok()?V.list.length:0, fill, fit,
  /* Тухайн дууны мөр (зураагүй бол зурна) */
  show(id){ if(!ok()) return null; const i=V.list.findIndex(x=>x[0]===id), c=i>=0&&V.C.find(c=>i>=c.a&&i<c.b); if(!c) return null; put(c); return c.e.querySelectorAll("[data-song]")[i-c.a] },
  /* Жагсаалтын from цэгээс h өндөртэй хэсгийг өөр давхаргад яг ижил байрлалаар зурна (хуудсыг гүйлгэхгүй) */
  over(root,from,h){ if(!ok()||!rh) return false; root.innerHTML=V.C.filter(c=>c.y+c.h>from&&c.y<from+h).map(c=>`<div class="vc" style="position:absolute;left:0;right:0;top:${(c.y-from).toFixed(2)}px;height:${c.h}px">${(c.c?hd(c.c):"")+V.list.slice(c.a,c.b).map(V.row).join("")}</div>`).join(""); try{ if(window.vlFix) vlFix(root) }catch(e){ console.warn("vl",e) } return true },
  heads:()=>ok()?V.C.filter(c=>c.c):[], top:()=>V.el.getBoundingClientRect().top, head(c){ put(c); return c.e.querySelector(".az-h") }
} })();
