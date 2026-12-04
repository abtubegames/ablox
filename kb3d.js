'use strict';
/* Keyboard parkour 3D + UI (solo). Original models/textures. Extends Collect3D.Game. */
(function(){
const {Game,makeAvatar}=Collect3D,KB=window.KB,L=KB.LEVEL;
const TH=[{t:'#8a5a3a',s:'#5c3a22',i:'#f1d9b8'},{t:'#ff8fc8',s:'#c9558f',i:'#ffffff'},{t:'#7a4a30',s:'#4a2a18',i:'#e8c9a0'},{t:'#9be8d0',s:'#4aa88f',i:'#1b4a3d'},{t:'#5a6fd8',s:'#2a3a8a',i:'#ffe9a0'},{t:'#3a3f4a',s:'#22252c',i:'#ffd04a'},{t:'#ffa04a',s:'#a85a14',i:'#3a1f00'},{t:'#ffd04a',s:'#b8860b',i:'#5a3a00'},{t:'#2f6bd8',s:'#173a80',i:'#ffffff'}];
const SKY=['#5a2f86','#ff9ccf','#4a2a1c','#7fe0d0','#10143a','#ffb070','#ffc4e0','#8fd0ff','#3a2a6a','#ffe0b0','#1b1038'];
const LET='QWERTYUIOPASDFGHJKLZXCVBNM';
const NEED=[7,8.5,10.5,14,17,17.5,18,18.5,19,19.5];
const lam=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
const texC={};
function keyTex(th,ch,sz){const k=th+ch+sz;if(texC[k])return texC[k];const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),T=TH[th];g.fillStyle=T.s;g.fillRect(0,0,128,128);g.fillStyle=T.t;g.fillRect(8,8,112,112);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(8,8,112,10);if(ch){g.fillStyle=T.i;g.font='bold 78px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ch,64,68)}const t=new THREE.CanvasTexture(c);return texC[k]=t}
function treadTex(){const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');g.fillStyle='#2b2f38';g.fillRect(0,0,64,128);g.strokeStyle='#ffd04a';g.lineWidth=7;for(let y=0;y<128;y+=32){g.beginPath();g.moveTo(8,y+22);g.lineTo(32,y+4);g.lineTo(56,y+22);g.stroke()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function beltTex(){const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');g.fillStyle='#16384a';g.fillRect(0,0,64,128);g.strokeStyle='#5ae0ff';g.lineWidth=8;for(let y=0;y<128;y+=42){g.beginPath();g.moveTo(10,y+30);g.lineTo(32,y+6);g.lineTo(54,y+30);g.stroke()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
let AC=null;function clickSnd(v){try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=AC||new A();if(AC.state==='suspended')AC.resume();const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.setValueAtTime(900,t);o.frequency.exponentialRampToValueAtTime(240,t+.06);g.gain.setValueAtTime(.07*v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.09);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.1);const o2=AC.createOscillator(),g2=AC.createGain();o2.type='sine';o2.frequency.setValueAtTime(130,t);o2.frequency.exponentialRampToValueAtTime(60,t+.08);g2.gain.setValueAtTime(.12*v,t);g2.gain.exponentialRampToValueAtTime(.0001,t+.1);o2.connect(g2);g2.connect(AC.destination);o2.start(t);o2.stop(t+.12)}catch(e){}}
function waffleTex(a,b){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle=a;g.fillRect(0,0,128,128);g.fillStyle=b;for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillRect(i*32+4,j*32+4,24,24)}g.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<4;i++)for(let j=0;j<4;j++)g.fillRect(i*32+4,j*32+4,24,4);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const lc={};function label(text,sub,color){const key=text+'|'+sub+'|'+color;if(lc[key])return lc[key].clone();const c=document.createElement('canvas');c.width=320;c.height=112;const g=c.getContext('2d');g.fillStyle='rgba(8,10,24,.78)';g.fillRect(4,4,312,104);g.textAlign='center';g.fillStyle=color||'#fff';g.font='bold 40px Tahoma,Arial,sans-serif';g.fillText(text,160,52,300);g.fillStyle='#ffe08a';g.font='bold 30px Tahoma,Arial,sans-serif';g.fillText(sub||'',160,92,300);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true}));s.scale.set(4.4,1.54,1);s.userData.isLabel=true;lc[key]=s;return s.clone()}
function KBGame(host,opts,saved){Game.call(this,host,opts);this.st=KB.newState(saved);KB.respawn(this.st);this.st.falls=0;this.yaw=0;this.pitch=.5;this.zoom=9;this.jumpReq=false;this.evq=[];this.av=makeAvatar('#e0594a','',window.infoSafe&&window.profileData?infoSafe(profileData):null);this.scene.add(this.av);this.avy=0;this.remote=new Map();this.cam.position.set(this.st.x,this.st.y+6,this.st.z+9)}
KBGame.prototype=Object.create(Game.prototype);
KBGame.prototype.build=function(){const S=this.scene;S.background=new THREE.Color('#5a2f86');S.fog.color=new THREE.Color('#5a2f86');S.fog.near=60;S.fog.far=150;S.add(new THREE.HemisphereLight('#ffd6f0','#4a2a20',.55));this.treads=[];this.signs=[];this.keyMs=[];this.fx=[];this.fields=new Map();this.fk=[];this.belts=[];this.sky=new THREE.Color(SKY[0]);
 for(const b of L.boxes){const T=TH[b.theme],sd=lam(T.s);let mats;
  if(b.type==='tread'){const tx=treadTex();tx.repeat.set(1,b.d/4);const tp=new THREE.MeshLambertMaterial({map:tx});mats=[sd,sd,tp,sd,sd,sd];this.treads.push(tx)}
  else if(b.type==='check'||b.type==='goal'){const tx=keyTex(b.theme,'',0).clone();tx.needsUpdate=true;mats=[sd,sd,new THREE.MeshLambertMaterial({color:b.type==='goal'?'#ffd04a':'#8be3a5',emissive:b.type==='goal'?'#ffd04a':'#8be3a5',emissiveIntensity:.35}),sd,sd,sd]}
  else if(b.type==='belt'){const tx=beltTex();tx.repeat.set(1,b.d/5);const tp=new THREE.MeshLambertMaterial({map:tx,emissive:'#1a5a7a',emissiveIntensity:.5});mats=[sd,sd,tp,sd,sd,sd];this.belts=this.belts||[];this.belts.push({tx,mult:b.mult})}
  else if(b.field){this.field(b);const slab=new THREE.Mesh(new THREE.BoxGeometry(b.w,b.th,b.d),lam(T.s));slab.position.set(b.cx,b.top-.6-b.th/2,b.cz);S.add(slab);continue}
  else{const tp=new THREE.MeshLambertMaterial({map:keyTex(b.theme,b.ch,0)});mats=[sd,sd,tp,sd,sd,sd]}
  const m=new THREE.Mesh(new THREE.BoxGeometry(b.w,b.th,b.d),mats);m.position.set(b.cx,b.top-b.th/2,b.cz);S.add(m);if(b.type==='key')this.keyMs.push({m,b,base:m.position.y,p:0,was:false})}
 // signs
 const sg=(x,y,z,t,s,c)=>{const l=label(t,s,c);l.position.set(x,y,z);S.add(l)};
 sg(0,3.2,-2,'ابدأ هنا','اجري وانط على الحروف','#fff');
 {const t=L.tread[0];sg(t.cx,3,t.cz,'سير التمرين','اجري عليه تزيد سرعتك','#ffd04a')}
 L.boxes.filter(b=>b.stage!==undefined&&b.type==='key').forEach((b,i,a)=>{if(i===0||b.stage!==a[i-1].stage){const T=KB.STAGES[b.stage];sg(b.cx,b.top+3.6,b.cz,T.name,'محتاج سرعة '+NEED[b.stage]+'+','#8be3a5')}});
 L.boxes.filter(b=>b.type==='check'||b.type==='goal').forEach(b=>sg(b.cx,b.top+3.2,b.cz,b.type==='goal'?'النهاية! 🎉'.replace(' 🎉',''):'نقطة حفظ','','#8be3a5'));
 L.tread.slice(1).forEach(t=>sg(t.cx,t.top+3,t.cz,'سير التمرين','','#ffd04a'));
 L.boxes.filter(b=>b.type==='belt').forEach(b=>sg(b.cx,b.top+3.2,b.cz,b.gate?'بوابة سرعة':'سير سريع','سرعة x'+b.mult,'#5ae0ff'));
 {const RB=['#ff4a4a','#ffa04a','#ffe04a','#5ad45a','#4aa8ff','#8a5aff','#ff5fa8'];
  L.boxes.filter(b=>b.bridge).forEach(b=>{const n=Math.floor(b.d/2);for(let i=0;i<n;i++)for(const sd of[-1,1]){const r=new THREE.Mesh(new THREE.BoxGeometry(.35,.5,2),new THREE.MeshBasicMaterial({color:RB[i%7]}));r.position.set(b.cx+sd*(b.w/2+.1),b.top-.2,b.z1-(i+.5)*2);S.add(r)}});
  L.boxes.filter(b=>b.gate).forEach(b=>{const col=['#5ae0ff','#5ad45a','#ffd04a','#ff8a3a','#ff4a6a'][Math.min(4,Math.floor(b.mult/2)-1)],mt=new THREE.MeshBasicMaterial({color:col});for(const sd of[-1,1]){const p=new THREE.Mesh(new THREE.BoxGeometry(.5,6,.5),mt);p.position.set(b.cx+sd*3.2,b.top+3,b.z1-.5);S.add(p)}const tp=new THREE.Mesh(new THREE.BoxGeometry(6.9,.5,.5),mt);tp.position.set(b.cx,b.top+6,b.z1-.5);S.add(tp)})}
 // themed floating decor per stage
 KB.STAGES.forEach((S,si)=>{const bs=L.boxes.filter(b=>b.stage===si);const z0=Math.max(...bs.map(b=>b.z1)),z1=Math.min(...bs.map(b=>b.z0));const len=z0-z1,rr=(i,m)=>((i*9301+si*4973+49297)%233280)/233280*m;
  for(let i=0;i<22;i++){const z=z0-rr(i,len),side=i%2?1:-1,x=side*(13+rr(i+5,16)),y=3+rr(i+9,14);let o;
   if(S.theme===2){o=new THREE.Mesh(new THREE.BoxGeometry(3,2,5+rr(i,3)),lam(i%2?'#6b3a22':'#8a5232'))}
   else if(S.theme===3){o=new THREE.Group();const c=new THREE.Mesh(new THREE.ConeGeometry(1.2,3.2,10),lam('#f4c98a'));c.rotation.x=Math.PI;const b2=new THREE.Mesh(new THREE.SphereGeometry(1.6,12,8),lam(['#ff8fc8','#9be8d0','#fff0a0'][i%3]));b2.position.y=2.2;o.add(c,b2)}
   else if(S.theme===4){o=new THREE.Mesh(new THREE.SphereGeometry(.25+rr(i,.4),6,5),new THREE.MeshBasicMaterial({color:'#fff2a0'}));o.position.set(x*1.4,y+8,z);S.scene}
   else if(S.theme===6){o=new THREE.Group();const m1=lam('#ffa04a'),c1=new THREE.Mesh(new THREE.BoxGeometry(.5,16,.5),m1),c2=new THREE.Mesh(new THREE.BoxGeometry(.5,16,.5),m1),c3=new THREE.Mesh(new THREE.BoxGeometry(3,.4,.4),m1);c2.position.x=3;c3.position.set(1.5,rr(i,12)-5,0);o.add(c1,c2,c3)}
   else if(S.kind==='wall'){o=new THREE.Group();const cc=['#ff8fc8','#fff0a0','#9be8d0','#c58bff'][i%4];const cu=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.1,2,12),lam('#e8b070'));const fr=new THREE.Mesh(new THREE.SphereGeometry(1.7,12,8),lam(cc));fr.position.y=1.6;const ch=new THREE.Mesh(new THREE.SphereGeometry(.35,8,6),lam('#d83a4a'));ch.position.y=3.5;o.add(cu,fr,ch);o.scale.setScalar(1.6+(i%3)*.5)}
   else if(S.kind==='bridge'){o=new THREE.Mesh(new THREE.TorusGeometry(2.6,.5,6,18,Math.PI),lam(['#ff4a4a','#ffa04a','#ffe04a','#5ad45a','#4aa8ff','#8a5aff'][i%6]))}
   else if(S.kind==='gates'){o=new THREE.Mesh(new THREE.BoxGeometry(.6,10+rr(i,10),.6),new THREE.MeshBasicMaterial({color:['#ffd04a','#5ae0ff','#ff5fa8'][i%3]}))}
   else{o=new THREE.Mesh(new THREE.TorusGeometry(1.6,.7,8,16),lam(i%2?'#ff5fa8':'#ffffff'))}
   if(S.theme!==4)o.position.set(x,y,z);if(S.theme===4&&i>8)continue;this.scene.add(o)}
  if(S.theme===4){for(let i=0;i<70;i++){const z=z0-rr(i+40,len),x=(rr(i+3,70)-35),y=6+rr(i+7,26);const st=new THREE.Mesh(new THREE.SphereGeometry(.18+rr(i,.25),5,4),new THREE.MeshBasicMaterial({color:'#fff2a0'}));st.position.set(x,y,z);this.scene.add(st)}const mn=new THREE.Mesh(new THREE.SphereGeometry(7,20,14),new THREE.MeshBasicMaterial({color:'#fff6c8'}));mn.position.set(-34,26,z0-len*.5);this.scene.add(mn)}});
 // candy decor
 const cols=['#ff5fa8','#5fd0ff','#ffd04a','#8be35f','#c58bff'];for(let i=0;i<170;i++){const z=-i*7+20,x=(i%2?1:-1)*(14+(i*37)%30),y=2+(i*13)%14,r=.8+(i*7)%3*.6;const m=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),lam(cols[i%5]));m.position.set(x,y,z);S.add(m)}
 const wt=waffleTex('#6b4226','#8a5a34');wt.repeat.set(100,350);const fl=new THREE.Mesh(new THREE.PlaneGeometry(400,1400),new THREE.MeshLambertMaterial({map:wt}));fl.rotation.x=-Math.PI/2;fl.position.set(0,-30,-520);S.add(fl);
 for(let i=0;i<90;i++){const side=i%2?1:-1,z=20-i*14,x=side*(22+(i*29)%10),h=8+(i*7)%8;const st=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,h,8),lam('#f4ecff'));st.position.set(x,h/2-6,z);S.add(st);const dc=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,.7,20),lam(cols[i%5]));dc.rotation.x=Math.PI/2;dc.position.set(x,h-6,z);S.add(dc);const dc2=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,.8,20),lam('#ffffff'));dc2.rotation.x=Math.PI/2;dc2.position.set(x,h-6,z);S.add(dc2)}
 for(const side of[-1,1])for(let i=0;i<90;i++){const w=new THREE.Mesh(new THREE.BoxGeometry(2,26,12),lam(i%2?'#ff8fc8':'#c58bff'));w.position.set(side*40,-4,20-i*13);S.add(w)}};
