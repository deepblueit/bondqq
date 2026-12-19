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

// Additional paper questions. All lenses show the requested quantity first.
make("four","المتوسط والوسيط والمدى",[2,4,4,6].map((n,i)=>real("القيمة "+(i+1),n)),(...x)=>{
 const s=[...x].sort((a,b)=>a-b);
 return ["المتوسط "+fmt(avg(...x)),"نجمع الأربعة ونقسم على عددهم. لو هنجيب الوسيط لازم نرتب الأول.",s.join("   |   "),"في النص قيمتين، هناخد متوسطهم. الوسيط "+fmt((s[1]+s[2])/2)+".","المدى هو المسافة بين أكبر وأصغر قيمة. هنا "+fmt(s[3]-s[0])+"."];
});
make("median","مين في النص؟",triple,(...x)=>{x.sort((a,b)=>a-b);return [x[1]+"","رتبنا التلات قيم من الأصغر للأكبر. خدي اللي بين الاتنين.",x.join("   |   ")]});
make("mix","متوسط وتباين عدد الأحداث",[.1,.3,.4,.2].map((p,i)=>prob("احتمال "+i,p)),(...ps)=>{
 const sum=ps.reduce((a,b)=>a+b,0);check(Math.abs(sum-1)<1e-9,"مجموع الاحتمالات دلوقتي "+fmt(sum)+". عدلي الباقي لحد ما يبقى المجموع 1 بالضبط.");
 const m=ps.reduce((a,p,i)=>a+p*i,0),s=ps.reduce((a,p,i)=>a+p*i*i,0),v=Math.max(0,s-m*m);
 return ["المتوسط "+fmt(m),"الاحتمالات مجموعها 1 وكلها من صفر لواحد. نضرب كل عدد في فرصته ونجمع عشان نطلع المتوسط.",ps.map((p,i)=>i+" × "+p).join(" + "),"لو ربعنا كل عدد قبل ضربه في فرصته، مجموعنا يبقى "+fmt(s)+". نطرح منه مربع المتوسط عشان نجيب التباين.",fmt(s)+" − ("+fmt(m)+")² ≈ "+fmt(v),"الانحراف المعياري هو جذر التباين، يعني "+fmt(Math.sqrt(v))+"."];
});
make("rank","ترتيب الطلبة في المادتين",[2,1,3,5,4].map((n,i)=>count("الطالب "+(i+1)+" في التانية",n,1,5)),(...r)=>{
 check(new Set(r).size===5,"كل رتبة من 1 لـ 5 تستخدم مرة واحدة. بدلي مكان رقمين عشان الترتيب يكمل.");
 const d=r.map((v,i)=>i+1-v),sum=d.reduce((a,b)=>a+b*b,0),p=1-sum/20;
 return [fmt(p),"الترتيب في المادة الأولى ثابت من 1 لـ 5. نطرح رتبة كل طالب في التانية من رتبته في الأولى.",d.join("  |  "),"نربع كل فرق ونجمع. المجموع "+sum+". دول خمس طلبة من غير رتب مكررة، فنعوض في قانون سبيرمان.","1 − (6 × "+sum+") ÷ (5 × 24) = "+fmt(p),p>0?"كل ما نقرب من 1 يبقى فيه توافق أكبر في الترتيب.":p<0?"الاتجاه عكسي. اللي ترتيبه متقدم هنا بيميل يتأخر هناك.":"المعامل هنا صفر. مفيش اتجاه واضح في الرتب."]});
