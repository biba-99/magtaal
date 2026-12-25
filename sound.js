// 🎚 Sound Mixing ээлж: сонгосон хүмүүсийг Ням гараг бүрт дараалуулан хуваарилна (өөр үйлчлэлтэй, ДаСэ-тэй өдрийг нь алгасна)
function sndIs(role){ return /sound\s*mix/i.test(role||"") }
function sndIso(d){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0") }
function sndRest(D,nm,yr){
  const rs=(D.rows||[]).filter(r=>(r.name||"").trim()===nm); const id=(rs.find(r=>r.mid)||{}).mid;
  const m=(id&&state.members.get(id))||[...state.members.values()].find(x=>(x.name||"").trim()===nm);
  const y=m&&schedRestMem(m,yr); if(y) return y; const o=rs.find(r=>schedRestList(r.rest).length); return o?schedRestList(o.rest):[];
}
// D-г өөрчилж, {count, miss} буцаана
function sndBuild(D,yr,names,from,skip){
  D.rows=D.rows||[]; D.cells=D.cells||{}; const yms=[...Array(12)].map((_,i)=>yr+"-"+String(i+1).padStart(2,"0")), start=yr+"-"+String(from).padStart(2,"0")+"-01";
  const ev=new Map(); // огноо → тэр өдөр харагдах баганууд
  yms.forEach(ym=>schedWeekList(ym,D).forEach((d,wi)=>{ const k=sndIso(d); if(k<start) return; if(!ev.has(k)) ev.set(k,[]); ev.get(k).push([ym,wi]) }));
  Object.keys(D.special||{}).forEach(k=>{ if(k>=start&&!ev.has(k)) ev.set(k,[]) });
  // хуучин Sound Mixing тэмдэглэгээг эхлэх сараас хойш цэвэрлэнэ
  const old=D.rows.filter(r=>sndIs(r.role)); const put=(k,rid,v)=>{ ev.get(k).forEach(([ym,wi])=>schedSetMo(D,ym,rid,wi,v)); const S=(D.special||{})[k]; if(S){ S.cells=S.cells||{}; if(v) S.cells[rid]=v; else delete S.cells[rid] } };
  old.forEach(r=>ev.forEach((_,k)=>put(k,r.id,"")));
  old.forEach(r=>{ if(names.includes((r.name||"").trim())) return; const used=yms.some(ym=>schedWeekList(ym,D).some((d,wi)=>schedVal(D,ym,r.id,wi)))||Object.values(D.special||{}).some(S=>(S.cells||{})[r.id]);
    if(!used){ D.rows.splice(D.rows.indexOf(r),1); delete D.cells[r.id]; Object.values(D.months||{}).forEach(m=>delete m[r.id]) } });
  const rid={}; names.forEach(nm=>{ let r=D.rows.find(x=>sndIs(x.role)&&(x.name||"").trim()===nm);
    if(!r){ r={id:newId(),name:nm,role:"Sound Mixing"}; const m=[...state.members.entries()].find(([,x])=>(x.name||"").trim().toLowerCase()===nm.toLowerCase()); if(m) r.mid=m[0]; let at=-1; D.rows.forEach((x,i)=>{ if((x.name||"").trim()===nm){ at=i; if(x.rest&&!r.mid) r.rest=x.rest } }); if(at>=0) D.rows.splice(at+1,0,r); else D.rows.push(r) }
    r.rota=1; rid[nm]=r.id });
  const mine={}, rest={}, last={}, count={}, miss=[]; names.forEach((nm,i)=>{ mine[nm]=D.rows.filter(r=>(r.name||"").trim()===nm&&!sndIs(r.role)).map(r=>r.id); rest[nm]=sndRest(D,nm,yr); last[nm]=i-names.length; count[nm]=0 });
  [...ev.keys()].sort().forEach((k,n)=>{ const S=(D.special||{})[k], cols=ev.get(k), own=cols.find(([ym])=>ym===k.slice(0,7))||cols[0], mon=+k.slice(5,7);
    const busy=nm=>mine[nm].some(id=>S?(S.cells||{})[id]:own&&schedVal(D,own[0],id,own[1]));
    const c=names.filter(nm=>!rest[nm].includes(mon)&&!(skip&&busy(nm))).sort((a,b)=>last[a]-last[b])[0];
    if(!c){ miss.push(k); return } put(k,rid[c],"x"); last[c]=n; count[c]++ });
  return {count,miss};
}
function sndOpen(){
  const yr=schedYear(), D0=schedCur(), now=new Date(); const all=[...new Set([...(D0.rows||[]).map(r=>(r.name||"").trim()),...[...state.members.values()].map(m=>(m.name||"").trim())].filter(Boolean))];
  let sel=[...new Set((D0.rows||[]).filter(r=>sndIs(r.role)).map(r=>(r.name||"").trim()))];
  if(!sel.length) sel=[...state.members.values()].filter(m=>(m.roles||[]).some(sndIs)).map(m=>(m.name||"").trim());
  if(!sel.length) sel=["Булгаа","Төөгөө","Оргио"].filter(n=>all.includes(n));
  let from=+yr===now.getFullYear()?now.getMonth()+1:1, skip=true;
  openModal(`<h2>🎚 Sound Mixing ${tr("ээлж")} · <span data-noi18n>${yr}</span></h2><div class="help" style="margin:0 0 10px">${tr("Сонгосон хүмүүс Ням гараг бүр, баярын өдөр дараалж ээлжилнэ. ДаСэ амралттай сарыг нь алгасна.")}</div>
    <div class="cp-lbl">${tr("Хэн хэн")}</div><div class="row" id="snd-p" style="gap:6px;flex-wrap:wrap"></div>
    <div class="cp-lbl" style="margin-top:12px">${tr("Аль сараас")}</div><div><select class="in" id="snd-from" style="width:100%" data-noi18n>${[...Array(12)].map((_,i)=>`<option value="${i+1}"${i+1===from?" selected":""}>${schedMonthLbl(yr+"-"+String(i+1).padStart(2,"0"))}</option>`).join("")}</select></div>
    <label class="row" style="gap:8px;margin-top:12px;align-items:center"><input type="checkbox" id="snd-skip" checked style="width:20px;height:20px;flex:none"> <span>${tr("Тухайн өдөр хөгжим, вокалаар үйлчилж байгаа хүнийг алгасах")}</span></label>
    <div class="help" id="snd-sum" style="margin-top:12px"></div>
    <div class="row" style="gap:8px;margin-top:16px"><button class="btn" style="flex:1" onclick="closeModal()">${tr("Болих")}</button><button class="btn primary" style="flex:1" id="snd-ok">${tr("Хуваарьт оруулах")}</button></div>`);
  const $=id=>document.getElementById(id);
  const paint=()=>{ $("snd-p").innerHTML=all.map((n,i)=>`<button class="btn small${sel.includes(n)?" primary":""}" data-snd="${i}" data-noi18n>${esc(n)}</button>`).join(""); $("snd-ok").disabled=!sel.length;
    if(!sel.length){ $("snd-sum").textContent=tr("Дор хаяж нэг хүн сонгоно уу."); return }
    const {count,miss}=sndBuild(schedCur(),yr,sel,from,skip); $("snd-sum").innerHTML=sel.map(n=>`<span data-noi18n>${esc(n)}</span>: <b data-noi18n>${count[n]}</b> ${tr("удаа")}`).join(" · ")+(miss.length?`<br>⚠ <b data-noi18n>${miss.length}</b> ${tr("өдөр сул хүн алга, хоосон үлдэнэ")}: <span data-noi18n>${miss.slice(0,12).map(k=>+k.slice(5,7)+"/"+ +k.slice(8)).join(", ")}${miss.length>12?"…":""}</span>`:"") };
  paint(); $("snd-from").onchange=e=>{ from=+e.target.value; paint() }; $("snd-skip").onchange=e=>{ skip=e.target.checked; paint() };
  $("modalBox").onclick=e=>{ const b=e.target.closest("button"); if(!b) return;
    if(b.dataset.snd){ const n=all[+b.dataset.snd]; sel=sel.includes(n)?sel.filter(x=>x!==n):[...sel,n]; paint(); return }
    if(b.id==="snd-ok"&&sel.length&&canEditSched()){ const D=schedCur(); sndBuild(D,yr,sel,from,skip); closeModal(); saveSched(D,yr); toast(tr("Sound Mixing ээлж хуваарьт орлоо")) } };
}
document.addEventListener("click",e=>{ if(e.target.closest("[data-sndopen]")&&canEditSched()) sndOpen() });
