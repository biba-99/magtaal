/* 🆕 Апп-д орсон шинэ зүйлс. Дээр нь шинэ мөр нэмээд index.html доторх news.js?v= дугаарыг ахиулахад
   илгээгч (Supabase «push» → news) 09–21 цагийн хооронд өөрөө олж уншаад, мэдэгдэл асаасан бүх хүнд НЭГ удаа илгээнэ.
   Жижиг засварт мөр нэмэхгүй. Доорх хэсэг цэвэр JSON байх ёстой. t — мэдэгдэл дээр гарах богино бичвэр, l — жагсаалт */
const NEWS=/*NEWS*/[
{"id":"n20261230b","d":"2026-12-30","t":"🙏 «Санал хүсэлт» хэсэгт залбирлын хүсэлтээ илгээж болдог боллоо. Зөвхөн ахлагч уншина.","te":"🙏 You can now send a prayer request under «Feedback». Only the leader reads it.",
"l":["🙏 «Санал хүсэлт» хэсэгт залбирлын хүсэлтээ илгээж болдог боллоо. Зөвхөн ахлагч уншина."],
"le":["🙏 You can now send a prayer request under «Feedback». Only the leader reads it."]},
{"id":"n20261230","d":"2026-12-30","t":"Хуваарь тань өөрчлөгдвөл, илгээсэн хүсэлтийг тань шийдвэрлэвэл утсанд тань мэдэгдэнэ. Дарж дэлгэрэнгүйг үзээрэй.","te":"Get told when your schedule changes or your request is answered. Tap to see more.",
"l":["📅 Таны үйлчлэх өдөр нэмэгдэх, хасагдахад мэдэгдэл ирнэ.","✅ Таны илгээсэн ээлж, дуу, жагсаалтын хүсэлтийг шийдвэрлэхэд мэдэгдэл ирнэ.","📌 «Баг» цэсэнд багаа 📌 дарж хамгийн дээр гаргаж болно.","🎵 Жагсаалт дахь дууг нээхэд «Дуунууд» цэстэй яг ижил харагдана.","🆕 Апп-д шинэ зүйл орох бүрт ингэж мэдэгдэнэ. ⚙️ → 🔔 Мэдэгдэл дотроос унтрааж болно."],
"le":["📅 You are notified when a serving date is added or removed.","✅ You are notified when your shift, song or setlist request is answered.","📌 In the Team menu, tap 📌 to keep your team at the top.","🎵 A song opened from a setlist now looks the same as in Songs.","🆕 You will be told whenever something new is added. Turn it off in ⚙️ → 🔔 Notifications."]}
]/*END*/;
function newsOpen(){ openModal(`<div data-noi18n><h2>🆕 ${oL("Апп-д орсон шинэ зүйлс","What's new in the app")}</h2>${NEWS.slice(0,8).map(n=>`<div style="margin:12px 0 16px"><b>${esc(n.d.replace(/-/g,"."))}</b>${(LANG==="en"&&n.le||n.l).map(x=>`<div style="line-height:1.5;margin-top:8px">${esc(x)}</div>`).join("")}</div>`).join("")}<div class="row"><button class="btn primary" data-mclose style="flex:1">${oL("Ойлголоо","Got it")}</button></div></div>`) }
document.addEventListener("DOMContentLoaded",()=>{ const o=openSettings; openSettings=function(k){ o(k); const g=document.getElementById("pn-box")||document.getElementById("st-guide"); if(g) g.insertAdjacentHTML("afterend",`<button class="btn" id="nw-btn" data-noi18n style="width:100%;margin-top:8px">🆕 ${oL("Апп-д орсон шинэ зүйлс","What's new in the app")}</button>`) } });
document.addEventListener("click",e=>{ if(e.target.closest("#nw-btn")) newsOpen() });
