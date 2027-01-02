/* 🖼 Апп-ын лого, өнгө: 19 лого × 9 өнгө × 3 дэвсгэр. Сонголт зөвхөн энэ утсанд (magtaal-logo); ахлагчийн тогтоосон анхны лого schedule/rules.logo-д.
   Нүүр дэлгэцийн дүрс: logo/{лого-өнгө-дэвсгэр}.png ба .json (manifest). Зургуудыг энэ файлын logoSvg-ээс үүсгэсэн тул зураг өөрчилбөл logo/-г дахин үүсгэнэ */
const LG=(()=>{
/* Логоны зураг: 100×100. f — дүрсний өнгө, b — дэвсгэр, d — дэвсгэрийн бараан/цайвар өнгө, s — онцлох өнгө */
const LOGOS=[
["ray","Туяа",(f,b,d,s)=>{ let r=""; for(let i=.5;i<12;i+=2){ const p=a=>`${(50+120*Math.cos(Math.PI*a/12)).toFixed(1)} ${(64-120*Math.sin(Math.PI*a/12)).toFixed(1)}`; r+=`M50 64L${p(i)}L${p(i+1)}Z` } return `<path d="${r}" fill="${f}" opacity=".26"/><circle cx="50" cy="63" r="17" fill="${s}"/><path d="M0 72C18 60 34 60 50 67C68 75 84 72 100 62V100H0Z" fill="${f}"/><path d="M0 86C22 76 40 80 58 86C74 91 88 88 100 82V100H0Z" fill="${d}"/>` }],
["note","Нот",(f)=>`<g fill="${f}"><path d="M39 29L77 21V35L39 43Z"/><path d="M39 31H45V68H39ZM71 24H77V61H71Z"/><ellipse cx="34" cy="69" rx="12" ry="9" transform="rotate(-20 34 69)"/><ellipse cx="66" cy="62" rx="12" ry="9" transform="rotate(-20 66 62)"/></g>`],
["cross","Загалмай нот",(f,b,d,s)=>`<path d="M51 16H59V72H51ZM37 32H73V40H37Z" fill="${f}"/><ellipse cx="46" cy="73" rx="14" ry="10.5" transform="rotate(-20 46 73)" fill="${s}"/>`],
["fire","Дөл",(f,b,d,s)=>`<path d="M52 12C55 30 77 38 77 61A27 27 0 0 1 23 61C23 47 32 42 34 31C41 35 44 40 45 46C51 38 53 26 52 12Z" fill="${f}"/><path d="M50 82A13 13 0 0 1 37 69C37 60 46 57 50 47C54 57 63 60 63 69A13 13 0 0 1 50 82Z" fill="${s}"/>`],
["wave","Дуу хоолой",(f,b,d,s)=>`<g fill="${f}">${[[13,16],[24,34],[35,22],[59,22],[70,34],[81,16]].map(([x,h])=>`<rect x="${x}" y="${54-h/2}" width="6" height="${h}" rx="3"/>`).join("")}</g><path d="M50 19V82M37 33H63" stroke="${s}" stroke-width="7.5" stroke-linecap="round" fill="none"/>`],
["m","М үсэг",(f,b,d,s)=>`<path d="M31 70V28L53 52L75 28V64" stroke="${f}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" fill="none"/><ellipse cx="25" cy="71" rx="11.5" ry="8.5" transform="rotate(-20 25 71)" fill="${s}"/><ellipse cx="69" cy="66" rx="11.5" ry="8.5" transform="rotate(-20 69 66)" fill="${s}"/>`]];
/* [түлхүүр, нэр, үндсэн, бараан, цайвар дэвсгэр, шөнө дээрх өнгө] */
const COLS=[["blue","Хөх","#1f5fbf","#123d80","#e7effb","#7fb0ff"],["green","Ногоон","#2b7a4b","#174b2c","#e6f3ea","#7ed3a0"],["red","Улаан","#b92b33","#751720","#fbe9e9","#ff8d8d"],["purple","Нил ягаан","#6a3fa8","#42236e","#f0e9fa","#c0a0f5"],["teal","Оюу","#0c7a7d","#07494b","#e2f3f3","#67d2d1"],["pink","Ягаан","#c23a75","#7c1e48","#fce8f0","#ff9cc4"],["gold","Алтан шар","#a86a00","#694100","#fdf1d8","#ffcf5c"],["night","Хар","#23262e","#0f1116","#eceef2","#dfe4ee"],["clay","Одоогийн","#b4532a","#773215","#fbeae1","#f0a070"]];
const STY=[["full","Дүүрэн"],["light","Цайвар"],["dark","Шөнө"]];
function logoSvg(l,c,st,sz){ const L=LOGOS.find(x=>x[0]===l), C=COLS.find(x=>x[0]===c), [,,m,d,w,g]=C; let b,f,dd,s; if(st==="full"){ b=m; f="#fff8ee"; dd=d; s=l==="ray"?"#ffe1a0":c==="gold"?"#ffe9b8":"#ffd98a"; if(l==="ray"){ f="#fff8ee"; }  if(c==="gold"){ b="#f4b41f"; dd="#a86a00"; f=l==="ray"?"#fff8ee":"#472c00"; s="#fff8ee" } } else if(st==="light"){ b=w; f=m; dd=d; s=l==="ray"?"#f2b632":c==="gold"?"#d99400":"#e0a020" } else { b="#14161c"; f=g; dd=m; s="#ffe1a0" }
  let body=L[2](f,b,dd,s); if(l==="ray"&&st==="full") body=body.replace(/(C18 60[^>]*fill=")[^"]+/,"$1"+(c==="gold"?"#d48a00":mix(m,"#ffffff",.38))); if(l==="ray"&&st==="dark"&&c==="night") body=body.replace(new RegExp(m+'"/>$'),'#3a3f4b"/>'); if(l==="fire"&&st==="light") body=body.replace(new RegExp(s),"#ffd98a");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"${sz?` width="${sz}" height="${sz}"`:""}><rect width="100" height="100" fill="${b}"/>${body}</svg>` }
function mix(a,b,t){ const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), A=p(a), B=p(b); return "#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join("") }
const arc=(cx,cy,r,a)=>{ const c=Math.cos(a*Math.PI/180)*r, s=Math.sin(a*Math.PI/180)*r, F=n=>n.toFixed(1); return `M${F(cx+c)} ${F(cy-s)}A${r} ${r} 0 0 1 ${F(cx+c)} ${F(cy+s)}M${F(cx-c)} ${F(cy-s)}A${r} ${r} 0 0 0 ${F(cx-c)} ${F(cy+s)}` };
const V3=[
["harp","Босоо хуур",(f,b,d,s)=>`<path d="M25 24C12 48 24 74 50 80C76 74 88 48 75 24" stroke="${f}" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M38 40V70M62 40V70" stroke="${f}" stroke-width="4" stroke-linecap="round"/><path d="M50 14V78M30 36H70" stroke="${s}" stroke-width="8.5" stroke-linecap="round"/>`],
["pick","Медиатор",(f,b,d,s)=>`<path d="M50 87C39 87 15 52 14 35C13 19 30 14 50 14C70 14 87 19 86 35C85 52 61 87 50 87Z" fill="${f}"/><path d="M50 25V69M34.5 39.5H65.5" stroke="${b}" stroke-width="9.5" stroke-linecap="round"/>`],
["sound","Цуурай",(f,b,d,s)=>`<path d="M50 17V83M35 36H65" stroke="${f}" stroke-width="10" stroke-linecap="round"/><path d="${arc(50,50,28,40)}${arc(50,50,41,40)}" stroke="${s}" stroke-width="7" stroke-linecap="round" fill="none"/>`],
["mic","Микрофон",(f,b,d,s)=>`<rect x="32" y="11" width="36" height="51" rx="18" fill="${f}"/><path d="M50 20V53M40 31H60" stroke="${b}" stroke-width="7" stroke-linecap="round"/><path d="M21 44C21 63 33 73 50 73C67 73 79 63 79 44M50 73V88M36 88H64" stroke="${s}" stroke-width="7" stroke-linecap="round" fill="none"/>`],
["book","Дууны ном",(f,b,d,s)=>`<path d="M50 64C40 54 25 51 11 54V82C25 79 40 81 50 90C60 81 75 79 89 82V54C75 51 60 54 50 64Z" fill="${f}"/><path d="M50 64V88" stroke="${b}" stroke-width="3"/><path d="M50 13V50M36 26H64" stroke="${s}" stroke-width="9" stroke-linecap="round"/>`],
["head","Чихэвч",(f,b,d,s)=>`<path d="M21 62V50A29 29 0 0 1 79 50V62" stroke="${f}" stroke-width="8" fill="none"/><rect x="13" y="54" width="17" height="29" rx="7.5" fill="${f}"/><rect x="70" y="54" width="17" height="29" rx="7.5" fill="${f}"/><path d="M50 36V82M38 50H62" stroke="${s}" stroke-width="8.5" stroke-linecap="round"/>`]];
const hd=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" transform="rotate(-22 ${x} ${y})" fill="${c}"/>`;
const rays=(x,y,f,o)=>{ let r=""; for(let i=0;i<24;i+=2){ const p=a=>`${(x+140*Math.cos(Math.PI*a/12)).toFixed(1)} ${(y-140*Math.sin(Math.PI*a/12)).toFixed(1)}`; r+=`M${x} ${y}L${p(i-.5)}L${p(i+.5)}Z` } return `<path d="${r}" fill="${f}" opacity="${o}"/>` };
const V={
m:[["Зузаан",(f,b,d,s)=>`<path d="M38 69V27L57 47L76 27V62" stroke="${f}" stroke-width="10.5" stroke-linejoin="round" stroke-linecap="butt" fill="none"/>${hd(30.5,70,14.5,10.8,s)}${hd(68.5,63,14.5,10.8,s)}`],
["Загалмайтай",(f,b,d,s)=>`<path d="M21 78V36L50 64L79 36V78" stroke="${f}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round" fill="none"/><path d="M50 15V47M39.5 26H60.5" stroke="${s}" stroke-width="7.5" stroke-linecap="round" fill="none"/>`],
["Туяатай",(f,b,d,s)=>`${rays(50,62,f,.2)}<path d="M38 69V27L57 47L76 27V62" stroke="${f}" stroke-width="10.5" stroke-linejoin="round" fill="none"/>${hd(30.5,70,14.5,10.8,s)}${hd(68.5,63,14.5,10.8,s)}`]],
cross:[["Зузаан",(f,b,d,s)=>`<path d="M57 17V72M36 36H78" stroke="${f}" stroke-width="10.5" stroke-linecap="round" fill="none"/>${hd(45.5,74,18,13.2,s)}`],
["Хос нот",(f,b,d,s)=>`<path d="M36 70V36H82M67 15V64" stroke="${f}" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>${hd(28,71.5,13.5,10.2,s)}${hd(59,65.5,13.5,10.2,s)}`],
["Туяатай",(f,b,d,s)=>`${rays(55,37,f,.2)}<path d="M55 15V72M35 37H75" stroke="${f}" stroke-width="9.5" stroke-linecap="round" fill="none"/>${hd(44.5,74,16.5,12.2,s)}`]]};
{ const at=LOGOS.findIndex(x=>x[0]==="cross"); LOGOS.splice(at,1); LOGOS.splice(LOGOS.findIndex(x=>x[0]==="m"),1);
LOGOS.unshift(...V3,["m","М үсэг 1",V.m[0][1]],["m2","М үсэг 2",V.m[1][1]],["m3","М үсэг 3",V.m[2][1]]) }
const V4=[
["fc","Цагаан дөл",(f,b,d,s)=>`<path d="M53 7C56 27 82 36 82 62A32 32 0 0 1 18 62C18 46 28 40 31 27C39 32 43 38 44 45C51 36 54 23 53 7Z" fill="${f}"/><path d="M50 45V83M37 58H63" stroke="${b}" stroke-width="9" stroke-linecap="round"/>`],
["f2","Хос өнгийн дөл",(f,b,d,s)=>`<path d="M53 7C56 27 82 36 82 62A32 32 0 0 1 18 62C18 46 28 40 31 27C39 32 43 38 44 45C51 36 54 23 53 7Z" fill="${f}"/><path d="M53 7C56 27 82 36 82 62A32 32 0 0 1 50 94V34.5C52.6 26 53.6 17 53 7Z" fill="${s}"/><path d="M50 45V83M37 58H63" stroke="${b}" stroke-width="9" stroke-linecap="round"/>`],
["f3","Туяатай дөл",(f,b,d,s)=>`${rays(50,60,f,.2)}<path d="M53 7C56 27 82 36 82 62A32 32 0 0 1 18 62C18 46 28 40 31 27C39 32 43 38 44 45C51 36 54 23 53 7Z" fill="${s}"/><path d="M50 45V83M37 58H63" stroke="${b}" stroke-width="9" stroke-linecap="round"/>`],
["fw","Дөлөн хүрээ",(f,b,d,s)=>`<path d="M50 11C54 26 67 29 69 42C73 39 75 35 76 29C84 40 87 50 85 61C82 79 68 88 50 88C32 88 18 79 15 61C13 50 16 40 24 29C25 35 27 39 31 42C33 29 46 26 50 11Z" stroke="${s}" stroke-width="7" stroke-linejoin="round" fill="none"/><path d="M50 38V76M37 51H63" stroke="${f}" stroke-width="9" stroke-linecap="round"/>`],
["f5","Галын хэлнүүд",(f,b,d,s)=>`<path d="M53 7C56 27 82 36 82 62A32 32 0 0 1 18 62C18 46 28 40 31 27C39 32 43 38 44 45C51 36 54 23 53 7Z" transform="translate(50 7) scale(0.4) translate(-50 -7)" fill="${s}"/><path d="M53 7C56 27 82 36 82 62A32 32 0 0 1 18 62C18 46 28 40 31 27C39 32 43 38 44 45C51 36 54 23 53 7Z" transform="translate(22 21) scale(0.33) translate(-50 -7)" fill="${s}"/><path d="M53 7C56 27 82 36 82 62A32 32 0 0 1 18 62C18 46 28 40 31 27C39 32 43 38 44 45C51 36 54 23 53 7Z" transform="translate(78 21) scale(0.33) translate(-50 -7)" fill="${s}"/><path d="M50 49V90M33 61H67" stroke="${f}" stroke-width="10" stroke-linecap="round"/>`],
["fk","Галтай ном",(f,b,d,s)=>`<path d="M51.5 6C53 19 70 25 70 41A20 20 0 0 1 30 41C30 31 36 27 38 19C43 22 46 26 46.5 30C50 25 52 16 51.5 6Z" fill="${s}"/><path d="M50 30V54M41.5 38H58.5" stroke="${b}" stroke-width="6.5" stroke-linecap="round"/><path d="M50 72C40 63 25 61 11 63V88C25 86 40 87 50 95C60 87 75 86 89 88V63C75 61 60 63 50 72Z" fill="${f}"/><path d="M50 72V93" stroke="${b}" stroke-width="3"/>`]];
LOGOS.unshift(...V4);
return {LOGOS,COLS,STY,svg:logoSvg,mix};
})();
if(typeof document!=="undefined") (()=>{
const KEY="magtaal-logo", DEF="magtaal-logo-d", ORG={l:"note",c:"clay",s:"full",f:1}, E=i=>document.getElementById(i);
const EN={fc:"White flame",f2:"Two-tone flame",f3:"Radiant flame",fw:"Flame ring",f5:"Tongues of fire",fk:"Book of fire",harp:"Harp",pick:"Guitar pick",sound:"Echo",mic:"Microphone",book:"Songbook",head:"Headphones",m:"Letter M 1",m2:"Letter M 2",m3:"Letter M 3",ray:"Rays",note:"Note",fire:"Flame",wave:"Voice",blue:"Blue",green:"Green",red:"Red",purple:"Purple",teal:"Teal",pink:"Pink",gold:"Gold",night:"Black",clay:"Original",full:"Full",light:"Light",dark:"Night"};
const nm=x=>oL(x[1],EN[x[0]]), ok=(A,k)=>A.some(x=>x[0]===k), str=o=>[o.l,o.c,o.s,o.f?1:0].join("-"), key=o=>[o.l,o.c,o.s].join("-");
const read=t=>{ const [l,c,s,f]=String(t||"").split("-"); return ok(LG.LOGOS,l)&&ok(LG.COLS,c)&&ok(LG.STY,s)?{l,c,s,f:f==="0"?0:1}:null };
const get=k=>{ try{ return localStorage.getItem(k)||"" }catch(e){ return "" } }, put=(k,v)=>{ try{ v?localStorage.setItem(k,v):localStorage.removeItem(k) }catch(e){} };
/* Шинэ дүрстэйгээр нүүр дэлгэцэнд нэмсэн апп ?logo=…-той нээгдэнэ: анх удаа л авна, дараа нь апп дотор сольсныг дарахгүй */
const prm=(()=>{ try{ return new URLSearchParams(location.search) }catch(e){ return new URLSearchParams() } })(), want=read(prm.get("logo")); if(want&&get(KEY+"-u")!==str(want)){ const o=read(get(KEY)); put(KEY+"-u",str(want)); if(!o||key(o)!==key(want)) put(KEY,str(want)) }
const own=()=>read(get(KEY)), cur=()=>own()||read(get(DEF))||ORG, orig=o=>key(o)===key(ORG);
const col=o=>LG.COLS.find(x=>x[0]===o.c), alone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true, ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
function paint(){
  const o=cur(), C=col(o), A=o.c==="gold"?"#945d00":C[2] /* цагаан бичиг ялгарахаар бараан шар */, st=E("lg-css")||document.head.appendChild(Object.assign(document.createElement("style"),{id:"lg-css"}));
  st.textContent=o.f&&o.c!=="clay"?`html:not([data-skin]){--accent:${A};--on:#fff;--chord:${A};--accent-soft:${C[4]}}html:not([data-skin])[data-dark]{--accent:${C[5]};--on:#14161c;--chord:${C[5]};--accent-soft:${LG.mix(C[5],"#16130f",.8)}}`:"";
  const t=document.querySelector('meta[name="theme-color"]'); if(t&&!skO.s) t.content=o.f?C[2]:"#b4532a";
  const src=orig(o)?"icon-512.png":`logo/${key(o)}.png`; for(const r of ["apple-touch-icon","icon"]){ const l=document.querySelector(`link[rel="${r}"]`); if(l&&l.getAttribute("href")!==src) l.href=src }
  const m=document.querySelector('link[rel="manifest"]'), mf=orig(o)?"manifest.json":`logo/${key(o)}.json`; if(m&&m.getAttribute("href")!==mf) m.href=mf;
  const h=document.querySelector("header.top h1"); if(h){ let i=E("lg-h"); if(!i){ i=document.createElement("i"); i.id="lg-h"; i.setAttribute("aria-hidden","true"); h.prepend(i) } const k=key(o); if(i.dataset.k!==k){ i.dataset.k=k; i.innerHTML=LG.svg(o.l,o.c,o.s) } fit() }
  if("caches" in window) caches.open("magtaal-note").then(c=>c.put(new URL("./logo-key",location.href.split(/[?#]/)[0]).href,new Response(src))).catch(()=>{});
}
/* Толгойд нэр багтахгүй бол лого нь зай эзлэхгүй */
function fit(){ const h=document.querySelector("header.top h1"), i=E("lg-h"); if(!h||!i) return; i.style.display=""; if(h.scrollWidth>h.clientWidth+1) i.style.display="none" }
const ap=skApply; skApply=function(){ ap(); paint() };
/* ---------- ⚙ доторх сонголт ---------- */
const grp=[["Загалмай ба гал","Cross and fire",0,6],["Загалмай ба хөгжим","Cross and music",6,12],["М үсэг","Letter M",12,15],["Бусад","Others",15,99]];
function inner(){
  const o=cur(), b=(k,x,c,h)=>`<button data-lg="${k}|${x[0]}" class="${c?"on":""}" aria-pressed="${!!c}">${h}</button>`;
  return `<div class="lg-now"><span>${LG.svg(o.l,o.c,o.s)}</span><div><b>${nm(LG.LOGOS.find(x=>x[0]===o.l))}</b><small>${nm(col(o))}, ${nm(LG.STY.find(x=>x[0]===o.s)).toLowerCase()}</small></div>${own()?`<button class="btn small" data-lg="x|">↺ ${oL("Анхных","Default")}</button>`:""}</div>
  <button class="btn primary" data-lg="go|" style="width:100%">📲 ${oL("Нүүр дэлгэцийн дүрсээ солих","Change the Home Screen icon")}</button>
  <h4>${oL("Өнгө","Colour")}</h4><div class="lg-c">${LG.COLS.map(x=>b("c",x,x[0]===o.c,`<span style="background:${x[0]==="gold"?"#f4b41f;color:#472c00":x[2]}">${x[0]===o.c?"✓":""}</span>${nm(x)}`)).join("")}</div>
  <h4>${oL("Дэвсгэр","Background")}</h4><div class="lg-s">${LG.STY.map(x=>b("s",x,x[0]===o.s,nm(x))).join("")}</div>
  ${grp.map(([m,e,i,j])=>`<h4>${oL(m,e)}</h4><div class="lg-g">${LG.LOGOS.slice(i,j).map(x=>b("l",x,x[0]===o.l,`<span>${LG.svg(x[0],o.c,o.s)}</span>${nm(x)}`)).join("")}</div>`).join("")}
  <h4>${oL("Апп доторх өнгө","Colour inside the app")}</h4><div class="lg-s">${b("f",["1"],o.f,oL("Логоны өнгөөр","Same as the logo"))}${b("f",["0"],!o.f,oL("Улбар шар хэвээр","Keep the original"))}</div>${skO.s?`<div class="help">${oL("Та «"+skCur()[1]+"» загвар ашиглаж байгаа тул апп доторх өнгө нь өөрийнхөөрөө үлдэнэ. Логоны өнгийг дагуулах бол 🎨 Харагдац дотроос «Анхны» загварыг сонгоно.","You use the “"+skCur()[2]+"” design, which keeps its own colours. To use the logo colour in the app, choose “Original” in 🎨 Appearance.")}</div>`:""}
  ${isOwner&&mode==="db"?`<button class="btn" data-lg="all|" style="width:100%;margin-top:14px">👥 ${oL("Үүнийг бүх хүний анхны лого болгох","Make this the default for everyone")}</button><div class="help">${oL("Өөрөө лого сонгосон хүнийх өөрчлөгдөхгүй.","People who chose their own logo keep it.")}</div>`:""}`;
}
const redraw=()=>{ const b=E("lg-in"); if(b) b.innerHTML=inner() };
window.lgHtml=()=>`<details class="st-ntfy" id="lg-box" data-noi18n><summary>🖼 ${oL("Апп-ын лого, өнгө","App logo and colour")}</summary><div id="lg-in">${inner()}</div><div class="help">${oL("Зөвхөн энэ утсанд хамаарна.","Applies to this phone only.")}</div></details>`;
const link=()=>{ const u=new URL(location.origin+location.pathname); if(prm.get("c")) u.searchParams.set("c",prm.get("c")); u.searchParams.set("logo",str(cur())); return u.href };
/* Суулгасан дүрс өөрөө солигддоггүй (iPhone): Safari-аар нээж дахин нэмнэ */
function how(){
  const o=cur(), st=L=>`<ol class="lg-o">${L.map(x=>`<li>${x}</li>`).join("")}</ol>`, sv=LG.svg(o.l,o.c,o.s), cp=`<button class="btn" data-lg="cp|" style="width:100%;margin-top:8px">⧉ ${oL("Холбоосыг хуулах","Copy the link")}</button>`;
  const add=oL("Доод талын <b>Хуваалцах</b> (⬆ дөрвөлжин) → <b>Нүүр дэлгэцэд нэмэх</b> (Add to Home Screen) → <b>Нэмэх</b> дарна","Tap <b>Share</b> → <b>Add to Home Screen</b> → <b>Add</b>"), end=oL("Шинэ дүрсээр нээгээд дахин <b>нэвтэрч</b>, ⚙ → 🔔 <b>Мэдэгдлээ</b> асаана","Open the new icon, <b>sign in</b> again and turn on ⚙ → 🔔 <b>Notifications</b>"), old=oL("Бүгд ажиллаж байвал хуучин дүрсээ устгана","Once it all works, delete the old icon");
  let h; if(ios) h=(alone()?st([oL("Доорх товчоор <b>Safari</b>-д нээнэ. Нээгдэхгүй бол холбоосыг хуулж Safari-д тавина","Open in <b>Safari</b> with the button below, or copy the link and paste it there"),add,end,old])+`<a class="btn primary" href="x-safari-${esc(link())}" style="display:block;text-align:center;text-decoration:none;margin-top:10px">🧭 ${oL("Safari-д нээх","Open in Safari")}</a>`:st([add,end,old]))+cp;
  else h=st([oL("Chrome-оор суулгасан апп-ын дүрс хэд хоногийн дотор өөрөө солигдож магадгүй","An app installed with Chrome may change its icon by itself within a few days"),oL("Шууд солих бол апп-аа устгаад, Chrome-оор энэ хуудсыг нээж ⋮ → <b>Нүүр дэлгэцэд нэмэх</b> дарна","To change it now, uninstall the app, open this page in Chrome and tap ⋮ → <b>Add to Home screen</b>"),end])+cp;
  openModal(`<div data-noi18n><h2>📲 ${oL("Нүүр дэлгэцийн дүрс","Home Screen icon")}</h2><div class="lg-big">${sv}</div><div class="help" style="margin:0 0 10px">${oL("Утас нь нэгэнт нэмсэн дүрсийг өөрөө шинэчилдэггүй тул нэг удаа дахин нэмнэ. Таны дуу, хуваарь, мэдээлэл алга болохгүй.","Phones do not refresh an icon that is already added, so you add it once more. Your songs, schedule and data stay.")}</div>${h}<button class="btn" data-mclose style="width:100%;margin-top:14px">${oL("Хаах","Close")}</button></div>`);
}
document.addEventListener("click",async e=>{
  const b=e.target.closest("[data-lg]"); if(!b) return; const [k,v]=b.dataset.lg.split("|");
  if(k==="go") return how(); if(k==="cp"){ try{ await navigator.clipboard.writeText(link()); toast(oL("Хуулагдлаа","Copied")) }catch(x){ toast(oL("Хуулж чадсангүй","Could not copy")) } return }
  if(k==="all"){ b.disabled=true; try{ await fdb.collection("schedule").doc("rules").set({logo:str(cur())},{merge:true}); put(DEF,str(cur())); toast(oL("Бүх хүний анхны лого боллоо","Now the default for everyone")) }catch(x){ toast(tr("Хадгалж чадсангүй")) } b.disabled=false; return }
  if(k==="x") put(KEY,""); else { const o={...cur()}; o[k]=k==="f"?+v:v; put(KEY,str(o)) } skApply(); redraw(); const n=document.querySelector(`#lg-in [data-lg="${b.dataset.lg}"]`); if(n) n.focus({preventScroll:true});
});
/* Ахлагчийн тогтоосон лого */
function sync(){ const D=(typeof HOST!=="undefined"&&HOST?hostAll:schedDocs).get("rules"); if(!D) return; const v=read(D.logo)?D.logo:""; if(v!==get(DEF)){ put(DEF,v); skApply(); redraw() } }
document.addEventListener("DOMContentLoaded",()=>{
  skApply(); const r=renderTeam; renderTeam=function(){ r(); try{ sync() }catch(e){ console.warn("logo",e) } };
  const a=renderAuth; renderAuth=function(){ a(); fit() }; addEventListener("resize",fit); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fit);
  /* Safari дээр ?logo=…-той нээсэн бол яг юу хийхийг шууд харуулна */
  if(want&&!alone()) setTimeout(how,900);
});
document.head.insertAdjacentHTML("beforeend",`<style>#lg-h{display:inline-block;width:23px;height:23px;border-radius:6px;overflow:hidden;vertical-align:-5px;margin-right:6px}@media(max-width:480px){header.top{gap:7px!important}}#lg-h svg,.lg-g svg,.lg-now svg,.lg-big svg{display:block;width:100%;height:auto}
#lg-in h4{margin:18px 0 9px;font-size:15px}.lg-now{display:flex;align-items:center;gap:13px;margin:12px 0}.lg-now>span{width:66px;border-radius:24%;overflow:hidden;flex:none}.lg-now>div{flex:1;min-width:0}.lg-now b{display:block;font-size:17px}.lg-now small{color:var(--muted);font-size:13.5px}
.lg-c,.lg-g{display:grid;gap:12px 6px}.lg-c{grid-template-columns:repeat(5,minmax(0,1fr))}.lg-g{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 12px}:is(.lg-c,.lg-g) button{border:0;background:none;padding:0;font-size:13px;line-height:1.2;font-weight:500}:is(.lg-c,.lg-g) .on{font-weight:700}.lg-c span{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;margin:3px auto 6px;color:#fff;font-size:18px;border:1px solid #ffffff40}.lg-g span{display:block;border-radius:24%;overflow:hidden;margin:3px 3px 7px;box-shadow:0 0 0 1px var(--line)}.lg-c .on span,.lg-g .on span{outline:3px solid var(--ink);outline-offset:2px}
.lg-s{display:flex;gap:6px}.lg-s button{flex:1;min-width:0;min-height:46px;padding:6px 4px;border:1.5px solid var(--line);border-radius:12px;background:var(--card);font-weight:600;font-size:14px}.lg-s .on{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.lg-big{width:92px;border-radius:24%;overflow:hidden;margin:6px auto 14px}.lg-o{margin:0;padding-left:24px;font-size:16px;line-height:1.45}.lg-o li{margin-bottom:9px}</style>`);
})();
