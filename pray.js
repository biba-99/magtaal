/* 🙏 Залбирлын хүсэлт — «Санал хүсэлт» дотор. prayer/{id} баримтыг ЗӨВХӨН ахлагч (эзэмшигч) уншина:
   «Санал хүсэлт унших» эрх үүнд хамаарахгүй, ntfy руу юу ч очихгүй, нөөц хуулбарт орохгүй, утасны мэдэгдэлд нэр, бичвэр гарахгүй */
let prOn=false, prUnsub=null, prList=new Map();
const prNew=()=>[...prList.values()].filter(x=>x.status==="new").length;
function prWatch(){
  if(mode==="db"&&isOwner&&!prUnsub){ try{ prUnsub=fdb.collection("prayer").onSnapshot(sn=>{ prList=new Map(sn.docs.map(d=>[d.id,d.data()])); renderFeedback(); renderFbBadge() },()=>{}) }catch(e){} }
  if(!isOwner&&prUnsub){ try{ prUnsub() }catch(e){} prUnsub=null; prList=new Map() }
}
/* Бичих хэсгийн дээрх сонголт ба тайлбар */
function prSeg(){
  const b=(k,t)=>`<button class="btn small${prOn===k?" primary":""}" data-prk="${k?1:0}" aria-pressed="${prOn===k}" style="flex:1">${t}</button>`;
  return `<div class="row" data-noi18n style="gap:8px;margin:0 0 10px">${b(false,"💬 "+oL("Санал хүсэлт","Feedback"))}${b(true,"🙏 "+oL("Залбирлын хүсэлт","Prayer request"))}</div>`;
}
const prHelp=()=>`<span data-noi18n>🔒 ${oL("<b>Зөвхөн ахлагч уншина.</b> Өөр ямар ч эрхтэй хүнд харагдахгүй. Бусадтай хуваалцахыг хүсвэл ахлагчдаа хэлээрэй.","<b>Only the leader reads this.</b> No one else can see it, whatever rights they have. If you want to share it with others, tell the leader.")}</span>`;
const prPh=()=>oL("Залбирлын хүсэлтээ бичээрэй…","Write your prayer request…");
function prHtml(){
  if(!isOwner||mode!=="db"||!prList.size) return ""; const n=prNew(), L=[...prList].sort((a,b)=>(b[1].createdAt||0)-(a[1].createdAt||0));
  return `<div id="pr-list" data-noi18n><h3 class="sub">🙏 ${oL("Залбирлын хүсэлт","Prayer requests")} (${L.length}${n?`, <span style="color:var(--accent)">${n} ${oL("шинэ","new")}</span>`:""}) 🔒</h3>
    <div class="list" style="margin-top:0">${L.map(([id,f])=>`<div class="tm-card" style="margin-top:0;${f.status==="new"?"border-color:var(--accent)":""}">
      <div style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(f.text||"")}</div>
      <div class="row" style="margin-top:8px;font-size:13px;color:var(--muted)"><span style="flex:1">${esc(f.name||f.by||oL("Нэр бичээгүй","No name"))} · ${fmtTime(f.createdAt)}</span>
        ${f.status==="new"?`<button class="btn small" data-prread="${esc(id)}">🙏 ${oL("Залбирсан","Prayed")}</button>`:`<span>🙏 ${oL("Залбирсан","Prayed")}</span>`}<button class="btn small danger" data-prdel="${esc(id)}" aria-label="${oL("Устгах","Delete")}">🗑</button></div></div>`).join("")}</div></div>`;
}
/* true буцаавал энгийн санал хүсэлтийн код ажиллахгүй */
function prClick(e){
  const b=e.target.closest("button"); if(!b) return false; const D=b.dataset, ref=id=>fdb.collection("prayer").doc(id);
  if(D.prk!==undefined){ const nm=document.getElementById("fb-name").value; prOn=D.prk==="1"; renderFeedback(); document.getElementById("fb-name").value=nm; return true }
  if(D.prread){ ref(D.prread).update({status:"read"}).catch(handleWriteErr); return true }
  if(D.prdel){ confirmBox(oL("Энэ залбирлын хүсэлтийг устгах уу?","Delete this prayer request?"),"",()=>ref(D.prdel).delete().catch(handleWriteErr)); return true }
  if(b.id==="fb-send"&&prOn){ prSend(b); return true }
  return false;
}
async function prSend(b){
  const t=document.getElementById("fb-text"), text=t.value.trim(), name=document.getElementById("fb-name").value.trim().slice(0,80);
  if(!text) return toast(oL("Залбирлын хүсэлтээ бичнэ үү","Write your prayer request first")); if(mode!=="db") return toast(tr("Интернэтэд холбогдсон үед илгээнэ үү"));
  b.disabled=true;
  try{ await fdb.collection("prayer").doc(newId()).set({text:text.slice(0,2000),name,by:myEmail(),createdAt:Date.now(),status:"new"}); document.getElementById("fb-text").value=""; toast(oL("🙏 Илгээгдлээ. Зөвхөн ахлагч уншина","🙏 Sent. Only the leader will read it")) }
  catch(err){ toast(tr("Илгээж чадсангүй — дахин оролдоно уу")) }
  const x=document.getElementById("fb-send"); if(x) x.disabled=false;
}
