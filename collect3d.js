'use strict';
/* 3D world for "سوق الشخصيات". Original low-poly models built from primitives. */
(function(){
const {CATALOG,CFG,GEO,baseCenter,pedestalPos,beltX,TIERS}=window.CollectCore;
const lam=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);return o};
const sph=(r,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=mesh(new THREE.SphereGeometry(r,10,8),m,x,y,z);o.scale.set(sx,sy,sz);return o};
const box=(w,h,d,m,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(a,b,h,m,x,y,z)=>mesh(new THREE.CylinderGeometry(a,b,h,12),m,x,y,z);
const cone=(r,h,m,x,y,z)=>mesh(new THREE.ConeGeometry(r,h,8),m,x,y,z);
const TIERCOL=['#c8d0c9','#8fe38f','#6bc7ff','#5b8cff','#c58cff','#ff8fc8','#6ff2e0','#ffd24a','#ffffff'];
const labelCache={};
function label(text,sub,color,cid){const key=text+'|'+sub+'|'+color+'|'+cid;if(labelCache[key])return labelCache[key].clone();const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.fillStyle='rgba(8,18,14,.72)';g.beginPath();g.roundRect?g.roundRect(4,4,248,88,16):g.rect(4,4,248,88);g.fill();g.textAlign='center';g.fillStyle=color||'#fff';g.font='bold 34px Tahoma,Arial,sans-serif';const hx=cid!=null?(window.CharArt?160:128):128,mw=cid!=null?170:236;g.fillText(text,hx,44,mw);g.fillStyle='#ffe08a';g.font='bold 28px Tahoma,Arial,sans-serif';g.fillText(sub||'',hx,80,mw);const t=new THREE.CanvasTexture(c);if(cid!=null&&window.CharArt)CharArt.img(cid,im=>{g.drawImage(im,8,14,68,68);t.needsUpdate=true});const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:true,transparent:true}));s.scale.set(2.6,.98,1);s.renderOrder=10;s.userData.isLabel=true;labelCache[key]=s;return s.clone()}
function eyes(g,y,z,sp,r){const w=lam('#ffffff'),b=lam('#101418');for(const s of[-1,1]){g.add(sph(r,w,s*sp,y,z));g.add(sph(r*.5,b,s*sp,y,z+r*.7))}}
function makeChar(cid){const c=CATALOG[cid],k=cid%10,g=new THREE.Group(),col=new THREE.Color().setHSL(c.hue/360,.55,.5),acc=lam(col),dark=lam('#1b1f24'),white=lam('#f4f4ee'),m=lam;
 const body=new THREE.Group();g.add(body);
 if(k===0){body.add(sph(.6,m('#2f9d4a'),0,.65,0));for(let i=-1;i<=1;i++)body.add(box(.08,1.0,.9,m('#1d6a33'),i*.3,.65,0));body.add(box(.5,.12,.1,m('#e0394a'),0,.4,.55));eyes(body,.85,.5,.22,.14)}
 else if(k===1){body.add(cyl(.62,.4,.55,m('#c9c3b5'),0,.3,0));body.add(cyl(.55,.55,.14,m('#e9d9a5'),0,.62,0));for(let i=0;i<6;i++)body.add(sph(.09,m(i%2?'#b53a2a':'#6b4a1f'),Math.cos(i)*.3,.72,Math.sin(i)*.3));body.add(sph(.4,col.getStyle(),0,1.0,0));eyes(body,1.05,.34,.15,.1)}
 else if(k===2){body.add(sph(.55,dark,0,.7,0,1,1.25,.9));body.add(sph(.36,white,0,.62,.28,1,1.2,.6));body.add(cone(.12,.25,m('#ff9a2a'),0,.95,.52)).rotation.x=Math.PI/2;eyes(body,1.05,.43,.17,.1);for(const s of[-1,1])body.add(box(.1,.5,.4,dark,s*.58,.7,0)).rotation.z=s*.35;body.add(box(.3,.1,.3,m('#ff9a2a'),-.2,.05,.1));body.add(box(.3,.1,.3,m('#ff9a2a'),.2,.05,.1))}
 else if(k===3){body.add(sph(.5,acc,0,.55,0,1,1,1.1));body.add(sph(.4,acc,0,1.0,.15));for(const s of[-1,1]){body.add(cone(.14,.3,acc,s*.25,1.38,.1));body.add(box(.5,.02,.02,white,s*.5,.92,.5))}eyes(body,1.05,.5,.17,.1);body.add(box(.12,.08,.06,m('#ff7a8a'),0,.92,.54));body.add(cyl(.07,.04,.8,acc,0,.45,-.55)).rotation.x=1.0}
 else if(k===4){body.add(sph(.55,m('#8a8a90'),0,.6,0,1,.9,1.3));body.add(box(.4,.6,.45,m('#8a8a90'),0,1.0,.55));for(const s of[-1,1]){body.add(box(.12,.7,.2,m('#9a9aa0'),s*.2,1.45,.35)).rotation.z=s*.25}eyes(body,1.2,.78,.16,.09);for(const s of[-1,1])for(const t of[-1,1])body.add(box(.12,.4,.12,m('#6a6a70'),s*.28,.2,t*.5))}
 else if(k===5){for(let i=0;i<3;i++)body.add(cyl(.45-i*.04,.45-i*.04,.3,m('#b9824a'),0,.2+i*.32,0)).rotation.z=(i-1)*.06;body.add(sph(.22,m('#94613a'),.2,.4,.4));eyes(body,.85,.4,.18,.1);body.add(box(.2,.05,.05,dark,0,.65,.46))}
 else if(k===6){body.add(sph(.62,m('#d6322e'),0,.62,0,1,.88,1));body.add(cone(.2,.3,m('#3c9a3b'),0,1.25,0));for(let i=0;i<4;i++){const l=box(.4,.04,.15,m('#3c9a3b'),Math.cos(i*1.57)*.2,1.18,Math.sin(i*1.57)*.2);l.rotation.y=i*1.57;body.add(l)}eyes(body,.75,.52,.2,.12)}
 else if(k===7){body.add(box(1.0,.5,.8,m('#e8b422'),0,.55,0));body.add(box(.7,.45,.78,acc,-.05,1.0,0));body.add(box(.1,.02,.9,dark,-.05,1.25,0));for(const z of[-1,1])body.add(cyl(.2,.2,.1,dark,.35,.22,z*.42)).rotation.x=Math.PI/2;body.add(cyl(.2,.2,.1,dark,-.35,.22,.42)).rotation.x=Math.PI/2;body.add(cyl(.2,.2,.1,dark,-.35,.22,-.42)).rotation.x=Math.PI/2;body.add(sph(.1,m('#fff6a0'),.52,.6,.25));body.add(sph(.1,m('#fff6a0'),.52,.6,-.25))}
 else if(k===8){body.add(cyl(.42,.32,.95,m('#e3f1ff',{transparent:true,opacity:.85}),0,.5,0));body.add(cyl(.38,.34,.55,acc,0,.3,0));body.add(cyl(.05,.05,.6,m('#ff5a6a'),.12,1.15,0));eyes(body,.65,.36,.14,.1)}
 else {body.add(sph(.5,m('#b5472a'),0,.55,-.05,1,1,1.25));body.add(sph(.34,m('#b5472a'),0,1.05,.35));body.add(box(.1,.3,.35,m('#e0242a'),0,1.4,.35));body.add(cone(.1,.25,m('#ffb62a'),0,1.0,.7)).rotation.x=Math.PI/2;eyes(body,1.12,.55,.16,.08);body.add(box(.5,.5,.1,acc,0,.7,-.62))}
 const s=.75+.65*cid/119;body.scale.setScalar(s);g.userData.h=1.6*s;
 if(c.tier>=3){const ring=mesh(new THREE.TorusGeometry(.9*s,.05,6,20),lam(TIERCOL[c.tier],{emissive:TIERCOL[c.tier],emissiveIntensity:.6}),0,.05,0);ring.rotation.x=Math.PI/2;g.add(ring);g.userData.ring=ring}
 if(c.tier>=5){const a=mesh(new THREE.SphereGeometry(1.1*s,12,8),new THREE.MeshBasicMaterial({color:TIERCOL[c.tier],transparent:true,opacity:.16}),0,.8*s,0);g.add(a)}
 if(c.tier>=7){const cr=new THREE.Group();for(let i=0;i<5;i++){const a=i*Math.PI*2/5;cr.add(cone(.08,.25,lam('#ffd24a',{emissive:'#a07a00'}),Math.cos(a)*.22,0,Math.sin(a)*.22))}cr.position.y=g.userData.h+.15;g.add(cr);g.userData.crown=cr}
 if(c.tier>=8){const orb=new THREE.Group();for(let i=0;i<3;i++)orb.add(sph(.09,new THREE.MeshBasicMaterial({color:'#fff'}),Math.cos(i*2.1)*.9*s,.8*s,Math.sin(i*2.1)*.9*s));g.add(orb);g.userData.orb=orb}
 return g}
