'use strict';
/* 3D world for the garden map. Original models and layout. Extends Collect3D.Game. */
(function(){
const {Game}=Collect3D;const G=window.Garden;const {CROPS,WEATHER,MUTS,PETS,EGGS,SHOPS,baseCenter,plotPos,spawnPos,PER}=G;
const MC={},GC={};
const lam=(c,o)=>{const k=c+(o?JSON.stringify(o):'');return MC[k]||(MC[k]=new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})))};
const geo=(k,f)=>GC[k]||(GC[k]=f());
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);return o};
const sph=(r,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=mesh(geo('s'+r,()=>new THREE.SphereGeometry(r,9,7)),m,x,y,z);o.scale.set(sx,sy,sz);return o};
const box=(w,h,d,m,x,y,z)=>mesh(geo('b'+w+','+h+','+d,()=>new THREE.BoxGeometry(w,h,d)),m,x,y,z);
const cone=(r,h,m,x,y,z)=>mesh(geo('c'+r+','+h,()=>new THREE.ConeGeometry(r,h,8)),m,x,y,z);
const cyl=(r1,r2,h,m,x,y,z)=>mesh(geo('y'+r1+','+r2+','+h,()=>new THREE.CylinderGeometry(r1,r2,h,9)),m,x,y,z);
const lc={};
function label(text,sub,color,w){const key=text+'|'+sub+'|'+color;let s=lc[key];if(!s){const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.fillStyle='rgba(8,18,14,.72)';g.fillRect(4,4,248,88);g.textAlign='center';g.fillStyle=color||'#fff';g.font='bold 34px Tahoma,Arial,sans-serif';g.fillText(text,128,44,236);g.fillStyle='#ffe08a';g.font='bold 28px Tahoma,Arial,sans-serif';g.fillText(sub||'',128,80,236);s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:true,transparent:true}));s.userData.isLabel=true;lc[key]=s}const o=s.clone();o.scale.set(w||2.6,(w||2.6)*.375,1);return o}
function cropMesh(ci,stage,ready,muts){const C=CROPS[ci],g=new THREE.Group(),lf=lam(C.leaf),fr=lam(C.col),em=muts.length?MUTS[muts[muts.length-1]].col:null,fm=em?lam(C.col,{emissive:em,emissiveIntensity:.55}):fr;
 const body=new THREE.Group();g.add(body);const s=C.shape;
 if(s==='carrot'){for(let i=0;i<3;i++)body.add(cone(.09,.55,lf,(i-1)*.12,.5,0));if(ready)body.add(cone(.17,.55,fm,0,.12,0)).rotation.x=Math.PI}
 else if(s==='corn'){body.add(cyl(.06,.08,1.5,lf,0,.75,0));for(const k of[-1,1])body.add(box(.5,.05,.12,lf,k*.28,.9,0)).rotation.z=k*.5;if(ready)body.add(cyl(.12,.1,.5,fm,.12,1.0,0))}
 else if(s==='berry'){body.add(sph(.45,lf,0,.35,0,1,.75,1));if(ready)for(let i=0;i<5;i++){const a=i*1.3;body.add(sph(.12,fm,Math.cos(a)*.35,.38+(i%2)*.15,Math.sin(a)*.35))}}
 else if(s==='melon'){body.add(box(.5,.05,.4,lf,0,.12,0));if(ready){body.add(sph(.45,fm,0,.42,0,1.2,1,1));body.add(sph(.46,lam('#1f6f35'),0,.42,0,.3,1.02,1.02))}else body.add(sph(.16,lf,0,.2,0))}
 else if(s==='pumpkin'){body.add(box(.5,.05,.4,lf,0,.1,0));if(ready){body.add(sph(.5,fm,0,.4,0,1.15,.85,1.15));body.add(cyl(.05,.05,.2,lf,0,.8,0))}else body.add(sph(.16,lf,0,.2,0))}
 else if(s==='palm'){body.add(cyl(.1,.16,1.3,lam('#7a5230'),0,.65,0));for(let i=0;i<6;i++){const a=i*1.05;const l=box(.9,.05,.18,lf,Math.cos(a)*.45,1.4,Math.sin(a)*.45);l.rotation.y=-a;l.rotation.z=-.4;body.add(l)}if(ready)for(let i=0;i<4;i++)body.add(sph(.1,fm,Math.cos(i*1.6)*.2,1.25,Math.sin(i*1.6)*.2))}
 else if(s==='pepper'){body.add(sph(.4,lf,0,.35,0,1,.9,1));if(ready)for(let i=0;i<4;i++)body.add(cone(.08,.35,fm,Math.cos(i*1.6)*.3,.45,Math.sin(i*1.6)*.3)).rotation.x=Math.PI}
 else if(s==='cacao'){body.add(cyl(.1,.14,.9,lam('#6a4a2a'),0,.45,0));body.add(sph(.4,lf,0,1.0,0,1,.7,1));if(ready)for(let i=0;i<3;i++)body.add(sph(.14,fm,Math.cos(i*2.1)*.22,.75,Math.sin(i*2.1)*.22,1,1.5,1))}
 else if(s==='dragon'){body.add(sph(.4,lf,0,.3,0,1.2,.6,1.2));if(ready){body.add(sph(.28,fm,0,.55,0,1,1.25,1));for(let i=0;i<6;i++)body.add(cone(.05,.18,lf,Math.cos(i)*.26,.6+(i%3)*.1,Math.sin(i)*.26))}}
 else{body.add(cyl(.05,.05,.8,lf,0,.4,0));if(ready){for(let i=0;i<7;i++){const a=i*.9;const p=sph(.14,fm,Math.cos(a)*.3,.95,Math.sin(a)*.3,1,.4,1.6);p.rotation.y=-a;body.add(p)}body.add(sph(.12,lam('#ffe27a',{emissive:'#ffe27a',emissiveIntensity:.6}),0,.95,0))}else body.add(sph(.16,lf,0,.85,0))}
 const k=.45+.55*stage;body.scale.setScalar(k);g.userData.body=body;g.userData.ready=ready;
 if(ready&&em){const gl=mesh(geo('glow',()=>new THREE.SphereGeometry(.7,10,8)),new THREE.MeshBasicMaterial({color:em,transparent:true,opacity:.25}),0,.6,0);g.add(gl)}return g}
