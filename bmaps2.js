/* v36 batch 8: 14 more maps with different mechanics (own design). Uses helpers from builtin.js */
(function(){
function go(){
const H=window.ablBH;if(!H||!window.ablBReg||!window.ABLOX_MAPS||!window.ABLOX_MAPS.skyobby)return setTimeout(go,300);
const {link,sayfor,wait,hp,iff,change,setv,getv,cmp,rnd,showvar,sfx,part,stn,near,give,forever,rep,add,and,C}=H;
const inw={type:'ab6_inwater'};const home={type:'ab2_home'};
const gt=(x,z)=>({type:'ab2_goto',inputs:{X:H.n(x),Z:H.n(z)}});
const startv=(vs,msg)=>link([...vs.map(v=>setv(v,0)),...vs.filter(v=>!/^v_f\d/.test(v)).map(showvar),sayfor(msg,4)],{type:'abt_start'});
const hs=(x,z,w,d,h,c)=>({k:'box',x,z,w,d,h,c});
const E=(v,k)=>cmp('EQ',getv(v),k),G=(v,k)=>cmp('GTE',getv(v),k),L=(v,k)=>cmp('LT',getv(v),k),N=(v,k)=>cmp('NEQ',getv(v),k),GG=(v,k)=>cmp('GT',getv(v),k);
const coins=k=>Array.from({length:k},()=>give('coins'));
const MAPS=(id,d,how,sh)=>window.ablBReg(id,d,how,sh);
const W=(sky,floor,fog,light)=>({k:'world',sky,floor,fog:fog||0,light:light||'day'});
const pad=(n,c,x,z,h)=>stn(n,c,x,z,[part('box',0,0,0,2.2,h||.3,2.2,c),part('box',0,h||.3,0,1.2,.1,1.2,C.white)]);
const vv=(n,id)=>({name:n,id});
/* 1 mine */
MAPS('mine',{amb:'cave',title:'منجم الذهب',desc:'اكسر الصخور، بيع الخام، وطوّر الفأس',
 vars:[vv('خام','v_ore'),vv('قوة','v_pow')],
 items:[W('dusk','dirt',0,'dim'),{k:'hill',x:0,z:-16,r:9,h:7,c:'رمادي'},{k:'hill',x:-16,z:-4,r:5,h:4,c:'بني'},{k:'hill',x:16,z:-4,r:5,h:4,c:'بني'},hs(0,8,6,5,3,'بني'),hs(-10,10,4,4,2.4,'أحمر'),{k:'road',x:0,z:-2,x2:0,z2:7,w:3,h:.12,c:'بني'},{k:'forest',x:-14,z:14,w:8,d:5,n:4},{k:'ring',x:0,z:-6,r:4,n:6,y:1},{k:'line',x:-14,z:2,x2:14,z2:2,n:8,y:1}],
 extra:[startv(['v_ore','v_pow'],'المنجم: اكسر الصخور وبيع الخام عند الكشك'),
  ...[['Rock1',-9,-7],['Rock2',0,-10],['Rock3',9,-7],['Rock4',-5,-3],['Rock5',5,-3]].map(([n,x,z])=>stn(n,C.grey,x,z,[part('box',0,0,0,1.6,1,1.4,C.grey),part('ball',0,1,0,1,.8,.9,C.gold)])),
  ...['Rock1','Rock2','Rock3','Rock4','Rock5'].map(n=>near(n,'اكسر الصخرة',[iff(L('v_pow',2),[change('v_ore',1)]),iff(G('v_pow',2),[change('v_ore',2)]),sfx('knock'),sayfor('خام جديد! ⛏',1)])),
  stn('Sell',C.gold,0,8,[part('box',0,0,0,2,1,.9,C.gold),part('box',0,1,0,2.2,.2,1,C.red)]),
  near('Sell','بيع ٥ خام',[iff(L('v_ore',5),[sayfor('محتاج ٥ خام على الأقل',2)]),iff(G('v_ore',5),[change('v_ore',-5),...coins(3),sfx('cash'),sayfor('بعت الخام! +٣',2)])]),
  stn('Anvil',C.dred,-10,10,[part('box',0,0,0,1.6,.7,.9,C.grey),part('box',0,.7,0,2,.3,.7,C.black)]),
  near('Anvil','طوّر الفأس بـ ١٠ خام',[iff(G('v_pow',2),[sayfor('الفأس متطور خلاص',2)]),iff(and(L('v_pow',2),L('v_ore',10)),[sayfor('محتاج ١٠ خام',2)]),iff(and(L('v_pow',2),G('v_ore',10)),[change('v_ore',-10),setv('v_pow',2),sfx('power'),sayfor('فأس ذهبي! كل ضربة بتدي خامتين',3)])])]},
 ['اكسر الصخور الدهبية على الجبل وجمّع الخام.','بيع كل ٥ خام عند الكشك وخد عملات.','الأنفِل بيطوّر الفأس مقابل ١٠ خام وبعدها كل ضربة بخامتين.']);
/* 2 quiz */
{const Q=[['س١: ٧ + ٥ = ؟  أ:١٠  ب:١٢  ج:١٤',2],['س٢: عاصمة مصر؟  أ:القاهرة  ب:الجيزة  ج:أسوان',1],['س٣: ٩ × ٤ = ؟  أ:٣٦  ب:٣٢  ج:٤٠',1],['س٤: كام يوم في الأسبوع؟  أ:٦  ب:٨  ج:٧',3],['س٥: أكبر كوكب؟  أ:المريخ  ب:المشتري  ج:الأرض',2],['س٦: ١٠٠ ÷ ٤ = ؟  أ:٢٥  ب:٤٠  ج:٢٠',1]];
 const ask=Q.map(([t],i)=>iff(E('v_q',i),[sayfor(t,6)]));
 const pads=[['PadA',C.red,-6],['PadB',C.blue,0],['PadC',C.green,6]];
 MAPS('quiz',{amb:'town',title:'برنامج المسابقة',desc:'جاوب على الأسئلة واختار الإجابة الصح',vars:[vv('سؤال','v_q'),vv('نقاط','v_sc')],
  items:[W('day','grass'),hs(0,-8,18,5,.5,'أزرق'),hs(0,-12,18,.5,6,'بنفسجي'),hs(-9,-8,.5,5,3,'رمادي'),hs(9,-8,.5,5,3,'رمادي'),{k:'ring',x:0,z:2,r:7,n:10,y:1},{k:'forest',x:-16,z:8,w:6,d:8,n:5},{k:'forest',x:16,z:8,w:6,d:8,n:5},{k:'line',x:-10,z:12,x2:10,z2:12,n:8,y:1},
   hs(-11,-9,1.2,1.2,6.5,'أحمر'),hs(11,-9,1.2,1.2,6.5,'أحمر'),hs(0,-9,6,1.5,1.2,'أصفر'),
   hs(-6,3,2.2,1.4,.9,'أحمر'),hs(-2,3,2.2,1.4,.9,'أزرق'),hs(2,3,2.2,1.4,.9,'أخضر'),hs(6,3,2.2,1.4,.9,'أصفر'),
   hs(-6,6,2.2,1.4,.9,'بنفسجي'),hs(-2,6,2.2,1.4,.9,'برتقالي'),hs(2,6,2.2,1.4,.9,'وردي'),hs(6,6,2.2,1.4,.9,'أحمر'),
   {k:'road',x:0,z:-4,x2:0,z2:20,w:3,h:.1,c:'بني'},hs(-18,-2,3,3,2.4,'بيج'),hs(18,-2,3,3,2.4,'بيج'),{k:'ring',x:0,z:16,r:3,n:6,y:1}],
  extra:[startv(['v_q','v_sc'],'المسابقة: كلّم المذيع واختار الإجابة'),
   stn('Host',C.gold,0,-7,[part('box',0,0,0,.9,1.4,.5,C.black),part('ball',0,1.4,0,.7,.7,.7,C.beige),part('box',0,.6,.5,2.6,.9,.5,C.gold)]),
   near('Host','اسمع السؤال',ask.concat([iff(G('v_q',6),[sayfor('خلصت المسابقة! نتيجتك على الشاشة',3)])])),
   ...pads.map(([n,c,x],pi)=>pad(n,c,x,4,.4)),
   ...pads.map(([n],pi)=>near(n,'اختار '+'أبج'[pi],[...Q.map(([t,a],i)=>[i,a]).reverse().map(([i,a])=>iff(E('v_q',i),a===pi+1?[change('v_sc',1),change('v_q',1),...coins(1),sfx('ding'),sayfor('صح! ✔ كلّم المذيع للسؤال الجاي',2)]:[change('v_q',1),sfx('lose'),sayfor('غلط ✘ كلّم المذيع للسؤال الجاي',2)])),iff(G('v_q',6),[iff(G('v_sc',5),[...coins(3),sfx('win'),sayfor('عبقري! جايزة كبيرة',3)]),setv('v_q',0)])]))]},
  ['كلّم المذيع عشان يسأل.','اقف عند الدايرة (أ ب ج) اللي فيها الإجابة.','كل إجابة صح بتديك عملة.']);}
/* 3 colors */
{const names=['الأحمر','الأزرق','الأخضر','الأصفر'],cols=[C.red,C.blue,C.green,C.yellow],pos=[[-7,-7],[7,-7],[-7,7],[7,7]];
 const say4=names.map((n,i)=>iff(E('v_t',i+1),[sayfor('اجري على '+n,3)]));
 MAPS('colors',{amb:'fun',title:'ارقص على اللون',desc:'اجري على اللون اللي بيتقال قبل الوقت',vars:[vv('هدف','v_t'),vv('نقاط','v_sc')],
  items:[W('night','stone',0,'dim'),{k:'slab',x:0,z:0,w:26,d:26,h:.25,c:'أسود'},{k:'ring',x:0,z:0,r:9,n:12,y:1},{k:'line',x:-12,z:0,x2:12,z2:0,n:8,y:.8}],
  extra:[link([setv('v_sc',0),showvar('v_sc'),sayfor('اجري على اللون المطلوب',3),setv('v_t',rnd(1,4)),forever([...say4,wait(5),setv('v_t',rnd(1,4))])],{type:'abt_start'}),
   ...pos.map(([x,z],i)=>pad('Col'+(i+1),cols[i],x,z,.35)),
   ...pos.map((_,i)=>near('Col'+(i+1),'قف هنا',[iff(N('v_t',i+1),[sfx('lose'),sayfor('مش اللون ده!',1)]),iff(E('v_t',i+1),[change('v_sc',1),give('coins'),sfx('ding'),sayfor('صح!',1),setv('v_t',0)]),iff(G('v_sc',10),[...coins(4),sfx('win'),sayfor('كسبت! ١٠ نقاط',3),setv('v_sc',0)])]))]},
  ['اللون المطلوب بيتقال كل ٥ ثواني.','اجري لدايرة اللون ده واقف عليها.','كل لون صح عملة، ١٠ نقاط جايزة كبيرة.']);}
/* 4 treasure */
{const cp=[['C1',-14,-10,'اتجاه الشجر القديم'],['C2',13,-12,'ورا الصخور الرمادي'],['C3',16,6,'جنب البحيرة'],['C4',-12,8,'قرب البيت الأحمر'],['C5',0,14,'على الطريق الجنوبي']];
 const hint=cp.map((c,i)=>iff(E('v_found',i),[sayfor('تلميح: صندوق '+c[3],4)]));
 MAPS('treasure',{amb:'island',title:'صيد الكنوز',desc:'دور على ٥ صناديق مخبية وافتح الصندوق الكبير',vars:[vv('لقيت','v_found'),...cp.map((c,i)=>vv('ص'+(i+1),'v_f'+(i+1)))],
  items:[W('day','grass'),{k:'lake',x:18,z:6,w:6,d:8},{k:'hill',x:-14,z:-13,r:4,h:3,c:'أخضر'},hs(13,-12,3,3,2.6,'رمادي'),hs(-12,11,5,5,3,'أحمر'),{k:'forest',x:-14,z:-6,w:8,d:6,n:6},{k:'forest',x:10,z:10,w:10,d:5,n:6},{k:'road',x:0,z:0,x2:0,z2:15,w:2,h:.12,c:'بني'},{k:'ring',x:0,z:0,r:3,n:6,y:1},{k:'box',x:0,z:-5,w:3,d:3,h:1.5,c:'بني'},
   {k:'hill',x:16,z:-14,r:3.5,h:2.5,c:'أخضر'},{k:'hill',x:-18,z:6,r:3,h:2,c:'أخضر'},hs(-6,-14,1.4,1.4,3,'رمادي'),hs(-3,-14,1.4,1.4,2,'رمادي'),hs(5,-8,1.4,6,1.6,'بيج'),hs(8,-8,2,2,3.4,'بيج'),
   hs(-18,-16,2,2,1.6,'رمادي'),hs(4,15,3,2,1.2,'بني'),{k:'forest',x:-8,z:16,w:8,d:4,n:5},{k:'forest',x:18,z:-6,w:4,d:8,n:4},{k:'lake',x:-6,z:-1,w:5,d:4},{k:'ring',x:12,z:-2,r:2.5,n:5,y:1},{k:'ring',x:-10,z:-8,r:2.5,n:5,y:1}],
  extra:[startv(['v_found',...cp.map((c,i)=>'v_f'+(i+1))],'الكنوز: ٥ صناديق مخبية، اسأل العجوز'),
   stn('Old',C.beige,-3,-1,[part('box',0,0,0,.8,1.2,.5,C.brown),part('ball',0,1.3,0,.7,.7,.7,C.beige),part('cone',0,1.7,0,.9,.6,.9,C.brown)]),
   near('Old','اسمع التلميح',[...hint,iff(G('v_found',5),[sayfor('كله لقيته! افتح الصندوق الكبير في الوسط',4)])]),
   ...cp.map(([n,x,z],i)=>stn(n,C.gold,x,z,[part('box',0,0,0,1.2,.7,.8,C.brown),part('box',0,.7,0,1.2,.25,.8,C.gold)])),
   ...cp.map(([n],i)=>near(n,'افتح الصندوق',[iff(E('v_f'+(i+1),1),[sayfor('فتحته قبل كده',2)]),iff(E('v_f'+(i+1),0),[setv('v_f'+(i+1),1),change('v_found',1),...coins(1),sfx('cash'),sayfor('لقيت صندوق! ',2)])])),
   stn('Grand',C.gold,0,-5,[part('box',0,0,0,2.4,1.2,1.4,C.dred),part('box',0,1.2,0,2.4,.4,1.4,C.gold)]),
   near('Grand','الصندوق الكبير',[iff(L('v_found',5),[sayfor('لازم تلاقي ٥ صناديق الأول',2)]),iff(G('v_found',5),[...coins(8),sfx('win'),sayfor('الكنز الكبير ليك! 💰',3),setv('v_found',0),...cp.map((c,i)=>setv('v_f'+(i+1),0))])])]},
  ['اسأل العجوز عن مكان الصندوق الجاي.','افتح الخمس صناديق.','بعدها افتح الصندوق الكبير في الوسط.']);}
/* 5 beach */
{const tr=[['T1',-12,-8],['T2',-6,-14],['T3',4,-10],['T4',12,-4],['T5',14,8],['T6',-10,6]];
 MAPS('beach',{amb:'island',title:'نضّف الشاطئ',desc:'اجمع الزبالة من الشاطئ وارميها في الصندوق',vars:[vv('شايل','v_carry'),vv('نضفت','v_clean'),...tr.map((c,i)=>vv('ز'+(i+1),'v_f'+(i+1)))],
  items:[W('day','sand'),{k:'lake',x:0,z:-22,w:50,d:12},{k:'forest',x:-16,z:12,w:8,d:6,n:5},{k:'forest',x:16,z:14,w:8,d:5,n:4},hs(8,12,5,4,2.6,'بيج'),hs(8,12,5.4,4.4,.5,'أحمر'),hs(-6,10,2,2,1.6,'أزرق'),{k:'road',x:-16,z:0,x2:16,z2:0,w:2,h:.1,c:'بني'}],
  extra:[startv(['v_carry','v_clean',...tr.map((c,i)=>'v_f'+(i+1))],'الشاطئ: جمّع الزبالة وارميها في الصندوق'),
   ...tr.map(([n,x,z])=>stn(n,C.grey,x,z,[part('cyl',0,0,0,.5,.7,.5,C.blue),part('box',.5,0,.3,.4,.2,.4,C.black)])),
   ...tr.map(([n],i)=>near(n,'خد الزبالة',[iff(E('v_f'+(i+1),1),[sayfor('خدتها قبل كده',1)]),iff(E('v_f'+(i+1),0),[setv('v_f'+(i+1),1),change('v_carry',1),sfx('pop'),sayfor('جمعت زبالة',1)])])),
   stn('Bin',C.green,-6,12.5,[part('cyl',0,0,0,1.2,1.3,1.2,C.green),part('cyl',0,1.3,0,1.4,.2,1.4,C.grey)]),
   near('Bin','ارمي الزبالة',[iff(L('v_carry',1),[sayfor('مفيش حاجة معاك',1)]),iff(G('v_carry',1),[give('coins'),iff(G('v_carry',3),[give('coins')]),iff(G('v_carry',5),[give('coins'),give('coins')]),setv('v_clean',add(getv('v_clean'),getv('v_carry'))),setv('v_carry',0),sfx('cash'),sayfor('شكراً! الشاطئ أنضف',2),iff(G('v_clean',6),[sfx('win'),sayfor('الشاطئ نضيف خالص! ',3),setv('v_clean',0),...tr.map((c,i)=>setv('v_f'+(i+1),0))])])])]},
  ['الزجاجات على الرمل. قرب منها وخدها.','ارمي اللي معاك في الصندوق الأخضر.','كل ما تجمع أكتر المكافأة تزيد.']);}
/* 6 bakery */
MAPS('bakery',{amb:'town',title:'المخبز',desc:'خد طلب الزبون واعمل الحاجة الصح وسلّمها',vars:[vv('طلب','v_ord'),vv('معاك','v_held'),vv('عملت','v_made')],
 items:[W('day','grass'),hs(0,-9,20,6,3.6,'بيج'),hs(0,-9,20.4,1,4.4,'أحمر'),hs(-12,5,5,5,2.6,'وردي'),hs(12,5,5,5,2.6,'أزرق'),{k:'road',x:0,z:-4,x2:0,z2:18,w:3,h:.12,c:'رمادي'},{k:'forest',x:-18,z:-4,w:3,d:8,n:4},{k:'forest',x:18,z:-4,w:3,d:8,n:4},{k:'ring',x:0,z:6,r:3,n:6,y:1}],
 extra:[startv(['v_ord','v_held','v_made'],'المخبز: خد الطلب من الزبون'),
  stn('Cust',C.orange,0,8,[part('box',0,0,0,.8,1.2,.5,C.orange),part('ball',0,1.3,0,.7,.7,.7,C.beige)]),
  near('Cust','خد الطلب',[iff(GG('v_ord',0),[sayfor('كمّل الطلب الأول',2)]),iff(E('v_ord',0),[setv('v_ord',rnd(1,3))]),iff(E('v_ord',1),[sayfor('عايز عيش طازة',3)]),iff(E('v_ord',2),[sayfor('عايز كيكة',3)]),iff(E('v_ord',3),[sayfor('عايز كوكيز',3)])]),
  stn('Bread',C.beige,-6,-5,[part('box',0,0,0,1.6,1,1,C.brown),part('ball',0,1,0,1.2,.7,.7,C.beige)]),
  stn('Cake',C.red,0,-5,[part('cyl',0,0,0,1.2,.8,1.2,C.white),part('cyl',0,.8,0,.9,.4,.9,C.red)]),
  stn('Cookie',C.brown,6,-5,[part('cyl',0,0,0,1.4,.3,1.4,C.brown),part('ball',0,.3,0,.3,.3,.3,C.black)]),
  ...['Bread','Cake','Cookie'].map((n,i)=>near(n,'اعمل '+['عيش','كيكة','كوكيز'][i],[iff(E('v_ord',0),[sayfor('خد الطلب من الزبون الأول',2)]),iff(GG('v_ord',0),[setv('v_held',i+1),sfx('pop'),sayfor('جهزت '+['العيش','الكيكة','الكوكيز'][i],2)])])),
  stn('Counter',C.gold,0,2,[part('box',0,0,0,3,1,.9,C.gold)]),
  near('Counter','سلّم الطلب',[iff(E('v_held',0),[sayfor('مفيش حاجة معاك',2)]),iff(and(GG('v_held',0),cmp('NEQ',getv('v_held'),getv('v_ord'))),[sfx('lose'),setv('v_held',0),sayfor('ده مش الطلب! اعمله تاني',2)]),iff(and(GG('v_held',0),cmp('EQ',getv('v_held'),getv('v_ord'))),[...coins(2),iff(G('v_made',4),[give('coins')]),sfx('cash'),change('v_made',1),setv('v_ord',0),setv('v_held',0),sayfor('الزبون مبسوط! +عملات',2)])])]},
 ['كلّم الزبون: الطلب بيتغير كل مرة.','اعمل الحاجة الصح من الفرن.','سلّمها عند الكاونتر. بعد ٥ طلبات المكافأة تزيد.']);
/* 7 gym */
MAPS('gym',{amb:'city',title:'الجيم',desc:'تمرن لحد ما تبقى بطل وافتح الغرفة الدهبية',vars:[vv('قوة','v_str'),vv('رتبة','v_rank')],
 items:[W('day','stone'),{k:'slab',x:0,z:-3,w:22,d:14,h:.3,c:'رمادي'},hs(0,-10,22,.5,4.4,'أزرق'),hs(-11,-3,.5,14,4.4,'أزرق'),hs(11,-3,.5,14,4.4,'أزرق'),hs(0,-10.3,4,.4,1.2,'أحمر'),hs(15,8,6,6,3.6,'ذهبي'),{k:'forest',x:-16,z:10,w:6,d:6,n:4},{k:'ring',x:0,z:8,r:3,n:6,y:1}],
 extra:[startv(['v_str','v_rank'],'الجيم: تمرن وزوّد قوتك'),
  stn('Bench',C.red,-6,-7,[part('box',0,0,0,2,.5,.8,C.black),part('box',0,.5,.9,2.8,.15,.15,C.grey)]),
  stn('Run',C.blue,0,-7,[part('box',0,0,0,1.2,.4,2.6,C.black),part('box',0,.4,-1,.15,1,.15,C.grey)]),
  stn('Bag',C.orange,6,-7,[part('cyl',0,0,0,.7,1.6,.7,C.red)]),
  ...['Bench','Run','Bag'].map(n=>near(n,'تمرن',[change('v_str',1),iff(G('v_rank',1),[change('v_str',1)]),sfx('knock'),iff(E('v_str',8),[setv('v_rank',1),...coins(2),sfx('win'),sayfor('رتبة برونز! بتتمرن بضعف',3)]),iff(E('v_str',24),[setv('v_rank',2),...coins(4),sfx('win'),sayfor('رتبة فضة! الغرفة الدهبية اتفتحت',3)])])),
  stn('Gold',C.gold,15,8,[part('box',0,0,0,3,1,3,C.gold),part('ball',0,1,0,1.4,1.4,1.4,C.yellow)]),
  near('Gold','الغرفة الدهبية',[iff(L('v_rank',2),[sayfor('محتاج رتبة فضة',2)]),iff(G('v_rank',2),[...coins(6),sfx('cash'),sayfor('جايزة الأبطال!',3),setv('v_rank',1),setv('v_str',8)])])]},
 ['تمرن على الجهاز: كل مرة قوة +١.','عند ٨ قوة بتبقى برونز وبتتمرن بضعف.','عند ٢٤ بتفتح الغرفة الدهبية وتاخد جايزة.']);
/* 8 volcano */
MAPS('volcano',{amb:'cave',title:'بركان الغضب',desc:'اطلع الجبل قبل ما اللافا تعلى',vars:[vv('نجاة','v_surv')],
 items:[W('sunset','dirt',1,'dim'),{k:'slab',x:0,z:0,w:44,d:44,h:.5,c:'بني'},{k:'hill',x:0,z:0,r:9,h:7,c:'أحمر'},{k:'hill',x:-14,z:-12,r:4,h:4.5,c:'رمادي'},{k:'hill',x:14,z:12,r:4,h:3.5,c:'رمادي'},hs(0,-12,3,3,2.6,'رمادي'),hs(10,-10,2.4,2.4,1.8,'رمادي'),{k:'ring',x:0,z:0,r:11,n:10,y:1},{k:'line',x:-14,z:-12,x2:0,z2:-3,n:8,y:1.4},{k:'pvp',hp:3}],
 extra:[link([H.water(.3),setv('v_surv',0),showvar('v_surv'),sayfor('البركان: اطلع فوق قبل اللافا',4),wait(2),forever([wait(6),sayfor('⚠ اللافا بتعلى!',2),H.water(1.4),wait(1.5),H.water(2.6),wait(1.5),H.water(3.6),wait(6),H.water(2),wait(1),H.water(.3),change('v_surv',1),give('coins'),sfx('win'),sayfor('نجيت من الموجة',2),wait(2),sayfor('☄ قنابل بركان!',2),rep(8,[{type:'ab6_zap',fields:{R:2.4},inputs:{X:{block:add({type:'abt_x'},rnd(-4,4))},Z:{block:add({type:'abt_z'},rnd(-4,4))}}},wait(1)])])],{type:'abt_start'}),
  link([forever([iff(inw,[{type:'ab6_hurt',fields:{N:1}},home,sayfor('اتحرقت! رجعت',2)]),wait(.3)])],{type:'abt_start'})]},
 ['اطلع الجبل الأحمر بسرعة لما اللافا تعلى.','اتفادى قنابل البركان على الدواير.','كل موجة تعديها عملة.']);
/* 9 camp */
MAPS('camp',{amb:'forest',title:'ليلة التخييم',desc:'اجمع حطب وولّع النار عشان تعدي الليل',vars:[vv('حطب','v_wood'),vv('نار','v_fire'),vv('ليالي','v_night')],
 items:[W('night','grass',1,'dim'),{k:'forest',x:-14,z:-8,w:10,d:10,n:8},{k:'forest',x:14,z:-8,w:10,d:10,n:8},{k:'forest',x:0,z:-18,w:16,d:5,n:8},{k:'hill',x:-18,z:10,r:4,h:3,c:'رمادي'},hs(8,8,3,3,1.8,'أخضر'),{k:'ring',x:0,z:2,r:3,n:6,y:1},{k:'line',x:-16,z:-6,x2:-2,z2:0,n:6,y:1}],
 extra:[startv(['v_wood','v_fire','v_night'],'التخييم: اجمع حطب وولّع النار قبل ما البرد يزيد'),
  ...[['Tree1',-12,-6],['Tree2',12,-6],['Tree3',0,-14],['Tree4',-4,-9]].map(([n,x,z])=>stn(n,C.brown,x,z,[part('cyl',0,0,0,.7,2,.7,C.brown),part('cone',0,2,0,2,2,2,C.green)])),
  ...['Tree1','Tree2','Tree3','Tree4'].map(n=>near(n,'اقطع حطب',[change('v_wood',1),sfx('knock'),sayfor('حطب +١',1)])),
  stn('Fire',C.orange,0,2,[part('cyl',0,0,0,1.6,.3,1.6,C.grey),part('cone',0,.3,0,1,1.2,1,C.orange)]),
  near('Fire','ولّع النار (٣ حطب)',[iff(E('v_fire',1),[sayfor('النار شغالة',2)]),iff(and(E('v_fire',0),L('v_wood',3)),[sayfor('محتاج ٣ حطب',2)]),iff(and(E('v_fire',0),G('v_wood',3)),[change('v_wood',-3),setv('v_fire',1),sfx('power'),sayfor('النار ولعت! دفا',2)])]),
  link([wait(14),forever([iff(E('v_fire',0),[{type:'ab6_hurt',fields:{N:1}},sfx('alarm'),sayfor('برد! ولّع النار',2)]),iff(E('v_fire',1),[setv('v_fire',0),change('v_night',1),give('coins'),sfx('ding'),sayfor('عدّت ليلة! النار طفت',3),iff(G('v_night',3),[...coins(4),sfx('win'),sayfor('كسبت التخييم!',3),setv('v_night',0)])]),wait(18)])],{type:'abt_start'})]},
 ['اقطع الشجر وخد حطب.','ولّع النار بـ ٣ حطب.','كل ٢٠ ثانية النار بتطفي والبرد بيضرك. ٣ ليالي = جايزة.']);
/* 10 hide and seek */
MAPS('hide',{amb:'spooky',title:'استغماية',desc:'استخبى من الباحثين فترة طويلة',vars:[vv('وقت','v_surv')],
 items:[W('dusk','grass',1,'dim'),{k:'pvp',hp:3},hs(-10,-8,6,5,3,'بني'),hs(10,-8,6,5,3,'رمادي'),hs(-10,8,6,5,3,'أحمر'),hs(10,8,6,5,3,'أزرق'),hs(0,0,4,4,2.4,'بنفسجي'),{k:'forest',x:0,z:-16,w:14,d:4,n:6},{k:'forest',x:0,z:16,w:14,d:4,n:6},{k:'ring',x:0,z:0,r:6,n:8,y:1},
  {k:'bot',name:'S1',x:-16,z:-14,hp:99,speed:2.6,dmg:1,c:'أسود'},{k:'bot',name:'S2',x:16,z:14,hp:99,speed:2.9,dmg:1,c:'أحمر'},
  hs(-20,0,2,8,2,'رمادي'),hs(20,0,2,8,2,'رمادي'),hs(-4,-10,3,3,1.8,'بني'),hs(4,10,3,3,1.8,'بني'),hs(-4,10,2,2,1.4,'أخضر'),hs(4,-10,2,2,1.4,'أخضر'),hs(-16,0,2.5,2.5,2.4,'بنفسجي'),hs(16,0,2.5,2.5,2.4,'بنفسجي'),
  {k:'forest',x:-20,z:-12,w:4,d:8,n:5},{k:'forest',x:20,z:12,w:4,d:8,n:5},{k:'road',x:-10,z:0,x2:10,z2:0,w:2,h:.12,c:'بني'},{k:'ring',x:-14,z:-14,r:2.5,n:5,y:1},{k:'ring',x:14,z:14,r:2.5,n:5,y:1}],
 extra:[startv(['v_surv'],'استغماية: استخبى ورا البيوت'),link([wait(8),forever([wait(10),change('v_surv',1),give('coins'),sfx('ding'),iff(G('v_surv',5),[...coins(3),sfx('win'),sayfor('عديت ٥ جولات! بطل',3),setv('v_surv',0)])])],{type:'abt_start'})]},
 ['الروبوتين الأسود والأحمر بيدوروا عليك.','استخبى ورا البيوت واتحرك.','كل ١٠ ثواني عملة، ٥ جولات جايزة.']);
/* 11 bridge */
{const it=[W('day','grass'),{k:'slab',x:0,z:0,w:8,d:5,h:.8,c:'أخضر'}];for(let i=0;i<8;i++)it.push({k:'box',x:(i%2?1.6:-1.6),z:4+i*2.3,w:1.4,d:1.4,h:.8,c:i%3?'بني':'بيج'});
 it.push({k:'slab',x:0,z:23,w:6,d:4,h:.8,c:'أزرق'});for(let i=0;i<8;i++)it.push({k:'box',x:(i%2?-1.8:1.8),z:28+i*2.3,w:1.3,d:1.3,h:.8,c:i%2?'أحمر':'برتقالي'});it.push({k:'slab',x:0,z:47,w:8,d:4,h:.8,c:'أخضر'},{k:'hill',x:-14,z:20,r:5,h:3,c:'رمادي'},{k:'forest',x:-12,z:40,w:6,d:6,n:4});
 MAPS('bridge',{amb:'wind',title:'الجسر المعلق',desc:'٣ مراحل فوق الماية، مع نقط حفظ',vars:[vv('مرحلة','v_cp')],items:it,
  extra:[startv(['v_cp'],'الجسر: عدّي المراحل'),link([H.water(.3),forever([iff(inw,[iff(E('v_cp',0),[home]),iff(E('v_cp',1),[gt(0,23)]),iff(E('v_cp',2),[gt(0,47)]),sfx('splash'),sayfor('وقعت! رجعت لآخر نقطة',2)]),wait(.3)])],{type:'abt_start'}),
   stn('Check1',C.blue,0,23.2,[part('cyl',0,0,0,.2,2.4,.2,C.grey),part('box',.5,1.9,0,1,.6,.1,C.blue)]),near('Check1','احفظ المكان',[setv('v_cp',1),give('coins'),sfx('ding'),sayfor('نقطة حفظ ١',2)]),
   stn('Check2',C.green,0,47.2,[part('cyl',0,0,0,.2,2.4,.2,C.grey),part('box',.5,1.9,0,1,.6,.1,C.green)]),near('Check2','احفظ المكان',[setv('v_cp',2),give('coins'),sfx('ding'),sayfor('نقطة حفظ ٢',2)]),
   stn('Flag',C.gold,0,48.4,[part('cyl',0,0,0,.2,3,.2,C.grey),part('box',.5,2.4,0,1,.6,.1,C.gold)]),near('Flag','خد العلم',[...coins(4),sfx('win'),sayfor('عدّيت الجسر كله! 🏆',3),setv('v_cp',0),home])]},
  ['٣ مراحل: بداية وسط ونهاية.','لو وقعت بترجع لآخر علم اتحط.','الأعلام الزرقا والخضرا بتحفظ تقدمك.']);}
/* 12 mail */
{const hn=['الأحمر','الأزرق','الأخضر','الأصفر'],hc=['أحمر','أزرق','أخضر','أصفر'],hp2=[[-12,6],[12,6],[-12,-8],[12,-8]];
 MAPS('mail',{amb:'town',title:'ساعي البريد',desc:'وصّل الجوابات للبيت الصح',vars:[vv('جواب','v_let'),vv('وصلت','v_done')],
  items:[W('day','grass'),...hp2.map(([x,z],i)=>hs(x,z,5,5,2.8+i%2*.8,hc[i])),hs(0,-16,6,4,2.6,'بيج'),{k:'road',x:0,z:-12,x2:0,z2:14,w:3,h:.12,c:'رمادي'},{k:'road',x:-14,z:0,x2:14,z2:0,w:3,h:.12,c:'رمادي'},{k:'forest',x:-18,z:14,w:6,d:5,n:4},{k:'forest',x:18,z:14,w:6,d:5,n:4},{k:'ring',x:0,z:0,r:3,n:6,y:1}],
  extra:[startv(['v_let','v_done'],'البريد: خد جواب من المكتب'),
   stn('Post',C.blue,0,-13,[part('box',0,0,0,2,1.2,.9,C.blue),part('box',0,1.2,0,2.2,.2,1,C.red)]),
   near('Post','خد جواب',[iff(GG('v_let',0),[sayfor('وصّل الجواب اللي معاك الأول',2)]),iff(E('v_let',0),[setv('v_let',rnd(1,4))]),...hn.map((n,i)=>iff(E('v_let',i+1),[sayfor('الجواب للبيت '+n,3)]))]),
   ...hp2.map(([x,z],i)=>stn('House'+(i+1),C.gold,x+(x<0?3.5:-3.5),z+2.5,[part('box',0,0,0,.5,1,.5,C.brown),part('box',0,1,0,.7,.3,.5,C.red)])),
   ...hp2.map((p,i)=>near('House'+(i+1),'سلّم الجواب',[iff(E('v_let',0),[sayfor('معاكش جواب',2)]),iff(and(GG('v_let',0),N('v_let',i+1)),[sfx('lose'),sayfor('الجواب ده مش لهنا',2)]),iff(E('v_let',i+1),[change('v_done',1),setv('v_let',0),...coins(2),sfx('cash'),sayfor('وصل الجواب! ✉',2),iff(G('v_done',5),[...coins(3),sfx('win'),sayfor('ساعي ممتاز! مكافأة',3),setv('v_done',0)])])]))]},
  ['خد جواب من مكتب البريد.','اعرف البيت من الرسالة وروحله.','كل ٥ جوابات مكافأة كبيرة.']);}
/* 13 space */
MAPS('space',{amb:'cave',title:'محطة الفضاء',desc:'صلّح الأعطال قبل ما الأكسجين يخلص',vars:[vv('اتصلح','v_fixed'),vv('دور','v_round')],
 items:[W('night','stone',0,'dim'),{k:'slab',x:0,z:0,w:30,d:22,h:.4,c:'رمادي'},hs(0,-11,30,.5,4,'أبيض'),hs(-15,0,.5,22,4,'أبيض'),hs(15,0,.5,22,4,'أبيض'),hs(0,11,30,.5,4,'أبيض'),hs(0,0,6,5,2.2,'أزرق'),{k:'ring',x:0,z:0,r:6,n:8,y:1},{k:'line',x:-13,z:-9,x2:13,z2:9,n:8,y:1}],
 extra:[startv(['v_fixed','v_round'],'المحطة: صلّح الأجهزة التلاتة قبل ما الأكسجين يخلص'),
  ...[['P1',-11,-8,C.red],['P2',0,-9,C.orange],['P3',11,-8,C.green]].map(([n,x,z,c],i)=>stn(n,c,x,z,[part('box',0,0,0,2,1.4,.8,C.grey),part('box',0,1.4,.3,1.4,.6,.2,c)])),
  ...['P1','P2','P3'].map((n,i)=>near(n,'صلّح الجهاز',[iff(G('v_fixed',i+1),[sayfor('الجهاز ده اتصلح',1)]),iff(E('v_fixed',i),[change('v_fixed',1),sfx('power'),sayfor('اتصلح!',2),iff(E('v_fixed',3),[change('v_round',1),...coins(3),sfx('win'),sayfor('المحطة اشتغلت! جولة جديدة',3),setv('v_fixed',0)])]),iff(L('v_fixed',i),[sayfor('صلّح الجهاز اللي قبله الأول',2)])])),
  link([wait(12),forever([iff(L('v_fixed',3),[{type:'ab6_hurt',fields:{N:1}},sfx('alarm'),sayfor('الأكسجين بيقل!',2)]),wait(16)])],{type:'abt_start'}),
  link([wait(8),forever([wait(9),{type:'ab6_zap',fields:{R:2.2},inputs:{X:{block:add({type:'abt_x'},rnd(-3,3))},Z:{block:add({type:'abt_z'},rnd(-3,3))}}}])],{type:'abt_start'})]},
 ['صلّح الأجهزة بالترتيب P1 ثم P2 ثم P3.','الأكسجين بيقل كل ١٦ ثانية.','اتفادى الشرار الأحمر.']);
/* 14 boss */
MAPS('boss',{amb:'spooky',title:'معركة الزعيم',desc:'اشتري سلاح واهزم الزعيم الأسود',vars:[],
 items:[W('night','stone',1,'dim'),{k:'pvp',hp:6},{k:'fort',x:0,z:-10,w:10,d:8,c:'أسود'},{k:'ring',x:0,z:0,r:7,n:12,y:1},hs(-12,6,3,3,2.4,'رمادي'),hs(12,6,3,3,2.4,'رمادي'),{k:'forest',x:-18,z:-10,w:5,d:12,n:5},{k:'forest',x:18,z:-10,w:5,d:12,n:5},
  {k:'bot',name:'BOSS',x:0,z:-8,hp:14,speed:2.2,dmg:2,c:'أسود'},{k:'bot',name:'G1',x:-9,z:-4,hp:3,speed:2.5,dmg:1,c:'بنفسجي'},{k:'bot',name:'G2',x:9,z:-4,hp:3,speed:2.5,dmg:1,c:'بنفسجي'},
  {k:'slab',x:0,z:-10,w:18,d:14,h:.25,c:'رمادي'},hs(-9,-16,1.5,1.5,5,'أسود'),hs(9,-16,1.5,1.5,5,'أسود'),hs(-9,-3,1.5,1.5,4,'أسود'),hs(9,-3,1.5,1.5,4,'أسود'),
  hs(-6,3,2,2,1.4,'رمادي'),hs(6,3,2,2,1.4,'رمادي'),hs(0,4,2,2,1.4,'أحمر'),hs(-15,12,4,2,1.8,'بني'),hs(15,12,4,2,1.8,'بني'),{k:'ring',x:-14,z:0,r:3,n:6,y:1},{k:'ring',x:14,z:0,r:3,n:6,y:1}],
 extra:[stn('Shop',C.gold,0,10,[part('box',0,0,0,1.8,1,.8,C.gold),part('box',0,1,0,2,.2,1,C.red)]),stn('Heal',C.green,-6,10,[part('box',0,0,0,1,.8,.8,C.green),part('box',0,.8,0,.5,.3,.5,C.white)]),
  near('Shop','افتح الدكان',[{type:'ab6_shop',fields:{L:'sword:15,shield:20,wand:30'}}]),near('Heal','اتعالج',[hp(6),sfx('power'),sayfor('رجعت قلوبك',2)]),
  link([sayfor('الزعيم الأسود ظهر! جهّز سلاحك',4),sfx('siren')],{type:'abt_start'})]},
 ['اجمع كوينز واشتري سيف ودرع من الدكان.','الزعيم عنده ١٤ صحة ويضرب بقوة ٢.','العلاج جنب الدكان.']);
}
go();
})();