function makeAvatar(color,name,info){const g=new THREE.Group();info=info||{};if(window.AboxAv)info=window.AboxAv.pre(info);if(window.Av2)info=window.Av2.pre(info);const hx=v=>/^#[0-9a-f]{6}$/i.test(v)?v:null;const sk=lam(info.color||'#e8b98f'),shirt=lam(info.shirt||color||'#e0594a'),pants=lam(info.pants||'#2c3a5a'),outfit=info.outfit|0,hair=info.avatar|0,bt=info.body|0,hd=info.head|0,smooth=(info.limbs|0)===1,face=info.face|0,acc=info.acc|0;const legs=[],arms=[];
 const BD=[[.82,.84,.8,.76,.32,.64],[.62,.84,.8,.76,.22,.64],[1.02,.86,.74,.7,.4,.66],[.78,1.0,1.1,.9,.28,.62],[.9,.7,.5,.55,.34,.9]];const [tw,th,ll,al,lw,hs]=BD[bt]||BD[0];const k=hs/.64;
 const jk=lam('#2a2e36'),ty=ll+th/2,hy=ll+th+hs/2+.03,fz=hd===1?hs*.55:hs*.5+.01,top=hy+hs/2;
 g.add(box(tw,th,.44,shirt,0,ty,0));
 if(hd===1)g.add(mesh(new THREE.SphereGeometry(hs*.58,16,12),sk,0,hy,0));else g.add(box(hs,hs,hs*.97,sk,0,hy,0));
 {const bk=lam('#101418'),wh=lam('#ffffff'),rd=lam('#d84a5a'),F=(w,h,d,m,x,y,z)=>g.add(box(w*k,h*k,d,m,x*k,hy+y*k,fz+(z||0)));
  const eyes=(h_=.15,y=.08)=>{for(const s_ of[-1,1])F(.09,h_,.04,bk,s_*.15,y)};const smile=(w=1)=>{for(const [x,y] of[[-.2,-.1],[-.1,-.16],[0,-.18],[.1,-.16],[.2,-.1]])F(.09*w,.07,.04,bk,x*w,y)};
  if(face===1){eyes();F(.36,.1,.04,wh,0,-.15);smile(.9);F(.3,.04,.05,wh,0,-.12,.01)}
  else if(face===2){F(.09,.15,.04,bk,.15,.08);F(.14,.04,.04,bk,-.15,.09);smile()}
  else if(face===3){eyes();F(.3,.06,.04,bk,0,-.16)}
  else if(face===4){eyes(.2,.1);F(.14,.18,.04,bk,0,-.17)}
  else if(face===5){F(.5,.13,.06,bk,0,.08);F(.1,.04,.06,bk,0,.1);smile()}
  else if(face===6){eyes();smile();F(.1,.12,.05,rd,.06,-.24)}
  else if(face===7){eyes(.12,.06);F(.16,.04,.04,bk,-.15,.17);F(.16,.04,.04,bk,.15,.17);for(const [x,y] of[[-.2,-.2],[-.1,-.14],[0,-.12],[.1,-.14],[.2,-.2]])F(.09,.07,.04,bk,x,y)}
  else if(face!==99){eyes();smile()}}
 if(outfit===1){for(const d of[-.2,0,.2])g.add(box(tw+.06,.07,.46,lam('#e9e3c5'),0,ty+d*th,0))}
 if(outfit===2)g.add(box(.06,th-.06,.45,lam('#d8dcd8'),0,ty,0));
 if(outfit===5){for(const s of[-1,1])g.add(box(tw*.36,th*.96,.5,jk,s*tw*.32,ty,0));g.add(box(tw+.04,.12,.5,jk,0,ll+th-.06,0))}
 if(outfit===6){g.add(box(tw*.8,.22,.3,shirt,0,ll+th+.05,-.3));g.add(box(tw*.55,.22,.1,lam('#00000022'),0,ll+th*.25,.24))}
 if(outfit===7){const ar=lam('#9aa4ad');g.add(box(tw*.94,th*.7,.5,ar,0,ty+.02,0));for(const s of[-1,1])g.add(box(lw*1.2,.14,.4,ar,s*(tw/2+lw/2),ll+th-.02,0));g.add(box(.18,.18,.52,lam('#f0c040'),0,ty+.05,0))}
 if(outfit===8){g.add(box(tw*.62,th*.55,.48,pants,0,ty-.12,0));for(const s of[-1,1])g.add(box(.08,th*.5,.47,pants,s*tw*.26,ty+.2,0))}
 const dress=outfit===3||outfit===4;if(dress)g.add(mesh(new THREE.ConeGeometry(tw*.76,.95,10),outfit===3?shirt:pants,0,ll+.1,0));
 for(const s of[-1,1]){const lp=new THREE.Group();lp.position.set(s*tw*.24,ll,0);const lm_=dress?sk:pants;if(smooth){lp.add(mesh(new THREE.CylinderGeometry(lw*.5,lw*.46,ll,10),lm_,0,-ll/2,0));lp.add(box(lw*.9,.12,lw*1.5,lam('#f4f4f4'),0,-ll+.06,lw*.2))}else{lp.add(box(lw,ll,lw*1.05,lm_,0,-ll/2,0));lp.add(box(lw*1.08,.13,lw*1.5,lam(info.boots||'#2b2f38'),0,-ll+.065,lw*.22));lp.add(box(lw*1.06,.05,lw*1.08,lam('#ffffff55'),0,-ll+.16,0))}g.add(lp);legs.push(lp);
  const ap=new THREE.Group();ap.position.set(s*(tw/2+lw/2+.02),ll+th-.1,0);const am=(outfit===2||outfit===5||outfit===6)?(outfit===5?jk:shirt):sk;if(smooth){ap.add(mesh(new THREE.CylinderGeometry(lw*.45,lw*.4,al,10),am,0,-al/2+.05,0));ap.add(mesh(new THREE.SphereGeometry(lw*.5,10,8),sk,0,-al+.05,0))}else{ap.add(box(lw,al,lw*1.05,am,0,-al/2+.05,0));if(am!==sk)ap.add(box(lw*1.02,.2,lw*1.07,sk,0,-al+.1,0))}{const gl=lam(info.gloves||'#2b2f38');ap.add(box(lw*1.12,.15,lw*1.18,gl,0,-al+.08,0))}g.add(ap);arms.push(ap)}
 const bl=lam('#2b2f38');g.add(box(tw+.04,.09,.47,bl,0,ll+.09,0));g.add(box(.14,.1,.04,lam('#e8c34a'),0,ll+.09,.24));g.add(box(.18,.07,.2,sk,0,ll+th+.02,0));g.add(box(tw*.5,.04,.46,lam('#ffffff40'),0,ll+th-.03,0));

 const hc=hx(info.hairc)||{1:'#44392d',2:'#f1d08c',3:'#44392d',4:'#23211f',5:'#f1d08c',6:'#b5651d',7:'#2a8f5a',8:'#23211f',9:'#3a2a1f',10:'#a05a2a',11:'#f1d08c'}[hair];
 if(hc){const hm=lam(hc);if(hair===9){g.add(mesh(new THREE.SphereGeometry(hs*.78,12,10),hm,0,hy+.12*k,-.05))}else if(hd===1)g.add(mesh(new THREE.SphereGeometry(hs*.6,14,8,0,Math.PI*2,0,Math.PI*.52),hm,0,hy+.02,0));else g.add(box(hs+.04,.14*k,hs+.02,hm,0,top,0));
  if(hd===0&&hair!==7&&hair!==9){g.add(box(.5*k,.07*k,.1*k,hm,0,hy+.15*k,hs*.4));g.add(box(.46*k,.26*k,.06,hm,0,hy+.18*k,-hs*.48));for(const s of[-1,1])g.add(box(.04,.14*k,.2*k,hm,s*hs*.5,hy+.15*k,-.04))}
  if(hair===2)for(const s of[-1,1])g.add(cone(.1*k,.22*k,hm,s*.24*k,top+.16*k,0));
  if(hair>=3&&hair<=5){g.add(box(hs*.88,hs*1.1,.12,hm,0,hy-.05*k,-hs*.56));for(const s of[-1,1])g.add(box(.1,.6*k,.3*k,hm,s*hs*.52,hy-.05*k,-.1))}
  if(hair===5){for(const s of[-1,1]){const b=cone(.09*k,.2*k,lam('#ff6f9f'),s*.12*k,top+.18*k,-.02);b.rotation.z=s*1.2;g.add(b)}g.add(sph(.07*k,lam('#ff6f9f'),0,top+.16*k,-.02))}
  if(hair===6){for(const [x,z,h_] of[[-.22,0,.34],[-.08,.1,.4],[.08,-.05,.44],[.22,.05,.34],[0,-.18,.3]])g.add(cone(.12*k,h_*k,hm,x*k,top+h_*k/2,z*k))}
  if(hair===7){for(let i=-3;i<=3;i++)g.add(box(.14*k,(.3+.08*(3-Math.abs(i)))*k,.16*k,hm,0,top+.12*k,i*.1*k))}
  if(hair===8){g.add(sph(.2*k,hm,0,top+.2*k,-.05))}
  if(hair===10){g.add(box(hs*.96,hs*.55,.12,hm,0,hy-.1*k,-hs*.54));for(const s of[-1,1])g.add(box(.1,.4*k,hs*.7,hm,s*hs*.52,hy-.02*k,-.05))}
  if(hair===11){g.add(box(hs*.9,hs*.5,.1,hm,0,hy+.05*k,-hs*.52));g.add(box(.16*k,.7*k,.14*k,hm,0,hy-.25*k,-hs*.62))}}
 if(acc){const ac=lam(hx(info.accc)||{1:'#2f6fd0',2:'#f5c518',3:'#d84a5a',4:'#6a3fb5',5:'#333a44',6:'#101418',7:'#8a5a2a',8:'#e8b98f'}[acc]||'#888');
  if(acc===1){g.add(box(hs+.08,.2*k,hs+.06,ac,0,top+.06*k,0));g.add(box(hs*.8,.05,.34*k,ac,0,top-.02*k,hs*.62))}
  else if(acc===2){g.add(box(hs*.9,.14*k,hs*.9,ac,0,top+.08*k,0));for(const [x,z] of[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3],[0,0]])g.add(cone(.08*k,.3*k,ac,x*hs,top+.28*k,z*hs))}
  else if(acc===3){g.add(mesh(new THREE.SphereGeometry(hs*.62,12,8,0,Math.PI*2,0,Math.PI*.5),ac,0,top-.18*k,0));g.add(sph(.08*k,lam('#ffffff'),0,top+.32*k,0))}
  else if(acc===4){g.add(cone(.34*k,.8*k,ac,0,top+.4*k,0));g.add(cyl(.62*k,.62*k,.05,ac,0,top+.02,0))}
  else if(acc===5){g.add(box(hs+.04,.08,.1,ac,0,top+.05*k,0));for(const s of[-1,1]){g.add(box(.14*k,.3*k,.28*k,ac,s*(hs/2+.06),hy,0));g.add(box(.06,.4*k,.1,ac,s*(hs/2+.03),hy+.25*k,0))}}
  else if(acc===6){const lens=lam('#222a33');for(const s of[-1,1]){g.add(box(.24*k,.2*k,.05,lens,s*.17*k,hy+.08*k,fz+.04));g.add(box(.3*k,.05,.04,ac,s*.17*k,hy+.2*k,fz+.04))}g.add(box(.1*k,.04,.04,ac,0,hy+.1*k,fz+.04))}
  else if(acc===7){g.add(box(tw*.8,th*.8,.28,ac,0,ty,-.36));g.add(box(tw*.5,.2,.1,lam('#00000033'),0,ty-.1,-.52))}
  else if(acc===8){for(const s of[-1,1]){const e=cone(.14*k,.3*k,ac,s*.22*hs,top+.14*k,0);g.add(e)}}}
 if(window.AboxAv)window.AboxAv.post(g,info,{tw,th,ll,hs,ty,hy,top,k,lw,legs,dress});if(window.Av2)try{window.Av2.post(g,info,{tw,th,ll,hs,ty,hy,top,k,lw,legs,arms,al,hd,dress})}catch(e){}
 if(name){const lb=label(name,'',color||info.color||'#ffffff');lb.position.y=hy+hs/2+.65+(acc===4?.5:0);g.add(lb)}
 g.userData={legs,arms,phase:0};return window.Blocky?window.Blocky.wrap(g,info):g}
