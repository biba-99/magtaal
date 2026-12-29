/* 🎨 Харагдац: гэгээтэй / харанхуй / утасны тохиргоо ба апп-ын загвар. Зөвхөн энэ утсанд хадгалагдана.
   Хуудас зурагдахаас өмнө ажиллаж html дээр data-dark, data-skin тавина (дэлгэц анивчихгүй) */
const SK_LS="magtaal-look", SK_MQ=matchMedia("(prefers-color-scheme: dark)");
/* [түлхүүр, нэр, англи нэр, тайлбар, англи тайлбар, фонт, гэгээтэй [дэвсгэр,карт,бичиг,өнгө,аккорд], харанхуй [...]] */
const SK=[["","Анхны","Original","Одоогийн загвар","The current look","",["#f6f3ee","#fff","#1f1b16","#b4532a","#b4532a"],["#16130f","#211d18","#f3ede4","#e48a5c","#f0a070"]],
["book","Дууны ном","Hymnbook","Ном шиг тайван, зураасан мөртэй","Calm, like a printed page","Literata:wght@400;500;600;700",["#f3f5f1","#fbfcfa","#16241e","#1e5a43","#9b2335"],["#0f1814","#16211c","#e9efe9","#d8b45a","#f0a3a0"]],
["ray","Туяа","Rays","Зөөлөн хөх, дугуй хэлбэртэй","Soft blue, rounded","Nunito:wght@400;500;600;700;800",["#f1f4f9","#fff","#1d2738","#42639f","#a8485a"],["#10151e","#1a212d","#e8ecf3","#9db6e0","#e6a0a6"]],
["desk","Студи","Studio","Нягт, нэг дэлгэцэнд олон дуу","Compact, more songs per screen","IBM+Plex+Sans+Condensed:wght@400;500;600;700",["#e4e7e8","#f4f6f6","#14191b","#00705c","#a83f00"],["#121517","#1b2023","#e6ecee","#3ddc97","#ffb347"]]];
let skO={m:"auto",s:""}; try{ skO={...skO,...JSON.parse(localStorage.getItem(SK_LS)||"{}")} }catch(e){}
const skDark=()=>skO.m==="dark"||(skO.m!=="light"&&SK_MQ.matches), skCur=()=>SK.find(x=>x[0]===skO.s)||SK[0];
function skApply(){
  const h=document.documentElement, s=skCur(), d=skDark(); h.toggleAttribute("data-dark",d); s[0]?h.dataset.skin=s[0]:delete h.dataset.skin;
  if(s[5]&&!document.getElementById("skf-"+s[0])){ const l=document.createElement("link"); l.id="skf-"+s[0]; l.rel="stylesheet"; l.href="https://fonts.googleapis.com/css2?family="+s[5]+"&display=swap"; document.head.append(l) }
  const t=document.querySelector('meta[name="theme-color"]'); if(t) t.content=s[0]==="ray"?(d?"#2b3e60":"#4a6ba6"):s[0]?s[d?7:6][0]:"#b4532a";
}
function skSet(o){ skO={...skO,...o}; try{ localStorage.setItem(SK_LS,JSON.stringify(skO)) }catch(e){} skApply(); skPaint() }
function skMini(x){ const [b,c,i,a,ch]=x[skDark()?7:6], k=x[0], r=k==="book"?0:k==="ray"?6:k==="desk"?2:4, w=k==="ray", row=n=>`<i style="display:flex;align-items:center;gap:4px;height:${k==="desk"?9:13}px;padding:0 5px;border-radius:${r}px;background:${k==="book"?"none":c};${k==="book"?`border-bottom:1px solid ${i}33;`:""}flex-direction:${k==="book"?"row-reverse":"row"}"><u style="width:9px;height:${k==="desk"?6:7}px;border-radius:${w?9:1}px;background:${ch};flex:none"></u><u style="height:3px;width:${n}%;background:${i};opacity:.75;margin-right:auto"></u></i>`;
  return `<span class="sk-p" style="background:${b}"><i style="display:block;height:${w?15:10}px;margin:-7px -7px 0;background:${w?(skDark()?"#2b3e60":a):"none"};border-radius:0 0 ${w?7:0}px ${w?7:0}px;padding:4px 7px"><u style="display:block;width:44%;height:4px;background:${w?"#fff":i}"></u></i>${(k==="desk"?[62,48,70,55]:[62,48,70]).map(row).join("")}<i style="display:block;align-self:flex-end;width:26px;height:9px;border-radius:${k==="book"||k==="desk"?2:9}px;background:${a}"></i></span>` }
