'use strict';
/* Built-in Ablox maps made from ordinary Block Studio blocks (own design). Opens like a published game: play-only. */
(function(){
const n=v=>({shadow:{type:'math_number',fields:{NUM:v}}});
const T=t=>({block:{type:'text',fields:{TEXT:t}}});
const V=id=>({id});
function link(list,head){let nxt=null;for(let j=list.length-1;j>=0;j--){const b=Object.assign({},list[j]);delete b.next;if(nxt)b.next={block:nxt};nxt=b}if(head){if(nxt)head.next={block:nxt};return head}return nxt}
const say=t=>({type:'abt_say',inputs:{TEXT:T(t)}});
const sayfor=(t,d)=>({type:'ab3_sayfor',inputs:{TEXT:T(t),D:n(d)}});
const wait=s=>({type:'abt_wait',inputs:{N:n(s)}});
const water=l=>({type:'ab6_water',fields:{N:l}});
const hp=k=>({type:'ab6_hp',fields:{N:k}});
const rep=(k,list)=>({type:'controls_repeat_ext',inputs:{TIMES:n(k),DO:{block:link(list)}}});
const forever=list=>({type:'ab2_forever',inputs:{DO:{block:link(list)}}});
const iff=(cond,list)=>({type:'controls_if',inputs:{IF0:{block:cond},DO0:{block:link(list)}}});
const change=(id,d)=>({type:'math_change',fields:{VAR:V(id)},inputs:{DELTA:n(d)}});
const setv=(id,d)=>({type:'variables_set',fields:{VAR:V(id)},inputs:{VALUE:typeof d==='object'&&d?{block:d}:n(d)}});
const getv=id=>({type:'variables_get',fields:{VAR:V(id)}});
const cmp=(op,a,b)=>({type:'logic_compare',fields:{OP:op},inputs:{A:{block:a},B:typeof b==='object'?{block:b}:n(b)}});
const rnd=(a,b)=>({type:'math_random_int',inputs:{FROM:n(a),TO:n(b)}});
const add=(a,b)=>({type:'math_arithmetic',fields:{OP:'ADD'},inputs:{A:{block:a},B:{block:b}}});
const showvar=id=>({type:'ab4_showvar',fields:{V:'1',N:V(id)}});
const sfx=s=>({type:'ab6_sfx',fields:{S:s}});
const MAPS={};
function build(id){
 const def=MAPS[id];window.st2Lim(260,80,80,2400,120,true);
 let items,stacks;try{items=window.st2Spec.clean({items:def.items});stacks=window.st2Spec.stacks(items)}finally{window.st2Lim(170,45,60,620,80,false)}
 let y=20;const tops=[];for(const s of stacks.concat(def.extra||[])){s.x=20;s.y=y;y+=60;tops.push(s)}
 return {blocks:{languageVersion:0,blocks:tops},variables:def.vars||[]};
}
function play(id){
 window.openBlockStudio();window.__wkBoxCap=(MAPS[id]&&MAPS[id].boxcap)||0;window.__wkLiquid=(MAPS[id]&&MAPS[id].liquid)||null;window.__wkNoDress=!!(MAPS[id]&&MAPS[id].nodress);window.__wkTheme=(MAPS[id]&&MAPS[id].amb==='fun'?'fun':MAPS[id]&&MAPS[id].amb)||'auto';
 setTimeout(()=>{try{Blockly.serialization.workspaces.load(build(id),studioWorkspace)}catch(e){const st=document.getElementById('st2Status');if(st)st.textContent='الماب مش بتتحمل.';console.error(e);return}
  const st=document.getElementById('st2Status');if(st)st.textContent=MAPS[id].title;if(window.st2EnterPlayOnly)window.st2EnterPlayOnly();window.st2Run&&window.st2Run();if(window.Snd)setTimeout(()=>Snd.startAmb(MAPS[id].amb||'wind'),300)},450);
}
window.ABLOX_MAPS=MAPS;window.ablBuiltinPlay=play;window.ablBuiltinBuild=build;

/* ---------- Island survival ---------- */
MAPS.island={amb:'island',title:'جزيرة النجاة',desc:'اطلع على التل العالي قبل الفيضان واهرب من النيازك',
 vars:[{name:'نجاة',id:'v_surv'}],
 items:[{k:'world',sky:'day',floor:'grass',fog:0,light:'day'},
  {k:'slab',x:0,z:0,w:38,d:38,h:.6,c:'بيج'},{k:'slab',x:0,z:0,w:30,d:30,h:.9,c:'أخضر'},
  {k:'hill',x:0,z:0,r:5.5,h:3.2,c:'أخضر'},
  {k:'hill',x:-11,z:-11,r:3.6,h:9,c:'رمادي'},{k:'hill',x:12,z:-8,r:3,h:4.2,c:'أخضر'},{k:'hill',x:10,z:12,r:2.6,h:3.5,c:'رمادي'},
  {k:'road',x:0,z:8,x2:0,z2:14,w:2,h:1.05,c:'بني'},{k:'road',x:-6,z:-3,x2:-10,z2:-8,w:2,h:1.05,c:'بني'},{k:'road',x:6,z:-4,x2:11,z2:-7,w:2,h:1.05,c:'بني'},
  {k:'box',x:-12,z:9,w:5,d:5,h:3.4,c:'أحمر'},{k:'box',x:-12,z:9,w:3.6,d:3.6,h:4.2,c:'بني'},{k:'box',x:13,z:-1,w:4,d:6,h:3,c:'بيج'},{k:'box',x:6,z:9,w:4,d:4,h:3.6,c:'أزرق'},
  {k:'forest',x:-14,z:0,w:6,d:10,n:6},{k:'forest',x:14,z:5,w:5,d:8,n:5},{k:'forest',x:3,z:-14,w:12,d:5,n:6},
  {k:'box',x:-4,z:12,w:1.6,d:1.6,h:1.6,c:'رمادي'},{k:'box',x:16,z:14,w:2,d:1.6,h:1.4,c:'رمادي'},{k:'box',x:-16,z:-4,w:1.6,d:2,h:1.5,c:'رمادي'},
  {k:'ring',x:-11,z:-11,r:5.5,n:8,y:1.5},{k:'line',x:0,z:8,x2:0,z2:15,n:6,y:1.8},{k:'ring',x:11,z:11,r:4,n:6,y:2.2},
  {k:'pvp',hp:3}],
 extra:[
  link([water(.3),wait(.5),{type:'ab2_goto',inputs:{X:n(0),Z:n(0)}},showvar('v_surv'),sayfor('الجزيرة: اطلع على التل العالي لما الفيضان يجي',4),wait(3),
   forever([wait(5),sayfor('⚠ فيضان! اطلع على التل أو البرج',3),water(1.2),wait(1.5),water(2),wait(1.5),water(2.6),wait(7),water(2),wait(1),water(1.2),wait(1),water(.3),change('v_surv',1),sfx('win'),wait(4),
   sayfor('☄ نيازك! إجري',2),rep(9,[{type:'ab6_zap',fields:{R:2.6},inputs:{X:{block:add({type:'abt_x'},rnd(-5,5))},Z:{block:add({type:'abt_z'},rnd(-5,5))}}},wait(.9)]),wait(3),change('v_surv',1),sfx('win')])],{type:'abt_start'}),
  link([forever([iff({type:'ab6_inwater'},[{type:'ab6_hurt',fields:{N:1}},{type:'ab2_goto',inputs:{X:n(-11),Z:n(-11)}},sayfor('وقعت في الماء! رجعت للتل',2)]),wait(.3)])],{type:'abt_start'})
 ]};

const and=(a,b)=>({type:'logic_operation',fields:{OP:'AND'},inputs:{A:{block:a},B:{block:b}}});
const part=(sh,x,y,z,w,h,d,c)=>({type:'ab6_part',fields:{SH:sh,X:x,Y:y,Z:z,W:w,H:h,D:d,COLOR:c}});
const stn=(name,color,x,z,parts)=>link(parts,{type:'ab6_obj',fields:{NAME:name,SHAPE:'custom',COLOR:color,X:x,Z:z}});
const near=(name,text,list)=>link(list,{type:'ab6_near',fields:{A:name,T:text}});
const give=k=>({type:'ab6_give',fields:{V:k}});
const join2=(t,id)=>({type:'text_join',extraState:{itemCount:2},inputs:{ADD0:T(t),ADD1:{block:getv(id)}}});
const C={red:'#e04a4a',grey:'#8a8f96',black:'#2a2a2a',white:'#f2f2f2',beige:'#e8d4a8',brown:'#8a5a3a',orange:'#f28a2a',blue:'#3b82f6',gold:'#f5c518',green:'#4fbf5a',dred:'#a33030',yellow:'#f2c230',lblue:'#9fd8f0'};

/* ---------- Pizza town ---------- */
MAPS.pizza={amb:'town',title:'مدينة البيتزا',desc:'اعجن واخبز وسلّم الطلبات للزباين',
 vars:[{name:'تسليم',id:'v_del'},{name:'حالة',id:'v_st'},{name:'طلب',id:'v_ord'}],
 items:[{k:'world',sky:'day',floor:'grass',fog:0,light:'day'},
  {k:'road',x:-20,z:1,x2:20,z2:1,w:4,h:.3,c:'أسود'},{k:'road',x:-12,z:-20,x2:-12,z2:20,w:4,h:.3,c:'أسود'},{k:'road',x:12,z:-20,x2:12,z2:20,w:4,h:.3,c:'أسود'},
  {k:'road',x:-9.6,z:-2,x2:-1,z2:-2,w:1.3,h:.4,c:'أبيض'},{k:'road',x:1,z:-2,x2:9.6,z2:-2,w:1.3,h:.4,c:'أبيض'},{k:'road',x:-9.6,z:4,x2:-1,z2:4,w:1.3,h:.4,c:'أبيض'},{k:'road',x:1,z:4,x2:9.6,z2:4,w:1.3,h:.4,c:'أبيض'},
  {k:'slab',x:0,z:-10,w:10,d:7,h:.35,c:'بيج'},{k:'fort',x:0,z:-10,w:10,d:7,c:'أحمر'},
  {k:'box',x:-3.2,z:-8.2,w:1.6,d:1.6,h:.9,c:'بني'},{k:'box',x:3.5,z:-7.4,w:1.8,d:1.8,h:.9,c:'بني'},{k:'box',x:0,z:-13,w:2.4,d:1,h:1,c:'رمادي'},
  {k:'box',x:-6,z:13,w:5,d:5,h:3,c:'أحمر'},{k:'box',x:-6,z:13,w:3.6,d:3.6,h:3.8,c:'بني'},{k:'box',x:7,z:13,w:5,d:5,h:3,c:'أزرق'},{k:'box',x:7,z:13,w:3.6,d:3.6,h:3.8,c:'رمادي'},
  {k:'slab',x:-17,z:-9,w:6,d:8,h:.32,c:'رمادي'},{k:'box',x:-18.5,z:-9,w:.2,d:6,h:.33,c:'أبيض'},{k:'box',x:-15.5,z:-9,w:.2,d:6,h:.33,c:'أبيض'},
  {k:'box',x:17,z:-8,w:4,d:4,h:2.6,c:'برتقالي'},{k:'box',x:17,z:-14,w:4,d:4,h:3.2,c:'بنفسجي'},{k:'box',x:17,z:7,w:4,d:4,h:2.8,c:'أخضر'},{k:'box',x:-17,z:8,w:4,d:4,h:2.6,c:'أصفر'},
  {k:'box',x:-8,z:-2.9,w:.3,d:.3,h:3,c:'رمادي'},{k:'box',x:8,z:-2.9,w:.3,d:.3,h:3,c:'رمادي'},{k:'box',x:-8,z:4.9,w:.3,d:.3,h:3,c:'رمادي'},{k:'box',x:8,z:4.9,w:.3,d:.3,h:3,c:'رمادي'},
  {k:'forest',x:-17,z:-16,w:6,d:5,n:5},{k:'forest',x:6,z:-17,w:10,d:4,n:5},{k:'forest',x:17,z:15,w:5,d:6,n:5},{k:'forest',x:-1,z:17,w:5,d:5,n:4},
  {k:'line',x:-8,z:1,x2:8,z2:1,n:8,y:1},
  {k:'obj',name:'Car',shape:'car',x:-17,z:-6,c:'أحمر'}],
 extra:[
  link([setv('v_st',0),setv('v_ord',rnd(1,3)),showvar('v_del'),showvar('v_st'),showvar('v_ord'),sayfor('مدينة البيتزا: اعجن ← اخبز ← سلّم للطلب',5)],{type:'abt_start'}),
  stn('Dough',C.white,-3.6,-12.8,[part('box',0,0,0,1.8,.9,1.2,C.beige),part('ball',0,.9,0,1,.5,.8,C.white)]),
  stn('Oven',C.black,3.2,-12.8,[part('box',0,0,0,2,1.8,1.2,C.black),part('box',0,.5,.62,1.2,.7,.06,C.orange),part('cyl',.6,1.8,0,.3,.8,.3,C.grey)]),
  stn('Counter',C.gold,-3.2,-8.2,[part('box',0,0,0,1.6,.1,1.6,C.gold),part('box',0,.1,0,.8,.5,.8,C.white)]),
  stn('Table',C.red,3.5,-7.4,[part('box',0,0,0,1.8,.1,1.8,C.brown),part('ball',0,.9,0,.7,.7,.7,C.lblue)]),
  stn('RedHouse',C.red,-6,9.3,[part('box',0,0,0,1.2,.4,1.2,C.dred),part('box',0,.4,0,.5,1.4,.5,C.white)]),
  stn('BlueHouse',C.blue,7,9.3,[part('box',0,0,0,1.2,.4,1.2,C.blue),part('box',0,.4,0,.5,1.4,.5,C.white)]),
  near('Dough','اعجن العجين',[iff(cmp('EQ',getv('v_st'),0),[setv('v_st',1),sfx('open'),sayfor('عجنت! روح الفرن',2)]),iff(cmp('GT',getv('v_st'),0),[sayfor('معاك طلب شغال',2)])]),
  near('Oven','اخبز البيتزا',[iff(cmp('EQ',getv('v_st'),1),[sayfor('بتتخبز...',2),wait(2),setv('v_st',2),sfx('win'),sayfor('البيتزا جاهزة! سلّمها',3)]),iff(cmp('EQ',getv('v_st'),0),[sayfor('اعجن العجين الأول',2)])]),
  near('Counter','الطلب الحالي',[iff(cmp('EQ',getv('v_ord'),1),[sayfor('الطلب: الطاولة جوه',3)]),iff(cmp('EQ',getv('v_ord'),2),[sayfor('الطلب: البيت الأحمر',3)]),iff(cmp('EQ',getv('v_ord'),3),[sayfor('الطلب: البيت الأزرق',3)])])
 ].concat([['Table',1,10],['RedHouse',2,15],['BlueHouse',3,15]].map(([nm,k,pay])=>near(nm,'سلّم البيتزا',[
   iff(and(cmp('EQ',getv('v_st'),2),cmp('EQ',getv('v_ord'),k)),[give('coins')].concat(pay>10?[give('coins')]:[],[setv('v_st',0),setv('v_ord',rnd(1,3)),change('v_del',1),sfx('coin'),sayfor('شكراً! كوينز جديدة',2)])),
   iff(cmp('LT',getv('v_st'),2),[sayfor('عايز بيتزا. اعملها الأول',2)]),
   iff(and(cmp('EQ',getv('v_st'),2),cmp('NEQ',getv('v_ord'),k)),[sayfor('ده مش طلبي',2)])]))) };


/* ---------- Blocktown (city) ---------- */
const sw=(x1,z1,x2,z2)=>({k:'road',x:x1,z:z1,x2,z2,w:1.3,h:.4,c:'أبيض'});
MAPS.city={amb:'city',title:'بلوك تاون',desc:'مدينة: اسرق البنك واهرب من الشرطة واركب العربيات',
 vars:[{name:'مطلوب',id:'v_wanted'}],
 items:[{k:'world',sky:'day',floor:'sand',fog:0,light:'day'},{k:'pvp',hp:5},
  {k:'road',x:-20,z:0,x2:20,z2:0,w:4,h:.3,c:'أسود'},{k:'road',x:-9,z:-20,x2:-9,z2:20,w:4,h:.3,c:'أسود'},{k:'road',x:5,z:-20,x2:5,z2:20,w:4,h:.3,c:'أسود'},
  sw(-20,-2.4,-11.2,-2.4),sw(-6.8,-2.4,2.8,-2.4),sw(-20,2.4,-11.2,2.4),sw(-6.8,2.4,2.8,2.4),
  {k:'box',x:-16,z:-8,w:6,d:6,h:9,c:'أزرق'},{k:'box',x:-16,z:-16,w:6,d:6,h:6,c:'رمادي'},{k:'box',x:-13.5,z:-8,w:.2,d:5,h:9.1,c:'أبيض'},
  {k:'box',x:-16,z:8,w:6,d:5,h:5,c:'بيج'},{k:'box',x:-16,z:15,w:6,d:5,h:7.5,c:'بنفسجي'},
  {k:'box',x:-2,z:-9,w:7,d:6,h:3.4,c:'أبيض'},{k:'box',x:-2,z:-9,w:7.2,d:6.2,h:.9,c:'أزرق'},{k:'box',x:-2,z:-9,w:2,d:2,h:4.4,c:'أزرق'},
  {k:'box',x:-2,z:-17,w:6,d:5,h:4.5,c:'بيج'},{k:'box',x:-2,z:-17,w:6.2,d:5.2,h:.8,c:'برتقالي'},
  {k:'slab',x:-2,z:9,w:8,d:5,h:.32,c:'رمادي'},{k:'box',x:-5,z:11,w:1,d:1,h:1.2,c:'أحمر'},{k:'box',x:-2.5,z:11,w:1,d:1,h:1.2,c:'أحمر'},{k:'box',x:-1,z:7,w:5,d:3,h:.3,c:'أبيض'},
  {k:'box',x:-2,z:15.5,w:5,d:3,h:3,c:'أخضر'},
  
  {k:'hill',x:15,z:-14,r:5,h:8,c:'بني'},{k:'hill',x:18.5,z:-5,r:3,h:5,c:'بني'},{k:'hill',x:10,z:-18,r:3,h:4,c:'رمادي'},
  {k:'box',x:13,z:9,w:.7,d:.7,h:2.5,c:'أخضر'},{k:'box',x:17,z:13,w:.7,d:.7,h:2,c:'أخضر'},{k:'box',x:11,z:16,w:.7,d:.7,h:2.3,c:'أخضر'},{k:'box',x:16,z:7,w:1.6,d:1.4,h:1,c:'بني'},
  {k:'box',x:-11.1,z:2.1,w:.3,d:.3,h:2.2,c:'أحمر'},{k:'box',x:-6.9,z:-2.1,w:.3,d:.3,h:2.2,c:'أحمر'},{k:'box',x:2.9,z:2.1,w:.3,d:.3,h:2.2,c:'أصفر'},{k:'box',x:7.1,z:-2.1,w:.3,d:.3,h:2.2,c:'أصفر'},
  {k:'forest',x:-16,z:-1,w:5,d:2,n:3},{k:'forest',x:9,z:6,w:2,d:8,n:3},
  {k:'line',x:-18,z:0,x2:18,z2:0,n:9,y:1},{k:'ring',x:-2,z:5,r:2.5,n:6,y:1},
  {k:'obj',name:'Car1',shape:'car',x:-4,z:1,c:'أحمر'},{k:'obj',name:'Car2',shape:'car',x:7.5,z:-8,c:'أصفر'},
  {k:'bot',name:'Cop1',x:-5.5,z:-6,hp:3,speed:3.2,dmg:1,c:'أزرق',gate:'v_wanted'},{k:'bot',name:'Cop2',x:1.5,z:-6,hp:3,speed:3.4,dmg:1,c:'أزرق',gate:'v_wanted'}],
 extra:[
  link([setv('v_wanted',0),showvar('v_wanted'),sayfor('بلوك تاون: اسرق البنك واهرب من الشرطة',4)],{type:'abt_start'}),
  stn('Bank',C.gold,-2,-13.5,[part('box',0,0,0,1.6,1.2,.8,C.gold),part('box',0,1.2,0,1.8,.2,1,C.dred)]),
  stn('Police',C.blue,-2,-5.6,[part('box',0,0,0,1.4,1.1,.8,C.blue),part('ball',0,1.1,0,.6,.5,.6,C.red)]),
  stn('Gas',C.red,-2.7,8.6,[part('box',0,0,0,1,1.6,.8,C.red),part('box',0,1.1,.41,.7,.3,.04,C.white)]),
  near('Bank','اسرق البنك',[iff(cmp('EQ',getv('v_wanted'),0),[give('coins'),give('coins'),give('coins'),setv('v_wanted',1),sfx('boom'),sayfor('الشرطة وراك! اهرب أو سلّم نفسك',3)]),iff(cmp('EQ',getv('v_wanted'),1),[sayfor('الشرطة بتطاردك!',2)])]),
  near('Police','سلّم نفسك',[iff(cmp('EQ',getv('v_wanted'),1),[setv('v_wanted',0),{type:'ab6_hurt',fields:{N:1}},sfx('hit'),sayfor('اتقبض عليك! خسرت قلب',3)]),iff(cmp('EQ',getv('v_wanted'),0),[sayfor('مفيش بلاغات عليك',2)])]),
  near('Gas','اشتري أكل ورجّع قلوبك',[hp(5),sfx('win'),sayfor('رجعت قلوبك',2)])
 ]};

MAPS.forest={amb:'forest',title:'غابة القتال',desc:'اضرب الروبوتات في الغابة بالسيف',vars:[],
 items:[{k:'world',sky:'day',floor:'grass',fog:0,light:'day'},{k:'pvp',hp:5},
 {k:'forest',x:-12,z:-12,w:12,d:12,n:10},{k:'forest',x:12,z:-12,w:12,d:12,n:10},{k:'forest',x:-12,z:12,w:12,d:12,n:10},{k:'forest',x:13,z:13,w:10,d:10,n:8},{k:'forest',x:0,z:-16,w:14,d:6,n:6},
 {k:'lake',x:-13,z:2,w:6,d:7},{k:'hill',x:14,z:2,r:4,h:3},{k:'fort',x:0,z:-9,w:7,d:6},{k:'road',x:0,z:5,x2:0,z2:18,w:3},{k:'ring',x:0,z:-9,r:2,n:6,y:.8},{k:'line',x:-6,z:8,x2:6,z2:8,n:7,y:1},
 {k:'bot',x:-9,z:-8,hp:3,speed:2.2,dmg:1,c:'أحمر'},{k:'bot',x:10,z:-8,hp:3,speed:2.6,dmg:1,c:'برتقالي'},{k:'bot',x:-10,z:12,hp:4,speed:2.4,dmg:1,c:'بنفسجي'},{k:'bot',x:9,z:13,hp:2,speed:3,dmg:1,c:'أزرق'}]};
/* online rooms: same realtime channel the published games use (players see each other, hit, chat). */
const NSRV=6,CAP=8,SH=new Set(['forest','island']);
function hex2(n){return ('0'+n.toString(16)).slice(-2)}
function gidFor(id,key){let h='';const t=('ablox-'+id+'-'+key);let a=2166136261;for(let k=0;k<16;k++){for(let j=0;j<t.length;j++){a=Math.imul(a^(t.charCodeAt(j)+k*7),16777619)>>>0}h+=hex2(a&255)}h=h.slice(0,32);return h.slice(0,8)+'-'+h.slice(8,12)+'-4'+h.slice(13,16)+'-8'+h.slice(17,20)+'-'+h.slice(20,32)}
function scanRoom(gid,ms){return new Promise(res=>{const ids=new Set();let ws,done=false,hb;const fin=()=>{if(done)return;done=true;clearInterval(hb);try{ws.close()}catch(e){}res(ids.size)};try{ws=new WebSocket('wss://zhnuyxompywksecthixe.supabase.co/realtime/v1/websocket?apikey='+window.st2PubKey+'&vsn=1.0.0')}catch(e){return res(-1)}
 const topic='realtime:abt-map-'+gid;ws.onopen=()=>ws.send(JSON.stringify({topic,event:'phx_join',payload:{config:{broadcast:{self:false},presence:{key:''}}},ref:'1'}));
 ws.onmessage=e=>{try{const m=JSON.parse(e.data);if(m.event==='broadcast'&&m.payload&&m.payload.event==='pos'&&m.payload.payload&&typeof m.payload.payload.i==='string')ids.add(m.payload.payload.i)}catch(_){}};
 ws.onerror=()=>{ids.clear();fin()};setTimeout(fin,ms)})}
async function scanAll(id){const r=await Promise.all(Array.from({length:NSRV},(_,i)=>scanRoom(gidFor(id,'pub'+(i+1)),2600)));return r}
function joinRoom(id,gid){play(id);setTimeout(()=>{if(window.st2CoopJoin)window.st2CoopJoin(gid,SH.has(id))},900)}
function toSolo(){if(typeof screen==='function')screen('solo');const el=document.getElementById('solo');el.innerHTML='';return el}
function roomHeader(el,m,t,back){const top=document.createElement('div');top.className='topline';const h=document.createElement('h2');h.textContent=t;const b=document.createElement('button');b.textContent='رجوع';b.onclick=back;top.append(h,b);el.append(top)}
function msgBox(el,t){const p=document.createElement('p');p.textContent=t;el.append(p);return p}
async function playPublic(id){const el=toSolo();roomHeader(el,MAPS[id],MAPS[id].title,()=>info(id));const st=msgBox(el,'بدور على سيرفر...');
 const r=await scanAll(id);let best=-1,bc=-1;r.forEach((n,i)=>{if(n>=0&&n<CAP-1&&n>bc){bc=n;best=i}});if(best<0){st.textContent='السيرفرات العامة مليانة دلوقتي. جرب تاني أو اعمل سيرفر خاص.';return}
 joinRoom(id,gidFor(id,'pub'+(best+1)))}
async function serverList(id){const el=toSolo();roomHeader(el,MAPS[id],'سيرفرات '+MAPS[id].title,()=>info(id));const st=msgBox(el,'جاري فحص السيرفرات...');
 const r=await scanAll(id);if(!document.getElementById('solo')||document.getElementById('solo')!==el)return;st.textContent=r.some(n=>n>0)?'السيرفرات الشغالة فيها لاعبين.':'مفيش لاعبين دلوقتي. ادخل أي سيرفر وهتبقى أول واحد.';
 r.forEach((n,i)=>{const b=document.createElement('button');b.className='full'+(n>0?'':' secondary');b.textContent='سيرفر '+(i+1)+' · '+(n<0?'؟':n+1>CAP?CAP:(n))+'/'+CAP+' · دخول';b.disabled=n>=CAP-1;b.onclick=()=>joinRoom(id,gidFor(id,'pub'+(i+1)));el.append(b)})}
function privateRoom(id){const el=toSolo();roomHeader(el,MAPS[id],'سيرفر خاص · '+MAPS[id].title,()=>info(id));msgBox(el,'اعمل كود وابعته لصحابك، أو اكتب كود صاحبك.');
 const mk=document.createElement('button');mk.className='full';mk.textContent='اعمل كود جديد';const inp=document.createElement('input');inp.maxLength=8;inp.dir='ltr';inp.placeholder='كود الغرفة';inp.setAttribute('aria-label','كود الغرفة');inp.style.cssText='width:100%;padding:12px;border-radius:12px;margin:8px 0;font-size:18px;text-align:center;text-transform:uppercase';const go=document.createElement('button');go.className='full secondary';go.textContent='ادخل الغرفة';
 const CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';mk.onclick=()=>{const a=new Uint8Array(6);crypto.getRandomValues(a);inp.value=Array.from(a,x=>CH[x%CH.length]).join('')};
 go.onclick=()=>{const c=inp.value.trim().toUpperCase();if(!/^[A-Z2-9]{4,8}$/.test(c)){inp.style.outline='2px solid #e55';return}joinRoom(id,gidFor(id,'prv-'+c))};el.append(mk,inp,go)}
const HOW={island:['اطلع التل الأعلى قبل ما الماية تعلى.','اتفادى النيازك على الدواير الحمرا.','اللاعبين التانيين بيظهروا معاك في نفس الجزيرة.'],pizza:['اعجن العجين، اخبزه في الفرن، وسلّم الطلب.','الزباين بتتغير مع كل طلب. البيت الأحمر والأزرق بيدفعوا ضعف.','شوف صحابك في نفس البلد، واتكلموا في الشات.'],city:['اسرق البنك وخد فلوس، بس الشرطة هتطاردك.','سلّم نفسك للقسم أو اجري. محطة البنزين بترجّع قلوبك.','اركب العربيات وشوف اللاعبين التانيين.'],forest:['٤ روبوتات بتطاردك. استخدم السيف.','اللاعبين التانيين معاك في نفس الغابة.','قلوبك ٥. خلي بالك.']};
function info(id){const m=MAPS[id];const o={title:m.title,imgs:[IMG[id]],about:m.desc,how:[SH.has(id)?ONS:ONL].concat(HOW[id]),onPlay:()=>playPublic(id),onPrivate:()=>privateRoom(id),onPublicList:()=>serverList(id)};if(window.abtGameInfo)abtGameInfo(o)}
const ONL='أونلاين لحد ٨ لاعبين في السيرفر. بتشوفوا بعض وتتكلموا. المهمات والكوارث والروبوتات بتشتغل على جهاز كل لاعب لوحده.';
const ONS='أونلاين لحد ٨ لاعبين في السيرفر. العالم مشترك: الكل بيشوف نفس الروبوتات والفيضان والنيازك وبيتكلموا مع بعض.';
const IMG={island:'island-info.png',pizza:'pizza-info.png',city:'city-info.png',forest:'forest-info.png'};
window.ablBuiltinOnline={playPublic,serverList,privateRoom,info,gidFor,scanAll};
window.ablBH={n,T,V,link,say,sayfor,wait,water,hp,rep,forever,iff,change,setv,getv,cmp,rnd,add,showvar,sfx,and,part,stn,near,give,join2,C};
/* home tiles */
const ORDER=[['island','island-info.png'],['pizza','pizza-info.png'],['city','city-info.png'],['forest','forest-info.png']];
function addOne(grid,id,img){const m=MAPS[id];const c=abtGameCard({id:'bm-'+id,art:'<img src="'+img+'" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">',title:m.title,desc:m.desc,onPlay:()=>playPublic(id),onInfo:()=>info(id)});c.classList.add('bmcard');grid.append(c)}
function addTiles(){const grid=document.getElementById('worldCards');if(!grid||typeof abtGameCard!=='function'||grid.querySelector('.bmcard'))return;for(const [id,img] of ORDER)addOne(grid,id,img)}
window.ablBReplace=function(id,def,how,shared){if(!MAPS[id])return window.ablBReg(id,def,how,shared);MAPS[id]=def;if(how)HOW[id]=how;if(shared)SH.add(id)};
window.ablBReg=function(id,def,how,shared){MAPS[id]=def;IMG[id]=id+'-info.png';HOW[id]=how||[];if(shared)SH.add(id);ORDER.push([id,IMG[id]]);const grid=document.getElementById('worldCards');if(grid&&typeof abtGameCard==='function'&&grid.querySelector('.bmcard'))addOne(grid,id,IMG[id])};
addTiles();
})();
