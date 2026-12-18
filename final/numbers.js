/* Each calculation uses its own labelled inputs. No generated code or grade writes. */
(() => {
"use strict";
const specs=new Map(),rich=t=>BondqLearn.rich(String(t));
const fmt=n=>Number.isFinite(n)?(n!==0&&Math.abs(n)<.00005?Number(n.toPrecision(4)).toString():String(Number(n.toFixed(4)))):"—";
function make(id,title,inputs,calc){
 specs.set(id,{title,fields:inputs.map(([name,value,min=0,max=10000000,int=false])=>({name,value,min,max,int})),calc});
}
const real=(name,n)=>[name,n,-1e7],pos=(name,n)=>[name,n,0.00000001],count=(name,n,min=1,max=1e7)=>[name,n,min,max,true],rate=(name,n)=>[name,n,0,100],prob=(name,n)=>[name,n,0,1];
const triple=[real("أول قيمة",9),real("تاني قيمة",16),real("تالت قيمة",23)];
const check=(ok,m)=>{if(!ok)throw new Error(m)};
const avg=(...a)=>a.reduce((s,n)=>s+n,0)/a.length;
function mean(...x){const a=avg(...x),sum=x.reduce((s,n)=>s+n,0);
 return [fmt(a),"جمعنا القيم فالمجموع طلع "+fmt(sum)+". لو قسمناه بالتساوي على التلاتة، نصيب كل واحدة هو المتوسط.",fmt(sum)+" ÷ 3 = "+fmt(a)]}
make("mean","المتوسط",triple,mean);
make("range-v5","المدى",triple,(...x)=>{const a=Math.max(...x),b=Math.min(...x);return [fmt(a-b),"ناخد أكبر قيمة ونطرح منها أصغر قيمة، حتى لو كتبتي الأرقام بترتيب مختلف.",a+" − ("+b+") = "+fmt(a-b)]});
make("samplevar-v5","تباين العينة",triple,(...x)=>{
 const m=avg(...x),d=x.map(v=>v-m),sq=d.map(y=>y*y),s=sq.reduce((a,b)=>a+b,0);
 return [fmt(s/2),"المتوسط "+fmt(m)+". نطرح المتوسط من كل قيمة. بعد كده نضرب كل فرق في نفسه عشان السالب والموجب ما يلغوش بعض.",
 d.map(fmt).join("  |  "),"بعد التربيع نجمع التلاتة.",sq.map(fmt).join(" + ")+" ≈ "+fmt(s),
 "بنحسب تباين عينة، فبنقسم على عدد القيم ناقص واحد. المتوسط اتحسب من نفس الأرقام، فبمجرد ما نعرف فرقين التالت اتحدد.",
 fmt(s)+" ÷ 2 ≈ "+fmt(s/2),"لو التلاتة هم كل المجتمع، هنقسم على 3 ويطلع "+fmt(s/3)+"."];
});
for(const [id,ordered] of [["choose",false],["perm-v5",true]]){
 make(id,ordered?"اختيار رئيسة ونائبة":"اختيار اتنين في فريق",[count("عدد الأشخاص",6,2)],n=>[fmt(n*(n-1)/(ordered?1:2)),"الأول قدامه "+n+" اختيارات والتاني "+(n-1)+" عشان شخص اتاخد.",
 ordered?"الأدوار مختلفة. تبديل الاتنين يعمل ترتيب جديد.":"كل اتنين اتحسبوا مرتين. لو بدلوا أماكنهم لسه نفس الفريق، فبنقسم على اتنين.",
 n+" × "+(n-1)+(ordered?"":" ÷ 2")+" = "+fmt(n*(n-1)/(ordered?1:2))])
}
make("union-v5","احتمال واحد منهم أو الاتنين",[prob("احتمال أ",.6),prob("احتمال ب",.5),prob("الاتنين سوا",.3)],(a,b,c)=>{
 check(c<=Math.min(a,b)&&a+b-c<=1+1e-12,"المشترك لازم يكون بين "+fmt(Math.max(0,a+b-1))+" و"+fmt(Math.min(a,b))+" عشان الاحتمالات تبقى ممكنة.");
 return [fmt(a+b-c),"لو جمعنا المجموعتين هنعد اللي في الاتنين مرتين، فبنشيل نسخة واحدة من المشترك.",a+" + "+b+" − "+c+" ≈ "+fmt(a+b-c)]});
make("intersect","احتمال الاتنين سوا",[prob("الاتحاد",.8),prob("أ",.6),prob("ب",.5)],(a,b,c)=>{
 check(a>=Math.max(b,c)&&a<=b+c+1e-12,"الاتحاد لازم يشمل كل مجموعة، وفي نفس الوقت ما يزيدش عن مجموعهم.");
 return [fmt(Math.max(0,b+c-a)),"الزيادة لما نجمع الاحتمالين عن الاتحاد هي الجزء اللي اتحسب مرتين.",b+" + "+c+" − "+a+" ≈ "+fmt(Math.max(0,b+c-a))]});
make("conditional","الوصول بشرط الدفع",[count("طلبات مدفوعة",20),count("وصل منها",15,0)],(a,b)=>{
 check(b<=a,"اللي وصلوا من الطلبات المدفوعة ما ينفعش يكونوا أكتر منها.");return [fmt(b/a),"طالما عارفين إن الطلب مدفوع يبقى هنختار من الـ "+a+" بس. منهم "+b+" وصلوا.",b+" ÷ "+a+" ≈ "+fmt(b/a),"يعني حوالي "+fmt(100*b/a)+"% من المدفوعين."]});
function draw(a,b,both){
 check(a+b>=2,"لازم كرتين على الأقل عشان نسحب مرتين من غير إرجاع.");
 const p=(a-1)/(a+b-1),f=a/(a+b);
 return [fmt(both?f*p:p),both?"أول سحبة من كل الكرات. احتمال الأبيض في الأولى "+fmt(f)+".":"السؤال قالك إن أول واحدة طلعت حمرا فعلا. هنبدأ من اللي فاضل.",
 "بعد سحب واحدة من اللون المطلوب فاضل منه "+(a-1)+" من أصل "+(a+b-1)+".",
 (both?a+"/"+(a+b)+" × ":"")+(a-1)+"/"+(a+b-1)+" ≈ "+fmt(both?f*p:p)];
}
make("without-v5","حمرا تانية من غير إرجاع",[count("حمرا في الأول",3),count("زرقا في الأول",2,0)],(a,b)=>draw(a,b,false));
make("pair","سحبتين بيضا من غير إرجاع",[count("بيضا",4),count("سودا",6,0)],(a,b)=>draw(a,b,true));
make("bayes-v5","القطعة المعيبة جاية منين؟",[rate("نصيب أ من الإنتاج %",60),rate("نسبة عيوب أ %",2),rate("نسبة عيوب ب %",3)],(a,b,c)=>{
 const x=a*b,y=(100-a)*c;check(x+y>0,"مفيش عيوب في المثال ده، فمش هنقدر نختار قطعة معيبة. غيري نسبة العيوب.");
 return [fmt(y/(x+y)),"تخيلي 10000 قطعة. من مصنع أ متوقع "+fmt(x)+" معيبة ومن ب "+fmt(y)+". احتمال العيب عموما "+fmt((x+y)/100)+"%.",
 "إحنا عرفنا إن القطعة معيبة، فهنبص على المعيب بس. عايزين نصيب ب وسطهم.",fmt(y)+" ÷ "+fmt(x+y)+" ≈ "+fmt(y/(x+y))]});
const trials=[count("عدد المحاولات",4),prob("فرصة النجاح من 0 لـ 1",.5)];
make("binomial","تباين عدد النجاحات",trials,(n,p)=>[fmt(n*p*(1-p)),"في محاولات مستقلة بنفس الفرصة، العدد المتوقع للنجاح هو "+fmt(n*p)+". عشان نطلع التباين نضرب كمان في فرصة عدم النجاح وهي "+fmt(1-p)+".",n+" × "+p+" × "+fmt(1-p)+" ≈ "+fmt(n*p*(1-p))]);
make("atleast-v5","نجاح واحد على الأقل",trials,(n,p)=>{const none=(1-p)**n,v=-Math.expm1(n*Math.log1p(-p));return [fmt(v),"حالة واحدة بس مش عايزينها، إن كل المحاولات تفشل. فرصتها "+fmt(none)+" في محاولات مستقلة بنفس الفرصة.",
 "1 − ("+fmt(1-p)+")^"+n+" ≈ "+fmt(v),"ومتوسط عدد النجاحات "+fmt(n*p)+" والتباين "+fmt(n*p*(1-p))+"."]});
make("two","نجاحين بالضبط",[count("محاولات مستقلة",4,2),prob("فرصة النجاح",.5)],(n,p)=>{
 const pairs=n*(n-1)/2;return [fmt(pairs*p*p*(1-p)**(n-2)),"نختار مكانين للنجاح من "+n+" بكام طريقة؟ "+pairs+". كل مرة عندنا نجاحين والباقي فشل.",pairs+" × "+p+"² × "+fmt(1-p)+"^"+(n-2)]});
for(const key of ["poisson-v5","calls"]){
 make(key,key==="calls"?"مكالمة واحدة على الأقل":"ولا حدث في الفترة",[["المتوسط في الفترة",.2]],m=>{
  const n=Math.exp(-m);return [fmt(key==="calls"?-Math.expm1(-m):n),"في توزيع بواسون، بنعوض بمتوسط الفترة عشان نجيب احتمال الصفر. زر e مرفوع لأس على الآلة الحاسبة بيساعدك تحسبيها.","e^(−"+m+") ≈ "+fmt(n),
  key==="calls"?"نشيل فرصة الصفر من الواحد، يفضل احتمال مكالمة أو أكتر.":"لو السؤال عايز واحد على الأقل، اطرحي فرصة الصفر من الواحد."]});
}
const z=[real("المتوسط",80),pos("الانحراف المعياري",10),real("درجتك",95)];
make("normal","درجتك بعيدة عن المتوسط بكام انحراف؟",z,(a,b,c)=>[fmt((c-a)/b),"الدرجة "+(c===a?"قد المتوسط، فالفرق صفر.":(c>a?"أعلى من":"أقل من")+" المتوسط بـ "+fmt(Math.abs(c-a))+". الإشارة "+(c>a?"موجبة.":"سالبة.")),"اقسمي الفرق على الانحراف.", "("+c+" − "+a+") ÷ "+b+" ≈ "+fmt((c-a)/b)]);
make("inverse","نرجع من Z للدرجة",[z[0],z[1],real("قيمة Z",-1.5)],(a,b,c)=>[fmt(a+b*c),"اضربي عدد الانحرافات في قيمة الانحراف عشان ترجعي للفرق بالدرجات، وبعدها زوديه بإشارته على المتوسط.",a+" + ("+b+" × "+c+") ≈ "+fmt(a+b*c)]);
make("tail","فرصة درجة أعلى في التوزيع الطبيعي",z,(a,b,c)=>{
 const k=(c-a)/b,t=1/(1+.2316419*Math.abs(k));
 const side=Math.exp(-k*k/2)/Math.sqrt(2*Math.PI)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+1.330274429*t))));
 const v=k===0?.5:k>0?side:1-side;
 return [fmt(v),"بنطرح المتوسط من الدرجة ونقسم على الانحراف. كده قيمة Z تساوي "+fmt(k)+".",
 "نص المساحة 0.5. المساحة بين المتوسط والدرجة حوالي "+fmt(Math.abs(.5-v))+". "+(k>=0?"نطرحها من النص":"نضيفها على النص")+" عشان نعرف اللي أعلى من الدرجة."]});