const skM=[["auto","📱","Утсаа дагах","Match phone"],["light","☀️","Гэгээтэй","Light"],["dark","🌙","Харанхуй","Dark"]];
const skIn=()=>`<div class="sk-m">${skM.map(([k,i,m,e])=>`<button data-skm="${k}" class="${skO.m===k?"on":""}" aria-pressed="${skO.m===k}"><span>${i}</span>${oL(m,e)}</button>`).join("")}</div><div class="sk-g">${SK.map(x=>`<button data-sk="${x[0]}" class="${skO.s===x[0]?"on":""}" aria-pressed="${skO.s===x[0]}">${skMini(x)}<b>${skO.s===x[0]?"✓ ":""}${oL(x[1],x[2])}</b><small>${oL(x[3],x[4])}</small></button>`).join("")}</div>`;
const skHtml=()=>`<details class="st-ntfy" id="sk-box" data-noi18n><summary>🎨 ${oL("Харагдац","Appearance")}</summary><div id="sk-in">${skIn()}</div><div class="help">${oL("Зөвхөн энэ утсанд хамаарна. «▶ Удирдах» горим загвараа дагаж өөрчлөгдөх ч үргэлж харанхуй байна.","Applies to this phone only. Lead mode follows the design but always stays dark.")}</div></details>${kaHtml()}`;
function skPaint(){ const b=document.getElementById("sk-in"); if(b) b.innerHTML=skIn() }
document.addEventListener("click",e=>{ const m=e.target.closest("[data-skm]"), s=e.target.closest("[data-sk]"); if(m) skSet({m:m.dataset.skm}); else if(s) skSet({s:s.dataset.sk}) });
SK_MQ.addEventListener("change",()=>{ skApply(); skPaint() });
{ const V=(k,b,c,i,m,l,a,o,f,ch)=>`${k}{--bg:${b};--card:${c};--ink:${i};--muted:${m};--line:${l};--accent:${a};--on:${o};--accent-soft:${f};--chord:${ch}}`;
const st=document.createElement("style"); st.id="skcss"; st.textContent=`html{color-scheme:light}html[data-dark]{color-scheme:dark}[data-dark] .st-on{color:#6fd3a0}
.sk-m{display:flex;gap:6px;margin:10px 0}.sk-m button{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:9px 4px;border:1.5px solid var(--line);border-radius:12px;background:var(--card);font-size:13px;font-weight:600}.sk-m span{font-size:19px}.sk-m .on,.sk-g .on{border-color:var(--accent)!important;box-shadow:0 0 0 1px var(--accent)}
.sk-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sk-g>button{padding:8px;border:1.5px solid var(--line);border-radius:12px;background:var(--card);text-align:left;display:flex;flex-direction:column;gap:2px;min-width:0}.sk-g b{font-size:14px;margin-top:4px}.sk-g small{font-size:12px;color:var(--muted);line-height:1.3}
.sk-p{height:82px;border-radius:8px;overflow:hidden;padding:7px;display:flex;flex-direction:column;gap:4px;border:1px solid var(--line)}
${V(":root[data-skin=book]","#f3f5f1","#fbfcfa","#16241e","#5a6a62","#c9d3cc","#1e5a43","#fff","#dce9e1","#9b2335")}
${V(":root[data-skin=book][data-dark]","#0f1814","#16211c","#e9efe9","#97a79e","#2a3a32","#d8b45a","#1a1405","#2e2a17","#f0a3a0")}
${V(":root[data-skin=ray]","#f1f4f9","#fff","#1d2738","#5d687c","#dbe2ec","#42639f","#fff","#e2e9f5","#a8485a")}
${V(":root[data-skin=ray][data-dark]","#10151e","#1a212d","#e8ecf3","#98a3b6","#2c3646","#9db6e0","#10151e","#263247","#e6a0a6")}
${V(":root[data-skin=desk]","#e4e7e8","#f4f6f6","#14191b","#526067","#bcc5c8","#00705c","#fff","#cfe5e0","#a83f00")}
${V(":root[data-skin=desk][data-dark]","#121517","#1b2023","#e6ecee","#8f9ba0","#30383c","#3ddc97","#06150e","#17332a","#ffb347")}
[data-skin] :is(.btn.primary,.fab,.chip.on,.item.sel .ck,.headbadge,.avatar.head,.seg2 button.on,.sd-seg button.on,.cp-letters button.sel,.cp-grid button.cur,.fm-seg button.on){color:var(--on)}
/* ---- Дууны ном: хэвлэсэн хуудас, зураасан мөр, аккорд улаан ---- */
:root[data-skin=book]{--radius:3px}[data-skin=book] body{font-family:Literata,Georgia,serif}
[data-skin=book] header.top{border-bottom:3px double var(--ink);padding-bottom:9px;margin-bottom:12px}[data-skin=book] header.top h1{font-size:21px}[data-skin=book] header.top h1 span{color:inherit}
[data-skin=book] :is(.btn,.icon,.search,.in,.chip,.gp-b,.gp-x,.fm-kd>summary,.tm-wrap>summary,.shr,.sched,.st-ntfy,.help,.fm-in,.modal .box,.tm-card,.pl-c,.sl-song){border-radius:3px}
[data-skin=book] :is(#songlist,#setlist,#teamlist .list,#formsbox .list){gap:0}[data-skin=book] .app .item{background:none;border:0;border-bottom:1px solid var(--line);border-radius:0;padding:13px 2px}
[data-skin=book] .app .item .t{font-weight:500;font-size:17px}[data-skin=book] #songlist .keybadge{order:3;background:none;color:var(--chord);text-align:right;padding:0}
[data-skin=book] .tm-wrap>summary{background:none;border-width:1px 0;padding:13px 2px}
[data-skin=book] .tabs{background:var(--bg);border-top:3px double var(--ink)}[data-skin=book] .tabs svg{display:none}[data-skin=book] .tabs button{padding:15px 4px 16px;font-size:15px}[data-skin=book] .tabs button.on{text-decoration:underline;text-underline-offset:6px;text-decoration-thickness:2px}[data-skin=book] .nbadge{left:calc(50% + 24px)}
[data-skin=book] .fab{border-radius:4px;height:48px;border:0;box-shadow:0 3px 10px rgba(0,0,0,.22);font-weight:600}
/* ---- Туяа: чуулганы өнгө, цацарсан толгой, хөвөгч цэс ---- */
:root[data-skin=ray]{--radius:20px}[data-skin=ray] body{font-family:Nunito,system-ui,sans-serif}
[data-skin=ray] header.top{margin:0 -14px 14px;padding:16px 16px 18px;color:#fff;border-radius:0 0 26px 26px;background:repeating-conic-gradient(from 0deg at 8% 130%,rgba(255,255,255,.06) 0 5deg,transparent 5deg 12deg),#4a6ba6}[data-skin=ray][data-dark] header.top{background:repeating-conic-gradient(from 0deg at 8% 130%,rgba(255,255,255,.045) 0 5deg,transparent 5deg 12deg),#2b3e60}
[data-skin=ray] header.top h1{font-size:21px;font-weight:800}[data-skin=ray] header.top :is(h1 span,.status){color:#fff}[data-skin=ray] header.top :is(.btn,.icon){background:rgba(255,255,255,.16);border-color:transparent;color:#fff;border-radius:99px}
[data-skin=ray] .app :is(.item,.fm-kd>summary,.tm-wrap>summary,.shr,.sched,.gp-b,.gp-x,.pl-c,.sl-song){border-color:transparent;box-shadow:0 1px 2px rgba(29,39,56,.05),0 6px 18px rgba(29,39,56,.06)}[data-skin=ray] :is(.fm-kd>summary,.tm-wrap>summary,.gp-b,.gp-x,.search){border-radius:18px}[data-skin=ray] :is(.btn,.in){border-radius:14px}
[data-skin=ray] .item .t{font-weight:700}[data-skin=ray] #songlist .keybadge{width:44px;height:44px;border-radius:50%;padding:0;display:flex;align-items:center;justify-content:center;color:var(--chord)}
[data-skin=ray] .tabs{left:14px;right:14px;bottom:calc(10px + env(safe-area-inset-bottom)*.6);max-width:520px;margin:0 auto;border:0;border-radius:26px;padding:6px;box-shadow:0 10px 30px rgba(29,39,56,.22)}[data-skin=ray] .tabs button{padding:7px 4px 8px;border-radius:20px}[data-skin=ray] .tabs button.on{background:var(--accent-soft)}[data-skin=ray] .nbadge{top:2px}
[data-skin=ray] .fab{bottom:calc(98px + env(safe-area-inset-bottom)*.6);border:0}[data-skin=ray] :is(.selbar,.draftbar){bottom:calc(90px + env(safe-area-inset-bottom)*.6)}
/* ---- Студи: нягт мөр, аяыг пультийн дэлгэц шиг ---- */
:root[data-skin=desk]{--radius:6px}[data-skin=desk] body{font-family:"IBM Plex Sans Condensed","Arial Narrow",system-ui,sans-serif}
[data-skin=desk] header.top{padding:10px 0 8px}[data-skin=desk] header.top h1{font-size:18px;font-weight:700}[data-skin=desk] :is(.btn,.icon,.search,.in,.chip,.gp-b,.gp-x,.fm-kd>summary,.tm-wrap>summary,.shr,.sched,.st-ntfy,.help,.fm-in,.tm-card,.pl-c,.sl-song){border-radius:6px}
[data-skin=desk] .search{padding:9px 12px}[data-skin=desk] .gp-b{padding:8px 12px}[data-skin=desk] .list{gap:4px;margin-top:8px}[data-skin=desk] .app .item{padding:6px 10px 6px 6px;gap:10px;min-height:44px}
[data-skin=desk] :is(#songlist,#setlist) .grow{display:flex;align-items:baseline;gap:8px}[data-skin=desk] :is(#songlist,#setlist) .grow .t{flex:1;min-width:0;font-size:16px}[data-skin=desk] :is(#songlist,#setlist) .grow .s{margin:0;flex:none;max-width:45%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
[data-skin=desk] #songlist .keybadge{background:#0c1112;color:#5df0b0;border-radius:4px;min-width:42px;padding:7px 4px;box-shadow:inset 0 0 0 1px #2b3a37}
[data-skin=desk] .tabs{gap:6px;padding:6px 8px calc(6px + env(safe-area-inset-bottom))}[data-skin=desk] .tabs button{flex-direction:row;justify-content:center;gap:7px;padding:11px 4px;border:1px solid var(--line);border-radius:6px;background:var(--bg);font-size:14px;font-weight:600}[data-skin=desk] .tabs svg{width:18px;height:18px}[data-skin=desk] .tabs button.on{color:var(--ink);box-shadow:inset 0 3px 0 var(--accent)}[data-skin=desk] .nbadge{left:auto;right:4px;top:3px}
[data-skin=desk] .fab{height:44px;border-radius:6px;border:0;padding:0 14px 0 11px;font-size:15px;bottom:calc(76px + env(safe-area-inset-bottom))}
/* ---- ▶ Удирдах: загвар бүр өөр, гэхдээ тайзан дээр нүд гялбуулахгүйн тулд үргэлж харанхуй ---- */
[data-skin=book] .lead{--lb:#0c1411;--lp:#17241e;--ll:#2f4238;--li:#f1efe4;--lm:#9fb0a6;--la:#d8b45a;--lo:#1a1405;--lc:#f3b0ac;--accent-soft:#2e2a17}
[data-skin=ray] .lead{--lb:#0f1520;--lp:#1b2432;--ll:#2f3c52;--li:#edf1f8;--lm:#9dabc2;--la:#42639f;--lo:#fff;--lc:#a9c4f2;--accent-soft:#263247}
[data-skin=desk] .lead{--lb:#050707;--lp:#121719;--ll:#2b3437;--li:#eef4f3;--lm:#8d9b9f;--la:#1f8f64;--lo:#fff;--lc:#ffb347;--accent-soft:#17332a}
[data-skin] .lead{background:var(--lb);color:var(--li);--ink:var(--li);--line:var(--ll);--card:var(--lp);--muted:var(--lm)}
[data-skin] .lead :is(.lbar,.asbar,.next){border-color:var(--ll)}[data-skin] .lead :is(.lbar .ttl small,.asbar .asv,.next){color:var(--lm)}[data-skin] .lead .asbar .asv b{color:var(--li)}
[data-skin] .lead :is(.icon,.asbar .asplay){background:var(--lp);border-color:var(--ll);color:var(--li)}[data-skin] .lead :is(.asbar .asplay.on,#ld-pray.on){background:var(--la);border-color:var(--la);color:var(--lo)}
[data-skin] .lead .song{--chord:var(--lc)}[data-skin] .lead .ld-list{background:var(--lp);border-color:var(--ll)}[data-skin] .lead .ld-list button{color:var(--li)}[data-skin] .lead .ld-list button .n{background:var(--lb);color:var(--lc)}[data-skin] .lead .ld-list button .k{color:var(--lc)}
[data-skin] .lead .ld-list button.cur{background:var(--la);color:var(--lo)}[data-skin] .lead .ld-list button.cur :is(.k,.n){color:var(--lo);background:none}
[data-skin] .lead :is(.note,.ld-trans){background:var(--lp);color:var(--li)}[data-skin] .lead .ld-trans .tc{color:var(--lc)}[data-skin] .lead .ld-trans .tt{color:var(--li)}[data-skin] .lead .ld-trans .tl{color:var(--lm)}
[data-skin] .lead .ld-praybox{background:var(--lp);border-color:var(--la)}[data-skin] .lead .ld-praybox .pr-head .tl{color:var(--li)}[data-skin] .lead .ld-praybox .pr-ch{color:var(--lc)}[data-skin] .lead .ld-praybox .pr-t{color:var(--li)}
[data-skin] .lead .mt{background:var(--lp);color:var(--li);border-color:var(--ll)}[data-skin] .lead .ld-head{background:var(--lp);border-color:var(--ll);color:var(--li);box-shadow:none;text-shadow:none}[data-skin] .lead .ld-head .ld-hc .tc{color:var(--lc)}
[data-skin=book] .lead :is(.icon,.asplay,.ld-list,.ld-list button,.note,.ld-trans,.ld-praybox){border-radius:3px}[data-skin=book] .lead .icon{background:none}
[data-skin=book] .lead .ld-item{border-bottom:0;padding-bottom:14px}[data-skin=book] .lead .ld-h{background:none;border:solid var(--la);border-width:1px 0;border-radius:0;box-shadow:0 -4px 0 -3px var(--la),0 4px 0 -3px var(--la);padding:14px 2px}
[data-skin=book] .lead .ld-n{background:none;color:var(--la);border:1.5px solid var(--la)}[data-skin=book] .lead .ld-t{color:var(--li);font-weight:600;font-size:25px}[data-skin=book] .lead .ld-h .keybadge{background:none;color:var(--lc);border:1px solid var(--lc);border-radius:3px}[data-skin=book] .lead :is(.ld-bpm,.ld-link){background:none;border-color:var(--ll);color:var(--lm);border-radius:3px}
[data-skin=book] .lead .ld-head{background:none;border:0;border-left:3px solid var(--la);border-radius:0}
[data-skin=ray] .lead .lbar{border:0;background:var(--lp);border-radius:0 0 24px 24px}[data-skin=ray] .lead .icon{border-radius:99px;background:var(--accent-soft);border-color:transparent}[data-skin=ray] .lead .asplay{border-radius:99px;background:var(--la);border-color:transparent}[data-skin=ray] .lead .asplay.on{background:#a8485a}[data-skin=ray] .lead :is(.ld-list,.note,.ld-trans,.ld-praybox){border-radius:18px}
[data-skin=ray] .lead .ld-item{border-bottom:0;padding-bottom:12px}[data-skin=ray] .lead .ld-h{border:0;border-radius:24px;padding:16px 18px;background:repeating-conic-gradient(from 0deg at 8% 130%,rgba(255,255,255,.06) 0 5deg,transparent 5deg 12deg),#42639f}
[data-skin=ray] .lead .ld-n{color:#42639f}[data-skin=ray] .lead .ld-h .keybadge{color:#a8485a;border-radius:99px}[data-skin=ray] .lead .ld-head{border:0;border-radius:18px;background:var(--accent-soft)}
[data-skin=desk] .lead :is(.icon,.asplay,.ld-list,.ld-list button,.note,.ld-trans,.ld-praybox){border-radius:6px}[data-skin=desk] .lead .lbar{padding:7px 10px;background:var(--lp)}[data-skin=desk] .lead .scroll{padding-top:10px}[data-skin=desk] .lead :is(.asbar,.next){padding:6px 10px;background:var(--lp)}[data-skin=desk] .lead :is(.asbar,.next,.lbar) :is(.icon,.asplay){background:#1d2528}
[data-skin=desk] .lead .ld-item{border-bottom:1px solid var(--ll);padding-bottom:16px;margin-bottom:14px}[data-skin=desk] .lead .ld-h{flex-wrap:nowrap;background:var(--lp);border:1px solid var(--ll);border-left:5px solid #3ddc97;border-radius:4px;box-shadow:none;padding:7px 10px;margin:0 0 10px}[data-skin=desk] .lead .ld-h .ld-t{flex:1;font-size:20px}[data-skin=desk] .lead .ld-h .ld-t+*{margin-left:0}
[data-skin=desk] .lead .ld-n{width:auto;height:auto;background:none;color:#3ddc97;font-size:20px}[data-skin=desk] .lead .ld-h .keybadge{background:#050707;color:#5df0b0;border-radius:4px;box-shadow:inset 0 0 0 1px #2b3a37}[data-skin=desk] .lead .ld-bpm{border-radius:4px;background:none;border-color:var(--ll);color:var(--lm);font-size:13px;padding:3px 6px}[data-skin=desk] .lead .ld-head{border-radius:4px;border-left:5px solid #ffb347}`;
document.head.append(st) }
skApply();
/* 🔆 Апп нээлттэй байхад дэлгэц унтраахгүй (энэ утсанд). iPhone эхний хүсэлтийг дэлгэц дээр дарсны дараа л зөвшөөрдөг тул дарах бүрд дахин оролдоно */
const KA_LS="magtaal-awake"; let kaOn=false, kaL=null, kaB=false; try{ kaOn=localStorage.getItem(KA_LS)==="1" }catch(e){}
async function kaTry(){ if(!kaOn||kaL||kaB||!navigator.wakeLock||document.visibilityState!=="visible") return; kaB=true; try{ const l=await navigator.wakeLock.request("screen"); kaL=l; l.addEventListener("release",()=>{ if(kaL===l) kaL=null }); if(!kaOn) l.release() }catch(e){} kaB=false }
const kaMsg=()=>!navigator.wakeLock?oL("Энэ утас, хөтөч дэмжихгүй байна. Утасныхаа дэлгэц унтрах хугацааг уртасгаарай.","Not supported here. Raise your phone's screen timeout instead."):kaOn&&!kaL?oL("Одоогоор ажиллахгүй байна. Цэнэг хэмнэх горимоо унтраагаад, энд дахин дарж үзээрэй.","Not active right now. Turn off power saving, then tap here."):oL("Апп нээлттэй үед л үйлчилнэ. Цэнэг илүү хэрэглэнэ. Зөвхөн энэ утсанд хамаарна.","Works only while the app is open. Uses more battery. This phone only.");
const kaHtml=()=>`<div class="st-ntfy" data-noi18n><label style="display:flex;align-items:center;gap:10px;cursor:pointer"><b style="flex:1">🔆 ${oL("Дэлгэц унтраахгүй","Keep screen on")}</b><span class="vis-sw"><input type="checkbox" id="ka-sw" ${kaOn?"checked":""} ${navigator.wakeLock?"":"disabled"}><span></span></span></label><div class="help" id="ka-m">${kaMsg()}</div></div>`;
const kaPaint=()=>{ const m=document.getElementById("ka-m"); if(m) m.textContent=kaMsg() };
document.addEventListener("change",async e=>{ if(e.target.id!=="ka-sw") return; kaOn=e.target.checked; try{ localStorage.setItem(KA_LS,kaOn?"1":"0") }catch(x){} if(kaOn) await kaTry(); else if(kaL) await kaL.release(); kaPaint() });
document.addEventListener("click",()=>{ if(kaOn&&!kaL) kaTry().then(kaPaint) }); document.addEventListener("visibilitychange",kaTry); kaTry();
/* 💻 Том дэлгэц (iPad, laptop): дуу нээхэд дууны сан зүүн талд багана болж үлдэнэ. Утсанд өөрчлөлтгүй */
{ const W=matchMedia("(min-width:740px)"), B=()=>document.body, E=i=>document.getElementById(i); let y0=0, id0=null;
const st=document.createElement("style"); st.textContent=`body.ss{--ssw:clamp(270px,32vw,380px);overflow:hidden}
body.ss .app{position:fixed;left:0;top:0;bottom:0;width:var(--ssw);max-width:none;margin:0;padding:0 14px 24px;overflow:hidden auto;overscroll-behavior:contain;border-right:1px solid var(--line)}
body.ss .view{display:none!important}body.ss #v-songs{display:block!important}body.ss :is(.tabs,.fab,.app .status){display:none!important}
body.ss header.top{position:static}body.ss .qrow{position:sticky;top:0;z-index:4;background:var(--bg);padding:8px 0}
body.ss #songSheet{left:var(--ssw)}body.ss-ed #editSheet{left:var(--ssw)}body.ss-ed header.top button{pointer-events:none;opacity:.35}body.ss #songSheet .mt{left:var(--ssw)}
body.ss #selBtn{display:none!important}[data-skin=book] body.ss #songlist .item{padding-left:12px;padding-right:8px}body.ss .selbar{right:auto;width:calc(var(--ssw) - 24px);bottom:12px}body.ss.sel-on #songlist{padding-bottom:130px}
body.ss #songlist .item.now{background:var(--accent-soft);box-shadow:inset 4px 0 0 var(--accent)}`; document.head.append(st);
const big=()=>W.matches&&Math.min(screen.width,screen.height)>=600, item=()=>[...document.querySelectorAll("#songlist [data-song]")].find(b=>b.dataset.song===cur.songId);
function mark(){ document.querySelectorAll("#songlist .now").forEach(b=>{ b.classList.remove("now"); b.removeAttribute("aria-current") }); const b=B().classList.contains("ss")&&item(); if(b){ b.classList.add("now"); b.setAttribute("aria-current","true") } return b }
function upd(){ const on=big()&&E("songSheet").classList.contains("on"), was=B().classList.contains("ss");
  if(on&&!was){ y0=scrollY; id0=cur.songId; B().classList.add("ss"); const b=mark(); if(b) b.scrollIntoView({block:"center"}); else document.querySelector(".app").scrollTop=0 }
  else if(!on&&was){ B().classList.remove("ss"); mark(); scrollTo(0,y0); const b=tab==="songs"&&cur.songId!==id0&&item(); if(b) b.scrollIntoView({block:"center"}) }
  else if(on) mark();
  const ed=on&&E("editSheet").classList.contains("on")&&!E("setSheet").classList.contains("on"); if(ed&&!B().classList.contains("ss-ed")&&selMode) exitSel(); B().classList.toggle("ss-ed",ed) }
/* Засаж байхад баганаас өөр дуу дарвал: эхлээд засварыг хадгалж хаагаад, дараа нь тэр дууг нээнэ. Удаан дарж сонгох нь түр хаалттай */
let next=null, busy=false; const edOn=e=>B().classList.contains("ss-ed")&&e.target.closest("#songlist");
document.addEventListener("pointerdown",e=>{ if(edOn(e)) e.stopPropagation() },true);
document.addEventListener("click",async e=>{ if(!edOn(e)) return; const b=e.target.closest("[data-song]"); if(!b) return; e.stopPropagation(); next=b.dataset.song; if(busy) return; busy=true;
  try{ await finishEditing(); if(!E("editSheet").classList.contains("on")&&next!==cur.songId) openSong(next) }finally{ busy=false } },true);
document.addEventListener("DOMContentLoaded",()=>{ const o=new MutationObserver(upd); o.observe(E("songSheet"),{attributes:true,attributeFilter:["class"]}); for(const i of ["editSheet","setSheet"]) o.observe(E(i),{attributes:true,attributeFilter:["class"]}); o.observe(E("sv-title"),{childList:true}); o.observe(E("songlist"),{childList:true}); let w=innerWidth; addEventListener("resize",()=>{ upd(); if(w!==innerWidth){ w=innerWidth; const b=mark(); if(b) b.scrollIntoView({block:"center"}) } }) }) }
