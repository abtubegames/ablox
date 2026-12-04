'use strict';
/* 3D long-path world for the egg map (original models, no Roblox assets). Extends Collect3D.Game. */
(function(){
const {Game}=Collect3D;const {BELTS,BELTX,BELTZ0,BELTZ1,BELTW,BASESPD,ZONES,ZLEN,Z0,HW,SAFE,ENDZ,ANIMALS,CFG,TIERS,HATCH,NINC,baseCenter,incPos,petPos}=window.EggRun;const TIERCOL=Collect3D.TIERCOL;
const lam=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);return o};
const sph=(r,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=mesh(new THREE.SphereGeometry(r,10,8),m,x,y,z);o.scale.set(sx,sy,sz);return o};
const box=(w,h,d,m,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
const cone=(r,h,m,x,y,z)=>mesh(new THREE.ConeGeometry(r,h,8),m,x,y,z);
const FLOOR=[['#e9b949','#d7a53a'],['#5fae5a','#4f9a4b'],['#e6c27a','#d4ad60'],['#8a7a6a','#76675a'],['#b85a3a','#9f4a2e'],['#6a4aa8','#573a90']];
const ACC=['#7ad06a','#2fe08a','#ffb42a','#c7a27a','#ff5a2a','#c58bff'],BODY=['#f4f4f0','#e8803a','#e0b050','#7a5a3a','#3a8a4a','#ff8a2a'];
const cache={};
function label(text,sub,color){const key=text+'|'+sub+'|'+color;if(cache[key])return cache[key].clone();const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.fillStyle='rgba(8,18,14,.72)';g.fillRect(4,4,248,88);g.textAlign='center';g.fillStyle=color||'#fff';g.font='bold 34px Tahoma,Arial,sans-serif';g.fillText(text,128,44,236);g.fillStyle='#ffe08a';g.font='bold 28px Tahoma,Arial,sans-serif';g.fillText(sub||'',128,80,236);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:true,transparent:true}));s.scale.set(2.6,.98,1);s.userData.isLabel=true;cache[key]=s;return s.clone()}
function makeEgg(z){const g=new THREE.Group(),col=['#f1e7cf','#8fe0a0','#ffd27a','#c7a27a','#ff9a5a','#c58bff'][z];g.add(sph(.55,lam(col,z>=4?{emissive:ACC[z],emissiveIntensity:.5}:{}),0,.75,0,1,1.3,1));const sp=lam(ACC[z]);for(let i=0;i<6+z;i++){const a=i*2.4,y=.4+(i%4)*.3,q=.52*Math.sqrt(Math.max(.1,1-Math.pow((y-.75)/.7,2)));g.add(sph(.09,sp,Math.cos(a)*q,y,Math.sin(a)*q))}return g}
function makeAnimal(z){const g=new THREE.Group(),c=lam(BODY[z]),d=lam('#101418'),w=lam('#fff'),acc=lam(ACC[z],{emissive:ACC[z],emissiveIntensity:z>=4?.6:.15});
 const body=new THREE.Group();g.add(body);
 body.add(sph(.9,c,0,.95,0,1,.9,1.25));body.add(sph(.55,c,0,1.35,1.05));
 for(const s of[-1,1]){body.add(sph(.1,w,s*.25,1.5,1.5));body.add(sph(.05,d,s*.25,1.5,1.58));body.add(sph(.28,c,s*.65,.4,.6,1,1.4,1));body.add(sph(.28,c,s*.65,.4,-.6,1,1.4,1))}
 if(z===0)for(const s of[-1,1])body.add(box(.16,.9,.2,c,s*.22,2.0,.95));
 else if(z===1){for(const s of[-1,1])body.add(cone(.2,.5,c,s*.3,1.8,.95));body.add(sph(.4,lam('#fff'),0,.7,-1.3,.8,.8,1.6))}
 else if(z===2){body.add(sph(.75,lam('#8a5a20'),0,1.35,1.0,1,1,.6));body.add(sph(.2,d,0,1.2,1.62))}
 else if(z===3){for(const s of[-1,1])body.add(sph(.2,c,s*.38,1.78,.9))}
 else if(z===4){for(const s of[-1,1]){body.add(cone(.14,.7,acc,s*.25,1.95,.9));body.add(box(1.4,.06,.9,acc,s*1.1,1.5,-.1)).rotation.z=s*.35}for(let i=0;i<4;i++)body.add(cone(.16,.4,acc,0,1.9-i*.2,-.6-i*.35)).rotation.x=-1.3}
 else{for(const s of[-1,1])body.add(box(1.6,.06,1.1,acc,s*1.3,1.6,-.1)).rotation.z=s*.4;g.add(mesh(new THREE.TorusGeometry(1.6,.05,6,24),acc,0,.08,0)).rotation.x=Math.PI/2}
 g.userData.body=body;g.scale.setScalar(1.25+z*.25);g.userData.h=2.5*(1.25+z*.25);return g}