make("se","الخطأ المعياري للمتوسط",[["انحراف المجتمع",20],count("حجم العينة",100)],(a,b)=>[fmt(a/Math.sqrt(b)),"بنفترض مشاهدات مستقلة. بنقسم الانحراف على جذر حجم العينة. جذر "+b+" حوالي "+fmt(Math.sqrt(b))+".",a+" ÷ √"+b+" ≈ "+fmt(a/Math.sqrt(b)),"لو خدنا "+(4*b)+" بدل "+b+"، الجذر هيتضاعف والخطأ هيبقى "+fmt(a/Math.sqrt(4*b))+"."]);
make("confidence-v5","هامش الخطأ وفترة الثقة عند 95%",[real("متوسط العينة",100),pos("انحراف المجتمع",12),count("حجم العينة",36)],(a,b,c)=>{
 const se=b/Math.sqrt(c),m=1.96*se;
 return [fmt(m),"لو المتوسط توزيعه طبيعي أو تقريبه مناسب وانحراف المجتمع معلوم والمشاهدات مستقلة، الخطأ المعياري هو "+fmt(se)+". نضربه في 1.96 عشان نجيب هامش الخطأ.",
 "1.96 × "+b+" ÷ √"+c+" ≈ "+fmt(m),"نطرح الهامش من المتوسط مرة ونزوده مرة. دي حدود الفترة.", "["+fmt(a-m)+", "+fmt(a+m)+"]"]});
