/* Blocky characters (Kenney Blocky Characters 2.0, CC0) for Ablox.
   Lazy-loaded GLB models (bk/bk-a.js .. bk-r.js) played with AnimationMixer (idle/walk/sprint).
   info.bc = 1..18 picks a character; 0/absent keeps the original avatar.
   Clothes photo: cropped onto the torso panel, stored on this device only (never uploaded). */
(function(){'use strict';
const LET='abcdefghijklmnopqr',NAMES=['بدون (الأصلي)'].concat([...LET.toUpperCase()].map(l=>'شخصية '+l));
const cache={},loading={},live=new Set();let gl=null,running=false,last=0;
const PK='ablox_bphoto',TORSO=[48,392,64,72];
const loadScript=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('load '+src));document.head.appendChild(s)});
const b64buf=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer};
const photoURL=()=>{try{return localStorage.getItem(PK)||''}catch(e){return ''}};
let photoImg=null,photoSrc='';
function getPhoto(cb){const u=photoURL();if(!u){photoImg=null;photoSrc='';cb(null);return}if(photoImg&&photoSrc===u&&photoImg.complete){cb(photoImg);return}const im=new Image();im.onload=()=>{photoImg=im;photoSrc=u;cb(im)};im.onerror=()=>cb(null);im.src=u}
function ensure(c){if(cache[c])return Promise.resolve(cache[c]);if(loading[c])return loading[c];
 return loading[c]=(async()=>{
  if(!THREE.GLTFLoader){if(!gl)gl=loadScript('gltfloader.js');await gl}
  await loadScript('bk/bk-'+c+'.js');const d=window.__bk[c],url='data:image/png;base64,'+d.t;
  const mgr=new THREE.LoadingManager();mgr.setURLModifier(u=>/texture-/.test(u)?url:u);
  const g=await new Promise((res,rej)=>new THREE.GLTFLoader(mgr).parse(b64buf(d.g),'',res,rej));
  g.scene.traverse(o=>{if(o.isMesh){o.frustumCulled=false;const m=o.material;if(m&&m.map){m.map.encoding=THREE.LinearEncoding;m.map.magFilter=THREE.NearestFilter;m.map.minFilter=THREE.LinearFilter;m.map.generateMipmaps=false;m.map.needsUpdate=true}}});
  const bi=new Image();bi.src=url;try{await bi.decode()}catch(e){}
  const box=new THREE.Box3().setFromObject(g.scene);
  const anim={};for(const a of g.animations)anim[a.name]=a;
  delete window.__bk[c];
  return cache[c]={scene:g.scene,anim,top:box.max.y,base:bi}})()}
function mine(info){try{if(Blocky.pv)return true;if(typeof profileData==='undefined'||!profileData||!info)return false;const P=profileData;return (P.bc|0)===(info.bc|0)&&P.color===info.color&&P.shirt===info.shirt&&P.pants===info.pants&&(P.ex||'')===(info.ex||'')}catch(e){return false}}
function paint(m,e){ /* put the saved photo on the torso of instance m */
 getPhoto(im=>{m.traverse(o=>{if(!o.isMesh)return;const base=e.scene.getObjectByName(o.name)||o;const src=base.material;if(!src||!src.map)return;
  if(!im){if(o.userData.bkOwn){o.material.dispose();o.material=src;o.userData.bkOwn=0}return}
  const img=e.base,cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;const s=img.width/512,x=cv.getContext('2d');x.drawImage(img,0,0);x.drawImage(im,TORSO[0]*s,TORSO[1]*s,TORSO[2]*s,TORSO[3]*s);
  const t=new THREE.CanvasTexture(cv);t.flipY=false;t.wrapS=src.map.wrapS;t.wrapT=src.map.wrapT;t.encoding=THREE.LinearEncoding;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;
  if(o.userData.bkOwn){o.material.map.dispose();o.material.map=t;o.material.needsUpdate=true}else{const nm=src.clone();nm.map=t;o.material=nm;o.userData.bkOwn=1}})})}