function petMesh(k){const d=PETS[k],g=new THREE.Group(),c=lam(d.col);g.add(sph(.34,c,0,.38,0,1,.9,1.15));g.add(sph(.22,c,0,.66,.3));g.add(sph(.05,lam('#101418'),-.09,.72,.5));g.add(sph(.05,lam('#101418'),.09,.72,.5));
 if(k===1)for(const s of[-1,1])g.add(box(.08,.4,.1,c,s*.1,1.0,.28));if(k===3||k===6)for(const s of[-1,1])g.add(cone(.07,.2,c,s*.13,.93,.28));
 if(k===4){for(const s of[-1,1])g.add(box(.4,.03,.25,lam('#fff',{transparent:true,opacity:.7}),s*.3,.6,-.05))}
 if(k===7||k===8)for(const s of[-1,1])g.add(box(.55,.03,.35,lam(d.col,{emissive:d.col,emissiveIntensity:.4}),s*.45,.6,-.1)).rotation.z=s*.35;
 if(k===5){g.add(sph(.34,lam('#3f7f4a'),0,.55,-.05,1,.5,1.1))}g.scale.setScalar(1.1);return g}
function eggMesh(e){const g=new THREE.Group();const col=['#f1e7cf','#8fd0ff','#ffcf5a'][e];g.add(sph(.34,lam(col,e?{emissive:col,emissiveIntensity:.35}:{}),0,.45,0,1,1.3,1));for(let i=0;i<5;i++)g.add(sph(.06,lam(['#c58b5a','#4a8ce0','#e0594a'][e]),Math.cos(i*1.3)*.3,.3+(i%3)*.2,Math.sin(i*1.3)*.3));return g}
function sprMesh(id){const g=new THREE.Group();g.add(cyl(.08,.1,.55,lam('#8a8f96'),0,.28,0));g.add(sph(.14,lam(id==='spr2'?'#ffcf3a':'#4aa8ff'),0,.62,0));for(let i=0;i<4;i++)g.add(box(.4,.03,.05,lam('#8a8f96'),0,.6,0)).rotation.y=i*Math.PI/4;return g}
function GardenGame(host,opts){Game.call(this,host,opts);this.pg={};this.pgSig={};this.pets={};this.petSig={};this.sel=null;this.wk=-1;this.parts=null;this.flash=0;this.scene.fog.near=70;this.scene.fog.far=150}
GardenGame.prototype=Object.create(Game.prototype);
GardenGame.prototype.clampPos=function(){this.pos.x=Math.max(-G.HW+.5,Math.min(G.HW-.5,this.pos.x));this.pos.z=Math.max(G.ZMIN+1,Math.min(G.ZMAX-.5,this.pos.z))};
GardenGame.prototype.build=function(){const S=this.scene;S.background=new THREE.Color('#8fd6ee');this.baseObjs=[];
 const gr=mesh(new THREE.PlaneGeometry(260,260),lam('#5faa52'),0,-.02,-30);gr.rotation.x=-Math.PI/2;S.add(gr);
 const plaza=mesh(new THREE.CylinderGeometry(14,14,.12,28),lam('#d9cfae'),0,.04,3);S.add(plaza);
 const HUE=['#e0594a','#4a8ce0','#e0b13a','#8a5ae0','#3ac0a0','#e07ab0'];
 // seed stall
 const stall=(x,z,col,title,sub,ic)=>{const g=new THREE.Group();g.position.set(x,0,z);g.add(box(4.2,.9,1.6,lam('#8a6a45'),0,.45,0));for(const s of[-1,1])g.add(cyl(.1,.1,3,lam('#6a4a2a'),s*2,1.5,.7));g.add(box(4.8,.2,2.4,lam(col),0,3,.3));for(let i=0;i<6;i++)g.add(box(.8,.05,2.4,lam(i%2?'#fff':col),-2+i*.8+.4,3.12,.3));
  const L=label(title,sub,'#fff',4.4);L.position.set(0,4.4,.3);g.add(L);ic(g);S.add(g)};
 stall(SHOPS.seed.x,SHOPS.seed.z,'#3f9f4a','محل البذور','كل ٥ دقايق تعبئة',g=>{for(let i=0;i<4;i++){g.add(box(.5,.35,.5,lam(CROPS[i].col),-1.4+i*.95,1.05,0));g.add(sph(.18,lam(CROPS[i+2].col),-1.4+i*.95,1.4,0))}});
 stall(SHOPS.gear.x,SHOPS.gear.z,'#4a6ae0','معدات وبيض','رشاش · سماد · بيض',g=>{for(let i=0;i<3;i++){const e=eggMesh(i);e.position.set(-1.2+i*1.2,.9,0);g.add(e)}});
 stall(SHOPS.sell.x,SHOPS.sell.z,'#e0a02a','نقطة البيع','بيع المحصول',g=>{for(let i=0;i<3;i++)g.add(box(.9,.5,.7,lam('#a07a4a'),-1.3+i*1.3,1.1,0));g.add(sph(.3,lam('#ffd23a',{emissive:'#ffd23a',emissiveIntensity:.5}),0,1.7,0))});
 for(let s=0;s<6;s++){const b=baseCenter(s),g=new THREE.Group();g.position.set(b.x,0,b.z);g.add(box(10.6,.14,15.6,lam(HUE[s]),0,.07,0));g.add(box(10,.16,15,lam('#7aa86a'),0,.09,0));
  for(const z of[-7.7,7.7])g.add(box(10.6,.6,.2,lam('#8a6a45'),0,.4,z));for(const x of[-5.2,5.2])g.add(box(.2,.6,15.6,lam('#8a6a45'),x,.4,0));
  const sg=label('جنينة '+(s+1),'',HUE[s],3.4);sg.position.set(0,3.2,8.2);g.add(sg);
  const cells=[];for(let i=0;i<24;i++){const pp=plotPos(s,i);const c=box(1.7,.16,1.7,lam('#6a4a2e'),pp.x-b.x,.19,pp.z-b.z);c.visible=i<G.P0;g.add(c);cells.push(c)}
  S.add(g);this.baseObjs.push({g,sign:sg,name:'',cells})}
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2+.1,x=Math.cos(a)*34,z=Math.sin(a)*40-30;S.add(cyl(.3,.4,2,lam('#7a5a3a'),x,1,z));S.add(cone(2.1,4.2,lam('#2f8a4a'),x,3.8,z))}
 S.fog=new THREE.Fog('#8fd6ee',70,150)};
