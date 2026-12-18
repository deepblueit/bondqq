/* Study by completed lessons, never by elapsed time. Existing local records are read in place. */
(() => {
"use strict";
const dates=Array.from({length:8},(_,i)=>"2026-12-"+(13+i)),goal=dates[5],last=dates[6],mock=dates[7],first="2026-12-21";
// Fill only from a confirmed timetable. Personal date corrections stay local.
const published={exam:{},reviews:{}};
const order=[
 "stats-1 stats-2 eis-1 eis-2 eis-3 risk-1 risk-2 risk-3",
 "stats-3 iti-1 iti-2 eb-1 eb-2 eis-4 eis-5 eis-6",
 "stats-4 pf-1 pf-2 eb-3 eb-4 risk-4 risk-5 risk-6",
 "stats-5 stats-6 iti-3 iti-4 iti-5 risk-7 risk-8 pf-3",
 "stats-7 pf-4 pf-5 eb-5 eb-6 eb-7 risk-9 risk-10",
 "stats-8 iti-6 iti-7 iti-8 risk-11 risk-12"
].join(" ").split(" ");
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a);
const steps={"stats-1":[0,1,2],"eb-6":range(0,9),"eb-7":range(10,12)};
for(let n=2;n<=8;n++)steps["stats-"+n]=[n+1];
const span=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000);
const valid=x=>typeof x==="string"&&/^\d{4}-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const fmt=d=>new Intl.DateTimeFormat("ar-EG-u-nu-latn",{weekday:"long",month:"long",day:"numeric",timeZone:"UTC"}).format(new Date(d));
const qty=n=>n===1?"درس واحد":n===2?"درسين":n+(n<=10?" دروس":" درس");
function clean(v,subs){
 const w={reviews:{},slots:{},sat:{}};
 for(const {id} of subs){
   if(valid(v?.reviews?.[id]))w.reviews[id]=v.reviews[id];
   if(valid(v?.sat?.[id]))w.sat[id]=v.sat[id];
 }
 // Retain previous preferences for backup compatibility. They never limit a day.
 for(const d of dates){const x=v?.slots?.[d];if(Number.isInteger(x)&&x>=0&&x<=600)w.slots[d]=x;}
 return w;
}
const examOf=(st,id)=>valid(st.exam?.[id])&&st.exam[id]>=first?st.exam[id]:published.exam[id]||"";
const reviewOf=(st,id)=>st.week?.reviews?.[id]||published.reviews[id]||"";
function priority(st,now,id){
 const r=reviewOf(st,id);return r&&r>=now?r:examOf(st,id)||"9999";
}
const isSat=(st,id)=>!!examOf(st,id)&&st.week?.sat?.[id]===examOf(st,id);
function build(subs,st,now,foundation={},dayOf=iso=>iso.slice(0,10)){
 const ordered=subs.flatMap(s=>s.units).sort((a,b)=>priority(st,now,a.sid).localeCompare(priority(st,now,b.sid))||order.indexOf(a.id)-order.indexOf(b.id));
 const completed=ordered.filter(u=>st.done[u.id]),finished=completed.filter(u=>dayOf(st.done[u.id])===now);
 const work=ordered.filter(u=>!st.done[u.id]).map(u=>{
   const track=u.sid==="stats"?"stats":"js",todo=(steps[u.id]||[]).filter(i=>!foundation[track]?.done?.includes(i));
   return {u,track,todo};
 });
 const bins=dates.slice(0,7).filter(d=>d>=now).map(d=>({d,items:[],ids:[]}));
 const early=Math.max(1,bins.filter(b=>b.d<=goal).length);
 const count=(work.length+finished.length)>early*9?Math.max(1,bins.length):early;
 const size=Math.max(8,Math.ceil((work.length+finished.length)/count));
 let i=0;
 for(const b of bins){
  const done=b.d===now?finished.map(u=>u.id):[];
  const target=b.d===last?work.length:Math.max(0,size-done.length);
  b.items=work.slice(i,i+target);i+=b.items.length;b.ids=done;
 }
 return {now,completed,finished,work,bins,current:bins.find(b=>b.d===now),unassigned:work.slice(i)};
}
function schedule(st=state){
 return build(subjects,st,today(),window.BondqFoundation?.snapshot(),iso=>dateKey(new Date(iso)));
}
const paperKey=(s,k)=>"dec:paper:"+s+":"+k;
const dbNow=()=>P.snapshot?.()||{guide:{done:{}},history:{},runs:[],prefs:{rest:10}};
let qmap;
function question(id){
 qmap??=new Map(BondqPractice.bankFor({subjects},window.BONDQ_EXTRA_BANK).map(q=>[q.id,q]));
 return qmap.get(id);
}
const weakness=(db,s)=>Object.entries(db.history).filter(([id,h])=>h.needs&&question(id)?.sid===s).length;
function papers(st,db,now){
 const date=s=>examOf(st,s.id)||"9999";
 const n=s=>db.runs.filter(r=>r.sid===s.id&&r.mode==="exam"&&r.total>r.skip).length;
 return subjects.filter(s=>date(s)>=now&&!isSat(st,s.id)).sort((a,b)=>date(a).localeCompare(date(b))||n(a)-n(b)||weakness(db,b.id)-weakness(db,a.id));
}
const attempts=(db,id,k)=>db.runs.filter(r=>r.mode==="exam"&&r.sid===id&&r.guideTask===paperKey(id,k));
function hasTried(db,id,k){
 const a=attempts(db,id,k);return a.length?a.some(r=>r.total>r.skip&&!r.pending):!!db.guide.done[paperKey(id,k)];
}
function dayPool(sc){
 const ids=new Set(sc.finished.map(u=>u.id));
 if(!ids.size)return [];
 question("");return [...qmap.values()].filter(q=>q.source==="final"&&q.type!=="written"&&ids.has(q.unit));
}
const dayKey=sc=>"dec:day:"+sc.now+":"+sc.finished.map(u=>u.id).sort().join(",");
function next(st,db){
 const sc=schedule(st),{now,current:b}=sc;
 if(now<=last){
  const firstItem=sc.work[0];
  if(firstItem){
   const {u,todo}=firstItem;
   return {kind:"lesson",title:u.title,desc:bySubject[u.sid].title+" · "+(b&&!b.items.length?"سبقْتي الخطة، تقدري تكمّلي دلوقتي.":todo.length?"التأسيس متاح جوّه الدرس لو محتاجاه.":"الدرس "+u.n+" من "+bySubject[u.sid].units.length),href:path(u.sid,"u/"+u.id)};
  }
  if(dayPool(sc).length&&!db.guide.done[dayKey(sc)])return {kind:"sprint",task:"day",sid:"all",date:now,title:"خلصتي الدروس الستة والأربعين",desc:"راجعي اللي خلّصتيه النهارده بأسئلة قصيرة، أو ابدئي المحاكاة."};
 }
 const choices=papers(st,db,now),near=choices.filter(s=>examOf(st,s.id));
 const dated=now>=first&&near.length;
 const candidates=dated?near.filter(s=>examOf(st,s.id)===examOf(st,near[0].id)):choices;
 if(!candidates.length)return {kind:"finals",title:"خلصت مواعيد الجدول المسجّلة",desc:"كل النماذج والنتايج متاحة للمراجعة.",href:"#/finals"};
 for(const k of ["A","B"])for(const s of candidates)if(!hasTried(db,s.id,k))
  return {kind:"sprint",task:k,sid:s.id,title:"نموذج "+(k==="A"?"أ":"ب")+" · "+s.title,desc:(examOf(st,s.id)?fmt(examOf(st,s.id))+" · ":"")+"18 سؤال. هتشوفي التصحيح والسبب بعد كل اختيار."};
 const s=candidates[0],latest=db.runs.find(r=>r.sid===s.id);
 if(weakness(db,s.id)&&latest?.mode==="exam")return {kind:"sprint",task:"weak",sid:s.id,title:"راجعي غلطاتك في "+s.title,desc:"هنبدأ بسؤال على نفس الفكرة لو ليه بديل، وبعدها جرّبي نموذج جديد."};
 return {kind:"sprint",task:"more",sid:s.id,title:"نموذج تاني · "+s.title,desc:"هنختار من نماذج المادة ونقلّل تكرار أسئلة آخر محاولة."};
}
// Keep the identities and keys of the 200 existing papers. Choose a different number
// first, then minimise recent overlap and prefer questions the student hasn't tried.
function more(all,db,sid,makeExam){
 const previous=db.runs.filter(x=>x.sid===sid&&x.mode==="exam"),used=new Map();
 for(const r of previous)if(r.number>0)used.set(r.number,(used.get(r.number)||0)+1);
 const lastIds=new Set((previous[0]?.detail||[]).map(x=>x[0]));
 if(!lastIds.size&&db.active?.finished&&db.active.sid===sid)db.active.ids.forEach(id=>lastIds.add(id));
 const options=range(1,200).filter(n=>n!==previous[0]?.number);
 const min=Math.min(...options.map(n=>used.get(n)||0));
 let best=null;
 for(const n of options.filter(n=>(used.get(n)||0)===min).slice(0,20)){
   const qs=makeExam(all,n,sid);
   const cost=qs.reduce((a,q)=>a+Number(lastIds.has(q.id))*4+Number(!!db.history[q.id]?.tries),0)/qs.length;
   if(!best||cost<best.cost)best={sid,qs,cost,mode:"exam",number:n,key:"",label:"نموذج "+n+" · "+bySubject[sid].title};
 }
 return best;
}
function choose(all,db,pick,task,sid,date,st=state){
 const sc=schedule(st);
 const isSubject=!!bySubject[sid];
 const pool=all.filter(q=>q.sid===sid||sid==="all"),basePool=pool.filter(q=>q.source==="final");
 const mark=Date.now()+"-"+db.runs.length;
 const fresh=(arr,n)=>{
  const out=pick(arr.filter(q=>!db.history[q.id]?.tries),n,mark);
  return out.concat(pick(arr.filter(q=>!out.includes(q)),Math.max(n-out.length,0),mark+1));
 };
 let qs=[],label="",key="",mode="study";
 if(task==="day"){
  if(date!==sc.now)return null;
  const arr=dayPool(sc);
  qs=fresh(arr,8);label="تثبيت · "+fmt(date);key=dayKey(sc);
 }else if(task==="more"&&isSubject){
   return more(all,db,sid,BondqPractice.makeExam);
 }else if(task==="weak"){
  const recent=new Set(db.active?.finished?db.active.ids:[]);
  const needs=pool.filter(q=>db.history[q.id]?.needs),focus=needs.filter(q=>recent.has(q.id));
  const bad=focus.length?focus:needs;
  const ids=new Set(bad.map(q=>q.id)),unit=new Set(bad.map(q=>q.sid+"/"+lessonFor(q))),family=new Set(bad.map(BondqPapers.skill).filter(Boolean));
  const variants=pool.filter(q=>!ids.has(q.id)&&["final","sheet","parallel"].includes(q.source)&&(unit.has(q.sid+"/"+lessonFor(q))||ids.has(q.parentId)||family.has(BondqPapers.skill(q))));
  const similar=variants.filter(q=>ids.has(q.parentId)||family.has(BondqPapers.skill(q)));
  const related=variants.filter(q=>!similar.includes(q));
  qs=fresh(similar,Math.min(10,Math.max(3,family.size*2)));
  if(!qs.length||bad.some(q=>!BondqPapers.skill(q)&&!similar.some(x=>x.parentId===q.id)))qs.push(...fresh(related,Math.min(10-qs.length,Math.max(4,bad.length*2))));
  if(!qs.length)qs=pick(bad,10,mark);
  label=variants.length?"تدريب على نفس الأفكار":"إعادة أسئلة الغلطات";
 }else if(!isSubject)return null;
 else if(task==="A"||task==="B"){
  qs=task==="A"?pool.filter(q=>q.source==="intensive"):
    [["mcq",12],["tf",4],["written",2]].flatMap(([t,n])=>pick(basePool.filter(q=>q.type===t&&(t!=="written"||q.kind==="case")),n,"decB-"+sid+"-"+t));
  if(qs.length!==18)return null;
  label="محاكاة "+(task==="A"?"أ":"ب")+" · "+bySubject[sid].title;mode="exam";key=paperKey(sid,task);
 }else if(task==="warm"){
   qs=fresh(basePool.filter(q=>q.type!=="written"),10);label="قبل المراجعة · "+bySubject[sid].title;
 }else if(["class","parallel","sheet"].includes(task)){
   qs=pool.filter(q=>q.source===task);
   label=({class:"أسئلة المراجعة",parallel:"تدريب مشابه للمراجعة",sheet:"على نمط الشيت"})[task]+" · "+bySubject[sid].title;
 }
 return qs.length?{qs,mode,sid,label,key}:null;
}
const btn=(task,label,sid="all",d="",main=false)=>`<button class="sp-btn ${main?"primary":""}" data-p="sprint" data-task="${task}" data-sid="${sid}" data-date="${d}">${label}</button>`;
const jump=(url,label,primary=false)=>`<a class="button ${primary?"primary":""}" href="#/${url}">${label}</a>`;
function weekStrip(sc){
 if(sc.now>=mock)return "";
 const now=sc.now;
 return `<nav class="sp-strip" aria-label="اختاري يوم المذاكرة">${dates.map((d,i)=>{
  const b=sc.bins.find(x=>x.d===d);
  const name=["أحد","اثنين","ثلاثاء","أربعاء","خميس","جمعة","سبت","حل"][i];
  const copy=d===mock?"محاكاة":b?.items.length?qty(b.items.length):"مراجعة";
  return d<now?`<span class="sp-past"><small>${name}</small><b>${13+i}</b></span>`:`<button type="button" data-sp-day="${d}" ${d===now?'aria-current="date"':""} aria-label="${fmt(d)}، ${copy}"><small>${name}</small><b>${13+i}</b></button>`;
 }).join("")}</nav>`;
}
if(typeof document!=="undefined")document.addEventListener("click",ev=>{
 const sat=ev.target.closest("[data-sat]")?.dataset.sat;
 if(sat&&Object.hasOwn(bySubject,sat)&&examOf(state,sat)===today()){
  state.week=clean(state.week,subjects);
  if(isSat(state,sat))delete state.week.sat[sat];else state.week.sat[sat]=today();
  save();render();return;
 }
 const b=ev.target.closest("[data-sp-day]");if(!b)return;
 const day=document.getElementById("sp-"+b.dataset.spDay);
 if(!day)return;
 if(day.tagName==="DETAILS")day.open=true;
 day.scrollIntoView({block:"start"});(day.querySelector("summary")||day).focus({preventScroll:true});
});
function home(){
 const sc=schedule(),todayGoal=sc.current?.items.length||0;
 const copy=sc.now>=mock?"ابدئي بالمادة الأقرب. بعد التصحيح، ارجعي للأسئلة اللي وقفت معاكي.":!sc.work.length?"خلّصتي كل الدروس. ابدئي بنموذج في المادة اللي محتاجة تثبيت.":todayGoal?"فاضل "+qty(todayGoal)+" في خطة النهارده. لو حابة تسبقي الخطة، كمّلي عادي.":"خلصتي خطة النهارده. تقدري تكمّلي الدرس اللي بعده أو تراجعي اللي خلصتيه.";
 return `<div class="hero sp-hero"><div class="eyebrow">${fmt(sc.now)} · ${sc.now<first?"الفاينل 21 ديسمبر":"فترة الامتحانات"}</div><h1>أهلًا يا بندق</h1><p>${copy}</p><div class="home-progress"><span>${sc.completed.length} من ${units.length} درس</span><span>${subjects.filter(s=>count(s)===s.units.length).length} من 6 مواد</span></div>${bar(sc.completed.length,units.length)}<div class="row sp-nav">${jump("plan",sc.now>=mock?"خطة المراجعة":"خطة الأسبوع",true)}${jump("finals","محاكاة الفاينل")}</div></div>${daily(sc,dbNow())}`;
}
function form(){
 return `<h2>مواعيد المواد</h2><form id="settings" class="sp-form">
 <p class="meta">سيبي المواعيد اللي لسه ما نزلتش فاضية. المراجعة الأقرب بتقدّم دروس المادة، والامتحان الأقرب بيقدّم نماذجها. مفيش حد يومي للمذاكرة.</p>
 ${subjects.map(s=>`<fieldset><legend>${E(s.title)}</legend>${["r","e"].map(k=>`<div class="sp-slot"><label for="${k}-${s.id}">${k==="r"?"المراجعة":"الامتحان"}</label><input type="date" id="${k}-${s.id}" ${k==="e"?'min="2026-12-21"':""} value="${E(k==="r"?reviewOf(state,s.id):examOf(state,s.id))}"></div>`).join("")}</fieldset>`).join("")}
 <div class="row"><button class="primary" type="submit">حفظ المواعيد</button>${jump("plan","الخطة")}</div></form>`;
}
function readForm(){
 const week=clean(state.week,subjects),exam={};week.reviews={};
 for(const s of subjects){
  const r=$("#r-"+s.id).value,e=$("#e-"+s.id).value;
  if(r)week.reviews[s.id]=r;if(e)exam[s.id]=e;
  if(week.sat[s.id]!==e)delete week.sat[s.id];
 }
 return {week,exam};
}
function subjectDates(s){
 const r=reviewOf(state,s.id),e=examOf(state,s.id);
 return [r&&r>=today()?"المراجعة "+fmt(r):"",e?"الامتحان "+fmt(e):""].filter(Boolean).join(" · ");
}
function warmup(now){
 const upcoming=subjects.filter(s=>reviewOf(state,s.id)>=now).sort((a,b)=>reviewOf(state,a.id).localeCompare(reviewOf(state,b.id)));
 return upcoming.length?`<section class="card section"><h2>مراجعاتك الجاية</h2>${upcoming.map(s=>`<div class="spread sp-line"><div><b>${E(s.title)}</b><div class="meta">${fmt(reviewOf(state,s.id))}</div></div>${btn("warm","10 أسئلة قبلها",s.id)}</div>`).join("")}</section>`:"";
}
function daily(sc,db){
 const n=Math.min(8,dayPool(sc).length);if(!n)return "";
 const done=db.guide.done[dayKey(sc)];
 return `<div class="sp-recap"><span>✓ خلّصتي ${qty(sc.finished.length)} النهارده</span> ${btn("day",done?"جولة تانية":"ثبّتي اللي خلصتيه · "+n+" أسئلة","all",sc.now)}</div>`;
}
function nextLesson(sc){
 if(!sc.work.length)return "";
 const u=sc.work[0].u;
 return `<a href="${path(u.sid,'u/'+u.id)}" class="sp-next"><div><small>${sc.current?.items.length?"ابدئي من هنا":"لو حابة تسبقي الخطة"} · ${E(bySubject[u.sid].title)}</small><b>${E(u.title)}</b></div><span>←</span></a>`;
}
function dayCard(b,sc,db){
 const now=b.d===sc.now,sids=[...new Set(b.items.map(x=>x.u.sid))];
 const f=[...new Set(b.items.filter(x=>x.todo.length).map(x=>x.track))];
 return `<details id="sp-${b.d}" class="card sp-date ${now?"sp-today":""}" ${now?"open":""}><summary><span class="spread"><b>${now?"النهارده · ":""}${fmt(b.d)}</b><span class="chip">${b.items.length?qty(b.items.length):b.d===last?"احتياطي":"مراجعة"}</span></span>
 <span class="sp-list">${sids.length?sids.map(s=>E(bySubject[s].title)).join(" · "):b.d===last?"تعويض اللي فات أو حل نماذج":"يوم مفتوح للتدريب"}</span></summary>
 ${f.length?`<div class="row">${f.map(t=>jump("foundation/"+t,t==="stats"?"تأسيس الإحصاء":"تأسيس البرمجة")).join("")}</div>`:""}
 ${b.items.map(x=>lessonLink(x.u)).join("")}
 ${!b.items.length?`<p>اختاري نموذج لمادة خلصتيها، وبعده جرّبي تاني الأسئلة اللي محتاجة مراجعة.</p>${jump("finals","اختاري مادة")}`:""}
 ${now?`<div class="row sp-nav"><button data-p="rest" data-min="${db.prefs.rest}">خدي راحة ${db.prefs.rest} د</button>${jump("review","كروت المراجعة")}</div>`:""}
 </details>`;
}
function paperStatus(db,s,k){
 const r=attempts(db,s,k)[0];
 if(!r)return db.guide.done[paperKey(s,k)]?"اتحلّ قبل كده":"";
 return r.right+"/"+r.total+(r.pending?" · صحّحي المقالي":r.skip?" · متساب "+r.skip:"");
}
function satButton(s){
 const d=examOf(state,s.id),now=today();if(!d||d!==now)return "";
 return `<button data-sat="${s.id}">${isSat(state,s.id)?"ارجعي المادة لخطة النهارده":"خلصت امتحان المعهد"}</button>`;
}
function focusBox(db,selected){
 const sc=today(),up=papers(state,db,sc).filter(s=>examOf(state,s.id)),s=up[0];
 if(!s||(selected&&s.id!==selected.id))return "";
 const d=examOf(state,s.id),k=!hasTried(db,s.id,"A")?"A":!hasTried(db,s.id,"B")?"B":"more";
 return `<section class="card section sp-near"><span class="eyebrow">${sc===d?"امتحان النهارده":"أقرب امتحان مسجّل"} · ${fmt(d)}</span><h2>${E(s.title)}</h2>
 <div class="row">${btn(k,k==="more"?"نموذج جديد":k==="A"?"ابدئي نموذج أ":"ابدئي نموذج ب",s.id,"",true)}
 ${weakness(db,s.id)?btn("weak","تدريب على غلطاتي",s.id):""}${jump("s/"+s.id+"/summary","ملخّص المادة") }${satButton(s)}</div></section>`;
}
function simulation(sc,db){
 const list=papers(state,db,sc.now);
 return `<section class="card section sp-mock" id="sp-2026-12-20" tabindex="-1"><span class="eyebrow">${sc.now>=first?"فترة الفاينل":"الأحد 20 ديسمبر"}</span><h2>حل وتصحيح الغلطات</h2>
 <p>${sc.now<first?"جرّبي نموذج أ لكل مادة، وصحّحيه قبل ما تبدأي اللي بعده.":"اختاري المادة الجاية وحلّي نموذج جديد."} راجعي سبب كل غلطة، وبعدين جرّبي سؤال شبيه من غير مساعدة.</p>
 ${list.map(s=>`<div class="sp-line"><div class="spread"><a href="#/finals/${s.id}"><b>${E(s.title)}</b></a><span class="meta">${paperStatus(db,s.id,"A")||"أ · 18 سؤال"}</span></div>${subjectDates(s)?`<small>${subjectDates(s)}</small>`:""}</div>`).join("")}
 ${!list.length?"<p>كل مواعيد المواد المسجّلة خلصت، ولسه تقدري تفتحي أي مادة من المحاكاة.</p>":""}
 <div class="row sp-nav">${jump("finals","افتحي المحاكاة",true)}${jump("practice/all/mistakes","دفتر الغلطات")}</div></section>`;
}
function plan(){
 const sc=schedule(),db=dbNow(),live=sc.now>=mock;
 const catchup=sc.bins.find(b=>b.d===last)?.items.length;
 const goalText=!sc.work.length?"خلصتي الدروس كلها. ابدئي المحاكاة وراجعي الغلطات قبل كل نموذج جديد.":sc.now<=goal&&catchup?"وزّعنا الباقي لحد السبت 19. تقدري تسبقي الخطة وتخلّي السبت للمراجعة. الأحد 20 للحل والتصحيح.":sc.now<=goal?"هدفنا نخلّص الجمعة 18. السبت 19 لتعويض أي تأخير، والأحد 20 للحل والتصحيح.":"النهارده نكمّل اللي فاضل ونبدأ الحل. بكرة للمحاكاة وتصحيح الغلطات.";
 return `<a href="#/" class="crumb">الرئيسية ←</a>
 <div class="hero sp-hero"><div class="eyebrow">بداية الفاينل · الاثنين 21 ديسمبر 2026</div><h1>${live?"الحل والمراجعة":"خطة الأسبوع"}</h1>
 <p>${live?"ابدئي بأقرب مادة، وبعد الحل ارجعي للفكرة اللي عطّلتك.":goalText}</p>
 <div class="home-progress"><span>خلصتي ${sc.completed.length} من ${units.length} درس</span><span>${sc.work.length?"متبقّي "+qty(sc.work.length):"الشرح خلص ✓"}</span></div>${bar(sc.completed.length,units.length)}</div>
 ${resume(db)}${live?focusBox(db):nextLesson(sc)}${daily(sc,db)}
 <div class="row sp-nav">${jump("settings","مواعيد المواد") }${jump("finals","محاكاة الفاينل")}</div>
 ${warmup(sc.now)}${weekStrip(sc)}
 ${!live?`<section class="section"><h2>الدروس المتبقية</h2><p class="meta">التقسيم اقتراح. تقدري تفتحي أي يوم وتكمّلي على طول. لما تضغطي «خلصت» في آخر الدرس، بنشيله من باقي الخطة.</p>${sc.bins.map(b=>dayCard(b,sc,db)).join("")}</section>`:""}
 ${simulation(sc,db)}
 ${sc.unassigned.length?`<details class="card section"><summary>ارجعي لدروس لسه ما خلصتش · ${sc.work.length}</summary>${sc.unassigned.map(x=>lessonLink(x.u)).join("")}</details>`:""}
 <p class="meta section">ده ترتيب مذاكرة لدروس الموقع. مواعيد المواد بتظهر بعد تسجيلها من الجدول. التواريخ بتوقيت القاهرة.</p>`;
}
function card(s,db){
 const sid=s.id,weak=weakness(db,sid),qs=window.BondqPapers,cl=qs.classItems.filter(q=>q.sid===sid);
 const line=(t,l)=>btn(t,l,sid);
 const act=db.active;
 return `<article class="card sp-sub" style="--subject:${s.color}"><div class="spread"><span class="eyebrow">${count(s)} من ${s.units.length} درس</span>${weak?`<a href="#/practice/${sid}/mistakes" class="chip">${weak} محتاجين مراجعة</a>`:""}</div>
 <h2><a href="#/finals/${sid}">${E(s.title)}</a></h2>${subjectDates(s)?`<p class="sp-good">${subjectDates(s)}</p>`:""}
 <div class="sp-papers">${["A","B"].map(k=>`<div>${btn(k,"نموذج "+(k==="A"?"أ":"ب"),sid,"",k==="A")}<small>${E(paperStatus(db,sid,k)||"18 سؤال")}</small></div>`).join("")}</div>
 ${act?.finished&&act.sid===sid?`<a href="#/practice/${sid}/run">راجعي آخر محاولة وتصحيح المقالي ←</a>`:""}
 ${sid==="iti"?`<div class="sp-sheet"><b>تدريب على نمط الشيت</b><p>3 أسئلة قصيرة و3 كتابة، منهم جدول ومقارنة بمثالين.</p>${line("sheet","حلّي الـ6 أسئلة")} <a href="#/s/iti/u/iti-1">راجعي الفكرة</a></div>`:""}
 ${cl.length?`<div class="row sp-nav">${cl.some(q=>q.source==="class")?line("class","أسئلة مراجعة المعهد"):""}${cl.some(q=>q.source==="parallel")?line("parallel","تدريب مشابه"):""}</div>`:""}
 <div class="row sp-nav">${btn("more","نموذج تاني من الـ200",sid)}${line("warm","10 أسئلة سريعة") }${weak?line("weak","شبيه لغلطاتي"):""}</div>
 ${isSat(state,sid)?satButton(s):""}
 <div class="sp-links"><a href="#/practice/${sid}/history">نتايجي</a><a href="#/s/${sid}">الدروس</a><a href="#/s/${sid}/summary">ملخّص المادة</a><a href="#/practice/${sid}">نماذج إضافية</a></div></article>`;
}
function resume(db){
 const r=db.active;
 return r&&(!r.finished||r.ids.some(id=>typeof r.answers[id]==="string"&&r.answers[id]&&!r.assisted[id]&&r.graded[id]===undefined))?
 `<div class="card p-resume sp-nav"><b>${E(r.label)}</b> ${jump("practice/"+(bySubject[r.sid]?r.sid:"all")+"/run",r.finished?"كمّلي تصحيح المقالي":"كمّلي من آخر سؤال",true)}</div>`:"";
}
function finals(sid){
 const db=dbNow(),s=subjects.find(x=>x.id===sid),current=papers(state,db,today()),list=s?[s]:[...current,...subjects.filter(x=>!current.includes(x))];
 const reviewed=window.BondqPapers.classItems.some(q=>q.source==="class"&&(!s||s.id===q.sid));
 return `<a class="crumb" href="${s?"#/finals":"#/plan"}">${s?"كل المواد":"خطة الأسبوع"} ←</a>
 <section class="hero sp-hero"><div class="eyebrow">تدريب الفاينل · ديسمبر 2026</div><h1>${s?E(s.title):"محاكاة الفاينل"}</h1>
 <p>في أ وب، كل نموذج فيه 12 اختيار من متعدد، و4 صح وغلط، وسؤالين كتابة. أول اختيار بيتحسب وهتشوفي الصح والسبب في ساعتها. في الكتابة قارني إجابتك بالنموذج وعلمي على النقط اللي كتبتيها. تقدري تأجلي التصحيح قبل أول اختيار.</p>
 <div class="row sp-nav">${jump("practice/all/history","نتايجي") }${jump("practice/all/mistakes","دفتر الغلطات")}</div></section>
 ${resume(db)}${focusBox(db,s)}
 <p class="meta section">نموذج أ بأسئلة إضافية، وب من بنك التدريب. النماذج المرقّمة بتتكوّن من نفس البنك، فممكن بعض الأسئلة تتكرر. ${reviewed?"أسئلة المعهد عليها اسم المراجعة.":"أسئلة مراجعة المعهد لسه ما وصلتش."} خدي وقتك، التسليم بإيدك.</p>
 <div class="sp-cards ${s?"sp-single":""}">${list.map(x=>card(x,db)).join("")}</div>
 <div class="row section">${jump("settings","مواعيد المراجعات والامتحانات") }${jump("practice/all","بنك الأسئلة")}</div>`;
}
function lessonFor(q){
 const map={eis:[3,4,5],pf:[2,3,5],iti:[5,4,2],risk:[1,9,11],stats:[3,4,6],eb:[1,4,6]};
 return q?.kind==="case"?q.sid+"-"+map[q.sid]?.[Number(q.id.split("-").at(-1))]:q?.unit;
}
function takeaway(r,byQ,statuses){
 const counts=new Map();
 r.ids.forEach((id,i)=>{if(!["wrong","help","skip"].includes(statuses[i]))return;const q=byQ.get(id),u=lessonFor(q);if(byId[u])counts.set(u,(counts.get(u)||0)+1);});
 const weak=[...counts].sort((a,b)=>b[1]-a[1]).slice(0,3);
 return `<div class="card section"><h2>${statuses.includes("pending")?"صحّحي المقالي الأول":weak.length?"ارجعي للأفكار دي":"بعد المحاولة"}</h2>
 ${weak.map(([id,n])=>`<div class="sp-line spread"><a href="${path(byId[id].sid,"u/"+id)}">${E(byId[id].title)}</a><small>${n} للمراجعة</small></div>`).join("")}
 <div class="row sp-nav">${statuses.some(x=>x==="wrong"||x==="help"||x==="skip")?btn("weak","أسئلة شبيهة لغلطاتي",bySubject[r.sid]?r.sid:"all"):""}${jump("finals","محاكاة الفاينل")}</div></div>`;
}
function addLesson(seg){
 if(seg[3]!=="iti-1"||seg[0]!=="s"||seg[2]!=="u")return;
 document.querySelector("#main .lesson-head")?.insertAdjacentHTML("afterend",`<details class="card section sp-extra"><summary>تدريب الشيت · من جهاز واحد لمكتبة أونلاين</summary>
 <p>في المكتبة 12 نسخة. بعنا 3، فاضل 9. لو بنطلب تاني لما الرصيد يوصل لـ10 أو أقل، نطلب دلوقتي.</p><div class="sp-stock" aria-label="9 نسخ باقية و3 مباعة">${Array.from({length:12},(_,i)=>`<i class="${i>=9?"sold":""}"></i>`).join("")}</div><small>9 باقية · 3 اتباعت · حد الطلب 10</small><p>قارئ الباركود بيلقط الكود، والبرنامج بيحسب الفاتورة. قاعدة البيانات بتحفظ المخزون، والشبكة بتنقل تحديثه بين الفروع.</p>
 <p class="meta">فترات تقريبية لانتشار الاستخدام في الشركات. ركزي في كل صف على الأداة وإيه اللي بقى ممكن بسببها.</p>
 ${[["الخمسينيات للسبعينيات","حاسوب مركزي","توحيد حساب رواتب العاملين"],["الثمانينيات وأول التسعينيات","حواسيب وشبكة محلية","تبادل التقارير أسرع بين الأقسام"],["التسعينيات ومطلع الألفية","موقع ويب","العميل يطلب من بيته"],["من مطلع الألفية","موبايل وسحابة","طلب نُسخ قبل نفاد المخزون"]].map(([when,t,e])=>`<div class="sp-line"><small class="meta">${when}</small><div class="sp-flow"><b>${t}</b><span>←</span><span>${e}</span></div></div>`).join("")}
 <p>لو زوّدنا سرعة قارئ الباركود، البيع لسه بنفس الطريقة. ده تحسين مستمر. لو الاشتراك الرقمي حلّ محل شراء كل كتاب لفئة من القرّاء، طريقة البيع نفسها اتغيّرت جذريًا.</p>
 ${btn("sheet","جرّبي أسئلة الشيت","iti","",true)}</details>`);
}
window.BondqSprint={lessonFor,examOf,papers,build,clean,readForm,form,plan,home,finals,next,choose,takeaway,addLesson,schedule};
})();