make("hypothesis","نرفض الفرض ولا الدليل مش كفاية؟",[prob("قيمة p",.04),["مستوى الدلالة",.05,.00000001,.99999999]],(a,b)=>[a<=b?"نرفض فرض العدم":"ما نرفضش فرض العدم","قيمة p تساوي "+fmt(a*100)+"%، والحد اللي اخترناه هو "+fmt(b*100)+"%.",a<=b?"القيمة أصغر من الحد أو بتساويه، عشان كده بنرفض الفرض.":"القيمة أكبر من الحد. الدليل مش كفاية للرفض، وده ما يثبتش إن الفرض صحيح.","جربي نفس قيمة p مرة مع 0.05 ومرة مع 0.01."]);
make("regression","نعوض في معادلة الانحدار",[real("الثابت",2),real("الميل",3),real("قيمة س",5)],(a,b,c)=>[fmt(a+b*c),"كل وحدة في س بتغير التوقع بمقدار الميل. اضربي الميل في س الأول، وبعدها زودي الثابت مرة واحدة.",a+" + ("+b+" × "+c+") ≈ "+fmt(a+b*c)]);
make("moving-v5","متوسط آخر 3 شهور",[["أقدم شهر في التلاتة",14],["الشهر اللي بعده",18],["آخر شهر",22]],(a,b,c)=>[...mean(a,b,c),"لو هتتوقعي الشهر الجاي، استخدمي التلات شهور اللي قبلها على طول."]);

