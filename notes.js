/* 🎼 Нотны мөр: аккордын мөртэй адил дууны үгийн дунд орно.
   Дууны текстэд {notes: E4 F#4h G4e | -} гэж хадгална: нэр + октав, h хагас, w бүтэн, e наймын (юу ч бичээгүй бол дөрөвний), - завсарлага, | тактын зураас.
   Ая өөрчлөхөд аккордтой хамт шилжинэ. Аккорд нуусан үед хамт нуугдана */
const NL_RE=/^\{\s*notes?\s*:\s*(.*)\}\s*$/i, NL_D={w:4,h:2,q:1,e:.5}, nlIs=l=>NL_RE.test(String(l).trim());
function nlParse(l){
  const m=NL_RE.exec(String(l).trim()); if(!m) return null;
  return m[1].trim().split(/\s+/).filter(Boolean).map(t=>{ if(t==="|") return {b:1}; let x=/^-([whe]?)$/.exec(t); if(x) return {r:1,d:x[1]||"q"}; x=/^([A-Ga-g])([#b]?)([1-7])([whe]?)$/.exec(t); return x?{l:x[1].toUpperCase(),a:x[2],o:+x[3],d:x[4]||"q"}:null }).filter(Boolean);
}
const nlStr=T=>"{notes: "+T.map(t=>t.b?"|":(t.r?"-":t.l+t.a+t.o)+(t.d==="q"?"":t.d)).join(" ")+"}";
const nlMidi=t=>12*(t.o+1)+CH_NOTE[t.l]+(t.a==="#"?1:t.a==="b"?-1:0);
function nlFrom(midi,flat,d){ const n=(flat?FLAT:SHARP)[midi%12]; return {l:n[0],a:n[1]||"",o:Math.floor(midi/12)-1,d:d||"q"} }
/* Хамгийн ойр чиглэлд шилжүүлнэ: 11 дээш биш 1 доош */
function nlShift(T,steps,flat){ let s=((steps||0)%12+12)%12; if(s>6) s-=12; if(!s&&flat===null) return T; return T.map(t=>t.b||t.r?t:nlFrom(nlMidi(t)+s,!!flat,t.d)) }

/* ---------- Зурах: тэмдэг бүр тусдаа SVG, урт мөр өөрөө доош шилжинэ ---------- */
const nlPos=t=>t.o*7+"CDEFGAB".indexOf(t.l);
function nlSvg(T,o){
  o=o||{}; const N=T.filter(t=>t.l), bass=N.length&&N.reduce((s,t)=>s+nlMidi(t),0)/N.length<55, low=bass?18:30 /* доод шугам: G2 эсвэл E4 */;
  const P=N.map(t=>nlPos(t)-low), hi=Math.max(12,...P.map(p=>p<4?p+7:p+1)), lo=Math.min(-2,...P.map(p=>p<4?p-1:p-7)), S=4, top=S*(hi+1), y=p=>top-p*S, H=top-lo*S+16, em=H/20;
  const staff=w=>[0,2,4,6,8].map(p=>`<path d="M0 ${y(p)}H${w}" stroke="currentColor" stroke-width=".7" opacity=".55"/>`).join("");
  const cell=(w,body,attr,cls)=>`<span class="nl-c${cls||""}" ${attr||""}><svg viewBox="0 0 ${w} ${H}" style="width:${(w/20).toFixed(3)}em;height:${em.toFixed(3)}em" aria-hidden="true">${staff(w)}${body}</svg></span>`;
  const clef=bass?`<circle cx="7" cy="${y(6)}" r="2.1" fill="currentColor"/><path d="M6.5 ${y(6)}C6 ${y(8.4)} 16 ${y(9)} 16 ${y(5.6)}C16 ${y(3)} 12 ${y(1.4)} 6 ${y(.4)}" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="19.5" cy="${y(7)}" r="1.2" fill="currentColor"/><circle cx="19.5" cy="${y(5)}" r="1.2" fill="currentColor"/>`
    :`<path d="M12.2 ${y(1.1)}C8.6 ${y(1)} 8.4 ${y(3.6)} 11.6 ${y(3.9)}C16.4 ${y(4.1)} 17 ${y(-.1)} 11.8 ${y(-.1)}C5.6 ${y(-.1)} 4 ${y(3.4)} 7.6 ${y(5.6)}C11.6 ${y(7.8)} 14.6 ${y(9)} 13.6 ${y(10.9)}C12.6 ${y(12.2)} 9.8 ${y(10.6)} 10.2 ${y(7.6)}L13.2 ${y(-2)}C13.4 ${y(-3.4)} 9.6 ${y(-3.6)} 9 ${y(-2.2)}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="9.9" cy="${y(-2)}" r="1.4" fill="currentColor"/>`;
  let alt={}; const out=[cell(24,clef,"",o.cur===-1?" cur":"")];
  T.forEach((t,i)=>{ const at=o.ed?`data-ni="${i}"`:t.l?`data-nm="${nlMidi(t)}"`:"", cls=o.cur===i?" sel":"";
    if(t.b){ alt={}; out.push(cell(10,`<path d="M5 ${y(0)}V${y(8)}" stroke="currentColor" stroke-width="1.2"/>`,at,cls)); return }
    if(t.r){ const g=t.d==="w"?`<rect x="7" y="${y(6)}" width="9" height="${S}" fill="currentColor"/>`:t.d==="h"?`<rect x="7" y="${y(5)}" width="9" height="${S}" fill="currentColor"/>`:t.d==="e"?`<circle cx="9" cy="${y(5)}" r="1.7" fill="currentColor"/><path d="M9 ${y(4.6)}Q13 ${y(4)} 14.5 ${y(5.4)}L11 ${y(2)}" fill="none" stroke="currentColor" stroke-width="1.2"/>`:`<path d="M9 ${y(6.6)}L13.5 ${y(5)}Q9.5 ${y(4.4)} 13.5 ${y(2.8)}Q8 ${y(3.2)} 11.5 ${y(1.4)}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>`; out.push(cell(23,g,at,cls)); return }
    const p=nlPos(t)-low, k=nlPos(t), sh=(alt[k]||"")!==t.a, w=sh?31:24, x=sh?19:12, open=t.d==="w"||t.d==="h", up=p<4, sx=up?x+4.6:x-4.6, sy=up?y(p+6.6):y(p-6.6); alt[k]=t.a; let g="";
    for(let q=-2;q>=p;q-=2) g+=`<path d="M${x-7.5} ${y(q)}H${x+7.5}" stroke="currentColor" stroke-width=".8"/>`; for(let q=10;q<=p;q+=2) g+=`<path d="M${x-7.5} ${y(q)}H${x+7.5}" stroke="currentColor" stroke-width=".8"/>`;
    if(sh){ const ax=x-12, ay=y(p); g+=t.a==="#"?`<path d="M${ax-1.5} ${ay+7}V${ay-5.5}M${ax+1.7} ${ay+5.5}V${ay-7}M${ax-3.8} ${ay+3.4}L${ax+4} ${ay+.8}M${ax-3.8} ${ay-1}L${ax+4} ${ay-3.6}" stroke="currentColor" stroke-width="1.1"/>`:t.a==="b"?`<path d="M${ax-2} ${ay-10}V${ay+4}Q${ax+4.5} ${ay} ${ax+2.4} ${ay-2.6}Q${ax+.4} ${ay-4} ${ax-2} ${ay-1}" fill="none" stroke="currentColor" stroke-width="1.2"/>`:`<path d="M${ax-2} ${ay-8}V${ay+3.4}L${ax+2} ${ay+1.4}M${ax+2} ${ay+8}V${ay-3.4}L${ax-2} ${ay-1.4}" fill="none" stroke="currentColor" stroke-width="1.1"/>` }
    g+=`<ellipse cx="${x}" cy="${y(p)}" rx="5" ry="3.6" transform="rotate(-20 ${x} ${y(p)})" ${open?'fill="none" stroke="currentColor" stroke-width="1.6"':'fill="currentColor"'}/>`;
    if(t.d!=="w") g+=`<path d="M${sx} ${y(p)}V${sy}" stroke="currentColor" stroke-width="1.2"/>`; if(t.d==="e") g+=up?`<path d="M${sx} ${sy}q1 6 6 9q1 3 -1 7" fill="none" stroke="currentColor" stroke-width="1.5"/>`:`<path d="M${sx} ${sy}q1 -6 6 -9q1 -3 -1 -7" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
    g+=`<text x="${x}" y="${H-2}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--chord)" font-family="'JetBrains Mono',monospace">${t.l}${t.a==="#"?"♯":t.a==="b"?"♭":""}</text>`; out.push(cell(w,g,at,cls)) });
  if(o.cur===T.length) out.push('<span class="nl-cur"></span>'); else out.push(cell(4,"")); return `<div class="nl" data-noi18n>${out.join("")}</div>`;
}
document.head.insertAdjacentHTML("beforeend",`<style>.nl{display:flex;flex-wrap:wrap;align-items:flex-end;margin:4px 0 6px;line-height:0;row-gap:.3em}.nl-c{display:inline-block;border-radius:4px}.nl-c svg{display:block;overflow:visible}.song .nl-c[data-nm]{cursor:pointer}.lead .song .nl-c{cursor:default!important}.nl-c.sel{background:color-mix(in srgb,var(--accent) 22%,transparent)}.nl-c.play{background:color-mix(in srgb,var(--chord) 22%,transparent)}.song.nochords .nl{display:none}.nl-cur{align-self:stretch;width:2px;background:var(--accent);margin:0 3px;animation:nlb 1s steps(2) infinite}@keyframes nlb{50%{opacity:0}}@media (min-width:500px){.lead .song .nl{justify-content:center}}
.nl-row{display:flex;align-items:center;gap:8px;margin:6px 0;padding:6px 8px;border:1px dashed var(--line);border-radius:12px}.nl-row .nl{flex:1;min-width:0;margin:0;font-size:17px;cursor:pointer}.nl-box{border:1px solid var(--line);border-radius:12px;padding:8px 10px;min-height:96px;font-size:21px;max-height:38vh;overflow:auto;background:var(--card)}.nl-t{display:flex;gap:6px;margin:10px 0}.nl-t button{flex:1;min-width:0;min-height:44px;border:1.5px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-weight:700;font-size:15px;padding:0;display:flex;align-items:center;justify-content:center}.nl-t button.on{border-color:var(--accent);background:var(--accent-soft)}.nl-t svg{height:26px;width:20px}
.nl-kb{position:relative;display:flex;height:128px;touch-action:manipulation;user-select:none;-webkit-user-select:none}.nl-kb button{font:inherit;font-weight:700;padding:0;border:1px solid #8a8378;touch-action:manipulation}.nl-w{flex:1;background:#fff;color:#44403c;border-radius:0 0 7px 7px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:7px!important}.nl-k{position:absolute;top:0;width:9%;height:62%;background:#1c1917;color:#fff;border-radius:0 0 6px 6px;transform:translateX(-50%);font-size:11px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:5px!important}.nl-kb button:active{background:var(--accent);color:#fff}</style>`);

/* ---------- Дуугаргах ---------- */
function nlPlay(m){ try{ if(!chordAC){ const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; chordAC=new AC(); chordMaster=chordAC.createGain(); chordMaster.gain.value=.9; chordMaster.connect(chordAC.destination) } if(chordAC.state==="suspended") chordAC.resume();
  const t=chordAC.currentTime+.01, g=chordAC.createGain(); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.24,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+1.1); g.connect(chordMaster); [["triangle",1,1],["sine",2,.3]].forEach(([y,k,a])=>{ const o=chordAC.createOscillator(), v=chordAC.createGain(); o.type=y; o.frequency.value=440*2**((m-69)/12)*k; v.gain.value=a; o.connect(v); v.connect(g); o.start(t); o.stop(t+1.2) }) }catch(e){} }
document.addEventListener("click",e=>{ const c=e.target.closest(".song [data-nm]"); if(!c||c.closest("#lead")) return; nlPlay(+c.dataset.nm); c.classList.add("play"); setTimeout(()=>c.classList.remove("play"),500) });

/* ---------- Засах цонх ---------- */
function openNoteLine(li,isNew){
  const src=isNew?null:nlParse(bodyLines()[li]); if(!isNew&&!src) return; const flat=prefersFlat(document.getElementById("ed-key").value||"C"), oldLine=isNew?"":bodyLines()[li];
  let T=(src||[]).map(t=>({...t})), sel=-1, dur="q", first=T.find(t=>t.l), oct=first?Math.min(6,Math.max(2,first.o)):4;
  const W="CDEFGAB", ico=d=>`<svg viewBox="0 0 20 26"><ellipse cx="8" cy="20" rx="5" ry="3.6" transform="rotate(-20 8 20)" ${d==="w"||d==="h"?'fill="none" stroke="currentColor" stroke-width="1.7"':'fill="currentColor"'}/>${d==="w"?"":'<path d="M12.6 19V3" stroke="currentColor" stroke-width="1.4"/>'}${d==="e"?'<path d="M12.6 3q1 5 5 7.5q1 3 -1 6" fill="none" stroke="currentColor" stroke-width="1.6"/>':""}</svg>`;
  const put=t=>{ if(sel>=0&&t.l&&T[sel]&&T[sel].l) T[sel]={...t,d:T[sel].d}; else if(sel>=0){ T.splice(sel+1,0,t); sel++ } else T.push(t); draw() };
  const draw=()=>{
    const D=sel>=0&&T[sel]&&!T[sel].b?T[sel].d:dur;
    openModal(`<div data-noi18n><h2>🎼 ${isNew?oL("Нотны мөр нэмэх","Add a note line"):oL("Нотны мөр засах","Edit note line")}</h2>
      <div class="nl-box" id="nl-box">${nlSvg(T,{ed:1,cur:sel>=0?sel:T.length})}</div>
      <div class="help" style="margin:6px 0 0">${sel>=0?oL("Сонгосон нот: даруул дарж солих, уртыг нь өөрчлөх, эсвэл ⌫ дарж устгана. Дахин дарвал төгсгөлд үргэлжлүүлнэ.","Selected note: press a key to change it, pick a length, or ⌫ to delete. Tap it again to go back to the end."):oL("Даруул дарж нотоо оруулна. Буруу орсон нот дээр дарж засна.","Press the keys to enter notes. Tap a note to fix it.")}</div>
      <div class="nl-t">${["w","h","q","e"].map(d=>`<button data-nd="${d}" class="${D===d?"on":""}" aria-label="${{w:oL("Бүтэн","Whole"),h:oL("Хагас","Half"),q:oL("Дөрөвний","Quarter"),e:oL("Наймын","Eighth")}[d]}">${ico(d)}</button>`).join("")}<button data-na="rest" aria-label="${oL("Завсарлага","Rest")}"><svg viewBox="0 0 20 26"><path d="M7 4L13 10Q8 12.5 13 18.5Q6 17 10 23" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg></button><button data-na="bar" aria-label="${oL("Тактын зураас","Bar line")}">|</button><button data-na="del" aria-label="${oL("Устгах","Delete")}" ${T.length?"":"disabled"}>⌫</button></div>
      <div class="nl-t" style="align-items:center"><button data-na="dn" ${oct<=2?"disabled":""}>◀ ${oL("Доод","Lower")}</button><span style="flex:1;text-align:center;font-weight:700">C${oct}–B${oct}</span><button data-na="up" ${oct>=6?"disabled":""}>${oL("Дээд","Higher")} ▶</button></div>
      <div class="nl-kb">${[...W].map(l=>`<button class="nl-w" data-nk="${l}">${l}</button>`).join("")}${[[1,1],[3,2],[6,4],[8,5],[10,6]].map(([s,p])=>`<button class="nl-k" data-ns="${s}" style="left:${(p/7*100).toFixed(2)}%">${(flat?FLAT:SHARP)[s].replace("#","♯").replace("b","♭")}</button>`).join("")}</div>
      <div class="row" style="margin-top:14px;gap:8px">${isNew?"":`<button class="btn small danger" data-na="kill">${oL("Мөрийг устгах","Delete line")}</button>`}<span style="flex:1"></span><button class="btn" data-mclose>${oL("Болих","Cancel")}</button><button class="btn primary" data-na="ok" ${T.some(t=>t.l)?"":"disabled"}>${oL("Хадгалах","Save")}</button></div></div>`);
    const b=document.getElementById("nl-box"); if(sel<0) b.scrollTop=b.scrollHeight;
  };
  const save=line=>{ const L=bodyLines(); if(isNew) L.splice(li+1,0,line); else { /* ижил нэртэй хэсэгт (давтагдсан Chorus) байгаа яг ижил нотны мөрийг хамт засна */ const me=blockOf(L,li), k=me&&secKey(L[me.start]); if(k) splitBlocks(L).blocks.forEach(c=>{ const j=c.start+(li-me.start); if(c.start!==me.start&&secKey(L[c.start])===k&&j<c.start+c.lines.length&&L[j]===oldLine) L[j]=line===null?"\u0000":line }); if(line===null) L[li]="\u0000"; else L[li]=line }
    setBodyLines(L.filter(x=>x!=="\u0000")); closeModal(); renderVE(); scheduleAutosave(); if(isNew){ const r=document.querySelector(`#ve [data-nl="${li+1}"]`); if(r) r.scrollIntoView({block:"center"}) } };
  draw();
  document.getElementById("modalBox").onclick=e=>{
    const c=e.target.closest("[data-ni]"); if(c){ const i=+c.dataset.ni; sel=sel===i?-1:i; if(sel>=0&&T[sel].l){ oct=Math.min(6,Math.max(2,T[sel].o)); nlPlay(nlMidi(T[sel])) } return draw() }
    const b=e.target.closest("button"); if(!b||b.disabled) return; const a=b.dataset.na, d=sel>=0&&T[sel]&&!T[sel].b?T[sel].d:dur;
    if(b.dataset.nk){ const t={l:b.dataset.nk,a:"",o:oct,d}; nlPlay(nlMidi(t)); return put(t) } if(b.dataset.ns){ const t=nlFrom(12*(oct+1)+ +b.dataset.ns,flat,d); nlPlay(nlMidi(t)); return put(t) }
    if(b.dataset.nd){ if(sel>=0&&!T[sel].b) T[sel]={...T[sel],d:b.dataset.nd}; else dur=b.dataset.nd; return draw() }
    if(a==="rest") return put({r:1,d}); if(a==="bar") return put({b:1}); if(a==="dn"||a==="up"){ oct+=a==="up"?1:-1; return draw() }
    if(a==="del"){ if(sel>=0){ T.splice(sel,1); sel=-1 } else T.pop(); return draw() } if(a==="kill") return save(null); if(a==="ok") return save(nlStr(T));
  };
}
function nlStart(){
  const oR=renderSong; renderSong=function(text,steps,flat){ const L=String(text||"").replace(/\r/g,"").split("\n"); if(!L.some(nlIs)) return oR(text,steps,flat); const out=[]; let q=[]; const fl=()=>{ if(q.length) out.push(oR(q.join("\n"),steps,flat)); q=[] }; for(const l of L){ if(nlIs(l)){ fl(); const T=nlParse(l); if(T.length) out.push(nlSvg(nlShift(T,steps,flat))) } else q.push(l) } fl(); return out.join("") };
  const oV=renderVE; renderVE=function(){ oV(); const L=bodyLines(); document.querySelectorAll("#ve [data-sec]").forEach(s=>{ const li=+s.dataset.sec; if(!nlIs(L[li])) return; const r=s.closest(".ve-secrow"), b=r.querySelector(".ve-below"); r.className="nl-row"; r.dataset.nl=li; r.innerHTML=nlSvg(nlParse(L[li]))+`<button class="btn small" aria-label="${oL("Засах","Edit")}">✎</button>`; if(b) r.appendChild(b) }) };
  const oM=openInsertMenu; openInsertMenu=function(li){ oM(li); const c=document.getElementById("ins-chord"); if(c) c.insertAdjacentHTML("afterend",`<button class="btn" id="ins-notes" data-noi18n style="width:100%;margin-top:8px">🎼 ${oL("Нотны мөр","Note line")}</button>`); const b=document.getElementById("ins-notes"); if(b) b.onclick=e=>{ e.stopPropagation(); openNoteLine(li,true) } };
  const oE=setEdMode; setEdMode=function(m){ oE(m); let h=document.getElementById("nl-help"); if(!h){ const w=document.querySelector("#ed-textwrap .help"); if(!w) return; h=document.createElement("div"); h.id="nl-help"; h.dataset.noi18n="1"; w.appendChild(h) } h.innerHTML=/^\s*\{\s*notes?\s*:/im.test(edFull)?oL("<b>{notes: …}</b> гэсэн мөр нь 🎼 нотны мөр. Нотыг нь «2. Аккорд байрлуулах» хэсэгт засна.","<b>{notes: …}</b> lines are 🎼 note lines. Edit the notes under step 2."):"" };
  document.getElementById("ve").addEventListener("click",e=>{ if(e.target.closest(".ve-below")) return; const r=e.target.closest("[data-nl]"); if(r) openNoteLine(+r.dataset.nl) });
}