GardenGame.prototype.setWeather=function(w){const k=w?w[0]:-1;if(k===this.wk)return;this.wk=k;const S=this.scene;S.background=new THREE.Color(k>=0?WEATHER[k].sky:'#8fd6ee');S.fog.color.set(k>=0?WEATHER[k].sky:'#8fd6ee');
 if(this.parts){S.remove(this.parts);this.parts.geometry.dispose();this.parts=null}
 if(k>=0){const n=260,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=(Math.random()-.5)*50;pos[i*3+1]=Math.random()*18;pos[i*3+2]=(Math.random()-.5)*50}const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.BufferAttribute(pos,3));const col=[ '#8fc6ff','#ffd23a','#c8c0ff','#ffffff','#ffcf3a'][k],sz=[.22,.3,.25,.3,.35][k];this.parts=new THREE.Points(geom,new THREE.PointsMaterial({color:col,size:sz,transparent:true,opacity:.85}));this.parts.frustumCulled=false;S.add(this.parts)}};
GardenGame.prototype.preRender=function(){const dt=.016;if(this.parts){const p=this.parts.geometry.attributes.position,k=this.wk,sp=[16,0,22,3,-1][k];for(let i=0;i<p.count;i++){let y=p.getY(i);if(k===1){p.setX(i,p.getX(i)+Math.sin(this.clock*2+i)*.02);p.setZ(i,p.getZ(i)+Math.cos(this.clock*2+i*1.7)*.02);y=y+Math.sin(this.clock*3+i)*.015}else y-=sp*dt;if(y<0)y=18;if(y>18)y=0;p.setY(i,y)}p.needsUpdate=true;this.parts.position.set(this.pos.x,0,this.pos.z)}
 if(this.wk===2){this.flash-=.016;if(this.flash<=0&&Math.random()<.004){this.flash=.12}this.scene.background.set(this.flash>0?'#d8dcff':WEATHER[2].sky)}
 for(const id in this.pg)for(const o of this.pg[id])if(o&&o.userData.ready){o.position.y=.03+Math.sin(this.clock*3+o.position.x)*.03}};