KBGame.prototype.field=function(b){const CELL=2,nx=Math.max(1,Math.floor(b.w/CELL)),nz=Math.max(1,Math.floor(b.d/CELL)),T=TH[b.theme];const ox=b.cx-nx*CELL/2+CELL/2,oz=b.cz-nz*CELL/2+CELL/2,mid=(nx-1)/2;const per=[];for(let l=0;l<26;l++)per.push([]);
 let n=0;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const l=(i*7+j*3+b.theme)%26;per[l].push({x:ox+i*CELL,z:oz+j*CELL,lane:Math.abs(i-mid)<=.5})}
 this.fgeo=this.fgeo||new THREE.BoxGeometry(CELL*.9,.6,CELL*.9);
 for(let l=0;l<26;l++){const arr=per[l];if(!arr.length)continue;const sd=lam(T.s);const tp=new THREE.MeshLambertMaterial({map:keyTex(b.theme,LET[l],0)});const im=new THREE.InstancedMesh(this.fgeo,[sd,sd,tp,sd,sd,sd],arr.length);const col=new THREE.Color();
  arr.forEach((k,idx)=>{k.im=im;k.idx=idx;k.base=b.top-.3;k.p=0;k.g=0;k.lane=k.lane;const m=new THREE.Matrix4().setPosition(k.x,k.base,k.z);im.setMatrixAt(idx,m);col.setRGB(k.lane?1.22:1,k.lane?1.22:1,k.lane?1.22:1);im.setColorAt(idx,col);this.fk.push(k)});
  im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;this.scene.add(im)}};
