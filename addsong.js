/* 📲 Artifact дээрх «Апп руу хуулах» товчноос ирсэн дуу: …/magtaal/#add=<base64url JSON>.
   Хүн «Оруулах» дартал юу ч хадгалахгүй. Ижил нэртэй дуу байвал шинэчлэх үү, тусад нь нэмэх үү гэж асууна.
   Мөн «Хуулж оруулах» цонхонд хуулснаа нэг даралтаар буулгах товч нэмнэ */
(()=>{
const S=(v,n)=>typeof v==="string"||typeof v==="number"?String(v).slice(0,n):"", E=i=>document.getElementById(i);
let D=null, tm=0, sig="";
function read(){
  const m=/^#add=([\w-]+)/.exec(location.hash); if(!m) return; history.replaceState(null,"",location.pathname+location.search);
  try{
    const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0))));
    const links=(Array.isArray(o.links)?o.links:[]).map(u=>S(u,500)).filter(isUrl).slice(0,12), names={}; for(const u of links){ const n=S(o.names&&o.names[u],120); if(n) names[u]=n }
    const key=S(o.key,4); D={title:S(o.title,200).trim(),author:S(o.author,300),key:KEYS.includes(key)?key:"",bpm:S(o.bpm,3).replace(/\D/g,""),ts:tsOf(S(o.ts,8)),body:S(o.body,30000).replace(/\r/g,""),links,names,score:scApi.cut(S(o.score,60000)).sc,only:!!o.only}; if(D.only&&!D.score) throw 0;
    if(!D.title) throw 0;
  }catch(e){ D=null; toast(oL("Дууг уншиж чадсангүй — дахин хуулна уу","Couldn't read the song — copy it again")); return }
  sig=""; clearInterval(tm); tm=setInterval(draw,400); draw();
}
const box=()=>E("modal").classList.contains("on")&&E("as-box");
function draw(){
  if(!D) return clearInterval(tm); if(sig&&!box()){ D=null; return clearInterval(tm) }
  const load=mode==="loading"||!state.songs.size, hit=load?null:sameSong(D.title), did=hit&&[...state.songs].find(([,s])=>s===hit)[0], dup=hit, can=!load&&canEditSongs(), ask=!load&&!can&&askSong(), k=[load,can,ask,dup&&dup.title].join(); if(k===sig) return; sig=k;
  const B=(id,t,c)=>`<button class="btn ${c||""}" id="${id}" style="width:100%;margin-top:8px;padding:12px">${t}</button>`;
  openModal(`<div id="as-box"><h2>${D.only?`🎼 ${oL("Artifact-аас ирсэн нот","Notes from the Artifact")}`:`📲 ${oL("Artifact-аас ирсэн дуу","Song from the Artifact")}`}</h2>
    <div style="font-weight:700;font-size:17px" data-noi18n>${esc(D.title)}</div><div class="meta" data-noi18n>${esc([D.author,D.key,bpmTx(D)].filter(Boolean).join(" · "))}</div>
    ${D.only?"":`<div class="song" data-noi18n style="--fs:14px;max-height:${D.score?22:38}vh;overflow:auto;border:1px solid var(--line);border-radius:12px;padding:10px">${renderSong(D.body,0,null)}</div>`}${D.score?`<div id="as-sc" style="max-height:${D.only?36:22}vh;overflow:auto;border:1px solid var(--line);border-radius:12px;padding:10px;margin-top:8px"></div>`:""}
    ${load?`<div class="help">${oL("Дууны санг ачаалж байна…","Loading the songs…")}</div>`:can&&D.only?(dup?`<div class="help" style="margin-top:10px">${oL("Энэ дуунд нэмнэ:","Adding to:")} <b data-noi18n>${esc(dup.title)}</b>${scApi.has(dup.score)?`<br>⚠ ${oL("Байгаа нотыг нь солино.","Its current notes will be replaced.")}`:""}</div>${B("as-ns",oL("Нотыг нэмэх","Add the notes"),"primary")}`:`<div class="help" style="margin-top:10px">${oL("Ижил нэртэй дуу олдсонгүй. Дуугаа сонгоно уу.","No song with this name. Choose one.")}</div>`)+B("as-np",oL("Өөр дуу сонгох…","Choose another song…"),dup?"":"primary"):can?(dup?`<div class="offline" style="display:block;margin-top:10px">⚠ ${oL("Ийм нэртэй дуу аль хэдийн байна:","A song with this name already exists:")} <b data-noi18n>${esc(dup.title)}</b></div>${B("as-upd",oL("Байгаа дууг шинэчлэх","Update that song"),"primary")}${B("as-new",oL("Тусад нь шинэ дуу болгох","Add as a separate song"))}`:B("as-new",oL("Дууны санд оруулах","Add to the songs"),"primary"))+(D.score?(dup?B("as-ns","🎼 "+oL("Зөвхөн нотыг нь энэ дуунд нэмэх","Add only the notes to that song")):"")+B("as-np","🎼 "+oL("Зөвхөн нотыг өөр дуунд нэмэх…","Add only the notes to another song…")):"")
      :ask&&D.only?`<div class="help" style="margin-top:10px">${oL("Танд дуу засах эрх алга.","You cannot edit songs.")}</div>`:ask?B("as-req",oL("Нэмэх хүсэлт илгээх","Request to add it"),"primary")
      :`<div class="help">${oL("Дуу оруулахын тулд нэвтэрнэ үү. Утасныхаа дэлгэцэн дээрх апп-д нэвтэрсэн бол тэр апп-аа нээгээд <b>＋ Дуу нэмэх → 📋 Хуулж оруулах → Хуулснаа буулгах</b> дарна (дуу аль хэдийн хуулагдсан).","Sign in to add the song. If you are signed in to the app on your home screen, open it and tap <b>＋ Add song → 📋 Paste → Paste what I copied</b> (the song is already copied).")}</div>${B("as-in",oL("Google-ээр нэвтрэх","Sign in with Google"),"primary")}`}
    ${B("as-x",oL("Болих","Cancel"))}</div>`);
  const on=(i,f)=>{ if(E(i)) E(i).onclick=f }; if(E("as-sc")) scApi.preview(E("as-sc"),D.score); on("as-ns",()=>note(did)); on("as-np",()=>{ const t=D.score; D=null; clearInterval(tm); pickSong(x=>note([].concat(x)[0],t)) }); on("as-x",()=>{ D=null; closeModal() }); on("as-in",()=>signIn()); on("as-new",()=>put()); on("as-upd",()=>put(did)); on("as-req",()=>put(null,true));
}
function note(id,t){ t=t||D.score; D=null; clearInterval(tm); closeModal(); const old=state.songs.get(id); if(!old) return; const go=()=>scApi.set(id,t).then(()=>{ scApi.open(id); toast(oL("Нот орлоо","Notes added")) }); arguments.length>1&&scApi.has(old.score)?scApi.ask(oL("Энэ дуунд байгаа нотыг солих уу?","Replace the notes of this song?"),oL("Солих","Replace"),go,oL("Болих","Cancel")):go() }
function put(id,req){
  const d=D; D=null; clearInterval(tm); closeModal(); const old=id&&state.songs.get(id);
  if(req) openSongRequest(); else openEditor(old?id:undefined);
  if(!old||d.author) E("ed-author").value=d.author; if(!old) E("ed-title").value=d.title; if(!old||d.key) E("ed-key").value=d.key; E("ed-key").dataset.touched=1; if(d.bpm) E("ed-bpm").value=d.bpm; if(d.ts) tsSet(d.ts);
  if(d.score) window.scNew={id:editId,t:d.score}; const L=old?songLinks(old):[]; setEdLinks([...L,...d.links.filter(u=>!L.includes(u))],{...d.names,...(old&&old.linkNames||{})});
  if(d.body.trim()&&d.body!==edFull){ const p=edFull; edFull=d.body; if(old) edPush(p); edSet(); setEdMode("vis") } if(!req) scheduleAutosave();
  toast(oL("Оруулсан — шалгаад «Болсон» дарна уу","Added — check it, then tap Done"));
}
document.addEventListener("DOMContentLoaded",()=>{
  const o=openPasteImport; openPasteImport=function(){ o(); const t=E("pi-text"); if(!t||!navigator.clipboard||!navigator.clipboard.readText) return;
    const b=document.createElement("button"); b.className="btn primary"; b.id="pi-clip"; b.style.cssText="width:100%;margin-bottom:10px;padding:12px"; b.textContent="📋 "+oL("Хуулснаа буулгах","Paste what I copied"); t.before(b);
    b.onclick=async()=>{ let x=""; try{ x=await navigator.clipboard.readText() }catch(e){} if(!x.trim()){ toast(oL("Доорх цонхонд удаан дарж «Paste» хийнэ үү","Long-press the box below and choose Paste")); t.focus(); return } t.value=x; E("pi-ok").click() } };
  E("pi-open").onclick=()=>openPasteImport();
  Object.assign(I18N,{"Дуугаа нээгээд хамгийн доорх":"Open the song and, at the very bottom, tap","Апп нээгдэж дуу бэлэн ирнэ. Нээгдэхгүй бол энд":"The app opens with the song ready. If it doesn't, paste it here with"});
  addEventListener("hashchange",read); setTimeout(read,0);
});
})();