make("budget","رصيد الموازنة بالمليون",[["الإيرادات",940],["النفقات",1000]],(a,b)=>[a===b?"توازن":(b>a?"عجز ":"فائض ")+fmt(Math.abs(b-a)),"الإيرادات هي اللي دخلت والنفقات هي اللي اتصرفت. اطرحي اللي اتصرف من اللي دخل.",a+" − "+b+" ≈ "+fmt(a-b),b>a?"الرقم سالب، يعني محتاجين نمول الفرق. لو السؤال طالب مقدار العجز اكتبيه من غير سالب.":b===a?"اللي دخل قد اللي اتصرف بالضبط.":"فضل معانا فلوس بعد المصروفات."]);
make("tax","ضريبة بعد إعفاء في مثال تدريبي",[["المعفى",1000],rate("نسبة الضريبة %",10),["الدخل",1300]],(a,b,c)=>{
 const x=Math.max(0,c-a);return [fmt(x*b/100),"نشيل الجزء المعفى. "+(x?"فاضل "+fmt(x)+" خاضعة للضريبة.":"الدخل ما زادش عن الإعفاء، فمفيش ضريبة في المثال ده."),fmt(x)+" × "+b+" ÷ 100 ≈ "+fmt(x*b/100)]});
make("bands","نقسم الدخل على شرائح تدريبية",[["الدخل",3500],["الجزء المعفى",2000],["حجم شريحة 10%",1000]],(a,b,c)=>{
 const x=Math.min(Math.max(a-b,0),c),y=Math.max(a-b-c,0);return [fmt(x*.1+y*.2),"هنعدي أول "+fmt(Math.min(a,b))+" من غير ضريبة. من اللي فاضل، "+fmt(x)+" عليها 10% يعني "+fmt(x*.1)+".","آخر جزء "+fmt(y)+" عليه 20% يعني "+fmt(y*.2)+". نجمع الضريبتين بس.",fmt(x*.1)+" + "+fmt(y*.2)+" ≈ "+fmt(x*.1+y*.2)]});
const asset=[["قيمة الجهاز",20000],rate("الخسارة في المرة %",25),["مرات في السنة",.5]];
make("ale","متوسط الخسارة في سنة",asset,(a,b,c)=>{
 const x=a*b/100;return [fmt(x*c),"لو الجهاز اتعطل مرة، هنخسر "+b+"% من قيمته. خسارة المرة دي "+fmt(x)+" جنيه.",
 "مرة كل سنتين معناها 0.5 في السنة. خدي خسارة المرة واضربيها في متوسط عدد المرات في سنة.",fmt(x)+" × "+c+" ≈ "+fmt(x*c)]});
