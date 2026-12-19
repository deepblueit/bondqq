/* Cairo exam calendar. The six appointments are in winter, UTC+2. All progress stays on this device. */
(() => {
"use strict";
const dates=Object.freeze({pf:"2026-12-21",eis:"2026-12-23",stats:"2026-12-26",eb:"2026-12-28",risk:"2026-12-30",iti:"2027-01-02"});
const cutoff=Date.parse("2026-12-20T12:00:00+02:00"),duration=105,keys=Object.keys(dates);
const short={pf:"المالية",eis:"المؤسسات",stats:"الإحصاء",eb:"الأعمال",risk:"المخاطر",iti:"الابتكار"};
const time=(d,h)=>Date.parse(d+"T"+h+":00:00+02:00"),fmt=d=>new Intl.DateTimeFormat("ar-EG",{timeZone:"UTC",weekday:"long",day:"numeric",month:"long"}).format(new Date(d));
const dbNow=()=>P.snapshot(),main=()=>document.getElementById("main");
const all=BondqHandouts.items,roots=all.filter(q=>q.source==="handout"),byId15=new Map(all.map(q=>[q.id,q]));
const linked=q=>q.parentId||q.id, original=q=>byId15.get(linked(q))||q;
const source=q=>q.source==="twin"?"تدريب مشابه · "+source(original(q)):q.source==="handout"?
 (q.sid==="stats"?"مسألة":q.part==="w"?"مقالي":q.part==="m"?"اختيار":"صح وغلط")+" "+q.num+(q.photo?" · صورة "+q.photo:""):"تدريب إضافي";
const note={
 pf:"٢٣ سؤال مقالي و٢٨ صح وغلط. ابدئي بالموازنة، وراجعي الفرق بين أنواع النفقات والضرائب وطرق إصدار القرض.",
 eis:"الصور المتاحة بتبدأ من ١١ وتنتهي عند ٤٨. ركزي على تصنيف النظم والرسومات وربط كل نظام بالمستوى الإداري. آخر إجابة ظاهرة جزئيا وكملنا أمثلتها للشرح.",
 stats:"٩ مسائل بفروعها. اكتبي القانون والتعويض والنتيجة، وسيبي التقريب لآخر خطوة. في التدريب هتقابلي أرقاما ومطالب مختلفة.",
 eb:"مفيش ملزمة مستقلة في الدفعة دي. التدريب الإضافي من بنك المادة الموجود، وفيه تتبع كود JavaScript وتطبيق السلة.",
 risk:"٣٠ سؤال. افصلي بين السرية والسلامة والتوافر، وراجعي المصادقة والتفويض وجداول المصطلحات في آخر ٣ أسئلة.",
 iti:"٤٠ اختيار و١٥ مقالي بترقيم ملف بنك الأسئلة. رقم الصورة جنب المقالي هو رقم السؤال في النسخة المصورة لو ليه مقابل."
};
function timeline(st=state,now=Date.now()){
 const rows=keys.map(sid=>{
  const d=BondqSprint.examOf(st,sid)||dates[sid],start=time(d,"15"),end=time(d,"17");
  return {sid,d,start,end,local:dates[sid]!==d,passed:now>=end||st.week?.sat?.[sid]===d,inside:start<=now&&now<end};
 }).sort((a,b)=>a.start-b.start);
 const next=rows.find(r=>!r.passed),delta=next?.start-now;
 const phase=!next?"end":next.inside?"inside":now<cutoff?"read":delta<=90*60000?"ready":delta<=(duration+90)*60000?"short":"train";
 return {rows,next,phase,delta,now,soon:delta<=86400000};
}
let poolCache;
function poolFor(sid){
 poolCache??=BondqPractice.bankFor({subjects},window.BONDQ_EXTRA_BANK);
 return poolCache.filter(q=>q.sid===sid&&q.source!=="midterm");
}
function level(sid,db=dbNow(),st=state){
 const pool=poolFor(sid),s=bySubject[sid],h=q=>db.history[q.id];
 // A blank or assisted answer belongs in review, never in the independent accuracy denominator.
 const independent=q=>h(q)?.tries>0&&["right","wrong"].includes(h(q).last);
 const judged=pool.filter(independent).sort((a,b)=>(h(b).at||0)-(h(a).at||0)||(h(b).order||0)-(h(a).order||0));
 const recent=judged.slice(0,20);
 const right=recent.filter(q=>h(q).last==="right").length,answered=recent.length;
 const weak=pool.filter(q=>h(q)?.needs),done=s.units.filter(u=>st.done[u.id]).length;
 const focus=weak.slice().sort((a,b)=>(h(b).at||0)-(h(a).at||0))[0];
 const accuracy=answered?Math.round(right*100/answered):0;
 const tried=judged.filter(q=>q.source==="handout").length;
 const gaps=s.units.filter(u=>st.quiz?.[u.id]===0);
 const ok=answered>=8&&accuracy>=75&&weak.length<=Math.max(3,answered*.25);
 return {weak,right,answered,done,tried,accuracy,ok,focus,gaps,judged,
  evidence:answered===1?(right?"جاوبتي سؤال واحد صح من غير مساعدة.":"جاوبتي سؤال واحد ومحتاج مراجعة."):answered?"من آخر "+answered+" سؤال حليتيهم لوحدك واتصححوا، "+right+" صح ("+accuracy+"٪).":weak.length?"لسه مفيش إجابات مصححة من غير مساعدة. المتروك واللي بمساعدة موجودين في المراجعة.":"لسه مفيش إجابات مصححة في تدريب الفاينل للمادة دي على الجهاز ده.",
  todo:ok?"جربي نموذج كامل. سيبي التصحيح للآخر وراجعي أي نقطة وقفت معاكي.":weak.length?"ارجعي للغلط والمتروك الأول، وبعدها جربي نفس الفكرة بصيغة تانية.":answered<8?"نبدأ بجولة قصيرة عشان نحدد النقط اللي محتاجة تركيز.":"جربي مجموعة تانية من غير مساعدة قبل النموذج الكامل."};
}
function queue(tl,st=state){
 return tl.rows.filter(r=>!r.passed).flatMap(r=>{
 const s=bySubject[r.sid],pref=({pf:[5,3,4,1,2],stats:[2,3,4,5,8,1,6,7]})[r.sid]||s.units.map(u=>u.n);
 return pref.map(n=>byId[r.sid+"-"+n]).filter(u=>u&&!st.done[u.id]).sort((a,b)=>Number(st.quiz[b.id]===0)-Number(st.quiz[a.id]===0));
 });
}
const labelTask={power:"تدريبات فولاذية",fix:"راجعي غلطاتك",more:"نموذج فولاذي",last:"مراجعة سريعة",write:"جولة كتابة"};
function chooseTask(sid,l,tl){
 if(tl.next?.sid===sid&&["ready","short"].includes(tl.phase))return "last";
 if(l.ok)return "more";
 return l.weak.length?"fix":"power";
}
function next(st,db){
 const tl=timeline(st),row=tl.next,sid=row?.sid;
 if(!row)return {kind:"finals",title:"خلصت مواعيد الجدول",desc:"تقدري تفتحي أي مادة وتراجعي محاولاتك.",href:"#/practice/all/history"};
 if(tl.phase==="inside")return {kind:"pause",title:"دلوقتي وقت لجنة "+short[sid],desc:"سيبي الموبايل خارج اللجنة. بعد الساعة ٥ هنحدّث الخطة.",href:"#/plan"};
 if(tl.phase==="ready")return {kind:"pause",title:"وقت تجهيز اللجنة",desc:"راجعي الكارنيه والأدوات وموعد الوصول. خلي الموبايل بره اللجنة.",href:"#/plan"};
 if(tl.phase==="read"){
  const remaining=queue(tl,st),u=remaining[0];
  if(u)return {kind:"lesson",sid:u.sid,title:u.title,desc:bySubject[u.sid].title+" · "+(st.quiz[u.id]===0?"آخر إجابة كانت محتاجة مراجعة. ":"")+"اقري الفكرة وجربي سؤالها. لما تخلصي علّمي على الدرس.",href:path(u.sid,"u/"+u.id)};
 }
 const l=level(sid,db,st),task=chooseTask(sid,l,tl);
 return {kind:"sprint",sid,task,title:labelTask[task]+" · "+short[sid],desc:task==="last"?"وقت النموذج الطويل خلص. نراجع كام فكرة ونسيب وقت للتجهيز.":l.todo};
}
const sprint=(sid,task,label,primary=false)=>`<button class="${primary?"primary":""}" data-p="sprint" data-sid="${sid}" data-task="${task}">${label}</button>`;
function mix(pool,number,sid,pick,size,wn){
 // Separate stems from their follow-ups. Do not give away an essay by asking its own variant.
 if(!keys.includes(sid)||sid==="eb")return null;
 const p=pool.filter(q=>q.sid===sid&&(q.source==="handout"||q.source==="twin"));
 if(!p.length)return null;
 const seed="15:"+sid+":"+number,used=new Set(),questions=[];
 const take=(test,n,tag,distinct=true)=>{
  let j=0;
  for(const q of pick(p.filter(test),p.length,seed+tag)){
   if(j>=n)break;
   if(questions.some(x=>q.id===x.id)||distinct&&used.has(linked(q)))continue;
   used.add(linked(q));questions.push(q);j++;
  }
 };
 const written=q=>q.type==="written",core=q=>q.source==="handout"&&!written(q);
 const countWritten=sid==="stats"?Math.min(5,wn+1):["eis","risk"].includes(sid)?Math.min(6,wn+2):wn;
 take(written,countWritten,"w");
 if(sid==="pf"||sid==="iti")take(core,Math.ceil((size-countWritten)*.72),"o");
 if(sid==="stats"){
  const list=pick(p.filter(q=>!written(q)),p.length,seed+"num"),covered=new Map();
  for(let round=1;round<=3;round++)for(const q of list){
    if(questions.length>=size)break;
    if(questions.includes(q)||(covered.get(q.parentId)||0)>=round)continue;
    if(round===1&&used.has(q.parentId))continue;
    questions.push(q);covered.set(q.parentId,(covered.get(q.parentId)||0)+1);
  }
 }else take(q=>!written(q),size-questions.length,"v");
 return [...questions.filter(q=>!written(q)),...questions.filter(written)];
}
function drill(allQs,db,pick,task,sid){
 const base=allQs.filter(q=>q.sid===sid),prior=base.filter(q=>q.source!=="midterm"&&db.history[q.id]?.needs);
 const sheet=base.filter(q=>q.kind==="revision"),bank=sheet.length?sheet:base.filter(q=>["final","intensive"].includes(q.source));
 const salt=Date.now()+"-"+db.runs.length,history=q=>db.history[q.id];
 const used=new Set(),out=[];
 const add=(xs,n,unique=true)=>{
  const fresh=xs.filter(q=>!history(q)?.tries),seen=xs.filter(q=>history(q)?.tries);
  let i=0;
  for(const q of [...pick(fresh,fresh.length,salt+"a"),...pick(seen,seen.length,salt+"b")]){
   if(i>=n)break;
   if(out.includes(q)||unique&&used.has(linked(q)))continue;
   used.add(linked(q));out.push(q);i++;
  }
 };
 const written=q=>q.type==="written";
 if(task==="fix"&&prior.length){
  const latest=prior.sort((a,b)=>history(b).at-history(a).at).slice(0,4);
  add(latest,4);
  const siblings=bank.filter(q=>latest.some(p=>linked(p)===linked(q)&&p!==q));
  add(siblings,4,false);
  add(bank.filter(q=>!written(q)&&latest.some(p=>p.unit===q.unit)),8-out.length);
 }else if(task==="write"){
  add(bank.filter(written),3);
 }else if(task==="last"){
  add(prior.filter(q=>!written(q)),3);
  add(bank.filter(q=>!written(q)),5-out.length);
 }else{
  const tilt=bySubject[sid].units.filter(u=>state.quiz[u.id]===0).map(u=>u.id);
  add(bank.filter(q=>!written(q)&&tilt.includes(q.unit)),2);
  add(bank.filter(q=>q.source==="handout"&&!written(q)),5-out.length);
  if(sid==="stats")add(bank.filter(written),2);
  add(bank.filter(q=>!written(q)),(sid==="stats"?9:8)-out.length);
  if(sid==="stats")add(bank.filter(q=>!written(q)),10-out.length,false);
  if(sid!=="stats")add(bank.filter(written),2);
 }
 if(!out.length)return null;
 const qs=out.sort((a,b)=>Number(written(a))-Number(written(b))),countW=qs.filter(written).length;
 const mins=Math.max(5,Math.ceil((qs.length-countW)*(sid==="stats"?1.75:1.15)+countW*(sid==="stats"?8:4)));
 return {sid,mode:"study",qs,label:(labelTask[task]||"تدريب سريع")+" · "+short[sid],minutes:mins};
}
function peer(q,stage){
 if(q.kind!=="revision")return null;
 const x=original(q),other=all.filter(p=>p.parentId===x.id&&q!==p);
 if(other.length)return other[(stage-1)%other.length];
 if(q!==x)return x;
 return all.find(p=>p.source==="twin"&&p.sid===q.sid&&p.unit===q.unit&&p!==q)||x;
}
const statusFor=(q,db)=>({right:"صح",wrong:"راجعيها",skip:"متساب",help:"بمساعدة"})[db.history[q.id]?.last]||"";
const href=(p,l,primary=false)=>`<a class="button${primary?" primary":""}" href="#/${p}">${l}</a>`;
function heroClock(v,total,label,foot){
 const progress= Math.min(100,Math.round(100*v/Math.max(1,total)));
 return `<div class="sv-dial"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="94" fill="none" stroke="#f7eba1" stroke-width="4" pathLength="120" stroke-dasharray="0.4 1.6"/><circle cx="100" cy="100" r="80" stroke="#ffffff22" stroke-width="8" fill="none"/><circle class="sv-arc" cx="100" cy="100" r="80" stroke-width="8" stroke-linecap="round" transform="rotate(-90 100 100)" stroke="#adf7cf" fill="none" pathLength="100" stroke-dasharray="${progress} 100"/><g class="sv-running"><circle cx="100" cy="6" r="5" fill="#ffde81"/></g></svg><div><strong>${label}</strong><small>${foot}</small></div></div>`;
}
function times(tl){
 return `<div class="sv-line">${tl.rows.map((r,i)=>`<a href="#/sheets/${r.sid}" class="${r.passed?"sv-past":r===tl.next?"sv-due":""}" aria-label="${bySubject[r.sid].title} · ${fmt(r.d)}"><i>${r.passed?"✓":String(+r.d.slice(8))}</i><b>${short[r.sid]}</b><small>${r.d.slice(5,7)==="01"?"يناير":"ديسمبر"}</small></a>`).join("")}</div>`;
}
function home(){
 const tl=timeline(),db=dbNow(),row=tl.next,n=P.guideNext(),left=queue(tl),done=units.filter(u=>state.done[u.id]).length;
 const reading=tl.phase==="read"&&left.length,waiting=tl.phase==="inside"||tl.phase==="ready",sid=row?.sid;
 const resume=n.kind==="resume"||n.kind==="review";
 const h=resume?n.title:reading?"نكمل الشرح يا بندق":!sid?"خلصت مواعيد الامتحانات":waiting?n.title:"دور الحل يا بندق";
 const tagline=resume?bySubject[db.active.sid]?.title||"محاولتك الأخيرة":reading?"قبل ظهر الأحد ٢٠ ديسمبر":!sid?"سجل المراجعة":waiting?"يوم الامتحان":tl.phase==="short"?"مراجعة قبل اللجنة":"مرحلة النماذج والتدريبات";
 const line=resume?"":reading?"باقي "+left.length+" درس من "+units.length+". هنمشي بترتيب الامتحانات ونبدأ باللي ناقصك.":sid&&!waiting?level(sid,db).evidence:"";
 const ring=()=>{
  if(n.kind==="resume"){
   const a=db.active,v=a.ids.filter(id=>a.answers[id]!=null&&String(a.answers[id]).trim()!=="").length;
   return heroClock(v,a.ids.length,v+" / "+a.ids.length,"اتجاوبوا");
  }
  if(n.kind==="review"){
   const m=db.runs.find(x=>x.id===db.active.id)?.pending||0;
   return heroClock(db.active.ids.length-m,db.active.ids.length,m,"للتصحيح");
  }
  if(reading)return heroClock(done,units.length,done+" / "+units.length,"دروس خلصت");
  if(waiting)return heroClock(1,1,"٣ – ٥","العصر");
  if(!sid)return heroClock(6,6,"٦ / ٦","مواد");
  if(n.task==="power"||n.task==="last"){
   const minutes=n.task==="power"?(sid==="stats"?30:18):(sid==="stats"?9:6);
   return heroClock(minutes,minutes,minutes,"دقيقة للحل");
  }
  if(n.task==="fix"){
   const m=level(sid,db).weak.length;
   return heroClock(1,1,m,"للمراجعة");
  }
  return heroClock(105,120,"١٠٥","دقيقة للنموذج");
 };
 const hero=`<section class="sv-stage"><div class="sv-main"><div class="sv-kicker"><i></i>${tagline}</div><h1>${h}</h1><p>${resume?"":E(n.title===h?"":n.title)}${!resume&&n.title!==h&&line?" · ":""}${line}</p>
 <p class="sv-info">${E(n.desc)}</p><div class="sv-btns"><button data-sv-route class="sv-cta">${n.kind==="review"?"كملي التصحيح":resume?"كملي محاولتك":waiting?"تفاصيل اللجنة":!sid?"شوفي نتايجك":"أوريكي تبدأي منين؟"} <span aria-hidden="true">←</span></button>${row?`<a href="#/sheets/${sid}">${sid==="eb"?"بنك الأعمال": "أسئلة "+short[sid]}</a>`:""}</div></div>
 ${ring()}</section>`;
 return hero+`<section class="sv-board card"><div class="spread"><strong>${row?fmt(row.d)+" · "+bySubject[sid].title:"جدول الامتحانات"}</strong><a href="#/plan">الجدول والخطة ←</a></div>${times(tl)}<div class="sv-inline">${href("sheets","كل الملازم") }${href("finals","نماذج الفاينل") }${href("practice/all/mistakes","دفتر الغلطات")}${href("progress","تقدمي")}</div></section>`;
}
const rules=()=>`<section class="card section sv-rules"><h2>قبل ما تنزلي للجنة</h2><p><b>مكان اللجنة في مبنى المعهد.</b> كل الامتحانات من ٣ إلى ٥ العصر بتوقيت القاهرة. التزمي بتاريخ ووقت كل مادة.</p><ul><li>خدي كارنيه المعهد أو إثبات الشخصية.</li><li>سيبي الموبايل خارج اللجنة. تعليمات المعهد بتنص على إلغاء الامتحان والإحالة لمجلس تأديب عند المخالفة.</li><li>خدي أدوات الكتابة كاملة. تبادل الأدوات ودخول أي متعلقات تخص المادة ممنوع.</li></ul></section>`;
function info(){
 return `<details class="sv-info-box"><summary>إيه اللي هيتغير الساعة ١٢ ظهر الأحد ٢٠ ديسمبر؟</summary><p>لحد الظهر هنرتب الدروس الباقية من اللي متسجل على الجهاز ده. بعد الظهر هنقفل مرحلة الشرح في الخطة ونبدأ حل على أقرب مادة. أي درس ناقص هيفضل مسجل زي ما هو وتقدري تفتحيه وقت الحاجة.</p><p>بعد ٨ أسئلة مختلفة على الأقل، لو جبتي ٧٥٪ أو أكتر في آخر ٢٠ سؤال حليتيها لوحدك واتصححت وباقي عدد قليل للمراجعة، هنقترح نموذج كامل. المتروك والمساعدة مش بيدخلوا في نسبة التدريب، وبيفضلوا محسوبين في إجمالي درجة الامتحان. لو لسه، هنعالج الغلط ونبدل الصيغة. ده مقياس للتدريب، وكل نموذج متاح ليكي في أي وقت.</p><p>النموذج ١٠٥ دقايق مقابل ١٢٠ في اللجنة عشان تتعودي تسيبي آخر ربع ساعة للمراجعة. الوقت بيكمل حتى لو قفلتي الصفحة، وعند انتهائه بيتسلم المحفوظ تلقائيا أو فور رجوعك. المقالي بتقيّميه بنفسك بعد الحل.</p><p>قبل الامتحان بوقت يكفي للتجهيز، التوجيه بيخفف الحل. الساعة ٥ ننتقل للمادة اللي بعدها. التنبيهات دي بتظهر جوه الموقع لما تفتحيه.</p></details>`;
}
const caption=(s,tl)=>tl.next===s&&s.inside?"دلوقتي":s.passed?"عدّى موعدها":tl.next===s?"الأقرب":"بعد كده";
function plan(){
 const tl=timeline(),left=queue(tl),minutes=Math.floor((cutoff-Date.now())/60000);
 const target=Math.min(12,Math.max(1,Math.floor(Math.max(0,minutes-(minutes>480?420:0))*.8/Math.max(left.length,1))));
 const capacity=left.length?Math.ceil(left.length*target/50):0;
 const noteTime=target<5?"الوقت المتاح قصير. ابدئي بالدروس ذات الأولوية وكملي النقط الناقصة مع الأسئلة.":"جربي "+target+" دقيقة للدرس مع سؤال، على نحو "+capacity+" جولات لحد ٥٠ دقيقة لكل جولة. خدي راحة بين الجولات ووقت كفاية للنوم.";
 return `<section class="sv-page"><a class="crumb" href="#/">الرئيسية ←</a><h1>خطة بندق للفاينل</h1><a class="rp-to" href="#/progress">تقدمي في المواد الست ←</a><p>الفرقة الرابعة · نظم معلومات الأعمال · من ٣ لـ٥ العصر بتوقيت القاهرة</p>
 ${tl.phase==="read"&&left.length?`<div class="card sv-brief"><h2>لحد ١٢ ظهر الأحد</h2><p>فاضل ${left.length} درس في مسار الشرح. ${noteTime}</p><div class="row">${href("s/"+left[0].sid+"/u/"+left[0].id,"ابدئي بـ"+left[0].title,true)}${href("sheets/"+tl.next.sid,"ادخلي الحل دلوقتي")}</div></div>`:tl.next?advice(tl.next.sid,tl):""}
 ${info()}<h2 class="section">الامتحانات الستة</h2><div class="sv-schedule">${tl.rows.map(r=>{
 const sid=r.sid,s=bySubject[sid],l=level(sid),leftHere=left.filter(u=>u.sid===sid);
 return `<article class="card sv-date ${tl.next===r?"sv-priority":""}"><div class="spread"><b>${fmt(r.d)} ${r.d.slice(0,4)}</b><small class="chip">${caption(r,tl)}</small></div><h3>${s.title}</h3>
 ${r.local?`<p class="bad">موعدك المعدل. يوم المعهد في الجدول ${fmt(dates[sid])}. <a href="#/settings">المواعيد</a></p>`:""}
 <div class="meta">${l.done} من ${s.units.length} دروس · ${l.weak.length} للمراجعة · ${dbNow().runs.filter(v=>v.sid===sid&&v.mode==="exam"&&!v.pending&&v.total>v.skip).length} نماذج متصححة</div>${bar(l.done,s.units.length)}
 <p>${l.evidence}</p><div class="row">${href("sheets/"+sid,sid==="eb"?"التدريبات":"الملزمة والتدريب",tl.next===r)}${href("finals/"+sid,"النماذج")}</div>
 ${leftHere.length?`<details><summary>${tl.phase==="read"?"الدروس الباقية":"دروس للرجوع عند الحاجة"} (${leftHere.length})</summary>${leftHere.map(u=>`<a class="sv-lesson" href="${path(sid,"u/"+u.id)}">${E(u.title)} ←</a>`).join("")}</details>`:""}</article>`
 }).join("")}</div>${rules()}<p class="meta">المصدر جدول سير الامتحان المرسل لدور يناير ٢٠٢٧. <a href="#/settings">راجعي أو عدلي موعد عند تغيير الجدول</a>.</p></section>`;
}
function advice(sid,tl=timeline()){
 const l=level(sid),t=chooseTask(sid,l,tl),here=tl.next?.sid===sid;
 if(here&&["inside","ready"].includes(tl.phase))return `<section class="card sv-brief"><h2>${next(state,dbNow()).title}</h2><p>${next(state,dbNow()).desc}</p></section>`;
 const length=t==="more"?"١٠٥ د":t==="last"?(sid==="stats"?"٩ د":"٦ د"):t==="fix"?"وقت حسب نوع الأسئلة":sid==="stats"?"٣٠ د":"١٨ د";
 return `<section class="card sv-brief"><div class="spread"><b>خطوتك في ${short[sid]}</b><small>${l.done} من ${bySubject[sid].units.length} دروس</small></div>
 <p>${l.evidence} ${t==="last"?"نكتفي بخمس أسئلة خفيفة عشان تلحقي تجهزي.":l.todo}</p>
 <div class="row">${sprint(sid,t,labelTask[t]+" · "+length,true)}${l.weak.length?href("practice/"+sid+"/mistakes","الغلطات ("+l.weak.length+")"):""}${href("s/"+sid+"/summary","ملخص المادة")}</div></section>`;
}
function hint(q){
 if(q.kind!=="revision")return "";
 if(q.type==="tf")return "حددي الكلمة اللي ممكن تقلب المعنى. لو اخترتي غلط، جربي تصلحي العبارة في دماغك.";
 if(q.type==="mcq")return q.sid==="stats"?"اكتبي العملية الأول وبعدها قارني الناتج بالبدائل.":"اقري المطلوب للنهاية وحددي الكلمة اللي تفرق بين أقرب اختيارين.";
 if(q.sid==="stats")return ["","حددي المتوسط. فرقي بين عدد محدد وحد أقصى. اكتبي كل فرع لوحده.","اكتبي النتائج الممكنة بالترتيب قبل العد.","اعملي جدول للرميتين. كل خلية تمثل زوجا واحدا.","اكتبي أعمدة حاصل الضرب والمربعات. فسري الإشارة والقوة في سطر.","ارسمي خطا عند المتوسط وظللي الجزء المطلوب لكل فرع.","رتبي بنفس الاتجاه، وخلي كل طالب في عموده.","راجعي مجموع الاحتمالات قبل حساب المتوسط.","تابعي عدد القطع الباقية بعد السحبة الأولى. انتبهي لترتيب السحب.","اكتبي إجمالي الكرات وحددي الألوان المقبولة في كل مرة."][q.num];
 if(/قارن|فرق|ميزي/.test(q.q))return "اعملي عمود لكل طرف. قارني على نفس النقطة، وضيفي مثال يبين الفرق.";
 if(/لماذا|أسباب|أهمية/.test(q.q))return "اكتبي السبب وبعدين النتيجة المرتبطة بيه. التعريف لوحده مش هيكفي.";
 if(/عرفي|المقصود|معنى/.test(q.q))return "ابدئي بتعريف قصير فيه الوظيفة والهدف، وبعدها مثال لو اتطلب.";
 if(/اذكري|عددي/.test(q.q))return "اكتبي عناوين النقط بالترتيب وبعدها جملة لكل نقطة حسب المطلوب.";
 return "قسمي السؤال لأجزاء، وراجعي كل جزء بمثال أو خطوة واضحة.";
}
function grid(q){
 return !q.grid?"":`<div class="sv-grid"><table dir="ltr" aria-label="معطيات السؤال">${q.grid.map(row=>"<tr>"+row.map((x,i)=>i?"<td>"+E(x)+"</td>":"<th scope='row'>"+E(x)+"</th>").join("")+"</tr>").join("")}</table></div>`;
}
function extra(q){
 if(q.kind!=="revision")return "";
 return grid(q)+`<details class="sv-hint"><summary>هو السؤال عايز مني إيه؟</summary><p>${hint(q)}</p></details>`;
}
/* Optional changes to the original examples are kept out of scored answers. */
const sum=xs=>xs.reduce((a,b)=>a+b,0),fmtN=x=>!Number.isFinite(x)?"غير معرف":Math.abs(x)>0&&Math.abs(x)<.00005?x.toExponential(3):String(+x.toFixed(4));
const arNum=x=>String(x).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[٫]/g,".").replace(/−/g,"-").trim();
function validNum(test,why){if(!test)throw Error(why)}
function numeric(x){
 const s=arNum(x);
 validNum(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)&&Math.abs(+s)<=1e6,"اكتبي رقم في كل خانة، بحد أقصى مليون. ينفع تستخدمي ٠٫٢ أو 0.2.");
 return +s;
}
function normal(x){
 // Symmetric approximation of the normal CDF.
 if(!x)return .5;
 const t=1/(1+.2316419*Math.abs(x));
 const a=Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));
 return x<0?a:1-a;
}
function results(tag,fields){
 const integer=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi;
 const row=(name,value)=>`<div><b>${E(name)}</b><bdi dir="ltr">${E(value)}</bdi></div>`;
 const r=(label,calc,x)=>row(label,calc+" = "+fmtN(x));
 const explain=x=>`<p>${E(x)}</p>`;
 if(tag==="4"||tag==="6"){
  const grab=v=>arNum(v).split(/[ ,،;\n\t]+/).filter(Boolean).map(numeric);
  const [x,y]=fields.map(grab),n=x.length;
  validNum(n===y.length&&n>=2&&n<=30,"اكتبي نفس عدد القيم في الصفين، من ٢ إلى ٣٠. افصلي القيم بمسافات.");
  if(tag==="6"){
   validNum([x,y].every(arr=>arr.every(v=>integer(v,1,n))&&new Set(arr).size===n),"اكتبي الرتب من ١ لحد عدد الأشخاص، كل رتبة مرة واحدة في كل صف. هنا بنجرب حالة الرتب من غير تساوي.");
   const d=x.map((v,i)=>v-y[i]),ss=sum(d.map(v=>v*v));
   return row("فروق الرتب",d.join(" , "))+row("مجموع مربعات الفروق",ss)+r("سبيرمان","1 − (6 × "+ss+") / ["+n+" × ("+n+"² − 1)]",1-6*ss/(n*(n*n-1)))+explain("جربي تخلي الصف التاني مطابق للأول. كل فرق هيبقى صفر، فيطلع معامل الارتباط واحد.");
  }
  const u=sum(x)/n,v=sum(y)/n,a=x.map(e=>e-u),b=y.map(e=>e-v),xy=sum(a.map((e,i)=>e*b[i])),xx=sum(a.map(e=>e*e)),yy=sum(b.map(e=>e*e));
  validNum(Math.min(xx,yy)>0&&new Set(x).size>1&&new Set(y).size>1,"لو كل قيم أحد الصفين واحدة، الانحراف فيها صفر ومعامل بيرسون غير معرف. غيري قيمة وجربي.");
  const corr=Math.max(-1,Math.min(1,xy/Math.sqrt(xx*yy)));
  return row("متوسطا الصفين",fmtN(u)+" , "+fmtN(v))+row("مجموع حاصل ضرب الانحرافات",fmtN(xy))+r("بيرسون",fmtN(xy)+" / √("+fmtN(xx)+" × "+fmtN(yy)+")",corr)+explain(Math.abs(corr)<1e-10?"مفيش ارتباط خطي ظاهر.":(corr>0?"الاتجاه طردي.":"الاتجاه عكسي.")+" جربي تغيري قيمة واحدة وشوفي تأثيرها على الارتباط.");
 }
 const [a,b,c,d]=fields.map(numeric);
 if(tag==="1"){
  validNum(a>=0&&a<=100&&integer(b,0,100)&&integer(c,0,100),"اختاري متوسط من صفر لـ١٠٠ وعددين صحيحين من صفر لـ١٠٠.");
  const seq=[Math.exp(-a)];
  for(let i=1;i<=Math.max(b,c);i++)seq.push(seq[i-1]*a/i);
  return row("بلا أخطاء",fmtN(seq[0]))+row("بالضبط "+b,"P(X = "+b+") ≈ "+fmtN(seq[b]))+row("على الأكثر "+c,"P(X ≤ "+c+") ≈ "+fmtN(Math.min(1,sum(seq.slice(0,c+1)))))+row("التباين والانحراف","Var = "+fmtN(a)+"  ·  SD = "+fmtN(Math.sqrt(a)))+explain("لما المتوسط بيزيد، فرصة إن الصفحة تطلع من غير أخطاء بتقل. في «على الأكثر» بنجمع من الصفر لحد العدد المطلوب.");
 }
 if(tag==="2"){
  validNum(integer(a,1,20)&&integer(b,0,a),"اختاري من رمية واحدة لـ٢٠، وعدد مرات الكتابة من صفر لعدد الرميات.");
  let ways=1,atleast=0;
  for(let i=0;i<=a;i++){if(i<b)ways=ways*(a-i)/(i+1);else break;}
  let t=ways;
  for(let i=b;i<=a;i++){atleast+=t;t=t*(a-i)/(i+1);}
  return row("عدد الحالات المتساوية","2^"+a+" = "+2**a)+r("كتابة بالضبط "+b,Math.round(ways)+" / "+2**a,ways/2**a)+r("على الأقل "+b,Math.round(atleast)+" / "+2**a,atleast/2**a)+explain("«على الأقل» بتضم العدد نفسه وكل عدد أكبر منه. هنا بنفترض عملة عادلة ورميات مستقلة.");
 }
 if(tag==="3"){
  validNum(integer(a,2,12),"اكتبي مجموع صحيح من ٢ إلى ١٢.");
  const list=Array.from({length:13-a},(_,i)=>6-Math.abs(i+a-7));
  return row("أعداد الخانات من "+a+" إلى ١٢",list.join(" + "))+r("يساوي "+a,list[0]+" / 36",list[0]/36)+r("لا يقل عن "+a,sum(list)+" / 36",sum(list)/36)+r("أكبر من "+a,(sum(list)-list[0])+" / 36",(sum(list)-list[0])/36)+explain("جربي ١٢. لو السؤال أكبر من ١٢ يبقى مستحيل، أما ١٢ فأكتر ففيه حالة واحدة.");
 }
 if(tag==="5"){
  validNum(b>0&&c<=d,"الانحراف لازم يكون موجب، والحد الأول أصغر من التاني أو يساويه.");
  const z=(c-a)/b,w=(d-a)/b;
  validNum(Number.isFinite(z)&&Number.isFinite(w),"اختاري انحرافا أكبر عشان نقدر نحسب الدرجة المعيارية.");
  return row("الدرجتان المعياريتان",fmtN(z)+" , "+fmtN(w))+row("أكبر من "+c,"P(X > "+c+") ≈ "+fmtN(normal(-z)))+row("أقل من "+d,"P(X < "+d+") ≈ "+fmtN(normal(w)))+row("بين الحدين",fmtN(Math.max(0,normal(w)-normal(z))))+row("بين المتوسط والحد الثاني",fmtN(Math.abs(normal(w)-.5)))+explain("وحدي كل درجة بطرح المتوسط والقسمة على الانحراف. غيري الحد الأول للمتوسط وشوفي ليه المساحة بعده نص.");
 }
 if(tag==="7"){
  const k=1-a-b-c;
  validNum(Math.min(a,b,c)>=0&&k>=-1e-12&&Math.max(a,b,c)<=1,"كل احتمال من صفر لواحد، ومجموع الاحتمالات المعروفة مايزدش عن واحد.");
  const K=Math.max(0,k),avg=K+2*b+3*c,sq=K+4*b+9*c,v=Math.max(0,sq-avg*avg);
  return r("الناقص k","1 − ("+a+" + "+b+" + "+c+")",K)+row("التوقع",fmtN(avg))+row("متوسط المربعات",fmtN(sq))+r("التباين",fmtN(sq)+" − "+fmtN(avg)+"²",v)+row("الانحراف",fmtN(Math.sqrt(v)))+explain("القيم ثابتة من صفر لثلاثة. احتمال القيمة ١ هو اللي بيتغير تلقائيا عشان يكمّل المجموع لواحد.");
 }
 if(tag==="8"){
  const n=a+b,den=n*(n-1);
  validNum([a,b].every(x=>integer(x,0,1e6))&&n>=2,"لازم عدد صحيح من كل نوع وإجمالي قطعتين على الأقل.");
  return row("المقام للسحبتين",n+" × "+(n-1)+" = "+den)+r("سليمتين",a*Math.max(0,a-1)+" / "+den,a*(a-1)/den)+r("سليمة ثم معيبة",a*b+" / "+den,a*b/den)+r("معيبتين",b*Math.max(0,b-1)+" / "+den,b*(b-1)/den)+r("سليمة واحدة بالضبط","2 × "+a*b+" / "+den,2*a*b/den)+explain("جربي قطعة سليمة وقطعة معيبة. فرصة سليمة ثم معيبة نص، لكن فرصة سليمة واحدة بالضبط تساوي واحد.");
 }
 if(tag==="9"){
  const n=a+b+c;
  validNum([a,b,c].every(x=>integer(x,0,1e6))&&n>=1,"كل عدد صحيح من صفر فما فوق، ولازم يكون في الكيس كرة واحدة على الأقل.");
  return row("الإجمالي",n)+r("بيضاء أو حمراء",(a+b)+" / "+n,(a+b)/n)+r("خضراء أو بيضاء",(a+c)+" / "+n,(a+c)/n)+r("غير حمراء","1 − "+b+" / "+n,1-b/n)+explain("طالما بنسحب من الألوان دي بس، الأصفر مستحيل وأي لون من التلاتة حدث مؤكد.");
 }
 if(tag==="money"){
  validNum(a>=0&&b>=0,"اكتبي الاعتماد والنفقة بأرقام موجبة أو صفر.");
  return row(a>b?"فائض":a<b?"عجز في الاعتماد":"تطابق",fmtN(Math.abs(a-b)))+explain(a>b?"طبقا لقاعدة الملزمة الباقي بيلغى. الجهة ما تقدرش تحول الفائض تلقائيا لغرض تاني.":a===b?"الاعتماد يغطي المصروف بالضبط.":"المبلغ مش كفاية لتغطية النفقة. نصحح التقدير خلال السنة باعتماد إضافي.");
 }
 throw Error("المثال غير متاح.");
}
const labs={
 1:[["متوسط الصفحة",.2],["بالضبط",2],["على الأكثر",3]],
 2:[["عدد الرميات",2],["عدد مرات الكتابة",1]],
 3:[["مجموع الرميتين",9]],
 4:[["قيم X","1 2 3 4 5"],["قيم Y","2 4 6 8 10"]],
 5:[["المتوسط",80],["الانحراف",10],["الحد الأول",60],["الحد الثاني",90]],
 6:[["رتب الرياضيات","5 1 3 6 4 2"],["رتب الإحصاء","4 2 3 5 6 1"]],
 7:[["احتمال ٠",.2],["احتمال ٢",.3],["احتمال ٣",.1]],
 8:[["عدد السليمة",400],["عدد المعيبة",500]],
 9:[["البيضاء",3],["الحمراء",4],["الخضراء",5]],
 money:[["الاعتماد بالجنيه",100000],["النفقة بالجنيه",80000]]
};
function simulator(q){
 const tag=q.sid==="stats"&&q.source==="handout"?String(q.num):q.id==="class26-pf-w3"||q.id==="class26-pf-t22"||q.id==="class26-pf-t23"?"money":"";
 if(!tag||!labs[tag])return "";
 const params=labs[tag];
 return `<details class="sv-lab" data-sv-lab="${tag}"><summary>غيّري الأرقام وشوفي إيه اللي هيتغير</summary><p>جربي قيمة تانية. ${tag==="4"||tag==="6"?"افصلي بين الأرقام بمسافة. ":""}تجربتك هنا مش هتغير درجتك.</p>
 <div class="sv-fields">${params.map(([l,v])=>`<label>${l}<input dir="ltr" type="text" ${typeof v==="number"?'inputmode="decimal"':""} value="${v}" autocomplete="off" maxlength="160"></label>`).join("")}</div>
 <div class="sv-liveout" aria-live="polite">${results(tag,params.map(p=>p[1]))}</div><button type="button" data-sv-reset>رجعي أرقام المثال</button></details>`;
}
function calcLive(lab,reset){
 const tag=lab.dataset.svLab,fields=[...lab.querySelectorAll("input")],box=lab.querySelector(".sv-liveout");
 if(reset)fields.forEach((f,i)=>f.value=labs[tag][i][1]);
 try{box.innerHTML=results(tag,fields.map(x=>x.value))}catch(e){box.innerHTML='<p class="bad">'+E(e.message)+'</p>'}
}
document.addEventListener("input",ev=>{const lab=ev.target.closest("[data-sv-lab]");if(lab)calcLive(lab,false)});
document.addEventListener("click",ev=>{const b=ev.target.closest("[data-sv-reset]");if(b)calcLive(b.closest("[data-sv-lab]"),true)});