const key=q=>q?q[0]+':'+q[1]+':'+(q[2]>=q[3]?'R':Math.floor(q[2]/q[3]*6))+':'+(q[4]||[]).join('.'):'-';
GardenGame.prototype.syncGarden=function(s,me){
 for(const id in s.pl){const p=s.pl[id],bo=this.baseObjs[p.s],b=baseCenter(p.s);if(!bo)continue;
  if(bo.name!==p.n+(id===me?'*':'')){bo.name=p.n+(id===me?'*':'');bo.g.remove(bo.sign);bo.sign=label(id===me?'جنينتك':p.n,'',['#e0594a','#4a8ce0','#e0b13a','#8a5ae0','#3ac0a0','#e07ab0'][p.s],3.4);bo.sign.position.set(0,3.2,8.2);bo.g.add(bo.sign)}
  for(let i=0;i<24;i++)bo.cells[i].visible=i<p.plots.length;
  const arr=this.pg[id]||(this.pg[id]=[]);const sigs=this.pgSig[id]||(this.pgSig[id]=[]);
  for(let i=0;i<p.plots.length;i++){const q=p.plots[i],sg=key(q);if(sigs[i]===sg)continue;sigs[i]=sg;if(arr[i]){bo.g.remove(arr[i]);arr[i]=null}if(!q)continue;const pp=plotPos(p.s,i);let o;
   if(q[0]===1){const ready=q[2]>=q[3];o=cropMesh(q[1],Math.min(1,q[2]/q[3]),ready,q[4])}else if(q[0]===2)o=eggMesh(q[1]);else o=sprMesh(q[1]);
   o.position.set(pp.x-b.x,.03,pp.z-b.z);o.userData.ready=q[0]!==3&&q[2]>=q[3];bo.g.add(o);arr[i]=o}
  const ps=p.pets.map(x=>x[0]).join(',');if(this.petSig[id]!==ps){this.petSig[id]=ps;(this.pets[id]||[]).forEach(o=>this.scene.remove(o));this.pets[id]=p.pets.map((x,k)=>{const o=petMesh(x[0]);const a=k/Math.max(6,p.pets.length)*Math.PI*2;o.position.set(b.x+Math.cos(a)*2.2,0,b.z+8.2-1.5+Math.sin(a)*1.2-6);o.position.z=b.z-6.5+ (k%4)*0+Math.sin(a)*0+ (k<6?-1:1)*0;o.position.set(b.x-4.2+(k%6)*1.7,.14,b.z+6.6+Math.floor(k/6)*1.2);o.userData.k=k;this.scene.add(o);return o})}}
 for(const id in this.pg)if(!s.pl[id]){(this.pg[id]||[]).forEach(o=>o&&o.parent&&o.parent.remove(o));delete this.pg[id];delete this.pgSig[id];(this.pets[id]||[]).forEach(o=>this.scene.remove(o));delete this.pets[id];delete this.petSig[id]}};
