'use strict';
/* Host-authoritative "Ablox Runway" engine (fashion show map). Original design: themed rounds,
   200s dressing, runway turns, player ratings, top 3. Catalog data is shared with the 3D builder. */
(function(root){
const COLORS=['#ffffff','#111111','#6b6f76','#d93a3a','#ff7a2a','#f2c230','#3aa55a','#1f7a6a','#38b6d9','#2a5bd9','#7a4ae0','#ff6fae','#8a5a3a','#e8d3b0','#2b3a67','#7a1f3a'];
const SKINS=['#fbe0cc','#f2c8a2','#e0a878','#c68a5a','#a8693f','#7d4a2c','#5a3320','#3e2418'];
const HAIRC=['#0e0b0a','#2b1a10','#5a3520','#8a5a2a','#c8903c','#e8c878','#b8321e','#8a8a92','#f4f4f4','#ff6fae','#6a3ae0','#2a8ae0','#2fbf8a'];
// tags: f formal, s sport, c casual, b beach, p party, r royal, w winter, x fantasy, e elegant
const TOPS=[
 {n:'تيشيرت',sl:1,len:1,t:'c'},{n:'تيشيرت واسع',sl:1,len:1.15,w:1.12,t:'cs'},{n:'كم طويل',sl:2,len:1,t:'cw'},{n:'تانك توب',sl:0,len:1,t:'bs'},
 {n:'هودي',sl:2,len:1.1,w:1.15,hood:1,t:'csw'},{n:'قميص رسمي',sl:2,len:1.05,col:1,t:'fe'},{n:'بولو',sl:1,len:1,col:1,t:'cs'},{n:'كروب توب',sl:1,len:.6,t:'cbp'},
 {n:'بلوزة',sl:2,len:1,w:1.08,col:1,t:'ef'},{n:'جاكيت',sl:2,len:1.1,w:1.14,col:1,t:'fwp'},{n:'سويتر',sl:2,len:1.05,w:1.1,t:'cw'},{n:'ستيان بودي',sl:0,len:.9,t:'pe'},
 {n:'قميص مقلّم',sl:1,len:1,col:1,stripe:1,t:'cb'},{n:'بدلة علوية',sl:2,len:1.12,w:1.1,col:1,lap:1,t:'fre'}];
const BOTTOMS=[
 {n:'جينز',len:1,w:1,t:'c'},{n:'شورت',len:.42,w:1.05,t:'bs'},{n:'بنطلون رسمي',len:1,w:.98,t:'fe'},{n:'ليجن',len:1,w:.9,t:'s'},
 {n:'بنطلون واسع',len:1,w:1.5,t:'cp'},{n:'كارجو',len:1,w:1.2,t:'c'},{n:'برمودا',len:.7,w:1.1,t:'cb'},{n:'جيبة قصيرة',skirt:.42,t:'pc'},
 {n:'جيبة متوسطة',skirt:.72,t:'ec'},{n:'جيبة طويلة',skirt:1,t:'ef'},{n:'جيبة كلوش',skirt:.62,flare:1.7,t:'px'},{n:'ترنج',len:1,w:1.1,t:'s'}];
const FULLS=[
 {n:'فستان صيفي',len:.7,fl:1.5,sl:0,t:'bc'},{n:'فستان سهرة طويل',len:1.02,fl:1.9,sl:0,t:'pre'},{n:'فستان كم طويل',len:.8,fl:1.4,sl:2,t:'ew'},
 {n:'فستان ملكي',len:1.04,fl:2.4,sl:1,t:'rxe'},{n:'جمبسوت',len:1,jump:1,sl:0,t:'pf'},{n:'عباية واسعة',len:1.04,fl:1.7,sl:2,t:'ef'},
 {n:'بدلة رياضية كاملة',len:1,jump:1,sl:2,t:'s'},{n:'جلابية',len:1.03,fl:1.35,sl:2,t:'cr'}];
const SHOES=[
 {n:'سنيكرز',h:.02,sh:.12,toe:1,t:'cs'},{n:'سنيكرز عالي',h:.02,sh:.3,toe:1,t:'cs'},{n:'جري',h:.05,sh:.1,toe:1.1,sole:1,t:'s'},{n:'موكاسين',h:.02,sh:.1,toe:1,t:'cf'},
 {n:'أكسفورد',h:.03,sh:.13,toe:1.1,t:'fe'},{n:'بوت قصير',h:.04,sh:.4,toe:1,t:'cw'},{n:'بوت طويل',h:.05,sh:1.1,toe:1,t:'wpx'},{n:'كعب',h:.55,sh:.1,toe:1.15,t:'pef'},
 {n:'ستيليتو',h:.8,sh:.1,toe:1.2,t:'pe'},{n:'كعب عريض',h:.5,sh:.12,toe:1,wedge:1,t:'e'},{n:'صندل مسطح',h:.0,sh:.03,strap:1,t:'b'},{n:'صندل بسيور',h:.1,sh:.05,strap:2,t:'bp'},
 {n:'بلاتفورم',h:.25,sh:.14,toe:1,sole:2,t:'px'},{n:'باليرينا',h:0,sh:.05,toe:1.05,t:'ef'},{n:'شبشب',h:0,sh:.04,strap:1,t:'b'},{n:'كاوبوي',h:.18,sh:.7,toe:1.2,t:'c'},
 {n:'كومبات',h:.08,sh:.6,toe:1,sole:2,t:'csw'},{n:'ماري جين',h:.12,sh:.07,toe:1,strap:3,t:'ep'},{n:'كروكس',h:.03,sh:.12,toe:1.25,t:'cb'},{n:'تدريب',h:.03,sh:.16,toe:1,sole:1,t:'s'}];
const HAIRS=[
 // boys 0-8, girls 9-19
 {n:'قصير كلاسيك',k:'short',g:0,t:'cf'},{n:'حليق خفيف',k:'buzz',g:0,t:'s'},{n:'فرق جانبي',k:'part',g:0,t:'fe'},{n:'كويف',k:'quiff',g:0,t:'p'},{n:'مجعد قصير',k:'curly',g:0,t:'c'},
 {n:'أفرو',k:'afro',g:0,t:'cp'},{n:'طويل مموج',k:'wavyl',g:0,t:'x'},{n:'كعكة رجالي',k:'bun',g:0,t:'c'},{n:'موهوك',k:'mohawk',g:0,t:'px'},
 {n:'طويل مفرود',k:'long',g:1,t:'ef'},{n:'كاريه',k:'bob',g:1,t:'fe'},{n:'ذيل حصان',k:'pony',g:1,t:'s'},{n:'ضفيرتين',k:'pig',g:1,t:'cx'},{n:'كعكة عالية',k:'bunh',g:1,t:'ef'},
 {n:'ضفيرة',k:'braid',g:1,t:'c'},{n:'مموج طويل',k:'wavyl',g:1,t:'pre'},{n:'بيكسي',k:'pixie',g:1,t:'p'},{n:'مجعد طويل',k:'curlyl',g:1,t:'cp'},{n:'جانبي مموج',k:'side',g:1,t:'pe'},{n:'غرة وطويل',k:'bangs',g:1,t:'cx'}];
const ACCS=[
 {n:'نضارة طبية',k:'glasses',t:'ce'},{n:'نضارة شمس',k:'sun',t:'bpc'},{n:'كاب',k:'cap',t:'cs'},{n:'طاقية صوف',k:'beanie',t:'w'},{n:'تاج',k:'crown',t:'rx'},
 {n:'بادنة شعر',k:'band',t:'cs'},{n:'حلق',k:'ear',t:'pe'},{n:'سلسلة',k:'neck',t:'pe'},{n:'إيشارب',k:'scarf',t:'w'},{n:'شنطة كتف',k:'bag',t:'ef'},{n:'ساعة',k:'watch',t:'fs'},{n:'قبعة واسعة',k:'hat',t:'be'}];
const THEMES=[
 {n:'ملك وملكة',t:'rxe',cols:[5,10,3,15]},{n:'يوم على الشاطئ',t:'b',cols:[8,4,0,5]},{n:'سهرة الجمعة',t:'pe',cols:[1,10,11,15]},{n:'حفلة الحديقة',t:'ef',cols:[11,6,0,13]},
 {n:'نادي رياضي',t:'s',cols:[9,0,3,1]},{n:'خيال وأجنحة',t:'x',cols:[10,8,11,0]},{n:'شتاء بارد',t:'w',cols:[0,14,2,15]},{n:'أبيض وأسود',t:'fe',cols:[0,1,2]},
 {n:'فرعوني ذهبي',t:'rc',cols:[5,0,8,12]},{n:'ستايل الشارع',t:'cp',cols:[1,2,3,5]},{n:'عرس صيفي',t:'ef',cols:[0,13,11,5]},{n:'قوس قزح',t:'cx',cols:[3,4,5,6,9,10]}];
const MAXACC=3,DRESS_MS=200000,LOBBY_MS=15000,TURN_MS=10000,RES_MS=18000,MAXP=8;
const REW=[80,50,30];const int=(v,a,b,d)=>Number.isInteger(v)&&v>=a&&v<=b?v:d;
const arr=(v,n,max)=>(Array.isArray(v)?v:[]).map(x=>x|0).filter((x,i,a)=>x>=0&&x<n&&a.indexOf(x)===i).slice(0,max);
const naked=g=>({g:g|0,sk:3,top:-1,topc:0,bot:-1,botc:0,full:-1,fc:0,sh:-1,shc:0,hair:g?9:0,hc:1,acc:[],ac:5,nl:-1,ns:0});
function cleanFit(f,keep){f=f&&typeof f==='object'?f:{};const g=int(f.g,0,1,0);let hair=int(f.hair,-1,HAIRS.length-1,g?9:0);if(hair>=0&&HAIRS[hair].g!==g)hair=g?9:0;
 return{g,sk:int(f.sk,0,SKINS.length-1,3),top:int(f.top,-1,TOPS.length-1,-1),topc:int(f.topc,0,COLORS.length-1,0),bot:int(f.bot,-1,BOTTOMS.length-1,-1),botc:int(f.botc,0,COLORS.length-1,0),full:int(f.full,-1,FULLS.length-1,-1),fc:int(f.fc,0,COLORS.length-1,0),sh:int(f.sh,-1,SHOES.length-1,-1),shc:int(f.shc,0,COLORS.length-1,0),hair,hc:int(f.hc,0,HAIRC.length-1,1),acc:arr(f.acc,ACCS.length,MAXACC),ac:int(f.ac,0,COLORS.length-1,5),nl:int(f.nl,-1,COLORS.length-1,-1),ns:int(f.ns,0,3,0)}}
function hue(c){const h=c.slice(1).match(/../g).map(x=>parseInt(x,16)/255),mx=Math.max(...h),mn=Math.min(...h);if(mx-mn<.12)return mx>.7?'W':mx<.3?'K':'G';let hh;const d=mx-mn;if(mx===h[0])hh=((h[1]-h[2])/d+6)%6;else if(mx===h[1])hh=(h[2]-h[0])/d+2;else hh=(h[0]-h[1])/d+4;return 'H'+Math.floor(hh)}
function judge(f,th,j){const T=THEMES[th];const want=T.t;let sc=0,n=0;const hit=t=>{n++;let m=0;for(const c of t||'')if(want.indexOf(c)>=0)m++;return Math.min(1,m/1)};
 const parts=[];if(f.full>=0)parts.push(FULLS[f.full].t,FULLS[f.full].t);else{if(f.top>=0)parts.push(TOPS[f.top].t);if(f.bot>=0)parts.push(BOTTOMS[f.bot].t)}
 if(f.sh>=0)parts.push(SHOES[f.sh].t);if(f.hair>=0)parts.push(HAIRS[f.hair].t);for(const a of f.acc)parts.push(ACCS[a].t);
 for(const t of parts)sc+=hit(t);const tagScore=n?sc/n:0;
 const cs=f.full>=0?[f.fc]:[f.topc,f.botc].filter((_,i)=>(i?f.bot:f.top)>=0);let cm=0;for(const c of cs)if(T.cols.indexOf(c)>=0)cm++;const colScore=cs.length?cm/cs.length:0;
 const dressed=(f.full>=0||(f.top>=0&&f.bot>=0))?1:0,shod=f.sh>=0?1:0,hairOk=f.hair>=0?1:0;const comp=(dressed*.5+shod*.25+hairOk*.15+(f.acc.length?.1:0));
 const hs=new Set(cs.concat(f.acc.length?[f.ac]:[]).map(c=>hue(COLORS[c])));const harmony=hs.size<=3?1:hs.size===4?.6:.3;
 let s=1+tagScore*1.6+colScore*1.2+comp*1.3+harmony*.4;if(!dressed)s=Math.min(s,1.6);return Math.max(1,Math.min(5,Math.round((s+((j*37+f.topc*3+f.sh)%5-2)*.05)*10)/10))}
function Engine(rnd){this.rnd=rnd||Math.random;this.players={};this.events=[];this.seq=0;this.ph='lobby';this.until=Date.now()+LOBBY_MS;this.theme=-1;this.order=[];this.idx=0;this.turnAt=0;this.votes={};this.res=[];this.round=0;this.lobbyStart=0}
Engine.prototype.ev=function(to,text){this.events.push({s:++this.seq,to,text});if(this.events.length>10)this.events.shift()};
const seat=(slot)=>({x:-9+slot*2.6,z:-3.2});
Engine.prototype.add=function(id,name,now,saved,av){const used=Object.values(this.players).map(p=>p.slot);let slot=0;while(used.includes(slot))slot++;if(slot>=MAXP)return false;const sv=saved&&typeof saved==='object'?saved:{};const fit=cleanFit(sv.fit);
 this.players[id]={id,name:String(name||'لاعب').replace(/[<>&"']/g,'').slice(0,14)||'لاعب',slot,x:-5+slot*1.4,z:4,r:0,y:0,cash:Math.max(0,Math.min(1e9,sv.cash|0)),stars:Math.max(0,Math.min(1e9,sv.stars|0)),wins:Math.max(0,Math.min(1e6,sv.wins|0)),fit:this.ph==='dress'||this.ph==='lobby'?(this.ph==='dress'?naked(fit.g):fit):fit,pose:0};
 if(this.ph==='lobby'&&Object.keys(this.players).length===1)this.until=now+LOBBY_MS;return true};
Engine.prototype.remove=function(id){delete this.players[id];const i=this.order.indexOf(id);if(i>=0&&this.ph==='runway'){this.order.splice(i,1);if(i<this.idx)this.idx--;else if(i===this.idx)this.turnAt=0}};
Engine.prototype.start=function(now){this.round++;this.theme=Math.floor(this.rnd()*THEMES.length);this.ph='dress';this.until=now+DRESS_MS;this.votes={};this.res=[];for(const id in this.players){const p=this.players[id];p.fit=naked(p.fit.g);p.pose=0;p.x=-5+p.slot*1.4;p.z=4;this.ev(id,'الموضوع: '+THEMES[this.theme].n+' · عندك ٢٠٠ ثانية')}};
const WALK_MS=5500,Z0=-31,Z1=-15;
Engine.prototype.tick=function(now,dt){const ids=Object.keys(this.players);
 if(this.ph==='lobby'){if(!ids.length)this.until=now+LOBBY_MS;else if(now>=this.until)this.start(now)}
 else if(this.ph==='dress'){if(!ids.length)return;if(now>=this.until){this.order=ids.slice().sort(()=>this.rnd()-.5);this.idx=0;this.turnAt=0;this.ph='runway';this.until=0;for(const id of ids){const p=this.players[id];p.x=seat(p.slot).x;p.z=seat(p.slot).z;p.r=Math.PI}}}
 else if(this.ph==='runway'){if(this.idx>=this.order.length){this.finish(now);return}
  if(!this.turnAt)this.turnAt=now;const id=this.order[this.idx],p=this.players[id];if(!p){this.idx++;this.turnAt=0;return}const el=now-this.turnAt;
  if(el<WALK_MS){const k=el/WALK_MS;p.x=0;p.z=Z0+(Z1-Z0)*k;p.r=0;p.pose=0}else{p.z=Z1;p.pose=1;p.r=0}
  if(el>=TURN_MS){p.pose=0;p.x=seat(p.slot).x;p.z=seat(p.slot).z;p.r=Math.PI;this.idx++;this.turnAt=0}}
 else if(this.ph==='results'){if(now>=this.until){this.ph='lobby';this.until=now+LOBBY_MS;this.theme=-1;this.res=[];for(const id of ids){const p=this.players[id];p.x=-5+p.slot*1.4;p.z=4;p.r=0}}}};
Engine.prototype.finish=function(now){const out=[];const live=this.order.filter(o=>this.players[o]);const solo=live.length<=1;for(const id of live){const p=this.players[id];const v=this.votes[id]||{};const vs=Object.values(v);let sc,virt=false;if(solo){const js=[0,1,2].map(j=>judge(p.fit,this.theme,j));sc=js.reduce((x,y)=>x+y,0)/3;virt=true}else sc=vs.length?vs.reduce((x,y)=>x+y,0)/vs.length:0;out.push({id,n:p.name,sc:Math.round(sc*100)/100,v:vs.length,virt,novotes:!solo&&!vs.length})}
 out.sort((x,y)=>y.sc-x.sc);out.forEach((r,i)=>{r.rank=i>0&&r.sc===out[i-1].sc?out[i-1].rank:i+1});out.forEach(r=>{r.tie=out.filter(o=>o.rank===r.rank).length>1;const p=this.players[r.id];const rw=REW[r.rank-1]||10;r.cash=rw;if(p){p.cash+=rw;p.stars+=Math.round(r.sc*10);if(r.rank===1)p.wins++;this.ev(p.id,'مركزك '+r.rank+(r.tie?' (تعادل)':'')+' · +'+rw+' ج')}});
 this.res=out;this.ph='results';this.until=now+RES_MS;const ids=Object.keys(this.players);const top=out.slice(0,3);top.forEach((r,i)=>{const p=this.players[r.id];if(p){p.x=[0,-2.6,2.6][i];p.z=-13.2;p.r=0;p.pose=i===0?1:0}});ids.forEach(id=>{if(!top.some(r=>r.id===id)){const p=this.players[id];p.pose=0;p.x=-8+p.slot*2.2;p.z=-5;p.r=Math.PI}})};
Engine.prototype.handle=function(id,m,now){const p=this.players[id];if(!p||!m)return;
 if(m.t==='pos'){if(this.ph==='runway'||this.ph==='results')return;if(Number.isFinite(m.x)&&Number.isFinite(m.z)){const dress=this.ph==='dress';p.x=Math.max(-8,Math.min(8,m.x));p.z=Math.max(-1,Math.min(10,m.z));p.r=Number.isFinite(m.r)?m.r:0;p.y=Number.isFinite(m.y)?Math.max(0,Math.min(3,m.y)):0}return}
 if(m.t==='fit'){if(this.ph!=='dress')return this.ev(id,'الملابس بتتغير وقت التجهيز بس');const f=cleanFit(m.f);if(f.g!==p.fit.g){p.fit=naked(f.g);return}p.fit=f;return}
 if(m.t==='strip'){if(this.ph!=='dress')return;{const o=p.fit;p.fit=naked(o.g);p.fit.nl=o.nl;p.fit.ns=o.ns;p.fit.sk=o.sk}return}
 if(m.t==='vote'){if(this.ph!=='runway')return;const tid=this.order[this.idx];if(!tid||tid===id||!this.turnAt)return;const s=int(m.s,1,5,0);if(!s)return;(this.votes[tid]=this.votes[tid]||{})[id]=s;return}
 if(m.t==='skip'){if(this.ph==='lobby'&&Object.keys(this.players).length>=1&&id==='host')this.until=now}};
Engine.prototype.snapshot=function(now){const pl={};for(const id in this.players){const p=this.players[id];pl[id]={s:p.slot,x:Math.round(p.x*100)/100,z:Math.round(p.z*100)/100,r:Math.round(p.r*100)/100,y:Math.round((p.y||0)*10)/10,n:p.name,fit:p.fit,cash:p.cash,stars:p.stars,wins:p.wins,pose:p.pose}}
 const cur=this.ph==='runway'?this.order[this.idx]||'':'';const myv={};for(const t in this.votes){for(const v in this.votes[t])(myv[v]=myv[v]||{})[t]=this.votes[t][v]}
 return{t:'snap',ph:this.ph,left:Math.max(0,(this.until||now)-now),theme:this.theme,round:this.round,order:this.order,cur,tel:this.turnAt?now-this.turnAt:0,myv,res:this.res,pl,ev:this.events.slice(-6)}};
Engine.prototype.import=function(s,now){this.players={};for(const id in s.pl){const q=s.pl[id];if(!q||!Number.isInteger(q.s)||q.s<0||q.s>=MAXP)continue;this.players[id]={id,name:String(q.n||'لاعب').replace(/[<>&"']/g,'').slice(0,14)||'لاعب',slot:q.s,x:+q.x||0,z:+q.z||0,r:+q.r||0,y:0,cash:Math.max(0,q.cash|0),stars:Math.max(0,q.stars|0),wins:Math.max(0,q.wins|0),fit:cleanFit(q.fit),pose:q.pose?1:0}}
 this.ph=['lobby','dress','runway','results'].includes(s.ph)?s.ph:'lobby';this.until=now+Math.max(1000,Math.min(DRESS_MS,s.left|0));this.theme=int(s.theme,-1,THEMES.length-1,-1);if(this.ph!=='lobby'&&this.theme<0)this.theme=0;this.round=s.round|0;this.order=(s.order||[]).filter(i=>this.players[i]);this.idx=Math.max(0,this.order.indexOf(s.cur));if(this.ph==='runway'){this.turnAt=now-Math.max(0,Math.min(TURN_MS-500,s.tel|0));this.until=0;if(s.cur&&!this.players[s.cur]){this.turnAt=0}}else this.turnAt=0;
 this.votes={};for(const v in s.myv||{})for(const t in s.myv[v])if(this.players[v]&&this.players[t])(this.votes[t]=this.votes[t]||{})[v]=int(s.myv[v][t],1,5,3);this.res=Array.isArray(s.res)?s.res.slice(0,MAXP):[];this.events=[];this.seq=0};
root.Dti={COLORS,SKINS,HAIRC,TOPS,BOTTOMS,FULLS,SHOES,HAIRS,ACCS,THEMES,MAXACC,DRESS_MS,TURN_MS,MAXP,WALK_MS,Z0,Z1,naked,cleanFit,judge,Engine,seat};if(typeof module!=='undefined')module.exports=root.Dti;
})(typeof window!=='undefined'?window:globalThis);