make("one","نجاح واحد بالضبط",trials,(n,p)=>[fmt(n*p*(1-p)**(n-1)),"في "+n+" محاولة مستقلة، النجاح ممكن يكون في أي مكان من دول، والباقي لازم يفشل.",n+" × "+p+" × "+fmt(1-p)+"^"+(n-1),"متوسط عدد النجاحات "+fmt(n*p)+" وتباينه "+fmt(n*p*(1-p))+". لو عايزة واحد على الأقل اطرحي فرصة إن كله يفشل من الواحد. النتيجة "+fmt(-Math.expm1(n*Math.log1p(-p)))+"."]);
make("ztest","اختبار المتوسط في الناحيتين عند 5%",[real("المتوسط المفترض",50),real("متوسط العينة",51),pos("انحراف المجتمع",10),count("حجم العينة",25)],(a,b,c,n)=>{
 const se=c/Math.sqrt(n),z=(b-a)/se;
 return [Math.abs(z)>=1.95996398454?"نرفض فرض العدم":"ما نرفضش فرض العدم","بنفترض عينة عشوائية مستقلة ومتوسط توزيعه طبيعي أو تقريبه مناسب. نقسم الانحراف المعلوم على جذر حجم العينة. الخطأ المعياري "+fmt(se)+".","نشوف الفرق بين متوسط العينة والرقم المفترض يساوي كام خطأ معياري.","Z = ("+b+" − "+a+") ÷ ("+c+" ÷ √"+n+") ≈ "+fmt(z),"الاختبار في الاتجاهين، فاللي يهمنا بعد القيمة عن الصفر بغض النظر عن الإشارة. الحد الحرج حوالي 1.96."]});
make("faces","بالكتير كام صورة في رميتين؟",[count("أكبر عدد صور مقبول",1,0,2)],n=>[[.25,.75,1][n]+"","عندك أربع نتايج بنفس الفرصة لعملتين عادلتين مستقلتين. كتابة وكتابة فيها صفر، الاتنين المختلفين في كل واحدة صورة، وصورة وصورة فيها اتنين.",["قبلنا حالة واحدة بس وهي كتابة وكتابة.","بنقبل صفر أو واحدة، يعني 3 حالات من 4.","قبلنا كل الحالات. مفيش أكتر من صورتين."][n]]);
make("diceMin","مجموع حجري نرد على الأقل",[count("أقل مجموع مقبول",10,2,12)],n=>{
 const ways=Array.from({length:13-n},(_,i)=>6-Math.abs(7-n-i)),t=ways.reduce((a,b)=>a+b,0);
 return [fmt(t/36),"كل حجر له 6 أوجه، يعني 36 زوج ليهم نفس الفرصة. عدد الطرق لكل مجموع من "+n+" لحد 12 بالترتيب ده.",ways.join(" + ")+" = "+t,"نجمعهم ونقسم على 36.",t+" ÷ 36 ≈ "+fmt(t/36)];
});
make("powerTime","قد إيه من البيانات والشغل اتأثر؟",[["دقايق من آخر نسخة للعطل",20],["دقايق التوقف",90],["أقصى فقد بالدقايق",15],["أقصى توقف بالساعات",2]],(a,b,c,d)=>[(a<=c&&b<=60*d)?"الاتنين اتحققوا":a<=c?"هدف البيانات بس اتحقق":b<=60*d?"هدف رجوع الخدمة بس اتحقق":"الاتنين عدوا المسموح",
"بنرجع لورا من العطل لآخر نسخة. الفجوة "+a+" دقيقة، والحد المسموح RPO هو "+c+". "+(a<=c?"كده في الحدود.":"عدينا المسموح بـ "+fmt(a-c)+" دقيقة."),
"للتوقف بنمشي لقدام. هدف RTO بالساعات، هنضربه في 60 عشان يبقى "+fmt(60*d)+" دقيقة. قارنيه بالتوقف الفعلي اللي هو "+b+" دقيقة."] );
make("budgetDiff","العجز المتوقع والفعلي",[["إيراد الخطة",600],["مصروف الخطة",650],["إيراد فعلي",580],["مصروف فعلي",670]],(a,b,c,d)=>{
 const label=x=>x>0?"عجز "+fmt(x):x<0?"فائض "+fmt(-x):"توازن",v=c-d-a+b;
 return [label(d-c)+" فعلي","كنا متوقعين "+label(b-a)+".","الإيراد الفعلي "+c+" والمصروف "+d+". نقيس التغير في الرصيد بطرح رصيد الخطة من الفعلي.",v===0?"الرصيد زي الخطة.":(v>0?"الرصيد اتحسن بمقدار ":"الرصيد قل بمقدار ")+fmt(Math.abs(v))+"."]});