function attach(g,c,e,own){if(g.userData.bkDone)return;g.userData.bkDone=1;
 for(const ch of g.children.slice())if(!ch.isSprite){g.remove(ch);ch.traverse(x=>{x.geometry&&x.geometry.dispose&&x.geometry.dispose()})}
 const m=e.scene.clone(true),sc=2.3/e.top;m.scale.setScalar(sc);g.add(m);
 for(const ch of g.children)if(ch.isSprite)ch.position.y=2.3+.55;
 const mx=new THREE.AnimationMixer(m),u=g.userData,idle=e.anim.idle&&mx.clipAction(e.anim.idle),walk=e.anim.walk&&mx.clipAction(e.anim.walk),sprint=e.anim.sprint&&mx.clipAction(e.anim.sprint);
 if(idle){idle.play();idle.setEffectiveWeight(1)}if(walk){walk.play();walk.setEffectiveWeight(0)}if(sprint){sprint.play();sprint.setEffectiveWeight(0)}
 u.legs=[new THREE.Object3D(),new THREE.Object3D()];u.arms=[new THREE.Object3D(),new THREE.Object3D()];
 u.bkLegs=['leg-left','leg-right'].map(n=>m.getObjectByName(n)||new THREE.Object3D());u.bkArms=['arm-left','arm-right'].map(n=>m.getObjectByName(n)||new THREE.Object3D());u.bkDL=u.legs;u.bkDA=u.arms;
 u.bkMixer=mx;u.bkIdle=idle;u.bkWalk=walk;u.bkSprint=sprint;u.bkB=0;u.bkW=0;u.bkModel=m;u.bkEntry=e;
 mx.update(Math.random()*1.5);
 if(own)paint(m,e);
 live.add(g);if(!running){running=true;last=performance.now();requestAnimationFrame(tick)}}
function tick(t){if(!live.size){running=false;return}requestAnimationFrame(tick);const dt=Math.min(.1,(t-last)/1000);last=t;
 for(const g of live){const u=g.userData;if(!g.parent){if(u.bkSeen){live.delete(g);u.bkMixer.stopAllAction();continue}}else u.bkSeen=1;
  if(u.bkManual!==u.bkWasManual){if(u.bkWasManual)for(const n of u.bkLegs.concat(u.bkArms))n.rotation.set(0,0,0);u.bkWasManual=u.bkManual}
  if(u.bkManual)continue;
  const tg=u.moving?1:0;u.bkB+=(tg-u.bkB)*Math.min(1,dt*10);if(Math.abs(tg-u.bkB)<.01)u.bkB=tg;
  const wT=u.bkSprint?Math.max(0,Math.min(1,((u.bkSpd||0)-7)/1.5)):(u.sprint?1:0);u.bkW+=(wT-u.bkW)*Math.min(1,dt*8);if(Math.abs(wT-u.bkW)<.02)u.bkW=wT;
  if(u.bkIdle)u.bkIdle.setEffectiveWeight(1-u.bkB);if(u.bkWalk){u.bkWalk.setEffectiveWeight(u.bkB*(1-u.bkW));u.bkWalk.timeScale=u.bkSprint?1:(u.sprint?1.5:1)}
  if(u.bkSprint)u.bkSprint.setEffectiveWeight(u.bkB*u.bkW);
  u.bkMixer.update(dt)}}
function wrap(g,info){const bc=info&&info.bc|0;if(!(bc>=1&&bc<=18))return g;const c=LET[bc-1];g.userData.bc=c;const own=mine(info);
 if(cache[c])attach(g,c,cache[c],own);else ensure(c).then(e=>attach(g,c,e,own)).catch(()=>{});return g}
/* set/clear the clothes photo. file = File from <input type=file>. Resolves true when saved. */
function setPhotoFile(file){return new Promise(res=>{if(!file||!/^image\//.test(file.type||'image/x')){res(false);return}
 const url=URL.createObjectURL(file),im=new Image();im.onload=()=>{try{const W=128,H=144,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  const r=W/H,ir=im.width/im.height;let sw=im.width,sh=im.height,sx=0,sy=0;if(ir>r){sw=im.height*r;sx=(im.width-sw)/2}else{sh=im.width/r;sy=(im.height-sh)/2}
  x.drawImage(im,sx,sy,sw,sh,0,0,W,H);localStorage.setItem(PK,cv.toDataURL('image/jpeg',.88));res(true)}catch(e){res(false)}URL.revokeObjectURL(url)};im.onerror=()=>{URL.revokeObjectURL(url);res(false)};im.src=url})}
function clearPhoto(){try{localStorage.removeItem(PK)}catch(e){}photoImg=null;photoSrc=''}
const Blocky={NAMES,LET,wrap,ensure,setPhotoFile,clearPhoto,hasPhoto:()=>!!photoURL(),photoURL,pv:0,_live:()=>live.size,_cache:()=>Object.keys(cache)};
window.Blocky=Blocky;
if(typeof infoSafe==='function'){const _is=infoSafe;infoSafe=function(i){const r=_is(i);if(i&&Number.isInteger(i.bc)&&i.bc>=1&&i.bc<=18)r.bc=i.bc;return r}}
})();
