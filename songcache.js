/* Дууны сан: утсан дээр хадгалж, зөвхөн шинэ/зассан дууг Firestore-оос уншина.
   1) IndexedDB-ээс шууд харуулна  2) updatedAt > сүүлийнх гэсэн дууг л сонсоно
   3) серверийн тоо + updatedAt-ийн нийлбэртэй тулгаж, зөрвөл бүгдийг дахин татна (устгасан дуу гэх мэт) */
(function(){
const DAY=864e5, S=window.songStat={from:"",reads:0,full:0,checks:0,ok:null,server:null};
let base=new Map(), gone=new Set(), fullAt=0, sumOff=false, unsub=null, snapDocs=[], busy=false, lastCheck=0, lastFull=0, saveT, checkT, cfg, ref;
const num=d=>typeof d.updatedAt==="number"?d.updatedAt:0;
const idb=fn=>new Promise((ok,no)=>{ const r=indexedDB.open(window.songCacheName||"magtaal-songs",1); r.onupgradeneeded=()=>r.result.createObjectStore("kv"); r.onerror=()=>no(r.error);
  r.onsuccess=()=>{ const db=r.result, t=db.transaction("kv","readwrite"), q=fn(t.objectStore("kv")); t.oncomplete=()=>{ db.close(); ok(q&&q.result) }; t.onerror=t.onabort=()=>{ db.close(); no(t.error) } } });
/* Баталгаажсан (илгээгдэж дууссан) дуунууд */
function view(all){ const m=new Map(base); gone.forEach(id=>m.delete(id)); for(const d of snapDocs) if(all||!d.metadata.hasPendingWrites) m.set(d.id,d.data()); return m }
function store(){ clearTimeout(saveT); saveT=setTimeout(()=>{ idb(s=>s.put(JSON.stringify({t:fullAt,sumOff,docs:[...view(false)]}),"songs")).catch(()=>{}) },800) }
function show(){ songShow(); renderAll() } /* Офлайн засварыг давхарлаж харуулна (өөр чуулганд энэ сан зөвхөн унших тул давхарлахгүй) */ window.songShow=()=>{ const m=view(true); state.songs=HOST||typeof offLay!=="function"?m:offLay("songs",m) };
function listen(){
  if(unsub) unsub(); snapDocs=[]; const T=[...base.values()].map(num).filter(t=>t<Date.now()+6e5).sort((a,b)=>b-a); /* цаг нь бага зэрэг хоцорсон утсыг бодож 10 минут ухраана, гэхдээ 20-оос олон дуу дахин уншихгүй */
  const max=Math.min(Math.max((T[0]||0)-6e5,T[20]||0),Date.now());
  unsub=ref.where("updatedAt",">",max).onSnapshot({includeMetadataChanges:true},sn=>{
    const ch=sn.docChanges(); snapDocs=sn.docs; if(!sn.metadata.fromCache){ S.reads+=ch.length; document.getElementById("offline").style.display="none" }
    if(ch.length) show(); store(); if(ch.some(c=>c.type==="removed")) soon(1500);
  },()=>{ unsub=null; setTimeout(()=>{ if(!unsub) listen() },15000) });
}
async function full(){
  const sn=await ref.get({source:"server"}); lastFull=Date.now(); S.full++; S.reads+=sn.size;
  base=new Map(sn.docs.map(d=>[d.id,d.data()])); gone=new Set(); fullAt=Date.now(); listen(); show(); store();
}
async function server(){
  const r=await fetch(`https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents:runAggregationQuery?key=${cfg.apiKey}`,{method:"POST",body:JSON.stringify({structuredAggregationQuery:{structuredQuery:{from:[{collectionId:"songs"}]},aggregations:[{alias:"n",count:{}},{alias:"s",sum:{field:{fieldPath:"updatedAt"}}}]}})});
  if(!r.ok) throw new Error("agg "+r.status); const f=(await r.json())[0].result.aggregateFields, v=x=>Number(x.integerValue??x.doubleValue??0); S.reads+=2; return {n:v(f.n),s:v(f.s)};
}
function same(a){ let n=0,s=0; view(false).forEach(d=>{ if(d.updatedAt!==undefined) n++; s+=num(d) }); S.server=a; S.local={n,s}; return a.n===n&&(sumOff||a.s===s) }
const wait=t=>new Promise(r=>setTimeout(r,t));
async function check(){
  if(busy) return; if(snapDocs.some(d=>d.metadata.hasPendingWrites)) return soon(5000);
  busy=true; lastCheck=Date.now(); S.checks++;
  try{
    let a=null; try{ a=await server(); S.err="" }catch(e){ S.err=String(e.message||e) }
    if(!a){ if(Date.now()-fullAt>DAY&&navigator.onLine) await full(); return }
    let ok=same(a); if(!ok){ await wait(3000); ok=same(await server()) }
    if(!ok||Date.now()-fullAt>30*DAY){
      if(!ok&&Date.now()-lastFull<6e4) return soon(65000);
      await full(); await wait(1500); a=await server(); ok=same(a); if(!ok&&a.n===S.local.n){ sumOff=true; ok=true; store() }
    }
    S.ok=ok; if(ok){ loadedCols.add("songs"); setTimeout(migrateTags,0) }
  }catch(e){ S.err=String(e.message||e) } finally{ busy=false }
}
function soon(t){ clearTimeout(checkT); checkT=setTimeout(check,t) }
/* Энэ төхөөрөмж дээр устгасан дууг шууд нуух */
window.songGone=ids=>{ ids.forEach(id=>gone.add(id)); snapDocs=snapDocs.filter(d=>!gone.has(d.id)); store(); soon(5000) };
window.songCache=async function(fdb,config){
  cfg=config; ref=fdb.collection("songs"); let c=null;
  try{ c=JSON.parse(await Promise.race([idb(s=>s.get("songs")),wait(3000).then(()=>null)])||"null") }catch(e){}
  if(c&&c.docs&&c.docs.length){ S.from="утас"; base=new Map(c.docs); fullAt=c.t||0; sumOff=!!c.sumOff; show(); listen(); soon(1500) }
  else { S.from="сервер"; try{ await full() }catch(e){ S.err=String(e.message||e); S.from="хуучин арга"; subscribe("songs"); return } soon(3000) }
  setInterval(()=>{ if(!document.hidden) check() },3e5);
  document.addEventListener("visibilitychange",()=>{ if(!document.hidden&&Date.now()-lastCheck>6e4) soon(500) });
};
})();