make("primary","العجز مع الفوايد ومن غيرها",[["ضرايب",600],["رسوم",100],["مصاريف تشمل الفوايد",820],["الفوايد",50]],(a,b,c,d)=>{
 check(d<=c,"الفوايد جزء من المصاريف، فلازم ما تزيدش عنها.");const r=a+b;
 const label=x=>x>0?"عجز "+fmt(x):x<0?"فائض "+fmt(-x):"توازن";
 return [label(c-r)+" إجمالي","نجمع الرسوم والضرايب، كده الإيراد "+fmt(r)+". نقارنه بكل المصاريف في الأول.","في الرصيد الأولي بنشيل الفوايد من المصاريف، يتبقى "+fmt(c-d)+". لما نقارنه بالإيراد يطلع "+label(c-d-r)+"."]});
make("spend","تجميع النفقات",[["أجور",200],["بناء مستشفى",150],["إعانات",50]],(a,b,c)=>[fmt(a+b+c),"الأجور مقابل شغل والبناء بيضيف مبنى هنستخدمه سنين. مجموع النفقات الحقيقية هنا "+fmt(a+b)+".","الإعانة تحويل للمستحق وبتدخل في الإجمالي برضه.",a+" + "+b+" + "+c+" ≈ "+fmt(a+b+c)]);
make("compare","نسبة إتمام الشراء قبل وبعد",[count("بدأوا قبل",500),count("كملوا قبل",350,0),count("بدأوا بعد",600),count("كملوا بعد",450,0)],(a,b,c,d)=>{
 check(a>=b&&c>=d,"في كل فترة، اللي كملوا ما ينفعش يكونوا أكتر من اللي بدأوا.");const before=b/a*100,after=d/c*100,v=after-before;
 return [Math.abs(v)<1e-10?"النسبة ثابتة":(v>0?"زيادة ":"انخفاض ")+fmt(Math.abs(v))+(Math.abs(v)>=3&&Math.abs(v)<=10&&Math.abs(v)%1===0?" نقط مئوية":" نقطة مئوية"),"كل مجموعة نحسبها لوحدها. اقسمي عدد اللي كملوا على اللي بدأوا في نفس الفترة.",b+" ÷ "+a+" × 100 ≈ "+fmt(before)+"%",d+" ÷ "+c+" × 100 ≈ "+fmt(after)+"%","الفرق بين النسبتين بالنقط المئوية. المقارنة لوحدها مش كفاية عشان نقول إن الشحن سبب التغيير."]});
make("counter","العداد هيقف فين؟",[count("البداية",1,0,500),count("نقف قبل",4,0,500)],(a,b)=>{
 const n=Math.max(0,b-a),s=n*(a+b-1)/2;return [String(s),"بنبدأ بمجموع صفر. بنضيف قيمة العداد طول ما هو أصغر من "+b+".",n?(n<12?Array.from({length:n},(_,i)=>a+i).join(" + "):a+" + … + "+(b-1))+" = "+s:"الشرط من الأول مش متحقق، فمفيش جمع.","عدد المرات "+n+". "+b+" نفسها ما اتجمعتش."]});
make("double","لجنة ولا مناصب؟",[count("عدد الناس",6,2)],n=>[fmt(n*(n-1)/2)+" لجنة","لو عندنا منصبين مختلفين نختار الأولى من "+n+" والتانية من "+(n-1)+".",n+" × "+(n-1)+" = "+fmt(n*(n-1)),"في اللجنة التبديل ما بيغيرش الفريق. نقسم عدد الترتيبات على 2."]);
make("colors","حمرا في المرتين من غير إرجاع",[count("حمرا",4,0),count("زرقا",6,0)],(a,b)=>{
 const n=a+b;check(n>=2,"لازم كرتين على الأقل في الكيس.");return a<2?["0","محتاجين كرتين حمرا مختلفتين وده مش موجود."]:[fmt(a*(a-1)/n/(n-1)),"أول حمرا من كل الكرات. لو طلعت، عدد الحمرا والعدد الكلي كل واحد فيهم بيقل واحد.",a+"/"+n+" × "+(a-1)+"/"+(n-1),"بنضرب الاحتمالين عشان المطلوب الاتنين سوا."]});