GardenGame.prototype.setSnap=function(s,me){this.snap=s;this.snapAt=performance.now();this.me=me;const mine=s.pl[me];
 if(mine&&!this.placed){this.pos.x=mine.x;this.pos.z=mine.z;this.yaw=0;this.pitch=.62;this.zoom=11;this.placed=true}
 for(const id in s.pl){const p=s.pl[id];const avKey=JSON.stringify(p.av||null);if(this.avatars[id]&&this.avatars[id].userData.avKey!==avKey){this.scene.remove(this.avatars[id]);delete this.avatars[id]}if(!this.avatars[id]){const col=['#e0594a','#4a8ce0','#e0b13a','#8a5ae0','#3ac0a0','#e07ab0'][p.s%6];const a=Collect3D.makeAvatar(col,id===me?'إنت':p.n,p.av);a.userData.avKey=avKey;a.userData.tx=p.x;a.userData.tz=p.z;a.position.set(p.x,0,p.z);this.scene.add(a);this.avatars[id]=a}const a=this.avatars[id];a.userData.tx=p.x;a.userData.tz=p.z;a.userData.tr=p.r;a.userData.ty=p.y||0}
 for(const id in this.avatars)if(!s.pl[id]){this.scene.remove(this.avatars[id]);delete this.avatars[id]}
 this.syncGarden(s,me);this.setWeather(s.w)};
const fmt=ms=>{const t=Math.ceil(ms/1000);return t>=60?Math.floor(t/60)+'د '+(t%60)+'ث':t+'ث'};
const near=(a,b,r)=>Math.hypot(a.x-b.x,a.z-b.z)<r;
GardenGame.prototype.nearest=function(){const s=this.snap;if(!s||!s.pl[this.me])return null;const me=s.pl[this.me],P=this.pos;const sel=this.sel;
 let best=null,bd=1e9;for(let i=0;i<me.plots.length;i++){const pp=plotPos(me.s,i),d=Math.hypot(P.x-pp.x,P.z-pp.z);if(d<1.5&&d<bd){bd=d;const q=me.plots[i];
  if(!q){if(sel&&sel.k!=='fert'){best={t:'plant',p:i,k:sel.k,id:sel.id,label:'ازرع '+sel.name}}else best={t:'none',label:'أرض فاضية · اختار بذرة من تحت',blocked:true}}
  else if(q[0]===3)best={t:'harvest',p:i,label:'شيل الرشاش'};
  else{const left=(q[3]-q[2])/(q[q[0]===1?7:4]||1);const nm=q[0]===1?CROPS[q[1]].n:EGGS[q[1]].n;
   if(q[2]>=q[3])best={t:'harvest',p:i,label:(q[0]===1?'احصد ':'افقس ')+nm+(q[4]&&q[4].length?' · '+q[4].map(m=>MUTS[m].n).join(' '):'')};
   else if(sel&&sel.k==='fert')best={t:'fert',p:i,label:'سمّد '+nm+' · '+fmt(left)};
   else best={t:q[0]===1?'dig':'none',p:i,label:nm+' · '+fmt(left)+(q[0]===1?' · دوس لإزالتها':''),blocked:q[0]!==1,dig:q[0]===1}}}}
 if(best)return best;
 if(near(P,SHOPS.seed,4.6))return{t:'shop',w:'seed',label:'افتح محل البذور'};
 if(near(P,SHOPS.gear,4.6))return{t:'shop',w:'gear',label:'افتح محل المعدات والبيض'};
 if(near(P,SHOPS.sell,4.2)){const b=1+G.petBonus(me,'s');let tot=0;for(const f of me.bag)tot+=Math.floor(f[1]*b);return{t:'sell',label:me.bag.length?'بيع '+me.bag.length+' محصول · '+tot+' ج':'الشنطة فاضية',blocked:!me.bag.length}}
 if(near(P,spawnPos(me.s),3)&&me.exp<G.EXP.length)return{t:'expand',label:'وسّع الجنينة · '+G.EXP[me.exp]+' ج',blocked:me.cash<G.EXP[me.exp]};
 return null};
GardenGame.prototype.nearShop=function(w){return near(this.pos,SHOPS[w],5.4)};
window.GardenGame=GardenGame;
})();