make("saving","وفرنا كام بعد تكلفة الحماية؟",[["قيمة الأصل",40000],rate("نسبة الخسارة %",10),["مرات قبل الحماية",3],["مرات بعد الحماية",1],["تكلفة الحماية",3000]],(a,b,c,d,e)=>{
 const x=a*b/100;return [fmt(x*(c-d)-e),"المرة بتكلف "+fmt(x)+". قبل الحماية كنا بنتوقع نخسر "+fmt(x*c)+" سنويا، وبعدها "+fmt(x*d)+".","نطرح الخسارة الجديدة من القديمة، وبعدين نطرح تكلفة الحماية السنوية. السالب معناه التكلفة أكبر من الوفر.",fmt(x*c)+" − "+fmt(x*d)+" − "+e]});
make("score","درجة الخطر بالضرب",[count("الاحتمال من 1 لـ 5",2,1,5),count("الأثر من 1 لـ 5",5,1,5)],(a,b)=>[fmt(a*b),"بنضرب الدرجة بتاعة احتمال الحدوث في درجة الأثر. بدلي الرقمين، هتلاقي النتيجة واحدة رغم إن نوع المشكلة اختلف.",a+" × "+b+" = "+a*b]);
make("cart","تمن السلة بعد خصم من غير شرط",[count("عدد القطع",3),["سعر القطعة",60],rate("الخصم %",10)],(a,b,c)=>{
 const x=a*b;return [fmt(x*(1-c/100)),"تمن القطع كلها "+fmt(x)+" جنيه. هنشيل "+c+"% من المبلغ ده يعني "+fmt(x*c/100)+".",fmt(x)+" − "+fmt(x*c/100)+" ≈ "+fmt(x*(1-c/100))]});
make("checkout","خصم عند 250 جنيه وشحن في الآخر",[count("عدد القطع",2),["سعر القطعة",125],["الشحن",20]],(a,b,c)=>{
 const x=Number((a*b).toFixed(8)),d=x>=250?x*.1:0;return [fmt(x-d+c),"الإجمالي قبل الشحن "+fmt(x)+". "+(x>=250?"وصل لـ 250 أو عداها. الخصم 10% يعني "+fmt(d)+".":"أقل من 250، فمفيش خصم. الشحن ما بيدخلش في الشرط."),"في الآخر نزود الشحن.",fmt(x)+" − "+fmt(d)+" + "+c+" ≈ "+fmt(x-d+c)]});