function Game(host,opts){this.opts=opts;this.el=document.createElement('div');this.el.className='c3d';host.append(this.el);
 const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;
 this.r=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});this.r.setPixelRatio(Math.min(devicePixelRatio||1,1.5));this.r.setSize(w,h);this.el.append(this.r.domElement);this.r.domElement.className='c3dcanvas';
 this.scene=new THREE.Scene();this.scene.background=new THREE.Color('#9fd8f0');this.scene.fog=new THREE.Fog('#9fd8f0',45,95);
 this.cam=new THREE.PerspectiveCamera(60,w/h,.1,200);
 this.scene.add(new THREE.HemisphereLight('#e8f4ff','#4a6a45',.62));const sun=new THREE.DirectionalLight('#fff3d0',.5);sun.position.set(20,40,10);this.scene.add(sun);
 this.build();this.chars={};this.beltMeshes={};this.avatars={};this.baseSig={};this.pos={x:0,z:0,r:0};this.yaw=0;this.pitch=.5;this.zoom=10;this.keys={};this.joy={x:0,y:0};this.snap=null;this.snapAt=0;this.me='';this.placed=false;this.clock=0;this.lastSend=0;
 this.input();this.running=true;this.last=performance.now();const loop=t=>{if(!this.running)return;this.frame(t);this.raf=requestAnimationFrame(loop)};this.raf=requestAnimationFrame(loop)}
