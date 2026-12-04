/* v37 rich maps: 16-stage checkpoint obbies (own design). Uses helpers from builtin.js */
(function(){
function go(){
const H=window.ablBH;if(!H||!window.ablBReplace||!window.ABLOX_MAPS||!ABLOX_MAPS.boss||!ABLOX_MAPS.skyobby)return setTimeout(go,200);
const {n,link,sayfor,wait,hp,iff,change,setv,getv,cmp,rnd,add,showvar,sfx,and,part,stn,near,give,forever,rep,C}=H;
const inw={type:'ab6_inwater'};
const gotoB=(x,z)=>({type:'ab2_goto',inputs:{X:n(x),Z:n(z)}});
const chx=v=>({type:'ab2_chx',inputs:{N:n(v)}});
const ax={type:'abt_x'},az={type:'abt_z'};
function R(seed){let a=seed;return()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296}}
const r1=v=>Math.round(v*10)/10;
const ROUTE=[[1,0],[1,0],[0,1],[0,1],[-1,0],[-1,0],[-1,0],[-1,0],[0,-1],[0,-1],[0,-1],[0,-1],[1,0],[1,0],[1,0],[1,0]];
const STY=['wide','stones','steps','beam','stones','pillars','steps','zig','beam','pillars','zig','steps','pillars','beam','zig','stones'];
function obby(id,o){
 const r=R(o.seed),P=o.pal,it=[{k:'world',sky:o.sky,floor:o.floor,fog:o.fog||0,light:o.light||'day'}];
 const mir=o.mirror?-1:1;const cps=[];let cx=0,cz=0,cy=.8;
 it.push({k:'box',x:0,z:0,w:4,d:4,h:.8,c:P.pad});
 const ex=[];const order=STY.slice();if(o.shuffle){for(let i=3;i<15;i++){const j=3+Math.floor(r()*12);const t=order[i];order[i]=order[j];order[j]=t}}
 ROUTE.forEach((d0,i)=>{
  const dx=d0[0]*mir,dz=d0[1];const px=-dz,pz=dx;// perpendicular
  const D=9.5,span=D-3,ty=cy+.45;const t=i/15;const type=order[i];
  let m=3,s=1.5;if(type==='wide'){m=2;s=2.2}else if(type==='steps'){m=4;s=1.1}else if(type==='pillars'){m=3;s=1.0}else if(type==='zig'){m=3;s=1.3}else if(type==='stones'){m=3;s=1.4}
  s=r1(s*(1-.3*t));
  if(type==='beam'){const len=span+.6,w=r1(1.1-.25*t),mx=cx+dx*(1.5+span/2),mz=cz+dz*(1.5+span/2);const yy=r1(cy+.3);
   it.push({k:'box',x:r1(mx),z:r1(mz),w:dx?len:w,d:dx?w:len,h:yy,c:P.b})}
  else{const g=(span-m*s)/(m+1);for(let k=0;k<m;k++){const dist=1.5+g*(k+1)+s*(k+.5);let off=0;if(type==='zig'||type==='stones')off=(k%2?1:-1)*(type==='zig'?1.0:.6)*(r()>.5?1:-1)*0+(k%2?1:-1)*(type==='zig'?1.0:.6);
    let yy=cy+(ty-cy)*(k+1)/(m+1);if(type==='pillars')yy+=(r()-.3)*.5;if(type==='steps')yy=cy+(ty-cy)*(k+1)/(m+1);yy=r1(Math.max(.8,Math.min(9.5,yy)));
    it.push({k:'box',x:r1(cx+dx*dist+px*off),z:r1(cz+dz*dist+pz*off),w:s,d:s,h:yy,c:(k%2?P.a:P.b)})}}
  const ex2=cx+dx*D,ez=cz+dz*D;cy=r1(ty);cx=ex2;cz=ez;
  it.push({k:'box',x:r1(cx),z:r1(cz),w:3,d:3,h:cy,c:i===15?P.gold:P.pad});
  if(i<15)it.push({k:'line',x:r1(cx-dx*6.2),z:r1(cz-dz*6.2),x2:r1(cx-dx*3.2),z2:r1(cz-dz*3.2),n:3,y:r1(cy+1.1)});
  cps.push([r1(cx),r1(cz)]);
  if(i<15)ex.push(stn('CP'+(i+1),P.flag,r1(cx),r1(cz),[part('cyl',0,0,0,.18,2.2,.18,C.grey),part('box',.5,1.6,0,1,.6,.08,P.flag),part('ball',0,2.25,0,.3,.3,.3,C.gold)]));
 });
 for(const dd of (o.deco||[]))it.push(dd);
 it.push({k:'forest',x:0,z:0,w:6,d:6,n:0});
 const fin=cps[15];
 const vars=[{name:'مرحلة',id:'v_cp'},{name:'فوز',id:'v_win'}];
 const top=[link([setv('v_cp',0),setv('v_win',0),showvar('v_cp'),showvar('v_win'),H.water(.3),...(o.haz==='zap'?[hp(3)]:[]),sayfor(o.title+': ١٦ مرحلة، كل مرحلة بنقطة حفظ. وصّل لآخر مرحلة!',4)],{type:'abt_start'})];
 // respawn at checkpoint when falling
 const resp=[];for(let i=1;i<=15;i++)resp.push(iff(cmp('EQ',getv('v_cp'),i),[gotoB(cps[i-1][0],cps[i-1][1])]));
 top.push(link([forever([iff(inw,[...resp,sfx('splash'),sayfor('وقعت! رجعت لآخر نقطة حفظ',1.5)]),wait(.3)])],{type:'abt_start'}));
 if(o.haz==='wind')top.push(link([forever([wait(3),iff(cmp('GTE',getv('v_cp'),3),[sayfor('ريح! ثبّت نفسك',1),iff(cmp('EQ',rnd(0,1),0),[rep(14,[chx(.16),wait(.04)])]),iff(cmp('EQ',rnd(0,1),1),[rep(14,[chx(-.16),wait(.04)])])])])],{type:'abt_start'}));
 if(o.haz==='zap')top.push(link([forever([wait(2.4),iff(cmp('GTE',getv('v_cp'),4),[{type:'ab6_zap',fields:{R:1.8},inputs:{X:{block:add(ax,rnd(-2,2))},Z:{block:add(az,rnd(-2,2))}}}])])],{type:'abt_start'}));
 for(let i=1;i<=15;i++)top.push(near('CP'+i,'احفظ مكاني',[iff(cmp('LT',getv('v_cp'),i),[setv('v_cp',i),give('coins'),sfx('ding'),sayfor('نقطة حفظ '+i+' من ١٥',2)])]));
 top.push(...ex.slice(0,0));
 top.push(stn('Trophy',C.gold,fin[0],fin[1],[part('cyl',0,0,0,.5,.3,.5,C.dred),part('cyl',0,.3,0,.2,.8,.2,C.gold),part('cyl',0,1.1,0,.9,.7,.9,C.gold),part('ball',0,1.9,0,.5,.5,.5,C.yellow)]));
 top.push(near('Trophy','خد الجائزة',[iff(cmp('EQ',getv('v_win'),0),[change('v_win',1),give('coins'),give('coins'),give('coins'),give('coins'),give('coins'),sfx('win'),sayfor('كسبت! خلصت كل المراحل 🏆',4)]),iff(cmp('GT',getv('v_win'),0),[sayfor('خلصتها قبل كده! ارجع للبداية وجرب أسرع',2)])]));
 top.push(...ex);
 const def={amb:o.amb,title:o.title,desc:o.desc,vars,items:it,extra:top,nodress:true,liquid:o.liquid};
 window.ablBReplace(id,def,o.how||['اتحرك بين المراحل وكل مرحلة لها نقطة حفظ (علم).','لو وقعت بترجع لآخر علم.','اجمع الكوينز في الطريق وخد الجائزة في الآخر.'],true);
}

/* ---------- job engine: levels, timer, random jobs, chasers ---------- */
const AND=(a,b)=>and(a,b);
const EQ=(v,k)=>cmp('EQ',getv(v),k),LT=(v,k)=>cmp('LT',getv(v),k),GTE=(v,k)=>cmp('GTE',getv(v),k);
function scatter(seed,keep,cnt,pal,tb){const r=R(seed),out=[];let g=0;const pts=keep.slice();
 while(out.length<cnt&&g++<400){const a=r()*6.283,rad=9+r()*11,x=r1(Math.cos(a)*rad),z=r1(Math.sin(a)*rad);if(Math.abs(x)>20||Math.abs(z)>20)continue;if(pts.some(p=>Math.hypot(p[0]-x,p[1]-z)<(p[2]||5)))continue;pts.push([x,z,4.6]);
  if(r()<tb)out.push({k:'tree',x,z});else{const w=r1(3+r()*2),h=r1(2.4+r()*2.6);out.push({k:'box',x,z,w,d:w,h,c:pal[Math.floor(r()*pal.length)]})}}return out}
const dec=(name,x,z,parts)=>stn('Deco'+name,C.grey,x,z,parts);
const lamp=(i,x,z)=>dec('Lamp'+i,x,z,[part('cyl',0,0,0,.16,2.4,.16,C.grey),part('ball',0,2.35,0,.55,.55,.55,C.yellow)]);
const bench=(i,x,z)=>dec('Bench'+i,x,z,[part('box',0,.45,0,1.8,.14,.6,C.brown),part('box',-.75,0,0,.12,.45,.5,C.black),part('box',.75,0,0,.12,.45,.5,C.black),part('box',0,.6,-.28,1.8,.5,.1,C.brown)]);
function jobs(id,o){
 const it=[{k:'world',sky:o.sky,floor:o.floor,fog:o.fog||0,light:o.light||'day'}].concat(o.items);
 const keep=o.st.map(s=>[s.x,s.z,6]).concat(o.keep||[]);
 it.push(...scatter(o.seed,keep,o.fill||14,o.pal,o.trees||.4));
 const bots=o.bots||[];if(bots.length)it.push({k:'pvp',hp:4});
 bots.forEach((b,i)=>it.push({k:'bot',name:b.n,x:b.x,z:b.z,hp:b.hp||3,speed:b.sp||2.3,dmg:1,c:b.c,gate:'v_wanted'}));
 const J=o.jobs,S=o.st;
 const vars=[{name:'مستوى',id:'v_lvl'},{name:'شغل',id:'v_done'},{name:'وقت',id:'v_t'},{name:'job',id:'v_job'},{name:'st',id:'v_st'},{name:'ok',id:'v_ok'},{name:'wanted',id:'v_wanted'}];
 const tmap=[[2,38],[3,32],[4,27],[5,22]];
 const newJob=[wait(1.5),setv('v_job',rnd(0,J.length-1)),setv('v_st',0),setv('v_t',o.tbase||46),...tmap.map(([l,t])=>iff(GTE('v_lvl',l),[setv('v_t',t+(o.tbase||46)-46)])),
  ...(bots.length?[iff(GTE('v_lvl',2),[setv('v_wanted',1)])]:[]),sfx('pop'),
  ...J.map((j,ji)=>iff(EQ('v_job',ji),[sayfor(j.txt,3)]))];
 const top=[link([setv('v_lvl',1),setv('v_done',0),setv('v_t',0),setv('v_wanted',0),setv('v_st',99),setv('v_job',0),setv('v_ok',0),showvar('v_lvl'),showvar('v_done'),showvar('v_t'),...(bots.length?[hp(4)]:[]),sayfor(o.title+': '+o.intro,5),
  forever([iff(EQ('v_st',99),newJob),wait(.5)])],{type:'abt_start'})];
 top[0]=link([setv('v_lvl',1),setv('v_done',0),setv('v_t',0),setv('v_wanted',0),setv('v_st',99),setv('v_job',0),setv('v_ok',0),showvar('v_lvl'),showvar('v_done'),showvar('v_t'),...(bots.length?[hp(4)]:[]),sayfor(o.title+': '+o.intro,5),forever([iff(EQ('v_st',99),newJob),wait(.5)])],{type:'abt_start'});
 top.push(link([forever([wait(1),iff(LT('v_st',90),[change('v_t',-1),iff(cmp('LTE',getv('v_t'),0),[sfx('lose'),sayfor('الوقت خلص! الشغل الجاي',2),setv('v_wanted',0),setv('v_st',99)])])])],{type:'abt_start'}));
 const lv=[[3,2],[6,3],[10,4],[15,5]];
 const finish=[change('v_done',1),give('coins'),iff(GTE('v_lvl',3),[give('coins')]),iff(cmp('GTE',getv('v_t'),15),[give('coins')]),sfx('cash'),setv('v_wanted',0),setv('v_st',99),
  ...lv.map(([d,l])=>iff(EQ('v_done',d),[setv('v_lvl',l),sfx('win'),sayfor('مستوى '+l+'! الشغل بقى أسرع وأصعب',3)]))];
 S.forEach((s,k)=>{
  top.push(stn(s.n,s.c,s.x,s.z,s.p));
  const combos=[];J.forEach((j,ji)=>j.seq.forEach((q,si)=>{if(q===k)combos.push([ji,si])}));
  const okB=[change('v_st',1),sfx('ding'),sayfor(s.ok,1.5),...J.map((j,ji)=>iff(AND(EQ('v_job',ji),EQ('v_st',j.seq.length)),finish))];
  top.push(near(s.n,s.t,[setv('v_ok',0),...combos.map(([ji,si])=>iff(AND(EQ('v_job',ji),EQ('v_st',si)),[setv('v_ok',1)])),
   iff(EQ('v_ok',1),okB),
   iff(cmp('NEQ',getv('v_ok'),1),[iff(EQ('v_st',99),[sayfor('استنى الشغل الجاي',1.5)]),iff(LT('v_st',90),J.map((j,ji)=>iff(EQ('v_job',ji),[sayfor('الترتيب: '+j.seq.map(q=>S[q].lbl).join(' ← '),2.5)])))])]));
 });
 (o.decor||[]).forEach(d=>top.push(d));
 window.ablBReplace(id,{amb:o.amb,title:o.title,desc:o.desc,vars,items:it,extra:top,jobsInfo:{J:J.map(j=>j.seq),S:S.map(s=>s.n)}},o.how,true);
}
const pal=(a,b,pad,flag,gold)=>({a,b,pad,flag,gold:gold||C.gold});
obby('skyobby',{seed:11,title:'أوبي السما',desc:'١٦ مرحلة فوق السحاب بنقط حفظ وجائزة',sky:'day',floor:'grass',amb:'island',haz:'none',pal:pal('أبيض','أزرق','أخضر',C.red),deco:[{k:'box',x:-8,z:-6,w:3,d:3,h:5,c:'أبيض'},{k:'box',x:9,z:8,w:3,d:3,h:6,c:'أزرق'},{k:'box',x:-9,z:7,w:2.4,d:2.4,h:3.5,c:'أبيض'}]});
obby('iceobby',{seed:23,liquid:'#9fd8f0',title:'أوبي التلج',desc:'١٦ مرحلة تلج مع عواصف وصواعق',sky:'day',floor:'snow',fog:1,amb:'snow',haz:'zap',shuffle:1,pal:pal('أبيض','أزرق','رمادي',C.blue),deco:[{k:'box',x:-8,z:-6,w:3.4,d:3.4,h:6,c:'أبيض'},{k:'box',x:8,z:7,w:3,d:3,h:4,c:'أزرق'}]});
obby('candyobby',{seed:37,liquid:'#f08ab8',title:'أوبي الحلويات',desc:'١٦ مرحلة حلويات ملونة وكوينز',sky:'pink',floor:'sand',amb:'fun',haz:'none',shuffle:1,mirror:1,pal:pal('وردي','أصفر','بنفسجي',C.orange),deco:[{k:'box',x:-8,z:-6,w:3,d:3,h:5,c:'وردي'},{k:'box',x:8,z:7,w:3,d:3,h:6,c:'أصفر'},{k:'box',x:0,z:9,w:2.4,d:2.4,h:3,c:'بنفسجي'}]});
obby('neon',{seed:51,liquid:'#2a8cff',title:'باركور النيون',desc:'١٦ مرحلة في الظلام بألوان النيون وصواعق',sky:'night',floor:'stone',light:'dim',amb:'space',haz:'zap',shuffle:1,pal:pal('بنفسجي','أزرق','أسود',C.green),deco:[{k:'box',x:-8,z:-6,w:3,d:3,h:6,c:'بنفسجي'},{k:'box',x:8,z:7,w:3,d:3,h:7,c:'أزرق'}]});
obby('roof',{seed:63,title:'سباق الأسطح',desc:'١٦ مرحلة فوق أسطح المدينة مع ريح',sky:'sunset',floor:'stone',amb:'city',haz:'wind',shuffle:1,mirror:1,pal:pal('رمادي','بني','أسود',C.red),deco:[{k:'box',x:-8,z:-6,w:3.4,d:3.4,h:7,c:'رمادي'},{k:'box',x:8,z:7,w:3,d:3,h:5,c:'بني'}]});
obby('bridge',{seed:77,title:'الجسر المعلق',desc:'١٦ مرحلة على جسور ضيقة ورياح قوية',sky:'day',floor:'grass',amb:'wind',haz:'wind',pal:pal('بني','بيج','رمادي',C.orange),deco:[{k:'box',x:-8,z:-6,w:3,d:3,h:6,c:'رمادي'},{k:'box',x:8,z:7,w:3,d:3,h:5,c:'بني'}]});
obby('lava',{seed:89,liquid:'#e8541c',title:'الأرض لافا',desc:'١٦ مرحلة فوق اللافا وصواعق نار',sky:'sunset',floor:'dirt',amb:'cave',haz:'zap',shuffle:1,pal:pal('بني','رمادي','أسود',C.red),deco:[{k:'box',x:-8,z:-6,w:3.4,d:3.4,h:6,c:'رمادي'},{k:'box',x:8,z:7,w:3,d:3,h:4,c:'بني'}]});
obby('volcano',{seed:97,liquid:'#e8541c',title:'بركان الغضب',desc:'اتسلق البركان ١٦ مرحلة وصواعق نار',sky:'sunset',floor:'dirt',amb:'cave',haz:'zap',shuffle:1,mirror:1,pal:pal('أحمر','برتقالي','بني',C.gold),deco:[{k:'box',x:-8,z:-6,w:3.4,d:3.4,h:7,c:'أسود'},{k:'box',x:8,z:7,w:3,d:3,h:5,c:'رمادي'}]});
obby('tsunami',{seed:111,title:'الهروب من التسونامي',desc:'١٦ مرحلة فوق الميّة العالية ورياح قوية',liquid:'#2a8cff',sky:'day',floor:'sand',amb:'wind',haz:'wind',shuffle:1,pal:pal('بيج','أبيض','بني',C.blue),deco:[{k:'box',x:-8,z:-6,w:3.2,d:3.2,h:6,c:'بيج'},{k:'box',x:8,z:7,w:3,d:3,h:5,c:'أبيض'}]});
obby('escape',{seed:113,title:'الهروب من السجن',desc:'١٦ مرحلة في الضلمة مع صواعق وحراس',sky:'night',floor:'stone',light:'dim',fog:1,amb:'cave',haz:'zap',shuffle:1,mirror:1,pal:pal('رمادي','أسود','بني',C.orange),deco:[{k:'box',x:-8,z:-6,w:3.2,d:3.2,h:6,c:'رمادي'},{k:'box',x:8,z:7,w:3,d:3,h:5,c:'أسود'}]});
obby('meteor',{seed:117,title:'مطر النيازك',desc:'١٦ مرحلة تحت النيازك وصواعق',liquid:'#e8541c',sky:'night',floor:'dirt',amb:'space',haz:'zap',shuffle:1,pal:pal('بني','أسود','برتقالي',C.red),deco:[{k:'box',x:-8,z:-6,w:3.2,d:3.2,h:6,c:'بني'},{k:'box',x:8,z:7,w:3,d:3,h:5,c:'أسود'}]});
obby('colors',{seed:119,title:'باركور الألوان',desc:'١٦ مرحلة ألوان قوس قزح',sky:'pink',floor:'grass',amb:'fun',haz:'none',shuffle:1,mirror:1,pal:pal('أحمر','أصفر','أخضر',C.blue),deco:[{k:'box',x:-8,z:-6,w:3.2,d:3.2,h:6,c:'أحمر'},{k:'box',x:8,z:7,w:3,d:3,h:5,c:'أخضر'}]});
obby('beach',{seed:123,title:'سباق الشاطئ',desc:'١٦ مرحلة فوق الميّة والرمل',liquid:'#3fb5e8',sky:'day',floor:'sand',amb:'island',haz:'none',shuffle:1,pal:pal('بيج','أصفر','أبيض',C.orange),deco:[{k:'box',x:-8,z:-6,w:3.2,d:3.2,h:6,c:'بيج'},{k:'box',x:8,z:7,w:3,d:3,h:5,c:'أبيض'}]});
obby('race',{seed:127,title:'سباق الأبطال',desc:'١٦ مرحلة سرعة في المدينة مع رياح',sky:'sunset',floor:'stone',amb:'city',haz:'wind',mirror:1,pal:pal('رمادي','أحمر','أسود',C.gold),deco:[{k:'box',x:-8,z:-6,w:3.2,d:3.2,h:6,c:'رمادي'},{k:'box',x:8,z:7,w:3,d:3,h:5,c:'أحمر'}]});

const P=part;
jobs('hospital',{seed:5,title:'المستشفى',desc:'استقبل المرضى ووصّل كل مريض للعلاج بسرعة. المستويات بتصعب',intro:'مرضى جدد بييجوا. اتبع الترتيب قبل الوقت!',amb:'town',sky:'day',floor:'grass',pal:['بيج','أزرق','أصفر'],trees:.55,fill:12,
 how:['الشغل بييجي لوحده وفوق الشاشة الوقت.','امشي بين الأماكن بالترتيب (لو غلطت هيقولك الترتيب).','كل ٣ مرضى المستوى بيزيد والوقت بيقل.'],
 items:[{k:'slab',x:0,z:-9,w:26,d:14,h:.35,c:'أبيض'},{k:'box',x:0,z:-16,w:26,d:.7,h:4.6,c:'أبيض'},{k:'box',x:-13,z:-9,w:.7,d:14,h:4.6,c:'أبيض'},{k:'box',x:13,z:-9,w:.7,d:14,h:4.6,c:'أبيض'},{k:'box',x:-8,z:-2,w:10,d:.7,h:4.6,c:'أبيض'},{k:'box',x:8,z:-2,w:10,d:.7,h:4.6,c:'أبيض'},
  {k:'box',x:0,z:-16.5,w:4,d:.4,h:1.3,c:'أحمر'},{k:'box',x:0,z:-16.5,w:1.3,d:.4,h:3.3,c:'أحمر'},
  {k:'box',x:-4.5,z:-9,w:.5,d:5,h:2.4,c:'أزرق'},{k:'box',x:4.5,z:-9,w:.5,d:5,h:2.4,c:'أزرق'},
  {k:'road',x:0,z:-1,x2:0,z2:19,w:3.4,h:.15,c:'رمادي'},{k:'road',x:-18,z:12,x2:18,z2:12,w:3,h:.15,c:'رمادي'},
  {k:'line',x:-3,z:2,x2:3,z2:8,n:5,y:1}],
 st:[{n:'Reception',lbl:'الاستقبال',c:C.lblue,x:0,z:-4,t:'سجّل المريض',ok:'اتسجل المريض',p:[P('box',0,0,0,2.2,1,.9,C.beige),P('box',0,1,0,.6,.35,.5,C.lblue)]},
     {n:'Scanner',lbl:'الأشعة',c:C.lblue,x:-9,z:-13,t:'اعمل أشعة',ok:'الأشعة خلصت',p:[P('box',0,0,0,2,1.1,1.2,C.white),P('cyl',0,1.1,0,1,.5,1,C.lblue),P('box',0,1.5,0,.6,.3,.6,C.red)]},
     {n:'Surgery',lbl:'العمليات',c:C.red,x:-9,z:-6,t:'ابدأ العلاج',ok:'العلاج تمام',p:[P('box',0,0,0,2.4,.8,1.2,C.white),P('box',0,.8,0,1.6,.18,.8,C.green),P('cyl',.9,0,.4,.15,2.4,.15,C.grey),P('ball',.9,2.3,.4,.6,.35,.6,C.yellow)]},
     {n:'Pharmacy',lbl:'الصيدلية',c:C.green,x:0,z:-13.4,t:'خد الدوا',ok:'خدت الدوا',p:[P('box',0,0,0,2.4,1.1,.9,C.green),P('box',0,1.1,0,.5,.45,.5,C.red),P('box',-.8,1.1,0,.4,.35,.4,C.white)]},
     {n:'Bed',lbl:'السرير',c:C.red,x:9,z:-11,t:'ريّح المريض',ok:'المريض ارتاح',p:[P('box',0,0,0,2.2,.6,1.1,C.white),P('box',-.8,.6,0,.6,.3,.9,C.lblue),P('box',1.1,0,0,.12,.9,1.1,C.grey)]}],
 jobs:[{txt:'مريض برد: أشعة ← صيدلية ← سرير',seq:[1,3,4]},{txt:'مريض كسر: أشعة ← عمليات ← سرير',seq:[1,2,4]},{txt:'حالة إسعاف: استقبال ← عمليات ← صيدلية ← سرير',seq:[0,2,3,4]},{txt:'تطعيم: استقبال ← صيدلية',seq:[0,3]},{txt:'كشف عام: استقبال ← أشعة ← صيدلية',seq:[0,1,3]}],
 decor:[lamp(1,-5,5),lamp(2,5,5),bench(1,-6,9),bench(2,6,9),dec('Ambulance',-15,13,[P('box',0,.35,0,2.8,1.1,1.4,C.white),P('box',.9,1,0,1,.7,1.3,C.lblue),P('box',-.5,1.2,0,.3,.7,1.45,C.red),P('wheel',-.9,0,.7,.7,.7,.3,C.black),P('wheel',.9,0,.7,.7,.7,.3,C.black),P('wheel',-.9,0,-.7,.7,.7,.3,C.black),P('wheel',.9,0,-.7,.7,.7,.3,C.black)])]});
jobs('fire',{seed:9,title:'فرقة الإطفاء',desc:'اطفي الحرايق وانقذ الناس. المستويات بتصعب والشرار بيطاردك',intro:'إنذار! اتبع الترتيب واطفي الحريق قبل الوقت',amb:'city',sky:'sunset',floor:'stone',pal:['رمادي','بني','أحمر'],trees:.15,fill:12,
 how:['الإنذار بيحدد الشغل. اتبع الترتيب.','من المستوى ٢ الشرار بيطاردك: اضربه بالسيف.','أخلص بسرعة وخد عملات أكتر.'],
 bots:[{n:'Spark1',x:-14,z:10,c:'برتقالي'},{n:'Spark2',x:14,z:10,c:'أحمر'}],
 items:[{k:'road',x:-20,z:6,x2:20,z2:6,w:3.6,h:.15,c:'أسود'},{k:'road',x:0,z:6,x2:0,z2:-18,w:3.6,h:.15,c:'أسود'},
  {k:'box',x:-11,z:-9,w:6,d:6,h:6.5,c:'أحمر'},{k:'box',x:11,z:-9,w:6,d:6,h:5.5,c:'بني'},{k:'box',x:-11,z:-9,w:2,d:2,h:8,c:'أسود'},{k:'box',x:0,z:-17,w:7,d:3.5,h:3.4,c:'رمادي'},{k:'box',x:0,z:-17,w:2.4,d:3.6,h:2.2,c:'أحمر'},
  {k:'line',x:-3,z:6,x2:3,z2:6,n:4,y:1}],
 st:[{n:'Truck',lbl:'عربية الإطفاء',c:C.red,x:-8,z:12,t:'خد الخرطوم',ok:'خدت الخرطوم',p:[P('box',0,.35,0,3.2,1.2,1.5,C.red),P('box',1.1,1.1,0,1,.9,1.4,C.white),P('box',-.4,1.55,0,2,.15,.5,C.grey),P('wheel',-1,0,.75,.8,.8,.3,C.black),P('wheel',1,0,.75,.8,.8,.3,C.black),P('wheel',-1,0,-.75,.8,.8,.3,C.black),P('wheel',1,0,-.75,.8,.8,.3,C.black)]},
     {n:'Hydrant',lbl:'الحنفية',c:C.yellow,x:8,z:12,t:'وصّل الميّة',ok:'الميّة وصلت',p:[P('cyl',0,0,0,.6,1.1,.6,C.yellow),P('ball',0,1.1,0,.7,.4,.7,C.yellow),P('box',0,.6,0,1.1,.25,.3,C.yellow)]},
     {n:'Fire1',lbl:'حريق ١',c:C.orange,x:-11,z:-5.2,t:'اطفي الحريق',ok:'الحريق ١ اتطفى',p:[P('cone',0,0,0,1.6,2.2,1.6,C.orange),P('cone',.3,0,.2,1,1.5,1,C.yellow),P('cone',-.4,0,-.2,.8,1.2,.8,C.red)]},
     {n:'Fire2',lbl:'حريق ٢',c:C.orange,x:11,z:-5.2,t:'اطفي الحريق',ok:'الحريق ٢ اتطفى',p:[P('cone',0,0,0,1.6,2.2,1.6,C.orange),P('cone',.3,0,.2,1,1.5,1,C.yellow),P('cone',-.4,0,-.2,.8,1.2,.8,C.red)]},
     {n:'Rescue',lbl:'الشخص',c:C.blue,x:-4,z:-12,t:'انقذ الشخص',ok:'الشخص خرج',p:[P('box',0,.5,0,.7,.9,.4,C.blue),P('ball',0,1.45,0,.55,.55,.55,C.beige),P('box',-.5,.6,0,.2,.7,.2,C.beige)]},
     {n:'Medic',lbl:'الإسعاف',c:C.white,x:5,z:-13,t:'سلّمه للإسعاف',ok:'اتسلم للإسعاف',p:[P('box',0,.3,0,2.4,1,1.2,C.white),P('box',0,.9,0,.3,.9,1.25,C.red),P('box',0,.9,0,.9,.3,1.25,C.red)]}],
 jobs:[{txt:'حريق ١: عربية ← حنفية ← حريق ١',seq:[0,1,2]},{txt:'حريق ٢: عربية ← حنفية ← حريق ٢',seq:[0,1,3]},{txt:'إنقاذ: عربية ← حريق ١ ← شخص ← إسعاف',seq:[0,2,4,5]},{txt:'حريق كبير: حنفية ← حريق ١ ← حريق ٢',seq:[1,2,3]},{txt:'إنقاذ سريع: عربية ← شخص ← إسعاف',seq:[0,4,5]}],
 decor:[lamp(1,-6,2),lamp(2,6,2),lamp(3,-6,-8),lamp(4,6,-8)]});
jobs('pirate',{seed:13,title:'جزيرة الكنز',desc:'دور على الكنز واهزم القراصنة. المستويات بتصعب',intro:'مغامرات الكنز! اتبع الترتيب قبل الوقت',amb:'island',sky:'day',floor:'sand',pal:['بيج','بني','أبيض'],trees:.7,fill:10,
 how:['الخريطة بتوريك مكان الحفر.','القراصنة بيطاردوك من المستوى ٢.','افتح الصندوق في آخر كل رحلة.'],
 bots:[{n:'Pirate1',x:-13,z:-8,c:'أسود'},{n:'Pirate2',x:13,z:-8,c:'أحمر'}],
 items:[{k:'lake',x:0,z:15,w:14,d:5},{k:'hill',x:-14,z:-12,r:4,h:4,c:'رمادي'},{k:'hill',x:14,z:-13,r:3.4,h:3,c:'رمادي'},{k:'road',x:-10,z:6,x2:10,z2:-6,w:2,h:.15,c:'بني'},{k:'box',x:0,z:-16,w:8,d:3,h:2.4,c:'بني'},{k:'box',x:-3,z:-16,w:.7,d:.7,h:5,c:'بني'},{k:'ring',x:0,z:-3,r:3,n:8,y:1}],
 st:[{n:'Map',lbl:'الخريطة',c:C.beige,x:-9,z:8,t:'اقرا الخريطة',ok:'عرفت مكان الكنز',p:[P('box',0,.4,0,1.6,.1,1.1,C.beige),P('box',-.5,.3,.2,.2,.5,.2,C.dred),P('cyl',-.7,0,-.4,.12,1,.12,C.brown),P('cyl',.7,0,-.4,.12,1,.12,C.brown)]},
     {n:'Dig',lbl:'الحفر',c:C.brown,x:9,z:8,t:'احفر',ok:'حفرت',p:[P('cone',0,0,0,2,.7,2,C.brown),P('cyl',.9,0,.3,.12,1.6,.12,C.grey),P('box',.9,1.5,.3,.5,.12,.3,C.grey)]},
     {n:'Ship',lbl:'السفينة',c:C.brown,x:0,z:11,t:'اركب السفينة',ok:'ركبت السفينة',p:[P('box',0,.2,0,3,.8,1.4,C.brown),P('cyl',0,.8,0,.15,2.8,.15,C.black),P('box',.2,1.6,0,1.4,1.3,.08,C.white),P('box',0,.7,0,3.1,.15,1.5,C.dred)]},
     {n:'Cannon',lbl:'المدفع',c:C.black,x:9,z:-10,t:'اضرب المدفع',ok:'بوووم!',p:[P('cyl',0,.5,0,.6,1.6,.6,C.black),P('wheel',-.4,0,.5,.7,.7,.2,C.brown),P('wheel',.4,0,.5,.7,.7,.2,C.brown)]},
     {n:'Chest',lbl:'الصندوق',c:C.gold,x:-9,z:-10,t:'افتح الصندوق',ok:'الكنز بتاعك',p:[P('box',0,0,0,1.6,.8,1,C.brown),P('lid',0,.8,0,1.6,.35,1,C.dred),P('box',0,.45,.52,.25,.3,.06,C.gold),P('ball',0,1,0,.4,.25,.4,C.gold)]}],
 jobs:[{txt:'كنز: خريطة ← حفر ← صندوق',seq:[0,1,4]},{txt:'غارة: سفينة ← مدفع ← صندوق',seq:[2,3,4]},{txt:'رحلة كبيرة: خريطة ← سفينة ← حفر ← صندوق',seq:[0,2,1,4]},{txt:'دفاع: مدفع ← صندوق',seq:[3,4]}],
 decor:[dec('Palm1',-4,6,[P('cyl',0,0,0,.3,3.2,.3,C.brown),P('cone',0,3,0,2.6,.7,2.6,C.green)]),dec('Palm2',4,-6,[P('cyl',0,0,0,.3,3.2,.3,C.brown),P('cone',0,3,0,2.6,.7,2.6,C.green)]),dec('Barrel1',12,1,[P('cyl',0,0,0,.9,1,.9,C.brown),P('cyl',0,.5,0,.95,.12,.95,C.black)])]});
jobs('haunted',{seed:17,title:'البيت المسكون',desc:'اطرد الأشباح من البيت. كل مستوى أصعب',intro:'الأشباح صحيت! اتبع الترتيب قبل الوقت',amb:'spooky',sky:'night',floor:'grass',light:'dim',pal:['رمادي','بني','أسود'],trees:.6,fill:9,
 how:['اتبع ترتيب الأدوات.','الأشباح بتطاردك من المستوى ٢.','اضربهم بالسيف أو خلص الشغل بسرعة.'],
 bots:[{n:'Ghost1',x:-12,z:10,c:'بنفسجي'},{n:'Ghost2',x:12,z:10,c:'أبيض'}],
 items:[{k:'box',x:0,z:-12,w:14,d:8,h:5,c:'بني'},{k:'box',x:-5,z:-12,w:3,d:3,h:8,c:'رمادي'},{k:'box',x:5,z:-12,w:3,d:3,h:7,c:'رمادي'},{k:'road',x:0,z:-7,x2:0,z2:18,w:2.4,h:.15,c:'رمادي'},{k:'box',x:-9,z:2,w:1,d:.4,h:1.4,c:'رمادي'},{k:'box',x:9,z:3,w:1,d:.4,h:1.2,c:'رمادي'}],
 st:[{n:'Lantern',lbl:'الفانوس',c:C.yellow,x:-8,z:8,t:'خد الفانوس',ok:'الفانوس منوّر',p:[P('box',0,0,0,.6,.9,.6,C.black),P('ball',0,.2,0,.5,.5,.5,C.yellow),P('box',0,.9,0,.7,.1,.7,C.black)]},
     {n:'Salt',lbl:'الملح',c:C.white,x:8,z:8,t:'خد الملح',ok:'خدت الملح',p:[P('cyl',0,0,0,.7,.9,.7,C.white),P('cyl',0,.9,0,.5,.2,.5,C.grey)]},
     {n:'Key',lbl:'المفتاح',c:C.gold,x:-9,z:-3,t:'خد المفتاح',ok:'خدت المفتاح',p:[P('box',0,0,0,1,.5,.5,C.black),P('ball',0,.5,0,.5,.5,.5,C.gold),P('box',.4,.55,0,.8,.12,.12,C.gold)]},
     {n:'Altar',lbl:'المذبح',c:C.grey,x:9,z:-3,t:'اطرد الشبح',ok:'الشبح اتطرد',p:[P('box',0,0,0,1.8,.9,1.2,C.grey),P('ball',0,.9,0,.6,.6,.6,C.blue),P('cone',-.7,.9,0,.25,.7,.25,C.white),P('cone',.7,.9,0,.25,.7,.25,C.white)]},
     {n:'Door',lbl:'الباب',c:C.brown,x:0,z:-8.2,t:'افتح الباب',ok:'الباب اتفتح',p:[P('box',0,0,0,1.6,2.2,.3,C.brown),P('ball',.5,1.1,.2,.2,.2,.2,C.gold)]}],
 jobs:[{txt:'غرفة ١: فانوس ← مفتاح ← باب',seq:[0,2,4]},{txt:'طرد شبح: ملح ← مذبح',seq:[1,3]},{txt:'الغرفة الكبيرة: فانوس ← ملح ← مذبح ← باب',seq:[0,1,3,4]},{txt:'سرداب: مفتاح ← باب ← مذبح',seq:[2,4,3]}],
 decor:[lamp(1,-4,6),lamp(2,4,6),dec('Grave1',-12,-2,[P('box',0,0,0,.9,1.3,.25,C.grey),P('ball',0,1.3,0,.9,.4,.25,C.grey)]),dec('Grave2',12,-3,[P('box',0,0,0,.9,1.3,.25,C.grey),P('ball',0,1.3,0,.9,.4,.25,C.grey)])]});
jobs('build',{seed:21,title:'ورشة البناء',desc:'اصنع الأثاث بالترتيب الصح. كل مستوى أسرع',intro:'طلبات جديدة! اتبع خطوات الصنع قبل الوقت',amb:'town',sky:'day',floor:'dirt',pal:['بيج','أصفر','أزرق'],trees:.35,fill:12,
 how:['الطلب بيظهر فوق الشاشة.','اتبع خطوات الصنع بالترتيب.','كل ٣ طلبات المستوى بيزيد.'],
 items:[{k:'slab',x:0,z:-3,w:22,d:20,h:.3,c:'بيج'},{k:'box',x:0,z:-14,w:20,d:.7,h:3.4,c:'بني'},{k:'box',x:-10,z:-9,w:.7,d:10,h:3.4,c:'بني'},{k:'box',x:10,z:-9,w:.7,d:10,h:3.4,c:'بني'},{k:'road',x:0,z:6,x2:0,z2:19,w:3,h:.15,c:'رمادي'}],
 st:[{n:'Wood',lbl:'الخشب',c:C.brown,x:-8,z:7,t:'خد خشب',ok:'خدت خشب',p:[P('box',0,0,0,1.8,.35,.6,C.brown),P('box',0,.35,0,1.8,.35,.6,C.beige),P('box',0,.7,0,1.8,.35,.6,C.brown)]},
     {n:'Saw',lbl:'المنشار',c:C.grey,x:-8,z:-6,t:'قصّ الخشب',ok:'اتقطع',p:[P('box',0,0,0,1.6,.9,1,C.brown),P('box',0,.9,0,1.3,.1,.6,C.grey),P('cyl',.3,1.0,0,.9,.1,.9,C.grey)]},
     {n:'Nails',lbl:'المسامير',c:C.black,x:8,z:7,t:'سمّر',ok:'اتسمّر',p:[P('box',0,0,0,1.2,.6,1,C.dred),P('cyl',-.3,.6,0,.1,.5,.1,C.grey),P('cyl',.2,.6,.2,.1,.5,.1,C.grey),P('box',.6,.2,-.5,.7,.15,.15,C.brown)]},
     {n:'Paint',lbl:'الدهان',c:C.red,x:8,z:-6,t:'ادهن',ok:'اتدهن',p:[P('cyl',0,0,0,.9,.8,.9,C.red),P('cyl',.9,0,.2,.9,.8,.9,C.blue),P('cyl',-.9,0,.2,.9,.8,.9,C.yellow)]},
     {n:'Shop',lbl:'المعرض',c:C.gold,x:0,z:-11,t:'سلّم الطلب',ok:'الطلب اتسلم',p:[P('box',0,0,0,3,1,1,C.beige),P('box',0,1,0,3.3,.25,1.3,C.red),P('ball',0,1.45,0,.5,.5,.5,C.gold)]}],
 jobs:[{txt:'ترابيزة: خشب ← منشار ← دهان ← معرض',seq:[0,1,3,4]},{txt:'كرسي: خشب ← مسامير ← دهان ← معرض',seq:[0,2,3,4]},{txt:'رف: خشب ← منشار ← مسامير ← دهان ← معرض',seq:[0,1,2,3,4]},{txt:'لوح: خشب ← منشار ← معرض',seq:[0,1,4]}],
 decor:[lamp(1,-4,3),lamp(2,4,3),dec('Crates',13,2,[P('box',0,0,0,1.2,1.2,1.2,C.brown),P('box',1.3,0,0,1.2,1.2,1.2,C.beige),P('box',.6,1.2,0,1.2,1.2,1.2,C.brown)])]});

const mk=(n,lbl,c,x,z,t,ok,p)=>({n,lbl,c,x,z,t,ok,p});
const tree=(i,x,z)=>dec('Tree'+i,x,z,[P('cyl',0,0,0,.4,1.6,.4,C.brown),P('cone',0,1.2,0,2.2,1.8,2.2,C.green),P('cone',0,2.3,0,1.6,1.4,1.6,'#2f7d3a')]);
jobs('farm',{seed:31,title:'مزرعة السعادة',desc:'ازرع واحصد واحلب وبيع في السوق. كل مستوى أسرع',intro:'يوم جديد في المزرعة! اتبع الترتيب قبل الوقت',amb:'town',sky:'day',floor:'grass',pal:['أحمر','بيج','بني'],trees:.7,fill:9,
 how:['الطلب بيظهر فوق.','اتبع الترتيب: بذور، بير، حقل، سوق.','كل ٣ طلبات المستوى بيزيد.'],
 items:[{k:'slab',x:-9,z:-9,w:10,d:8,h:.3,c:'بني'},{k:'box',x:-14,z:-9,w:.3,d:8,h:.8,c:'بيج'},{k:'box',x:-4,z:-9,w:.3,d:8,h:.8,c:'بيج'},{k:'box',x:-9,z:-13,w:10,d:.3,h:.8,c:'بيج'},{k:'box',x:12,z:-10,w:6,d:5,h:3.4,c:'أحمر'},{k:'box',x:12,z:-10,w:2.4,d:2.4,h:4.6,c:'بيج'},{k:'lake',x:13,z:6,w:6,d:5},{k:'road',x:0,z:-2,x2:0,z2:19,w:3,h:.15,c:'بني'},{k:'ring',x:-9,z:-9,r:3,n:8,y:.8}],
 st:[mk('Seeds','البذور',C.beige,-8,6,'خد بذور','خدت بذور',[P('box',0,0,0,1.6,.8,.9,C.brown),P('ball',-.4,.8,0,.5,.35,.5,C.green),P('ball',.4,.8,0,.5,.35,.5,C.yellow)]),
     mk('Well','البير',C.blue,0,-3,'اسحب ميّة','الميّة جاهزة',[P('cyl',0,0,0,1.6,.9,1.6,C.grey),P('cyl',0,.9,0,1.1,.1,1.1,C.blue),P('box',-.7,.9,0,.12,1.5,.12,C.brown),P('box',.7,.9,0,.12,1.5,.12,C.brown),P('box',0,2.3,0,1.6,.12,.5,C.dred)]),
     mk('Field','الحقل',C.green,-9,-8.5,'ازرع واحصد','الحقل تمام',[P('box',0,0,0,2.2,.25,1.4,C.brown),P('cone',-.7,.25,0,.5,.8,.5,C.green),P('cone',0,.25,0,.5,.9,.5,C.green),P('cone',.7,.25,0,.5,.8,.5,C.yellow)]),
     mk('Cow','البقرة',C.white,8,2,'احلب البقرة','حلبت اللبن',[P('box',0,.5,0,1.5,.9,.8,C.white),P('box',.9,.9,0,.6,.6,.6,C.white),P('box',-.3,.8,.41,.5,.4,.02,C.black),P('box',-.5,0,-.25,.2,.5,.2,C.white),P('box',.5,0,-.25,.2,.5,.2,C.white),P('box',-.5,0,.25,.2,.5,.2,C.white),P('box',.5,0,.25,.2,.5,.2,C.white)]),
     mk('Barn','الحظيرة',C.red,12,-5.5,'ادخل الحظيرة','اتخزن',[P('box',0,0,0,2.4,1.1,.5,C.dred),P('box',0,1.1,0,2.6,.2,.6,C.brown)]),
     mk('Market','السوق',C.gold,5,12,'بيع في السوق','بعت',[P('box',0,0,0,2.6,1,1,C.beige),P('box',0,1,0,3,.25,1.4,C.red),P('ball',0,1.4,0,.5,.5,.5,C.gold)])],
 jobs:[{txt:'زرع: بذور ← بير ← حقل ← سوق',seq:[0,1,2,5]},{txt:'لبن: بقرة ← حظيرة ← سوق',seq:[3,4,5]},{txt:'حصاد: حقل ← حظيرة ← سوق',seq:[2,4,5]},{txt:'علف: بذور ← بقرة',seq:[0,3]}],
 decor:[tree(1,-16,6),tree(2,16,-2),lamp(1,-4,8),bench(1,4,6)]});
jobs('bakery',{seed:33,title:'المخبز',desc:'اعمل عيش وكيك وبسكوت للزباين بالترتيب الصح',intro:'زباين جداد! اتبع الوصفة قبل الوقت',amb:'town',sky:'day',floor:'grass',pal:['وردي','بيج','أصفر'],trees:.3,fill:10,
 how:['الطلب بيظهر فوق.','اتبع الوصفة بالترتيب.','كل ٣ طلبات المستوى بيزيد.'],
 items:[{k:'slab',x:0,z:-8,w:24,d:14,h:.3,c:'بيج'},{k:'box',x:0,z:-15,w:24,d:.7,h:3.6,c:'وردي'},{k:'box',x:-12,z:-8,w:.7,d:14,h:3.6,c:'وردي'},{k:'box',x:12,z:-8,w:.7,d:14,h:3.6,c:'وردي'},{k:'box',x:-7,z:-1,w:10,d:.7,h:3.6,c:'وردي'},{k:'box',x:7,z:-1,w:10,d:.7,h:3.6,c:'وردي'},{k:'road',x:0,z:0,x2:0,z2:19,w:3.2,h:.15,c:'رمادي'},{k:'road',x:-19,z:10,x2:19,z2:10,w:3,h:.15,c:'رمادي'}],
 st:[mk('Flour','الدقيق',C.white,-8,-12,'اعجن','العجينة جاهزة',[P('box',0,0,0,1.2,1,.8,C.white),P('box',.3,1,0,.6,.3,.5,C.beige)]),
     mk('Oven','الفرن',C.dred,0,-13,'اخبز','اتخبز',[P('box',0,0,0,2.2,1.5,1.1,C.dred),P('box',0,.4,.56,1.2,.7,.05,C.black),P('ball',0,1.5,0,.6,.35,.6,C.orange)]),
     mk('Fridge','التلاجة',C.lblue,8,-12,'خد لبن وبيض','خدت اللبن',[P('box',0,0,0,1.1,2,.9,C.lblue),P('box',.2,1.2,.46,.1,.5,.04,C.grey)]),
     mk('Decor','التزيين',C.red,-8,-5,'زيّن','اتزين',[P('box',0,0,0,1.4,.8,1.4,C.beige),P('cyl',0,.8,0,1.1,.4,1.1,'#f08ab8'),P('ball',0,1.2,0,.3,.3,.3,C.red)]),
     mk('Counter','الكاشير',C.gold,6,-5,'سلّم للزبون','الزبون مبسوط',[P('box',0,0,0,2.8,1,.9,C.brown),P('box',0,1,0,.7,.4,.5,C.gold)])],
 jobs:[{txt:'عيش: دقيق ← فرن ← كاشير',seq:[0,1,4]},{txt:'كيك: دقيق ← تلاجة ← فرن ← تزيين ← كاشير',seq:[0,2,1,3,4]},{txt:'بسكوت: دقيق ← فرن ← تزيين',seq:[0,1,3]},{txt:'عصير: تلاجة ← كاشير',seq:[2,4]}],
 decor:[lamp(1,-5,4),lamp(2,5,4),bench(1,-6,13),tree(1,-16,12),tree(2,16,13)]});
jobs('mail',{seed:35,title:'ساعي البريد',desc:'وصّل الجوابات والطرود لبيوت الحي بالترتيب',intro:'بريد جديد! اتبع الطريق قبل الوقت',amb:'town',sky:'day',floor:'grass',pal:['أزرق','بيج','أحمر'],trees:.5,fill:8,
 how:['الطلب بيظهر فوق.','اتبع المسار بالترتيب.','كل ٣ طلبات المستوى بيزيد.'],
 items:[{k:'road',x:-19,z:0,x2:19,z2:0,w:3.4,h:.15,c:'رمادي'},{k:'road',x:0,z:-19,x2:0,z2:19,w:3.4,h:.15,c:'رمادي'},{k:'box',x:0,z:-12,w:8,d:5,h:3.6,c:'أزرق'},{k:'box',x:-13,z:8,w:5,d:5,h:3.2,c:'أحمر'},{k:'box',x:13,z:9,w:5,d:5,h:3.4,c:'أصفر'},{k:'box',x:-13,z:-9,w:4,d:4,h:3,c:'بيج'},{k:'box',x:13,z:-9,w:4,d:4,h:3.6,c:'أبيض'}],
 st:[mk('PostOffice','مكتب البريد',C.blue,0,-8,'خد البريد','خدت البريد',[P('box',0,0,0,2,1,1,C.blue),P('box',0,1,0,2.3,.2,1.3,C.white),P('ball',0,1.4,0,.4,.4,.4,C.red)]),
     mk('Van','العربية',C.yellow,-4,4,'حمّل العربية','حمّلت',[P('box',0,.35,0,2.6,1.3,1.4,C.yellow),P('box',1,1,0,.7,.6,1.3,C.lblue),P('wheel',-.8,0,.7,.7,.7,.3,C.black),P('wheel',.8,0,.7,.7,.7,.3,C.black),P('wheel',-.8,0,-.7,.7,.7,.3,C.black),P('wheel',.8,0,-.7,.7,.7,.3,C.black)]),
     mk('HouseA','بيت أحمر',C.red,-10,5,'سلّم البيت الأحمر','اتسلم',[P('box',0,0,0,1.2,.9,.8,C.red),P('box',0,.9,0,1.4,.12,.9,C.black),P('box',0,1.05,0,.1,.6,.1,C.grey)]),
     mk('HouseB','بيت أصفر',C.yellow,10,6,'سلّم البيت الأصفر','اتسلم',[P('box',0,0,0,1.2,.9,.8,C.yellow),P('box',0,.9,0,1.4,.12,.9,C.black),P('box',0,1.05,0,.1,.6,.1,C.grey)]),
     mk('Box','صندوق البريد',C.blue,8,-5,'حط في الصندوق','اتحط',[P('cyl',0,0,0,.18,1.1,.18,C.grey),P('box',0,1.1,0,.9,.6,.6,C.blue),P('box',.5,1.35,0,.3,.1,.1,C.red)])],
 jobs:[{txt:'جواب: مكتب ← بيت أحمر',seq:[0,2]},{txt:'طرد: مكتب ← عربية ← بيت أصفر',seq:[0,1,3]},{txt:'مستعجل: مكتب ← عربية ← بيت أحمر ← بيت أصفر',seq:[0,1,2,3]},{txt:'جمع: صندوق ← مكتب',seq:[4,0]}],
 decor:[lamp(1,-5,-3),lamp(2,5,-3),tree(1,-16,-14),tree(2,16,15)]});
jobs('mine',{seed:37,title:'منجم الذهب',desc:'اكسر الصخر وسبّك الذهب وبيعه. الخفافيش بتهاجم من المستوى ٢',intro:'نزلت المنجم! اتبع الترتيب قبل الوقت',amb:'cave',sky:'dusk',floor:'dirt',light:'dim',pal:['رمادي','بني','أسود'],trees:0,fill:12,
 how:['الطلب بيظهر فوق.','الخفافيش بتهاجم من المستوى ٢.','سبّك الذهب وبيعه في الدكان.'],
 bots:[{n:'Bat1',x:-13,z:8,c:'أسود'},{n:'Bat2',x:13,z:8,c:'بنفسجي'}],
 items:[{k:'hill',x:-14,z:-12,r:4.5,h:5,c:'رمادي'},{k:'hill',x:14,z:-13,r:4,h:4,c:'رمادي'},{k:'hill',x:0,z:-18,r:4.5,h:6,c:'بني'},{k:'road',x:-12,z:6,x2:12,z2:6,w:2,h:.15,c:'بني'},{k:'road',x:0,z:6,x2:0,z2:-12,w:2,h:.15,c:'بني'},{k:'line',x:-3,z:6,x2:3,z2:6,n:4,y:1}],
 st:[mk('Pick','المعول',C.grey,-8,8,'خد المعول','خدت المعول',[P('cyl',0,0,0,.14,1.3,.14,C.brown),P('box',0,1.25,0,1.1,.16,.16,C.grey)]),
     mk('Rock','الصخر',C.grey,-9,-6,'اكسر الصخر','طلع ذهب',[P('ball',0,0,0,2,1.4,1.7,C.grey),P('ball',.5,.8,.4,.5,.5,.5,C.gold),P('ball',-.4,.9,.3,.4,.4,.4,C.gold)]),
     mk('Cart','العربة',C.brown,0,-3,'حمّل العربة','حمّلت',[P('box',0,.35,0,1.8,.8,1.1,C.brown),P('wheel',-.6,0,.6,.6,.6,.2,C.black),P('wheel',.6,0,.6,.6,.6,.2,C.black),P('ball',0,1.1,0,.9,.5,.7,C.gold)]),
     mk('Furnace','الفرن',C.orange,9,-6,'سبّك الذهب','اتسبك',[P('box',0,0,0,1.8,1.4,1.4,C.dred),P('box',0,.3,.72,.8,.6,.05,C.orange),P('cyl',.5,1.4,0,.5,1,.5,C.black)]),
     mk('GoldShop','الدكان',C.gold,9,8,'بيع الذهب','بعت الذهب',[P('box',0,0,0,2.6,1,1,C.beige),P('box',0,1,0,3,.25,1.4,C.red),P('ball',0,1.4,0,.5,.5,.5,C.gold)])],
 jobs:[{txt:'ذهب: معول ← صخر ← فرن ← دكان',seq:[0,1,3,4]},{txt:'تحميل: صخر ← عربة ← دكان',seq:[1,2,4]},{txt:'شحنة: معول ← صخر ← عربة ← فرن ← دكان',seq:[0,1,2,3,4]},{txt:'سبك: عربة ← فرن',seq:[2,3]}],
 decor:[lamp(1,-5,2),lamp(2,5,2),dec('Crystal1',-17,2,[P('cone',0,0,0,.8,2,.8,'#6ad8ff'),P('cone',.5,0,.2,.5,1.3,.5,'#9aff8a')]),dec('Crystal2',17,-3,[P('cone',0,0,0,.8,2,.8,'#ff8ae6'),P('cone',-.5,0,.2,.5,1.3,.5,'#6ad8ff')])]});
jobs('gym',{seed:41,title:'الجيم',desc:'اتمرن في الأجهزة بالترتيب وخد جايزة. كل مستوى أسرع',intro:'وقت التمرين! اتبع الجدول قبل الوقت',amb:'city',sky:'day',floor:'stone',pal:['رمادي','أزرق','أبيض'],trees:.1,fill:8,
 how:['الجدول بيظهر فوق.','اتبع الأجهزة بالترتيب.','كل ٣ تمارين المستوى بيزيد.'],
 items:[{k:'slab',x:0,z:-8,w:26,d:14,h:.3,c:'أبيض'},{k:'box',x:0,z:-15,w:26,d:.7,h:4,c:'أزرق'},{k:'box',x:-13,z:-8,w:.7,d:14,h:4,c:'أزرق'},{k:'box',x:13,z:-8,w:.7,d:14,h:4,c:'أزرق'},{k:'box',x:-8,z:-1,w:10,d:.7,h:4,c:'أزرق'},{k:'box',x:8,z:-1,w:10,d:.7,h:4,c:'أزرق'},{k:'road',x:0,z:0,x2:0,z2:19,w:3.2,h:.15,c:'رمادي'}],
 st:[mk('Treadmill','الجري',C.black,-9,-12,'اجري','جريت',[P('box',0,0,0,1,.45,2,C.black),P('box',0,.45,-.9,.9,1,.12,C.grey),P('box',0,1,-.9,.8,.3,.2,C.blue)]),
     mk('Weights','الأثقال',C.red,0,-12.5,'ارفع الأثقال','رفعت',[P('box',0,.5,0,.1,.1,2,C.grey),P('cyl',0,.1,-.9,.8,.1,.8,C.black),P('cyl',0,.1,.9,.8,.1,.8,C.black),P('box',-.8,0,0,.1,.5,.1,C.grey),P('box',.8,0,0,.1,.5,.1,C.grey)]),
     mk('Bike','العجلة',C.blue,9,-12,'اركب العجلة','ركبت',[P('wheel',0,0,-.6,.9,.9,.12,C.black),P('wheel',0,0,.6,.9,.9,.12,C.black),P('box',0,.5,0,.1,.1,1.4,C.blue),P('box',0,.9,-.4,.1,.5,.1,C.grey)]),
     mk('Juice','العصير',C.orange,-8,-5,'اشرب عصير','شربت',[P('box',0,0,0,2,1,.9,C.beige),P('cyl',-.4,1,0,.4,.5,.4,C.orange),P('cyl',.4,1,0,.4,.5,.4,C.green)]),
     mk('Coach','المدرب',C.gold,8,-5,'خد النتيجة','النتيجة تمام',[P('box',0,.5,0,.7,.9,.4,C.blue),P('ball',0,1.45,0,.55,.55,.55,C.beige),P('box',.5,1.3,0,.1,.5,.1,C.gold)])],
 jobs:[{txt:'كارديو: جري ← عجلة ← عصير',seq:[0,2,3]},{txt:'قوة: أثقال ← عصير ← مدرب',seq:[1,3,4]},{txt:'جدول كامل: جري ← أثقال ← عجلة ← مدرب',seq:[0,1,2,4]},{txt:'سريع: أثقال ← مدرب',seq:[1,4]}],
 decor:[lamp(1,-5,4),lamp(2,5,4),bench(1,-6,12),tree(1,-16,12),tree(2,16,13)]});
jobs('zoo',{seed:43,title:'حديقة الحيوان',desc:'اهتم بالحيوانات: أكل وميّة وعلاج بالترتيب',intro:'الحيوانات جعانة! اتبع الترتيب قبل الوقت',amb:'forest',sky:'day',floor:'grass',pal:['أخضر','بيج','بني'],trees:.8,fill:12,
 how:['المهمة بتظهر فوق.','اتبع الترتيب: أكل، ميّة، حيوان.','كل ٣ مهام المستوى بيزيد.'],
 items:[{k:'road',x:0,z:-3,x2:0,z2:19,w:3,h:.15,c:'بيج'},{k:'road',x:-14,z:-6,x2:14,z2:-6,w:3,h:.15,c:'بيج'},{k:'box',x:-12,z:-12,w:6,d:5,h:1,c:'بني'},{k:'box',x:12,z:-12,w:6,d:5,h:1,c:'رمادي'},{k:'box',x:0,z:-17,w:6,d:3,h:3,c:'بيج'},{k:'lake',x:13,z:8,w:6,d:5}],
 st:[mk('Food','الأكل',C.orange,-8,8,'خد الأكل','خدت الأكل',[P('box',0,0,0,1.6,.9,1,C.brown),P('ball',-.4,.9,0,.5,.4,.5,C.red),P('ball',.4,.9,0,.5,.4,.5,C.orange)]),
     mk('Water','الميّة',C.blue,8,8,'املا الميّة','الميّة جاهزة',[P('cyl',0,0,0,1.4,.8,1.4,C.grey),P('cyl',0,.8,0,1,.1,1,C.blue)]),
     mk('Lion','الأسد',C.gold,-12,-9,'اطعم الأسد','الأسد شبع',[P('box',0,.5,0,1.5,.9,.8,C.gold),P('ball',.95,.95,0,.8,.8,.8,C.orange),P('box',-.5,0,.25,.2,.5,.2,C.gold),P('box',.5,0,.25,.2,.5,.2,C.gold)]),
     mk('Monkey','القرد',C.brown,12,-9,'العب مع القرد','القرد مبسوط',[P('box',0,.5,0,.7,.8,.5,C.brown),P('ball',0,1.35,0,.55,.55,.55,C.brown),P('box',.5,.4,0,.5,.1,.1,C.brown)]),
     mk('Clinic','العيادة',C.red,0,-13.6,'عالج الحيوان','اتعالج',[P('box',0,0,0,2.2,1,1,C.white),P('box',0,.5,.52,.3,.7,.05,C.red),P('box',0,.5,.52,.7,.3,.05,C.red)])],
 jobs:[{txt:'غدا الأسد: أكل ← ميّة ← أسد',seq:[0,1,2]},{txt:'لعب القرد: أكل ← قرد',seq:[0,3]},{txt:'علاج: أسد ← عيادة ← ميّة',seq:[2,4,1]},{txt:'جولة: أكل ← أسد ← قرد ← عيادة',seq:[0,2,3,4]}],
 decor:[tree(1,-16,6),tree(2,16,3),lamp(1,-4,6),bench(1,4,6)]});
jobs('tycoon',{seed:45,title:'تايكون الفلوس',desc:'شغّل المصنع وشحن وبيع واكسب. كل مستوى أسرع',intro:'المصنع شغال! اتبع خط الإنتاج قبل الوقت',amb:'town',sky:'day',floor:'grass',pal:['رمادي','أزرق','أصفر'],trees:.3,fill:10,
 how:['الطلب بيظهر فوق.','اتبع خط الإنتاج بالترتيب.','كل ٣ طلبات المستوى بيزيد.'],
 items:[{k:'box',x:-10,z:-11,w:8,d:6,h:4.2,c:'رمادي'},{k:'box',x:-12,z:-11,w:1.4,d:1.4,h:7,c:'أسود'},{k:'box',x:10,z:-11,w:6,d:5,h:3.2,c:'أزرق'},{k:'road',x:-19,z:3,x2:19,z2:3,w:3.4,h:.15,c:'رمادي'},{k:'road',x:0,z:3,x2:0,z2:-14,w:3.4,h:.15,c:'رمادي'}],
 st:[mk('Raw','المواد',C.brown,-9,-6,'خد المواد','خدت المواد',[P('box',0,0,0,1.8,.8,1,C.brown),P('box',.3,.8,0,1,.6,.8,C.beige)]),
     mk('Machine','الماكينة',C.grey,-4,-9,'شغّل الماكينة','الماكينة شغالة',[P('box',0,0,0,2,1.4,1.2,C.grey),P('box',0,1.4,0,.6,.5,.6,C.red),P('cyl',.7,1.4,.3,.3,.9,.3,C.black)]),
     mk('Pack','التغليف',C.beige,4,-9,'غلّف','اتغلف',[P('box',0,0,0,1.8,.7,1.2,C.beige),P('box',0,.7,0,1,.6,.8,C.brown)]),
     mk('Truck','الشاحنة',C.blue,10,0,'حمّل الشاحنة','اتحمّل',[P('box',0,.35,0,3,1.5,1.5,C.blue),P('box',1.6,.9,0,1,.8,1.4,C.lblue),P('wheel',-.9,0,.8,.8,.8,.3,C.black),P('wheel',.9,0,.8,.8,.8,.3,C.black)]),
     mk('Store','المحل',C.gold,-9,8,'بيع في المحل','بعت',[P('box',0,0,0,2.6,1,1,C.beige),P('box',0,1,0,3,.25,1.4,C.blue),P('ball',0,1.4,0,.5,.5,.5,C.gold)])],
 jobs:[{txt:'طلب عادي: مواد ← ماكينة ← تغليف ← محل',seq:[0,1,2,4]},{txt:'شحن: مواد ← ماكينة ← تغليف ← شاحنة',seq:[0,1,2,3]},{txt:'سريع: ماكينة ← تغليف ← محل',seq:[1,2,4]},{txt:'توريد: مواد ← شاحنة ← محل',seq:[0,3,4]}],
 decor:[lamp(1,-6,0),lamp(2,6,0),tree(1,-16,10),tree(2,16,10)]});
jobs('space',{seed:47,title:'محطة الفضاء',desc:'صلّح المحطة وفعّل الأنظمة. الأليينز بيهاجموا من المستوى ٢',intro:'عطل في المحطة! اتبع الإصلاح قبل الوقت',amb:'cave',sky:'night',floor:'stone',light:'dim',pal:['رمادي','أزرق','أبيض'],trees:0,fill:8,
 how:['العطل بيظهر فوق.','الأليينز بيهاجموا من المستوى ٢.','اتبع الترتيب لتصليح المحطة.'],
 bots:[{n:'Alien1',x:-13,z:9,c:'أخضر'},{n:'Alien2',x:13,z:9,c:'بنفسجي'}],
 items:[{k:'slab',x:0,z:-6,w:26,d:20,h:.3,c:'رمادي'},{k:'box',x:0,z:-16,w:26,d:.8,h:4,c:'أزرق'},{k:'box',x:-13,z:-6,w:.8,d:20,h:4,c:'أزرق'},{k:'box',x:13,z:-6,w:.8,d:20,h:4,c:'أزرق'},{k:'box',x:-8,z:4,w:10,d:.8,h:4,c:'أزرق'},{k:'box',x:8,z:4,w:10,d:.8,h:4,c:'أزرق'}],
 st:[mk('Fuel','الوقود',C.orange,-9,-12,'عبّي الوقود','عبّيت',[P('cyl',0,0,0,1,1.8,1,C.orange),P('box',.7,.5,0,.3,.3,.3,C.grey)]),
     mk('Repair','الورشة',C.grey,0,-12.6,'صلّح','اتصلح',[P('box',0,0,0,2.2,1,1,C.grey),P('box',.6,1,0,.5,.5,.5,C.yellow),P('cyl',-.6,1,0,.2,.8,.2,C.red)]),
     mk('Antenna','الهوائي',C.blue,9,-12,'وجّه الهوائي','اتوجه',[P('cyl',0,0,0,.2,2,.2,C.grey),P('cone',0,2,0,1.8,.5,1.8,C.white),P('ball',0,2.5,0,.3,.3,.3,C.red)]),
     mk('Reactor','المفاعل',C.green,-9,-5,'فعّل المفاعل','اشتغل',[P('cyl',0,0,0,1.6,1.4,1.6,C.grey),P('ball',0,1.4,0,1,1,1,'#6aff8a')]),
     mk('Airlock','البوابة',C.white,9,-5,'افتح البوابة','اتفتحت',[P('box',0,0,0,2,2.4,.4,C.white),P('box',0,.4,.22,1.2,1.6,.05,C.blue)])],
 jobs:[{txt:'عطل ١: وقود ← ورشة ← مفاعل',seq:[0,1,3]},{txt:'اتصال: هوائي ← ورشة ← بوابة',seq:[2,1,4]},{txt:'طوارئ: وقود ← مفاعل ← هوائي ← بوابة',seq:[0,3,2,4]},{txt:'فحص: ورشة ← مفاعل',seq:[1,3]}],
 decor:[lamp(1,-5,0),lamp(2,5,0),dec('Planet',-18,12,[P('ball',0,0,0,3,3,3,'#e0803a')])]});
jobs('pizza',{seed:51,title:'البيتزا',desc:'اعمل بيتزا وسلّمها للزباين بالترتيب الصح',intro:'طلبات بيتزا! اتبع الوصفة قبل الوقت',amb:'town',sky:'sunset',floor:'stone',pal:['أحمر','بيج','أصفر'],trees:.2,fill:9,
 how:['الطلب بيظهر فوق.','اتبع الوصفة بالترتيب.','كل ٣ طلبات المستوى بيزيد.'],
 items:[{k:'slab',x:0,z:-8,w:26,d:14,h:.3,c:'بيج'},{k:'box',x:0,z:-15,w:26,d:.7,h:3.6,c:'أحمر'},{k:'box',x:-13,z:-8,w:.7,d:14,h:3.6,c:'أحمر'},{k:'box',x:13,z:-8,w:.7,d:14,h:3.6,c:'أحمر'},{k:'road',x:0,z:0,x2:0,z2:19,w:3.2,h:.15,c:'رمادي'},{k:'road',x:-19,z:10,x2:19,z2:10,w:3,h:.15,c:'رمادي'}],
 st:[mk('Dough','العجينة',C.white,-9,-12,'افرد العجينة','العجينة جاهزة',[P('box',0,0,0,1.6,.9,1,C.beige),P('cyl',0,.9,0,1.2,.2,1.2,C.white)]),
     mk('Sauce','الصلصة',C.red,-3,-12,'حط الصلصة','الصلصة تمام',[P('cyl',0,0,0,1,1,1,C.red),P('cyl',0,1,0,1.1,.15,1.1,C.dred)]),
     mk('Oven','الفرن',C.dred,4,-13,'ادخل الفرن','اتخبزت',[P('box',0,0,0,2.4,1.6,1.1,C.dred),P('box',0,.4,.56,1.4,.8,.05,C.black),P('ball',0,1.6,0,.6,.35,.6,C.orange)]),
     mk('Box','العلبة',C.beige,-6,-5,'حطها في علبة','اتقفلت',[P('box',0,0,0,1.5,.3,1.5,C.beige),P('box',0,.3,0,1.5,.1,1.5,C.brown)]),
     mk('Bike','الدليفري',C.gold,8,-5,'وصّل للزبون','اتسلمت',[P('box',0,.2,0,1.8,.4,.6,C.gold),P('ball',-.7,0,0,.6,.6,.6,C.black),P('ball',.7,0,0,.6,.6,.6,C.black)])],
 jobs:[{txt:'مارجريتا: عجينة ← صلصة ← فرن ← علبة',seq:[0,1,2,3]},{txt:'دليفري: عجينة ← فرن ← علبة ← دليفري',seq:[0,2,3,4]},{txt:'سريعة: صلصة ← فرن ← دليفري',seq:[1,2,4]},{txt:'تحضير: عجينة ← صلصة',seq:[0,1]}],
 decor:[lamp(1,-5,4),lamp(2,5,4),bench(1,-6,13),tree(1,-16,12)]});
jobs('icecream',{seed:53,title:'محل الأيس كريم',desc:'اعمل أيس كريم وعصاير بالترتيب الصح للزباين',intro:'الزباين وصلوا! اتبع الوصفة قبل ما الأيس كريم يدوب',amb:'fun',sky:'pink',floor:'sand',pal:['وردي','أصفر','أبيض'],trees:.2,fill:9,
 how:['الطلب بيظهر فوق.','اتبع الوصفة بالترتيب.','كل ٣ طلبات المستوى بيزيد.'],
 items:[{k:'slab',x:0,z:-8,w:24,d:14,h:.3,c:'أبيض'},{k:'box',x:0,z:-15,w:24,d:.7,h:3.6,c:'وردي'},{k:'box',x:-12,z:-8,w:.7,d:14,h:3.6,c:'وردي'},{k:'box',x:12,z:-8,w:.7,d:14,h:3.6,c:'وردي'},{k:'road',x:0,z:0,x2:0,z2:19,w:3.2,h:.15,c:'رمادي'}],
 st:[mk('Cones','الكونز',C.beige,-8,-12,'خد كون','خدت الكون',[P('cone',0,0,0,.9,1.6,.9,C.beige),P('cone',1,0,0,.9,1.6,.9,C.beige)]),
     mk('Freezer','الفريزر',C.lblue,0,-13,'اغرف أيس كريم','غرفت',[P('box',0,0,0,2.4,1.2,1.2,C.lblue),P('ball',-.6,1.2,0,.6,.5,.6,'#f08ab8'),P('ball',.6,1.2,0,.6,.5,.6,C.yellow)]),
     mk('Top','الإضافات',C.red,8,-12,'زوّد إضافات','اتزين',[P('box',0,0,0,1.8,.9,.9,C.brown),P('ball',-.5,.9,0,.3,.3,.3,C.red),P('ball',0,.9,0,.3,.3,.3,C.gold),P('ball',.5,.9,0,.3,.3,.3,C.green)]),
     mk('Blend','الخلاط',C.green,-6,-5,'اعمل عصير','العصير جاهز',[P('cyl',0,0,0,.9,1.8,.9,C.grey),P('cyl',0,.3,0,.75,1.2,.75,C.green)]),
     mk('Window','الشباك',C.gold,6,-5,'سلّم للزبون','الزبون مبسوط',[P('box',0,0,0,2.8,1,.9,C.brown),P('box',0,1,0,3.2,.25,1.2,C.red)])],
 jobs:[{txt:'كون: كونز ← فريزر ← شباك',seq:[0,1,4]},{txt:'سوبر: كونز ← فريزر ← إضافات ← شباك',seq:[0,1,2,4]},{txt:'عصير: خلاط ← شباك',seq:[3,4]},{txt:'ميلك شيك: فريزر ← خلاط ← إضافات ← شباك',seq:[1,3,2,4]}],
 decor:[lamp(1,-5,4),lamp(2,5,4),bench(1,-6,13),tree(1,-16,12),tree(2,16,13)]});
jobs('fish',{seed:55,title:'مصيدة السمك',desc:'اصطاد وجهّز السمك وبيعه. الأسماك الغريبة بتطاردك من المستوى ٢',intro:'يوم صيد! اتبع الترتيب قبل الوقت',amb:'island',sky:'day',floor:'sand',pal:['بيج','أزرق','بني'],trees:.5,fill:8,
 how:['الطلب بيظهر فوق.','اتبع الترتيب: سنارة، رصيف، تنظيف، سوق.','من المستوى ٢ الكابوريا بتهاجم.'],
 bots:[{n:'Crab1',x:-13,z:8,c:'أحمر'},{n:'Crab2',x:13,z:8,c:'برتقالي'}],
 items:[{k:'lake',x:0,z:-12,w:18,d:8},{k:'road',x:0,z:0,x2:0,z2:19,w:3.2,h:.15,c:'بني'},{k:'road',x:-19,z:10,x2:19,z2:10,w:3,h:.15,c:'بني'}],
 st:[mk('Rod','السنارة',C.brown,-8,-2,'خد السنارة','خدت السنارة',[P('box',0,0,0,.2,2.2,.2,C.brown),P('box',.5,2,0,1,.1,.1,C.brown),P('ball',1,1.4,0,.2,.2,.2,C.red)]),
     mk('Pier','الرصيف',C.beige,0,-6,'ارمي السنارة','صطادت سمكة',[P('box',0,0,0,3,.3,2,C.brown),P('box',-1.2,.3,0,.2,.8,.2,C.brown),P('box',1.2,.3,0,.2,.8,.2,C.brown)]),
     mk('Clean','التنظيف',C.lblue,8,-2,'نضّف السمكة','اتنضفت',[P('box',0,0,0,1.6,1,.9,C.grey),P('box',0,1,0,.9,.15,.4,C.lblue)]),
     mk('Ice','الثلج',C.white,-9,6,'حطها في تلج','اتثلجت',[P('box',0,0,0,1.8,1.1,1.2,C.lblue),P('box',0,1.1,0,1.9,.1,1.3,C.white)]),
     mk('Fmarket','السوق',C.gold,8,13,'بيع السمك','بعت السمك',[P('box',0,0,0,2.6,1,1,C.beige),P('box',0,1,0,3,.25,1.4,C.blue),P('ball',0,1.4,0,.5,.5,.5,C.gold)])],
 jobs:[{txt:'صيد: سنارة ← رصيف ← تنظيف ← سوق',seq:[0,1,2,4]},{txt:'تخزين: رصيف ← تنظيف ← ثلج',seq:[1,2,3]},{txt:'طلبية: رصيف ← ثلج ← سوق',seq:[1,3,4]},{txt:'سريع: رصيف ← سوق',seq:[1,4]}],
 decor:[tree(1,-16,6),tree(2,16,2),lamp(1,-4,8),bench(1,4,6)]});
jobs('camp',{seed:57,title:'المعسكر',desc:'جهّز المعسكر: حطب ونار وخيمة وأكل. الدببة بتهاجم من المستوى ٢',intro:'الليل قرب! جهّز المعسكر قبل الوقت',amb:'forest',sky:'sunset',floor:'grass',pal:['بني','أخضر','بيج'],trees:1,fill:14,
 how:['الطلب بيظهر فوق.','اتبع الترتيب: حطب، نار، خيمة، أكل.','من المستوى ٢ الدببة بتهاجم.'],
 bots:[{n:'Bear1',x:-14,z:9,c:'بني'},{n:'Bear2',x:14,z:9,c:'أسود'}],
 items:[{k:'road',x:0,z:0,x2:0,z2:19,w:3.2,h:.15,c:'بني'},{k:'road',x:-19,z:8,x2:19,z2:8,w:3,h:.15,c:'بني'},{k:'ring',x:0,z:-5,r:3,n:8,y:.8}],
 st:[mk('Wood','الحطب',C.brown,-9,-9,'اجمع حطب','جمعت حطب',[P('box',0,0,0,1.8,.5,.6,C.brown),P('box',0,.5,0,1.5,.4,.6,C.dred),P('box',0,.9,0,1.2,.4,.6,C.brown)]),
     mk('Fire','النار',C.orange,0,-5,'ولّع النار','النار شغالة',[P('cyl',0,0,0,1.6,.3,1.6,C.grey),P('cone',0,.3,0,1,1.4,1,C.orange),P('cone',0,.3,0,.6,1.8,.6,C.yellow)]),
     mk('Tent','الخيمة',C.green,9,-9,'انصب الخيمة','الخيمة اتنصبت',[P('cone',0,0,0,3,2.4,3,C.green),P('box',0,0,1.5,.8,1.2,.05,C.black)]),
     mk('Food','الأكل',C.red,-8,3,'حضّر الأكل','الأكل جاهز',[P('box',0,0,0,1.8,.9,1,C.beige),P('ball',-.4,.9,0,.4,.3,.4,C.red),P('ball',.4,.9,0,.4,.3,.4,C.yellow)]),
     mk('Bag','الشنطة',C.blue,8,3,'رتّب الشنطة','الشنطة جاهزة',[P('box',0,0,0,1.2,1.2,.8,C.blue),P('box',0,1.2,0,1.1,.2,.7,C.dred)])],
 jobs:[{txt:'نار: حطب ← نار',seq:[0,1]},{txt:'عشا: حطب ← نار ← أكل',seq:[0,1,3]},{txt:'مبيت: خيمة ← شنطة',seq:[2,4]},{txt:'معسكر كامل: حطب ← نار ← خيمة ← أكل ← شنطة',seq:[0,1,2,3,4]}],
 decor:[lamp(1,-5,0),tree(1,-16,6),tree(2,16,-2)]});

jobs('cafe',{seed:61,title:'الكافيه',desc:'اعمل قهوة وحلويات بالترتيب الصح للزباين',intro:'الزباين مستنيين! اتبع الطلب قبل الوقت',amb:'town',sky:'sunset',floor:'stone',pal:['بني','بيج','أبيض'],trees:.2,fill:9,
 how:['الطلب بيظهر فوق.','اتبع الوصفة بالترتيب.','كل ٣ طلبات المستوى بيزيد.'],
 items:[{k:'slab',x:0,z:-8,w:26,d:14,h:.3,c:'بيج'},{k:'box',x:0,z:-15,w:26,d:.7,h:3.6,c:'بني'},{k:'box',x:-13,z:-8,w:.7,d:14,h:3.6,c:'بني'},{k:'box',x:13,z:-8,w:.7,d:14,h:3.6,c:'بني'},{k:'road',x:0,z:0,x2:0,z2:19,w:3.2,h:.15,c:'رمادي'},{k:'road',x:-19,z:10,x2:19,z2:10,w:3,h:.15,c:'رمادي'}],
 st:[mk('Beans','البن',C.brown,-9,-12,'اطحن البن','البن اتطحن',[P('box',0,0,0,1.4,1.2,1,C.brown),P('cyl',0,1.2,0,.9,.5,.9,C.dred)]),
     mk('Machine','ماكينة القهوة',C.grey,-2,-13,'اعمل القهوة','القهوة جاهزة',[P('box',0,0,0,2,1.6,1,C.grey),P('box',0,.3,.52,.6,.6,.05,C.black),P('cyl',0,1.6,0,.5,.3,.5,C.red)]),
     mk('Milk','الحليب',C.white,5,-12,'سخّن الحليب','الحليب سخن',[P('cyl',0,0,0,.9,1.3,.9,C.white),P('cyl',0,1.3,0,.7,.2,.7,C.lblue)]),
     mk('Cake','التورتة',C.pink||C.red,10,-6,'قطّع تورتة','التورتة جاهزة',[P('cyl',0,0,0,1.6,.6,1.6,C.beige),P('cyl',0,.6,0,1.3,.5,1.3,C.brown),P('ball',0,1.1,0,.3,.3,.3,C.red)]),
     mk('Tray','الصينية',C.gold,-6,-4,'حط على الصينية','الصينية جاهزة',[P('box',0,0,0,1.8,.2,1,C.gold),P('cyl',-.4,.2,0,.4,.4,.4,C.white),P('cyl',.4,.2,0,.4,.4,.4,C.white)]),
     mk('Table','الطاولة',C.dred,6,-3,'قدّم للزبون','اتقدمت',[P('cyl',0,0,0,1.4,.9,1.4,C.dred),P('cyl',0,.9,0,1.8,.12,1.8,C.brown)])],
 jobs:[{txt:'قهوة: بن ← ماكينة ← صينية ← طاولة',seq:[0,1,4,5]},{txt:'لاتيه: بن ← ماكينة ← حليب ← طاولة',seq:[0,1,2,5]},{txt:'حلو: تورتة ← صينية ← طاولة',seq:[3,4,5]},{txt:'كابتشينو: ماكينة ← حليب ← صينية',seq:[1,2,4]}],
 decor:[lamp(1,-5,4),lamp(2,5,4),bench(1,-6,13),tree(1,-16,12)]});
jobs('vet',{seed:63,title:'عيادة الحيوانات',desc:'اعمل كشف وعلاج للحيوانات الأليفة بالترتيب الصح',intro:'مرضى جداد! اتبع خطوات العلاج قبل الوقت',amb:'fun',sky:'day',floor:'grass',pal:['أبيض','أخضر','أزرق'],trees:.3,fill:9,
 how:['الحالة بتظهر فوق.','اتبع العلاج بالترتيب.','كل ٣ حالات المستوى بيزيد.'],
 items:[{k:'slab',x:0,z:-8,w:26,d:14,h:.3,c:'أبيض'},{k:'box',x:0,z:-15,w:26,d:.7,h:3.6,c:'أخضر'},{k:'box',x:-13,z:-8,w:.7,d:14,h:3.6,c:'أخضر'},{k:'box',x:13,z:-8,w:.7,d:14,h:3.6,c:'أخضر'},{k:'road',x:0,z:0,x2:0,z2:19,w:3.2,h:.15,c:'رمادي'}],
 st:[mk('Desk','الاستقبال',C.blue,-9,-12,'سجّل الحيوان','اتسجل',[P('box',0,0,0,2.2,1,.9,C.blue),P('box',0,1,0,.7,.4,.5,C.white)]),
     mk('Scale','الميزان',C.grey,-3,-12,'زن الحيوان','اتوزن',[P('box',0,0,0,1.6,.3,1.2,C.grey),P('box',0,.3,0,.4,.8,.3,C.black)]),
     mk('Exam','الكشف',C.white,4,-13,'اكشف عليه','اتكشف',[P('box',0,0,0,2.2,.9,1.2,C.white),P('cyl',0,.9,0,.5,.2,.5,C.lblue)]),
     mk('Meds','الدوا',C.red,10,-8,'جهّز الدوا','الدوا جاهز',[P('box',0,0,0,1.4,1.4,.8,C.white),P('box',0,.6,.42,.8,.2,.05,C.red),P('box',0,.6,.42,.2,.8,.05,C.red)]),
     mk('Bath','الحمام',C.lblue,-7,-4,'استحمى','استحمى',[P('cyl',0,0,0,1.8,.8,1.8,C.lblue),P('ball',0,.8,0,1.2,.4,1.2,C.white)]),
     mk('Cage','القفص',C.gold,7,-3,'رجّعه لصاحبه','رجع لصاحبه',[P('box',0,0,0,1.8,1.2,1.2,C.gold),P('box',0,.2,.62,1.4,.8,.05,C.black)])],
 jobs:[{txt:'كشف: استقبال ← ميزان ← كشف',seq:[0,1,2]},{txt:'علاج: كشف ← دوا ← قفص',seq:[2,3,5]},{txt:'نضافة: استقبال ← حمام ← قفص',seq:[0,4,5]},{txt:'حالة كاملة: استقبال ← كشف ← دوا ← حمام ← قفص',seq:[0,2,3,4,5]}],
 decor:[lamp(1,-5,4),bench(1,-6,13),tree(1,-16,12),tree(2,16,6)]});
jobs('carwash',{seed:65,title:'مغسلة العربيات',desc:'اغسل العربيات بالترتيب الصح قبل ما الزباين يزهقوا',intro:'عربيات مستنية! اتبع خطوات الغسيل',amb:'town',sky:'day',floor:'stone',pal:['أزرق','أبيض','أصفر'],trees:.1,fill:9,
 how:['الطلب بيظهر فوق.','اتبع الخطوات بالترتيب.','كل ٣ طلبات المستوى بيزيد.'],
 items:[{k:'slab',x:0,z:-8,w:26,d:14,h:.3,c:'رمادي'},{k:'box',x:0,z:-15,w:26,d:.7,h:3.6,c:'أزرق'},{k:'box',x:-13,z:-8,w:.7,d:14,h:3.6,c:'أزرق'},{k:'box',x:13,z:-8,w:.7,d:14,h:3.6,c:'أزرق'},{k:'road',x:0,z:0,x2:0,z2:19,w:3.2,h:.15,c:'رمادي'}],
 st:[mk('Rinse','الشطف',C.lblue,-9,-12,'اشطف العربية','اتشطفت',[P('box',0,0,0,.6,2.2,.6,C.grey),P('box',0,2.2,0,2,.3,.6,C.grey),P('ball',-.8,1.9,0,.3,.3,.3,C.lblue),P('ball',.8,1.9,0,.3,.3,.3,C.lblue)]),
     mk('Soap','الصابون',C.white,-3,-12,'حط صابون','اتصبنت',[P('cyl',0,0,0,1.2,1,1.2,C.blue),P('ball',0,1,0,.9,.6,.9,C.white)]),
     mk('Brush','الفرشة',C.red,4,-13,'افرك بالفرشة','اتفركت',[P('cyl',0,0,0,.5,2,.5,C.red),P('cyl',0,1,0,1.6,.5,1.6,C.orange)]),
     mk('Dry','التنشيف',C.yellow,10,-8,'نشّف العربية','اتنشفت',[P('box',0,0,0,2,1.4,.8,C.yellow),P('cyl',0,1.4,0,.5,.4,.5,C.black)]),
     mk('Wax','الشمع',C.gold,-7,-4,'لمّع العربية','لمعت',[P('cyl',0,0,0,.9,.9,.9,C.gold),P('cyl',0,.9,0,.7,.15,.7,C.white)]),
     mk('Pay','الحساب',C.green,7,-3,'سلّم العربية','اتسلمت',[P('box',0,0,0,1.6,1,.8,C.green),P('box',0,1,0,.8,.3,.5,C.black)])],
 jobs:[{txt:'سريع: شطف ← صابون ← تنشيف',seq:[0,1,3]},{txt:'عادي: شطف ← صابون ← فرشة ← شطف ← تنشيف',seq:[0,1,2,0,3]},{txt:'لمعان: صابون ← فرشة ← تنشيف ← شمع',seq:[1,2,3,4]},{txt:'كامل: شطف ← صابون ← فرشة ← تنشيف ← شمع ← حساب',seq:[0,1,2,3,4,5]}],
 decor:[lamp(1,-5,4),lamp(2,5,4),tree(1,-16,12)]});

jobs('library',{seed:67,title:'المكتبة',desc:'رتّب الكتب وسلّم الطلبات للزباين بالترتيب الصح',intro:'زباين المكتبة وصلوا! اتبع الطلب',amb:'town',sky:'day',floor:'stone',pal:['بني','بيج','أبيض'],trees:.2,fill:9,
 how:['الطلب بيظهر فوق.','اتبع الخطوات بالترتيب.','كل ٣ طلبات المستوى بيزيد.'],
 items:[{k:'slab',x:0,z:-8,w:26,d:14,h:.3,c:'بيج'},{k:'box',x:0,z:-15,w:26,d:.7,h:3.6,c:'بني'},{k:'box',x:-13,z:-8,w:.7,d:14,h:3.6,c:'بني'},{k:'box',x:13,z:-8,w:.7,d:14,h:3.6,c:'بني'},{k:'road',x:0,z:0,x2:0,z2:19,w:3.2,h:.15,c:'رمادي'}],
 st:[mk('Shelf','الرف',C.brown,-9,-12,'هات الكتاب','خدت الكتاب',[P('box',0,0,0,2.2,1.8,.6,C.brown),P('box',0,.4,.32,2,.3,.05,C.red),P('box',0,1,.32,2,.3,.05,C.blue)]),
     mk('Scan','الماسح',C.grey,-3,-12,'سجّل الكتاب','اتسجل',[P('box',0,0,0,1.4,1,.8,C.grey),P('box',0,1,0,.6,.3,.4,C.black)]),
     mk('Copy','التصوير',C.white,4,-13,'صوّر الصفحات','اتصورت',[P('box',0,0,0,1.8,1.2,1.1,C.white),P('box',0,1.2,0,1.6,.1,1,C.grey)]),
     mk('Bind','التجليد',C.red,10,-8,'جلّد الكتاب','اتجلد',[P('box',0,0,0,1.6,.8,1,C.red),P('box',0,.8,0,1.2,.2,.8,C.gold)]),
     mk('Read','ركن القراءة',C.green,-7,-4,'وصّل للقارئ','وصل',[P('box',0,0,0,1.6,.5,1.6,C.green),P('box',0,.5,-.6,1.6,.9,.3,C.green)]),
     mk('Desk','الاستعارة',C.gold,7,-3,'سلّم الكتاب','اتسلم',[P('box',0,0,0,2,1,.9,C.gold),P('box',0,1,0,.6,.4,.4,C.beige)])],
 jobs:[{txt:'استعارة: رف ← ماسح ← استعارة',seq:[0,1,5]},{txt:'نسخة: رف ← تصوير ← استعارة',seq:[0,2,5]},{txt:'تجليد: رف ← تجليد ← قراءة',seq:[0,3,4]},{txt:'كامل: رف ← ماسح ← تصوير ← تجليد ← استعارة',seq:[0,1,2,3,5]}],
 decor:[lamp(1,-5,4),lamp(2,5,4),bench(1,-6,13),tree(1,-16,12)]});

jobs('laundry',{seed:69,title:'المغسلة',desc:'اغسل وكوّي الهدوم بالترتيب الصح للزباين',intro:'هدوم كتير مستنية! اتبع الطلب',amb:'town',sky:'day',floor:'stone',pal:['أبيض','أزرق','أصفر'],trees:.2,fill:9,
 how:['الطلب بيظهر فوق.','اتبع الخطوات بالترتيب.','كل ٣ طلبات المستوى بيزيد.'],
 items:[{k:'slab',x:0,z:-8,w:26,d:14,h:.3,c:'أبيض'},{k:'box',x:0,z:-15,w:26,d:.7,h:3.6,c:'أزرق'},{k:'box',x:-13,z:-8,w:.7,d:14,h:3.6,c:'أزرق'},{k:'box',x:13,z:-8,w:.7,d:14,h:3.6,c:'أزرق'},{k:'road',x:0,z:0,x2:0,z2:19,w:3.2,h:.15,c:'رمادي'}],
 st:[mk('Sort','الفرز',C.blue,-9,-12,'افرز الهدوم','اتفرزت',[P('box',0,0,0,2,.7,1.2,C.blue),P('ball',-.5,.7,0,.5,.4,.5,C.red),P('ball',.5,.7,0,.5,.4,.5,C.white)]),
     mk('Wash','الغسالة',C.white,-3,-12,'شغّل الغسالة','اتغسلت',[P('box',0,0,0,1.4,1.5,1.2,C.white),P('cyl',0,.4,.62,.9,.1,.9,C.lblue)]),
     mk('Dry','المجفف',C.grey,4,-13,'جفف الهدوم','اتجففت',[P('box',0,0,0,1.4,1.5,1.2,C.grey),P('cyl',0,.4,.62,.9,.1,.9,C.orange)]),
     mk('Iron','المكواة',C.red,10,-8,'اكوي الهدوم','اتكوت',[P('box',0,0,0,2,.9,.8,C.red),P('box',0,.9,0,.8,.3,.5,C.grey)]),
     mk('Fold','الطي',C.yellow,-7,-4,'اطوي الهدوم','اتطوت',[P('box',0,0,0,1.8,.6,1.2,C.yellow),P('box',0,.6,0,1.2,.2,.9,C.white)]),
     mk('Out','التسليم',C.green,7,-3,'سلّم للزبون','اتسلمت',[P('box',0,0,0,1.8,1,.8,C.green),P('box',0,1,0,.7,.3,.4,C.black)])],
 jobs:[{txt:'عادي: فرز ← غسالة ← مجفف ← تسليم',seq:[0,1,2,5]},{txt:'كوي: غسالة ← مجفف ← مكواة ← طي',seq:[1,2,3,4]},{txt:'سريع: غسالة ← طي ← تسليم',seq:[1,4,5]},{txt:'كامل: فرز ← غسالة ← مجفف ← مكواة ← طي ← تسليم',seq:[0,1,2,3,4,5]}],
 decor:[lamp(1,-5,4),lamp(2,5,4),bench(1,-6,13),tree(1,-16,12)]});

jobs('police',{seed:71,title:'قسم الشرطة',desc:'اتعامل مع البلاغات بالترتيب الصح وخلّص الحالات',intro:'بلاغات جديدة! اتبع الخطوات قبل الوقت',amb:'city',sky:'night',floor:'stone',pal:['أزرق','رمادي','أبيض'],trees:.2,fill:9,
 how:['الطلب بيظهر فوق.','اتبع الخطوات بالترتيب.','كل ٣ طلبات المستوى بيزيد.'],
 items:[{k:'slab',x:0,z:-8,w:26,d:14,h:.3,c:'رمادي'},{k:'box',x:0,z:-15,w:26,d:.7,h:3.6,c:'أزرق'},{k:'box',x:-13,z:-8,w:.7,d:14,h:3.6,c:'أزرق'},{k:'box',x:13,z:-8,w:.7,d:14,h:3.6,c:'أزرق'},{k:'road',x:0,z:0,x2:0,z2:19,w:3.2,h:.15,c:'رمادي'}],
 st:[mk('Call','البلاغ',C.blue,-9,-12,'استقبل البلاغ','اتسجل البلاغ',[P('box',0,0,0,1.8,1,.9,C.blue),P('box',0,1,0,.5,.3,.4,C.black)]),
     mk('Car','العربية',C.white,-3,-12,'ركب العربية','وصلت المكان',[P('box',0,.3,0,2.2,.7,1,C.white),P('ball',-.8,0,0,.6,.6,.6,C.black),P('ball',.8,0,0,.6,.6,.6,C.black),P('box',0,1,0,.5,.2,.3,C.red)]),
     mk('Check','التفتيش',C.grey,4,-13,'فتّش المكان','اتفتش',[P('cyl',0,0,0,.9,.4,.9,C.grey),P('cyl',0,.4,0,.3,1.3,.3,C.black)]),
     mk('Cell','الحجز',C.black,10,-8,'ودّيه الحجز','اتحجز',[P('box',0,0,0,2,1.8,1.4,C.grey),P('box',0,.2,.72,1.6,1.4,.05,C.black)]),
     mk('File','المحضر',C.beige,-7,-4,'اكتب المحضر','اتكتب',[P('box',0,0,0,1.6,.9,.9,C.beige),P('box',0,.9,0,.8,.1,.6,C.white)]),
     mk('Chief','المأمور',C.gold,7,-3,'سلّم التقرير','اتسلم',[P('box',0,0,0,2,1,.9,C.gold),P('ball',0,1,0,.6,.5,.6,C.beige)])],
 jobs:[{txt:'بلاغ: بلاغ ← عربية ← تفتيش',seq:[0,1,2]},{txt:'قبض: عربية ← تفتيش ← حجز ← محضر',seq:[1,2,3,4]},{txt:'تقرير: بلاغ ← محضر ← مأمور',seq:[0,4,5]},{txt:'قضية كاملة: بلاغ ← عربية ← تفتيش ← حجز ← محضر ← مأمور',seq:[0,1,2,3,4,5]}],
 decor:[lamp(1,-5,4),lamp(2,5,4),bench(1,-6,13),tree(1,-16,12)]});
}
go();
})();
