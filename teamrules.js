/* 📜 Багийн дүрэм, 🧭 Багийн журам: Нүүр дээр нэг картад байнга харагдана (мөрүүд нь нэг нэгээрээ солигдоно), дарахад бүтнээрээ нээгдэнэ.
   Мөн Баг → Маягт дотор. Эхний бичвэр нь багийн гарын авлагаас; эзэмшигч «✎ Засах»-аар өөрчилбөл schedule/rules {rules,rulesV,proc,procV} дотор хадгалагдана */
(()=>{
const E=i=>document.getElementById(i);
const T={
rules:["📜","Багийн дүрэм","Team rules",[
  ["🙌 Оногдсон үйлчлэлдээ итгэмжтэй зогсоно.","🙌 Stand faithfully in the service you are given."],
  ["🎹 Хөгжимд зөвхөн чуулганаас зөвшөөрсөн хүн гар хүрнэ.","🎹 Only people the church has approved touch the instruments."],
  ["🧼 Хөгжимд хүрэхийн өмнө гараа угаана.","🧼 Wash your hands before touching an instrument."],
  ["🎶 Хөгжим, микрофоноор мөргөл, бэлтгэлээс өөр дуу, хөгжим тоглохгүй.","🎶 Play nothing on the instruments or microphones except for services and rehearsals."],
  ["🤲 Техник хэрэгслийг Бурханы зарцын хувиар хямгадна.","🤲 Care for the equipment as servants of God."],
  ["🔒 Хөгжим, техникийг чуулганы үйл ажиллагаанаас өөр зүйлд ахлагчийн зөвшөөрөлгүйгээр ашиглахгүй.","🔒 Do not use the equipment outside church activities without the leader's permission."]],
  ["«Биднийг Христийн зарц нар бөгөөд Бурханы нууцын нярвууд гэж тооц. Түүнчлэн итгэмжит байхыг нярвуудаас шаарддаг.» 1 Коринт 4:1–2 (АБ2019)","1 Corinthians 4:1–2"]],
proc:["🧭","Багийн журам","Team procedure",[
  ["⏰ Мөргөлөөс хамгийн багадаа 30 минутын өмнө ирсэн байна. Ням гарагт Sound Mixing 9:00, бусад гишүүд 9:15 гэхэд ирнэ.","⏰ Be there at least 30 minutes before the service. On Sunday, Sound Mixing comes by 9:00 and everyone else by 9:15."],
  ["🎶 Магтаалын багийн бэлтгэл хагас сайн өдөр бүрийн 11:00 цагаас болно.","🎶 Team rehearsal is every Saturday from 11:00."],
  ["📖 Магтаалын багийн Библи судлал хагас сайн өдөр 13:00 цагт болно.","📖 The team's Bible study is on Saturday at 13:00."],
  ["🙏 ЭЗЭНий өдөр ээлжтэй хүмүүс тэр 7 хоногийн Баасан гарагийн залбирлыг авч явна. Залбирал зун 19:30, өвөл 19:00 цагт болно.","🙏 Those serving on the Lord's day lead that week's Friday prayer: 19:30 in summer, 19:00 in winter."],
  ["🎯 2026: Хандлага, Хайр, Залбирал","🎯 2026: Attitude, Love, Prayer"]],
  ["",""]]}, K=["rules","proc"];
const saved=()=>((HOST?hostAll:schedDocs).get("rules"))||{};
/* Өөр чуулганд манай журмын цагууд гарахгүй: эзэмшигч нь өөрөө бичсэний дараа л харагдана */
const base=k=>k==="proc"&&HOST?[]:T[k][3].map(x=>oL(x[0],x[1])), lines=k=>Array.isArray(saved()[k])?saved()[k].map(String):base(k), verse=k=>typeof saved()[k+"V"]==="string"?saved()[k+"V"]:oL(T[k][4][0],T[k][4][1]);
const cut=(t,i)=>{ const m=/^(\p{Extended_Pictographic}[\p{Emoji_Modifier}\u200d\ufe0f\p{Extended_Pictographic}]*)\s*(.+)$/u.exec(t); return m?[m[1],m[2]]:[i+1+".",t] };
const can=()=>isOwner&&mode==="db"&&canEditSched(), see=()=>mode==="db"&&!!me&&(isOwner||isEditor||canSee("forms")||canSee("talk")||fmOn.length), show=()=>see()?K.filter(k=>lines(k).length||can()):[];
const row=k=>`<button class="tr-r" data-tr="${k}"><i>${T[k][0]}</i><span><b>${oL(T[k][1],T[k][2])}</b><small data-trl="${k}"></small></span><em>›</em></button>`;
/* Нүүр хуудас журмын бичвэрээс цагуудыг уншина (монголоор) */
window.trProc=()=>Array.isArray(saved().proc)?saved().proc.map(String):HOST?[]:T.proc[3].map(x=>x[0]);
window.trHome=()=>{ const L=show(); return L.length?`<div class="hm-c tr-h" data-noi18n>${L.map(row).join("")}</div>`:"" };
/* Нэг мөрийг нь ээлжлэн харуулна. Хуудсыг дахин зурахгүй, зөвхөн бичвэрийг солино */
let n=Math.floor(Date.now()/864e5); const calm=matchMedia("(prefers-reduced-motion:reduce)");
function fill(fade){ document.querySelectorAll("[data-trl]").forEach(x=>{ const L=lines(x.dataset.trl), t=L.length?cut(L[n%L.length],0).join(" ").replace(/^1\. /,""):oL("Дарж бичнэ үү","Tap to write"); if(x.textContent===t) return; x.textContent=t; if(fade&&x.animate) x.animate([{opacity:0},{opacity:1}],450) }) }
setInterval(()=>{ if(document.hidden||calm.matches) return; n++; fill(true) },7000);
function open(k){
  const L=lines(k), v=verse(k), S=show();
  openModal(`<div data-noi18n class="tr-m">${S.length>1?`<div class="tr-t">${S.map(x=>`<button data-tr="${x}" class="${x===k?"on":""}" aria-pressed="${x===k}">${T[x][0]} ${oL(T[x][1],T[x][2])}</button>`).join("")}</div>`:`<h2>${T[k][0]} ${oL(T[k][1],T[k][2])}</h2>`}${L.length?`<ol>${L.map((t,i)=>{ const [a,b]=cut(t,i); return `<li><span>${esc(a)}</span><div>${esc(b)}</div></li>` }).join("")}</ol>`:`<p class="help">${oL("Хараахан бичээгүй байна.","Nothing written yet.")}</p>`}${v?`<blockquote>${esc(v)}</blockquote>`:""}<div class="row" style="gap:8px;margin-top:16px">${can()?`<button class="btn" data-tre="${k}" style="flex:1">✎ ${oL("Засах","Edit")}</button>`:""}<button class="btn primary" data-mclose style="flex:1">${oL("Хаах","Close")}</button></div></div>`); E("modalBox").scrollTop=0;
}
function edit(k){
  if(offNeed()) return;
  openModal(`<div data-noi18n><h2>✎ ${oL(T[k][1],T[k][2])}</h2><div class="help" style="margin:0 0 8px">${oL("Мөр бүрд нэг зүйл бичнэ. Эхэнд нь эможи тавибал дүрс болж харагдана. Хадгалахад бүх хүнд өөрчлөгдөнө.","Write one item per line. An emoji at the start becomes its icon. Saving changes it for everyone.")}</div>
    <textarea class="in" id="tr-x" rows="12" maxlength="6000" aria-label="${oL(T[k][1],T[k][2])}" style="width:100%;font-family:inherit;font-size:16px;line-height:1.5;min-height:260px">${esc(lines(k).join("\n"))}</textarea>
    <label class="help" for="tr-v" style="display:block;margin:10px 0 4px">${oL("Доод талын эшлэл (хоосон байж болно)","Verse at the bottom (may be empty)")}</label><textarea class="in" id="tr-v" rows="3" maxlength="600" style="width:100%;font-family:inherit;font-size:16px;line-height:1.5">${esc(verse(k))}</textarea>
    <button class="btn ghost small" id="tr-d" style="margin-top:6px">↺ ${oL("Анхны бичвэр рүү буцаах","Back to the original text")}</button>
    <div class="row" style="gap:8px;margin-top:14px"><button class="btn" data-tr="${k}" style="flex:1">${oL("Болих","Cancel")}</button><button class="btn primary" id="tr-s" style="flex:1">${oL("Хадгалах","Save")}</button></div></div>`); E("modalBox").scrollTop=0;
  const x=E("tr-x"), v=E("tr-v"), v0=oL(T[k][4][0],T[k][4][1]); E("tr-d").onclick=()=>{ x.value=base(k).join("\n"); v.value=v0 };
  E("tr-s").onclick=async()=>{ const L=x.value.split("\n").map(t=>t.trim().slice(0,400)).filter(Boolean).slice(0,40), D=structuredClone(saved()), w=v.value.trim();
    if(L.join("\n")===base(k).join("\n")) delete D[k]; else D[k]=L; if(w===v0) delete D[k+"V"]; else D[k+"V"]=w; closeModal(); await saveSched(D,"rules"); plCard(); renderForms(); open(k); toast(oL("Хадгаллаа","Saved")) };
}
document.addEventListener("click",e=>{ const a=e.target.closest("[data-tr],[data-tre]"); if(!a) return; a.dataset.tre?edit(a.dataset.tre):open(a.dataset.tr) });
document.addEventListener("DOMContentLoaded",()=>{ const o=booksHtml; booksHtml=function(){ const L=mode==="loading"?[]:show(); return o()+(L.length?`<div class="hm-c tr-h" id="tr-wrap" data-noi18n style="margin:10px 0">${L.map(row).join("")}</div>`:"") };
  let q=0; new MutationObserver(()=>{ if(!q){ q=1; queueMicrotask(()=>{ q=0; fill() }) } }).observe(document.body,{childList:true,subtree:true}); fill() });
document.head.insertAdjacentHTML("beforeend",`<style>.tr-h{padding:2px 14px}.tr-r{display:flex;align-items:center;gap:12px;width:100%;min-height:62px;padding:10px 0;border:0;background:none;text-align:left;color:inherit}.tr-r+.tr-r{border-top:1px solid var(--line)}.tr-r i{font-style:normal;font-size:23px;line-height:1;flex:none}.tr-r span{flex:1;min-width:0}.tr-r b{display:block;font-size:16.5px}.tr-r small{display:block;margin-top:2px;line-height:1.4;font-size:14px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tr-r em{font-style:normal;font-size:24px;line-height:1;color:var(--accent)}
.tr-t{display:flex;gap:6px;margin-bottom:6px}.tr-t button{flex:1;min-height:46px;padding:8px 6px;border:1px solid var(--line);border-radius:12px;background:none;font-weight:600;font-size:15px;line-height:1.25}.tr-t .on{background:var(--accent-soft);border-color:var(--accent);color:var(--accent)}
.tr-m ol{list-style:none;margin:0;padding:0}.tr-m li{display:flex;gap:12px;align-items:flex-start;padding:11px 0;border-bottom:1px solid var(--line);font-size:16px;line-height:1.4}.tr-m li>span{flex:none;min-width:26px;font-size:20px;line-height:1.15;text-align:center}.tr-m li>div{min-width:0;overflow-wrap:anywhere}.tr-m blockquote{margin:14px 0 0;padding:0 0 0 12px;border-left:3px solid var(--accent);font-size:15px;line-height:1.5}</style>`);
})();