Game.prototype.build=function(){const S=this.scene;
 const ground=mesh(new THREE.CircleGeometry(48,40),lam('#58a84a'));ground.rotation.x=-Math.PI/2;S.add(ground);
 const plaza=mesh(new THREE.CircleGeometry(19,36),lam('#a9a27f'),0,.02,0);plaza.rotation.x=-Math.PI/2;S.add(plaza);
 S.add(box(30,.3,3.4,lam('#3b4252'),0,.2,0));for(let x=-14;x<=14;x+=2)S.add(box(.15,.02,3,lam('#e8b422'),x,.37,0));for(const z of[-1.8,1.8])S.add(box(30,.5,.2,lam('#e0e6ea'),0,.4,z));
 {const L=label('السير','اشتري من هنا','#8be3a5');L.position.set(0,3.2,-3);S.add(L)}
 this.bases=[];for(let i=0;i<6;i++){const b=baseCenter(i),g=new THREE.Group();g.position.set(b.x,0,b.z);g.rotation.y=-b.a;const hue=['#e0594a','#4a8ce0','#e0b13a','#8a5ae0','#3ac0a0','#e07ab0'][i];g.add(box(10.6,.3,11.6,lam(hue),0,.15,0));g.add(box(10,.32,11,lam('#c9d3c4'),0,.17,0));
  const sign=label('قاعدة '+(i+1),'','#fff');sign.position.set(-6,3,0);g.add(sign);for(const z of[-5.6,5.6])g.add(box(10.6,.8,.2,lam(hue),0,.7,z));g.add(box(.2,.8,11.6,lam(hue),5.3,.7,0));
  const dome=mesh(new THREE.SphereGeometry(8,16,10,0,Math.PI*2,0,Math.PI/2),new THREE.MeshBasicMaterial({color:'#6bd0ff',transparent:true,opacity:.22,side:THREE.DoubleSide}));dome.visible=false;g.add(dome);
  S.add(g);this.bases.push({g,dome,sign,hue});
  for(let k=0;k<CFG.slots;k++){const p=pedestalPos(i,k);S.add(cyl(.9,1.0,.3,lam('#b9c3ba'),p.x,.45,p.z))}}
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2+.2,x=Math.cos(a)*43,z=Math.sin(a)*43;S.add(cyl(.3,.4,2.2,lam('#7a5a3a'),x,1.1,z));S.add(cone(2,4,lam('#2f8a4a'),x,4,z))}};
Game.prototype.input=function(){const self=this,el=this.r.domElement;
 this.joyEl=document.createElement('div');this.joyEl.className='c3djoy';this.joyEl.innerHTML='<span></span>';this.el.append(this.joyEl);
 this.jy=0;this.jv=0;this.jumpReq=false;this.jumpEl=document.createElement('button');this.jumpEl.type='button';this.jumpEl.className='c3djump';abJumpSet(this.jumpEl,false);this.jumpEl.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();this.jumpReq=true});this.el.append(this.jumpEl);
 const knob=this.joyEl.firstChild;let jid=null;
 const jm=e=>{const r=this.joyEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}this.joy.x=dx;this.joy.y=dy;knob.style.transform='translate('+dx*34+'px,'+dy*34+'px)'};
 this.joyEl.addEventListener('pointerdown',e=>{jid=e.pointerId;try{this.joyEl.setPointerCapture(e.pointerId)}catch(_){}jm(e);e.preventDefault()});
 this.joyEl.addEventListener('pointermove',e=>{if(e.pointerId===jid)jm(e)});
 const je=e=>{if(e.pointerId===jid){jid=null;this.joy.x=this.joy.y=0;knob.style.transform=''}};this.joyEl.addEventListener('pointerup',je);this.joyEl.addEventListener('pointercancel',je);
 let cid=null,lx=0,ly=0;const pts=new Map();let pinch0=0,zoom0=0;
 el.addEventListener('pointerdown',e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});try{el.setPointerCapture(e.pointerId)}catch(_){}if(pts.size===1){cid=e.pointerId;lx=e.clientX;ly=e.clientY}else if(pts.size===2){cid=null;const a=[...pts.values()];pinch0=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);zoom0=this.zoom}});
 el.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===2){const a=[...pts.values()];const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(pinch0>0&&d>0)this.zoom=Math.max(4,Math.min(22,zoom0*pinch0/d));return}if(e.pointerId!==cid)return;this.yaw-=(e.clientX-lx)*.008;this.pitch=Math.max(.12,Math.min(1.25,this.pitch+(e.clientY-ly)*.006));lx=e.clientX;ly=e.clientY});
 const ce=e=>{pts.delete(e.pointerId);if(e.pointerId===cid)cid=null;if(pts.size<2)pinch0=0};el.addEventListener('pointerup',ce);el.addEventListener('pointercancel',ce);
 el.addEventListener('wheel',e=>{e.preventDefault();this.zoom=Math.max(4,Math.min(22,this.zoom*(1+(e.deltaY>0?1:-1)*.1)))},{passive:false});
 this._kd=e=>{this.keys[e.key.toLowerCase()]=true};this._ku=e=>{this.keys[e.key.toLowerCase()]=false};addEventListener('keydown',this._kd);addEventListener('keyup',this._ku);
 this._rs=()=>{const h=this.el.parentElement||document.body,w=h.clientWidth||innerWidth,hh=h.clientHeight||innerHeight;this.r.setSize(w,hh);this.cam.aspect=w/hh;this.cam.updateProjectionMatrix()};addEventListener('resize',this._rs)};