function checker(a,b,rx,rz){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle=a;g.fillRect(0,0,64,64);g.fillStyle=b;g.fillRect(0,0,32,32);g.fillRect(32,32,32,32);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,rz);t.magFilter=THREE.NearestFilter;return t}
function EggGame(host,opts){Game.call(this,host,opts);this.an={};this.eggs={};this.pets={};this.sig={};this.scene.fog.near=60;this.scene.fog.far=135}
EggGame.prototype=Object.create(Game.prototype);
EggGame.prototype.clampPos=function(){this.pos.x=Math.max(-HW+.8,Math.min(HW-.8,this.pos.x));this.pos.z=Math.max(ENDZ+1,Math.min(6,this.pos.z));
 const now=performance.now(),dt=Math.min(.1,(now-(this._tt||now))/1000);this._tt=now;const lz=this._lz;this._lz=this.pos.z;
 const me=this.snap&&this.snap.pl[this.me];if(!me||lz===undefined)return;
 const k=BELTX.findIndex(x=>Math.abs(this.pos.x-x)<BELTW/2);if(k<0||this.pos.z>BELTZ1||this.pos.z<BELTZ0||k>=me.bl||this.jy>.05){this.onBelt=-1;return}
 if(this.pos.z<lz-1e-4){this.pos.z=lz;this._lz=lz;this.onBelt=k;this.beltT=now;const B=BELTS[k],cur=Math.max(this.spBonus||0,me.sp||0);if(cur<B.cap){this.spBonus=Math.min(B.cap,cur+B.rate*dt);if(now-(this._spSent||0)>900){this._spSent=now;if(this.opts.onSpd)this.opts.onSpd(this.spBonus)}}}};
