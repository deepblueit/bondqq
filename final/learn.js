/* These exercises are deliberately separate from scored questions and study storage. */
(() => {
"use strict";
const e = x => String(x ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num = n => String(+n.toFixed(4));
const math = x => `<bdi dir="ltr" class="lx-math">${e(x)}</bdi>`;
const calc = x => `<div class="lx-calc" dir="ltr">${e(x)}</div>`;
const hint = x => `<p class="lx-note">${x}</p>`;
const bands = (head, rows) => `<div class="lx-table"><table><thead><tr>${head.map(h=>`<th scope="col">${e(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${math(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const bar = (a,b,total) => `<div class="lx-bar" dir="ltr" aria-hidden="true"><i style="width:${a*100/total}%"></i><i style="width:${b*100/total}%"></i></div>`;
const pieces = (n,k) => Array.from({length:n},(_,i)=>`<span aria-hidden="true" class="lx-piece ${i<k?"lx-hit":""}">${i+1}</span>`).join("");
const has = (m,k) => Object.prototype.hasOwnProperty.call(m,k);
const sum = a=>a.reduce((x,y)=>x+y,0);
const cases = {
"stats-1":["الدرجات 4، 6، 8. لو دول كل أفراد المجتمع، هنقسم مجموع المربعات على كام؟","3","2","كلمة «كل» حسمتها. المتوسط 6 والمجموع 8، فتباين المجتمع 8 ÷ 3. لو عيّنة هنقسم على 2."],
"stats-2":["سلمى ومنى هيمثلوا الفصل. لو كتبنا اسم منى الأول، هل ده فريق جديد؟","نفس الفريق","فريق جديد","الأسماء نفسها والدور واحد. بنستخدم التوافيق. لو فيه رئيس ونائب، تبديل الأدوار يغيّر النتيجة."],
"stats-3":["من 100 طلب، فيه 40 مدفوعين أونلاين ومنهم 10 اتأخروا. من بين المدفوعين أونلاين، كام في المية اتأخروا؟","25%","10%","عبارة «من بين» صغّرت المجموعة. بنقسم 10 على 40، فطلب واحد من كل أربعة اتأخر."],
"stats-4":["رمينا عملتين عادلتين مستقلتين. إيه احتمال صورة واحدة بالضبط؟","2/4","3/4","صورة وكتابة أو كتابة وصورة. لو قلنا «على الأقل» هنضم كمان صورة وصورة."],
"stats-5":["الجدول مديكي 0.3413 بين المتوسط ودرجة أعلى منه بانحراف واحد. كام على يسار الدرجة كلها؟","0.8413","0.3413","المساحة بدأت من النص، والجزء اللي قبله مساحته 0.5. اجمعي الاتنين."],
"stats-6":["لو حجم العيّنة زاد من 25 إلى 100 والانحراف ثابت، إيه اللي يحصل للخطأ المعياري للمتوسط؟","يقل للنص","يقل للربع","جذر 25 هو 5 وجذر 100 هو 10. المقام اتضاعف، فالنتيجة بقت نصها."],
"stats-7":["عند مستوى دلالة 5%، القيمة الاحتمالية 0.08. ده يخلّينا نقول إيه؟","مافيش دليل كفاية لرفض فرض العدم","أثبتنا إن فرض العدم صحيح","8% أكبر من 5%. الدليل ما يكفيش للرفض، وممكن عيّنة أكبر تغيّر النتيجة."],
"stats-8":["كل مرة س تزيد 1، ص تزيد 2 بالضبط. لو عندنا قيم مختلفة للمتغيّر س، معامل بيرسون كام؟","1","2","الـ 2 هي الميل. النقط على خط صاعد من غير تشتت، فالارتباط موجب تام."],
"eb-1":["صيدلية بتسجّل حضور الموظفين على نظام داخلي. النشاط ده يدخل تحت إيه؟","الأعمال الإلكترونية","البيع الإلكتروني","النظام بيخدم شغل الصيدلية من جوّه، ومفيش عملية بيع في الموقف."],
"eb-2":["عميل ساب المتجر عشان منافس بيوصل أسرع. نبدأ نراجع إيه؟","الوقت من الطلب للتسليم","عدد ألوان الشعار","سبب فقد العميل هو السرعة. قيسي وقت كل خطوة عشان تحددي مكان التأخير."],
"eb-3":["منصّة بتاخد 5 جنيه عن كل حجز مكتمل. ده إيراد من إيه؟","عمولة","اشتراك","المنصّة بتكسب لما الحجز يتم. الاشتراك بيكون مقابل فترة أو عضوية."],
"eb-4":["زائرة وصلت لآخر خطوة وقفلت الصفحة لما مصاريف الشحن ظهرت. أول تغيير نجربه؟","نعرض تكلفة الشحن بدري","نزود صور المنتج","هي اختارت المنتج بالفعل. نختبر وضوح إجمالي التكلفة ونقارن نسبة إتمام الطلب."],
"eb-5":["متجر بيدرس الدفع عند الاستلام. مع عدد الطلبات، يقيس إيه عشان يعرف البيع تم فعلًا؟","عدد الشحنات المستلمة والمدفوعة","عدد زوار الصفحة","ممكن العميل يرفض الاستلام. الطلب المسجّل وحده ما يضمنش تحصيل قيمته."],
"eb-6":["لو كتبنا '20' + 5 في JavaScript، إيه اللي هيظهر؟","'205'","25","هنا '20' بين علامتين، يعني نص. مع علامة + بنكتب 5 جنبه، فيطلع '205'. عشان يطلع 25 نكتب Number('20') + 5."],
"loop-check":["في القائمة [20, 15, 5] لما نضيف السعر اللي مكانه رقم 1، المجموع يبقى كام؟","35","15","المكان 1 هو القلم وسعره 15. كان معانا 20 من الكشكول، فضفنا 15 عليهم. يبقى المجموع 35."],
"bill-check":["القطعة بـ 100 جنيه. الخصم 10% من أول 250 جنيه. لو اشترينا قطعتين هندفع كام؟","200 جنيه","180 جنيه","القطعتين حسابهم 200 جنيه. لسه موصلناش لـ 250، فهندفع الحساب كله."],
"eb-7":["الخصم 10% من 250 جنيه فأكتر. لو الإجمالي 250 بالضبط، هتدفعي كام؟","225 جنيه","250 جنيه","كلمة «فأكتر» بتشمل 250 نفسها. الخصم 25، والباقي 225."],
"pf-1":["ميزانية الحي تكفي حديقة أو مكتبة، واختار المكتبة. إيه تكلفة الفرصة البديلة؟","منفعة الحديقة اللي اتنازل عنها","منفعة المكتبة","بندور على أفضل بديل سِبناه لما اخترنا استخدام المورد المحدود."],
"pf-2":["اتنين ماشيين في شارع منوّر. استفادة التاني بتقلل النور المتاح للأول؟","لأ","أيوه","الاتنين بيستفيدوا في نفس الوقت. دي فكرة عدم التزاحم في استهلاك السلعة العامة."],
"pf-3":["الحكومة اشترت أجهزة جديدة لمستشفى. ده إنفاق حقيقي ولا تحويلي؟","حقيقي","تحويلي","المستشفى استلمت أجهزة مقابل الفلوس. المعاش مثال لتحويل من غير سلعة مقابلة."],
"pf-4":["في مثال افتراضي، أول 1000 معفاة والزيادة عليها 10%. لو الدخل 1200، الضريبة كام؟","20","120","الجزء الخاضع 200 بس. عُشره 20."],
"pf-5":["الإيرادات 80 مليون والنفقات 95. الميزانية فيها إيه؟","عجز 15 مليون","فائض 15 مليون","قيمة الخارج أكبر من الداخل. الفرق 15 مليون محتاج تمويل."],
"eis-1":["مسؤولة فرع محتاجة تعرف أكتر صنف اتباع الأسبوع ده. إيه اللي يفيدها مباشرة؟","تقرير بالكميات لكل صنف","رقم آخر فاتورة","التقرير جمع بيانات الفواتير وحوّلها لمعلومة تساعدها تطلب بضاعة."],
"eis-2":["عميل رجّع منتج. المخزن استلمه والحسابات ردّت الفلوس. دي عملية من أي نوع؟","عملية بين أكتر من إدارة","مهمة داخل المخزن بس","العملية بتكمل لما العميل يسترد فلوسه، وده محتاج تنسيق إدارتين."],
"eis-3":["الموقع قبل بيع آخر قطعة بعد ما اتباعت في الفرع. إيه السبب الأقرب؟","رصيد القناتين ما اتحدّثش مع بعض","صورة المنتج صغيرة","الفرع عرف إن الرصيد صفر والموقع لسه شايف قطعة. مصدر موحّد للرصيد وتحديثه وقت البيع يعالجوا المشكلة."],
"eis-4":["كل قسم خلّص مهمته بسرعة، والطلب فضِل يومين مستني بين قسمين. نقيس إيه؟","الوقت من أول الطلب لحد التسليم","وقت كل موظف لوحده بس","وقت الانتظار بين الأقسام جزء من تجربة العميل وبيظهر لما نقيس العملية كلها."],
"eis-5":["تسجيل البيع حدّث المخزون والحسابات في نفس اللحظة. دي ميزة إيه في ERP؟","تكامل البيانات","تكرار الإدخال","البيع اتسجل مرة، وكل إدارة شافت أثره في الجزء اللي يخصها."],
"eis-6":["محتاجين نتابع شكاوى العملاء وتاريخ تواصلهم. أنهي تطبيق أقرب؟","CRM","SCM","الشكاوى تخص علاقة الشركة بالعميل. إدارة سلسلة الإمداد بتركّز على حركة المواد والتوريد."],
"iti-1":["فريق اخترع طريقة جديدة للطلب ولسه على الورق. إمتى توصل لابتكار مُطبّق؟","لما تتنفّذ وتدخل الاستخدام","بمجرد تسميتها","التطبيق بيسمح لنا نشوف هل الطريقة وفّرت وقت أو حلّت مشكلة فعلًا."],
"iti-2":["تطبيق بيعرض شكل الكنبة جوّه صورة أوضتك بالكاميرا. ده إيه؟","واقع معزّز","واقع افتراضي كامل","لسه شايفة الأوضة الحقيقية وعليها عنصر رقمي. دي علامة الواقع المعزّز."],
"iti-3":["بدل تصوير 5 استمارات، ألغينا التكرار وخلّينا العميل يدخل بياناته مرة واحدة. إيه اللي اتغيّر؟","تصميم العملية نفسها","شكل الورق بس","عدد الخطوات ودور العميل اتغيّروا. دي إعادة تصميم لطريقة الشغل."],
"iti-4":["قبل ما نطوّر تطبيق كامل، عملنا نسخة صغيرة عشان نعرف الناس هتطلب منه تاني ولا لأ. نتابع إيه؟","نسبة اللي رجعوا يطلبوا","عدد شاشات التطبيق","الهدف هو تكرار الاستخدام. النسخة الأولية بتختبر الفكرة بأقل مجهود مناسب."],
"iti-5":["المتجر بقى يستخدم بيانات الطلبات لتغيير خطة التوريد. إيه دليل التحول هنا؟","قرار الشراء نفسه اتغيّر","وجود ملف على الكمبيوتر","القيمة ظهرت لما البيانات غيّرت طريقة اتخاذ القرار."],
"iti-6":["حساس في تلاجة بيبعت درجة الحرارة للنظام كل دقيقة. دي صورة من إيه؟","إنترنت الأشياء","طباعة ثلاثية الأبعاد","جهاز مادي بيجمع قراءة ويبعتها عبر الشبكة."],
"iti-7":["برنامج رشّح رفض طلب عميل من غير سبب واضح. إيه اللي يدعم الحوكمة؟","مراجعة بشرية مع توثيق السبب","اعتماد القرار من غير مراجعة","تحديد المسؤول وتسجيل سبب القرار بيسمح بالمراجعة وتصحيح الخطأ."],
"iti-8":["تطبيق بيربط سائق براكب وبياخد عمولة. فين القيمة للراكب؟","يوصل لسائق مناسب بسهولة","العمولة اللي بياخدها التطبيق","القيمة هي المشكلة اللي اتحلّت للعميل. العمولة بتوضح المنصّة بتكسب إزاي."],
"risk-1":["درجات الطلبة اتغيّرت بالغلط من غير ما تتسرب. أنهي خاصية اتأثرت مباشرة؟","سلامة البيانات","السرّية","المشكلة في دقة الدرجات. السرّية تخص مين يقدر يطّلع عليها."],
"risk-2":["النور قطع وجهازك لسه شغال على بطارية الـ UPS. آخر صفحة لسه ما اتحفظتش. تعملي إيه دلوقتي؟","أحفظ شغلي وأقفل الجهاز بأمان","أكمل كتابة لحد ما البطارية تخلص","البطارية كسبتك وقت قصير. لو استنيتي لحد آخر لحظة ممكن الجهاز يفصل قبل ما تحفظي. عشان كده بنحفظ الأول وبعدين نقفل بأمان."],
"risk-3":["الشركة أصدرت تحديث أمان لبرنامج الشغل. إيه التصرف الأنسب؟","اختباره وتثبيته من المصدر الرسمي","تجاهله ما دام البرنامج شغّال","تشغيل البرنامج لوحده ما يثبتش إن مشاكله الأمنية اتحلّت."],
"risk-4":["موظفة محتاجة تشوف أسماء المنتجات بس. أنهي صلاحية مناسبة؟","قراءة الأسماء المطلوبة فقط","تعديل كل الجداول","بنحدد أقل صلاحية تكفي المهمة ونراجعها لما الدور يتغيّر."],
"risk-5":["وصل طلب مستعجل لتغيير بيانات الدفع. نعمل إيه قبل التنفيذ؟","نتأكد من صاحب الطلب بقناة معروفة","ننفذ عشان الرسالة مستعجلة","الاستعجال ما يثبتش الهوية. نرجع لوسيلة تواصل موثوقة عندنا من قبل الرسالة."],
"risk-6":["فصلنا شبكة الضيوف عن شبكة الموظفين. إيه الهدف؟","نحدّد وصول الضيوف للموارد الداخلية","نسرّع الإنترنت بالضرورة","فصل الشبكات بيساعد نخصص الوصول لكل فئة حسب احتياجها."],
"risk-7":["علامة الاتصال المشفّر ظاهرة على متجر. هل ده يضمن إنه هيشحن الطلب؟","لأ، لازم أتأكد من المتجر كمان","أيوه، كفاية لوحدها","التشفير بيحمي البيانات في الطريق. سمعة البائع وسياسة الاسترجاع محتاجين تحقق مستقل."],
"risk-8":["موظف فتح ملف عميل من باب الفضول رغم إن حسابه بيسمح. هل ده مقبول؟","لأ، مفيش غرض وظيفي","أيوه، الصلاحية كفاية","وجود صلاحية تقنية ما يديش الحق في استخدام البيانات خارج هدف الشغل."],
"risk-9":["خسارة الحادث الواحد 300 جنيه وبيحصل في المتوسط مرتين سنويًا. الخسارة السنوية المتوقعة كام؟","600 جنيه","150 جنيه","كل مرة خسارتها 300. نضربها في متوسط مرات الحدوث خلال السنة."],
"risk-10":["جربنا نرجّع ملفات من نسخة احتياطية. إيه اللي بنتأكد منه؟","إن الاستعادة شغّالة فعلًا","إن مفيش حادث هيحصل","الاختبار بيثبت إننا نقدر نرجع البيانات لو احتجناها."],
"risk-11":["المؤسسة أمّنت على معداتها. اختارت أنهي استجابة للخطر؟","نقل جزء من الأثر المالي","تجنّب النشاط","النشاط مستمر وشركة التأمين بتتحمل الجزء المتفق عليه من الخسائر."],
"risk-12":["سجلنا الخطر وخطة علاجه ومحدش نفّذها. إيه اللي ناقص عشان نتابع؟","مسؤول محدد وموعد مراجعة","تغيير ترتيب الصفوف","لما نحدد صاحب الخطر ومعاد المتابعة نقدر نسأله اتنفّذ إيه وإيه اللي باقي."]
};

const labs = {};
function lab(key,title,caption,sets,render) {labs[key]={title,caption,sets,render};}
function valueSets(opts){
 const base=opts.length===3?opts:[9,16,23];
 return [base,...[[4,6,8],[8,14,20],[9,16,23]].filter(xs=>xs.join()!==base.join()).slice(0,2),[5,5,5]];
}
lab("spread","العينة ولا المجتمع؟","بصي للفروق الأول. بدّلي بين العيّنة والمجتمع وشوفي إيه اللي هيفضل ثابت.",[
 ["القيم","9، 16، 23","4، 6، 8","8، 14، 20","5، 5، 5"],
 ["المطلوب","تباين العيّنة","تباين المجتمع"]
],([i,pop],opts)=>{
 const values=valueSets(opts)[i];
 const mean=sum(values)/values.length,delta=values.map(x=>x-mean),sq=delta.map(x=>x*x),total=sum(sq),d=pop?3:2;
 const scale=110/Math.max(...delta.map(Math.abs),1);
 const dot=delta.map((v,j)=>`<line x1="155" x2="${155+v*scale}" y1="${26+30*j}" y2="${26+30*j}" stroke="currentColor" stroke-width="3"/><circle cx="${155+v*scale}" cy="${26+30*j}" r="6" fill="currentColor"/><text x="${155+v*scale+(v<0?-14:14)}" text-anchor="${v<0?'end':'start'}" y="${31+30*j}">${values[j]}</text>`).join("");
 return `<div class="lx-mini"><b>${pop?"المجتمع":"العيّنة"}</b>${math(`${total} ÷ ${d} ${total%d?"≈":"="} ${num(total/d)}`)}</div>
 <p>منين جت الأرقام؟ نجمع القيم ونقسم على عددها. المتوسط هنا <b>${math(mean)}</b>.</p>
 <svg viewBox="0 0 310 110" class="lx-svg" aria-label="المسافة بين كل قيمة والمتوسط ${mean}" role="img" direction="ltr"><path d="M155 5V104" stroke="currentColor" stroke-dasharray="3 4"/>${dot}</svg>
 ${bands(["القيمة","نطرح المتوسط","نربّع الفرق"],values.map((v,j)=>[v,`${v} − ${mean} = ${delta[j]}`,sq[j]]))}
 <p>التربيع بيخلّي الفرق السالب والموجب يتحسبوا من غير ما يلغوا بعض. مجموع المربعات</p>
 ${calc(sq.join(" + ")+" = "+total)}
 <div class="lx-final"><b>${pop?"كل المجتمع، نقسم على عدد القيم":"عيّنة، نقسم على عدد القيم ناقص واحد"}</b>${calc((pop?"σ²":"s²")+" = "+total+" ÷ "+d+(total%d?" ≈ ":" = ")+num(total/d))}</div>
 <details class="lx-why"><summary>ليه بنطرح واحد في العيّنة؟</summary><p>إحنا قدّرنا المتوسط من نفس العيّنة، فمجموع الفروق لازم يساوي صفر. لو أول فرقين ${math(delta[0])} و${math(delta[1])}، التالت لازم يبقى ${math(delta[2])}. كده عندنا فرقين أحرار بس. القسمة على ${math("n − 1")} بتصحّح الميل لتقليل تقدير تباين المجتمع.</p></details>`;
});
lab("average","المتوسط والوسيط","بدّلي آخر درجة. خدي بالك أنهي رقم بيتأثر بالقيمة البعيدة.",[["آخر درجة","8","20","80"]],([i])=>{
 const n=[8,20,80][i];
 return `<div class="lx-columns">${[2,6,n].map(x=>`<div><strong>${x}</strong><i style="height:${Math.max(4,90*x/n)}px"></i></div>`).join("")}</div>${calc(`(2 + 6 + ${n}) ÷ 3 ≈ ${num((8+n)/3)}`)}${hint(`المتوسط ${math(num((8+n)/3))}، والوسيط 6 لأنه في النص بعد الترتيب. المدى ${math(n-2)}، وهو الفرق بين أكبر وأصغر درجة.`)}`;
});
lab("coin","بالضبط ولا على الأقل؟","هنرمي عملتين عادلتين مستقلتين. كل مربع بيمثّل نتيجة بنفس الفرصة.",[["المطلوب","صورة واحدة بالضبط","صورة على الأقل","ولا صورة"]],([i])=>{
 const pairs=[["صورة","صورة"],["صورة","كتابة"],["كتابة","صورة"],["كتابة","كتابة"]];
 return `<div class="lx-pairs">${pairs.map((r,k)=>`<div class="${[[1,2],[0,1,2],[3]][i].includes(k)?"lx-hit":""}">${r.join(" · ")}</div>`).join("")}</div>${calc(["2 / 4 = 0.5","3 / 4 = 0.75","1 / 4 = 0.25"][i])}<p>${["صورة وصورة فيها صورتين، فبنستبعدها.","صورة وصورة تنفع كمان. استبعدنا كتابة وكتابة بس.","النتيجة الوحيدة المناسبة هي كتابة وكتابة."][i]}</p>`;
});
lab("dice","نجمع النردتين","صفوف الجدول للنرد الأول والأعمدة للتاني. كل خانة فيها المجموع، والخانات المحددة هي اللي هنعُدّها.",[["المجموع","9 أو أكتر","11 فقط","عدد أولي","زوجي","فردي","7 فقط"]],([i])=>{
 let hits=0, rows="", rule=[s=>s>=9,s=>s===11,s=>[2,3,5,7,11].includes(s),s=>s%2===0,s=>s%2===1,s=>s===7][i];
 for(let a=1;a<=6;a++){rows+=`<tr><th scope="row">${a}</th>`;for(let b=1;b<=6;b++){let hit=rule(a+b);if(hit)hits++;rows+=`<td class="${hit?'lx-hit':''}" aria-label="${a} + ${b} = ${a+b} ${hit?'ينفع':'خارج الاختيار'}">${a+b}</td>`;}rows+="</tr>";}
 return `<table dir="ltr" class="lx-dice" aria-label="مجاميع نردين عادلين مستقلين"><thead><tr><th>+</th>${[1,2,3,4,5,6].map(n=>`<th scope="col">${n}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>${calc(`${hits} / 36 ${(hits*10000)%36?'≈':'='} ${num(hits/36)}`)}${hint(["عندنا 4 طرق للمجموع 9، و3 للمجموع 10، وطريقتين لـ 11 وطريقة لـ 12. بنعد الطرق، مش المجاميع المختلفة.","5 ثم 6 و6 ثم 5 طريقتين مختلفتين.","المجاميع الأولية الممكنة هي 2 و3 و5 و7 و11. الـ 2 عدد أولي وزوجي كمان.","إما الاتنين زوجي أو الاتنين فردي.","واحد فردي والتاني زوجي، بأي ترتيب.","كل قيمة في النرد الأول ليها قيمة واحدة مكملة في التاني."][i])}`;
});
lab("draw","رجّعنا الكورة؟","الكيس فيه 5 كرات حمرا و3 زرقا. إحنا عارفين إن أول كورة طلعت حمرا. عايزين احتمال حمرا في السحبة التانية.",[["بعد أول سحبة","من غير إرجاع","بإرجاع"]],([put])=>{
 const red=4+put,total=7+put;
 return `<div class="lx-balls">${Array.from({length:total},(_,i)=>`<i class="${i<red?"lx-red":"lx-blue"}">${i<red?"ح":"ز"}</i>`).join("")}</div>
 <p>دلوقتي عندنا ${red} حمرا من أصل ${total} كرات.</p>${calc(`${red} / ${total} ${put?'=':'≈'} ${num(red/total)}`)}${hint(put?"رجّعنا الكورة فالكيس رجع زي الأول.":"شيلنا حمرا، فنقصنا واحد من عدد الحمرا وواحد من العدد كله. لو بندوّر على زرقا، عدد الزرقا هيفضل 3.")}`;
});
lab("bayes","بايز من غير حفظ","من كل 1000 قطعة، مصنع أ بيورّد 600 ونسبة العيب فيه 2%. مصنع ب بيورّد 400 ونسبة العيب فيه 5%.",[["بنسأل عن","عيب بشرط إنها من ب","من ب بشرط إنها معيبة"]],([reverse])=>
 bands(["المصنع","كل القطع","المعيب"],[["أ",600,12],["ب",400,20],["الإجمالي",1000,32]])+
 `<p>${reverse?"هنبص بس على الـ 32 قطعة المعيبة، منهم 20 من ب.":"هنبص بس على الـ 400 قطعة بتوع ب، منهم 20 فيهم عيب."}</p>`+bar(20,0,reverse?32:400)+calc(reverse?"20 ÷ 32 = 62.5%":"20 ÷ 400 = 5%")+hint("في المقارنة دي العدد اللي فوق ثابت. اللي تحت بيتحدد حسب المعلومة اللي إحنا عارفينها."));
lab("discrete","التوزيع في أربع خانات","عدد طلبات وصلت في فترة قصيرة. ارتفاع العمود بيمثّل احتمال كل عدد.",[["نحسب","المتوسط","التباين","الانحراف المعياري"]],([i])=>
 `<div class="lx-columns" dir="ltr">${[20,40,30,10].map((v,j)=>`<div><strong>${v}%</strong><i style="height:${v*2}px"></i>${j}</div>`).join("")}</div>
 <p>نضرب كل عدد في احتماله ونجمع.</p>${calc("E(X) = 0 + 0.4 + 0.6 + 0.3 = 1.3")}
 ${i?`<p>نربّع الأعداد بس ونضرب كل مربع في احتماله. بعد الجمع نطرح مربع المتوسط.</p>${calc("E(X²) = 0 + 0.4 + 1.2 + 0.9 = 2.5") }${calc("Var(X) = 2.5 − 1.3² = 0.81")}`:""}
 ${i===2?calc("σ = √0.81 = 0.9"):""}${hint(["المتوسط على فترات كتير ممكن يكون فيه كسر، حتى لو كل فترة فيها عدد صحيح من الطلبات.","فرّقي بين متوسط المربعات 2.5 ومربع المتوسط 1.69.","أخدنا الجذر عشان نرجع لوحدة القياس الأصلية، وهي عدد الطلبات."][i])}`);
lab("poisson","بواسون وعدد الأحداث","بنفترض إن الأحداث مستقلة وبمعدل ثابت. المتوسط في الفترة الواحدة 0.2 حدث.",[["احتمال","ولا حدث","حدث واحد بالضبط","حدث واحد على الأقل"]],([i])=>{
 const p=[Math.exp(-.2),.2*Math.exp(-.2),1-Math.exp(-.2)][i];
 return bar(p,0,1)+calc(["P(X = 0) = exp(−0.2) ≈ 0.8187","P(X = 1) = 0.2 × exp(−0.2) ≈ 0.1637","P(X ≥ 1) = 1 − exp(−0.2) ≈ 0.1813"][i])+hint(["عند الصفر، أي عدد موجب أس صفر يساوي 1، ومضروب الصفر 1، فيتبقى الحد الأُسّي.","هنا بنحسب مرة واحدة بس. وارد يحصل مرتين أو أكتر، ودول خارج المطلوب.","أي عدد غير الصفر ينفع، عشان كده طرحنا احتمال الصفر من الواحد."][i]);
});
lab("normal","نقرأ المساحة تحت المنحنى","المتوسط 80 والانحراف المعياري 10. شوفي المساحة المظللة وحددي جدولك بيبدأ منين.",[["المطلوب","أكبر من 60","أقل من 90","بين 80 و90","أعلى من 90"],["الجدول","من المتوسط","تراكمي من الشمال"]],([i,t])=>{
 const p=z=>`${(162+42*z).toFixed(2)},${(105-92*Math.exp(-z*z/2)).toFixed(2)}`;
 const line=(a,b)=>Array.from({length:101},(_,j)=>p(a+j/100*(b-a))).join(" ");
 const [lo,hi]=[[-2,3.6],[-3.6,1],[0,1],[1,3.6]][i];
 const area=[["0.5 + 0.4772 = 0.9772","0.5 + 0.3413 = 0.8413","0.3413","0.5 − 0.3413 = 0.1587"],["1 − 0.0228 = 0.9772","0.8413","0.8413 − 0.5 = 0.3413","1 − 0.8413 = 0.1587"]][t][i];
 return `<svg role="img" class="lx-svg" viewBox="0 0 324 142" direction="ltr" aria-label="المساحة المطلوبة ${[.9772,.8413,.3413,.1587][i]}">
 <polygon points="${162+lo*42},105 ${line(lo,hi)} ${162+hi*42},105" fill="currentColor" opacity=".33"/>
 <path d="M10 105H314 M162 13V105" fill="none" stroke="currentColor" stroke-dasharray="4 3"/>
 <polyline points="${line(-3.6,3.6)}" stroke="currentColor" stroke-width="2.7" fill="none"/>
 ${[-2,-1,0,1,2].map(n=>`<text x="${162+42*n}" y="124" text-anchor="middle">${80+10*n}</text>`).join("")}
 <line x1="${i?204:78}" x2="${i?204:78}" y1="32" y2="105" stroke="var(--ink)" stroke-width="1.6"/></svg>
 ${calc(i?"z = (90 − 80) ÷ 10 = 1":"z = (60 − 80) ÷ 10 = −2")}
 <p>${[["60 على بُعد انحرافين شمال المتوسط. المطلوب نص المنحنى اليمين ومعاه المساحة من 60 لـ 80.","عايزين النص الشمال كله ومعاه الجزء من 80 لـ 90.","المطلوب من النص لحد 90 بالضبط. ده الرقم اللي في الجدول.","من النص اليمين اطرحي المساحة بين 80 و90."],["الجزء الصغير على شمال 60 مساحته 0.0228. اطرحيه من الواحد.","الجدول مديكي كل اللي على شمال 90، وده المطلوب.","خدي كل اللي على شمال 90 واطرحي اللي على شمال 80.","اطرحي مساحة الشمال لحد 90 من الواحد."]][t][i]}</p>
 ${calc("P ≈ "+area)}${hint("عند صفر شوفي أول خانة. لو 0.0000، الجدول من المتوسط. لو 0.5000، راجعي العنوان عشان تميّزي التراكمي الأيسر عن جدول الذيل الأيمن.")}`;
});

lab("ci","نفس المتوسط، عيّنة أكبر","عيّنة عشوائية مستقلة من مجتمع طبيعي انحرافه معلوم ويساوي 12. هنثبّت متوسط العيّنة عند 100 ونحسب فترة ثقة 95%.",[["حجم العيّنة","9","36","144"]],([i])=>{
 const n=[9,36,144][i],se=12/Math.sqrt(n),m=1.96*se;
 return calc(`SE = 12 ÷ √${n} = ${se}`)+calc(`1.96 × ${se} = ${m}`)+
 `<div class="lx-interval" dir="ltr"><i style="width:${m*10}%"></i></div>`+
 calc(`[ ${num(100-m)} , 100 , ${num(100+m)} ]`.replace(", 100 ,",",") )+
 hint(`بنطرح الهامش ${math(m)} من 100 وبنجمعه عليها. كل ما حجم العيّنة يتضاعف أربع مرات، عرض الفترة يقل للنص مع ثبات باقي القيم.`);
});
lab("test","ناخد قرار إزاي؟","هنختبر فرض إن متوسط وزن العلبة 100 جرام، مقابل إنه مختلف. مستوى الدلالة 5%.",[["القيمة الاحتمالية","0.03","0.05","0.08"]],([i])=>{
 const value=[.03,.05,.08][i];
 return `<div class="lx-test" dir="ltr"><i style="left:${value*1000}%"></i></div><div class="lx-between" dir="ltr"><span>0</span><b>α = 0.05</b><span>0.10</span></div>`+
 calc(`${value} ${["<","=",">"][i]} 0.05`)+hint(i===2?"مش هنرفض فرض العدم. الدليل الحالي ما يكفيش نقول إن المتوسط مختلف.":"هنرفض فرض العدم. القيمة الاحتمالية أصغر من أو تساوي مستوى الدلالة، فالدليل كفاية عند المستوى ده.")+
 `<details class="lx-why"><summary>إمتى القرار يبقى خطأ؟</summary><p>النوع الأول إننا نرفض فرض العدم وهو صحيح. النوع التاني إننا ما نرفضوش وهو في الحقيقة غلط.</p></details>`;
});
lab("correl","بيرسون ولا سبيرمان؟","لو معاكي قيم رقمية شوفي اتجاه النقط. لو معاكي ترتيب، قارني رتبة نفس الشخص في القايمتين.",[["نوع البيانات","قيم بتزيد مع بعض","قيم عكس بعض","ترتيب 6 طلبة"]],([i])=>{
 if(i===2){
  const a="EACFDB",b="DBCEFA", rows=[...a].map((id,j)=>{const x=id.charCodeAt(0)-64,y=b.charCodeAt(j)-64;return [j+1,x,y,x-y,(x-y)**2];});
  return `<p>كل عمود في السطرين بتاع نفس الطالب. عندنا ست تقديرات مختلفة في كل مادة. نحوّل الحروف لرتب بنفس الاتجاه في المادتين، من A رتبته 1 لحد F رتبته 6.</p>${calc("E A C F D B\nD B C E F A")}
  ${bands(["الطالب","رتبة 1","رتبة 2","الفرق","مربّعه"],rows)}
  <p>مثلًا الطالب الخامس تقديره D في الأولى وF في التانية. الفرق 4 ناقص 6 يساوي سالب 2، ومربّعه 4. مجموع العمود الأخير 8.</p>
  ${calc(`Σd² = ${sum(rows.map(r=>r[4]))}`)}${calc(`rₛ = 1 − (6 × ${sum(rows.map(r=>r[4]))}) / (6 × 35) ≈ ${num(1-sum(rows.map(r=>r[4]))/35)}`)}${hint("العلاقة طردية. استخدمنا 35 لأن مربع عدد الطلبة ناقص واحد بيساوي 36 ناقص 1. الصيغة المختصرة دي للرتب من غير تعادل.")}`;
 }
 return `<svg class="lx-svg" viewBox="0 0 270 146" role="img" direction="ltr" aria-label="خمس نقاط على خط ${i?'هابط':'صاعد'}"><path d="M20 10V125H255" fill="none" stroke="currentColor"/><path d="M50 ${i?20:104}L230 ${i?104:20}" stroke="currentColor" stroke-dasharray="4 4"/>${[1,2,3,4,5].map(x=>`<circle cx="${5+45*x}" cy="${i?21*x-1:125-21*x}" r="5" fill="currentColor"/><text text-anchor="middle" x="${5+45*x}" y="142">${x}</text><text x="8" y="${i?21*x+3:129-21*x}" text-anchor="middle">${i?12-2*x:2*x}</text>`).join("")}</svg>
 ${calc(i?"y = 12 − 2x     r = −1":"y = 2x     r = +1")}
 ${hint(i?"كل خطوة يمين بتنزل ص درجتين. الخط الهابط التام معناه ارتباط سالب تام.":"الميل 2 لأن كل خطوة يمين بتطلّعنا درجتين. الارتباط 1 لأن كل النقط على خط صاعد بالضبط.")}`;
});
Object.assign(labs,BondqSteps.labs);
lab("margin","جزء معفى وجزء خاضع","شرائح افتراضية للتدريب. أول 1000 جنيه معفاة، والباقي عليه 10%.",[["الدخل","900","1000","1300","2000"]],([i])=>{
 const x=[900,1000,1300,2000][i],extra=Math.max(x-1000,0);
 return bar(x-extra,extra,x)+`<p>المعفى ${x-extra} جنيه، والخاضع ${extra} جنيه.</p>`+calc(`${extra} × 10% = ${extra/10}`)+hint(extra?"حسبنا 10% من الجزء اللي زاد عن الإعفاء بس.":"الدخل كله لسه جوه حد الإعفاء.");
});
lab("gap","مين أكبر، الإيراد ولا الإنفاق؟","الإيرادات ثابتة عند 80 مليون. غيّري النفقات وشوفي الفرق.",[["النفقات","95","80","65"]],([i])=>{
 const v=[95,80,65][i];
 return "الإيرادات "+80+bar(80,0,100)+"النفقات "+v+bar(v,0,100)+calc(`80 − ${v} = ${80-v}`)+hint(["الرصيد سالب، يبقى عندنا عجز 15 مليون.","اللي دخل قد اللي خرج. الموازنة متوازنة.","فاض 15 مليون من الإيرادات. ده فائض."][i]);
});
lab("ale","خسارة مرة وخسارة سنة","قيمة الجهاز 1500 جنيه، وكل عطل بيكلّف 20% من قيمته.",[["متوسط تكرار العطل","مرة كل سنتين","مرة في السنة","مرتين في السنة"]],([i])=>{
 const f=[.5,1,2][i];
 return calc("SLE = 1500 × 0.2 = 300")+calc(`ALE = 300 × ${f} = ${300*f}`)+bar(300*f,0,600)+hint(i?"خسارة المرة ثابتة. تقدير السنة بيتغيّر مع عدد المرات المتوقع.":"مرة كل سنتين يعني في المتوسط نص مرة في السنة. ده تقدير على المدى الطويل.");
});
lab("stock","طلب واحد في نظامين","باقي قطعة واحدة. الفرع باعها حالًا. إيه اللي هيشوفه عميل الموقع؟",[["المخزون","ملفات منفصلة من غير تحديث","رصيد موحّد بتحديث فوري"]],([i])=>
 bands(["قبل البيع","بعده في الفرع","بعده أونلاين"],[[1,0,i?0:1]])+hint(i?"الاتنين شايفين صفر. الموقع وقف البيع لحد التوريد.":"الموقع لسه شايف قطعة وممكن يقبل طلب مش هنقدر ننفّذه. المشكلة في تأخر المعلومة بين القناتين."));
lab("return","مين رجع يجرب تاني؟","عندنا 10 مستخدمين جرّبوا النسخة الأولى. كل رقم بيمثّل شخص، والمحدد رجع خلال أسبوع.",[["رجعوا","3 أشخاص","6 أشخاص","8 أشخاص"]],([i])=>{
 const n=[3,6,8][i];
 return `<div class="lx-users" dir="ltr">${pieces(10,n)}</div>`+calc(`${n} ÷ 10 × 100 = ${n*10}%`)+hint("بنقارن بنفس المجموعة اللي بدأت، والزيارات المتكررة لنفس الشخص ما بنعدّهاش كأشخاص جدد.");
});

lab("order","هل الترتيب بيفرق؟","عندنا 3 طلبة أ، ب، ج وهنختار اتنين. جرّبي تغيّري أدوارهم.",[["المهمة","عضوين في فريق","رئيس ونائب"]],([i])=>{
 const pairs=["أ ب","أ ج","ب ج","ب أ","ج أ","ج ب"];
 return `<div class="lx-pairs">${pairs.slice(0,i?6:3).map(v=>`<div class="lx-hit">${v}</div>`).join("")}</div>`+calc(i?"3 × 2 = 6":"(3 × 2) ÷ 2 = 3")+hint(i?"أ رئيس وب نائب مختلفة عن ب رئيس وأ نائب. دي تباديل.":"أ وب هما نفس الفريق ب وأ. قسمنا على 2 عشان شيلنا التكرار. دي توافيق.");
});
lab("binom","فرص النجاح","3 محاولات مستقلة وفرصة النجاح في كل مرة نص. عدد النجاحات ممكن يبقى من 0 لـ 3.",[["المطلوب","نجاح واحد","نجاح على الأقل","التباين"]],([i])=>
 `<div class="lx-columns" dir="ltr">${[1,3,3,1].map((n,j)=>`<div><strong>${n}/8</strong><i style="height:${n*27}px;opacity:${i===2||i===1&&j>0||j===1?1:.25}"></i>${j}</div>`).join("")}</div>`+calc(["3 / 8 = 0.375","1 − 1/8 = 0.875","3 × 0.5 × 0.5 = 0.75"][i])+hint(["النجاح ممكن يكون في المحاولة الأولى أو التانية أو التالتة. باقي المحاولات فشل.","الاحتمال الوحيد اللي هنشيله هو الفشل في التلات محاولات.","بنضرب عدد المحاولات في احتمال النجاح ثم في احتمال الفشل. المتوسط وحده هو 1.5."][i]));
lab("time","وقت تنفيذ الطلب","كان الطلب بياخد 100 دقيقة. قلّلنا وقت الانتظار بين الأقسام.",[["بعد التغيير","80 دقيقة","60 دقيقة","45 دقيقة"]],([i])=>{
 const x=[80,60,45][i];return bar(x,100-x,100)+`<p>وقت التنفيذ ${x} دقيقة، والوقت اللي وفّرناه ${100-x} دقيقة.</p>`+calc(`(100 − ${x}) ÷ 100 × 100 = ${100-x}%`)+hint("بنقسم الوقت اللي وفّرناه على الوقت القديم لأنه نقطة البداية.");
});
lab("rate","من الزيارة للطلب","كل مية زيارة جابوا 5 طلبات. شوفي إيه اللي بيحصل للمعدل لما عدد الزيارات والطلبات يتغيّر.",[["الزيارات والطلبات","100 و5","200 و10","200 و15"]],([i])=>{
 const v=[100,200,200][i],o=[5,10,15][i];return bar(o,0,v)+calc(`${o} ÷ ${v} × 100 = ${o/v*100}%`)+hint(i===2?"الزيارات ثابتة مقارنة بالحالة التانية والطلبات زادت، فالمعدل ارتفع.":"أول حالتين عندهم نفس المعدل. عدد الطلبات اتضاعف ومعاه الزيارات كمان.");
});
const byUnit={
 "stats-1":["spread","average"],"stats-2":["dice","coin","order"],"stats-3":["draw","bayes"],
 "stats-4":["discrete","binom","poisson"],"stats-5":["normal"],"stats-6":["ci"],"stats-7":["test"],"stats-8":["correl"],
 "eb-6":["types","loop","bill"],"eb-7":["cart"],"pf-4":["margin"],"pf-5":["gap"],"risk-9":["ale"],
 "eis-3":["stock"],"eis-5":["stock"],"iti-4":["return"],"eis-4":["time"],"eb-4":["rate"]
};
const forFamily={
 "samplevar-v5":"spread",mean:"average","range-v5":"average",choose:"order","perm-v5":"order",
 "without-v5":"draw","bayes-v5":"bayes","atleast-v5":"binom",binomial:"binom","poisson-v5":"poisson",
 normal:"normal","negativez-v5":"normal",se:"ci","confidence-v5":"ci",hypothesis:"test",
 budget:"gap",tax:"margin",ale:"ale",conversion:"rate",retention:"return",process:"time"
};
const forStep={stats:[null,"average","spread","dice","draw","binom","normal","ci","test","correl"],js:[null,null,null,"types",null,"cart","bill","loop",null,"loop","types",null,null]};
// Unscored questions and interactive examples use their own state, never the exam record.
function askUrl(message){
 // Isolate formulas inside Arabic WhatsApp lines, especially plus, quotes and comparisons.
 const safe=(message.toWellFormed?.()??message).replace(/[\x20-\x7e×÷−→]+/g,part=>{
  if(!/[=+*<>÷×]|Number\(|\[\d/.test(part))return part;
  return part.replace(/^( *)(.+?)( *)$/,(_,before,formula,after)=>before+"\u2066"+formula+"\u2069"+after);
 });
 return "https://wa.me/201273755316?text="+encodeURIComponent(safe);
}
function ask(message,label="اسألي بابا"){
 return '<div class="lx-ask"><a class="button" href="'+e(askUrl(message))+'" target="_blank" rel="noopener noreferrer">'+e(label)+'</a>'+
  '<button type="button" data-copy-question>انسخي السؤال</button><small role="status">هتراجعي الرسالة في واتساب قبل ما تبعتيها.</small></div>';
}
function updateAsk(box,msg){
 const link=box.querySelector(".lx-ask a");
 if(!link)return;
 link.setAttribute("href",askUrl(msg));
 const area=link.parentElement;
 area.querySelector("textarea")?.remove();
 area.querySelector("small").textContent="هتراجعي الرسالة في واتساب قبل ما تبعتيها.";
}
async function copyQuestion(btn){
 const area=btn.closest(".lx-ask"),output=area.querySelector("small");
 const text=new URL(area.querySelector("a").getAttribute("href")).searchParams.get("text");
 area.querySelector("textarea")?.remove();
 try{
  await navigator.clipboard.writeText(text);
  output.textContent="اتنسخت الرسالة. افتحي المحادثة والصقيها هناك.";
 }catch{
  const field=document.createElement("textarea");
  field.readOnly=true;field.value=text;field.setAttribute("aria-label","نص السؤال للنسخ");
  area.append(field);field.focus();field.select();
  output.textContent="اضغطي مطول على الرسالة واختاري نسخ.";
 }
}
function labMessage(key,s,options){
 const l=labs[key];
 const bits=l.sets.map(([title,...opts],i)=>title+" · "+(key==="spread"&&i===0?valueSets(options)[s[i]].join("، "):opts[s[i]]));
 const box=document.createElement("div");
 box.innerHTML=l.render(s,options);
 const detail=[...box.querySelectorAll(".js-block,.js-result,.js-why,.lx-calc,.lx-note")].map(el=>
  el.classList.contains("js-result")?el.firstChild.textContent+" "+el.lastChild.textContent:el.textContent).join("\n");
 return ["يا بابا، وقفت في تجربة «"+l.title+"».",l.caption,key==="loop"?"prices = [20, 15, 5]":null,...bits,detail.slice(0,520),"ممكن تشرحلي الخطوة دي؟"].filter(Boolean).join("\n\n");
}
function stepper(key,v){
 const [, ...labels]=labs[key].sets[0],end=labels.length-1;
 return '<div class="js-next"><button type="button" data-move="-1" '+(v===0?"disabled":"")+'>رجوع</button><button type="button" class="primary" data-move="'+(v===end?-end:1)+'">'+
 (v===end?"من الأول":v===end-1?"ليه وقفنا؟":"ضيفي "+labels[v+1])+'</button></div>';
}
function visual(key,options=[]){
 if(!has(labs,key))return "";
 const l=labs[key],s=l.sets.map(()=>0);
 const controls=l.stepper?"":l.sets.map(([title,...opts],i)=>
  '<div role="group" aria-label="'+e(title)+'" class="lx-choices"><b>'+e(title)+'</b>'+
  opts.map((v,j)=>'<button type="button" data-set="'+i+'" data-pick="'+j+'" aria-pressed="'+(j===0)+'">'+e(key==="spread"&&i===0?valueSets(options)[j].join("، "):v)+'</button>').join("")+'</div>').join("");
 return '<section class="lx-demo" data-lab="'+key+'" data-step="0" data-values="'+e(options.join(","))+'">'+
 '<h3>'+e(l.title)+'</h3><p>'+e(l.caption)+'</p>'+controls+
 '<div class="lx-result" aria-live="polite" aria-atomic="true">'+l.render(s,options)+'</div>'+
 (l.stepper?stepper(key,0):"")+(l.more?.()||"")+ask(labMessage(key,s,options))+'</section>';
}
const fold=(key,opts=[])=>has(labs,key)?'<details class="lx-fold"><summary>جربي بنفسك · '+e(labs[key].title)+'</summary>'+visual(key,opts)+'</details>':"";
const digits=q=>(q.q.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
function forQuestion(q){
 const trace=q.id.startsWith("js-trace-")?Number(q.id.split("-").at(-1)):0;
 const key=forFamily[q.family]||([7,8,31].includes(trace)||q.skill==="to-number"||q.id==="lesson-quiz-eb-6"?"types":
  [19,20,21,24,25,26,29].includes(trace)||q.skill==="loop-total"?"loop":[13,16,17].includes(trace)||q.skill==="cart"?"cart":null);
 return fold(key,key==="spread"?digits(q).slice(0,3):[]);
}
function questionMessage(id,chosen){
 const [q,right,other,why]=cases[id];
 const u=units.find(x=>x.id===id)||units.find(x=>x.id==="eb-6");
 const subject=subjects.find(x=>x.id===u?.sid);
 const title=(id==="loop-check"?"تجميع الأسعار":id==="bill-check"?"حساب الخصم":u?.title);
 return ["يا بابا، محتاجة أفهم السؤال ده.",[subject?.title,title].filter(Boolean).join(" · "),q,
  chosen===undefined?"لسه مش عارفة أختار بين «"+right+"» و«"+other+"».":"اخترت «"+(chosen?other:right)+"».\nالشرح اللي ظهر لي\n"+why].join("\n\n");
}
function check(id){
 if(!has(cases,id))return "";
 const [q,right,other]=cases[id],format=["eb-6","loop-check","bill-check"].includes(id)?BondqSteps.inline:rich;
 return '<section class="lx-check" data-case="'+id+'"><small class="eyebrow">جربي من غير درجات</small><h3>'+format(q)+'</h3><div class="lx-choices">'+
 (q.length%2?[1,0]:[0,1]).map(i=>'<button type="button" data-check="'+i+'" aria-pressed="false">'+format(i?other:right)+'</button>').join("")+
 '</div><div class="lx-reason" role="status"></div>'+ask(questionMessage(id))+'</section>';
}
const topics=[["types","نص ولا رقم؟","eb-6"],["loop","جمع الأسعار","loop-check"],["bill","الخصم","bill-check"]];
function course(){
 return '<div class="js-course"><div class="js-topics" role="group" aria-label="اختاري فكرة">'+
 topics.map(([,name],i)=>'<button type="button" data-topic="'+i+'" aria-pressed="'+(i===0)+'">'+name+'</button>').join("")+'</div>'+
 topics.map(([key,,id],i)=>'<div class="js-part" '+(i?"hidden":"")+'><div class="js-stage">'+visual(key)+'</div>'+BondqNumbers.demo(['text','loop','checkout'][i],i===2?[3,100,0]:null)+check(id)+
 (i+1<topics.length?'<button type="button" data-next-topic="'+(i+1)+'" class="button primary">كملي مع '+topics[i+1][1]+' ←</button>':'<a href="#/cart-lab" class="button primary">جربي تحسبي فاتورة بنفسك</a>')+'</div>').join("")+'</div>';
}
document.addEventListener("click",event=>{
 const b=event.target.closest("button[data-pick],button[data-check],button[data-move],button[data-topic],button[data-next-topic],button[data-copy-question]");if(!b)return;
 if(b.hasAttribute("data-copy-question"))return void copyQuestion(b);
 if(b.hasAttribute("data-topic")||b.hasAttribute("data-next-topic")){
  const group=b.closest(".js-course"),i=Number(b.dataset.topic??b.dataset.nextTopic);
  const buttons=group.querySelectorAll("[data-topic]");
  buttons.forEach((el,j)=>el.setAttribute("aria-pressed",String(j===i)));
  group.querySelectorAll(".js-part").forEach((el,j)=>el.hidden=i!==j);
  if(b.hasAttribute("data-next-topic")){buttons[i].focus({preventScroll:true});group.scrollIntoView({block:"start"});}
  return;
 }
 const box=b.closest(".lx-demo,.lx-check");if(!box)return;
 if(b.hasAttribute("data-move")){
  const key=box.dataset.lab,v=Number(box.dataset.step)+Number(b.dataset.move);
  if(v<0||v>=labs[key].sets[0].length-1)return;
  box.dataset.step=v;
  box.querySelector(".lx-result").innerHTML=labs[key].render([v]);
  box.querySelector(".js-next").outerHTML=stepper(key,v);
  const controls=box.querySelectorAll("[data-move]");
  controls[b.dataset.move==="-1"&&v?0:1].focus({preventScroll:true});
  updateAsk(box,labMessage(key,[v],[]));return;
 }
 b.parentElement.querySelectorAll("button").forEach(el=>el.setAttribute("aria-pressed",String(el===b)));
 if(b.hasAttribute("data-check")){
  const id=box.dataset.case,[,answer,,why]=cases[id],right=b.dataset.check==="0";
  const format=["eb-6","loop-check","bill-check"].includes(id)?BondqSteps.inline:rich;
  const start=right?"✓ إجابتك صح. ":"✗ إجابتك غلط. الصح «"+format(answer)+"». ";
  box.querySelectorAll("[data-check]").forEach(z=>{z.classList.toggle("correct",z.dataset.check==="0");z.classList.toggle("wrong",z===b&&!right);});
  box.querySelector(".lx-reason").innerHTML='<p><b class="'+(right?"good":"bad")+'">'+start+'</b>'+format(why)+'</p>';
  updateAsk(box,questionMessage(id,Number(b.dataset.check)));BondqPlay.showIfNeeded(box.querySelector(".lx-reason"));return;
 }
 const state=[...box.querySelectorAll('[data-pick][aria-pressed="true"]')].map(el=>Number(el.dataset.pick));
 const nums=box.dataset.values?box.dataset.values.split(",").map(Number):[];
 box.querySelector(".lx-result").innerHTML=labs[box.dataset.lab].render(state,nums);
 updateAsk(box,labMessage(box.dataset.lab,state,nums));
});
let subjects=[],units=[];
function setup(data){subjects=data;units=subjects.flatMap(s=>s.units);}
function menuLink(id,featured=false){
 const u=units.find(x=>x.id===id),s=subjects.find(y=>y.units.includes(u));
 return `<a href="#/examples/${id}">${featured?'<small class="bp-source">'+e(s.title)+'</small>':""}<span>${e(featured?BondqPlay.title(id):u.title)}</span><small>${e(featured?u.title:BondqPlay.title(id))} ←</small></a>`;
}
function page(id){
 const u=units.find(x=>x.id===id),s=subjects.find(x=>x.units.includes(u));
 if(!u||!has(cases,id))return `<div class="lx-index"><a class="crumb" href="#/">الرئيسية ←</a><h1>جرّبي بنفسك</h1><p>اختاري موقف وبدلي قرارك، أو اكتبي أرقام من عندك وشوفي اللي هيتغير. التجارب هنا من غير درجات. لو عندك محاولة مفتوحة هتفضل محفوظة.</p><div class="row"><a class="button primary" href="#/finals">جربي امتحان بتصحيح فوري</a><a class="button" href="#/practice/all">كملي تدريبك</a></div><h2>ابدئي بتجربة من أي مادة</h2><div class="lx-quick">${["risk-2","stats-1","eb-6","pf-4","eis-4","iti-4"].map(id=>menuLink(id,true)).join("")}</div><h2>كل الدروس</h2><p>دوسي على اسم المادة، واختاري الدرس اللي واقفة عنده.</p>${[...subjects].sort((a,b)=>Number(b.id==="stats")-Number(a.id==="stats")).map(s=>`<details class="card section"><summary>${e(s.title)} · ${s.units.length}</summary><div class="lx-list">${s.units.map(x=>menuLink(x.id)).join("")}</div></details>`).join("")}</div>`;
 if(id==="eb-6")return `<div class="lx-page"><a class="crumb" href="#/examples">كل التجارب ←</a><h1>جربي الكود من غير ما تكتبيه</h1><div class="card section">${course()}</div><div class="row section"><a class="button" href="#/s/eb/u/eb-6">الدرس كامل</a><a class="button" href="#/foundation/js">تأسيس البرمجة</a></div></div>`;
 const keys=byUnit[id]||[];
 return `<div class="lx-page"><a class="crumb" href="#/examples">كل التجارب والأسئلة ←</a><h1>${e(u.title)}</h1>
 <div class="card section bp-main">${BondqPlay.example(id)}${keys.map(k=>fold(k)).join("")}</div>
 <div class="row section"><a class="button primary" href="#/examples">تجارب كل المواد</a><a class="button" href="#/finals/${s.id}">محاكاة الامتحان</a></div>
 <div class="card section">${check(id)}</div><div class="row section"><a class="button primary" href="#/s/${s.id}/u/${id}">ارجعي للدرس</a><a class="button" href="#/examples/${s.units[(s.units.indexOf(u)+1)%s.units.length].id}">تجربة تانية في نفس المادة ←</a></div></div>`;
}
function augment(seg){
 if(seg[0]==="s"&&seg[2]==="u"&&has(cases,seg[3])){
  const el=document.querySelector("#main .card.example"),id=seg[3];
  if(id==="eb-6"){el?.insertAdjacentHTML("beforeend",course());return;}
  el?.insertAdjacentHTML("beforeend",(byUnit[id]||[]).map(k=>fold(k)).join("")+`<details class="lx-fold"><summary>فهمتِ الفكرة؟ اختبريها في موقف تاني</summary>${check(id)}</details>`);
 }
}

// Turn each numeric problem into a second explanation using its own numbers.
function tutor(q,raw){
 const [a,b,c,d]=digits(q),pick=raw==null?"":String(q.choices?.[Number(raw)]??""),wrong=pick&&Number(raw)!==q.answer;
 const msg=(s)=>wrong?`اختيارك ${pick}. ${s}`:s;
 switch(q.family){
 case "samplevar-v5":{
  const mean=(a+b+c)/3,dx=[a,b,c].map(v=>v-mean),ss=sum(dx.map(v=>v*v));
  const clue=wrong&&Number(pick)===Number(num(ss/3))?"إنتِ حسبتي تباين المجتمع صح. السؤال هنا طالب تباين العيّنة.":wrong&&Number(pick)===ss?"وصلتي لمجموع المربعات. فاضل القسمة.":"دَوّري على كلمة «العيّنة» في السؤال.";
  return msg(`${clue} المتوسط ${mean}، والفروق ${dx.join("، ")}. بعد التربيع مجموعهم ${ss}. لو التلاتة كل المجتمع هنقسم على 3 فيطلع ${num(ss/3)}. هنا التلاتة عيّنة، عدد القيم ناقص واحد يساوي 2. نقسم على 2 فيطلع ${num(ss/2)}.`);
 }
 case "mean":return `تخيّلي إننا بنوزّع الدرجات بالتساوي. خدي ${c-b} من ${c} وحطّيهم على ${a}. بقت التلات درجات ${b}. ده المتوسط، لأننا وزّعنا نفس المجموع بالتساوي.`;
 case "range-v5":return `تخيّلي مسطرة. البداية عند ${a} والنهاية عند ${c}. المسافة بينهم ${c-a}. الرقم اللي في النص ممكن يتغيّر من غير ما يغيّر المدى.`;
 case "choose":return msg(`اختاري أول شخص من ${a} والتاني من ${a-1}. كده عدّينا كل فريق مرتين، مرة بكل ترتيب. اقسمي ${a*(a-1)} على 2 لأن دور الشخصين واحد.`);
 case "perm-v5":return `عندنا ${a} اختيارات للرئيس. لكل واحد فيهم فيه ${a-1} اختيارات للنائب. ما نقسمش على 2 لأن تبديل الرئيس والنائب بيطلع نتيجة مختلفة.`;
 case "union-v5":return `لو جمعنا الاحتمالين يبقى معانا ${num(a+b)}. الجزء المشترك ${c} اتحسب مرتين. نشيل نسخة واحدة منه فيتبقى ${num(a+b-c)}.`;
 case "conditional":return `الكلمة المهمة «مدفوع». هنركّز بس على الـ ${a} طلب المدفوعين، ونشوف منهم كام وصل في المعاد. هنقسم ${b} على ${a}. الباقي، وعدده ${a-b}، هو اللي اتأخر.`;
 case "without-v5":return msg(`كان عندنا ${a+b} كرات. أول حمرا خرجت وما رجعتش. فضِل ${a-1} حمرا و${b} زرقا. يبقى اللون المطلوب عدده ${a-1} وإجمالي الكرات دلوقتي ${a+b-1}.`);
 case "bayes-v5":return `افترضي 10000 قطعة. مصنع أ عمل ${100*a}، فيهم ${a*b} معيب. مصنع ب عمل ${100*(100-a)}، فيهم ${(100-a)*c} معيب. اختاروا قطعة معيبة فعلًا، فالمقام هو مجموع المعيب ${a*b+(100-a)*c} والبسط المعيب من ب بس.`;
 case "binomial":return `لو وقفنا عند ${a} × ${b} هنكون حسبنا المتوسط ${num(a*b)}. عشان التباين لازم نضرب كمان في فرصة الفشل، وهي ${num(1-b)}. الناتج ${num(a*b*(1-b))}.`;
 case "atleast-v5":return `«على الأقل» معناها إن مرة واحدة أو أكتر ينفعوا. الحالة الوحيدة المرفوضة إن كل الـ ${a} محاولات تفشل. احتمالها ${num((1-b)**a)} تقريبًا. اطرحي الاحتمال قبل التقريب من 1.`;
 case "poisson-v5":return `عايزين صفر أحداث. في قانون بواسون، لما العدد صفر، مضروب الصفر يساوي 1 ومعدل الحدوث أس صفر يساوي 1. فاضل بس نحسب exp(−${a}). لو طرحتي الناتج من 1 هتجيبي احتمال حدث واحد على الأقل.`;
 case "normal":case "negativez-v5":return msg(`حددي الإشارة قبل الحساب. ${c} ${c<a?"أقل من":"أكبر من"} ${a}، يبقى الإشارة ${c<a?"سالبة":"موجبة"}. المسافة ${Math.abs(c-a)}. كل انحراف معياري طوله ${b}، فالمسافة دي تساوي ${num(Math.abs(c-a)/b)} من وحدات الانحراف.`);
 case "se":return `الجذر على حجم العيّنة بس. جذر ${b} هو ${Math.sqrt(b)}. دلوقتي اقسمي الانحراف ${a} على ${Math.sqrt(b)}، فيطلع ${num(a/Math.sqrt(b))}. لو زوّدنا حجم العيّنة لأربع أمثاله، الخطأ هينزل للنص.`;
 case "confidence-v5":return `ركّزي على كلمة «هامش». مش محتاجين نستخدم المتوسط ${a} إلا لو مطلوب حدود الفترة. جذر ${c} هو ${Math.sqrt(c)}. الخطأ المعياري ${num(b/Math.sqrt(c))}، ولثقة ${d}% نضربه في 1.96.`;
 case "hypothesis":return `سيبي رقم التجربة. حوّلي القيمتين لنسب مئوية. القيمة الاحتمالية ${num(100*b)}% ومستوى الدلالة ${num(c*100)}%. ${b<=c?"الأولى أصغر من أو تساوي الحد، فنرفض فرض العدم.":"الأولى أكبر من الحد، فالدليل مش كفاية نرفض فرض العدم. ده ما يثبتش صحته."}`;
 case "regression":return `ابدئي بالجزء اللي بيتغيّر. كل وحدة من س بتضيف ${b}. عند ${c} وحدات ده يساوي ${b*c}. ضيفي الثابت ${a} مرة واحدة في الآخر، فيطلع ${a+b*c}.`;
 case "moving-v5":return `الـ ${a} الأولى بتقول عدد الفترات. المبيعات نفسها ${b} و${c} و${d}. مجموعهم ${b+c+d}. عشان نجيب متوسط الفترة الواحدة نقسم على ${a}.`;
 case "budget":return `دفعت الدولة ${b} مليون وكان معاها ${a} مليون إيرادات. محتاجة كام عشان تكمّل؟ الفرق ${b-a} مليون. العجز هنا بنعبّر عنه كمقدار موجب.`;
 case "tax":return `شِيلي الجزء المعفى الأول. من دخل ${c} فيه ${a} معفاة، فاضل ${c-a} بس. الضريبة ${b}% من الباقي، مش من الدخل كله.`;
 case "ale":return `خسارة المرة الواحدة ${b}% من ${a} يعني ${num(a*b/100)}. السنة فيها في المتوسط ${c} من المرّات. اضربي خسارة المرة في المعدل السنوي.`;
 case "cart":return `معاكي ${a} قطع والقطعة بـ ${b} جنيه. اضربي العدد في السعر يطلع ${a*b}. السؤال هنا مديكي خصم ${c}% من غير حد أدنى. قيمة الخصم ${num(a*b*c/100)} جنيه. اطرحيها من الحساب، هتدفعي ${num(a*b*(100-c)/100)} جنيه.`;
 case "conversion":return `من كل ${a} زيارة طلع ${b} طلب. نقسم الطلبات على الزيارات. السؤال بالمية، فنضرب في 100 قبل التقريب. النتيجة ${num(b/a*100)}%.`;
 case "retention":return `اللي رجعوا ${b}، واللي ما رجعوش ${a-b}. عايزين المجموعة الأولى من أصل ${a}. بعد القسمة نضرب في 100 عشان تبقى نسبة مئوية.`;
 case "process":return `وفّرنا ${a-b} دقيقة. السؤال عن اللي وفّرناه، فده اللي يتحط فوق. بنقارن بالوقت قبل التغيير، يبقى ${a} هو المقام. حوّلي الناتج لنسبة مئوية.`;
 default:return "";
 }
}
function plain(text){
 const symbols={times:"×",approx:"≈",cap:"∩",cup:"∪",mid:"|",leq:"≤",geq:"≥",emptyset:"∅",sigma:"σ",mu:"μ",sum:"Σ",left:"",right:"",quad:"  "};
 let s=String(text).replace(/الفرق كله في المقام الثاني: 10 بدل 9\./g,"مع الإرجاع يفضل العدد 10. من غير إرجاع يبقى 9، وكمان بينقص عدد كرات اللون اللي سحبناه.").replace(/\\([a-zA-Z]+)/g,(m,k)=>has(symbols,k)?symbols[k]:m);
 const group=v=>/^[\d.]+$|^[a-z]$/i.test(v)?v:"("+v+")";
 for(let i=0;i<6;i++)s=s.replace(/\\(frac|binom)\{([^{}]+)\}\{([^{}]+)\}/g,(_,k,a,b)=>k==="frac"?group(a)+"/"+group(b):"C("+a+", "+b+")").replace(/\\sqrt\{([^{}]*)\}/g,"√($1)").replace(/\^\{([^{}]*)\}/g,"^($1)").replace(/_\{([^{}]*)\}/g,"_$1");
 return s.replace(/\\([{}%])/g,"$1").replace(/\\[,;]/g," ").replace(/\*\*|\$\$?/g,"").replace(/^\s*> /gm,"").replace(/النوع الأول هو رفض فرض عدم صحيح\./g,"خطأ النوع الأول معناه إننا نرفض فرض العدم وهو صحيح.");
}
function rich(v){
 const x=String(v??"");
 // An isolated equation stays in one left-to-right context, even on narrow screens.
 if(x.includes("\u2066")&&x.includes("\u2069")){
  return x.split(/\u2066([^\u2066\u2069]*)\u2069/g).map((s,i)=>i%2?math(s):rich(s.replace(/[\u2066\u2069]/g,""))).join("");
 }
 if(x.includes("$")&&(/\\[a-z]+/.test(x)||/\$[^$]+\$/.test(x)))return x.split(/(\$\$[^$]*\$\$|\$[^$]*\$)/g).map(s=>s.startsWith("$")?math(plain(s)):e(plain(s))).join("").replace(/\n/g,"<br>");
 return x.split(/([A-Za-z0-9μσλΣα√βπ₀₁²³⁴+\-−=÷×%><≤≥≈()/.\s^_*∩∪|]+)/g).map((s,i)=>i%2&&/[A-Za-z0-9μσλΣα√]/.test(s)?s.replace(/^(\s*)([\s\S]*?)(\s*)$/,(_,l,m,r)=>l+math(m)+r):e(s)).join("").replace(/\n/g,"<br>");
}
function caseFor(id){
 if(!has(cases,id))return null;const [q,a,b,why]=cases[id];
 return {type:"mcq",id:"side-"+id,q,choices:[a,b],answer:0,a:why};
}
// A first nudge before revealing the answer in each lesson.
const tips={
 eis:[
 "هو سجّل بيع واحد دلوقتي ولا لخّص مبيعات الأسبوع؟ التقطي كلمة «سجّل».",
 "عدّي الإدارات اللي الطلب عدّى عليها لحد ما وصل للعميل.",
 "الاتنين بيوصفوا نفس العميل. لو اتصلنا بيه، أنهي رقم نعتمد عليه؟",
 "الساعة هنا اشتغلت قبل التسليم وفضِلت ماشية بين الإدارات. القياس بيشمل مين؟",
 "تخيّلي إن كل رصيد المخزن القديم كان غلط. إيه اللي هيحصل لو نقلناه زي ما هو؟",
 "كلمة «شكوى» ووجود تاريخ مكالمات بيوجّهوكي لنظام بيتابع علاقة الشركة بالعميل."
 ],
 pf:[
 "اختاري أفضل حاجة كنتِ هتعمليها لو ما اخترتيش البديل الحالي. قيمتها هي اللي بندوّر عليها.",
 "فكّري في حاجة الكل بيستفيد منها، وصعب تستبعدي حد من منفعتها.",
 "الدولة أخدت سلعة أو خدمة مباشرة قدّام المبلغ، ولا الفلوس انتقلت للمستفيد؟",
 "قسّمي الـ 2500 لتلات أجزاء. أول ألف معفاة، احسبي 10% من الألف التانية و20% من الـ 500 الباقية.",
 "ابدئي بالإيرادات واطرحي النفقات. لو الرصيد سالب، اختاري العجز بمقدار الفرق."
 ],
 iti:[
 "الفكرة خرجت من الورق واتجرّبت فعلًا؟ ركّزي على الفرق بين الفكرة وتطبيقها.",
 "تحديد السبب مرحلة، واستخدام الفهم لاختيار تصرّف مناسب مرحلة بعدها.",
 "المنتج ممكن يفضل هو هو. إيه اللي اتغيّر في طريقة دخول الفلوس للشركة؟",
 "فكّري في أهم افتراض محتاجين نختبره قبل ما ندفع تكلفة كل المزايا.",
 "اتغيّرت طريقة الشغل ولا بس الوسيط اللي بنحفظ فيه الورق؟",
 "فيه جهاز ملموس متصل بالإنترنت وبيبعت قراءات للنظام. دوري على المصطلح اللي بيوصف ده.",
 "اسألي نفسك مين يملك القرار، ومين مسؤول لو حصل خطأ، ومين بيراجع.",
 "التقييم تقدير لقيمة الشركة. الربح بيتحسب بطرح التكاليف من الإيرادات خلال فترة."
 ],
 risk:[
 "الدرجات اتغيّرت، ما اتسرّبتش. أي خاصية هدفها إن المعلومة تفضل سليمة؟",
 "فكّري في الجهاز اللي بيدي وقت نحفظ فيه الشغل لما مصدر الطاقة الأساسي يقف.",
 "إخفاء حاجة من الشاشة بيغيّر شكلها. مين المفروض يتأكد من صلاحية كل طلب؟",
 "حددي المهمة المطلوبة الأول، وبعدها اسألي إيه أقل صلاحية تكفيها.",
 "بانتهاء دوره في الشركة انتهت حاجته للوصول لأنظمتها.",
 "ركّزي على فعل «ينبّه». الحرف D في اسم النظام المقصود معناه Detection.",
 "التأكد من صاحب التوقيع وسلامة الرسالة هدف، ومنع الآخرين من قراءتها هدف تاني.",
 "السياسة بتحدد المطلوب، والورقة هنا بتشرح التنفيذ خطوة بخطوة.",
 "دي درجة على مقياس، مش مبلغ سنوي. اضربي درجة الاحتمال في درجة الأثر.",
 "العطل حصل بالفعل، وإحنا بنرجّع الملفات لحالتها السليمة. حددي توقيت الإجراء.",
 "بنقيس قد إيه من البيانات ممكن نفقدها قبل العطل، ولا هنستنى قد إيه بعده لحد التشغيل؟",
 "لو ميعاد المراجعة فات، مين هنتابع معاه تنفيذ الخطة؟"
 ],
 stats:[
 "رتّبي من الصغير للكبير. اشطبي أول رقم وآخر رقم وشوفي إيه اللي فضِل في النص.",
 "عندنا 5 اختيارات للأول و4 للتاني. كل اتنين اتعدّوا مرتين لأن الترتيب مش مهم.",
 "التنافي معناه التقاطع صفر. للاستقلال لازم التقاطع يساوي حاصل ضرب الاحتمالين. ينفع حاصل ضرب عددين موجبين يبقى صفر؟",
 "المطلوب المتوسط. اضربي عدد المحاولات في فرصة النجاح بس. عامل احتمال الفشل بنحتاجه في التباين.",
 "اطرحي المتوسط من القيمة الأول. لو الاتنين متساويين، البسط بيساوي كام؟",
 "لو الحجم زاد من 25 لـ 100، الجذر زاد من 5 لـ 10. الانحراف بيتقسم على الجذر.",
 "قارني 3% بـ 5%. لو القيمة الاحتمالية أصغر من أو تساوي مستوى الدلالة، بنرفض فرض العدم.",
 "الإشارة السالبة بتحدّد الاتجاه. عشان تعرفي القوة بصّي على قرب 0.9 من الواحد."
 ],
 eb:[
 "حددي البائع والمشتري. المورّد شركة والمتجر كمان شركة.",
 "إيه مصدر التغيير اللي أجبر الشركة تتحرك؟ أداة جديدة ولا قانون ولا سلوك عميل؟",
 "المنصة بتحصّل مقابل مع كل طلب، حتى لو مفيش اشتراك شهري.",
 "قسمّي عدد اللي اشتروا على عدد الزيارات، وبعدها اضربي في 100 عشان تحوّلي النتيجة لنسبة مئوية.",
 "العميل عرف كل اللي هيدفعه قبل ما يوافق. إيه تأثير ده على ثقته في المتجر؟",
 "شايفة العلامتين حوالين '2'؟ دي كتابة، عشان كده 3 هتتكتب جنبها فتظهر '23'. لو شيلنا العلامتين هنجمع رقمين فيطلع 5.",
 "المطلوب إظهار الحروف زي ما هي، حتى لو فيها علامات شكلها زي وسوم الصفحة. دوري على الخاصية اللي بتتعامل مع المحتوى كنص."
 ]
};
function tip(id){
 const [key,n]=id.split("-");
 return tips[key]?.[Number(n)-1]||"";
}
const codeCases=[
 ["let x = 8; x = 2; x = 7;","7","2","آخر إسناد قبل قراءة x هو اللي بيحدد قيمتها."],
 ["let n = 3; n = n * 2;","6","3","استخدمي القيمة القديمة في الضرب واحفظي الناتج في n."],
 ["let x = 5; let y = x; x = 9;","5","9","y خدت نسخة من الرقم 5. تغيير x بعد كده ما غيّرش y."],
 ["const cost = 4; cost = 8;","خطأ عند التشغيل","8","ربط cost ثابت، فمينفعش تدي الاسم قيمة جديدة."],
 ["typeof 'false'","string","boolean","أي قيمة بين علامتي اقتباس هنا نص حتى لو شكلها قيمة منطقية."],
 ["typeof (3 < 4)","boolean","number","نتيجة المقارنة true، ونوعها منطقي."],
 ["'4' + 6","'46'","10","مع النص، الجمع هنا بيلزّق القيم."],
 ["Number('4') + 6","10","'46'","الاتنين بقوا أرقام قبل الجمع."],
 ["5 + 2 * 3","11","21","ننفّذ الضرب الأول ونجمع 5 على 6."],
 ["(5 + 2) * 3","21","11","القوس الأول. 7 في 3 يساوي 21."],
 ["17 % 4","1","4","أكبر مضاعف لـ 4 ما يعدّيش 17 هو 16. الباقي واحد."],
 ["2 === '2'","false","true","القيمة الأولى رقم والتانية نص. المقارنة الصارمة بتراعي النوع."],
 ["7 > 7","false","true","العلامة هنا أكبر فقط، من غير مساواة."],
 ["true && true","true","false","الشرطين متحققين مع بعض."],
 ["false || true","true","false","كفاية شرط واحد صحيح مع أو."],
 ["let t = 300; if (t >= 250) t *= 0.9;","270","300","الشرط متحقق، فندفع 90% من 300."],
 ["let t = 250; if (t > 250) t *= 0.9;","250","225","أكبر من 250 من غير مساواة. الشرط هنا غلط."],
 ["let x = 12; if (x > 10) x=1; else x=2;","1","2","الشرط صح، ننفذ الفرع الأول بس."],
 ["for (let i=1; i<3; i++) console.log(i);","1 ثم 2","1 ثم 2 ثم 3","بمجرد ما العداد يوصل 3 الشرط يبقى غلط."],
 ["for (let i=1; i<=3; i++) console.log(i);","3 لفّات","لفّتين","القيم 1 و2 و3 كلها داخلة لأن الشرط بيسمح بالمساواة."],
 ["let s=0; for (let i=1; i<=4; i++) s+=i;","10","4","كل لفة بتضيف على اللي فات. المجموع بالتتابع 1 ثم 3 ثم 6 ثم 10."],
 ["function f(x){return x*3;} f(4)","12","7","عوّضي عن x بأربعة واضربيها في 3."],
 ["function f(a,b){return a-b;} f(3,8)","-5","5","الأول بيتحط مكان a والتاني مكان b. الترتيب مهم في الطرح."],
 ["[4, 8, 9][1]","8","4","أول مكان رقمه صفر، ورقم 1 هو التاني."],
 ["['a', 'b', 'c', 'd'].length","4","3","الطول عدد العناصر. رقم آخر مكان 3."],
 ["['red','blue','green'][2]","green","blue","عدّي من الصفر. المكان 2 للتالت."],
 ["const x = {price:15,qty:4}; x.price*x.qty","60","19","ثمن الواحدة في عدد القطع."],
 ["const x = {qty:2}; x.qty++;","3","خطأ","الاسم ثابت لكن الخاصية داخل الكائن ممكن تتغيّر."],
 ["const total = 7*3 + 12*2;","45","33","أول صنف 21 والتاني 24. اجمعي الإجماليين."],
 ["document.querySelector('#qty')","عنصر معرّفه qty لو موجود","عدد القطع مباشرة","الدالة بتختار العنصر، وبعدها نقدر نقرأ value."],
 ["Number('15') + 4","19","'154'","تحويل النص حصل قبل الجمع."],
 ["out.textContent = '<b>OK</b>';","الوسوم هتظهر كحروف","كلمة عريضة من غير وسوم","بافتراض إن out عنصر موجود، الخاصية بتعرض النص كله زي ما هو."],
 ["button.addEventListener('click', calc);","عند الضغط","وقت التسجيل فورًا","مرّرنا الدالة بالاسم من غير أقواس استدعاء."],
 ["Number('5x')","NaN","5","النص كله لازم يمثّل رقم صالح للتحويل هنا."],
 ["Number.isInteger(4.5)","false","true","وجود نص قطعة يخلي العدد مش صحيح."],
 ["console.log(price);","نعرض قيمة price في وحدة التحكم","نغيّر قيمة price","بنفترض إن المتغيّر متعرّف. السطر بيعرض قيمته وقت التنفيذ."],
 ["<script src=\"app.js\"></script>","ربط ملف JavaScript بالصفحة","ربط ملف تنسيق","وسم script بيحمّل كود JavaScript، واسم الملف هنا app.js."]
];
function codeQuiz(q){
 const n=Number(q.id.split("-").at(-1)),entry=codeCases[n-1];
 if(!entry||!q.id.startsWith("js-trace-"))return null;
 const [code,right,other,why]=entry;
 const variable={1:"x",2:"n",3:"y",16:"t",17:"t",18:"x",21:"s",28:"x.qty",29:"total"}[n];
 const prompt=variable?"إيه قيمة "+variable+" في الآخر؟":n===20?"كام لفة؟":n===33?"إمتى الدالة تشتغل؟":"إيه نتيجة السطر ده؟";
 return {type:"mcq",q:prompt,code,choices:[right,other],answer:0,a:why,id:"trace-again-"+n};
}

window.BondqLearn={ask,askUrl,updateAsk,tip,codeQuiz,setup,augment,page,tutor,forQuestion,caseFor,plain,rich,step:(k,i)=>fold(forStep[k]?.[i])};
})();
