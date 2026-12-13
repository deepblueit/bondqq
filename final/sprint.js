/* Dates are civil days in Cairo. Compute from the existing stores without writing on load. */
(() => {
"use strict";
const dates=Array.from({length:8},(_,i)=>"2026-12-"+(13+i)), last=dates[6], mock=dates[7], first="2026-12-21";
const order=("stats-1 stats-2 eis-1 stats-3 eis-2 eis-3 eis-4 eis-5 eis-6 eb-1 stats-4 pf-1 pf-2 pf-3 pf-4 eb-2 "+
 "stats-5 pf-5 eb-3 eb-4 eb-5 iti-1 iti-2 stats-6 eb-6 iti-3 iti-4 iti-5 iti-6 stats-7 eb-7 iti-7 iti-8 "+
 "risk-1 risk-2 risk-3 risk-4 stats-8 risk-5 risk-6 risk-7 risk-8 risk-9 risk-10 risk-11 risk-12").split(" ");
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a);
const steps={"stats-1":[0,1,2],"eb-6":range(0,9),"eb-7":range(10,12)};
for(let n=2;n<=8;n++)steps["stats-"+n]=[n+1];
const span=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000);
const valid=x=>typeof x==="string"&&/^\d{4}-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const fmt=d=>new Intl.DateTimeFormat("ar-EG-u-nu-latn",{weekday:"long",month:"long",day:"numeric",timeZone:"UTC"}).format(new Date(d));
const qty=n=>n===1?"درس واحد":n===2?"درسين":n+" دروس";
const duration=n=>n<60?n+" د":Math.floor(n/60)+" س"+(n%60?" و"+n%60+" د":"");
const sum=(a,fn)=>a.reduce((s,x)=>s+fn(x),0);
function clean(v,subs){
 const w={reviews:{},slots:{}};
 for(const s of subs){const x=v?.reviews?.[s.id];if(valid(x))w.reviews[s.id]=x;}
 for(const d of dates){const x=v?.slots?.[d];if(Number.isInteger(x)&&x>=0&&x<=600)w.slots[d]=x;}
 return w;
}
const base=(st,d)=>d===dates[0]?Math.min(150,st.minutes):st.minutes;
const room=(st,d)=>st.week?.slots?.[d]??base(st,d);
const examOf=(st,id)=>valid(st.exam?.[id])&&st.exam[id]>=first?st.exam[id]:"";
const reviewOf=(st,id)=>st.week?.reviews?.[id]||"";
function priority(st,now,id){
 const review=reviewOf(st,id),exam=examOf(st,id);
 return [review,exam].filter(x=>x&&x>=now).sort()[0]||"9999";
}
// Minimise overload, then imbalance, with contiguous slices so prerequisites stay in order.
function split(work,bins){
 if(!work.length||!bins.length)return;
 const cum=[0];for(const x of work)cum.push(cum.at(-1)+x.cost);
 const total=cum.at(-1),N=work.length;
 let cap=0,used=0;
 for(const b of bins){cap+=b.cap;used++;if(cap>=total*1.05)break;}
 let best=[0],back=[];
 for(const b of bins.slice(0,used)){
  const vals=[],cut=[],target=total*b.cap/cap;
  for(let j=0;j<=N;j++){
   vals[j]=Infinity;
   for(let i=0;i<=j;i++){
    const load=cum[j]-cum[i],cost=best[i]+(load-target)**2+150*Math.max(0,load-Math.max(b.cap,target))**2;
    if(cost<vals[j]){vals[j]=cost;cut[j]=i;}
   }
  }
  back.push(cut);best=vals;
 }
 let end=N;
 for(let i=used-1;i>=0;i--){let j=back[i][end];bins[i].items=work.slice(j,end);end=j;}
}
function build(subs,st,now,foundation={},dayOf=iso=>iso.slice(0,10)){
 const ordered=subs.flatMap(s=>s.units).sort((a,b)=>priority(st,now,a.sid).localeCompare(priority(st,now,b.sid))||order.indexOf(a.id)-order.indexOf(b.id));
 const completed=ordered.filter(u=>st.done[u.id]),finished=completed.filter(u=>dayOf(st.done[u.id])===now);
 const work=ordered.filter(u=>!st.done[u.id]).map(u=>{
   const track=u.sid==="stats"?"stats":"js",todo=(steps[u.id]||[]).filter(i=>!foundation[track]?.done?.includes(i));
   return {u,track,todo,cost:u.minutes+3*todo.length};
 });
 const bins=dates.slice(0,7).filter(d=>d>=now).map(d=>{
   const available=room(st,d),spent=d===now?sum(finished,u=>u.minutes):0;
   const reserve=available>=240?42:available>=60?25:available>=30?10:0;
   return {d,available,spent,reserve,cap:Math.max(0,available-spent-reserve),items:[]};
 });
 const live=bins.filter(b=>b.cap>0);
 split(work,live);
 for(const b of bins){
   b.load=sum(b.items,x=>x.cost);
   b.extra=Math.max(0,b.load-b.cap);
   b.ids=[...(b.d===now?finished.map(u=>u.id):[]),...b.items.map(x=>x.u.id)];
 }
 const need=sum(work,x=>x.cost),lessons=sum(work,x=>x.u.minutes);
 const excess=live.length?sum(live,b=>b.extra):need;
 return {now,completed,finished,work,need,lessons,excess,bins,current:bins.find(b=>b.d===now),unassigned:live.length?[]:work};
}
function schedule(st=state){
 return build(subjects,st,today(),window.BondqFoundation?.snapshot(),iso=>dateKey(new Date(iso)));
}
const dayKey=d=>"dec:day:"+d;
const paperKey=(s,k)=>"dec:paper:"+s+":"+k;
const dbNow=()=>P.snapshot?.()||{guide:{done:{}},history:{},runs:[]};
const weakness=(db,s)=>Object.entries(db.history).filter(([id,h])=>h.needs&&question(id)?.sid===s).length;
let qmap;
function question(id){qmap??=new Map([...(window.BONDQ_EXTRA_BANK||[]),...subjects.flatMap(s=>s.mock.map((v,i)=>({sid:s.id,id:"lesson-mock-"+s.id+"-"+i}))),...units.flatMap(u=>["lesson-written-","lesson-quiz-"].map(k=>({id:k+u.id,sid:u.sid,unit:u.id})))].map(q=>[q.id,q]));return qmap.get(id);}
function papers(st,db,now){
 const chosen=subjects.filter(s=>!examOf(st,s.id)||examOf(st,s.id)>=now);
 return (chosen.length?chosen:[...subjects]).sort((a,b)=>{
  const date=s=>examOf(st,s.id)||"9999";
  return date(a).localeCompare(date(b))||weakness(db,b.id)-weakness(db,a.id);
 });
}
function next(st,db){
 const sc=schedule(st),{now,current:b}=sc,done=db.guide.done;
 if(now<=last){
  if(b?.items.length){
   const {u,todo,track}=b.items[0];
   const hint=todo.length?" · لو محتاجة تأسيس، افتحيه من أول الدرس.":"";
   return {kind:"lesson",title:u.title,desc:bySubject[u.sid].title+" · "+u.minutes+" دقيقة"+hint,href:path(u.sid,"u/"+u.id)};
  }
  if(b?.ids.length&&!done[dayKey(now)])return {kind:"sprint",task:"day",sid:"all",date:now,title:"ثبّتي شغل النهارده",desc:"8 أسئلة على الدروس اللي خلصتيها، مع تفسير الإجابات."};
  if(sc.work.length)return {kind:"plan",title:sc.unassigned.length?"راجعي الوقت المتاح":"بصي على باقي الأسبوع",desc:sc.unassigned.length?"لسه فيه دروس محتاجة وقت. عدّلي الدقائق حسب ظروفك.":"لو عندك وقت، تقدري تبدأي أول درس من بكرة.",href:"#/plan"};
 }
 const candidates=papers(st,db,now);
 for(const k of ["A","B"])for(const s of candidates)if(!done[paperKey(s.id,k)])
  return {kind:"sprint",task:k,sid:s.id,title:"نموذج "+(k==="A"?"أ":"ب")+" · "+s.title,desc:"محاكاة تدريبية · 18 سؤال في 34 دقيقة. صحّحي المقالي بعد التسليم."};
 if(Object.values(db.history).some(h=>h.needs))return {kind:"sprint",task:"weak",sid:"all",title:"جرّبي أسئلة على نقط ضعفك",desc:"هنبدأ بأفكار الأسئلة اللي احتاجت مراجعة."};
 return {kind:"finals",title:"اختاري تدريب للمراجعة",desc:"راجعي درجاتك أو افتحي نموذج إضافي.",href:"#/finals"};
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
  const b=sc.bins.find(b=>b.d===date);
  if(!b?.ids.length)return null;
  const arr=basePool.filter(q=>q.type!=="written"&&b.ids.includes(q.unit));
  qs=fresh(arr,8);label="تثبيت · "+fmt(date);if(date===sc.now)key=dayKey(date);
 }else if(task==="weak"){
  const recent=new Set(db.active?.finished?db.active.ids:[]);
  const needs=pool.filter(q=>db.history[q.id]?.needs),focus=needs.filter(q=>recent.has(q.id));
  const bad=focus.length?focus:needs;
  const ids=new Set(bad.map(q=>q.id)),unit=new Set(bad.map(q=>q.sid+"/"+q.unit)),family=new Set(bad.map(BondqPapers.skill).filter(Boolean));
  const variants=pool.filter(q=>!ids.has(q.id)&&["final","sheet","parallel"].includes(q.source)&&(unit.has(q.sid+"/"+q.unit)||ids.has(q.parentId)||family.has(BondqPapers.skill(q))));
  const similar=variants.filter(q=>ids.has(q.parentId)||family.has(BondqPapers.skill(q)));
  const related=variants.filter(q=>!similar.includes(q));
  qs=fresh(similar,Math.min(10,Math.max(3,family.size*2)));
  if(!qs.length||bad.some(q=>!BondqPapers.skill(q)&&!similar.some(x=>x.parentId===q.id)))qs.push(...fresh(related,Math.min(10-qs.length,Math.max(4,bad.length*2))));
  if(!qs.length)qs=pick(bad,10,mark);
  label=variants.length?"تدريب على نفس الأفكار":"إعادة أسئلة الغلطات";
 }else if(!isSubject)return null;
 else if(task==="A"||task==="B"){
  qs=task==="A"?pool.filter(q=>q.source==="intensive"):
    [["mcq",12],["tf",4],["written",2]].flatMap(([t,n])=>pick(basePool.filter(q=>q.type===t&&(t!=="written"||q.keys?.length)),n,"decB-"+sid+"-"+t));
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
const head=n=>n>0?"فاضل "+(n===1?"يوم":n===2?"يومين":n+" أيام")+" على الفاينل":n===0?"النهارده بداية الفاينل":"فترة الامتحانات";
function home(){
 const sc=schedule(),n=span(sc.now,first),b=sc.current;
 const copy=sc.now<mock?(!sc.work.length?"خلّصتي كل دروس الموقع. تقدري تبدأي المحاكاة من دلوقتي.":(b?.items.length?"فاضلك النهارده "+qty(b.items.length)+" · "+duration(b.load)+" تقريبًا. ":"")+"هدفنا نخلص السبت 19 ونسيب الأحد 20 للحل."):sc.now===mock?"النهارده للحل وتصحيح الغلطات. ابدئي بأقرب مادة.":"ابدئي بالمادة الأقرب وراجعي الأسئلة اللي وقفت معاكي.";
 return `<div class="hero sp-hero"><div class="eyebrow">${head(n)} · 21 ديسمبر</div><h1>أهلًا يا بندق</h1><p>${copy}</p><div class="home-progress"><span>${fmt(sc.now)}</span><span>${sc.completed.length} من ${units.length} درس</span></div>${bar(sc.completed.length,units.length)}<div class="row sp-nav">${jump('plan','خطة الأسبوع',true)}${jump('finals','محاكاة الفاينل')}</div></div>${sc.excess&&sc.now<mock?`<a class="sp-warn" href="#/plan">الوقت محتاج تعديل · شوفي الأيام اللي محتاجة وقت زيادة ←</a>`:""}`;
}
function form(){
 return `<h2>الوقت والمواعيد</h2><form id="settings" class="sp-form"><div class="field"><label for="minutes">الوقت اليومي بالدقائق شامل الحل والراحة</label><input id="minutes" type="number" min="60" max="600" required value="${state.minutes}"></div>
 <details open><summary>وقت مختلف ليوم معيّن</summary><p class="meta">سيبي الخانة فاضية للوقت اليومي. حطّي 0 لو اليوم مش متاح. يوم 13 بالليل بنحسب لحد 150 دقيقة تلقائيًا. اخصمي وقت المراجعات والمواصلات من المتاح.</p>
 ${dates.map(d=>`<div class="sp-slot"><label for="slot-${d}">${fmt(d)}</label><input type="number" inputmode="numeric" id="slot-${d}" min="0" max="600" placeholder="${base(state,d)}" value="${state.week?.slots?.[d]??""}"></div>`).join("")}</details>
 <h3>مواعيد المواد</h3><p class="meta">اكتبي المواعيد المؤكدة بس. المراجعة الأقرب بتقدّم دروس المادة، والامتحان الأقرب بيحدّد ترتيب المحاكاة. سيبي الميعاد اللي لسه ما نزلش فاضي.</p>
 ${subjects.map(s=>`<fieldset><legend>${E(s.title)}</legend>${["r","e"].map(k=>`<div class="sp-slot"><label for="${k}-${s.id}">${k==="r"?"المراجعة":"الامتحان"}</label><input type="date" id="${k}-${s.id}" ${k==="e"?'min="2026-12-21"':""} value="${E(k==="r"?reviewOf(state,s.id):examOf(state,s.id))}"></div>`).join("")}</fieldset>`).join("")}
 <div class="row"><button class="primary" type="submit">حفظ المواعيد والوقت</button>${jump("plan","الخطة")}</div></form>`;
}
function readForm(){
 const slots={},reviews={},exam={};
 for(const d of dates){const v=$("#slot-"+d).value;if(v!=="")slots[d]=Number(v);}
 for(const s of subjects){reviews[s.id]=$("#r-"+s.id).value;exam[s.id]=$("#e-"+s.id).value;}
 return {week:{slots,reviews},exam,minutes:Number($("#minutes").value)};
}
function subjectDates(s){
 const r=reviewOf(state,s.id),e=examOf(state,s.id);
 return [r?"المراجعة "+fmt(r):"",e?"الامتحان "+fmt(e):""].filter(Boolean).join(" · ");
}
function warmup(now){
 const upcoming=subjects.filter(s=>reviewOf(state,s.id)>=now).sort((a,b)=>reviewOf(state,a.id).localeCompare(reviewOf(state,b.id)));
 return upcoming.length?`<section class="card section"><h2>مراجعاتك الجاية</h2>${upcoming.map(s=>`<div class="spread sp-line"><div><b>${E(s.title)}</b><div class="meta">${fmt(reviewOf(state,s.id))}</div></div>${btn("warm","10 أسئلة قبلها",s.id)}</div>`).join("")}</section>`:"";
}
function dayCard(b,sc,db){
 const now=b.d===sc.now,done=db.guide.done[dayKey(b.d)],sids=[...new Set(b.items.map(x=>x.u.sid))];
 const pace=b.ids.length?`${b.items.length?duration(b.load)+" للمذاكرة":"شرح اليوم خلص"}${b.spent?" · أنجزتي حوالي "+duration(b.spent):""}${b.reserve?" · "+b.reserve+" د للحل والراحة":""}`:b.available?"وقت احتياطي للمراجعة":"اليوم مش متاح للمذاكرة";
 const note=b.extra?`<p class="sp-warn">عشان تخلصي الجزء ده في نفس اليوم محتاجة ${duration(b.extra)} زيادة. زوّدي وقته أو وقت يوم قبله.</p>`:"";
 const f=[...new Set(b.items.filter(x=>x.todo.length).map(x=>x.track))];
 return `<details id="sp-${b.d}" class="card sp-date ${now?"sp-today":""}" ${now?"open":""}><summary><span class="spread"><b>${now?"النهارده · ":""}${fmt(b.d)}</b><span class="chip">${b.items.length?qty(b.items.length):"مراجعة"}${b.extra?" · +"+b.extra+" د":""}</span></span><span class="meta">${pace}</span>${sids.length?`<span class="sp-list">${sids.map(s=>E(bySubject[s].title)).join(" · ")}</span>`:""}</summary>${note}
 ${now&&sc.finished.length?`<p class="sp-good">✓ خلّصتي ${sc.finished.length} من دروس النهارده. اتحسبوا في وقتك.</p>`:""}
 ${f.length?`<div class="row">${f.map(t=>jump("foundation/"+t,t==="stats"?"تأسيس الإحصاء":"تأسيس البرمجة")).join("")}</div><p class="meta">لو الفكرة جديدة عليكي، ابدئي بخطوة التأسيس بتاعتها قبل الدرس.</p>`:""}
 ${b.items.map(x=>lessonLink(x.u)).join("")}
 <div class="row sp-nav">${b.ids.length?btn("day",done?"✓ جولة تانية":"حل اليوم · 8 أسئلة","all",b.d,true):jump("finals","اختاري تدريب")}${b.ids.length?`<button data-p="rest" data-min="${db.prefs.rest}">استراحة ${db.prefs.rest} د</button>`:""}</div></details>`;
}
function paperStatus(db,s,k){
 const key=paperKey(s,k),r=db.runs.find(x=>x.guideTask===key&&x.mode==="exam");
 if(!r)return db.guide.done[key]?"✓ خلص":"";
 return (db.guide.done[key]?"✓ ":"")+r.right+"/"+r.total+(r.pending?" · صحّحي المقالي":r.skip?" · متساب "+r.skip:"");
}
function simulation(sc,db){
 const list=papers(state,db,sc.now),remaining=list.filter(s=>!db.guide.done[paperKey(s.id,"A")]);
 const mins=remaining.length*44+Math.max(0,remaining.length-1)*5,available=room(state,mock);
 const live=sc.now>=first;
 return `<section class="card section sp-mock" tabindex="-1" id="sp-2026-12-20"><span class="eyebrow">${live?"بداية الفاينل · 21 ديسمبر":"الأحد 20 ديسمبر"}</span><h2>${live?"راجعي قبل الامتحان":"يوم الحل وتصحيح الغلطات"}</h2>
 <p>ابدئي بنموذج أ لكل مادة. خصّصي 34 دقيقة للحل و10 للتصحيح، وخدي 5 دقايق بين كل مادتين. سيبي ب لدرس محتاج تدريب زيادة.</p>
 ${!live&&mins?`<p class="meta">المتبقي من نماذج أ حوالي ${duration(mins)} من ${duration(available)} متاحين يوم الأحد.</p>${mins>available?`<p class="sp-warn">محتاجة ${duration(mins-available)} زيادة. ابدئي بنموذج لمادة خلصتيها قبل الأحد أو عدّلي الوقت.</p>`:""}`:""}
 ${list.map(s=>`<div class="sp-line"><div class="spread"><a href="#/finals/${s.id}"><b>${E(s.title)}</b></a><span class="meta">${paperStatus(db,s,"A")||"أ · 18 سؤال"}</span></div>${subjectDates(s)?`<small>${subjectDates(s)}</small>`:""}</div>`).join("")}
 <div class="row sp-nav">${jump("finals","افتحي المحاكاة",true)}${jump("practice/all/mistakes","دفتر الغلطات")}</div></section>`;
}
function weekStrip(sc){
 if(sc.now>=mock)return "";
 const now=sc.now;
 return `<nav class="sp-strip" aria-label="اختاري يوم المذاكرة">${dates.map((d,i)=>{
  const b=sc.bins.find(x=>x.d===d);
  const name=["أحد","اثنين","ثلاثاء","أربعاء","خميس","جمعة","سبت","حل"][i];
  const copy=d===mock?"محاكاة":b?.extra?"وقت زيادة":b?.items.length?qty(b.items.length):b?.available?"مراجعة":"راحة";
  return d<now?`<span class="sp-past"><small>${name}</small><b>${13+i}</b></span>`:`<button type="button" data-sp-day="${d}" ${d===now?'aria-current="date"':""} aria-label="${fmt(d)}، ${copy}" class="${b?.extra?"sp-short":""}"><small>${name}</small><b>${13+i}</b></button>`;
 }).join("")}</nav>`;
}
if(typeof document!=="undefined")document.addEventListener("click",ev=>{
 const b=ev.target.closest("[data-sp-day]");if(!b)return;
 const day=document.getElementById("sp-"+b.dataset.spDay);
 if(!day)return;
 if(day.tagName==="DETAILS")day.open=true;
 day.scrollIntoView({block:"start"});(day.querySelector("summary")||day).focus({preventScroll:true});
});
function plan(){
 const sc=schedule(),db=dbNow(),live=sc.now>=mock,remaining=sc.work.length;
 return `<a href="#/" class="crumb">الرئيسية ←</a>
 <div class="hero sp-hero"><div class="eyebrow">بداية الفاينل · الاثنين 21 ديسمبر 2026</div><h1>${live?"الحل والمراجعة":"خطة الأسبوع"}</h1>
 <p>${live?"الحل الأول، وبعده ارجعي للفكرة اللي عطّلتك.":"نخلّص الشرح بحد أقصى السبت 19. الأحد 20 للمحاكاة وتصحيح الغلطات."}</p>
 <div class="home-progress"><span>خلصتي ${sc.completed.length} من ${units.length}</span><span>${remaining?duration(sc.need)+" متبقي":"الشرح خلص ✓"}</span></div>${bar(sc.completed.length,units.length)}</div>
 <div class="row sp-nav">${jump("settings","عدّلي الوقت والمواعيد") }${jump("finals","محاكاة الفاينل")}</div>
 ${weekStrip(sc)}
 ${!live&&sc.excess?`<p class="sp-warn" role="status">الدروس لسه محتاجة ${duration(sc.excess)} زيادة عن الوقت الموزّع. زوّدي الوقت في الأيام المتاحة أو ابدئي بدري في أقرب يوم فاضي. الأحد لسه مخصّص للحل.</p>`:""}
 ${warmup(sc.now)}
 ${!live?`<section class="section"><h2>من النهارده للسبت</h2><p class="meta">${duration(sc.lessons)} للدروس${sc.need>sc.lessons?" و"+duration(sc.need-sc.lessons)+" للتأسيس (حوالي 3 دقايق لكل خطوة)":""}. التوزيع بيتحدّث حسب شغلك وتوقيت القاهرة. الوقت تقديري.</p>
 ${sc.bins.map(b=>dayCard(b,sc,db)).join("")}</section>`:""}
 ${simulation(sc,db)}
 ${sc.unassigned.length?`<details class="card section"><summary>دروس لسه ما خلصتش · ${remaining}</summary><p>افتحي اللي محتاجاه لما يقابلك سؤال صعب.</p>${sc.unassigned.map(x=>lessonLink(x.u)).join("")}</details>`:""}
 <p class="meta section">ترتيب المواد هنا للمذاكرة. ضيفي مواعيد كل مادة من الإعدادات لما ينزل الجدول. الخطة بتغطي دروس الموقع، وهنراجع النطاق مع أسئلة المعهد.</p>`;
}
function card(s,db){
 const sid=s.id,weak=weakness(db,sid),qs=window.BondqPapers,cl=qs.classItems.filter(q=>q.sid===sid);
 const line=(t,l)=>btn(t,l,sid);
 const act=db.active;
 return `<article class="card sp-sub" style="--subject:${s.color}"><div class="spread"><span class="eyebrow">${count(s)} من ${s.units.length} درس</span>${weak?`<a href="#/practice/${sid}/mistakes" class="chip">${weak} محتاجين مراجعة</a>`:""}</div>
 <h2><a href="#/finals/${sid}">${E(s.title)}</a></h2>${subjectDates(s)?`<p class="sp-good">${subjectDates(s)}</p>`:""}
 <div class="sp-papers">${["A","B"].map(k=>`<div>${btn(k,"نموذج "+(k==="A"?"أ":"ب"),sid,"",k==="A")}<small>${E(paperStatus(db,sid,k)||"18 سؤال · 34 د")}</small></div>`).join("")}</div>
 ${act?.finished&&act.sid===sid?`<a href="#/practice/${sid}/run">راجعي آخر محاولة وتصحيح المقالي ←</a>`:""}
 ${sid==="iti"?`<div class="sp-sheet"><b>تدريب على نمط الشيت</b><p>3 أسئلة قصيرة و3 كتابة، منهم جدول ومقارنة بمثالين.</p>${line("sheet","حلّي الـ6 أسئلة")} <a href="#/s/iti/u/iti-1">راجعي الفكرة</a></div>`:""}
 ${cl.length?`<div class="row sp-nav">${cl.some(q=>q.source==="class")?line("class","أسئلة مراجعة المعهد"):""}${cl.some(q=>q.source==="parallel")?line("parallel","تدريب مشابه"):""}</div>`:""}
 <div class="row sp-nav">${line("warm","10 أسئلة سريعة") }${weak?line("weak","شبيه لغلطاتي"):""}</div>
 <div class="sp-links"><a href="#/s/${sid}">الدروس</a><a href="#/s/${sid}/summary">ملخّص المادة</a><a href="#/practice/${sid}">نماذج إضافية</a></div></article>`;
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
 <p>في كل نموذج 12 اختيار من متعدد، و4 صح وغلط، وسؤالين كتابة. صحّحي الكتابة بالنقط بعد التسليم.</p>
 <div class="row sp-nav">${jump("practice/all/history","نتايجي") }${jump("practice/all/mistakes","دفتر الغلطات")}</div></section>
 ${resume(db)}
 <p class="meta section">نموذج أ بأسئلة جديدة، وب من بنك التدريب. العدد والوقت للتدريب. ${reviewed?"أسئلة المعهد عليها اسم المراجعة.":"أسئلة مراجعة المعهد لسه ما وصلتش."} المؤقت بيفضل شغّال لو خرجتي.</p>
 <div class="sp-cards ${s?"sp-single":""}">${list.map(x=>card(x,db)).join("")}</div>
 <div class="row section">${jump("settings","مواعيد المراجعات والامتحانات") }${jump("practice/all","بنك الأسئلة")}</div>`;
}
function takeaway(r,byQ,statuses){
 const counts=new Map();
 r.ids.forEach((id,i)=>{if(!["wrong","help","skip"].includes(statuses[i]))return;const u=byQ.get(id)?.unit;if(byId[u])counts.set(u,(counts.get(u)||0)+1);});
 const weak=[...counts].sort((a,b)=>b[1]-a[1]).slice(0,3);
 return `<div class="card section"><h2>${statuses.includes("pending")?"صحّحي المقالي الأول":weak.length?"ارجعي للأفكار دي":"بعد المحاولة"}</h2>
 ${weak.map(([id,n])=>`<div class="sp-line spread"><a href="${path(byId[id].sid,"u/"+id)}">${E(byId[id].title)}</a><small>${n} للمراجعة</small></div>`).join("")}
 <div class="row sp-nav">${statuses.some(x=>x==="wrong"||x==="help")?btn("weak","أسئلة شبيهة لغلطاتي",bySubject[r.sid]?r.sid:"all"):""}${jump("finals","محاكاة الفاينل")}</div></div>`;
}
function addLesson(seg){
 if(seg[3]!=="iti-1"||seg[0]!=="s"||seg[2]!=="u")return;
 document.querySelector("#main .lesson-head")?.insertAdjacentHTML("afterend",`<details class="card section sp-extra"><summary>تدريب الشيت · من جهاز واحد لمكتبة أونلاين</summary>
 <p>قارئ الباركود بيلقط الكود، والبرنامج بيحسب الفاتورة. قاعدة البيانات بتحفظ المخزون، والشبكة بتنقل تحديثه بين الفروع.</p>
 <p class="meta">فترات تقريبية لانتشار الاستخدام في الشركات. ركزي في كل صف على الأداة وإيه اللي بقى ممكن بسببها.</p>
 ${[["الخمسينيات للسبعينيات","حاسوب مركزي","رواتب العاملين في مركز واحد"],["الثمانينيات وأول التسعينيات","حواسيب وشبكة محلية","مشاركة التقارير بين الأقسام"],["التسعينيات ومطلع الألفية","موقع ويب","العميل يطلب من بيته"],["من مطلع الألفية","موبايل وسحابة","متابعة الفروع لحظيًا"]].map(([when,t,e])=>`<div class="sp-line"><small class="meta">${when}</small><div class="sp-flow"><b>${t}</b><span>←</span><span>${e}</span></div></div>`).join("")}
 <p>لو زوّدنا سرعة قارئ الباركود، البيع لسه بنفس الطريقة. ده تحسين مستمر. لو الاشتراك الرقمي حلّ محل شراء كل كتاب لفئة من القرّاء، طريقة البيع نفسها اتغيّرت جذريًا.</p>
 ${btn("sheet","جرّبي أسئلة الشيت","iti","",true)}</details>`);
}
window.BondqSprint={build,clean,readForm,form,plan,home,finals,next,choose,takeaway,addLesson,schedule};
})();