EggGame.prototype.build=function(){const S=this.scene;this.nests={};S.background=new THREE.Color('#7ec8ee');
 const len=-ENDZ+14;
 const out=mesh(new THREE.PlaneGeometry(200,len+120),lam('#3f7f45'),0,-.02,(ENDZ+6)/2);out.rotation.x=-Math.PI/2;S.add(out);
 const hl=6+Z0,st=mesh(new THREE.PlaneGeometry(HW*2,hl),lam('#78c488'),0,0,(6-Z0)/2);st.rotation.x=-Math.PI/2;S.add(st);S.add(box(HW*2,.05,.6,lam('#fff'),0,.04,SAFE));
 this.bases=[];const HUE=['#e0594a','#4a8ce0','#e0b13a','#8a5ae0','#3ac0a0','#e07ab0'];
 for(let s=0;s<6;s++){const b=baseCenter(s);S.add(box(10,.12,11,lam(HUE[s]),b.x,.06,b.z));S.add(box(9.4,.14,10.4,lam('#e8dfc0'),b.x,.08,b.z));for(let k=0;k<NINC;k++){const q=incPos(s,k);S.add(mesh(new THREE.CylinderGeometry(1.1,1.2,.4,14),lam('#8a6a45'),q.x,.3,q.z))}
  const sg=label('قاعدة '+(s+1),'',HUE[s]);sg.position.set(b.x,3.4,b.z-5.8);S.add(sg);this.bases.push({sign:sg,name:''})}
 for(let z=0;z<ZONES.length;z++){const zz=-(Z0+ZLEN*z)-ZLEN/2,f=mesh(new THREE.PlaneGeometry(HW*2,ZLEN),new THREE.MeshLambertMaterial({map:checker(FLOOR[z][0],FLOOR[z][1],HW/2,ZLEN/4)}),0,0,zz);f.rotation.x=-Math.PI/2;S.add(f);
  S.add(box(1,.4,ZLEN,lam(ACC[z],{emissive:ACC[z],emissiveIntensity:.4}),-HW-.5,5.1,zz));S.add(box(1,.4,ZLEN,lam(ACC[z],{emissive:ACC[z],emissiveIntensity:.4}),HW+.5,5.1,zz));
  const gz=-(Z0+ZLEN*z);for(const s of[-1,1])S.add(box(1.2,7,1.2,lam(ACC[z]),s*(HW-.2),3.5,gz));S.add(box(HW*2,.9,1.2,lam(ACC[z],{emissive:ACC[z],emissiveIntensity:.35}),0,7,gz));
  {const L=label(ZONES[z].name,ZONES[z].animal+' · بيض '+ZONES[z].value+' ج',ACC[z]);L.scale.set(4,1.5,1);L.position.set(0,8.6,gz);S.add(L)}
  for(let i=0;i<5;i++){const x=(i%2?1:-1)*(HW-2-(i*1.3)%3),pz=gz-8-i*10;S.add(z%2?cone(1.4,3+z*.3,lam(ACC[z]),x,1.6,pz):box(1.8,1.6+z*.2,1.8,lam(ACC[z]),x,.8,pz))}}
 for(const s of[-1,1])S.add(box(1,5,len,lam('#2a2430'),s*(HW+.5),2.5,(ENDZ+6)/2));S.add(box(HW*2+2,5,1,lam('#2a2430'),0,2.5,ENDZ-.5));
 for(const a of ANIMALS){S.add(mesh(new THREE.CylinderGeometry(1.1,1.2,.4,14),lam('#6b5a48'),a.nx,.2,a.nz));const e=makeEgg(a.zone);e.position.set(a.ex,.5,a.ez);e.userData.base=.5;S.add(e);this.nests[a.id]=e}
 this.belts=[];const cv=document.createElement('canvas');cv.width=64;cv.height=128;{const g=cv.getContext('2d');g.fillStyle='#2b2f38';g.fillRect(0,0,64,128);g.fillStyle='#ffcf3a';for(let i=0;i<2;i++){const y=i*64;g.beginPath();g.moveTo(8,y+44);g.lineTo(32,y+16);g.lineTo(56,y+44);g.lineTo(56,y+58);g.lineTo(32,y+30);g.lineTo(8,y+58);g.closePath();g.fill()}}
 for(let k=0;k<BELTS.length;k++){const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,3);const B=BELTS[k],len=BELTZ1-BELTZ0,cz=(BELTZ1+BELTZ0)/2;const belt=mesh(new THREE.PlaneGeometry(BELTW-.6,len),new THREE.MeshLambertMaterial({map:t}),BELTX[k],.16,cz);belt.rotation.x=-Math.PI/2;S.add(belt);
  const rail=ACC[Math.min(5,k+1)];for(const sx of[-1,1])S.add(box(.3,.3,len,lam(rail,{emissive:rail,emissiveIntensity:.35}),BELTX[k]+sx*(BELTW/2-.15),.2,cz));
  const lock=box(BELTW-.6,.5,len,lam('#b8333a',{transparent:true,opacity:.55}),BELTX[k],.4,cz);S.add(lock);
  const L=label(B.name,B.cost?B.cost+' ج':'مجاني','#ffe08a');L.scale.set(4.2,1.6,1);L.position.set(BELTX[k],2.4,BELTZ0-.6);S.add(L);this.belts.push({tex:t,lock,lab:L,cost:B.cost})}
 };