KBGame.prototype.frame=function(t){const dt=Math.min(.05,(t-this.last)/1000);this.last=t;this.clock+=dt;const k=this.keys,st=this.st;
 let ix=this.joy.x+((k.d||k.arrowright)?1:0)-((k.a||k.arrowleft)?1:0),iy=this.joy.y+((k.s||k.arrowdown)?1:0)-((k.w||k.arrowup)?1:0);const l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l}
 if(k.q)this.yaw+=dt*1.8;if(k.e)this.yaw-=dt*1.8;if(k[' '])this.jumpReq=true;
 const fx=-Math.sin(this.yaw),fz=-Math.cos(this.yaw),cr={x:Math.cos(this.yaw),z:-Math.sin(this.yaw)};const mx=fx*(-iy)+cr.x*ix,mz=fz*(-iy)+cr.z*ix,mv=Math.hypot(mx,mz);
 const n=Math.max(1,Math.ceil(dt/(1/60)));for(let i=0;i<n;i++){KB.step(st,{mx,mz,jump:i===0&&this.jumpReq},dt/n);for(const e of st.ev)this.evq.push(e)}this.jumpReq=false;
 let avOff=0;for(const K of this.keyMs){const on=st.gr&&Math.abs(st.y-K.b.top)<.06&&st.x+KB.R*.7>K.b.x0&&st.x-KB.R*.7<K.b.x1&&st.z+KB.R*.7>K.b.z0&&st.z-KB.R*.7<K.b.z1;const tgt=on?-.28:0;K.p+=(tgt-K.p)*Math.min(1,dt*(on?30:9));K.m.position.y=K.base+K.p;if(on)avOff=K.p;if(on&&!K.was){clickSnd(.9);for(let q=0;q<8;q++){const f=new THREE.Mesh(new THREE.BoxGeometry(.14,.14,.14),lam(['#ffffff','#ffd04a','#ff8fc8'][q%3]));f.position.set(st.x,st.y+.1,st.z);const an=q/8*6.283;f.userData={vx:Math.cos(an)*2.6,vy:2.4+Math.random(),vz:Math.sin(an)*2.6,t:0};this.scene.add(f);this.fx.push(f)}}K.was=on}
 {const ims=new Set(),col=this._col||(this._col=new THREE.Color()),mt=this._mt||(this._mt=new THREE.Matrix4());for(const k of this.fk){const on=st.gr&&Math.abs(st.y-(k.base+.3))<.06&&Math.abs(st.x-k.x)<1&&Math.abs(st.z-k.z)<1;if(on){k.g=1;if(!k.was){clickSnd(.5)}}k.was=on;const tp=on?-.28:0;if(!on&&k.p>-.002&&k.g<=0)continue;k.p+=(tp-k.p)*Math.min(1,dt*(on?30:9));k.g=Math.max(0,k.g-dt*.9);if(on)avOff=k.p;mt.setPosition(k.x,k.base+k.p,k.z);k.im.setMatrixAt(k.idx,mt);const b0=k.lane?1.22:1,gg=b0+k.g*1.1;col.setRGB(gg,gg,gg*(1+.0));k.im.setColorAt(k.idx,col);ims.add(k.im)}for(const im of ims){im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true}}
 if(this.belts)for(const be of this.belts)be.tx.offset.y+=dt*be.mult*.9;
 {let n=0;for(const c of L.checks)if(st.z<c.z-1)n++;const tg=new THREE.Color(SKY[Math.min(n,SKY.length-1)]);this.sky.lerp(tg,Math.min(1,dt*1.5));this.scene.background.copy(this.sky);this.scene.fog.color.copy(this.sky)}
 for(let i=this.fx.length-1;i>=0;i--){const f=this.fx[i],u=f.userData;u.t+=dt;u.vy-=9*dt;f.position.x+=u.vx*dt;f.position.y+=u.vy*dt;f.position.z+=u.vz*dt;if(u.t>.5){this.scene.remove(f);f.geometry.dispose();f.material.dispose();this.fx.splice(i,1)}}
 const a=this.av;a.position.set(st.x,st.y+avOff,st.z);if(mv>.05){let dr=Math.atan2(mx,mz)-a.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));a.rotation.y+=dr*Math.min(1,dt*14)}
 const u=a.userData;u.phase+=dt*(mv>.05?12:0);const sw=st.gr?(mv>.05?Math.sin(u.phase)*.9:0):.7;u.legs[0].rotation.x=sw;u.legs[1].rotation.x=st.gr?-sw:-.5;u.arms[0].rotation.x=st.gr?-sw:-2.6;u.arms[1].rotation.x=st.gr?sw:-2.6;
 if(st.onT&&mv>.05)for(const tx of this.treads)tx.offset.y-=dt*KB.speedAt(st.lvl)/4;
 const cx=st.x+Math.sin(this.yaw)*Math.cos(this.pitch)*this.zoom,cz=st.z+Math.cos(this.yaw)*Math.cos(this.pitch)*this.zoom,cy=st.y+Math.sin(this.pitch)*this.zoom+1.6;
 if(st.falls!==this.lf){this.lf=st.falls;this.cam.position.set(cx,cy,cz)}else this.cam.position.lerp(new THREE.Vector3(cx,cy,cz),Math.min(1,dt*10));this.cam.lookAt(st.x,st.y+1.6,st.z);
 // remote players
 for(const [id,a] of this.remote){const u=a.userData;const al=Math.min(1,dt*10);const dx=(u.tx||0)-a.position.x,dy=(u.ty||0)-a.position.y,dz=(u.tz||0)-a.position.z;const moving=Math.hypot(dx,dz)>.02;a.position.x+=dx*al;a.position.y+=dy*al;a.position.z+=dz*al;
  let dr=(u.tw||0)-a.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));a.rotation.y+=dr*Math.min(1,dt*10);
  u.phase=(u.phase||0)+dt*(moving?12:0);const sw=moving?Math.sin(u.phase)*.9:0;u.legs[0].rotation.x=sw;u.legs[1].rotation.x=-sw;u.arms[0].rotation.x=-sw;u.arms[1].rotation.x=sw}
 // label culling: only signs within 40
 this.scene.children.forEach(o=>{if(o.isSprite){const d=o.position.distanceTo(this.cam.position);o.visible=d>8&&d<40;const k=Math.min(1,d/16);o.scale.set(4.4*k,1.54*k,1)}});
 this.opts.onHud&&this.opts.onHud(st,this.evq.splice(0));this.r.render(this.scene,this.cam)};
KBGame.prototype.setRemote=function(pl,me){const seen=new Set();
 for(const id in pl){if(id===me)continue;const p=pl[id];if(!p||typeof p!=='object')continue;seen.add(id);const avKey=JSON.stringify(p.i||null);let a=this.remote.get(id);
  if(a&&a.userData.avKey!==avKey){a.traverse(x=>{x.geometry?.dispose?.();if(x.material)[].concat(x.material).forEach(m=>m.dispose?.())});this.scene.remove(a);this.remote.delete(id);a=null}
  if(!a){a=makeAvatar('#4a8ce0',p.i&&p.i.name||'',p.i||null);a.userData.avKey=avKey;a.position.set(p.x||0,p.y||0,p.z||0);this.scene.add(a);this.remote.set(id,a)}
  const u=a.userData;u.tx=p.x||0;u.ty=p.y||0;u.tz=p.z||0;u.tw=p.w||0;u.tl=p.l||0}
 for(const [id,a] of this.remote)if(!seen.has(id)){a.traverse(x=>{x.geometry?.dispose?.();if(x.material)[].concat(x.material).forEach(m=>m.dispose?.())});this.scene.remove(a);this.remote.delete(id)}};
window.KBGame=KBGame;
})();