Game.prototype.setSnap=function(s,me){this.snap=s;this.snapAt=performance.now();this.me=me;
 const mine=s.pl[me];if(mine&&!this.placed){const bc=baseCenter(mine.s);this.pos.x=bc.x*.55;this.pos.z=bc.z*.55;this.yaw=Math.atan2(this.pos.x,this.pos.z);this.placed=true}
 for(const id in s.pl){const p=s.pl[id];const avKey=JSON.stringify(p.av||null);if(this.avatars[id]&&this.avatars[id].userData.avKey!==avKey){this.avatars[id].traverse(x=>{x.geometry?.dispose?.();if(x.material)[].concat(x.material).forEach(m=>m.dispose?.())});this.scene.remove(this.avatars[id]);delete this.avatars[id]}if(!this.avatars[id]){const col=['#e0594a','#4a8ce0','#e0b13a','#8a5ae0','#3ac0a0','#e07ab0'][p.s%6];const a=makeAvatar(col,id===me?'إنت':p.n,p.av);a.userData.avKey=avKey;a.userData.tx=p.x;a.userData.tz=p.z;a.position.set(p.x,0,p.z);this.scene.add(a);this.avatars[id]=a}const a=this.avatars[id];a.userData.tx=p.x;a.userData.tz=p.z;a.userData.tr=p.r;a.userData.ty=p.y||0}
 for(const id in this.avatars)if(!s.pl[id]){this.scene.remove(this.avatars[id]);delete this.avatars[id]}
 // bases
 s.st.forEach(()=>{});for(const id in s.pl){const p=s.pl[id],b=this.bases[p.s];if(!b)continue;b.dome.visible=p.sh>0;const sig=p.o.join(',')+'|'+s.st.filter(x=>x[1]===id).map(x=>x[2]).join(',');if(this.baseSig[p.s]!==sig){this.baseSig[p.s]=sig;(this.chars[p.s]||[]).forEach(o=>this.scene.remove(o));this.chars[p.s]=p.o.map((cid,k)=>{const o=makeChar(cid),pp=pedestalPos(p.s,k),bc=baseCenter(p.s);o.position.set(pp.x,.6,pp.z);o.rotation.y=Math.atan2(-pp.x,-pp.z)+0;o.userData.base=.6;o.userData.cid=cid;o.userData.k=k;o.userData.owner=id;const lb=label(CATALOG[cid].name,'+'+CATALOG[cid].income+'/ث',TIERCOL[CATALOG[cid].tier],cid);lb.position.y=o.userData.h+.9;o.add(lb);if(s.st.some(x=>x[1]===id&&x[2]===cid)){const al=mesh(new THREE.TorusGeometry(1.2,.08,6,20),new THREE.MeshBasicMaterial({color:'#ff3b3b'}),0,.1,0);al.rotation.x=Math.PI/2;o.add(al);o.userData.alarm=al}this.scene.add(o);return o})}
  const sg=this.bases[p.s].sign;this.bases[p.s].signName!==p.n&&(this.bases[p.s].signName=p.n,this.bases[p.s].g.remove(sg),this.bases[p.s].sign=label(id===me?'قاعدتك':p.n,'','#fff'),this.bases[p.s].sign.position.set(-6,3,0),this.bases[p.s].g.add(this.bases[p.s].sign))}
 for(let i=0;i<6;i++)if(!Object.values(s.pl).some(p=>p.s===i)){(this.chars[i]||[]).forEach(o=>this.scene.remove(o));this.chars[i]=[];this.baseSig[i]='';this.bases[i].dome.visible=false;if(this.bases[i].signName){this.bases[i].g.remove(this.bases[i].sign);this.bases[i].sign=label('قاعدة '+(i+1),'','#fff');this.bases[i].sign.position.set(-6,3,0);this.bases[i].g.add(this.bases[i].sign);this.bases[i].signName=''}}
 // belt
 const live={};for(const [uid,cid] of s.belt){live[uid]=1;if(!this.beltMeshes[uid]){const o=makeChar(cid);o.userData.cid=cid;o.userData.uid=uid;const lb=label(CATALOG[cid].name,CATALOG[cid].price+' ج',TIERCOL[CATALOG[cid].tier],cid);lb.position.y=o.userData.h+.9;o.add(lb);o.rotation.y=Math.PI;this.scene.add(o);this.beltMeshes[uid]=o}}
 for(const u in this.beltMeshes)if(!live[u]){this.scene.remove(this.beltMeshes[u]);delete this.beltMeshes[u]}};