function key(a){return a.id}
EggGame.prototype.setSnap=function(s,me){this.snap=s;this.snapAt=performance.now();this.me=me;const mine=s.pl[me];
 if(mine&&!this.placed){this.pos.x=mine.x;this.pos.z=mine.z;this.yaw=0;this.pitch=.62;this.zoom=11;this.placed=true}
 if(mine&&mine.z>=3&&this.pos.z<-20&&!this.warpOK){}
 for(const id in s.pl){const p=s.pl[id];const avKey=JSON.stringify(p.av||null);if(this.avatars[id]&&this.avatars[id].userData.avKey!==avKey){this.avatars[id].traverse(x=>{x.geometry?.dispose?.();if(x.material)[].concat(x.material).forEach(m=>m.dispose?.())});this.scene.remove(this.avatars[id]);delete this.avatars[id]}if(!this.avatars[id]){const col=['#e0594a','#4a8ce0','#e0b13a','#8a5ae0','#3ac0a0','#e07ab0'][p.s%6];const a=Collect3D.makeAvatar(col,id===me?'إنت':p.n,p.av);a.userData.avKey=avKey;a.userData.tx=p.x;a.userData.tz=p.z;a.position.set(p.x,0,p.z);this.scene.add(a);this.avatars[id]=a}const a=this.avatars[id];a.userData.tx=p.x;a.userData.tz=p.z;a.userData.tr=p.r;a.userData.ty=p.y||0;
  if(id===me&&Math.hypot(p.x-this.pos.x,p.z-this.pos.z)> 15){this.pos.x=p.x;this.pos.z=p.z}
  const ck=p.c>=0?p.c:-1;if(a.userData.ck!==ck){a.userData.ck=ck;if(a.userData.cm)a.remove(a.userData.cm);a.userData.cm=null;if(ck>=0){const e=makeEgg(ANIMALS[ck].zone);e.position.y=3.6;e.scale.setScalar(1.15);const gl=mesh(new THREE.SphereGeometry(1.1,12,8),new THREE.MeshBasicMaterial({color:ACC[ANIMALS[ck].zone],transparent:true,opacity:.28}),0,1,0);e.add(gl);a.add(e);a.userData.cm=e}}}
 for(const id in this.avatars)if(!s.pl[id]){this.scene.remove(this.avatars[id]);delete this.avatars[id]}
 this.syncBases(s,me);
 for(const r of s.an){const [id,x,z,rot,st,egg]=r,za=ANIMALS[id].zone;let o=this.an[id];if(!o){o=makeAnimal(za);o.position.set(x,0,z);o.userData.zone=za;this.scene.add(o);this.an[id]=o}
  o.userData.tx=x;o.userData.tz=z;o.userData.tr=rot;o.userData.st=st;const lk=(st===0?0:st===1?1:2);if(o.userData.lk!==lk){o.userData.lk=lk;if(o.userData.lb)o.remove(o.userData.lb);const L=label(ZONES[za].animal,lk===0?'نايم · '+ZONES[za].value+' ج':lk===1?'صحي!':'بيجري وراك',lk===0?'#cfe8ff':lk===1?'#ffe08a':'#ff7a6a');L.position.y=o.userData.h+.9;o.add(L);o.userData.lb=L}
  const ne=this.nests[id];if(ne)ne.visible=!!egg}};

