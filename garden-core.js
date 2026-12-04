'use strict';
/* Host-authoritative "Ablox Garden" engine: buy seeds, plant, wait (offline growth), harvest, sell, mutations, weather, pets, gear.
   Original design inspired by the farming-loop genre; original names, values and art. */
(function(root){
const CROPS=[
 {n:'جزر',cost:10,grow:40,sell:15,multi:0,w:60,rar:0,col:'#f28a2a',leaf:'#4fbf5a',shape:'carrot'},
 {n:'ذرة',cost:25,grow:70,sell:42,multi:0,w:50,rar:0,col:'#f2d14a',leaf:'#6bbf4a',shape:'corn'},
 {n:'فراولة',cost:60,grow:100,sell:24,multi:70,w:32,rar:1,col:'#e0394a',leaf:'#3f9f4a',shape:'berry'},
 {n:'طماطم',cost:120,grow:150,sell:42,multi:100,w:26,rar:1,col:'#e8402a',leaf:'#3f8f3a',shape:'berry'},
 {n:'توت أزرق',cost:220,grow:200,sell:60,multi:130,w:13,rar:2,col:'#4a5ae0',leaf:'#3a8f5a',shape:'berry'},
 {n:'بطيخ',cost:450,grow:300,sell:420,multi:0,w:10,rar:2,col:'#2f9f4a',leaf:'#2f8f3a',shape:'melon'},
 {n:'قرع عسلي',cost:900,grow:400,sell:900,multi:0,w:6,rar:3,col:'#f2851f',leaf:'#3f8f3a',shape:'pumpkin'},
 {n:'نخلة تمر',cost:2000,grow:600,sell:330,multi:400,w:4,rar:3,col:'#8a4a22',leaf:'#3f9f3a',shape:'palm'},
 {n:'فلفل ناري',cost:4500,grow:800,sell:4200,multi:0,w:2.6,rar:4,col:'#ff3a1a',leaf:'#2f8f3a',shape:'pepper'},
 {n:'كاكاو',cost:9000,grow:1100,sell:1800,multi:800,w:1.6,rar:4,col:'#7a4426',leaf:'#3a7f3a',shape:'cacao'},
 {n:'فاكهة التنين',cost:20000,grow:1500,sell:9000,multi:1000,w:.9,rar:5,col:'#e83a9a',leaf:'#3fae5a',shape:'dragon'},
 {n:'زهرة القمر',cost:50000,grow:2400,sell:60000,multi:0,w:.45,rar:6,col:'#c9b8ff',leaf:'#6ad0c0',shape:'moon'}];
const RARITY=['شائع','غير شائع','نادر','أسطوري','خرافي','إلهي','قزحي'];
const EGGS=[{n:'بيضة عادية',cost:500,hatch:120,w:100,pool:[[0,60],[1,60],[2,45]]},{n:'بيضة نادرة',cost:3000,hatch:300,w:30,pool:[[3,45],[4,35],[5,35]]},{n:'بيضة أسطورية',cost:15000,hatch:600,w:8,pool:[[6,45],[7,30],[8,25]]}];
const PETS=[
 {n:'كتكوت',g:.05,col:'#ffe27a'},{n:'أرنب',s:.05,col:'#f4f4f0'},{n:'ضفدع',m:.10,col:'#5fbf4a'},
 {n:'قطة',s:.10,col:'#e8803a'},{n:'نحلة',m:.20,col:'#f2c230'},{n:'سلحفاة',g:.12,col:'#3f9f6a'},
 {n:'ثعلب',s:.20,col:'#d4602a'},{n:'تنين صغير',g:.20,m:.15,col:'#9a5ae0'},{n:'عنقاء',k:.15,s:.10,col:'#ff7a2a'}];
const GEAR=[{id:'spr1',n:'رشاش',cost:400,desc:'يسرّع النبات اللي حواليه ٤٠٪',r:1,b:.4},{id:'spr2',n:'رشاش كبير',cost:2500,desc:'مدى أكبر وتسريع ٨٠٪',r:2,b:.8},{id:'fert',n:'سماد',cost:250,desc:'ينقص نص الوقت المتبقي لنبتة'}];
const MUTS=[{n:'مبلول',m:2,col:'#4aa8ff'},{n:'ملقّح',m:3,col:'#ffd23a'},{n:'مصعوق',m:5,col:'#d8c8ff'},{n:'متجمد',m:4,col:'#aeeaff'},{n:'ذهبي',m:20,col:'#ffcf3a'}];
const WEATHER=[{n:'مطر',mut:0,p:.14,grow:.5,w:50,sky:'#7e94a8'},{n:'نحل',mut:1,p:.16,w:25,sky:'#9fd6f2'},{n:'عاصفة رعدية',mut:2,p:.12,w:12,sky:'#4a5468'},{n:'صقيع',mut:3,p:.14,grow:-.5,w:16,sky:'#cfe8f4'},{n:'ضباب ذهبي',mut:4,p:.2,w:3,sky:'#f2d58a'}];
const SLOT_MS=300000,BAGCAP=40,NPETS=12,EXP=[300,900,2500,7000],P0=8,PER=4,WDUR=90000,WGAP=[60000,180000],ROLL_MS=5000,HW=17;
const ZMIN=-70,ZMAX=13;
const baseCenter=s=>({x:s%2?9.5:-9.5,z:-16-Math.floor(s/2)*18});
const plotPos=(s,i)=>{const b=baseCenter(s);return{x:b.x-3+(i%PER)*2,z:b.z-6.4+Math.floor(i/PER)*2}};
const spawnPos=s=>{const b=baseCenter(s);return{x:b.x,z:b.z+8.2}};
const SHOPS={seed:{x:-9,z:5},gear:{x:0,z:7.5},sell:{x:9,z:5}};
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function rollStock(slot,salt){const q=CROPS.map((c,i)=>{const r=mulberry(slot*7919+salt*104729+i*31+7);const hit=i===0||i===1?1:Math.min(.95,c.w/35);if(r()>hit)return 0;return Math.max(1,Math.round((1+r()*Math.max(1,10-c.rar*1.6))*(c.rar<=1?1.4:1)))});
 const e=EGGS.map((c,i)=>{const r=mulberry(slot*6151+salt*7001+i*53+3);if(i>0&&r()>Math.min(.9,c.w/40))return 0;return Math.max(1,Math.round(1+r()*(i===0?5:2)))});return{q,e}}
const num=(v,a,b,d)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):d;
function cleanPlot(q){if(!Array.isArray(q))return null;const k=q[0]|0;
 if(k===1){const c=q[1]|0;if(c<0||c>=CROPS.length)return null;const need=num(q[3],1000,1e8,CROPS[c].grow*1000);return[1,c,num(q[2],0,need,0),need,(Array.isArray(q[4])?q[4]:[]).filter(m=>Number.isInteger(m)&&m>=0&&m<MUTS.length).filter((m,i,a)=>a.indexOf(m)===i),num(q[5],.8,1.5,1),num(q[6],0,999,0)]}
 if(k===2){const e=q[1]|0;if(e<0||e>=EGGS.length)return null;const need=EGGS[e].hatch*1000;return[2,e,num(q[2],0,need,0),need]}
 if(k===3){const g=GEAR.findIndex(x=>x.id===q[1]);return g>=0&&GEAR[g].r?[3,q[1]]:null}return null}
function validSaved(v,now){if(!v||typeof v!=='object')return null;const inv={seeds:{},eggs:{},gear:{}};for(const c in (v.inv&&v.inv.seeds)||{})if(CROPS[c])inv.seeds[c]=num(v.inv.seeds[c],0,999,0)|0;for(const c in (v.inv&&v.inv.eggs)||{})if(EGGS[c])inv.eggs[c]=num(v.inv.eggs[c],0,99,0)|0;for(const g of GEAR)inv.gear[g.id]=num(v.inv&&v.inv.gear&&v.inv.gear[g.id],0,99,0)|0;
 const exp=num(v.exp,0,EXP.length,0)|0,n=P0+exp*PER;const off=Math.max(0,Math.min(86400000*3,num(now-num(v.at,0,now,now),0,86400000*3,0)));
 const plots=[];for(let i=0;i<n;i++){const q=cleanPlot(v.plots&&v.plots[i]);if(q&&(q[0]===1||q[0]===2)){q[2]=Math.min(q[3],q[2]+off)}plots.push(q)}
 const bag=(Array.isArray(v.bag)?v.bag:[]).slice(0,BAGCAP).map(b=>Array.isArray(b)&&Number.isInteger(b[0])&&CROPS[b[0]]&&Number.isFinite(b[1])?[b[0],Math.max(1,Math.min(1e9,Math.floor(b[1]))),(Array.isArray(b[2])?b[2]:[]).filter(m=>Number.isInteger(m)&&MUTS[m])]:null).filter(Boolean);
 const pets=(Array.isArray(v.pets)?v.pets:[]).slice(0,NPETS).map(p=>Array.isArray(p)&&Number.isInteger(p[0])&&PETS[p[0]]?[p[0],num(p[1],0,500,0)|0]:null).filter(Boolean);
 return{cash:num(v.cash,0,1e12,0)|0,exp,inv,plots,bag,pets,off}}
function validAv(a){if(!a||typeof a!=='object')return undefined;const hx=x=>/^#[0-9a-f]{6}$/i.test(x)?x:undefined;return{bc:(Number.isInteger(a.bc)&&a.bc>=1&&a.bc<=18)?a.bc:undefined,ex:(typeof a.ex==='string'&&/^(?:[fhaos]\d{1,2}\.?){0,5}$/.test(a.ex))?a.ex:undefined,color:hx(a.color)||'#e8b98f',shirt:hx(a.shirt)||hx(a.color)||'#e0594a',pants:hx(a.pants)||'#2c3a5a',outfit:Number.isInteger(a.outfit)&&a.outfit>=0&&a.outfit<=8?a.outfit:0,avatar:Number.isInteger(a.avatar)&&a.avatar>=0&&a.avatar<=11?a.avatar:0,body:Number.isInteger(a.body)&&a.body>=0&&a.body<=4?a.body:0,head:Number.isInteger(a.head)&&a.head>=0&&a.head<=1?a.head:0,limbs:Number.isInteger(a.limbs)&&a.limbs>=0&&a.limbs<=1?a.limbs:0,face:Number.isInteger(a.face)&&a.face>=0&&a.face<=7?a.face:0,acc:Number.isInteger(a.acc)&&a.acc>=0&&a.acc<=8?a.acc:0,hairc:/^#[0-9a-f]{6}$/i.test(a.hairc)?a.hairc:undefined,accc:/^#[0-9a-f]{6}$/i.test(a.accc)?a.accc:undefined}}
const petBonus=(p,k)=>{let t=0;for(const q of p.pets){const d=PETS[q[0]];if(d&&d[k])t+=d[k]*(1+Math.min(5,Math.floor(q[1]/15))*.1)}return t};
function Engine(rnd){this.rnd=rnd||Math.random;this.players={};this.events=[];this.seq=0;this.salt=0;this.w=null;this.nextW=Date.now()+30000;this.lastRoll=0;this.stock=null;this.stockKey=''}
Engine.prototype.ev=function(to,text){this.events.push({s:++this.seq,to,text});if(this.events.length>12)this.events.shift()};
Engine.prototype.ensureStock=function(now){const slot=Math.floor(now/SLOT_MS),key=slot+':'+this.salt;if(this.stockKey!==key){this.stockKey=key;this.stock=rollStock(slot,this.salt)}return this.stock};
Engine.prototype.add=function(id,name,now,saved,av){const sv=validSaved(saved,now);const used=Object.values(this.players).map(p=>p.slot);let slot=0;while(used.includes(slot))slot++;if(slot>=6)return false;const sp=spawnPos(slot);
 const base={cash:50,exp:0,inv:{seeds:{0:3},eggs:{},gear:{spr1:0,spr2:0,fert:0}},plots:Array(P0).fill(null),bag:[],pets:[]};const d=sv||base;
 this.players[id]={id,name:String(name||'لاعب').replace(/[<>&"']/g,'').slice(0,14)||'لاعب',slot,x:sp.x,z:sp.z,r:Math.PI,y:0,av:validAv(av),cash:d.cash,exp:d.exp,inv:d.inv,plots:d.plots,bag:d.bag,pets:d.pets};return true};
Engine.prototype.remove=function(id){delete this.players[id]};
Engine.prototype.rate=function(p,i){let r=1+petBonus(p,'g');const me=p.plots[i];const cx=i%PER,cy=Math.floor(i/PER);for(let j=0;j<p.plots.length;j++){const q=p.plots[j];if(!q||q[0]!==3)continue;const g=GEAR.find(x=>x.id===q[1]);const dx=Math.abs(j%PER-cx),dy=Math.abs(Math.floor(j/PER)-cy);if(j!==i&&Math.max(dx,dy)<=g.r)r+=g.b}
 if(this.w){const W=WEATHER[this.w.k];r+=(W.grow>0?W.grow:0);if(W.grow<0)r*=1+W.grow}return Math.max(.1,r)};
Engine.prototype.tick=function(now,dt){this.ensureStock(now);
 if(this.w&&now>=this.w.until){this.w=null;this.nextW=now+WGAP[0]+this.rnd()*(WGAP[1]-WGAP[0])}
 if(!this.w&&now>=this.nextW){const tot=WEATHER.reduce((a,b)=>a+b.w,0);let r=this.rnd()*tot,k=0;while(k<WEATHER.length-1&&r>=WEATHER[k].w){r-=WEATHER[k].w;k++}this.w={k,until:now+WDUR};for(const id in this.players)this.ev(id,'طقس: '+WEATHER[k].n+' · '+MUTS[WEATHER[k].mut].n+' بيزيد قيمة المحصول')}
 const roll=now-this.lastRoll>=ROLL_MS;if(roll)this.lastRoll=now;
 for(const id in this.players){const p=this.players[id];for(let i=0;i<p.plots.length;i++){const q=p.plots[i];if(!q||(q[0]!==1&&q[0]!==2))continue;if(q[2]<q[3]){q[2]=Math.min(q[3],q[2]+dt*1000*this.rate(p,i))}
   if(roll&&q[0]===1){const W=this.w&&WEATHER[this.w.k];if(W&&q[4].indexOf(W.mut)<0&&this.rnd()<W.p*(1+petBonus(p,'m')))q[4].push(W.mut);if(q[4].indexOf(4)<0&&this.rnd()<.0004*(1+petBonus(p,'m')))q[4].push(4)}}}};
const near=(p,pt,r)=>Math.hypot(p.x-pt.x,p.z-pt.z)<=r;
Engine.prototype.handle=function(id,m,now){const p=this.players[id];if(!p||!m)return;
 if(m.t==='pos'){if(Number.isFinite(m.x)&&Number.isFinite(m.z)){p.x=Math.max(-HW,Math.min(HW,m.x));p.z=Math.max(ZMIN,Math.min(ZMAX,m.z));p.r=Number.isFinite(m.r)?m.r:0;p.y=Number.isFinite(m.y)?Math.max(0,Math.min(3,m.y)):0}return}
 const pi=Number.isInteger(m.p)?m.p:-1;const pl=pi>=0&&pi<p.plots.length;
 if(m.t==='buy'){const c=m.c|0,n=Math.max(1,Math.min(10,m.n|0||1)),C=CROPS[c];if(!C)return;if(!near(p,SHOPS.seed,6))return this.ev(id,'قرّب من محل البذور');const st=this.ensureStock(now);if(st.q[c]<=0)return this.ev(id,'الصنف ده خلص من المحل · استنى التعبئة');const k=Math.min(n,st.q[c],Math.floor(p.cash/C.cost));if(k<=0)return this.ev(id,'محتاج '+C.cost+' ج');p.cash-=k*C.cost;st.q[c]-=k;p.inv.seeds[c]=Math.min(999,(p.inv.seeds[c]||0)+k);this.ev(id,'اشتريت '+k+' بذرة '+C.n)}
 else if(m.t==='egg'){const e=m.e|0,E=EGGS[e];if(!E)return;if(!near(p,SHOPS.gear,6))return this.ev(id,'قرّب من محل المعدات والبيض');const st=this.ensureStock(now);if(st.e[e]<=0)return this.ev(id,'البيضة دي خلصت · استنى التعبئة');if(p.cash<E.cost)return this.ev(id,'محتاج '+E.cost+' ج');p.cash-=E.cost;st.e[e]--;p.inv.eggs[e]=(p.inv.eggs[e]||0)+1;this.ev(id,'اشتريت '+E.n)}
 else if(m.t==='gear'){const G=GEAR.find(x=>x.id===m.g);if(!G)return;if(!near(p,SHOPS.gear,6))return this.ev(id,'قرّب من محل المعدات والبيض');if(p.cash<G.cost)return this.ev(id,'محتاج '+G.cost+' ج');p.cash-=G.cost;p.inv.gear[G.id]=Math.min(99,(p.inv.gear[G.id]||0)+1);this.ev(id,'اشتريت '+G.n)}
 else if(m.t==='restock'){if(!near(p,SHOPS.seed,6))return this.ev(id,'قرّب من محل البذور');if(p.cash<300)return this.ev(id,'التعبئة اليدوية بـ ٣٠٠ ج');p.cash-=300;this.salt++;this.ensureStock(now);this.ev(id,'المحل اتعبّى تاني')}
 else if(m.t==='plant'){if(!pl)return;const q=p.plots[pi];if(q)return this.ev(id,'المكان ده مشغول');const pp=plotPos(p.slot,pi);if(!near(p,pp,2.6))return this.ev(id,'قرّب من الأرض');
  if(m.k==='seed'){const c=m.id|0;if(!CROPS[c]||!(p.inv.seeds[c]>0))return this.ev(id,'معكش البذرة دي');p.inv.seeds[c]--;p.plots[pi]=[1,c,0,CROPS[c].grow*1000,[],.8+this.rnd()*.7,0]}
  else if(m.k==='egg'){const e=m.id|0;if(!EGGS[e]||!(p.inv.eggs[e]>0))return this.ev(id,'معكش البيضة دي');p.inv.eggs[e]--;p.plots[pi]=[2,e,0,EGGS[e].hatch*1000]}
  else if(m.k==='gear'){const G=GEAR.find(x=>x.id===m.id);if(!G||!G.r||!(p.inv.gear[G.id]>0))return this.ev(id,'معكش الرشاش ده');p.inv.gear[G.id]--;p.plots[pi]=[3,G.id]}}
 else if(m.t==='harvest'){if(!pl)return;const q=p.plots[pi],pp=plotPos(p.slot,pi);if(!q||!near(p,pp,2.6))return this.ev(id,'قرّب من الأرض');
  if(q[0]===3){p.inv.gear[q[1]]++;p.plots[pi]=null;return this.ev(id,'شلت الرشاش')}
  if(q[2]<q[3])return this.ev(id,'لسه بتكبر');
  if(q[0]===2){if(p.pets.length>=NPETS)return this.ev(id,'مكان الحيوانات اتملى');const E=EGGS[q[1]];let tot=E.pool.reduce((a,b)=>a+b[1],0),r=this.rnd()*tot,k=E.pool[0][0];for(const [pk,w] of E.pool){if(r<w){k=pk;break}r-=w}p.pets.push([k,0]);p.plots[pi]=null;return this.ev(id,'فقست '+PETS[k].n+'! بتفيدك في الجنينة')}
  const C=CROPS[q[1]];const keep=this.rnd()<petBonus(p,'k');const cnt=(C.multi?2:1)+(keep?1:0);if(p.bag.length+cnt>BAGCAP)return this.ev(id,'الشنطة مليانة · بيع الأول');
  let mult=1;for(const mi of q[4])mult*=MUTS[mi].m;for(let k=0;k<cnt;k++)p.bag.push([q[1],Math.max(1,Math.round(C.sell*q[5]*mult)),q[4].slice()]);
  for(const pt of p.pets)pt[1]=Math.min(500,pt[1]+1);
  if(C.multi){q[2]=0;q[3]=C.multi*1000;q[4]=[];q[5]=.8+this.rnd()*.7;q[6]++}else p.plots[pi]=null;
  this.ev(id,'حصدت '+cnt+' '+C.n+(q[4]&&mult>1?' · مضاعف ×'+mult:''))}
 else if(m.t==='dig'){if(!pl)return;const q=p.plots[pi],pp=plotPos(p.slot,pi);if(!q||q[0]!==1||!near(p,pp,2.6))return;p.plots[pi]=null;this.ev(id,'شلت النبتة')}
 else if(m.t==='fert'){if(!pl)return;const q=p.plots[pi],pp=plotPos(p.slot,pi);if(!q||(q[0]!==1&&q[0]!==2)||!near(p,pp,2.6))return this.ev(id,'قرّب من نبتة بتكبر');if(q[2]>=q[3])return this.ev(id,'النبتة جاهزة');if(!(p.inv.gear.fert>0))return this.ev(id,'معكش سماد');p.inv.gear.fert--;q[2]+=(q[3]-q[2])*.5;this.ev(id,'السماد سرّع النبتة')}
 else if(m.t==='sell'){if(!near(p,SHOPS.sell,5))return this.ev(id,'قرّب من نقطة البيع');if(!p.bag.length)return this.ev(id,'الشنطة فاضية');const b=1+petBonus(p,'s');let tot=0;for(const f of p.bag)tot+=Math.floor(f[1]*b);const n=p.bag.length;p.bag=[];p.cash+=tot;this.ev(id,'بعت '+n+' محصول · +'+tot+' ج')}
 else if(m.t==='expand'){if(p.exp>=EXP.length)return;const c=EXP[p.exp];if(p.cash<c)return this.ev(id,'محتاج '+c+' ج');if(!near(p,spawnPos(p.slot),9))return this.ev(id,'قرّب من جنينتك');p.cash-=c;p.exp++;for(let k=0;k<PER;k++)p.plots.push(null);this.ev(id,'وسّعت الجنينة')}};
Engine.prototype.import=function(s,now){this.players={};for(const id in s.pl){const q=s.pl[id];if(!q||typeof q!=='object'||!Number.isInteger(q.s))continue;const v=validSaved({cash:q.cash,exp:q.exp,inv:q.inv,plots:q.plots,bag:q.bag,pets:q.pets,at:now},now);if(!v)continue;this.players[id]={id,name:String(q.n||'لاعب').replace(/[<>&"']/g,'').slice(0,14)||'لاعب',slot:q.s,x:num(q.x,-HW,HW,0),z:num(q.z,ZMIN,ZMAX,0),r:num(q.r,-7,7,0),y:0,av:validAv(q.av),cash:v.cash,exp:v.exp,inv:v.inv,plots:v.plots,bag:v.bag,pets:v.pets}}
 this.salt=Number.isInteger(s.salt)?s.salt:0;this.stockKey='';this.ensureStock(now);if(s.sh&&Array.isArray(s.sh.q)&&s.sh.k===this.stockKey){this.stock.q=s.sh.q.map(x=>x|0);this.stock.e=(s.sh.e||[]).map(x=>x|0)}
 this.w=s.w&&Number.isInteger(s.w[0])&&WEATHER[s.w[0]]?{k:s.w[0],until:now+Math.max(0,s.w[1]|0)}:null;this.nextW=now+30000;this.events=[];this.seq=0};
Engine.prototype.snapshot=function(now){this.ensureStock(now);const pl={};for(const id in this.players){const p=this.players[id];pl[id]={s:p.slot,x:Math.round(p.x*10)/10,z:Math.round(p.z*10)/10,r:Math.round(p.r*100)/100,y:Math.round((p.y||0)*10)/10,n:p.name,av:p.av,cash:p.cash,exp:p.exp,inv:p.inv,bag:p.bag,pets:p.pets,plots:p.plots.map((q,i)=>q&&(q[0]===1||q[0]===2)?q.concat([Math.round(this.rate(p,i)*100)/100]):q)}}
 return{t:'snap',pl,salt:this.salt,sh:{k:this.stockKey,q:this.stock.q,e:this.stock.e,next:(Math.floor(now/SLOT_MS)+1)*SLOT_MS-now},w:this.w?[this.w.k,Math.max(0,this.w.until-now)]:null,ev:this.events.slice(-6)}};
root.Garden={CROPS,RARITY,EGGS,PETS,GEAR,MUTS,WEATHER,EXP,P0,PER,BAGCAP,NPETS,HW,ZMIN,ZMAX,SHOPS,baseCenter,plotPos,spawnPos,rollStock,validSaved,validAv,petBonus,Engine};if(typeof module!=='undefined')module.exports=root.Garden;
})(typeof window!=='undefined'?window:globalThis);
