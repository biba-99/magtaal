/* Офлайн ажиллагаа: апп-ын хуудас, код, фонтыг утсан дээр хадгална.
   Хуудас — эхлээд интернэтээс (3.5 сек хүлээнэ), болохгүй бол хадгалсан хувилбар.
   Код (?v=…), Firebase, фонт — хадгалснаас. Өгөгдлийн сан, нэвтрэлт, мэдэгдэл рүү огт хүрэхгүй. */
const C="magtaal-app-1", PAGE=new URL("./",self.location).href, WAIT=3500;
const LIB=/^https:\/\/(www\.gstatic\.com\/firebasejs|fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com)\//;
const own=u=>u.startsWith(PAGE), pull=u=>fetch(own(u)?u:new Request(u,{mode:"cors",credentials:"omit"}));
/* Хуудсанд бичигдсэн бүх кодын хаяг */
const parts=t=>[...new Set([...t.matchAll(/<(?:script src|link href|link rel="(?:manifest|icon|apple-touch-icon)" href)="([^"]+)"/g)].map(m=>new URL(m[1].replace(/&amp;/g,"&"),PAGE).href))].filter(u=>own(u)||LIB.test(u));
async function need(c,u){ if(await c.match(u)) return; const r=await pull(u); if(!r.ok) throw new Error(u+" "+r.status); await c.put(u,r.clone());
  if(u.startsWith("https://fonts.googleapis.com")){ const css=await r.text(); await Promise.all([...css.matchAll(/unicode-range|url\((https:[^)]+)\)/g)].filter(m=>m[1]).map(m=>need(c,m[1]).catch(()=>{}))) } }
/* Шинэ хуудсыг зөвхөн бүх код нь бүрэн татагдсаны дараа солино — хагас хувилбар үлдэхгүй */
let last="";
async function warm(t){
  if(!/APP_BUILD="\d+"/.test(t)||t===last) return; const c=await caches.open(C), L=parts(t);
  await Promise.all(L.map(u=>/fonts\.googleapis/.test(u)?need(c,u).catch(()=>{}):need(c,u)));
  await c.put(PAGE,new Response(t,{headers:{"content-type":"text/html; charset=utf-8"}})); last=t;
  for(const k of await c.keys()) if(own(k.url)&&k.url!==PAGE&&/\.js\?v=/.test(k.url)&&!L.includes(k.url)) await c.delete(k);
}
self.addEventListener("install",e=>{ self.skipWaiting(); e.waitUntil(fetch(PAGE,{cache:"no-cache"}).then(r=>r.text()).then(warm)) });
self.addEventListener("activate",e=>e.waitUntil((async()=>{ for(const k of await caches.keys()) if(k.startsWith("magtaal-app-")&&k!==C) await caches.delete(k); await self.clients.claim() })()));
self.addEventListener("fetch",e=>{
  const q=e.request, u=new URL(q.url); if(q.method!=="GET") return; const url=u.href, path=u.origin+u.pathname, page=path===PAGE||path===PAGE+"index.html";
  if(page){
    const net=fetch(url,{cache:"no-cache"}).then(r=>{ if(r.ok) e.waitUntil(r.clone().text().then(warm).catch(()=>{})); return r });
    if(q.mode!=="navigate"){ e.respondWith(net); return }
    e.waitUntil(net.catch(()=>{}));
    e.respondWith((async()=>{ const old=await caches.match(PAGE,{cacheName:C}); if(!old) return net;
      return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(k=>setTimeout(()=>k(old),WAIT))]) })()); return }
  if(LIB.test(url)||(own(url)&&/\.js$/.test(u.pathname)&&u.search)||(own(url)&&/\.(png|json)$/.test(u.pathname)))
    e.respondWith((async()=>{ const c=await caches.open(C), h=await c.match(url); if(h) return h; const r=await pull(url); if(r.ok) e.waitUntil(c.put(url,r.clone())); return r })());
});

/* 🔔 Мэдэгдэл: апп хаалттай үед ирнэ. Дүрсэн дээрх улаан тоог нэмэгдүүлнэ (апп нээхэд push.js тэглэнэ) */
const NOTE="magtaal-note", NK=PAGE+"badge-n";
async function bump(){ const c=await caches.open(NOTE), r=await c.match(NK), n=(r?parseInt(await r.text())||0:0)+1; await c.put(NK,new Response(String(n))); try{ if(self.navigator.setAppBadge) await self.navigator.setAppBadge(n) }catch(e){} }
/* Нүүр хуудасны «Мэдэгдэл»-д (feed.js) зориулж утсан дээр л хадгална: сүүлийн 30 */
let logq=Promise.resolve(); async function keep(d){ const c=await caches.open(NOTE), k=PAGE+"note-log", r=await c.match(k); let L=[]; try{ L=r?await r.json():[] }catch(e){} L.unshift({t:d.t,id:d.id||"",c:d.c||"",h:d.title||"",b:d.body||"",at:Date.now()}); await c.put(k,new Response(JSON.stringify(L.slice(0,30)))) }
/* Хүний сонгосон лого (logo.js): мэдэгдлийн дүрс */
async function ico(){ try{ const r=await (await caches.open(NOTE)).match(PAGE+"logo-key"), t=r?await r.text():""; return PAGE+(/^logo\/[\w-]+\.png$/.test(t)?t:"icon-192.png") }catch(e){ return PAGE+"icon-192.png" } }
self.addEventListener("push",e=>e.waitUntil((async()=>{
  let d={}; try{ d=e.data.json() }catch(x){} const w=await self.clients.matchAll({type:"window",includeUncontrolled:true}), look=w.some(x=>x.visibilityState==="visible"&&x.focused);
  await self.registration.showNotification(d.title||"Магтаалын баг",{body:d.body||"",icon:await ico(),tag:(d.c||"")+"|"+(d.t==="talk"?"talk":(d.t||"")+"|"+(d.id||"")),renotify:true,data:{u:d.url||PAGE,t:d.t||"",id:d.id||""}});
  if(!look) await bump();
  if(["sch","book","ans"].includes(d.t)){ await (logq=logq.then(()=>keep(d)).catch(()=>{})); w.forEach(x=>x.postMessage({log:1})) }
})()));
self.addEventListener("notificationclick",e=>{ e.notification.close(); const d=e.notification.data||{}, u=String(d.u||"").startsWith(PAGE)?d.u:PAGE, key=x=>{ const y=new URL(x); return y.origin+y.pathname.replace(/index\.html$/,"")+"|"+(y.searchParams.get("c")||"") };
  e.waitUntil((async()=>{ const w=(await self.clients.matchAll({type:"window",includeUncontrolled:true})).find(x=>key(x.url)===key(u)); if(w){ await w.focus(); if(d.t&&d.t!=="test") w.postMessage({pn:1,t:d.t,id:d.id}); return } await self.clients.openWindow(u+(d.t&&d.t!=="test"?"#n="+d.t+"|"+d.id:"")) })()) });