EggGame.prototype.syncBases=function(s,me){const HUE=['#e0594a','#4a8ce0','#e0b13a','#8a5ae0','#3ac0a0','#e07ab0'];
 for(const id in s.pl){const p=s.pl[id],b=this.bases[p.s];if(b&&b.name!==p.n+(id===me?'*':'')){b.name=p.n+(id===me?'*':'');this.scene.remove(b.sign);const bc=baseCenter(p.s);b.sign=label(id===me?'قاعدتك':p.n,'',HUE[p.s]);b.sign.position.set(bc.x,3.4,bc.z-5.8);this.scene.add(b.sign)}
  const sig=p.inc.map(q=>q?q[0]+':'+(q[1]>0?Math.ceil(q[1]/1000):'R'):'-').join(',')+'|'+p.pets.map(q=>q.join('.')).join(',');
  if(this.sig[id]!==sig){this.sig[id]=sig;(this.eggs[id]||[]).forEach(o=>this.scene.remove(o));(this.pets[id]||[]).forEach(o=>this.scene.remove(o));
   this.eggs[id]=p.inc.map((q,k)=>{if(!q)return null;const o=makeEgg(q[0]),pp=incPos(p.s,k);o.position.set(pp.x,.5,pp.z);o.userData={ready:q[1]<=0,base:.5};const L=q[1]>0?label('بيفقس',Math.ceil(q[1]/1000)+' ث','#fff'):label('جاهزة!',ZONES[q[0]].animal,'#8be3a5');L.position.y=2.6;o.add(L);this.scene.add(o);return o}).filter(Boolean);
   this.pets[id]=p.pets.map((q,k)=>{const o=new THREE.Group(),m=makeAnimal(q[0]),sc=.2+.03*q[1],pp=petPos(p.s,k);m.scale.setScalar(sc);m.rotation.y=Math.PI;o.add(m);o.position.set(pp.x,0,pp.z);if(q[1]>=3){const r=mesh(new THREE.TorusGeometry(.6+.1*q[1],.06,6,24),new THREE.MeshBasicMaterial({color:TIERCOL[q[1]]}),0,.2,0);r.rotation.x=Math.PI/2;o.add(r)}
    const L=label(TIERS[q[1]],ZONES[q[0]].animal,TIERCOL[q[1]]);L.position.y=2.5*sc+1.2;o.add(L);this.scene.add(o);return o})}}
 for(const id in this.eggs)if(!s.pl[id]){(this.eggs[id]||[]).forEach(o=>this.scene.remove(o));(this.pets[id]||[]).forEach(o=>this.scene.remove(o));delete this.eggs[id];delete this.pets[id];delete this.sig[id]}};
EggGame.prototype.nearest=function(){const s=this.snap;if(!s||!s.pl[this.me])return null;const me=s.pl[this.me];const d=(x,z)=>Math.hypot(this.pos.x-x,this.pos.z-z);
 if(me.bl<BELTS.length){const B=BELTS[me.bl],bx=BELTX[me.bl];if(Math.abs(this.pos.x-bx)<BELTW/2+.6&&this.pos.z<BELTZ1+1&&this.pos.z>BELTZ0-1)return{t:'belt',label:'افتح '+B.name+' · '+B.cost+' ج',blocked:me.cash<B.cost}}
 if(me.c>=0){for(let k=0;k<NINC;k++){if(me.inc[k])continue;const q=incPos(me.s,k);if(d(q.x,q.z)<3.6)return{t:'dep',slot:k,label:'حط البيضة في الحضانة'}}return null}
 for(let k=0;k<me.pets.length;k++){const pp=petPos(me.s,k);if(d(pp.x,pp.z)<1.0){const q=me.pets[k];return{t:'rel',k,z:q[0],q:q[1],label:'أطلق '+ZONES[q[0]].animal+' '+TIERS[q[1]]}}}
 for(let k=0;k<NINC;k++){const e=me.inc[k];if(!e)continue;const q=incPos(me.s,k);if(d(q.x,q.z)<3.6)return e[1]>0?{t:'hatch',slot:k,label:'بيفقس '+Math.ceil(e[1]/1000)+' ث',blocked:true}:{t:'hatch',slot:k,label:'افقس '+ZONES[e[0]].animal}}
 let best=null,bd=1e9;for(const r of s.an){const a=ANIMALS[r[0]];if(!r[5])continue;const dd=d(a.ex,a.ez);if(dd<CFG.steal-.1&&dd<bd){bd=dd;best={t:'steal',an:r[0],label:'اسرق بيضة '+ZONES[a.zone].animal+' · '+HATCH[a.zone]/1000+' ث تفقيس'}}}return best};