function diagrams(q){
 if(q.source!=="handout")return "";
 if(q.sid==="stats"&&q.num===3){
  return `<div class="sv-dice"><b>عدي الخانات الملونة بنفسك</b><div class="row">${["٥ في الأولى","المجموع ٩ فأكتر","زوجي في الثانية","مجموع أولي","زوجي ثم فردي"].map((x,i)=>`<button data-sv-dice="${i}" aria-pressed="${i===1}">${x}</button>`).join("")}</div><div class="sv-result-grid">${dice(1)}</div></div>`;
 }
 if(q.sid==="stats"&&q.num===2)return `<div class="sv-coins"><b>كلمة «بالضبط» بتغيّر النتيجة</b><div dir="ltr">${["HH","HT","TH","TT"].map((x,i)=>`<span>${x}<small>${["صورتان","كتابة واحدة","كتابة واحدة","كتابتان"][i]}</small></span>`).join("")}</div></div>`;
 if(q.sid==="stats"&&q.num===4)return grid({grid:[...q.grid,["xy",2,8,18,32,50],["x²",1,4,9,16,25],["y²",4,16,36,64,100]]});
 if(q.sid==="stats"&&q.num===6)return grid({grid:[["طالب",1,2,3,4,5,6],["رياضيات",5,1,3,6,4,2],["إحصاء",4,2,3,5,6,1],["d",1,-1,0,1,-2,1],["d²",1,1,0,1,4,1]]});
 if(q.sid==="eis"&&q.num===11)return `<figure class="sv-pyr">${["إدارة عليا","إدارة وسطى","إدارة تنفيذية","التنفيذيون"].map((v,i)=>`<b style="width:${46+i*17}%">${v}</b>`).join("")}</figure>`;
 if(q.sid==="eis"&&q.num>=27&&q.num<=30){
 return `<div class="sv-draw"><svg viewBox="0 0 330 127" role="img" aria-label="رسم مراحل النظام"><defs><marker id="sva${q.num}" refX="6" refY="4" markerWidth="7" markerHeight="8" orient="auto"><path d="M0 0 L7 4 L0 8" fill="currentColor"/></marker></defs>
 ${["مدخلات","معالجة","مخرجات"].map((w,i)=>`<rect x="${238-i*113}" y="12" width="85" height="36" rx="8" fill="none" stroke="currentColor"/><text x="${280-i*113}" y="35" text-anchor="middle" fill="currentColor" font-size="14">${w}</text>`).join("")}
 <path d="M238 30 H213 M125 30 H100" stroke="currentColor" marker-mid="url(#sva${q.num})" marker-end="url(#sva${q.num})"/>
 ${q.num===27?"":`<path d="M54 49 V97 H281 V52" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#sva${q.num})"/><text x="167" y="86" text-anchor="middle" fill="currentColor" font-size="13">${q.num===28?"تغذية مرتدة":"تغذية مرتدة ورقابة وتعديل"}</text>`}</svg></div>`;
 }
 return "";
}
function dice(k){
 let n=0;
 const row=[1,2,3,4,5,6],hit=(a,b)=>[a===5,a+b>=9,b%2===0,[2,3,5,7,11].includes(a+b),a%2===0&&b%2===1][k];
 const grid=row.map(a=>`<tr><th>${a}</th>${row.map(b=>{const yes=hit(a,b);n+=Number(yes);return `<td class="${yes?"sv-yes":""}">${a+b}</td>`}).join("")}</tr>`).join("");
 return `<div class="sv-grid"><table dir="ltr"><tr><th>+</th>${row.map(i=>"<th>"+i+"</th>").join("")}</tr>${grid}</table></div><p aria-live="polite">الصف للأولى والعمود للثانية، والعدد جوه كل خانة هو المجموع. الشرط اتحقق في <b>${n} من ٣٦</b> حالة.</p>`;
}
const desc={w:"مقالي",m:"اختيار من متعدد",t:"صح وغلط"};
function sheets(id){
 const tl=timeline(),sid=keys.includes(id)?id:tl.next?.sid||"pf",s=bySubject[sid],db=dbNow(),list=roots.filter(q=>q.sid===sid),r=tl.rows.find(x=>x.sid===sid);
 const card=`<section class="sv-page"><div class="spread"><a href="#/plan">الجدول ←</a><a href="#/practice/${sid}/history">نتايجي</a></div>
 <nav class="sv-tabs" aria-label="المواد">${tl.rows.map(t=>`<a href="#/sheets/${t.sid}" ${t.sid===sid?'aria-current="page"':""}>${short[t.sid]}</a>`).join("")}</nav>
 <h1>${s.title}</h1><div class="meta">${fmt(r.d)} · ٣ لـ٥ العصر · ${sid==="eb"?"تدريب إضافي":list.length+" سؤال من الورق"}</div>
 <p>${note[sid]}</p>${advice(sid,tl)}
 <div class="sv-train"><article class="card"><h3>تدريبات فولاذية</h3><p>اختيار أو صح وغلط مع كتابة. التصحيح بعد كل سؤال، وممكن تكملي على ورقة.</p><div class="row">${sprint(sid,"power","جولة ١٠ أسئلة · "+(sid==="stats"?"٣٠":"١٨")+" د") }${sprint(sid,"write","٣ كتابة · "+(sid==="stats"?"٢٤":"١٢")+" د")}</div></article>
 <article class="card"><h3>نماذج فولاذية</h3><p>١٠٥ دقايق. هنختار من ٢٠٠ نموذج للمادة ونقلل تكرار آخر محاولة. الوقت بيكمل لو خرجتي، والتسليم تلقائي.</p><div class="row">${sprint(sid,"more","ابدئي نموذج") }${href("finals/"+sid,"أ و ب")}</div></article></div>`;
 if(!list.length)return card+`<div class="card section"><h2>تمرين عملي على الأعمال</h2><p>توقعي الناتج الأول. بعدين غيري الأعداد وشوفي كل سطر بيعمل إيه.</p><div class="row">${href("lab","معمل JavaScript",true)} ${href("cart-lab","تطبيق السلة")} ${href("practice/eb","بنك المادة")}</div></div></section>`;
 return card+`<section class="sv-whole"><h3>محاكاة الورق كله</h3><p>كل الأسئلة المرقمة للمادة في محاولة واحدة. ${list.length} سؤال في ١٠٥ دقايق. جهزي ورقة وقلم، والتصحيح هيظهر عند التسليم. لو خرجتي، الوقت بيكمل.</p><button data-sv-paper="${sid}">ابدئي محاكاة الملزمة ←</button></section><h2 class="section">أسئلة الملزمة بالترتيب</h2><p class="meta">اختاري سؤال لوحده أو مجموعة. الحل هنا على مهلك، وهتلاقي التمرين المشابه جنب كل سؤال. فيه صياغات مختصرة للتوضيح وأمثلة إضافية في الشرح.</p>
 ${[...new Set(list.map(q=>q.part))].map(part=>{
 const group=list.filter(q=>q.part===part),blocks=[];
 for(let i=0;i<group.length;i+=sid==="stats"?3:5){
 const chunk=group.slice(i,i+(sid==="stats"?3:5)),seen=chunk.filter(q=>["right","wrong"].includes(db.history[q.id]?.last)).length;
 blocks.push(`<details class="sv-group" ${i===0?"open":""}><summary>من ${chunk[0].num} إلى ${chunk.at(-1).num} <small>اتصحح ${seen} من ${chunk.length} لوحدك</small></summary>
 <div class="sv-inner"><button data-sv-ids="${chunk.map(q=>q.id).join(",")}">حلي المجموعة بالترتيب ←</button>
 ${chunk.map(q=>`<article class="sv-item"><div class="spread"><b>${source(q)}</b><small>${statusFor(q,db)}</small></div><p>${E(q.q)}</p>${grid(q)}<div class="row"><button class="primary" data-sv-ids="${q.id}">حلي السؤال</button><button data-sv-like="${q.id}">تدريب مشابه</button></div></article>`).join("")}</div></details>`);
 }
 return `<h3>${sid==="stats"?"مسائل":desc[part]} · ${group.length}</h3>${blocks.join("")}`;
 }).join("")}</section>`;
}
function alertText(tl){
 const r=tl.next;if(!r)return "";
 const l=level(r.sid),name=short[r.sid],tag=tl.phase==="read"?"الأحد ٢٠ ديسمبر، ١٢ الظهر · هنبدأ مرحلة الحل":tl.phase==="inside"?"وقت لجنة "+name+" · الموبايل خارج اللجنة":tl.phase==="ready"?"الساعة ٣ لجنة "+name+" · جهزي الكارنيه والأقلام":tl.phase==="short"?"فاضل وقت لمراجعة خفيفة في "+name:tl.soon?"امتحان "+name+" خلال ٢٤ ساعة":"التركيز دلوقتي على "+name;
 const info=tl.phase==="read"?"قبلها كملي الدروس الناقصة بترتيب الامتحانات. بعدها التوجيه هيبقى للأسئلة، والدروس هتفضل متاحة للمراجعة.":tl.phase==="inside"?"بعد الساعة ٥ هنحدّث الخطة.":tl.phase==="ready"?"مبنى المعهد. سيبي الموبايل وكل ورق المادة خارج اللجنة.":tl.phase==="short"?"سيبي وقت للتجهيز والوصول للمعهد.":(l.ok?"مستواكي مناسب لنموذج فولاذي.":l.weak.length?"راجعي الغلط والمتروك الأول.":"ابدئي بالتدريبات الفولاذية.")+" "+l.evidence;
 return `<div class="sv-alert-body"><a class="sv-alert-link" href="#/${["inside","ready","read"].includes(tl.phase)?"plan":"sheets/"+r.sid}"><i></i>${tag} <span>←</span></a><details><summary>التفاصيل</summary><div><b>${bySubject[r.sid].title} · ${fmt(r.d)} · من ٣ لـ٥ العصر</b><p>${info}</p><div class="row">${href("plan","الخطة واللجنة")}${href("sheets/"+r.sid,"تدريبات "+name)}</div></div></details></div>`;
}
function routeGuide(){
 const n=P.guideNext(),tl=timeline(),row=tl.next;
 if(!row||n.kind==="pause"||n.kind==="resume"||n.kind==="review"){P.goGuide();return}
 const lesson=n.kind==="lesson",subject=bySubject[n.sid],l=level(n.sid);
 const d=document.createElement("dialog");d.className="sv-dialog";d.setAttribute("aria-labelledby","sv-road");
 const steps=lesson?["افهمي المثال الأساسي","جربي سؤال الدرس","علّمي على الدرس بعد ما تخلصي"]:
 n.task==="more"?["حددي طريقة التصحيح قبل أول إجابة","حلي في ١٠٥ دقايق، والوقت مستمر لو خرجتي","صححي الكتابة وراجعي الغلطات"]:
 ["حلي بنفسك على ورقة أو هنا","لو وقفتي افتحي «مش فاهمة»","راجعي السبب وجربي الصيغة التانية"];
 const timing=n.task==="last"?(n.sid==="stats"?9:6):n.task==="power"?(n.sid==="stats"?30:18):0;
 d.innerHTML=`<div class="sv-kicker"><i></i>${E(subject.title)}</div><h2 id="sv-road">${E(n.title)}</h2><p>${lesson?"خدنا ترتيب الامتحانات ودروسك اللي خلصت في الاعتبار.":l.evidence} ${E(n.desc)}</p>
 <ol>${steps.map((x,i)=>`<li style="--i:${i}"><b>${i+1}</b>${x}</li>`).join("")}</ol>
 ${!lesson&&n.task!=="more"?`<p class="sv-fine">${timing?timing+" دقيقة":"الوقت حسب عدد ونوع الأسئلة"}. الوقت مستمر لو خرجتي وهنسلم إجاباتك تلقائيا عند نهايته.</p>`:""}
 <div class="row"><button class="sv-cta" data-sv-go>${lesson?"افتحي الدرس":n.task==="more"?"ابدئي النموذج":"ابدئي التدريب"} ←</button><button data-sv-close>رجوع</button></div>`;
 document.body.append(d);d.addEventListener("close",()=>d.remove(),{once:true});
 if(d.showModal)d.showModal();else d.setAttribute("open","");
}
let marker="";
function signal(tl){return [tl.phase,tl.next?.sid,tl.soon,tl.next?.d,today()].join("-")}
function banner(tl){
 let el=document.querySelector("#sv-notice");
 if(!el){el=document.createElement("aside");el.id="sv-notice";el.setAttribute("aria-label","تنبيه الفاينل");el.setAttribute("aria-live","polite");document.querySelector("header.top").after(el)}
 el.innerHTML=alertText(tl);el.hidden=!tl.next;marker=signal(tl);
}
function mount(seg){
 const tl=timeline(),[a,b,c,d]=seg;
 document.querySelector(".sv-dialog")?.remove();
 banner(tl);
 const run=dbNow().active,live=run&&!run.finished&&run.end;
 document.body.classList.toggle("sv-live",!!live);
 const el=document.querySelector("#p-clock");
 if(live&&el)el.setAttribute("aria-label","وقت المحاولة");else el?.setAttribute("aria-label","استراحة اختيارية");
 const resume=P.guideNext();
 if(a&&!(a==="practice"&&c==="run")&&["resume","review"].includes(resume.kind)&&!main().querySelector(".p-resume")&&!live)
  main().insertAdjacentHTML("afterbegin",`<div class="sv-remind"><a href="${resume.href}">${E(resume.title)} ←</a></div>`);
 if(a==="s"&&bySubject[b]){
  if(c==="u"&&byId[d]){
   const qcount=roots.filter(q=>q.unit===d).length,action=main().querySelector("[data-act='done']")?.parentElement;
   if(action){
    action.insertAdjacentHTML("beforebegin",`<section class="card sv-brief section"><h3>${qcount?qcount+" سؤال من الملزمة قريب من الدرس":"ثبتي الفكرة بسؤال"}</h3><div class="row">${qcount?`<button data-sv-unit="${d}">حلي من الورق</button>`:""}${href("sheets/"+b,"تدريبات المادة") }${state.done[d]||tl.phase!=="read"?'<button class="primary" data-sv-route>خطوتي الجاية ←</button>':""}</div></section>`);
   }
  }else if(!c){
   main().insertAdjacentHTML("afterbegin",`<aside class="sv-remind"><a href="#/sheets/${b}">${b==="eb"?"بنك المادة والتطبيق العملي":"مراجعة الملزمة والتدريبات"} ←</a></aside>`);
  }
 }
 if(a==="practice"&&c==="run"&&run?.finished&&(bySubject[run.sid]||run.sid==="all")){
  const n=P.guideNext(),p=main().querySelector(".p-hero");
  const rec=dbNow().runs.find(x=>x.id===run.id);
  const tip=rec?.pending?"قارني إجابتك بنقط النموذج. اختاري صح أو ناقصة، وهنروح للسؤال اللي بعده. الدرجة مؤقتة لحد ما تخلصي التصحيح.":n.kind==="lesson"?"كملي الدروس المتبقية أو اختاري تدريب تاني من المادة.":n.desc;
  if(p)p.insertAdjacentHTML("afterend",`<div class="card section sv-brief"><b>${run.expired?"الوقت خلص وسلّمنا الإجابات المحفوظة":run.end?"وقت الحل "+Math.max(1,Math.ceil((run.ended-run.start)/60000))+" من "+Math.round((run.end-run.start)/60000)+" دقيقة":"الخطوة الجاية"}</b><p>${E(tip)}</p><div class="row">${rec?.pending?'<button data-sv-grade class="primary">أول إجابة محتاجة تصحيح</button>':'<button data-sv-route class="primary">خطوتي الجاية ←</button>'}${run.sid==="all"?href("practice/all","التدريبات"):href("sheets/"+run.sid,"تدريب المادة")}</div></div>`);
 }
}
function refresh(){
 if(!window.BondqSeason||!marker)return;
 const tl=timeline();
 if(marker===signal(tl))return;
 const hash=location.hash.slice(2).split("/")[0];
 if(["","plan","sheets","finals","progress"].includes(hash)){
   document.querySelector(".sv-dialog")?.remove();render();
 }else banner(tl);
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
setInterval(refresh,10000);
document.addEventListener("click",ev=>{
 const b=ev.target.closest("button");if(!b)return;
 const data=b.dataset;
 if(b.hasAttribute("data-sv-route")){routeGuide();return}
 if(b.hasAttribute("data-sv-close")||b.hasAttribute("data-sv-go")){
  b.closest("dialog").remove();
  if(b.hasAttribute("data-sv-go"))P.goGuide();
  return;
 }
 if(b.hasAttribute("data-sv-grade")){
  const el=main().querySelector("[data-p='result-grade']")?.closest("details");if(el){el.open=true;el.scrollIntoView({block:"start"})}return;
 }
 if(data.svDice!==undefined){
  const box=b.closest(".sv-dice");
  box.querySelectorAll("[data-sv-dice]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
  box.querySelector(".sv-result-grid").innerHTML=dice(+data.svDice);return;
 }
 if(data.svPaper){
  const sid=data.svPaper,qs=roots.filter(q=>q.sid===sid);
  if(qs.length)P.start(sid,"exam",qs,"محاكاة الملزمة · "+short[sid],0,"",duration,true);
  return;
 }
 if(data.svIds||data.svLike||data.svUnit){
  let items=[];
  if(data.svIds)items=data.svIds.split(",").map(x=>byId15.get(x)).filter(Boolean);
  if(data.svLike){
   const qs=all.filter(q=>q.parentId===data.svLike);
   const h=dbNow().history;items=qs.sort((a,b)=>(h[a.id]?.at||0)-(h[b.id]?.at||0)).slice(0,1);
  }
  if(data.svUnit)items=roots.filter(q=>q.unit===data.svUnit).sort((a,b)=>Number(!!dbNow().history[a.id]?.tries)-Number(!!dbNow().history[b.id]?.tries)).slice(0,5);
  if(items.length)P.start(items[0].sid,"study",items,items[0].source==="twin"?"تدريب مشابه":"أسئلة الملزمة · "+short[items[0].sid]);
 }
});
window.BondqSeason={dates,cutoff,duration,level,timeline,home,plan,sheets,source,note,next,drill,mix,peer,mount,extra,diagrams,grid,advice,queue,simulator,results,labs};
})();