Game.prototype.nearest=function(){const s=this.snap;if(!s||!s.pl[this.me])return null;let best=null,bd=1e9;const mine=s.pl[this.me];
 for(const [uid,cid,age] of s.belt){const x=beltX(age+(performance.now()-this.snapAt)),d=Math.hypot(this.pos.x-x,this.pos.z);if(d<GEO.reachBuy&&d<bd){bd=d;best={t:'buy',uid,cid,label:'اشتري '+CATALOG[cid].name+' · '+CATALOG[cid].price+' ج',afford:mine.m>=CATALOG[cid].price}}}
 if(best)return best;
 for(const id in s.pl){const p=s.pl[id],pl=p.o;for(let k=0;k<pl.length;k++){const pp=pedestalPos(p.s,k),d=Math.hypot(this.pos.x-pp.x,this.pos.z-pp.z);if(d<3.4&&d<bd){bd=d;best=id===this.me?{t:'sell',slot:k,cid:pl[k],label:'بيع '+CATALOG[pl[k]].name+' · '+Math.floor(CATALOG[pl[k]].price*CFG.sellBack)+' ج'}:{t:'steal',target:id,slot:k,cid:pl[k],label:'اسرق '+CATALOG[pl[k]].name+' من '+p.n,blocked:p.sh>0}}}}
 return best};