const V=new THREE.Vector3();
EggGame.prototype.preRender=function(){const c=this.clock;{const me=this.snap&&this.snap.pl[this.me];const bl=me?me.bl:1;(this.belts||[]).forEach((b,k)=>{b.lock.visible=k>=bl;b.lab.visible=k>=bl;const act=this.onBelt===k&&performance.now()-(this.beltT||0)<250;b.tex.offset.y=(b.tex.offset.y+(k<bl?(.012*(k+1)+(act?.06+.02*k:0)):0))%1})}for(const id in this.avatars){const m=this.avatars[id].userData.cm;if(m)m.position.y=3.6+Math.sin(c*5)*.15}
 for(const id in this.an){const o=this.an[id],u=o.userData,k=Math.min(1,.14);o.position.x+=(u.tx-o.position.x)*k;o.position.z+=(u.tz-o.position.z)*k;let dr=u.tr-o.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));if(u.st!==0)o.rotation.y+=dr*.3;const b=u.body;if(u.st===0){b.scale.set(1,.82+Math.sin(c*1.6+id)*.03,1);b.position.y=0}else{b.scale.set(1,1,1);b.position.y=u.st===2?Math.abs(Math.sin(c*9+id*2))*.35:0}}
 for(const id in this.eggs)for(const o of this.eggs[id])o.position.y=.5+(o.userData.ready?Math.abs(Math.sin(c*5))*.2:0);for(const id in this.pets)for(const o of this.pets[id])o.position.y=Math.abs(Math.sin(c*2.5+o.position.x))*.08;for(const id in this.nests){const n=this.nests[id];if(n.visible)n.position.y=.5+Math.sin(c*2+ +id)*.06}
 const el=this.r.domElement,W=el.clientWidth||800,H=el.clientHeight||360,cam=this.cam,ppu0=H/(2*Math.tan(cam.fov*Math.PI/360));
 const dead=[[0,0,W,52],[0,H-46,W,H],[0,H-165,165,H],[W-130,52,W,118],[W-190,H-150,W,H]];const cand=[];
 const sources=Object.values(this.an).concat(Object.values(this.avatars),...Object.values(this.eggs),...Object.values(this.pets));
 for(const o of sources)o.children.forEach(ch=>{if(!(ch.userData&&ch.userData.isLabel))return;ch.getWorldPosition(V);const d=Math.hypot(V.x-this.pos.x,V.z-this.pos.z);if(d>26){ch.visible=false;return}const w=V.clone().project(cam);if(w.z>1){ch.visible=false;return}const dist=cam.position.distanceTo(V);const ppu=ppu0/dist,k=Math.min(1,95/(2.6*ppu));ch.scale.set(2.6*k,.98*k,1);const pw=2.6*ppu*k,ph=.98*ppu*k,sx=(w.x+1)/2*W,sy=(1-w.y)/2*H;cand.push({ch,d,own:o===this.avatars[this.me],r:[sx-pw/2,sy-ph/2,sx+pw/2,sy+ph/2]})});
 cand.sort((a,b)=>a.d-b.d);const kept=[],hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
 for(const c of cand){const ok=kept.length<5&&!c.own&&!dead.some(z=>hit(c.r,z))&&!kept.some(k=>hit(c.r,k));c.ch.visible=ok;if(ok)kept.push(c.r)}
 };
window.EggGame=EggGame;
})();
