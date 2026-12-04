/* v36 hand-built maps (original names/art). Uses helpers from builtin.js */
(function(){
function go(){
const H=window.ablBH;if(!H||!window.ablBReg)return setTimeout(go,200);
const {link,sayfor,wait,hp,iff,change,setv,getv,cmp,rnd,showvar,sfx,part,stn,near,give,forever,rep,C}=H;
const inw={type:'ab6_inwater'};const home={type:'ab2_home'};
const startv=(vs,msg)=>link([...vs.map(v=>setv(v,0)),...vs.map(showvar),sayfor(msg,4)],{type:'abt_start'});
const fall=()=>link([H.water(.3),forever([iff(inw,[home,sfx('splash'),sayfor('وقعت! ابدأ من الأول',2)]),wait(.3)])],{type:'abt_start'});
function R(seed){let a=seed;return ()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296}}
/* ---------- obby ---------- */
function obby(id,title,desc,o){const r=R(o.seed);const it=[{k:'world',sky:o.sky,floor:o.floor,fog:o.fog||0,light:o.light||'day'},
 {k:'slab',x:0,z:0,w:10,d:6,h:.8,c:o.c1}];
 let x=0;for(let i=0;i<6;i++){const z=4.6+i*1.9;x=i%2?(r()*2.5+1.2):-(r()*2.5+1.2);it.push({k:'box',x:Math.round(x*10)/10,z:Math.round(z*10)/10,w:1.9,d:1.9,h:.8,c:i%2?o.c2:o.c3})}
 it.push({k:'slab',x:0,z:17,w:6,d:3,h:.8,c:o.c1},{k:'path',x:0,z:19,dx:0,dz:1.2,n:4,rise:.5});
 it.push({k:'box',x:-9,z:10,w:2,d:2,h:o.tall||3,c:o.c3},{k:'box',x:9,z:6,w:2,d:2,h:2,c:o.c3});
 for(const f of (o.extra||[]))it.push(f);
 it.push({k:'line',x:-1,z:5,x2:1,z2:15,n:6,y:1.6});
 MAPS(id,{amb:o.amb,title,desc,vars:[{name:'فوز',id:'v_win'}],items:it,extra:[startv(['v_win'],title+': اقفز على الحجارة وطلّع الدرج للعلم'),fall(),
  stn('Flag',C.gold,0,22.6,[part('cyl',0,0,0,.2,2.8,.2,C.grey),part('box',.5,2.2,0,1,.6,.1,C.red)]),
  near('Flag','خد العلم',[change('v_win',1),give('coins'),give('coins'),sfx('win'),sayfor('كسبت! فزت '+'🏆',3),home])]},
  ['الأرض ماية: اقفز على الحجارة. لو وقعت بترجع للبداية.','اطلع الدرج وخد العلم عشان تكسب عملات.','اجمع الكوينز في الطريق.']);}
function MAPS(id,d,how,sh){window.ablBReg(id,d,how,sh)}
obby('skyobby','أوبي السما','اقفز فوق الحجارة وطلّع الدرج للعلم',{seed:11,sky:'day',floor:'grass',c1:'أخضر',c2:'أبيض',c3:'أزرق',amb:'island',tall:4});
obby('iceobby','أوبي التلج','أرض التلج: حجارة صغيرة وماية متلجة',{seed:23,sky:'sunset',floor:'snow',fog:1,c1:'أبيض',c2:'أزرق',c3:'رمادي',amb:'snow',cy:3.2,extra:[{k:'forest',x:-16,z:12,w:6,d:8,n:5}]});
obby('candyobby','أوبي الحلويات','طريق الحلويات الملونة',{seed:37,sky:'day',floor:'sand',c1:'وردي',c2:'أصفر',c3:'بنفسجي',amb:'fun',tall:5});
/* ---------- farm ---------- */
MAPS('farm',{amb:'town',title:'مزرعة السعادة',desc:'ازرع القمح واستنى واحصد وبيع المحصول',
 vars:[{name:'محصول',id:'v_crop'},{name:'حالة',id:'v_st'},{name:'فلوس',id:'v_money'}],
 items:[{k:'world',sky:'day',floor:'grass',fog:0,light:'day'},
  {k:'slab',x:-8,z:-8,w:9,d:7,h:.3,c:'بني'},{k:'box',x:-12.5,z:-8,w:.3,d:7,h:.9,c:'بيج'},{k:'box',x:-3.5,z:-8,w:.3,d:7,h:.9,c:'بيج'},{k:'box',x:-8,z:-11.5,w:9,d:.3,h:.9,c:'بيج'},
  {k:'box',x:10,z:-10,w:7,d:6,h:3,c:'أحمر'},{k:'box',x:10,z:-10,w:7.4,d:2,h:4.2,c:'بني'},
  {k:'box',x:10,z:8,w:3,d:3,h:2,c:'بيج'},{k:'box',x:-10,z:10,w:5,d:5,h:2.6,c:'أزرق'},
  {k:'lake',x:-2,z:11,w:7,d:6},{k:'road',x:0,z:-2,x2:0,z2:15,w:2,h:.15,c:'بني'},{k:'road',x:-3,z:-2,x2:10,z2:-2,w:2,h:.15,c:'بني'},
  {k:'forest',x:17,z:3,w:4,d:12,n:6},{k:'forest',x:-17,z:-2,w:4,d:6,n:4},{k:'hill',x:16,z:15,r:4,h:3,c:'أخضر'},
  {k:'line',x:-11,z:-6,x2:-5,z2:-6,n:5,y:.8},{k:'line',x:-11,z:-9,x2:-5,z2:-9,n:5,y:.8},
  {k:'obj',name:'Tractor',shape:'car',x:3,z:6,c:'أخضر'}],
 extra:[startv(['v_crop','v_st','v_money'],'مزرعة السعادة: ازرع ← استنى ← احصد ← بيع'),
  stn('Field',C.brown,-8,-8,[part('box',0,0,0,2.4,.3,2.4,C.brown),part('cone',-.6,.3,-.6,.3,.5,.3,C.green),part('cone',.6,.3,.6,.3,.5,.3,C.green)]),
  stn('Barn',C.red,10,-6,[part('box',0,0,0,1.4,.9,.8,C.white),part('box',0,.9,0,1.6,.2,1,C.dred)]),
  stn('Well',C.lblue,-3,8,[part('cyl',0,0,0,1,.7,1,C.grey),part('box',0,.7,0,1.2,.1,.2,C.brown)]),
  near('Field','ازرع القمح',[iff(cmp('EQ',getv('v_st'),0),[setv('v_st',1),sfx('pop'),sayfor('زرعت! استنى شوية',2),wait(4),setv('v_st',2),sfx('ding'),sayfor('القمح جاهز! احصده',3)]),iff(cmp('EQ',getv('v_st'),2),[change('v_crop',1),setv('v_st',0),sfx('coin'),sayfor('حصدت! روح البيع',2)])]),
  near('Barn','بيع المحصول',[iff(cmp('GT',getv('v_crop'),0),[change('v_money',5),setv('v_crop',0),give('coins'),sfx('cash'),sayfor('بعت المحصول!',2)]),iff(cmp('EQ',getv('v_crop'),0),[sayfor('معاكش محصول',2)])]),
  near('Well','اشرب وارجع قلوبك',[hp(5),sfx('splash'),sayfor('ميّة طازة!',2)])]},
 ['ازرع في الحقل، استنى، ثم احصد.','بيع المحصول في الحظيرة وخد عملات.','اركب الجرار وسوق في المزرعة.']);
/* ---------- fishing ---------- */
MAPS('fish',{amb:'island',title:'صيد السمك',desc:'ارمي السنارة، اصطاد السمك وبيعه في السوق',
 vars:[{name:'سمك',id:'v_fish'},{name:'فلوس',id:'v_money'}],
 items:[{k:'world',sky:'sunset',floor:'sand',fog:0,light:'day'},
  {k:'lake',x:0,z:-9,w:14,d:12},{k:'lake',x:-12,z:-6,w:8,d:10},{k:'lake',x:12,z:-6,w:8,d:10},
  {k:'slab',x:0,z:2,w:8,d:2.5,h:.5,c:'بني'},{k:'box',x:-3,z:0,w:.4,d:.4,h:1.2,c:'بني'},{k:'box',x:3,z:0,w:.4,d:.4,h:1.2,c:'بني'},
  {k:'box',x:0,z:12,w:6,d:5,h:3,c:'أزرق'},{k:'box',x:0,z:12,w:6.4,d:5.4,h:.8,c:'أبيض'},{k:'box',x:-12,z:12,w:3,d:3,h:2.4,c:'بيج'},{k:'box',x:13,z:13,w:3,d:3,h:2.4,c:'بيج'},
  {k:'forest',x:-17,z:5,w:4,d:8,n:4},{k:'forest',x:17,z:3,w:4,d:8,n:4},{k:'hill',x:0,z:-19,r:5,h:3,c:'رمادي'},
  {k:'line',x:-5,z:5,x2:5,z2:5,n:6,y:1}],
 extra:[startv(['v_fish','v_money'],'صيد السمك: اوقف على الرصيف واصطاد وبيع في السوق'),
  stn('Pond',C.lblue,0,-1.2,[part('ball',0,.3,0,1.2,.2,1.2,C.lblue)]),
  stn('Market',C.blue,0,9,[part('box',0,0,0,1.6,1,.8,C.white),part('box',0,1,0,1.8,.2,1,C.blue)]),
  near('Pond','ارمي السنارة',[sayfor('رميت السنارة...',1),wait(2),iff(cmp('GT',rnd(1,10),3),[change('v_fish',1),sfx('splash'),sayfor('صدت سمكة!',2)]),iff(cmp('LT',rnd(1,10),4),[sfx('pop'),sayfor('فلتت منك السمكة',2)])]),
  near('Market','بيع السمك',[iff(cmp('GT',getv('v_fish'),0),[change('v_money',3),setv('v_fish',0),give('coins'),sfx('cash'),sayfor('بعت السمك!',2)]),iff(cmp('EQ',getv('v_fish'),0),[sayfor('معاكش سمك',2)])])]},
 ['اوقف عند الرصيف واضغط ارمي السنارة.','مش كل رمية بتصيد، جرب تاني.','بيع السمك في السوق وخد عملات.']);
/* ---------- monster run ---------- */
MAPS('monster',{amb:'spooky',title:'اهرب من الوحوش',desc:'اجمع الكوينز واهرب من الوحوش المخيفة',
 vars:[{name:'نجاة',id:'v_win'}],
 items:[{k:'world',sky:'night',floor:'grass',fog:1,light:'dim'},{k:'pvp',hp:5},
  {k:'fort',x:0,z:0,w:10,d:10,c:'رمادي'},{k:'forest',x:-14,z:-14,w:10,d:10,n:8},{k:'forest',x:14,z:14,w:10,d:10,n:8},{k:'forest',x:14,z:-14,w:8,d:8,n:6},{k:'forest',x:-14,z:14,w:8,d:8,n:6},
  {k:'box',x:-15,z:0,w:2,d:2,h:2.5,c:'رمادي'},{k:'box',x:15,z:1,w:2,d:2,h:2.5,c:'رمادي'},{k:'hill',x:0,z:-18,r:4,h:3,c:'رمادي'},
  {k:'ring',x:0,z:0,r:3,n:8,y:1},{k:'line',x:-18,z:-3,x2:18,z2:3,n:10,y:1},{k:'ring',x:-14,z:-14,r:3,n:6,y:1},{k:'ring',x:14,z:14,r:3,n:6,y:1},
  {k:'bot',name:'M1',x:-12,z:-10,hp:3,speed:2.6,dmg:1,c:'أخضر'},{k:'bot',name:'M2',x:12,z:12,hp:3,speed:2.8,dmg:1,c:'بنفسجي'},{k:'bot',name:'M3',x:12,z:-12,hp:3,speed:3,dmg:1,c:'أحمر'}],
 extra:[startv(['v_win'],'اهرب من الوحوش واجمع كل الكوينز'),
  link([forever([iff(cmp('EQ',{type:'ab3_left'},0),[change('v_win',1),sfx('win'),sayfor('جمعت كل الكوينز وهربت! 🏆',3),wait(5)]),wait(.5)])],{type:'abt_start'})]},
 ['الوحوش بتجري وراك. اضربها بالسيف أو اهرب.','اجمع كل الكوينز في الخريطة تكسب.','قلوبك ٥.']);

/* ---------- batch 2 ---------- */
const zap=(r)=>({type:'ab6_zap',fields:{R:r},inputs:{X:{block:H.add({type:'abt_x'},rnd(-5,5))},Z:{block:H.add({type:'abt_z'},rnd(-5,5))}}});
const water=H.water;
MAPS('tsunami',{amb:'island',title:'برج الموجة',desc:'الموجة العملاقة جاية! اطلع أعلى البرج',
 vars:[{name:'نجاة',id:'v_surv'}],
 items:[{k:'world',sky:'sunset',floor:'sand',fog:0,light:'day'},
  {k:'slab',x:0,z:0,w:38,d:38,h:.5,c:'بيج'},{k:'hill',x:0,z:0,r:7,h:6,c:'رمادي'},{k:'hill',x:0,z:0,r:4,h:5,c:'بني'},
  {k:'path',x:-12,z:-12,dx:1.6,dz:1.6,n:8,rise:.6},{k:'path',x:12,z:12,dx:-1.6,dz:-1.6,n:8,rise:.6},
  {k:'box',x:-15,z:10,w:3,d:3,h:3,c:'أحمر'},{k:'box',x:15,z:-10,w:3,d:3,h:3.4,c:'أزرق'},{k:'box',x:14,z:12,w:2,d:2,h:2,c:'بيج'},
  {k:'forest',x:-16,z:-3,w:4,d:8,n:4},{k:'ring',x:0,z:0,r:4.5,n:8,y:6.2},{k:'line',x:-12,z:-12,x2:-4,z2:-4,n:6,y:1.6}],
 extra:[startv(['v_surv'],'برج الموجة: اطلع القمة قبل الموجة'),
  link([water(.3),forever([wait(6),sayfor('🌊 موجة جاية! اطلع القمة',3),water(1.5),wait(1),water(3),wait(1),water(4.5),wait(5),water(3),wait(1),water(1),wait(1),water(.3),change('v_surv',1),sfx('win')])],{type:'abt_start'}),
  link([forever([iff({type:'ab6_inwater'},[{type:'ab6_hurt',fields:{N:1}},home,sayfor('الموجة خدتك! رجعت',2)]),wait(.3)])],{type:'abt_start'})]},
 ['الموجة بتعلى كل شوية. اطلع القمة قبلها.','لو الموجة جابتك بتخسر قلب وترجع.','كل موجة تعديها بنجاح بتزود نجاتك.']);
MAPS('meteor',{amb:'space',title:'عاصفة النيازك',desc:'نيازك بتقع من السما! اجمع الكوينز واتفادى',
 vars:[{name:'نجاة',id:'v_surv'}],
 items:[{k:'world',sky:'night',floor:'stone',fog:0,light:'dim'},{k:'pvp',hp:5},
  {k:'slab',x:0,z:0,w:34,d:34,h:.4,c:'رمادي'},{k:'box',x:-9,z:-9,w:3,d:3,h:1.6,c:'بنفسجي'},{k:'box',x:9,z:9,w:3,d:3,h:1.6,c:'بنفسجي'},{k:'box',x:-9,z:9,w:2,d:2,h:2.6,c:'أزرق'},{k:'box',x:9,z:-9,w:2,d:2,h:2.6,c:'أزرق'},
  {k:'hill',x:0,z:0,r:3,h:2.2,c:'رمادي'},{k:'ring',x:0,z:0,r:6,n:10,y:1},{k:'ring',x:0,z:0,r:12,n:12,y:1},{k:'line',x:-15,z:-15,x2:15,z2:15,n:10,y:1}],
 extra:[startv(['v_surv'],'عاصفة النيازك: اتحرك واجمع الكوينز'),
  link([forever([wait(4),sayfor('☄ نيازك!',2),rep(10,[zap(2.4),wait(.8)]),wait(2),change('v_surv',1),sfx('win')])],{type:'abt_start'})]},
 ['النيازك بتنزل على الدواير. اجري بره الدايرة.','اجمع الكوينز بين النيازك.','قلوبك ٥.']);
MAPS('race',{amb:'city',title:'سباق العربيات',desc:'اركب العربية وعدّي كل نقاط السباق',
 vars:[{name:'لفة',id:'v_lap'},{name:'نقطة',id:'v_cp'}],
 items:[{k:'world',sky:'day',floor:'grass',fog:0,light:'day'},
  {k:'road',x:-14,z:-14,x2:14,z2:-14,w:5,h:.25,c:'أسود'},{k:'road',x:14,z:-14,x2:14,z2:14,w:5,h:.25,c:'أسود'},{k:'road',x:14,z:14,x2:-14,z2:14,w:5,h:.25,c:'أسود'},{k:'road',x:-14,z:14,x2:-14,z2:-14,w:5,h:.25,c:'أسود'},
  {k:'box',x:0,z:0,w:12,d:12,h:2,c:'أخضر'},{k:'box',x:0,z:0,w:6,d:6,h:4,c:'رمادي'},{k:'forest',x:-20,z:0,w:3,d:20,n:5},{k:'forest',x:20,z:0,w:3,d:20,n:5},
  {k:'box',x:-4,z:-18,w:.5,d:.5,h:3,c:'أحمر'},{k:'box',x:4,z:-18,w:.5,d:.5,h:3,c:'أحمر'},{k:'box',x:-4,z:-18,w:8.5,d:.4,h:.4,c:'أبيض'},
  {k:'obj',name:'Car1',shape:'car',x:-2,z:-14,c:'أحمر'},{k:'obj',name:'Car2',shape:'car',x:2,z:-14,c:'أزرق'},
  {k:'line',x:-14,z:-14,x2:14,z2:-14,n:6,y:1},{k:'line',x:14,z:-14,x2:14,z2:14,n:6,y:1}],
 extra:[startv(['v_lap','v_cp'],'سباق: اركب عربية وعدّي النقاط الثلاثة ثم خط النهاية'),
  stn('P1',C.blue,14,0,[part('box',0,0,0,.4,2.6,.4,C.blue),part('box',0,2.6,0,3,.4,.4,C.blue)]),
  stn('P2',C.green,0,14,[part('box',0,0,0,.4,2.6,.4,C.green),part('box',0,2.6,0,.4,.4,3,C.green)]),
  stn('P3',C.orange,-14,0,[part('box',0,0,0,.4,2.6,.4,C.orange),part('box',0,2.6,0,3,.4,.4,C.orange)]),
  stn('Finish',C.gold,0,-18,[part('box',0,0,0,.4,.4,.4,C.gold)]),
  near('P1','نقطة ١',[iff(cmp('EQ',getv('v_cp'),0),[setv('v_cp',1),sfx('ding'),sayfor('نقطة ١ ✔',2)])]),
  near('P2','نقطة ٢',[iff(cmp('EQ',getv('v_cp'),1),[setv('v_cp',2),sfx('ding'),sayfor('نقطة ٢ ✔',2)])]),
  near('P3','نقطة ٣',[iff(cmp('EQ',getv('v_cp'),2),[setv('v_cp',3),sfx('ding'),sayfor('نقطة ٣ ✔',2)])]),
  near('Finish','خط النهاية',[iff(cmp('EQ',getv('v_cp'),3),[change('v_lap',1),setv('v_cp',0),give('coins'),give('coins'),sfx('win'),sayfor('لفة كاملة! 🏁',3)]),iff(cmp('LT',getv('v_cp'),3),[sayfor('فاتك نقط، كمّل اللفة',2)])])]},
 ['اضغط على العربية واركبها وسوق حوالين الحلبة.','عدّي النقط ١ و٢ و٣ بالترتيب ثم خط النهاية.','كل لفة بتديك عملات.']);
MAPS('icecream',{amb:'fun',title:'محل الأيس كريم',desc:'اغرف الأيس كريم، زيّنه، وسلّمه للزباين',
 vars:[{name:'تسليم',id:'v_del'},{name:'حالة',id:'v_st'}],
 items:[{k:'world',sky:'pink',floor:'sand',fog:0,light:'bright'},
  {k:'slab',x:0,z:-9,w:16,d:8,h:.35,c:'وردي'},{k:'box',x:0,z:-14,w:16,d:.5,h:3,c:'أبيض'},{k:'box',x:-8,z:-9,w:.5,d:8,h:3,c:'أبيض'},{k:'box',x:8,z:-9,w:.5,d:8,h:3,c:'أبيض'},
  {k:'box',x:0,z:-5.5,w:10,d:.8,h:1,c:'بني'},{k:'box',x:-14,z:6,w:4,d:4,h:2.6,c:'أزرق'},{k:'box',x:14,z:6,w:4,d:4,h:2.6,c:'أصفر'},
  {k:'forest',x:-17,z:-6,w:3,d:6,n:3},{k:'forest',x:17,z:-6,w:3,d:6,n:3},{k:'road',x:0,z:-4,x2:0,z2:18,w:3,h:.15,c:'بيج'},{k:'ring',x:0,z:8,r:3,n:6,y:1}],
 extra:[startv(['v_del','v_st'],'محل الأيس كريم: اغرف ← زيّن ← سلّم'),
  stn('Freezer',C.lblue,-4,-10,[part('box',0,0,0,1.8,1,1.2,C.white),part('ball',-.4,1,0,.7,.7,.7,'#f3b6d0'),part('ball',.4,1,0,.7,.7,.7,'#a0d8ef')]),
  stn('Sprinkles',C.red,4,-10,[part('box',0,0,0,1.2,.9,1.2,C.red),part('cone',0,.9,0,.6,.7,.6,C.yellow)]),
  stn('Kid',C.blue,0,10,[part('box',0,0,0,.9,1.2,.5,C.blue),part('ball',0,1.2,0,.7,.7,.7,C.beige)]),
  near('Freezer','اغرف أيس كريم',[iff(cmp('EQ',getv('v_st'),0),[setv('v_st',1),sfx('pop'),sayfor('غرفت! زيّنه',2)])]),
  near('Sprinkles','زيّن بالرشّ',[iff(cmp('EQ',getv('v_st'),1),[setv('v_st',2),sfx('ding'),sayfor('جميل! سلّمه للطفل',2)]),iff(cmp('EQ',getv('v_st'),0),[sayfor('اغرف الأول',2)])]),
  near('Kid','سلّم الأيس كريم',[iff(cmp('EQ',getv('v_st'),2),[change('v_del',1),setv('v_st',0),give('coins'),sfx('cash'),sayfor('الطفل فرحان! 🍦',2)]),iff(cmp('LT',getv('v_st'),2),[sayfor('الطفل مستني أيس كريم',2)])])]},
 ['اغرف من التلاجة وزيّن بالرشّ.','سلّم الأيس كريم للطفل وخد عملات.','الأونلاين: شوف لاعبين تانيين في المحل.']);
MAPS('zoo',{amb:'forest',title:'حديقة الحيوان',desc:'أطعم الحيوانات وخليهم سعدا',
 vars:[{name:'مأكّل',id:'v_fed'},{name:'أكل',id:'v_food'}],
 items:[{k:'world',sky:'day',floor:'grass',fog:0,light:'day'},
  {k:'road',x:-16,z:0,x2:16,z2:0,w:3,h:.15,c:'بيج'},{k:'road',x:0,z:-16,x2:0,z2:16,w:3,h:.15,c:'بيج'},
  {k:'fort',x:-11,z:-11,w:8,d:8,c:'بني'},{k:'fort',x:11,z:-11,w:8,d:8,c:'رمادي'},{k:'fort',x:-11,z:11,w:8,d:8,c:'بيج'},{k:'lake',x:11,z:11,w:8,d:7},
  {k:'box',x:0,z:6,w:3,d:3,h:2.4,c:'أحمر'},{k:'forest',x:0,z:-17,w:12,d:3,n:6},{k:'forest',x:-3,z:17,w:5,d:3,n:3},{k:'ring',x:0,z:0,r:3,n:8,y:1}],
 extra:[startv(['v_fed','v_food'],'حديقة الحيوان: خد أكل من الكشك وأطعم الحيوانات'),
  stn('Kiosk',C.red,0,4.2,[part('box',0,0,0,1.4,1,.6,C.red),part('box',0,1,0,1.6,.2,.8,C.white)]),
  stn('Lion',C.orange,-11,-11,[part('box',0,0,0,1.6,.9,.8,C.orange),part('ball',.9,.7,0,.9,.9,.9,C.gold),part('cyl',-.9,.2,0,.2,.7,.2,C.brown)]),
  stn('Elephant',C.grey,11,-11,[part('box',0,0,0,2,1.4,1,C.grey),part('ball',1.2,1.1,0,.9,.9,.9,C.grey),part('cyl',1.8,.4,0,.25,.9,.25,C.grey)]),
  stn('Giraffe',C.yellow,-11,11,[part('box',0,0,0,1.4,.9,.7,C.yellow),part('cyl',.5,.9,0,.3,1.8,.3,C.yellow),part('ball',.5,2.6,0,.6,.5,.5,C.yellow)]),
  near('Kiosk','خد أكل',[setv('v_food',1),sfx('pop'),sayfor('معاك أكل للحيوانات',2)]),
  near('Lion','أطعم الأسد',[iff(cmp('GT',getv('v_food'),0),[setv('v_food',0),change('v_fed',1),give('coins'),sfx('hit'),sayfor('الأسد شبع! 🦁',2)]),iff(cmp('EQ',getv('v_food'),0),[sayfor('خد أكل الأول',2)])]),
  near('Elephant','أطعم الفيل',[iff(cmp('GT',getv('v_food'),0),[setv('v_food',0),change('v_fed',1),give('coins'),sfx('honk'),sayfor('الفيل فرحان! 🐘',2)]),iff(cmp('EQ',getv('v_food'),0),[sayfor('خد أكل الأول',2)])]),
  near('Giraffe','أطعم الزرافة',[iff(cmp('GT',getv('v_food'),0),[setv('v_food',0),change('v_fed',1),give('coins'),sfx('pop'),sayfor('الزرافة سعيدة! 🦒',2)]),iff(cmp('EQ',getv('v_food'),0),[sayfor('خد أكل الأول',2)])])]},
 ['خد أكل من الكشك الأحمر.','أطعم الأسد والفيل والزرافة وخد عملات.','شوف الأصحاب أونلاين في الحديقة.']);

/* ---------- batch 3: chain jobs ---------- */
function chain(id,title,desc,o){
 const items=[{k:'world',sky:o.sky,floor:o.floor,fog:o.fog||0,light:o.light||'day'}].concat(o.items);
 const st=o.st,last=st.length-1,ex=[startv(['v_del','v_st'],title+': '+o.goal)];
 st.forEach((a,i)=>{ex.push(stn(a.n,a.c,a.x,a.z,a.p));
  const ok=[setv('v_st',i+1),sfx(a.sfx||'ding'),sayfor(a.ok,2)];
  if(i===last){ex.splice(0,0);}
  const body=i===last?[change('v_del',1),setv('v_st',0),give('coins'),iff(cmp('GTE',getv('v_del'),3),[give('coins')]),iff(cmp('GTE',getv('v_del'),6),[give('coins'),give('coins')]),sfx('cash'),sayfor(a.ok,2),iff(cmp('EQ',getv('v_del'),3),[sayfor('مستوى جديد! المكافأة بقت أكبر',3)]),iff(cmp('EQ',getv('v_del'),6),[sayfor('مستوى الخبير! مكافأة مضاعفة',3),sfx('win')])]:ok;
  ex.push(near(a.n,a.t,[iff(cmp('EQ',getv('v_st'),i),body),iff(cmp('NEQ',getv('v_st'),i),[sayfor(a.no||'الخطوة دي مش دلوقتي',2)])]))});
 MAPS(id,{amb:o.amb,title,desc,vars:[{name:'إنجاز',id:'v_del'},{name:'حالة',id:'v_st'}],items,extra:ex},o.how);}
const hs=(x,z,w,d,h,c)=>({k:'box',x,z,w,d,h,c});
chain('hospital','المستشفى','اكشف على المريض، اديله الدوا، واشفيه',{amb:'town',sky:'day',floor:'grass',goal:'افحص ← دوا ← سرير',how:['افحص المريض من الجهاز.','خد الدوا من الصيدلية.','حط المريض في السرير وخد عملات.'],
 items:[{k:'slab',x:0,z:-8,w:20,d:12,h:.35,c:'أبيض'},hs(0,-14,20,.5,4,'أبيض'),hs(-10,-8,.5,12,4,'أبيض'),hs(10,-8,.5,12,4,'أبيض'),hs(0,-14.3,6,.4,1,'أحمر'),
  {k:'road',x:0,z:-1,x2:0,z2:18,w:3,h:.15,c:'رمادي'},hs(-12,10,5,5,3,'أزرق'),hs(12,10,5,5,3,'بيج'),{k:'forest',x:-17,z:-2,w:3,d:8,n:4},{k:'forest',x:17,z:-2,w:3,d:8,n:4},{k:'ring',x:0,z:6,r:3,n:6,y:1}],
 st:[{n:'Scanner',c:C.lblue,x:-6,z:-10,t:'افحص المريض',ok:'الفحص خلص: عنده برد',p:[part('box',0,0,0,1.6,1,1,C.white),part('box',0,1,0,.8,.4,.8,C.lblue)]},
     {n:'Pharmacy',c:C.green,x:0,z:-11,t:'خد الدوا',ok:'خدت الدوا',sfx:'pop',p:[part('box',0,0,0,1.6,1.1,.8,C.green),part('box',0,1.1,0,.5,.4,.5,C.red)]},
     {n:'Bed',c:C.red,x:6,z:-10,t:'اشفي المريض',ok:'المريض اتشفى! ❤',p:[part('box',0,0,0,2,.6,1,C.white),part('box',-.7,.6,0,.5,.3,.8,C.red)]}]});
chain('fire','فرقة الإطفاء','خد الخرطوم واطفي الحريق وانقذ الناس',{amb:'city',sky:'sunset',floor:'stone',goal:'خرطوم ← اطفي ← انقذ',how:['خد الخرطوم من العربية.','اطفي الحريق في المبنى.','انقذ الشخص واستلم المكافأة.'],
 items:[{k:'road',x:-20,z:2,x2:20,z2:2,w:5,h:.3,c:'أسود'},hs(0,-10,12,8,6,'بيج'),hs(0,-10,12.4,8.4,.8,'أحمر'),hs(-14,-9,6,6,4,'رمادي'),hs(14,-9,6,6,4,'أزرق'),hs(-14,10,6,6,3,'أصفر'),hs(14,10,6,6,5,'بنفسجي'),
  {k:'obj',name:'Truck',shape:'car',x:-6,z:5,c:'أحمر'},{k:'ring',x:0,z:-4,r:3,n:6,y:1},{k:'line',x:-18,z:2,x2:18,z2:2,n:8,y:1}],
 st:[{n:'Hose',c:C.blue,x:-6,z:8,t:'خد الخرطوم',ok:'معاك الخرطوم',sfx:'pop',p:[part('cyl',0,0,0,.8,.5,.8,C.blue),part('box',0,.5,0,.2,.8,.2,C.grey)]},
     {n:'Fire',c:C.orange,x:0,z:-5.5,t:'اطفي الحريق',ok:'طفّيت الحريق',sfx:'splash',p:[part('cone',0,0,0,1.6,2,1.6,C.orange),part('cone',0,.8,0,1,1.6,1,C.yellow)]},
     {n:'Victim',c:C.beige,x:4,z:-5.5,t:'انقذ الشخص',ok:'أنقذت الشخص! 🚒',p:[part('box',0,0,0,.7,1,.4,C.green),part('ball',0,1,0,.6,.6,.6,C.beige)]}]});
chain('pirate','جزيرة الكنز','دور على الخريطة واحفر واجيب الكنز',{amb:'island',sky:'day',floor:'sand',goal:'خريطة ← احفر ← الصندوق',how:['خد الخريطة من السفينة.','احفر مكان الكنز.','افتح الصندوق وخد عملات.'],
 items:[{k:'lake',x:-12,z:-12,w:14,d:14},{k:'lake',x:12,z:12,w:12,d:12},{k:'hill',x:12,z:-10,r:5,h:4,c:'رمادي'},{k:'forest',x:-14,z:10,w:8,d:6,n:6},{k:'forest',x:0,z:15,w:8,d:3,n:4},
  hs(-4,-6,5,2,1.4,'بني'),hs(-4,-6,.3,.3,4,'بني'),hs(-4,-6,3,.1,2.5,'أبيض'),{k:'ring',x:6,z:4,r:3,n:8,y:1},{k:'line',x:-8,z:0,x2:10,z2:-6,n:7,y:1}],
 st:[{n:'Map',c:C.beige,x:-4,z:-4,t:'خد الخريطة',ok:'علامة X عند التل',sfx:'page',p:[part('box',0,0,0,.9,.6,.9,C.brown),part('box',0,.6,0,.9,.05,.7,C.beige)]},
     {n:'Dig',c:C.brown,x:10,z:-5,t:'احفر هنا',ok:'لقيت قفل الكنز',sfx:'knock',p:[part('cone',0,0,0,1.4,.5,1.4,C.brown)]},
     {n:'Chest',c:C.gold,x:6,z:10,t:'افتح الصندوق',ok:'الكنز كله ليك! 💰',p:[part('box',0,0,0,1.4,.8,.9,C.brown),part('box',0,.8,0,1.4,.3,.9,C.gold)]}]});
chain('haunted','البيت المسكون','خد المفتاح من القبو وافتح الباب واهرب',{amb:'spooky',sky:'night',floor:'grass',fog:1,light:'dim',goal:'مفتاح ← باب ← اهرب',how:['خد المفتاح من القبو.','افتح باب البيت.','اهرب للمخرج وخد عملات.'],
 items:[{k:'pvp',hp:5},{k:'fort',x:0,z:-6,w:12,d:10,c:'بنفسجي'},hs(0,-6,5,3,6,'رمادي'),{k:'forest',x:-15,z:6,w:8,d:12,n:9},{k:'forest',x:15,z:6,w:8,d:12,n:9},{k:'hill',x:0,z:-18,r:4,h:3,c:'رمادي'},
  hs(-3,12,1.6,.4,3,'رمادي'),hs(3,12,1.6,.4,3,'رمادي'),{k:'ring',x:0,z:6,r:3.5,n:8,y:1},
  {k:'bot',name:'Ghost1',x:-8,z:-2,hp:2,speed:2,dmg:1,c:'أبيض'},{k:'bot',name:'Ghost2',x:8,z:4,hp:2,speed:2.2,dmg:1,c:'بنفسجي'}],
 st:[{n:'Key',c:C.gold,x:-6,z:-9,t:'خد المفتاح',ok:'معاك المفتاح',sfx:'knock',p:[part('cyl',0,0,0,.2,.8,.2,C.gold),part('ball',0,.8,0,.5,.3,.5,C.gold)]},
     {n:'Door',c:C.brown,x:0,z:-2.2,t:'افتح الباب',ok:'الباب اتفتح',sfx:'knock',p:[part('box',0,0,0,1.4,2,.2,C.brown)]},
     {n:'Exit',c:C.green,x:0,z:12,t:'اهرب',ok:'هربت! 🏃',p:[part('box',0,0,0,2.4,.15,1,C.green)]}]});
chain('build','ورشة البناء','حمّل الطوب وابني البيت وسلّمه',{amb:'town',sky:'day',floor:'dirt',goal:'طوب ← ابني ← سلّم',how:['حمّل الطوب من الكومة.','ابني الحيطة في الموقع.','سلّم البيت وخد عملات.'],
 items:[hs(-10,-9,6,6,2,'برتقالي'),hs(10,-9,3,3,2,'أصفر'),{k:'road',x:-20,z:4,x2:20,z2:4,w:4,h:.25,c:'رمادي'},hs(0,-12,8,.4,3,'بيج'),hs(-4,-12,.4,4,3,'بيج'),{k:'hill',x:16,z:12,r:4,h:3,c:'بني'},{k:'forest',x:-16,z:12,w:6,d:6,n:4},
  {k:'obj',name:'Digger',shape:'car',x:8,z:10,c:'أصفر'},{k:'line',x:-14,z:4,x2:14,z2:4,n:8,y:1}],
 st:[{n:'Bricks',c:C.red,x:-10,z:-6,t:'حمّل الطوب',ok:'معاك طوب',sfx:'pop',p:[part('box',0,0,0,1.2,.5,1.2,C.red),part('box',0,.5,0,1,.5,1,C.dred)]},
     {n:'Wall',c:C.beige,x:0,z:-9,t:'ابني الحيطة',ok:'الحيطة اتبنت',sfx:'hit',p:[part('box',0,0,0,2,.3,.3,C.grey)]},
     {n:'Owner',c:C.blue,x:10,z:-6,t:'سلّم البيت',ok:'صاحب البيت فرحان! 🏠',p:[part('box',0,0,0,.8,1.1,.5,C.blue),part('ball',0,1.1,0,.6,.6,.6,C.beige)]}]});

/* ---------- batch 4 ---------- */
/* maze */
(function(){const r=R(77),N=6,CS=6,off=-(N*CS)/2;const vis=[],wl=[];for(let i=0;i<N;i++){vis.push(Array(N).fill(false));}
 const wallsV=[],wallsH=[];for(let i=0;i<=N;i++){wallsV.push(Array(N).fill(true));wallsH.push(Array(N).fill(true))}
 /* wallsV[x][z]: wall on left side of cell (x,z); wallsH[x][z]: wall above cell */
 const st=[[0,0]];vis[0][0]=true;while(st.length){const [x,z]=st[st.length-1];const nb=[];if(x>0&&!vis[x-1][z])nb.push([x-1,z,'L']);if(x<N-1&&!vis[x+1][z])nb.push([x+1,z,'R']);if(z>0&&!vis[x][z-1])nb.push([x,z-1,'U']);if(z<N-1&&!vis[x][z+1])nb.push([x,z+1,'D']);
  if(!nb.length){st.pop();continue}const [nx,nz,d]=nb[Math.floor(r()*nb.length)];vis[nx][nz]=true;if(d==='L')wallsV[x][z]=false;if(d==='R')wallsV[nx][nz]=false;if(d==='U')wallsH[x][z]=false;if(d==='D')wallsH[nx][nz]=false;st.push([nx,nz])}
 const it=[{k:'world',sky:'green',floor:'stone',fog:0,light:'day'}];
 for(let x=0;x<=N;x++)for(let z=0;z<N;z++)if(wallsV[x][z])it.push({k:'box',x:off+x*CS,z:off+z*CS+CS/2,w:.8,d:CS+.8,h:2.6,c:'أخضر'});
 for(let x=0;x<N;x++)for(let z=0;z<=N;z++)if(wallsH[x][z])it.push({k:'box',x:off+x*CS+CS/2,z:off+z*CS,w:CS+.8,d:.8,h:2.6,c:'أخضر'});
 it.push({k:'ring',x:off+3*CS+3,z:off+3*CS+3,r:2,n:6,y:1},{k:'ring',x:off+4.5*CS,z:off+1.5*CS,r:2,n:6,y:1});
 MAPS('maze',{amb:'forest',title:'المتاهة',desc:'اتوه في المتاهة ولاقي المخرج',vars:[{name:'خروج',id:'v_win'}],items:it.slice(0,255),
  extra:[link([{type:'ab2_goto',inputs:{X:H.n(-15),Z:H.n(-15)}}],{type:'abt_start'}),startv(['v_win'],'المتاهة: المخرج في الركن التاني'),
   stn('Exit',C.gold,-off-CS/2,-off-CS/2,[part('cyl',0,0,0,.3,2.6,.3,C.grey),part('box',.6,2.1,0,1.1,.7,.1,C.gold)]),
   near('Exit','اخرج',[change('v_win',1),give('coins'),give('coins'),sfx('win'),sayfor('خرجت من المتاهة! 🏆',3),{type:'ab2_goto',inputs:{X:H.n(-15),Z:H.n(-15)}}])]},
  ['ابدأ من الركن اللي فيه شخصيتك.','المخرج في الركن المقابل.','مفيش طريق واحد، جرب.']);})();
/* lava floor */
(function(){const it=[{k:'world',sky:'sunset',floor:'dirt',fog:0,light:'day'},{k:'slab',x:0,z:0,w:8,d:4,h:.8,c:'رمادي'},{k:'slab',x:0,z:20,w:8,d:3,h:.8,c:'أخضر'}];const r=R(5);let x=0;
 for(let i=0;i<7;i++){const z=3.6+i*2.3;x=Math.max(-7,Math.min(7,x+(r()-.5)*9));it.push({k:'box',x:Math.round(x*10)/10,z:Math.round(z*10)/10,w:2,d:2,h:.8,c:i%2?'أحمر':'برتقالي'})}
 it.push({k:'line',x:-3,z:4,x2:3,z2:19,n:8,y:1.5});
 MAPS('lava',{amb:'cave',title:'الأرض لافا',desc:'الأرض مولعة! اقفز على الحجارة للأمان',vars:[{name:'فوز',id:'v_win'}],items:it,
  extra:[startv(['v_win'],'الأرض لافا: اوصل الطرف التاني'),fall(),
   stn('Flag',C.gold,0,20.2,[part('cyl',0,0,0,.2,2.8,.2,C.grey),part('box',.5,2.2,0,1,.6,.1,C.green)]),
   near('Flag','خد العلم',[change('v_win',1),give('coins'),give('coins'),sfx('win'),sayfor('عديت اللافا! 🔥',3),home])]},
  ['الأرضية كلها ماية/لافا. اقفز على الحجارة.','لو وقعت بترجع للبداية.','وصّل للعلم الأخضر.']);})();
/* tycoon */
MAPS('tycoon',{amb:'town',title:'تايكون الفلوس',desc:'اشتري ماكينات واكسب فلوس تلقائي',
 vars:[{name:'فلوس',id:'v_money'},{name:'ماكينات',id:'v_rate'}],
 items:[{k:'world',sky:'day',floor:'grass',fog:0,light:'day'},{k:'slab',x:0,z:0,w:22,d:22,h:.35,c:'رمادي'},hs(-8,-8,4,4,2.4,'أزرق'),hs(8,-8,4,4,3.2,'بنفسجي'),hs(8,8,4,4,4,'أحمر'),hs(-8,8,4,4,1.6,'أخضر'),
  {k:'road',x:0,z:-14,x2:0,z2:14,w:2,h:.4,c:'أصفر'},{k:'forest',x:-17,z:0,w:3,d:14,n:5},{k:'forest',x:17,z:0,w:3,d:14,n:5},{k:'ring',x:0,z:0,r:3,n:6,y:1}],
 extra:[startv(['v_money','v_rate'],'التايكون: اشتري ماكينة بـ ١٠ فلوس'),
  link([forever([wait(1),change('v_money',1),{type:'math_change',fields:{VAR:H.V('v_money')},inputs:{DELTA:{block:getv('v_rate')}}}])],{type:'abt_start'}),
  stn('Buy',C.green,0,-3,[part('box',0,0,0,1.6,.4,1.6,C.green),part('cone',0,.4,0,.8,1.2,.8,C.gold)]),
  stn('Cash',C.gold,0,3,[part('box',0,0,0,1.2,.8,1,C.gold),part('ball',0,.8,0,.6,.5,.6,C.white)]),
  near('Buy','اشتري ماكينة (١٠)',[iff(cmp('GTE',getv('v_money'),10),[change('v_money',-10),change('v_rate',1),sfx('power'),sayfor('اشتريت ماكينة! الدخل زاد',2)]),iff(cmp('LT',getv('v_money'),10),[sayfor('محتاج ١٠ فلوس',2)])]),
  near('Cash','حوّل الفلوس لعملات',[iff(cmp('GTE',getv('v_money'),5),[change('v_money',-5),give('coins'),sfx('cash'),sayfor('خدت عملات',1)]),iff(cmp('LT',getv('v_money'),5),[sayfor('محتاج ٥ فلوس',2)])])]},
 ['الفلوس بتزيد لوحدها كل ثانية.','اشتري ماكينات عشان الدخل يزيد.','حوّل الفلوس لعملات حقيقية.']);
/* tag arena */
MAPS('tag',{amb:'city',title:'ساحة القبض',desc:'عدّي ٦٠ ثانية من غير ما الحرامية يمسكوك',
 vars:[{name:'ثانية',id:'v_t'},{name:'فوز',id:'v_win'}],
 items:[{k:'world',sky:'day',floor:'stone',fog:0,light:'day'},{k:'pvp',hp:4},hs(-8,-8,5,5,3,'أزرق'),hs(8,-8,5,5,2,'أحمر'),hs(-8,8,5,5,2.4,'أصفر'),hs(8,8,5,5,3.4,'بنفسجي'),hs(0,0,3,3,1.2,'رمادي'),
  hs(-15,0,2,8,1.6,'رمادي'),hs(15,0,2,8,1.6,'رمادي'),{k:'ring',x:0,z:0,r:5,n:8,y:1},
  {k:'bot',name:'T1',x:-14,z:-14,hp:2,speed:2.8,dmg:1,c:'أسود'},{k:'bot',name:'T2',x:14,z:14,hp:2,speed:3,dmg:1,c:'أسود'},{k:'bot',name:'T3',x:14,z:-14,hp:2,speed:2.6,dmg:1,c:'أسود'},
  {k:'road',x:0,z:-20,x2:0,z2:20,w:4,h:.15,c:'رمادي'},{k:'road',x:-20,z:0,x2:20,z2:0,w:4,h:.15,c:'رمادي'},
  hs(-19,-19,4,4,2.6,'بني'),hs(19,-19,4,4,3.2,'أزرق'),hs(-19,19,4,4,2.2,'أخضر'),hs(19,19,4,4,2.8,'أحمر'),
  hs(-8,-1,3,3,1.8,'بيج'),hs(8,1,3,3,1.8,'بيج'),hs(-3,-12,6,2,1.4,'رمادي'),hs(3,12,6,2,1.4,'رمادي'),hs(-12,5,2,5,2,'برتقالي'),hs(12,-5,2,5,2,'برتقالي'),
  {k:'ring',x:-14,z:-14,r:3,n:6,y:1},{k:'ring',x:14,z:14,r:3,n:6,y:1},{k:'ring',x:0,z:-16,r:2.5,n:5,y:1},{k:'ring',x:0,z:16,r:2.5,n:5,y:1},
  {k:'forest',x:-20,z:-6,w:3,d:10,n:4},{k:'forest',x:20,z:6,w:3,d:10,n:4},
  {k:'bot',name:'T4',x:0,z:16,hp:3,speed:3.2,dmg:1,c:'أسود'}],
 extra:[startv(['v_t','v_win'],'اهرب ٦٠ ثانية'),
  link([forever([wait(1),change('v_t',1),iff(cmp('GTE',getv('v_t'),60),[change('v_win',1),setv('v_t',0),sfx('win'),give('coins'),give('coins'),sayfor('عدّيت ٦٠ ثانية! 🏃',3)])])],{type:'abt_start'})]},
 ['٣ حرامية بيجروا وراك.','استخدم المباني تتداري.','لو عدّيت ٦٠ ثانية بتكسب عملات.']);
/* snow fort */
MAPS('snowfort',{amb:'snow',title:'قلعة التلج',desc:'دافع عن القلعة ضد رجال التلج',
 vars:[],
 items:[{k:'world',sky:'day',floor:'snow',fog:0,light:'day'},{k:'pvp',hp:5},{k:'fort',x:0,z:0,w:10,d:10,c:'أبيض'},{k:'hill',x:-14,z:-12,r:5,h:4,c:'أبيض'},{k:'hill',x:14,z:12,r:5,h:3,c:'أبيض'},{k:'forest',x:-14,z:12,w:8,d:8,n:6},{k:'forest',x:15,z:-12,w:8,d:8,n:6},{k:'lake',x:0,z:-16,w:8,d:5},{k:'ring',x:0,z:0,r:3,n:6,y:1},
  {k:'bot',name:'S1',x:-12,z:0,hp:2,speed:2.2,dmg:1,c:'أبيض'},{k:'bot',name:'S2',x:12,z:2,hp:2,speed:2.4,dmg:1,c:'أبيض'},{k:'bot',name:'S3',x:0,z:15,hp:3,speed:2.6,dmg:1,c:'أزرق'},{k:'bot',name:'S4',x:-3,z:-17,hp:3,speed:2.5,dmg:1,c:'أزرق'}],
 extra:[]},
 ['رجال التلج بيهجموا. اضربهم بالسيف.','استخدم القلعة وقلوبك ٥.','اللاعبين التانيين معاك.']);

/* ---------- batch 5 ---------- */
const gt=(x,z)=>({type:'ab2_goto',inputs:{X:H.n(x),Z:H.n(z)}});
/* checkpoint parkour */
(function(){const it=[{k:'world',sky:'night',floor:'stone',fog:0,light:'dim'},{k:'slab',x:0,z:0,w:6,d:6,h:.8,c:'بنفسجي'}];
 const P=(x,z,c)=>it.push({k:'box',x,z,w:1.9,d:1.9,h:.8,c:c||'أزرق'});
 [[4,-1],[6.2,1],[8.4,-1],[10.6,1],[12.8,-.5]].forEach(a=>P(a[0],a[1],'أزرق'));it.push({k:'slab',x:17,z:0,w:5,d:5,h:.8,c:'أخضر'});
 [[17,4.2],[15.5,6.2],[17.5,8.2],[15.5,10.2],[17,12.2]].forEach(a=>P(a[0],a[1],'برتقالي'));it.push({k:'slab',x:17,z:17,w:5,d:5,h:.8,c:'أخضر'});
 [[13,17],[11,15.5],[9,17.5],[7,15.5],[5,17]].forEach(a=>P(a[0],a[1],'أحمر'));it.push({k:'slab',x:0,z:17,w:6,d:4,h:.8,c:'أصفر'});
 it.push({k:'line',x:4,z:-1,x2:12,z2:0,n:5,y:1.6},{k:'line',x:17,z:4,x2:17,z2:12,n:5,y:1.6},{k:'line',x:13,z:17,x2:5,z2:16,n:5,y:1.6});
 MAPS('neon',{amb:'space',title:'باركور النيون',desc:'٣ مراحل بنقاط حفظ. وقعت؟ ارجع لآخر نقطة',vars:[{name:'مرحلة',id:'v_cp'},{name:'فوز',id:'v_win'}],items:it,
  extra:[startv(['v_cp','v_win'],'باركور النيون: وصّل لكل نقطة حفظ خضرا'),
   link([H.water(.3),forever([iff(inw,[iff(cmp('EQ',getv('v_cp'),0),[home]),iff(cmp('EQ',getv('v_cp'),1),[gt(17,0)]),iff(cmp('EQ',getv('v_cp'),2),[gt(17,17)]),sfx('splash'),sayfor('وقعت! رجعت لآخر نقطة حفظ',2)]),wait(.3)])],{type:'abt_start'}),
   stn('CP1',C.green,17,0,[part('cyl',0,0,0,.2,1.8,.2,C.grey),part('box',.4,1.4,0,.8,.5,.1,C.green)]),
   stn('CP2',C.green,17,17,[part('cyl',0,0,0,.2,1.8,.2,C.grey),part('box',.4,1.4,0,.8,.5,.1,C.green)]),
   stn('Goal',C.gold,0,17,[part('cyl',0,0,0,.2,2.8,.2,C.grey),part('box',.5,2.2,0,1,.6,.1,C.gold)]),
   near('CP1','احفظ المرحلة',[iff(cmp('LT',getv('v_cp'),1),[setv('v_cp',1),sfx('ding'),sayfor('نقطة حفظ ١ ✔',2)])]),
   near('CP2','احفظ المرحلة',[iff(cmp('LT',getv('v_cp'),2),[setv('v_cp',2),sfx('ding'),sayfor('نقطة حفظ ٢ ✔',2)])]),
   near('Goal','خد العلم',[iff(cmp('EQ',getv('v_cp'),2),[change('v_win',1),setv('v_cp',0),give('coins'),give('coins'),give('coins'),sfx('win'),sayfor('خلصت المراحل الثلاثة! 🏆',3),home]),iff(cmp('LT',getv('v_cp'),2),[sayfor('عدّي كل المراحل الأول',2)])])]},
  ['٣ مراحل. كل مرحلة تنتهي بنقطة حفظ خضرا.','لو وقعت بترجع لآخر نقطة حفظ مش للبداية.','وصّل للعلم الأصفر.']);})();
/* sky islands */
(function(){const it=[{k:'world',sky:'day',floor:'sand',fog:0,light:'bright'},{k:'slab',x:0,z:0,w:8,d:8,h:.8,c:'أخضر'},
 {k:'slab',x:-14,z:0,w:6,d:6,h:.8,c:'أبيض'},{k:'slab',x:14,z:0,w:6,d:6,h:.8,c:'أبيض'},{k:'slab',x:0,z:-14,w:6,d:6,h:.8,c:'أبيض'},{k:'slab',x:0,z:14,w:6,d:6,h:.8,c:'أبيض'},
 {k:'path',x:-4.5,z:0,dx:-1.1,dz:0,n:4,rise:.2},{k:'box',x:-9,z:0,w:1.6,d:1.6,h:.8,c:'أزرق'},{k:'box',x:9,z:0,w:1.6,d:1.6,h:.8,c:'أزرق'},{k:'box',x:0,z:-9,w:1.6,d:1.6,h:.8,c:'أزرق'},{k:'box',x:0,z:9,w:1.6,d:1.6,h:.8,c:'أزرق'},
 {k:'forest',x:-14,z:0,w:3,d:3,n:2},{k:'forest',x:14,z:0,w:3,d:3,n:2},{k:'hill',x:0,z:0,r:2.5,h:2,c:'أخضر'},
 {k:'ring',x:-14,z:0,r:2,n:6,y:1.6},{k:'ring',x:14,z:0,r:2,n:6,y:1.6},{k:'ring',x:0,z:-14,r:2,n:6,y:1.6},{k:'ring',x:0,z:14,r:2,n:6,y:1.6}];
 MAPS('skyisle',{amb:'island',title:'جزر السما',desc:'اقفز بين الجزر وخد كل الكوينز',vars:[{name:'فوز',id:'v_win'}],items:it,
  extra:[startv(['v_win'],'جزر السما: اجمع كوينز الجزر الأربعة'),fall(),
   link([forever([iff(cmp('EQ',{type:'ab3_left'},0),[change('v_win',1),sfx('win'),sayfor('جمعت كل الكوينز! ☁',3),wait(6)]),wait(.5)])],{type:'abt_start'})]},
  ['٤ جزر حوالين الجزيرة الوسطى.','اقفز على الحجارة بين الجزر.','لو وقعت بترجع للجزيرة الأولى.']);})();
/* arena shop */
MAPS('arena',{amb:'city',title:'ساحة الأسلحة',desc:'اشتري سلاح من الدكان وانتصر على الروبوتات',vars:[],
 items:[{k:'world',sky:'sunset',floor:'stone',fog:0,light:'day'},{k:'pvp',hp:5},{k:'fort',x:0,z:-12,w:8,d:6,c:'رمادي'},hs(-14,0,3,10,2.4,'أحمر'),hs(14,0,3,10,2.4,'أزرق'),hs(0,8,6,2,1.4,'بني'),{k:'ring',x:0,z:0,r:5,n:10,y:1},{k:'line',x:-10,z:12,x2:10,z2:12,n:8,y:1},
  {k:'bot',name:'A1',x:-12,z:-12,hp:3,speed:2.4,dmg:1,c:'أحمر'},{k:'bot',name:'A2',x:12,z:-12,hp:3,speed:2.6,dmg:1,c:'أزرق'},{k:'bot',name:'A3',x:12,z:12,hp:4,speed:2.8,dmg:1,c:'أسود'},{k:'bot',name:'A4',x:-12,z:12,hp:4,speed:2.6,dmg:1,c:'بنفسجي'},
  {k:'slab',x:0,z:0,w:30,d:30,h:.2,c:'رمادي'},hs(-19,-19,4,4,5,'أحمر'),hs(19,-19,4,4,5,'أزرق'),hs(-19,19,4,4,5,'أحمر'),hs(19,19,4,4,5,'أزرق'),
  hs(-6,-4,2,2,1.6,'بني'),hs(6,-4,2,2,1.6,'بني'),hs(-6,4,2,2,1.6,'بني'),hs(6,4,2,2,1.6,'بني'),hs(0,-3,1.5,1.5,1.2,'أصفر'),
  hs(-9,15,5,1.2,1.5,'رمادي'),hs(9,15,5,1.2,1.5,'رمادي'),hs(-20,-6,1.2,6,1.8,'رمادي'),hs(20,6,1.2,6,1.8,'رمادي'),
  {k:'ring',x:-16,z:-6,r:2.5,n:6,y:1},{k:'ring',x:16,z:6,r:2.5,n:6,y:1},{k:'ring',x:0,z:-16,r:3,n:6,y:1},
  {k:'bot',name:'A5',x:0,z:16,hp:5,speed:3,dmg:1,c:'برتقالي'}],
 extra:[stn('Shop',C.gold,0,-8,[part('box',0,0,0,1.8,1,.8,C.gold),part('box',0,1,0,2,.2,1,C.red)]),stn('Heal',C.green,0,10.5,[part('box',0,0,0,1,.8,.8,C.green),part('box',0,.8,0,.5,.3,.5,C.white)]),
  near('Shop','افتح الدكان',[{type:'ab6_shop',fields:{L:'sword:15,shield:20,wand:30'}}]),near('Heal','اتعالج',[hp(5),sfx('power'),sayfor('رجعت قلوبك',2)])]},
 ['اجمع كوينز واشتري سلاح من الدكان.','اضرب الـ٤ روبوتات.','العلاج عند الصليب الأخضر.']);
/* escape order puzzle */
MAPS('escape',{amb:'spooky',title:'غرفة اللغز',desc:'رتّب الأزرار بالترتيب الصح عشان تهرب',
 vars:[{name:'ترتيب',id:'v_seq'},{name:'لغز',id:'v_pat'},{name:'حل',id:'v_sol'}],
 items:[{k:'world',sky:'night',floor:'dirt',fog:0,light:'dim'},{k:'fort',x:0,z:0,w:14,d:14,c:'رمادي'},{k:'box',x:-9,z:0,w:2,d:12,h:3,c:'بني'},{k:'box',x:9,z:0,w:2,d:12,h:3,c:'بني'},{k:'ring',x:0,z:0,r:4,n:8,y:1}],
 extra:[link([setv('v_seq',0),setv('v_sol',0),setv('v_pat',rnd(1,2)),showvar('v_seq'),showvar('v_sol'),showvar('v_pat'),sayfor('غرفة اللغز: شوف اللوحة وادوس الأزرار بالترتيب',4)],{type:'abt_start'}),
  stn('Sign',C.beige,0,-5.5,[part('box',0,0,0,2,1.4,.2,C.beige),part('box',0,1.4,0,.6,.2,.2,C.brown)]),
  stn('Red',C.red,-4,3,[part('cyl',0,0,0,1,.4,1,C.red)]),stn('Blue',C.blue,0,3,[part('cyl',0,0,0,1,.4,1,C.blue)]),stn('Green',C.green,4,3,[part('cyl',0,0,0,1,.4,1,C.green)]),
  near('Sign','اقرا اللوحة',[iff(cmp('EQ',getv('v_pat'),1),[sayfor('أحمر ← أزرق ← أخضر',4)]),iff(cmp('EQ',getv('v_pat'),2),[sayfor('أخضر ← أحمر ← أزرق',4)])]),
  ...[['Red','ادوس الأحمر',1,0,2,1],['Blue','ادوس الأزرق',1,1,2,2],['Green','ادوس الأخضر',2,0,1,2]].map(a=>0).slice(0,0),
  ...(function(){const wrong=e=>iff(cmp('NEQ',getv('v_seq'),e),[setv('v_seq',0),sfx('hit'),sayfor('غلط! ابدأ من الأول',2)]);
   const ok=(e,last)=>iff(cmp('EQ',getv('v_seq'),e),last?[change('v_sol',1),setv('v_seq',9),give('coins'),give('coins'),sfx('win'),sayfor('فتحت القفل! 🔓 لغز جديد',3)]:[setv('v_seq',e+1),sfx('ding')]);
   const btn=(nm,t,e1,e2)=>near(nm,t,[iff(cmp('EQ',getv('v_pat'),1),[wrong(e1),ok(e1,e1===2)]),iff(cmp('EQ',getv('v_pat'),2),[wrong(e2),ok(e2,e2===2)])]);
   return [btn('Red','ادوس الأحمر',0,1),btn('Blue','ادوس الأزرق',1,2),btn('Green','ادوس الأخضر',2,0)]})(),
  link([forever([iff(cmp('EQ',getv('v_seq'),9),[wait(3),setv('v_pat',rnd(1,2)),setv('v_seq',0)]),wait(.5)])],{type:'abt_start'})]},
 ['اقرا اللوحة عشان تعرف الترتيب.','ادوس الأزرار بالترتيب. لو غلطت بتبدأ من الأول.','كل لغز بتحله بيديك عملات وبييجي لغز جديد.']);
/* rooftop run */
(function(){const it=[{k:'world',sky:'sunset',floor:'stone',fog:0,light:'day'},{k:'slab',x:0,z:0,w:6,d:6,h:.8,c:'رمادي'}];
 const hh=[.8,1.2,1.6,1.2,2,2.4,1.8,2.6];let z=4.4;hh.forEach((h,i)=>{it.push({k:'box',x:i%2?2.2:-2.2,z:z,w:2.2,d:2.2,h,c:['أزرق','أحمر','أصفر','بنفسجي'][i%4]});z+=2.25});
 it.push({k:'slab',x:0,z:z+1.2,w:8,d:3,h:2.6,c:'أخضر'},{k:'box',x:-12,z:8,w:5,d:5,h:3.5,c:'رمادي'},{k:'box',x:12,z:14,w:5,d:5,h:4.5,c:'بيج'},{k:'line',x:-2,z:5,x2:2,z2:21,n:8,y:3.4});
 MAPS('roof',{amb:'city',title:'سباق الأسطح',desc:'اقفز من سطح لسطح بين العمارات',vars:[{name:'فوز',id:'v_win'}],items:it,
  extra:[startv(['v_win'],'سباق الأسطح: اطلع للسطح الأخضر'),fall(),
   stn('Flag',C.gold,0,z+1.2,[part('cyl',0,0,0,.2,2.8,.2,C.grey),part('box',.5,2.2,0,1,.6,.1,C.red)]),
   near('Flag','خد العلم',[change('v_win',1),give('coins'),give('coins'),sfx('win'),sayfor('وصلت آخر سطح! 🏆',3),home])]},
  ['الأسطح بتعلى كل ما تقدم.','لو وقعت بترجع للبداية.','وصّل للسطح الأخضر وخد العلم.']);})();
}
go();
})();