Game.prototype.frame=function(t){const dt=Math.min(.1,(t-this.last)/1000);this.last=t;this.clock+=dt;const k=this.keys;
 if((this.jumpReq||k[' ']||k.spacebar)&&this.jy===0){this.jv=8.2}this.jumpReq=false;if(this.jy>0||this.jv>0){this.jv-=26*dt;this.jy+=this.jv*dt;if(this.jy<=0){this.jy=0;this.jv=0}}this.pos.y=Math.round(this.jy*100)/100;
 let ix=this.joy.x+((k.d||k.arrowright)?1:0)-((k.a||k.arrowleft)?1:0),iy=this.joy.y+((k.s||k.arrowdown)?1:0)-((k.w||k.arrowup)?1:0);const l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l}
 if(k.q)this.yaw+=dt*1.8;if(k.e)this.yaw-=dt*1.8;
 // forward = away from camera. Camera sits behind at +yaw direction.
 const fx=-Math.sin(this.yaw),fz=-Math.cos(this.yaw),rx=-fz,rz=fx;let mx=fx*(-iy)+rx*ix,mz=fz*(-iy)+rz*ix;
 // screen-right = camera right vector
 const cr={x:Math.cos(this.yaw),z:-Math.sin(this.yaw)};mx=fx*(-iy)+cr.x*ix;mz=fz*(-iy)+cr.z*ix;
 const mv=Math.hypot(mx,mz);if(mv>.05){this.pos.x+=mx*(this.speed||7)*dt;this.pos.z+=mz*(this.speed||7)*dt;this.pos.r=Math.atan2(mx,mz);if(this.clampPos)this.clampPos();else{const kk=Math.hypot(this.pos.x,this.pos.z);if(kk>GEO.world){this.pos.x*=GEO.world/kk;this.pos.z*=GEO.world/kk}}}
 const me=this.avatars[this.me];if(me){me.position.x=this.pos.x;me.position.y=this.jy;me.position.z=this.pos.z;me.userData.moving=mv>.05;me.userData.bkSpd=mv*(this.speed||7);let dr=this.pos.r-me.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));if(mv>.05)me.rotation.y+=dr*Math.min(1,dt*14)}
 for(const id in this.avatars){if(id===this.me)continue;const a=this.avatars[id],u=a.userData,dx=u.tx-a.position.x,dz=u.tz-a.position.z;u.moving=Math.hypot(dx,dz)>.2;u.bkSpd=dt>0?Math.hypot(dx,dz)*Math.min(1,dt*8)/dt:0;a.position.x+=dx*Math.min(1,dt*8);a.position.z+=dz*Math.min(1,dt*8);a.position.y+=((u.ty||0)-a.position.y)*Math.min(1,dt*14);if(u.moving)a.rotation.y=Math.atan2(dx,dz)}
 for(const id in this.avatars){const a=this.avatars[id],u=a.userData;u.phase+=dt*(u.moving?11:0);const sw=u.moving?Math.sin(u.phase)*.8:0;u.legs[0].rotation.x=sw;u.legs[1].rotation.x=-sw;u.arms[0].rotation.x=-sw;u.arms[1].rotation.x=sw}
 const now=performance.now();if(this.snap){const el=now-this.snapAt;for(const uid in this.beltMeshes){const o=this.beltMeshes[uid],b=this.snap.belt.find(x=>x[0]==uid);if(b){o.position.set(beltX(b[2]+el),.75+Math.sin(this.clock*3+o.userData.cid)*.08,0)}}
  for(const s in this.chars)for(const o of this.chars[s]){o.position.y=.6+Math.sin(this.clock*2+o.userData.k)*.05;if(o.userData.ring)o.userData.ring.rotation.z+=dt;if(o.userData.crown)o.userData.crown.rotation.y+=dt*2;if(o.userData.orb)o.userData.orb.rotation.y+=dt*2.5;if(o.userData.alarm)o.userData.alarm.scale.setScalar(1+.2*Math.sin(this.clock*14))}
  for(const uid in this.beltMeshes){const o=this.beltMeshes[uid];if(o.userData.ring)o.userData.ring.rotation.z+=dt;if(o.userData.crown)o.userData.crown.rotation.y+=dt*2;if(o.userData.orb)o.userData.orb.rotation.y+=dt*2.5}}
 // label culling
 for(const o of Object.values(this.avatars).concat(Object.values(this.beltMeshes),...Object.values(this.chars))){const d=Math.hypot(o.position.x-this.pos.x,o.position.z-this.pos.z);o.children.forEach(c=>{if(c.userData&&c.userData.isLabel)c.visible=d<(o.userData.legs?30:13)})}
 // camera
 const cx=this.pos.x+Math.sin(this.yaw)*Math.cos(this.pitch)*this.zoom,cz=this.pos.z+Math.cos(this.yaw)*Math.cos(this.pitch)*this.zoom,cy=Math.sin(this.pitch)*this.zoom+1.6;this.cam.position.lerp(new THREE.Vector3(cx,cy,cz),Math.min(1,dt*12));this.cam.lookAt(this.pos.x,1.6,this.pos.z);
 if(now-this.lastSend>100){this.lastSend=now;this.opts.onPos&&this.opts.onPos(this.pos)}
 this.opts.onFrame&&this.opts.onFrame(this.nearest());
 if(this.preRender)this.preRender();this.r.render(this.scene,this.cam)};
Game.prototype.destroy=function(){this.running=false;cancelAnimationFrame(this.raf);removeEventListener('keydown',this._kd);removeEventListener('keyup',this._ku);removeEventListener('resize',this._rs);this.scene.traverse(o=>{if(o.geometry)o.geometry.dispose()});this.r.dispose();this.el.remove()};
window.Collect3D={Game,makeChar,makeAvatar,TIERCOL};
})();
