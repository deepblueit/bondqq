/* Manual, local export only. Loading an update never writes to the progress keys. */
(() => {
"use strict";
const practiceKey="hn_final_practice_v3", foundationKey="bondq_foundation_v1";
const obj=v=>v!=null&&typeof v==="object"&&!Array.isArray(v);
const bool=v=>typeof v==="boolean";
const integer=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isInteger(v)&&v>=0&&v<=max;
const valid=ok=>{if(!ok)throw Error("invalid backup")};
const map=(v,test)=>obj(v)&&Object.entries(v).every(([k,x])=>test(x,k));
function validate(v,subjects){
 const bank=window.BondqPractice.bankFor({subjects},window.BONDQ_EXTRA_BANK||[]);
 const quiz=new Map(bank.map(q=>[q.id,q])),sid=id=>id==="all"||subjects.some(s=>id===s.id);
 const p=v.practice,f=v.foundation;
 valid(obj(p)&&obj(f)&&obj(p.prefs)&&obj(p.guide)&&map(p.guide.done,bool));
 valid([45,50,60,90].includes(p.prefs.focus)&&[5,10,15].includes(p.prefs.rest));
 valid(p.clock===null||obj(p.clock)&&["focus","rest"].includes(p.clock.phase)&&Number.isFinite(p.clock.end));
 valid(map(p.help,(n,id)=>quiz.has(id)&&integer(n,3)&&n>0));
 valid(map(p.history,(h,id)=>quiz.has(id)&&obj(h)&&integer(h.tries)&&integer(h.ok)&&bool(h.needs)&&["right","wrong","help","new","skip"].includes(h.last)));
 valid(Array.isArray(p.runs)&&p.runs.length<=1800&&p.runs.every(r=>obj(r)&&sid(r.sid)&&typeof r.label==="string"&&["total","right","wrong","skip","help","pending","ended"].every(k=>integer(r[k]))));
 for(const saved of p.runs){
  if(saved.detail===undefined)continue;
  valid(Array.isArray(saved.detail)&&saved.detail.length===saved.total&&saved.detail.every(row=>Array.isArray(row)&&row.length===3&&quiz.has(row[0])&&(row[1]===null||integer(row[1])||typeof row[1]==="string")&&["right","wrong","skip","help","pending"].includes(row[2])));
 }
 if(p.active!==null){
  const r=p.active;
  valid(obj(r)&&sid(r.sid)&&["exam","study"].includes(r.mode)&&bool(r.finished)&&typeof r.label==="string");
  valid(Array.isArray(r.ids)&&r.ids.length&&r.ids.every(id=>quiz.has(id))&&integer(r.i,r.ids.length-1));
  valid([r.assisted,r.graded,r.recorded].every(m=>map(m,(x,id)=>r.ids.includes(id)&&bool(x))));
  valid(map(r.answers,(x,id)=>r.ids.includes(id)&&(quiz.get(id).type==="written"?typeof x==="string"&&x.length<=5000:integer(x,quiz.get(id).choices.length-1))));
  if(r.deferred!==undefined)valid(bool(r.deferred));
  if(r.shown!==undefined)valid(map(r.shown,(x,id)=>r.ids.includes(id)&&bool(x)));
  valid(typeof r.seed==="string"&&typeof r.id==="string"&&integer(r.start)&&integer(r.end)&&integer(r.number));
 }
 for(const key of ["stats","js"]){
  const x=f[key],max=window.BondqFoundation.courses[key].length-1;
  valid(obj(x)&&integer(x.i,max)&&Array.isArray(x.done)&&x.done.every(n=>integer(n,max)));
  valid(map(x.attempt,(a,i)=>integer(+i,max)&&obj(a)&&integer(a.check,1)&&bool(a.answered)&&bool(a.correct)));
 }
}
function download(state,p,f){
 if(!p||!f)throw Error("module missing");
 const data=JSON.stringify({version:2,...state,practice:p,foundation:f,exportedAt:new Date().toISOString()});
 const link=document.createElement("a"),url=URL.createObjectURL(new Blob([data],{type:"application/json"}));
 link.href=url;link.download="bondq-final-progress-"+new Date().toISOString().slice(0,10)+".json";
 link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
async function restore(file,mainKey,sanitize,subjects,toast){
 try{
  valid(file.size<12000000&&file.size>0);
  const v=JSON.parse(await file.text(),(k,val)=>{valid(!["__proto__","constructor","prototype"].includes(k));return val;});
  valid(obj(v)&&[1,2].includes(v.version)&&obj(v.done)&&obj(v.notes)&&obj(v.quiz)&&obj(v.review));
  const main=sanitize(v);
  for(const key of ["done","notes","quiz","review","mocks","exam"]){
    if(v[key]!==undefined)valid(obj(v[key])&&Object.keys(v[key]).every(k=>Object.hasOwn(main[key],k)&&JSON.stringify(main[key][k])===JSON.stringify(v[key][k])));
  }
  const write=[[mainKey,JSON.stringify(main)]];
  if(v.version===2){
   validate(v,subjects);
   write.push([practiceKey,JSON.stringify(v.practice)],[foundationKey,JSON.stringify(v.foundation)]);
  }
  const old=write.map(([key])=>localStorage.getItem(key));
  const question=v.version===1?"دي نسخة قديمة. هنستبدل تقدّم الدروس وإعداداتها فقط، والتأسيس والتدريب هيفضلوا زي ما هم.":"هنستبدل تقدّم الدروس والتأسيس والتدريب والمحاولة الحالية بالنسخة دي.";
  if(!confirm(question+"\nعدد الدروس المكتملة في النسخة "+Object.keys(main.done).length+". نزّلي نسخة من تقدمك الحالي الأول لو محتاجاها. نكمّل الاستعادة؟"))return;
  valid(write.every(([key],i)=>localStorage.getItem(key)===old[i]));
  let changed=0;
  try{
   for(const [key,value] of write){localStorage.setItem(key,value);changed++;}
  }catch{
   let restored=true;
   for(let i=changed-1;i>=0;i--)try{
    const key=write[i][0];if(old[i]===null)localStorage.removeItem(key);else localStorage.setItem(key,old[i]);
   }catch{restored=false;}
   toast(restored?"المساحة أو التخزين مش متاح. رجعنا للحالة السابقة.":"الاستعادة ما كملتش. احتفظي بالنسخة والصفحة مفتوحة.");return;
  }
  location.reload();
 }catch{toast("ما قدرناش نستعيد النسخة. راجعي الملف والتخزين. التقدم الحالي ما اتغيّرش.");}
}
window.BondqBackup={download,restore};
})();
