'use strict';
/* Keyboard parkour core: level + physics (pure, testable). Original design, no Roblox assets. */
(function(root){
const G=30,JUMP=11.5,R=.4,H=1.8,STEP=.45,FALLY=-14,COYOTE=.12,BUF=.12,MAXLVL=24;
const speedAt=l=>7+.5*Math.min(MAXLVL,Math.max(0,l|0)),lvlCost=l=>30+6*l;
const LET='QWERTYUIOPASDFGHJKLZXCVBNM';
const STAGES=[
 {name:'مرحلة ١ · كيبورد وردي',theme:1,gap:4,belt:2,dy:.4},
 {name:'مرحلة ٢ · شوكولاتة',theme:2,gap:6,belt:3,dy:.4},
 {name:'مرحلة ٣ · حلوى',theme:3,gap:7.5,belt:4,dy:-.4},
 {name:'مرحلة ٤ · سما الليل',theme:4,gap:10,belt:5,dy:.5},
 {name:'مرحلة ٥ · البرج',theme:6,gap:12,belt:6,dy:-.4},
 {name:'مرحلة ٦ · حيطة وردي وحلويات',theme:1,gap:8,belt:3,dy:.4,kind:'wall'},
 {name:'مرحلة ٧ · كوبري قوس قزح',theme:8,gap:5,belt:3,dy:.4,kind:'bridge'},
 {name:'مرحلة ٨ · المتاهة',theme:4,gap:4,belt:3,dy:0,kind:'maze'},
 {name:'مرحلة ٩ · سلالم الحلوى',theme:3,gap:2,belt:3,dy:0,kind:'stairs'},
 {name:'مرحلة ١٠ · بوابات السرعة',theme:5,gap:3,belt:2,dy:-.4,kind:'gates'}];
const reward=i=>40*i,upCost=l=>100+60*l;
function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function buildLevel(){const B=[],checks=[],tread=[];let z=0,y=0,k=0;
 const add=(cx,cz,w,d,top,type,theme,extra)=>{const b=Object.assign({x0:cx-w/2,x1:cx+w/2,z0:cz-d/2,z1:cz+d/2,top,th:2.2,type,theme,ch:LET[(k++)%26],cx,cz,w,d},extra||{});B.push(b);return b};
 // start hall: big keys
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)add(-3+j*6,2-i*6.1,5.9,6,0,'key',0);
 checks.push({x:0,y:0,z:1});
 {const t=add(-10,-3,8,12,0,'tread',5);tread.push(t)}
 z=-16.6;
 STAGES.forEach((S,si)=>{
  // field A, field B, belt, gap, field C, checkpoint
  if(S.kind==='bridge'){
   add(0,z-10,11,20,y,'key',S.theme,{stage:si,field:1});z-=20;z-=3;y=Math.max(0,Math.min(4,y+S.dy));
   add(0,z-14,3.4,28,y,'key',S.theme,{stage:si,field:1,bridge:1});z-=28;z-=S.gap;
   add(0,z-7,3.4,14,y,'belt',8,{stage:si,mult:S.belt});z-=14.4;z-=S.gap;
   add(0,z-14,3.4,28,y,'key',S.theme,{stage:si,field:1,bridge:1});z-=28;z-=3;
   add(0,z-9,11,18,y,'key',S.theme,{stage:si,field:1});z-=18;z-=3}
  else if(S.kind==='maze'){
   add(0,z-8,11,16,y,'key',S.theme,{stage:si,field:1});z-=16;z-=3;
   const f=add(0,z-20,11,40,y,'key',S.theme,{stage:si,field:1});
   [-30,-22,-14,-6].forEach((q,i)=>add(i%2?1.5:-1.5,f.cz+q+20,8,1.2,y+4,'wall',S.theme,{stage:si,th:4}));
   z-=40;z-=3;add(0,z-5,5,10,y,'belt',8,{stage:si,mult:S.belt});z-=10.4;z-=S.gap;
   add(0,z-9,11,18,y,'key',S.theme,{stage:si,field:1});z-=18;z-=3}
  else if(S.kind==='stairs'){
   add(0,z-8,11,16,y,'key',S.theme,{stage:si,field:1});z-=16;z-=2;
   for(let i=1;i<=4;i++){y+=1;add(0,z-4,7,8,y,'key',S.theme,{stage:si,field:1});z-=8;z-=1.5}
   z-=1;add(0,z-9,11,18,y,'key',S.theme,{stage:si,field:1});z-=18;z-=3}
  else if(S.kind==='gates'){
   add(0,z-8,11,16,y,'key',S.theme,{stage:si,field:1});z-=16;z-=2;y=Math.max(0,Math.min(4,y+S.dy));
   [2,4,6,8,10].forEach(m=>{add(0,z-5,5,10,y,'belt',8,{stage:si,mult:m,gate:1});z-=10.4;if(m<10)z-=S.gap});
   add(0,z-14,11,28,y,'key',S.theme,{stage:si,field:1});z-=28;z-=3}
  else{
  const fA=add(0,z-12,11,24,y,'key',S.theme,{stage:si,field:1});z-=24;
  if(S.kind==='wall')for(const q of[7,0])add(0,fA.cz+q,11,1.2,y+1,'wall',S.theme,{stage:si,th:1});
  z-=2;y=Math.max(0,Math.min(4,y+S.dy));
  const fB=add(0,z-10,9,20,y,'key',S.theme,{stage:si,field:1});z-=20;
  if(S.kind==='wall')for(const q of[6,-1])add(0,fB.cz+q,9,1.2,y+1,'wall',S.theme,{stage:si,th:1});
  add(0,z-9,5,18,y,'belt',8,{stage:si,mult:S.belt});z-=18.4;
  z-=S.gap;
  const fC=add(0,z-10,11,20,y,'key',S.theme,{stage:si,field:1});z-=20;
  if(S.kind==='wall')for(const q of[6,-1])add(0,fC.cz+q,11,1.2,y+1,'wall',S.theme,{stage:si,th:1});
  z-=3}
  const last=si===STAGES.length-1;
  const cp=add(0,z-3.5,7,7,y,last?'goal':'check',S.theme,{stage:si,cp:si+1});z-=7;checks.push({x:0,y:y,z:cp.cz});
  if(!last){const t=add(-7,cp.cz,7,10,y,'tread',5,{stage:si});tread.push(t)}
  z-=2});
 return{boxes:B,checks,tread}}
const LEVEL=buildLevel();
function newState(saved){const s=saved&&typeof saved==='object'?saved:{};const lvl=Math.max(0,Math.min(MAXLVL,s.lvl|0));return{x:0,y:0,z:1,vy:0,gr:true,coy:0,buf:0,lvl,prog:Math.max(0,Math.min(lvlCost(lvl),+s.prog||0)),ck:Math.max(0,Math.min(LEVEL.checks.length-1,s.ck|0)),best:Math.max(0,s.best|0),won:false,falls:0,ev:[],onT:false,run:0,boost:0,cash:Math.max(0,Math.min(1e9,s.cash|0)),pend:Math.max(0,Math.min(1e9,s.pend|0)),done:0}}
function toStart(s){const c=LEVEL.checks[0];s.x=c.x;s.y=c.y;s.z=c.z;s.vy=0;s.gr=true;s.boost=0}
function respawn(s){// death: back to stage 1, uncollected money is lost
 const lost=s.pend;s.pend=0;s.ck=0;s.won=false;s.done=0;toStart(s);s.falls++;s.ev.push(lost>0?'وقعت! رجعت للمرحلة ١ وضاعت '+lost+' فلوس':'وقعت! رجعت للمرحلة ١')}
function toCheck(s){const c=LEVEL.checks[s.ck];s.x=c.x;s.y=c.y;s.z=c.z;s.vy=0;s.gr=true;s.boost=0}
function collect(s){if(s.pend<=0&&!s.won)return 0;const g=s.pend;s.cash+=g;s.pend=0;s.ck=0;s.won=false;s.done=0;toStart(s);s.ev.push('استلمت '+g+' فلوس ورجعت للمرحلة ١');return g}
function upgrade(s){if(s.lvl>=MAXLVL)return 'max';const c=upCost(s.lvl);if(s.cash<c)return c;s.cash-=c;s.lvl++;s.prog=0;s.ev.push('اترقى السير! مستوى '+s.lvl);return 0}
function hitXZ(b,x,z,r){return x+r>b.x0&&x-r<b.x1&&z+r>b.z0&&z-r<b.z1}
function step(s,inp,dt){// inp {mx,mz in -1..1 world dir, jump:bool(pressed event)}
 const sp=speedAt(s.lvl);s.ev.length=0;let mx=inp.mx||0,mz=inp.mz||0;const m=Math.hypot(mx,mz);if(m>1){mx/=m;mz/=m}
 if(inp.jump)s.buf=BUF;else s.buf=Math.max(0,s.buf-dt);
 // treadmill: if standing on tread, forward motion is cancelled and counted
 let tb=null;if(s.gr)for(const b of LEVEL.boxes)if(b.type==='tread'&&Math.abs(s.y-b.top)<.05&&hitXZ(b,s.x,s.z,0)){tb=b;break}
 s.onT=!!tb;let dx=mx*sp*dt,dz=mz*sp*dt;
 if(tb){const run=Math.hypot(mx,mz)*sp*dt;if(run>0){s.prog+=run;s.run+=run;let up=false;while(s.prog>=lvlCost(s.lvl)&&s.lvl<MAXLVL){s.prog-=lvlCost(s.lvl);s.lvl++;up=true}if(s.lvl>=MAXLVL)s.prog=0;if(up)s.ev.push('زادت سرعتك! مستوى '+s.lvl)}dz=0}
 // belt lanes carry you forward; leaving one in the air keeps a fading push
 let bb=null;if(s.gr)for(const b of LEVEL.boxes)if(b.type==='belt'&&Math.abs(s.y-b.top)<.05&&hitXZ(b,s.x,s.z,0)){bb=b;break}
 if(bb){s.boost=5*bb.mult;dz-=s.boost*dt;s.onB=bb.mult}else{s.onB=0;if(s.gr)s.boost=0;else if(s.boost>0){dz-=s.boost*dt;s.boost=Math.max(0,s.boost-s.boost*2.6*dt-1*dt)}}
 // horizontal move with side collision per axis
 const blk=(nx,nz)=>{for(const b of LEVEL.boxes){if(!hitXZ(b,nx,nz,R))continue;if(s.y<b.top-STEP&&s.y+H>b.top-b.th)return true}return false};
 if(dx&&!blk(s.x+dx,s.z))s.x+=dx;if(dz&&!blk(s.x,s.z+dz))s.z+=dz;
 // vertical
 if(s.gr){s.coy=COYOTE}else s.coy=Math.max(0,s.coy-dt);
 if(s.buf>0&&s.coy>0){s.vy=JUMP;s.gr=false;s.coy=0;s.buf=0;s.ev.push('jump')}
 const py=s.y;s.vy-=G*dt;s.y+=s.vy*dt;let landed=false;
 if(s.vy<=0){let best=-1e9;for(const b of LEVEL.boxes){if(!hitXZ(b,s.x,s.z,R*.7))continue;if(py>=b.top-.02&&s.y<=b.top&&b.top>best)best=b.top}if(best>-1e9){s.y=best;s.vy=0;landed=true}}
 else{for(const b of LEVEL.boxes){if(!hitXZ(b,s.x,s.z,R*.7))continue;const bot=b.top-b.th;if(py+H<=bot+.02&&s.y+H>bot){s.y=bot-H;s.vy=0}}}
 if(landed){s.gr=true}else if(s.gr){// walked off an edge?
  let sup=false;for(const b of LEVEL.boxes)if(hitXZ(b,s.x,s.z,R*.7)&&Math.abs(s.y-b.top)<.05){sup=true;break}if(!sup)s.gr=false;else{s.vy=0}}
 // checkpoint / goal
 if(s.gr)for(const b of LEVEL.boxes)if((b.type==='check'||b.type==='goal')&&Math.abs(s.y-b.top)<.05&&hitXZ(b,s.x,s.z,0)){const i=b.cp;if(i>s.ck){s.ck=i;s.best=Math.max(s.best,i);const rw=reward(i);s.pend+=rw;s.done=i;s.ev.push('خلصت المرحلة! +'+rw+' فلوس')}if(b.type==='goal'&&!s.won){s.won=true;s.done=i;s.ev.push('وصلت للنهاية!')}}
 if(s.y<FALLY)respawn(s);return s}
root.KB={G,JUMP,R,H,FALLY,MAXLVL,speedAt,lvlCost,LEVEL,STAGES,newState,step,respawn,reward,upCost,collect,upgrade,toCheck,toStart,saveOf:s=>({lvl:s.lvl,prog:Math.round(s.prog*10)/10,ck:s.ck,best:s.best,cash:s.cash,pend:s.pend})};
if(typeof module!=='undefined')module.exports=root.KB;
})(typeof window!=='undefined'?window:globalThis);