for(const [k,back] of [["replace",true],["noreplace",false]]){
 make(k,back?"كرتين بإرجاع":"كرتين من غير إرجاع",[count("حمرا",3,0),count("سودا",7,0)],(a,b)=>{
 const n=a+b,m=back?n:n-1;check(m>0,"عدد الكرات مش كفاية للسحبتين بالطريقة دي.");const v=2*a*b/n/m;
 return [fmt(v)+" لونين مختلفين","ينفع حمرا وبعدها سودا أو العكس. في السحبة التانية "+(back?"رجعنا الأولى، فكل الكرات موجودة.":"فيه كورة أقل من الأول."),"2 × "+a+"/"+n+" × "+b+"/"+m+" ≈ "+fmt(v),"الباقي كله من نفس اللون، ففرصته "+fmt(1-v)+"."]});
}
make("sets","منطقتين وفيه جزء مشترك",[prob("أ",.4),prob("ب",.5),prob("المشترك",.2)],(a,b,c)=>{
 check(c<=Math.min(a,b)&&a+b-c<=1+1e-12,"راجعي المشترك. لازم ما يزيدش عن أي مجموعة والاتحاد ما يزيدش عن واحد.");
 return ["الاتحاد "+fmt(a+b-c),"أ لوحدها "+fmt(a-c)+" وب لوحدها "+fmt(b-c)+". المشترك "+c+" بنعده مرة واحدة.","فرصة إن أ ما تحصلش "+fmt(1-a)+"، وإن ب ما تحصلش "+fmt(1-b)+"، وإن ولا واحدة تحصل "+fmt(Math.max(0,1-a-b+c))+".","للاستقلال نضرب احتمال أ في ب. حاصل الضرب "+fmt(a*b)+(Math.abs(a*b-c)<1e-12?" بيساوي المشترك. يبقى مستقلين.":" مختلف عن المشترك. يبقى مش مستقلين.")];
});


