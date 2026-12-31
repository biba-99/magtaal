/* 📜 Багийн дүрэм: Баг → Маягт дотор, гарын авлагын доор. Гарын авлагын 7-р хэсгийн «Хөгжим, техникээ хамгаалах»-тай ижил агуулга.
   Санд юу ч хадгалахгүй. Маягт эсвэл яриаг харах эрхтэй хүнд л гарна */
(()=>{
const R=[
  ["🙌","Оногдсон үйлчлэлдээ итгэмжтэй зогсоно.","Stand faithfully in the service you are given."],
  ["🎹","Хөгжимд зөвхөн чуулганаас зөвшөөрсөн хүн гар хүрнэ.","Only people the church has approved touch the instruments."],
  ["🧼","Хөгжимд хүрэхийн өмнө гараа угаана.","Wash your hands before touching an instrument."],
  ["🎶","Хөгжим, микрофоноор мөргөл, бэлтгэлээс өөр дуу, хөгжим тоглохгүй.","Play nothing on the instruments or microphones except for services and rehearsals."],
  ["🤲","Техник хэрэгслийг Бурханы зарцын хувиар хямгадна.","Care for the equipment as servants of God."],
  ["🔒","Хөгжим, техникийг чуулганы үйл ажиллагаанаас өөр зүйлд ахлагчийн зөвшөөрөлгүйгээр ашиглахгүй.","Do not use the equipment outside church activities without the leader's permission."]];
let open=false;
const html=()=>`<details class="tm-wrap" id="tr-wrap" data-noi18n ${open?"open":""}><summary>📜 ${oL("Багийн дүрэм","Team rules")}<span class="tm-hint">${open?tr("Нуух"):tr("Харах")}</span></summary><div class="tr-c"><ol>${R.map(([i,a,b])=>`<li><span>${i}</span><div>${oL(a,b)}</div></li>`).join("")}</ol>${oL(`<blockquote>«Биднийг Христийн зарц нар бөгөөд Бурханы нууцын нярвууд гэж тооц. Түүнчлэн итгэмжит байхыг нярвуудаас шаарддаг.»<cite>1 Коринт 4:1–2 (АБ2019)</cite></blockquote>`,`<blockquote>1 Corinthians 4:1–2</blockquote>`)}</div></details>`;
document.addEventListener("DOMContentLoaded",()=>{ const o=booksHtml; booksHtml=function(){ return o()+(mode!=="loading"&&(canSee("forms")||canSee("talk")||fmOn.length)?html():"") } });
document.addEventListener("toggle",e=>{ if(e.target.id!=="tr-wrap") return; open=e.target.open; const h=e.target.querySelector(".tm-hint"); if(h) h.textContent=open?tr("Нуух"):tr("Харах") },true);
document.head.insertAdjacentHTML("beforeend",`<style>.tr-c{border:1px solid var(--line);border-radius:14px;background:var(--card);padding:4px 14px 14px}.tr-c ol{list-style:none;margin:0;padding:0}.tr-c li{display:flex;gap:12px;align-items:flex-start;padding:11px 0;border-bottom:1px solid var(--line);font-size:16px;line-height:1.4}.tr-c li>span{flex:none;width:26px;font-size:20px;line-height:1.15;text-align:center}.tr-c blockquote{margin:14px 0 0;padding:0 0 0 12px;border-left:3px solid var(--accent);font-size:15px;line-height:1.5;color:var(--ink)}.tr-c cite{display:block;margin-top:4px;font-style:normal;font-size:13.5px;color:var(--muted)}</style>`);
})();
