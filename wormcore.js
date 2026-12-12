'use strict';
/* Worm core: arena, food, growth, collision, respawn, bots. Pure and testable, no rendering. */
(function(root){
const A=21, SPEED=6.6, TURN=3.2, SEG=.44, HEAD_R=.42, BASE=7, GROW=3, MAXSEG=90, FOODN=100, SKIN=6, BOTS=5;
function rng(seed){let s=(seed>>>0)||1;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function angDiff(a,b){let d=a-b;while(d>Math.PI)d-=6.283185307;while(d<-Math.PI)d+=6.283185307;return d}
function newFood(r){return{x:(r()*2-1)*(A-2),z:(r()*2-1)*(A-2)}}
function freeSpot(s,r){
  for(let k=0;k<24;k++){
    const x=(r()*2-1)*(A-4), z=(r()*2-1)*(A-4);
    let ok=true;
    for(const w of s.worms){if(Math.hypot(w.x-x,w.z-z)<3.2){ok=false;break}}
    if(ok)return{x:x,z:z};
  }
  return{x:0,z:0};
}
function makeWorm(id,bot,x,z,ang,n){
  const b=[];for(let i=0;i<n;i++)b.push({x:x-Math.cos(ang)*i*SEG,z:z-Math.sin(ang)*i*SEG});
  return{id:id,bot:!!bot,x:x,z:z,ang:ang,body:b,score:0,alive:true,wob:Math.random()*6.283};
}
function newState(seed,opts){
  opts=opts||{};
  const r=rng(seed||7), nb=opts.bots===undefined?BOTS:opts.bots;
  const s={worms:[],food:[],ev:[],t:0,best:0,deaths:0,eaten:0,rank:0,alive:0};
  const p=makeWorm('me',false,0,0,r()*6.283,BASE); s.worms.push(p);
  for(let i=0;i<nb;i++){const sp=freeSpot(s,r); s.worms.push(makeWorm('b'+i,true,sp.x,sp.z,r()*6.283,BASE+Math.floor(r()*4)))}
  for(let i=0;i<FOODN;i++)s.food.push(newFood(r));
  return s;
}
function grow(w,n){for(let k=0;k<n;k++){if(w.body.length>=MAXSEG)return;const t=w.body[w.body.length-1];w.body.push({x:t.x,z:t.z})}}
function place(s,w,n){
  const sp=freeSpot(s,Math.random);
  const a=Math.random()*6.283, b=[];
  for(let i=0;i<n;i++)b.push({x:sp.x-Math.cos(a)*i*SEG,z:sp.z-Math.sin(a)*i*SEG});
  w.x=sp.x; w.z=sp.z; w.ang=a; w.body=b; w.alive=true; w.score=0;
}
function botTurn(s,w,dt){
  let best=null,bd=1e9;
  for(const f of s.food){const dx=f.x-w.x,dz=f.z-w.z,d=dx*dx+dz*dz;if(d<bd){bd=d;best=f}}
  let target=best?Math.atan2(best.z-w.z,best.x-w.x):w.ang;
  const m=4.5;
  if(w.x>A-m&&Math.cos(w.ang)>0)target=Math.PI;
  else if(w.x<-A+m&&Math.cos(w.ang)<0)target=0;
  else if(w.z>A-m&&Math.sin(w.ang)>0)target=-Math.PI/2;
  else if(w.z<-A+m&&Math.sin(w.ang)<0)target=Math.PI/2;
  w.wob+=dt*2.2;
  target+=Math.sin(w.wob)*.35;
  for(let i=SKIN;i<w.body.length;i++){const c=w.body[i],dx=c.x-w.x,dz=c.z-w.z,d=Math.hypot(dx,dz);
    if(d<2.6&&(dx*Math.cos(w.ang)+dz*Math.sin(w.ang))>0){target=w.ang+1.4;break}}
  for(const o of s.worms){if(o===w||!o.alive)continue;
    const dx=o.x-w.x,dz=o.z-w.z,d=Math.hypot(dx,dz);
    if(d<3.4&&(dx*Math.cos(w.ang)+dz*Math.sin(w.ang))>0){target=w.ang+1.6;break}}
  const d=angDiff(target,w.ang);
  return clamp(d*3,-1,1);
}
function moveWorm(s,w,dt,turn){
  w.ang+=turn*TURN*dt;
  w.x+=Math.cos(w.ang)*SPEED*dt; w.z+=Math.sin(w.ang)*SPEED*dt;
  w.body[0].x=w.x; w.body[0].z=w.z;
  for(let i=1;i<w.body.length;i++){const p=w.body[i-1],c=w.body[i],dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz)||1;
    if(d>SEG){const t=(d-SEG)/d;c.x+=dx*t;c.z+=dz*t}}
  for(let i=s.food.length-1;i>=0;i--){const f=s.food[i];
    if(Math.hypot(f.x-w.x,f.z-w.z)<HEAD_R+.42){s.food.splice(i,1);grow(w,GROW);w.score++;if(w.id==='me')s.eaten++;s.ev.push({e:'eat',id:w.id})}}
  while(s.food.length<FOODN)s.food.push(newFood(Math.random));
  if(Math.abs(w.x)>A-HEAD_R||Math.abs(w.z)>A-HEAD_R)return kill(s,w,'wall');
  for(const o of s.worms){
    if(!o.alive)continue;
    const start=(o===w)?SKIN:2;
    for(let i=start;i<o.body.length;i++){const c=o.body[i];
      if(Math.hypot(c.x-w.x,c.z-w.z)<HEAD_R+.14){
        if(o!==w){grow(o,2);o.score++;if(o.id==='me')s.eaten++}
        return kill(s,w,'bite',o);
      }}
  }
  return true;
}
function kill(s,w,why,by){
  w.alive=false; s.ev.push({e:'die',id:w.id,why:why,by:by?by.id:''});
  if(w.id==='me'){s.best=Math.max(s.best,w.score);s.deaths++}
  w.score=0; place(s,w,BASE);
  return false;
}
function step(s,inp,dt){
  const turnP=clamp((inp&&inp.turn)||0,-1,1);
  s.t+=dt; s.ev.length=0;
  for(const w of s.worms){
    if(!w.alive)continue;
    const t=w.bot?botTurn(s,w,dt):turnP;
    moveWorm(s,w,dt,t);
  }
  let alive=0,best=null;
  for(const w of s.worms){if(w.alive)alive++; if(!best||w.body.length>best.body.length)best=w}
  s.alive=alive;
  const me=s.worms[0];
  s.rank=1+best&&0;
  let r=1; for(const w of s.worms){if(w!==me&&w.alive&&w.body.length>me.body.length)r++}
  s.rank=r;
  return s;
}
root.WORM={A:A,SPEED:SPEED,TURN:TURN,SEG:SEG,HEAD_R:HEAD_R,BASE:BASE,GROW:GROW,MAXSEG:MAXSEG,FOODN:FOODN,BOTS:BOTS,newState:newState,step:step,makeWorm:makeWorm,rng:rng};
if(typeof module!=='undefined')module.exports=root.WORM;
})(typeof window!=='undefined'?window:globalThis);