make("expected","متوسط عدد النجاحات",trials,(a,b)=>[fmt(a*b),"نضرب عدد المحاولات في فرصة النجاح في كل واحدة. ده المتوسط على تجارب كتير بنفس الشروط، وعلشان كده ممكن يبقى فيه كسر.",a+" × "+b+" ≈ "+fmt(a*b)]);
const lessonSpecs={
 "eis-4":["elapsed","process"],"pf-4":["bands","tax","avgTax"],"pf-5":["budget","execution","budgetDiff","primary"],"pf-3":["spend"],"iti-4":["retention"],"iti-8":["commission"],
 "risk-9":["ale","saving","score"],"risk-10":["saving"],"risk-11":["powerTime"],"risk-12":["score"],
 "stats-1":["samplevar-v5","mean","median","range-v5","four"],"stats-2":["choose","perm-v5","union-v5","intersect","diceMin","faces"],"stats-3":["conditional","without-v5","pair","bayes-v5","sets","noreplace","replace"],
 "stats-4":["atleast-v5","binomial","expected","one","two","poisson-v5","calls","mix"],"stats-5":["normal","inverse","tail"],"stats-6":["se","confidence-v5"],
 "stats-7":["hypothesis","ztest"],"stats-8":["regression","moving-v5","rank"],"eb-3":["commission"],"eb-4":["buyers","abandon","complete","compare"],"eb-6":["text","loop","checkout"],"eb-7":["checkout","cart"]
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
const pairs={
 "lesson-quiz-stats-1":["median",9,1,5],"lesson-quiz-stats-2":["choose",5],"lesson-quiz-stats-7":["hypothesis",.03,.05],
 "lesson-quiz-pf-4":["bands",2500,1000,1000],"lesson-quiz-pf-5":["budget",800,950],"lesson-quiz-risk-9":["score",3,4],
 "lesson-quiz-eb-4":["buyers",1000,40],"lesson-quiz-eb-6":["text",2,3],
 "lesson-written-stats-1":["four"],"lesson-written-stats-2":["double"],"lesson-written-stats-3":["colors"],"lesson-written-stats-4":["one",5,.2],
 "lesson-written-stats-5":["tail",50,5,60],"lesson-written-stats-6":["confidence-v5",50,8,64],"lesson-written-stats-7":["ztest"],"lesson-written-stats-8":["regression",10,2,5],
 "lesson-written-risk-9":["ale",100000,20,.5],"lesson-written-eb-6":["checkout",3,100,0],
 "lesson-mock-eb-1":["buyers",2000,80],"lesson-mock-eb-2":["checkout",4,60,0],"lesson-mock-risk-1":["ale",200000,25,.4],
 "lesson-mock-pf-1":["spend"],"lesson-mock-pf-2":["primary"],
 "dec26-iti-mcq-12":["commission",100,8],"dec26-pf-written-2":["budgetDiff"],"dec26-eb-written-1":["compare"],"dec26-eb-mcq-11":["counter"],
 "dec26-stats-mcq-2":["faces"],"dec26-stats-mcq-3":["diceMin"],"dec26-stats-written-1":["mix"],"dec26-stats-written-2":["rank"],
 "dec26-risk-written-2":["powerTime"],
 "old-stats-q06":["noreplace"],"old-stats-q07":["replace"],"old-stats-q10":["sets"],"old-stats-q13":["sets",.3,.5,0],
 "old-stats-q21":["sets",.7,.1,.07],"old-stats-q39":["bayes-v5",60,2,5],"old-stats-q40":["mix"],"old-stats-q41":["one",4,.2]
};
Object.assign(direct,pairs);
const follow={
 "dec26-stats-mcq-11":["hypothesis",.04,.01],"lesson-written-stats-8":["moving-v5",8,10,12],"lesson-mock-eb-1":["commission",16000,8],
 "lesson-mock-stats-2":["ztest",100,102,12,36],"old-stats-q10":["sets",.3,.4,.1]
};

direct["lesson-quiz-stats-4"]=["expected",10,.3];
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
function readInputs(k,xs){
 const s=specs.get(k);
 const args=s.fields.map(({name,min,max,int},i)=>{
  const str=String(xs[i]??"").trim().replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776).replace(/[٫,،]/g,".").replace(/−/g,"-");
  check(/^[+-]?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(str),"اكتبي رقم في خانة «"+name+"» من غير كلمات، وبحد أقصى 8 خانات بعد الفاصلة.");
  const n=Number(str);
  check(!int||Number.isInteger(n),"خانة «"+name+"» محتاجة عدد صحيح من غير كسور.");
  check(n>=min&&n<=max,"خانة «"+name+"» محتاجة رقم "+(min===1e-8?"أكبر من صفر ولحد "+max:"بين "+min+" و"+max)+".");
  return n;
 });
 return args;
}
function compute(k,xs){return specs.get(k).calc(...readInputs(k,xs));}
// Keep the comparisons anchored to the learner's own numbers.
function chart(key,xs){
 const [a,b,c,d]=xs;
 const bar=(caption,items)=>{
  const max=Math.max(1e-12,...items.map(x=>Math.abs(x[1])));
  return '<figure class="nx-bars"><figcaption>'+rich(caption)+'</figcaption>'+items.map(([label,value],i)=>
  '<div><span>'+rich(label)+'</span><bdi dir="ltr">'+fmt(value)+'</bdi></div><div class="nx-track"><i style="width:'+Math.min(100,Math.abs(value)*100/max)+'%"></i></div>').join("")+'</figure>';
 };
 const parts=(cap,n,total)=>{
  const fraction=Math.max(0,Math.min(1,n/total));
  return '<div class="nx-parts"><div class="nx-track"><i style="width:'+fraction*100+'%"></i></div><small>'+rich(cap+' · '+fmt(n)+' من '+fmt(total))+'</small></div>';
 };
 switch(key){
 case "mean":case "samplevar-v5":case "range-v5":case "median":case "moving-v5":case "four":{
  const lo=Math.min(...xs),hi=Math.max(...xs),m=key==="median"?[...xs].sort((a,b)=>a-b)[1]:avg(...xs);
  const x=n=>hi===lo?50:8+84*(n-lo)/(hi-lo);
  return '<div class="nx-dots"><small>'+rich((key==="median"?"الخط عند الوسيط ":"الخط عند المتوسط ")+fmt(m))+'</small><div class="nx-plot" dir="ltr"><i style="left:'+x(m)+'%"></i>'+
  xs.map((v,i)=>'<div><span style="left:'+x(v)+'%">'+fmt(v)+'</span></div>').join("")+'</div></div>';
 }
 case "faces":return '<div class="nx-dice" dir="ltr">'+[0,1,1,2].map((n,i)=>'<b class="'+(n<=a?"nx-fit":"")+'">'+["كتابة وكتابة","صورة وكتابة","كتابة وصورة","صورة وصورة"][i]+'</b>').join("")+'</div>';
 case "diceMin":return '<div class="nx-dice nx-grid6" dir="ltr" aria-hidden="true">'+Array.from({length:36},(_,i)=>{const n=2+Math.floor(i/6)+i%6;return '<b class="'+(n>=a?"nx-fit":"")+'">'+n+'</b>'}).join("")+'</div><small>كل خانة مجموع رمية من الحجرين. اللي عليها خط هي اللي بنعدها.</small>';
 case "bayes-v5":return bar("من كل 10000 قطعة، بنتوقع كام قطعة معيبة؟",[["من أ",a*b],["من ب",(100-a)*c]]);
 case "conditional":return parts("وصلوا من المدفوعين",b,a);
 case "retention":return parts("رجعوا من اللي جربوا",b,a);
 case "buyers":return parts("اشتروا من الزوار",b,a);
 case "abandon":return parts("سابوا السلة",a-b,a);
 case "complete":return parts("كملوا الشراء",b,a);
 case "without-v5":return parts("حمرا قبل السحب",a,a+b)+parts("حمرا بعد سحب أول واحدة",a-1,a+b-1);
 case "budget":return bar("بالمليون",[["دخل",a],["اتصرف",b]]);
 case "budgetDiff":return bar("الخطة واللي حصل فعلا",[["دخل متوقع",a],["دخل فعلي",c],["مصروف متوقع",b],["مصروف فعلي",d]]);
 case "process":return bar("مدة الطلب بالدقايق",[["قبل",a],["بعد",b]]);
 case "se":return bar("الخطأ المعياري مع تغيير العدد",[["عينة فيها "+b,a/Math.sqrt(b)],["عينة فيها "+(4*b),a/Math.sqrt(4*b)]]);
 case "hypothesis":return bar("قيمة الاختبار والحد اللي هنقارن بيه",[["قيمة p",a],["الحد",b]]);
 case "ale":return bar("الخسارة بالجنيه",[["حادث واحد",a*b/100],["متوسط السنة",a*b*c/100]]);
 case "compare":return bar("نسبة إتمام الشراء لكل 100",[["قبل",100*b/a],["بعد",100*d/c]]);
 case "saving":return bar("المبلغ المتوقع في السنة",[["قبل",a*b*c/100],["بعد مع التكلفة",a*b*d/100+xs[4]]]);
 case "cart":return bar("قبل وبعد الخصم",[["تمن القطع",a*b],["بعد الخصم",a*b*(1-c/100)]]);
 case "checkout":{const v=Number((a*b).toFixed(8)),x=v>=250?v*.9:v;return bar("الفاتورة بالجنيه",[["تمن القطع",v],["بعد الخصم",x],["مع الشحن",x+c]]);}
 case "loop":return bar("المجموع بعد كل سعر",[["أول لفة",a],["تاني لفة",a+b],["تالت لفة",a+b+c]]);
 case "mix":return bar("فرصة ظهور كل عدد",[["صفر",a],["واحد",b],["اتنين",c],["تلاتة",d]]);
 case "rank":return '<div class="nx-rank"><svg viewBox="0 0 240 106" role="img" aria-label="كل خط بيربط ترتيب طالب واحد في المادتين">'+xs.map((v,i)=>'<path d="M'+(i*48+24)+' 28 L'+(v*48-24)+' 78" stroke="'+(v===i+1?'var(--good)':'var(--accent)')+'" stroke-width="3"/><text x="'+(i*48+24)+'" y="22">'+(i+1)+'</text><text x="'+(i*48+24)+'" y="99">'+(i+1)+'</text>').join("")+'</svg><small>كل خط بيوصل رتبة نفس الطالب في المادتين.</small></div>';
 default:return "";
 }
}


