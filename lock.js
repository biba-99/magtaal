/* 🔒 Дуу, жагсаалт, цонх нээлттэй үед ард байгаа хуудас гүйхгүй; хаахад яг байсан газраа үлдэнэ.
   Том дэлгэцэд (body.ss) зүүн талын жагсаалтыг skin.js өөрөө хариуцна */
(()=>{
const OV=".sheet.on,.lead.on,.modal.on", R=document.documentElement;
document.head.insertAdjacentHTML("beforeend",`<style>html.lk{overflow:hidden}.sheet,.modal .box,#ld-scroll{overscroll-behavior:contain}</style>`);
let y=0, t0="", wide=false, on=false;
function sync(){
  const now=!!document.querySelector(OV);
  if(now&&!on){ on=true; y=scrollY; t0=tab; wide=false; R.classList.add("lk") }
  if(on&&document.body.classList.contains("ss")) wide=true;
  if(!now&&on){ on=false; R.classList.remove("lk"); if(!wide&&tab===t0&&Math.abs(scrollY-y)>1) scrollTo(0,y) }
}
/* iPhone: гүйх юмгүй, эсвэл захдаа тулсан үед хуруу ард талын хуудсыг хөдөлгөхөөс сэргийлнэ. Бичиж байх үед (гар нээлттэй) хөндөхгүй */
let sx=0, sy=0;
const typing=()=>{ const a=document.activeElement; return !!a&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) };
document.addEventListener("touchstart",e=>{ if(e.touches.length===1){ sx=e.touches[0].clientX; sy=e.touches[0].clientY } },{passive:true});
document.addEventListener("touchmove",e=>{
  if(!on||!e.cancelable||e.touches.length!==1||typing()) return; const dx=e.touches[0].clientX-sx, dy=e.touches[0].clientY-sy; if(!dy||Math.abs(dx)>Math.abs(dy)) return;
  for(let n=e.target;n&&n!==document.body&&n!==R;n=n.parentElement){
    if(n.scrollHeight>n.clientHeight+1&&/auto|scroll/.test(getComputedStyle(n).overflowY)&&(dy>0?n.scrollTop>0:n.scrollTop+n.clientHeight<n.scrollHeight-1)) return;
  }
  e.preventDefault();
},{passive:false});
document.addEventListener("DOMContentLoaded",()=>{ const o=new MutationObserver(sync); document.querySelectorAll(".sheet,.lead,.modal").forEach(x=>o.observe(x,{attributes:true,attributeFilter:["class"]})); o.observe(document.body,{attributes:true,attributeFilter:["class"]}); sync() });
})();