make("commission","عمولة المنصة",[["قيمة المعاملات",60000],rate("العمولة %",5)],(a,b)=>[fmt(a*b/100),"المنصة بتاخد "+b+" من كل 100 جنيه. بنضرب إجمالي المعاملات في النسبة، ولسه ما طرحناش التكاليف.",a+" × "+b+" ÷ 100 ≈ "+fmt(a*b/100)]);
for(const [k,title,l,a,b,x,y] of [
 ["conversion","نسبة التحويل لشراء","الزوار",2500,125,"طلبات الشراء","بنقارن عدد طلبات الشراء بكل الزيارات في المثال ده."],
 ["buyers","نسبة المشترين","كل الزوار",2500,125,"اللي اشتروا","كل مشترية من ضمن الزوار، فالمقام هو كل الزوار."],
 ["retention","نسبة الرجوع","اللي جربوا",240,72,"اللي رجعوا","هنعد اللي رجعوا من نفس المجموعة، ونقسمهم على عدد اللي جربوا في الأول."],
 ["abandon","نسبة ترك السلة","بدأوا الشراء",300,210,"كملوا الشراء","اطرحي اللي كملوا من اللي بدأوا. هنقسم عدد اللي سابوا السلة على اللي بدأوا."],
 ["process","نسبة تقليل الوقت","الدقايق قبل",150,105,"الدقايق بعد","هنقسم الوقت اللي وفرناه على الوقت الأول. لو النتيجة سالبة يبقى الوقت زاد."],
 ["execution","نسبة تنفيذ الإيرادات","المتوقع",800,760,"الفعلي","اللي جمعناه فعلا بيتقاس بالنسبة للخطة الأصلية."],
 ["avgTax","متوسط معدل الضريبة","الدخل",5000,400,"الضريبة","عايزين نعرف من كل 100 في الدخل، كام راح ضريبة."],
 ["complete","إتمام الشراء","بدأوا الشراء",500,350,"كملوا الشراء","اقسمي اللي وصلوا للآخر على اللي بدأوا."],
]){
 const people=["buyers","abandon","retention","complete","conversion"].includes(k);
 make(k,title,people?[count(l,a),count(x,b,0)]:[pos(l,a),[x,b]],(m,n)=>{
  if(people&&k!=="conversion")check(n<=m,"العدد التاني جزء من الأول، فلازم يكون أصغر منه أو قده.");
  const v=["abandon","process"].includes(k)?m-n:n;
  return [fmt(100*v/m)+"%",y,"العدد اللي بنقيسه هو "+fmt(v)+". عشان كل 100، هنضرب في 100.",fmt(v)+" ÷ "+m+" × 100 ≈ "+fmt(100*v/m)+"%"];
 })
}
make("elapsed","وقت العملية بالدقايق",[["التجهيز",20],["المراجعة",10],["الانتظار",50]],(a,b,c)=>[fmt(a+b+c),"الشغل الفعلي خد "+fmt(a+b)+" دقيقة. العميلة استنت كمان "+c+" دقيقة، فنجمع التلاتة.",a+" + "+b+" + "+c+" ≈ "+fmt(a+b+c)]);
make("text","لو كتبناها كنص أو كرقم",[["نكتب إيه؟",20],["نزود كام؟",5]],(a,b)=>["'"+a+b+"' / "+fmt(a+b),"لو القيمة الأولى بين علامتين، الجمع بيكتب التاني جنبها.","'"+a+"' + "+b+" → '"+a+b+"'","لو حولنا الأولى لرقم، الاتنين هيتجمعوا حسابيا.","Number('"+a+"') + "+b+" → "+fmt(a+b)]);
make("loop","نجمع 3 أسعار بالترتيب",[["السعر الأول",20],["السعر التاني",15],["السعر التالت",5]],(a,b,c)=>[fmt(a+b+c),"المجموع بيبدأ بصفر. رقم المكان الأول في القائمة صفر، لكن السعر نفسه "+a+".","0 + "+a+" = "+a,"في المكان رقم 1 نزود السعر التاني.",a+" + "+b+" ≈ "+fmt(a+b),"المكان رقم 2 فيه السعر التالت. بعدها وصلنا لنهاية القائمة.",fmt(a+b)+" + "+c+" ≈ "+fmt(a+b+c)]);
const lessonSpecs={
 "eis-4":["elapsed","process"],"pf-4":["bands","tax","avgTax"],"pf-5":["budget","execution"],"iti-4":["retention"],"iti-8":["commission"],
 "risk-9":["ale","saving","score"],"risk-10":["saving"],"risk-12":["score"],
 "stats-1":["samplevar-v5","mean","range-v5"],"stats-2":["choose","perm-v5","union-v5","intersect"],"stats-3":["conditional","without-v5","pair","bayes-v5"],
 "stats-4":["atleast-v5","binomial","two","poisson-v5","calls"],"stats-5":["normal","inverse","tail"],"stats-6":["se","confidence-v5"],
 "stats-7":["hypothesis"],"stats-8":["regression","moving-v5"],"eb-3":["commission"],"eb-4":["buyers","abandon","complete"],"eb-6":["text","loop","checkout"],"eb-7":["checkout","cart"]
};
const paper={
 stats:[["samplevar-v5",6,10,14],null,null,["pair"],["intersect"],["calls"],["two"],["tail"],["inverse"],["se",24,64],["hypothesis"],["moving-v5"]],
 pf:[,,,,,,["bands"],["avgTax"],,["budget"],,["execution"]],
 eis:[,,,,,,["elapsed"],["process"]],iti:[,,,,,,["retention"],,,,,["commission",100,8]],
 risk:[,,,,,,,,["ale"]],eb:[,,,,["commission"],,["buyers"],["abandon"],,["text",12,3],,["checkout"]]
};
const direct={
 "dec26-risk-tf-2":["score"],"dec26-risk-written-1":["saving"],"dec26-pf-written-2":["budget",600,650],
 "dec26-eb-written-1":["complete"],"dec26-eb-written-2":["checkout",2,125,0],
 "lesson-mock-stats-0":["bayes-v5",70,1,4],"lesson-mock-stats-1":["atleast-v5",4,.25],"lesson-mock-stats-2":["confidence-v5",102,12,36]
};
function match(q){
 if(q.family){
  const key=q.family==="negativez-v5"?"normal":q.family;
  const xs=(q.q.match(/\d+(?:\.\d+)?/g)||[]).map(Number);
  if(key==="moving-v5"||key==="hypothesis")xs.shift();
  return [key,...xs.slice(0,specs.get(key).fields.length)];
 }
 if(q.id in direct)return direct[q.id];
 if(q.id.startsWith("dec26-")&&q.type==="mcq")return paper[q.sid]?.[Number(q.id.split("-").pop())-1];
}
function compute(k,xs){
 const s=specs.get(k);
 const args=s.fields.map(({name,min,max,int},i)=>{
  const str=String(xs[i]??"").trim().replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776).replace(/[٫,،]/g,".").replace(/−/g,"-");
  check(/^[+-]?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(str),"اكتبي رقم في خانة «"+name+"» من غير كلمات، وبحد أقصى 8 خانات بعد الفاصلة.");
  const n=Number(str);
  check(!int||Number.isInteger(n),"خانة «"+name+"» محتاجة عدد صحيح من غير كسور.");
  check(n>=min&&n<=max,"خانة «"+name+"» محتاجة رقم "+(min===1e-8?"أكبر من صفر ولحد "+max:"بين "+min+" و"+max)+".");
  return n;
 });
 return s.calc(...args);
}
function output(lines){
 return '<div class="bp-total"><span>النتيجة</span><strong>'+rich(lines[0])+'</strong></div>'+lines.slice(1).map(t=>/[\u0600-\u06ff]/.test(t)?'<p>'+rich(t)+'</p>':'<div class="bp-equation" dir="ltr">'+rich(t)+'</div>').join("")+'<small>لو فيه كسور طويلة بنقرب للعرض بعد الحساب.</small>';
}
const message=(k,x,v)=>["يا بابا، ممكن نفهم الحسبة دي سوا؟",specs.get(k).title,...specs.get(k).fields.map((f,i)=>f.name+" "+x[i]),"اللي ظهر لي",...v].join("\n");
function demo(key,initial,open=false,original=false){
 const s=specs.get(key);if(!s)return "";
 const xs=s.fields.map((f,i)=>initial?.[i]??f.value),v=compute(key,xs);
 return `<details class="bp-math" data-calc="${key}" ${open?"open":""}><summary>${original?"جربي بأرقامك":"غيري الأرقام"} · ${s.title}</summary>
 <p>${original?"دي أرقام السؤال. ":""}امسحي أي رقم واكتبي مكانه رقم من عندك. هتشوفي الحسبة بتتغير تحت.</p>
 <div class="bp-fields">${s.fields.map(({name,int,min},i)=>`<label>${name}<input type="text" dir="ltr" inputmode="${min<0?"text":int?"numeric":"decimal"}" maxlength="20" autocomplete="off" value="${xs[i]}"></label>`).join("")}</div>
 <div class="row"><button type="button" data-do-calc class="primary">احسبي</button><button type="button" data-undo-calc>رجعي الأرقام</button></div>
 <div class="bp-steps" aria-live="polite">${output(v)}</div>${BondqLearn.ask(message(key,xs,v))}</details>`;
}
function update(box,reset=false){
 const k=box.dataset.calc,out=box.querySelector(".bp-steps"),ask=box.querySelector(".lx-ask");
 const xs=Array.from(box.querySelectorAll("input"),el=>{if(reset)el.value=el.getAttribute("value");return el.value});
 try{
  const v=compute(k,xs);out.innerHTML=output(v);ask.hidden=false;BondqLearn.updateAsk(box,message(k,xs,v));
 }catch(err){out.innerHTML='<p class="bad">'+rich(err.message)+'</p>';ask.hidden=true;}
}
document.addEventListener("input",e=>{const box=e.target.closest("[data-calc]");if(box&&e.target.tagName==="INPUT")update(box)});
document.addEventListener("click",e=>{const b=e.target.closest("[data-do-calc],[data-undo-calc]");if(!b)return;
 const box=b.closest("[data-calc]");update(box,b.hasAttribute("data-undo-calc"));if(b.hasAttribute("data-do-calc"))box.querySelector(".bp-steps").scrollIntoView({block:"nearest"});
});
function forQuestion(q){const data=match(q);return data?demo(data[0],data.slice(1),false,true):""}
const lesson=id=>(lessonSpecs[id]||[]).map(k=>demo(k)).join("");
window.BondqNumbers={lesson,forQuestion,compute,match,demo};
})();