function output(lines,k,xs){
 return '<div class="bp-total"><span>النتيجة</span><strong>'+rich(lines[0])+'</strong></div>'+chart(k,xs)+lines.slice(1).map(t=>/[\u0600-\u06ff]/.test(t)?'<p>'+rich(t)+'</p>':'<div class="bp-equation" dir="ltr">'+rich(t)+'</div>').join("")+'<small>التقريب في العرض بس. الحساب بيستخدم الرقم كامل.</small>';
}
const message=(k,x,v)=>["يا بابا، ممكن نفهم الحسبة دي سوا؟",specs.get(k).title,...specs.get(k).fields.map((f,i)=>f.name+" "+x[i]),"اللي ظهر لي",...v].join("\n");
function demo(key,initial,open=false,original=false){
 const s=specs.get(key);if(!s)return "";
 const xs=s.fields.map((f,i)=>initial?.[i]??f.value),v=compute(key,xs);
 return `<details class="bp-math" data-calc="${key}" ${open?"open":""}><summary>${original?"جربي بأرقامك":"غيري الأرقام"} · ${s.title}</summary>
 <p>${original?"ابدئي بأرقام المثال. ":""}امسحي أي رقم واكتبي مكانه رقم من عندك. هتشوفي الحسبة بتتغير تحت.</p>
 <div class="bp-fields">${s.fields.map(({name,int,min},i)=>`<label>${name}<input type="text" dir="ltr" inputmode="${min<0?"text":int?"numeric":"decimal"}" maxlength="20" autocomplete="off" data-original="${xs[i]}" value="${xs[i]}"></label>`).join("")}</div>
 <div class="row"><button type="button" data-do-calc class="primary">احسبي</button><button type="button" data-undo-calc>رجعي الأرقام</button></div>
 <div class="bp-steps" aria-live="polite">${output(v,key,xs)}</div>${BondqLearn.ask(message(key,xs,v))}</details>`;
}
function update(box,reset=false){
 const k=box.dataset.calc,out=box.querySelector(".bp-steps"),ask=box.querySelector(".lx-ask");
 const xs=Array.from(box.querySelectorAll("input"),el=>{if(reset)el.value=el.dataset.original;return el.value});
 try{
  const nums=readInputs(k,xs),v=specs.get(k).calc(...nums);out.innerHTML=output(v,k,nums);ask.hidden=false;BondqLearn.updateAsk(box,message(k,xs,v));
 }catch(err){out.innerHTML='<p class="bad">'+rich(err.message)+'</p>';ask.hidden=true;}
}
document.addEventListener("input",e=>{const box=e.target.closest("[data-calc]");if(box&&e.target.tagName==="INPUT")update(box)});
document.addEventListener("click",e=>{const b=e.target.closest("[data-do-calc],[data-undo-calc]");if(!b)return;
 const box=b.closest("[data-calc]");update(box,b.hasAttribute("data-undo-calc"));if(b.hasAttribute("data-do-calc"))box.querySelector(".bp-steps").scrollIntoView({block:"nearest"});
});
function forQuestion(q){
 const first=match(q);
 if(!first)return "";
 const render=(data,label)=>demo(data[0],data.slice(1),false,true).replace("جربي بأرقامك ·",label+" ·");
 if(follow[q.id]){
  const two=q.id==="dec26-stats-mcq-11";
  return render(first,two?"عند 5%":"الجزء الأول")+render(follow[q.id],two?"عند 1%":"الجزء التاني");
 }
 return render(first,"جربي بأرقامك");
}
const lesson=id=>(lessonSpecs[id]||[]).map(k=>demo(k)).join("");
window.BondqNumbers={lesson,forQuestion,compute,match,demo};
})();
