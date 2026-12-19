/* Summary is built on this device. Only the reviewed, fixed-format text can be shared. */
(()=>{
"use strict";
const counts=new Intl.NumberFormat("ar-EG",{useGrouping:false}),n=x=>counts.format(x);
const when=new Intl.DateTimeFormat("ar-EG",{timeZone:"Africa/Cairo",day:"numeric",month:"long",hour:"numeric",minute:"2-digit"});
const stamp=t=>Number.isFinite(t)&&t>0&&t<8.64e15?when.format(new Date(t)):"";
const of=(x,y)=>n(x)+" من "+n(y);
const filled=(r,id)=>r.answers[id]!=null&&String(r.answers[id]).trim()!=="";
const labels={pf:"المالية",eis:"المؤسسات",stats:"الإحصاء",eb:"الأعمال الإلكترونية",risk:"المخاطر",iti:"الابتكار",all:"مواد مختلفة"};
const score=r=>r.pending?n(r.pending)+" مقالي لسه محتاج تقييم":of(r.right,r.total)+" صح";
function make(){
 const db=P.snapshot(),a=db.active,fs=BondqFoundation.snapshot(),tl=BondqSeason.timeline();
 const parts=tl.rows.map(({sid})=>{
   const s=bySubject[sid],level=BondqSeason.level(sid,db),qz=s.units.filter(u=>state.quiz[u.id]===0||state.quiz[u.id]===1);
   const handout=BondqHandouts.items.filter(q=>q.sid===sid&&q.source==="handout").length;
   const wrong=level.weak.filter(q=>db.history[q.id].last==="wrong").length;
   const skip=level.weak.filter(q=>db.history[q.id].last==="skip").length;
   const help=level.weak.filter(q=>db.history[q.id].last==="help").length;
   const taken=db.runs.filter(r=>r.sid===sid&&r.mode==="exam"&&!r.pending&&r.total>r.skip);
   const topic=level.focus?.unit&&byId[level.focus.unit];
   return {sid,title:s.title,course:s.units.length,done:level.done,judged:level.judged.length,handout,tried:level.tried,
    weak:level.weak.length,wrong,skip,help,answered:level.answered,right:level.right,accuracy:level.accuracy,
    exams:taken.length,quiz:qz.length,pass:qz.filter(u=>state.quiz[u.id]===1).length,topic:topic?.title};
 });
 const total=k=>parts.reduce((v,p)=>v+p[k],0);
 const basic=["js","stats"].map(k=>({k,label:k==="js"?"تأسيس البرمجة":"تأسيس الإحصاء",done:fs[k].done.length,all:BondqFoundation.courses[k].length}));
 const recent=db.runs.find(r=>r.total>r.skip);
 const now=stamp(Date.now());
 const live=a&&!a.finished?labels[a.sid]+" · جاوبت "+of(a.ids.filter(id=>filled(a,id)).length,a.ids.length)+" ولسه ما سلّمتش":"";
 const last=recent?labels[recent.sid]+" · "+score(recent)+" · "+stamp(recent.ended):"";
 const has=!!(total("done")||total("quiz")||total("judged")||total("weak")||basic.some(x=>x.done)||a||recent);
 const text=["تقدمي في الفاينل · "+now+" بتوقيت القاهرة","الدروس اللي علّمتها كمكتملة "+of(total("done"),units.length),
  "أسئلة تدريب مختلفة اتصححت من غير مساعدة "+n(total("judged"))+"، ونماذج مسلّمة ومتصححة لمادة واحدة "+n(total("exams")),
  live?"محاولة مفتوحة في "+live:"",last?"آخر محاولة فيها حل في "+last:"",
  ...parts.map(p=>[labels[p.sid]+" · الدروس "+of(p.done,p.course),
    p.quiz?"اختبارات الدروس "+of(p.pass,p.quiz)+" صح":"",
    p.answered?"آخر أسئلة حلّيتها لوحدي "+of(p.right,p.answered)+" صح":"لسه مفيش تدريب مستقل متصحح",
    p.weak?"للمراجعة "+n(p.weak):"",p.exams?"نماذج "+n(p.exams):""].filter(Boolean).join("، ")),
  basic.map(x=>x.label+" "+of(x.done,x.all)).join("، "),
  "التدريب المستقل حسب آخر إجابة على كل سؤال، بحد أقصى ٢٠ لكل مادة. المقالي بتقييمي لنفسي."].filter(Boolean).join("\n");
 return {total,parts,basic,now,live,last,text,has};
}
const item=(value,label)=>'<div><strong>'+value+'</strong><small>'+label+'</small></div>';
function page(){
 const r=make(),db=P.snapshot(),a=db.active;
 const top='<div class="spread"><a href="#/">الرئيسية ←</a><a href="#/practice/all/history">سجل المحاولات</a></div>';
 const empty='<div class="card rp-empty"><h2>لسه مفيش تقدّم ظاهر هنا</h2><p>لو ذاكرتي قبل كده، افتحي نفس المتصفح على نفس الجهاز. متصفح واتساب ممكن يكون له سجل مختلف. تقدري تسترجعي نسخة محفوظة من الإعدادات.</p><a class="button" href="#/settings">الإعدادات</a> <a class="button primary" href="#/">ابدئي من الخطة</a></div>';
 const metrics='<div class="rp-metrics">'+item(of(r.total("done"),units.length),"دروس مكتملة")+item(n(r.total("judged")),"أسئلة اتصححت لوحدك")+item(n(r.total("weak")),"للمراجعة")+'</div>';
 const share='<details class="rp-share"><summary>مشاركة ملخص تقدمي</summary><p>راجعي النص الأول. مفيش إجابات أو ملاحظات شخصية فيه. اختاري بنفسك هتبعتيه لمين، أو انسخيه. مفيش إرسال تلقائي.</p><textarea id="rp-preview" aria-label="الملخص اللي هتشاركيه" readonly rows="8">'+E(r.text)+'</textarea><div class="row">'+(typeof navigator.share==="function"?'<button class="primary" data-rp="share">اختاري طريقة المشاركة</button>':'')+'<button data-rp="copy">نسخ الملخص</button></div><p role="status" id="rp-msg"></p></details>';
 const latest=(r.live?'<p><b>محاولة مفتوحة</b> · '+E(r.live)+' <a href="#/practice/'+E(a.sid)+'/run">كملي ←</a></p>':"")+(r.last?'<p><b>آخر تسليم فيه حل</b> · '+E(r.last)+(a?.finished&&db.runs[0]?.pending?' <a href="#/practice/'+E(a.sid)+'/run">كملي التصحيح ←</a>':'')+'</p>':"");
 return '<section class="rp-page">'+top+'<div class="rp-lead"><h1>تقدمي في الفاينل</h1><small>على المتصفح ده · '+E(r.now)+' بتوقيت القاهرة</small>'+(r.has?metrics+latest+share:"")+'</div>'+
 (r.has?'<p class="meta">الدروس بتتحسب لما تعلّمي عليها. بنحسب آخر نتيجة لكل سؤال مختلف في الفاينل. نسبة التدريب لآخر ٢٠ سؤال اتحلّوا من غير مساعدة واتصححوا، والمقالي بتقيّميه بنفسك. الأسئلة اللي اتسابت أو اتحلت بمساعدة بتفضل للمراجعة.</p>':empty)+
 '<div class="rp-group">'+r.parts.map(p=>'<article class="card"><div class="spread"><h2>'+E(p.title)+'</h2><b>'+of(p.done,p.course)+' دروس</b></div><progress aria-label="الدروس المكتملة" max="'+p.course+'" value="'+p.done+'"></progress>'+
 (p.quiz?'<p>أسئلة الدروس · '+of(p.pass,p.quiz)+' صح</p>':"")+
 (p.answered?'<p class="rp-hit">'+of(p.right,p.answered)+' صح في آخر أسئلة حلّيتها لوحدي · '+n(p.accuracy)+'٪</p>':'<p class="meta">لسه مفيش تدريب مستقل متصحح.</p>')+
 (p.handout?'<p>من الملزمة · '+of(p.tried,p.handout)+' اتصححوا من غير مساعدة</p>':'<p>التدريب الإضافي من بنك المادة.</p>')+
 (p.exams?'<p>نماذج مسلّمة ومتصححة · '+n(p.exams)+'</p>':"")+
 (p.weak?'<p>'+[p.wrong?n(p.wrong)+' غلط':'',p.skip?n(p.skip)+' متساب':'',p.help?n(p.help)+' بمساعدة':''].filter(Boolean).join(' · ')+'</p>':'')+
 '<div class="row"><a class="button" href="#/sheets/'+p.sid+'">تدريبات المادة</a>'+(p.weak?'<a href="#/practice/'+p.sid+'/mistakes">راجعي الغلطات ←</a>':'')+'</div></article>').join("")+'</div>'+
 '<div class="card section"><h2>خطوات التأسيس</h2>'+r.basic.map(b=>'<p class="spread"><a href="#/foundation/'+b.k+'">'+b.label+'</a><b>'+of(b.done,b.all)+'</b></p>').join('')+'</div></section>';
}
document.addEventListener("click",async e=>{
 const b=e.target.closest("[data-rp]");if(!b)return;
 const preview=document.querySelector("#rp-preview"),msg=document.querySelector("#rp-msg");
 if(!preview||!msg)return;
 const txt=preview.value;
 try{
   if(b.dataset.rp==="share"){await navigator.share({text:txt});return}
   await navigator.clipboard.writeText(txt);
   msg.textContent="الملخص اتنسخ، تقدري تبعتيه دلوقتي.";
 }catch(err){
   if(err?.name==="AbortError"){msg.textContent="تقدري ترجعي للملخص في أي وقت.";return;}
   preview.focus();preview.select();preview.setSelectionRange(0,txt.length);
   msg.textContent="النص متحدد. اضغطي عليه ضغطة طويلة واختاري نسخ.";
 }
});
window.BondqReport={page,make};
})();
