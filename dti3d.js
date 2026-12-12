'use strict';
/* 3D hall for the fashion map: pink theme, Christmas decor, hangers, shoe shelves, hair/nail salon, runway, podium. Original. */
(function(){
const D=window.Dti,A=window.DtiAvatar,T=THREE;const {Game}=Collect3D;
const M=A.stdm;
function txt(text,w,h,fs,bg,fg){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}g.fillStyle=fg||'#fff';g.font='bold '+fs+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillText(text,w/2,h/2);const t=new T.CanvasTexture(c);return t}
function sign(text,w,h,col,bg){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:txt(text,512,Math.round(512*h/w),Math.round(512*h/w*.5),bg||'rgba(120,20,70,.85)',col||'#fff'),transparent:true}));return m}
function nameTag(text,col){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle='rgba(120,20,70,.78)';g.beginPath();g.roundRect?g.roundRect(4,6,248,52,14):g.rect(4,6,248,52);g.fill();g.fillStyle=col||'#fff';g.font='bold 30px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,34);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:false}));s.scale.set(1.5,.375,1);s.renderOrder=9;return s}
function DtiGame(host,opts){Game.call(this,host,opts);this.fk={};this.curPh='';this.themeShown=-2;this.confetti=null;this.r.shadowMap.enabled=(window.ABTLight?ABTLight.shadow():true);this.r.shadowMap.type=T.PCFSoftShadowMap;this.speed=6;this.zoom=4.4;this.pitch=.16;this.yaw=0;this.camShift=0;this.scene.fog.near=40;this.scene.fog.far=110}
DtiGame.prototype=Object.create(Game.prototype);
DtiGame.prototype.clampPos=function(){const s=this.snap;if(s&&(s.ph==='runway'||s.ph==='results')){const p=s.pl[this.me];if(p){this.pos.x=p.x;this.pos.z=p.z}return}this.pos.x=Math.max(-8,Math.min(8,this.pos.x));this.pos.z=Math.max(-1,Math.min(10,this.pos.z))};
const PINK='#f7a8c8',PINK2='#ffd1e3',DEEP='#c2417f',GOLD='#f2c230',GREEN='#1f7a4a',RED='#d93a3a';
DtiGame.prototype.tree=function(x,z,s){const S=this.scene,g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(s);g.add(A.cyl(.2,.25,.6,M('#6a4a2a',.9),0,.3,0,10));for(let i=0;i<4;i++){const c=new T.Mesh(new T.ConeGeometry(1.5-i*.3,1.5,18),M(GREEN,.8));c.position.y=1.2+i*.9;c.castShadow=true;g.add(c)}
 const st=new T.Mesh(new T.OctahedronGeometry(.28),M(GOLD,.2,.8,{emissive:'#a07810',emissiveIntensity:.6}));st.position.y=4.9;g.add(st);g.userData.star=st;
 const cols=['#ff4a6a','#ffd23a','#4ab0ff','#ffffff','#b46aff'];for(let i=0;i<22;i++){const a=i*2.4,h=.8+((i*37)%30)/10,r=Math.max(.2,1.45-(h-.6)*.32);const b=A.sph(.085,M(cols[i%5],.15,.6,{emissive:cols[i%5],emissiveIntensity:i%3===0?.5:.1}),Math.sin(a)*r,h,Math.cos(a)*r);g.add(b)}
 const lm=new T.MeshBasicMaterial({color:'#fff6b0'});for(let i=0;i<26;i++){const a=i*.9,h=.7+i*.15,r=Math.max(.15,1.5-(h-.6)*.33);const l=new T.Mesh(new T.SphereGeometry(.045,6,5),lm);l.position.set(Math.sin(a)*r,h,Math.cos(a)*r);g.add(l)}
 S.add(g);(this.trees=this.trees||[]).push(g)};
DtiGame.prototype.gift=function(x,z,c,r){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=r||0;g.add(A.sph(.01,M('#fff'),0,0,0));const b=new T.Mesh(new T.BoxGeometry(.7,.5,.7),M(c,.5));b.position.y=.25;b.castShadow=true;g.add(b);const rb=new T.Mesh(new T.BoxGeometry(.74,.52,.12),M('#ffe28a',.3,.6));rb.position.y=.25;g.add(rb);const rb2=new T.Mesh(new T.BoxGeometry(.12,.52,.74),M('#ffe28a',.3,.6));rb2.position.y=.25;g.add(rb2);for(const s of[-1,1]){const l=A.tor(.09,.025,M('#ffe28a',.3,.6),s*.09,.58,0,0,10);g.add(l)}this.scene.add(g)};
DtiGame.prototype.garland=function(x0,z0,x1,z1,y,n){const S=this.scene;const cols=['#d93a3a','#1f7a4a','#f2c230','#ffffff','#38b6d9'];for(let i=0;i<=n;i++){const t=i/n;const x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,sag=Math.sin(t*Math.PI*4)*-.0;const yy=y-Math.abs(Math.sin(t*Math.PI*3))*.5;const s=A.sph(.11,M(i%2?'#1f7a4a':'#2e9a5a',.8),x,yy,z);S.add(s);if(i%2===0){const b=A.sph(.09,M(cols[(i/2)%5|0],.2,.5,{emissive:cols[(i/2)%5|0],emissiveIntensity:.4}),x,yy-.14,z);S.add(b)}}};
DtiGame.prototype.rack=function(x,z,ry,n){const S=this.scene,g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;const mt=M('#e8c870',.25,.8);for(const s of[-1,1]){g.add(A.cyl(.04,.05,2.1,mt,s*2,1.05,0,8));g.add(A.cyl(.3,.3,.05,mt,s*2,.03,0,12))}g.add(A.cyl(.03,.03,4,mt,0,2.05,0,8).rotateZ(Math.PI/2));
 for(let i=0;i<n;i++){const hx=-1.7+i*(3.4/(n-1));const gc=D.COLORS[(i*3+2)%16];const hg=new T.Group();hg.position.set(hx,2.05,0);hg.add(A.tor(.05,.008,mt,0,.08,0,0,10));const sh=A.cyl(.25,.25,.015,mt,0,0,0,3);hg.add(sh);hg.rotation.y=.2;
  const mat=M(gc,.75);const kind=i%4;if(kind===0){const b=new T.Mesh(new T.BoxGeometry(.5,.55,.07),mat);b.position.y=-.3;hg.add(b);for(const s of[-1,1]){const sl=new T.Mesh(new T.BoxGeometry(.16,.3,.07),mat);sl.position.set(s*.33,-.17,0);sl.rotation.z=s*.5;hg.add(sl)}}
  else if(kind===1){const d=A.lathe([[.0001,-1.05],[.34,-1.05],[.12,-.3],[.0001,-.28]],18,mat);hg.add(d)}else if(kind===2){const b=new T.Mesh(new T.BoxGeometry(.4,.95,.07),mat);b.position.y=-.5;hg.add(b);}else{const b=new T.Mesh(new T.BoxGeometry(.5,.38,.07),mat);b.position.y=-.2;hg.add(b);const l1=new T.Mesh(new T.BoxGeometry(.2,.7,.07),mat);l1.position.set(-.12,-.74,0);hg.add(l1);const l2=l1.clone();l2.position.x=.12;hg.add(l2)}
  hg.traverse(o=>{if(o.isMesh)o.castShadow=true});g.add(hg);hg.userData.sw=i;(this.hangers=this.hangers||[]).push(hg)}
 S.add(g);return g};
DtiGame.prototype.shelf=function(x,z,ry){const S=this.scene,g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;const wm=M('#fff5fa',.4),gm=M('#e8c870',.25,.8);g.add(new T.Mesh(new T.BoxGeometry(.08,3,.6),wm).translateY(1.5).translateX(-2.4));g.add(new T.Mesh(new T.BoxGeometry(.08,3,.6),wm).translateY(1.5).translateX(2.4));
 for(let r=0;r<4;r++){const sh=new T.Mesh(new T.BoxGeometry(4.9,.06,.6),wm);sh.position.y=.2+r*.8;sh.receiveShadow=true;g.add(sh);g.add(new T.Mesh(new T.BoxGeometry(4.9,.03,.03),gm).translateY(.23+r*.8).translateZ(.3));
  for(let i=0;i<7;i++){const c=D.COLORS[(r*5+i*2)%16],m=M(c,.5,.05);const sx=-2.1+i*.7;const sp=new T.Group();sp.position.set(sx,.28+r*.8,0);const sole=new T.Mesh(new T.BoxGeometry(.2,.03,.5),M('#fff',.6));sole.position.y=0;sp.add(sole);const up=A.sph(.12,m,0,.07,-.04,1,.7,1.8);sp.add(up);if(r===1||r===3){sp.add(A.sph(.1,m,0,.18,-.16,1,1.2,.6));}if(r===2){const h=new T.Mesh(new T.BoxGeometry(.04,.2,.05),m);h.position.set(0,.1,-.2);sp.add(h)}sp.traverse(o=>{if(o.isMesh)o.castShadow=true});g.add(sp)}}
 S.add(g);return g};
DtiGame.prototype.build=function(){const S=this.scene;S.background=new T.Color('#4a1838');S.fog=new T.Fog('#4a1838',40,110);this.baseObjs=[];this.bases=[];
 S.remove(...S.children.filter(c=>c.isLight));S.add(new T.HemisphereLight('#ffe8f2','#8a4a6a',.6));
 const sun=new T.DirectionalLight('#fff0f6',.7);sun.position.set(6,16,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=-18;sc.right=18;sc.top=18;sc.bottom=-18;sc.near=1;sc.far=50;sun.target.position.set(0,0,-4);S.add(sun,sun.target);this.sun=sun;
 const fl=new T.Mesh(new T.PlaneGeometry(60,80),M('#e48ab0',.35,.05));fl.rotation.x=-Math.PI/2;fl.position.set(0,0,-12);fl.receiveShadow=true;S.add(fl);
 const rug=new T.Mesh(new T.CylinderGeometry(9.5,9.5,.03,48),M('#f9c0d8',.9));rug.position.set(0,.02,4.5);rug.scale.set(1,1,.62);rug.receiveShadow=true;S.add(rug);const rim=A.tor(9.5,.07,M(GOLD,.25,.8),0,.04,4.5,Math.PI/2,64);rim.scale.set(1,.62,1);S.add(rim);
 // walls
 const wm=M(PINK,.8);const bw=new T.Mesh(new T.BoxGeometry(32,9,.4),wm);bw.position.set(0,4.5,12.5);bw.receiveShadow=true;S.add(bw);for(const s of[-1,1]){const w=new T.Mesh(new T.BoxGeometry(.4,9,56),wm);w.position.set(s*15,4.5,-15);w.receiveShadow=true;S.add(w)}
 const bwB=new T.Mesh(new T.BoxGeometry(32,9,.4),M('#2a0e22',.9));bwB.position.set(0,4.5,-41);S.add(bwB);
 // wainscot + gold trim
 for(const s of[-1,1]){S.add(new T.Mesh(new T.BoxGeometry(.5,1.4,56),M(PINK2,.6)).translateX(s*14.75).translateY(.7).translateZ(-15))}S.add(new T.Mesh(new T.BoxGeometry(32,1.4,.5),M(PINK2,.6)).translateY(.7).translateZ(12.3));
 S.add(new T.Mesh(new T.BoxGeometry(32,.15,.6),M(GOLD,.25,.8)).translateY(3.2).translateZ(12.3));
 // title sign
 const t1=sign('عرض الأزياء',9,1.6,'#fff','rgba(194,65,127,.95)');t1.position.set(0,6.6,12.25);t1.rotation.y=Math.PI;S.add(t1);
 // zones
 const z1=sign('ركن الملابس',3.4,.7,'#fff');z1.position.set(-12,4.4,12.2);z1.rotation.y=Math.PI;z1.position.x=-9;z1.position.z=12.2;
 // racks (left wall), shoe shelves (right wall), salon (back)
 this.rack(-12.5,2,Math.PI/2,8);this.rack(-12.5,8,Math.PI/2,8);this.rack(-12.5,-4,Math.PI/2,6);
 this.shelf(14.4,0,-Math.PI/2);this.shelf(14.4,6.2,-Math.PI/2);
 const lz=sign('ملابس',2.6,.6,'#fff');lz.position.set(-14.55,3.7,2);lz.rotation.y=Math.PI/2;S.add(lz);const sz=sign('جزم',2.6,.6,'#fff');sz.position.set(14.55,3.7,3);sz.rotation.y=-Math.PI/2;S.add(sz);
 // salon corner back-right
 {const g=new T.Group();g.position.set(7,0,10.5);const mir=new T.Mesh(new T.PlaneGeometry(3,3.6),new T.MeshStandardMaterial({color:'#e8f4ff',roughness:.05,metalness:.9,emissive:'#fff0f6',emissiveIntensity:.35}));mir.position.set(0,2.3,1.5);mir.rotation.y=Math.PI;g.add(mir);g.add(new T.Mesh(new T.BoxGeometry(3.3,3.9,.15),M(GOLD,.25,.8)).translateY(2.3).translateZ(1.6));
  for(let i=0;i<9;i++){g.add(A.sph(.09,new T.MeshBasicMaterial({color:'#fff4b0'}),-1.5+i*.375,4.3,1.4))}
  const ch=new T.Group();ch.position.set(0,0,-.3);ch.add(A.cyl(.45,.5,.4,M('#c2417f',.5),0,.5,0,18));ch.add(new T.Mesh(new T.BoxGeometry(.9,.9,.15),M('#c2417f',.5)).translateY(1.2).translateZ(.45));ch.add(A.cyl(.08,.08,.35,M('#ccc',.2,.9),0,.15,0,8));g.add(ch);
  const tb=new T.Mesh(new T.BoxGeometry(2.2,.12,.9),M('#fff',.3));tb.position.set(-3.2,.95,1);g.add(tb);for(const s of[-1,1])g.add(A.cyl(.05,.05,.95,M(GOLD,.2,.8),-3.2+s*1,.47,1,8));
  for(let i=0;i<7;i++){const c=D.COLORS[[3,11,5,9,10,1,0][i]];g.add(A.cyl(.07,.08,.2,M(c,.2,.2),-3.9+i*.26,1.1,1,12));g.add(A.cyl(.04,.04,.06,M('#222',.4),-3.9+i*.26,1.24,1,10))}
  for(let i=0;i<4;i++){g.add(new T.Mesh(new T.BoxGeometry(.5,.04,.16),M(D.COLORS[[11,3,5,10][i]],.3)).translateX(-2.6-i*.0).translateZ(.75+i*.0).translateY(1.03).translateX(.0+i*.0))}
  const sg=sign('صالون الشعر والأظافر',4.6,.8);sg.position.set(-.8,5.2,1.55);sg.rotation.y=Math.PI;g.add(sg);S.add(g)}
 // christmas
 this.tree(-10.5,10.5,1.2);this.tree(11.5,10,1.1);this.tree(-13,-8,1.0);this.tree(13.2,-9,1.0);this.tree(-5,-38.5,1.2);this.tree(5,-38.5,1.2);
 for(const [x,z,c,r] of [[-9,10,'#d93a3a',.3],[-8.2,10.6,'#2a5bd9',-.2],[-10.2,9,'#f2c230',.5],[10,9.5,'#1f7a4a',.1],[12,9.2,'#d93a3a',-.4],[-12.6,-7,'#ffffff',0],[12.8,-8,'#7a4ae0',.2]])this.gift(x,z,c,r);
 this.garland(-14.6,12.1,14.6,12.1,6.0,40);this.garland(-14.6,12,-14.6,-38,5.6,60);this.garland(14.6,12,14.6,-38,5.6,60);
 for(const x of[-10,-5,0,5,10]){const w=A.tor(.5,.1,M(GREEN,.8),x,3.7,12.2,0,24);S.add(w);S.add(A.sph(.12,M(RED,.3),x+.3,3.35,12.15))}
 // candy canes
 for(const x of[-14,14])for(const z of[11,-12]){const g=new T.Group();g.position.set(x*.98,0,z);g.add(A.cyl(.06,.06,1.3,M('#fff'),0,.65,0,10));const h=new T.Mesh(new T.TorusGeometry(.2,.06,8,16,Math.PI),M('#d93a3a',.5));h.position.set(.2,1.3,0);g.add(h);for(let i=0;i<5;i++)g.add(A.cyl(.065,.065,.1,M('#d93a3a',.5),0,.2+i*.25,0,10));S.add(g)}
 // snow
 {const n=380,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=(Math.random()-.5)*30;pos[i*3+1]=Math.random()*9;pos[i*3+2]=-38+Math.random()*50}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));this.snow=new T.Points(g,new T.PointsMaterial({color:'#fff',size:.12,transparent:true,opacity:.85}));this.snow.frustumCulled=false;S.add(this.snow)}
 // runway
 const rw=new T.Mesh(new T.BoxGeometry(4.6,.3,22),M('#fff5fa',.15,.2));rw.position.set(0,.15,-21);rw.receiveShadow=true;S.add(rw);rw.castShadow=true;
 const rw2=new T.Mesh(new T.CylinderGeometry(4,4,.3,36),M('#fff5fa',.15,.2));rw2.position.set(0,.15,-31.5);S.add(rw2);rw2.receiveShadow=true;
 this.leds=[];for(const s of[-1,1]){const l=new T.Mesh(new T.BoxGeometry(.08,.08,22),new T.MeshBasicMaterial({color:'#ff4fa0'}));l.position.set(s*2.3,.32,-21);S.add(l);this.leds.push(l)}
 const bk=new T.Mesh(new T.PlaneGeometry(16,7),new T.MeshBasicMaterial({color:'#ff8fc4'}));bk.position.set(0,4.5,-39.5);S.add(bk);this.bk=bk;
 for(let i=0;i<8;i++){const x=-14+i*4;const sp=A.cyl(.18,.28,.5,M('#222',.3,.6),x,8.6,-28,12);S.add(sp);const cone=new T.Mesh(new T.ConeGeometry(2.2,8.6,20,1,true),new T.MeshBasicMaterial({color:i%2?'#ffe8f4':'#ffd0e4',transparent:true,opacity:.08,side:T.DoubleSide,depthWrite:false}));cone.position.set(x*.5,4.4,-28+(-2));S.add(cone)}
 const sp1=new T.SpotLight('#fff0f8',1.1,60,.5,.5);sp1.position.set(0,12,-14);sp1.target.position.set(0,0,-24);S.add(sp1,sp1.target);
 // podium
 this.podMesh=[];this.podium=[[0,.9,GOLD],[-2.6,.62,'#cfd3d8'],[2.6,.42,'#c98a4a']].map(([x,h,c],i)=>{const b=new T.Mesh(new T.BoxGeometry(2.2,h,2),M(c,.25,.7));b.position.set(x,h/2,-13.2);b.castShadow=true;b.receiveShadow=true;S.add(b);const n=sign(String(i+1),.9,.9,'#fff','rgba(0,0,0,0)');n.position.set(x,h/2,-12.18);S.add(n);this.podMesh.push(b,n);return h});
 const ps=sign('المنصة',3,.6,'#fff');ps.position.set(0,4,-14.5);S.add(ps);
 // audience markers
 for(let i=0;i<8;i++){const m=new T.Mesh(new T.CircleGeometry(.5,24),M(i%2?PINK:'#fff',.5));m.rotation.x=-Math.PI/2;m.position.set(-9+i*2.6,.03,-3.2);S.add(m)}
};
DtiGame.prototype.setTheme=function(th){if(th===this.themeShown)return;this.themeShown=th;if(this.themeMesh){this.scene.remove(this.themeMesh);this.themeMesh.material.map.dispose()}if(th<0)return;const m=sign('الموضوع: '+D.THEMES[th].n,13,2.6,'#fff','rgba(194,65,127,.9)');m.position.set(0,5.6,-39.3);this.scene.add(m);this.themeMesh=m;
 const m2=sign('الموضوع: '+D.THEMES[th].n,5,.8,'#fff','rgba(194,65,127,.9)');m2.position.set(0,4.3,12.2);m2.rotation.y=Math.PI;this.scene.add(m2);if(this.themeMesh2){this.scene.remove(this.themeMesh2)}this.themeMesh2=m2};
DtiGame.prototype.setSnap=function(s,me){const first=!this.snap;this.snap=s;this.snapAt=performance.now();this.me=me;const mine=s.pl[me];
 if(mine&&!this.placed){this.pos.x=mine.x;this.pos.z=mine.z;this.placed=true}
 const ph=s.ph;if(ph!==this.curPh){this.curPh=ph;if(ph==='dress'){this.zoom=4.4;this.pitch=.16;this.yaw=0}if(mine&&(ph==='runway'||ph==='results')){this.pos.x=mine.x;this.pos.z=mine.z}}
 for(const id in s.pl){const p=s.pl[id];const key=JSON.stringify(p.fit);let a=this.avatars[id];if(a&&a.userData.fk!==key){this.scene.remove(a);delete this.avatars[id];a=null}
  if(!a){a=A.build(p.fit);a.userData.fk=key;a.userData.seed=p.s*1.7;a.userData.tx=p.x;a.userData.tz=p.z;a.position.set(p.x,0,p.z);const tg=nameTag(id===me?'إنت':p.n);tg.position.set(0,2.5,0);tg.userData.isLabel=true;a.add(tg);this.scene.add(a);this.avatars[id]=a}
  const u=a.userData;u.tx=p.x;u.tz=p.z;u.tr=p.r;u.pose=p.pose;let ty=0;if(ph==='results'){const r=(s.res||[]).findIndex(x=>x.id===id);if(r>=0&&r<3)ty=this.podium[r]}else if(ph==='runway'&&s.cur===id)ty=.3;u.ty=p.y+ty}
 for(const id in this.avatars)if(!s.pl[id]){this.scene.remove(this.avatars[id]);delete this.avatars[id]}
 this.setTheme(ph==='lobby'?-1:s.theme)};
DtiGame.prototype.nearest=function(){return null};
DtiGame.prototype.preRender=function(){const s=this.snap;if(!s)return;const t=this.clock;const nw=performance.now();const dt=Math.min(.1,(nw-(this._pn||nw))/1000)||.016;this._pn=nw;const ph=s.ph;
 if(this.snow){const p=this.snow.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*1.4;if(y<0)y=9;p.setY(i,y);p.setX(i,p.getX(i)+Math.sin(t+i)*.004)}p.needsUpdate=true}
 for(const g of this.trees||[]){if(g.userData.star)g.userData.star.rotation.y=t*1.5}
 for(const h of this.hangers||[])h.rotation.z=Math.sin(t*1.2+h.userData.sw)*.025;
 if(this.leds){const k=.5+.5*Math.sin(t*3);this.leds.forEach(l=>l.material.color.setHSL(.9,1,.45+k*.2))}
 const onrun=ph==='runway'||ph==='results';if(this.podMesh)for(const m of this.podMesh)m.visible=ph==='results';
 // local avatar smoothing on server-driven phases
 const mine=s.pl[this.me];if(onrun&&mine){this.pos.x+=(mine.x-this.pos.x)*Math.min(1,dt*9);this.pos.z+=(mine.z-this.pos.z)*Math.min(1,dt*9);this.pos.r=mine.r}
 for(const id in this.avatars){const a=this.avatars[id],u=a.userData,p=s.pl[id];if(!p)continue;let mode='idle';const mv=id===this.me?(onrun?Math.hypot(mine.x-this.pos.x,mine.z-this.pos.z)>.05:u.moving):u.moving;
  if(this.jy>0&&id===this.me)mode='jump';
  else if(ph==='runway'&&s.cur===id)mode=p.pose?'pose':'runway';else if(ph==='results'&&p.pose)mode='pose';else if(mv)mode='walk';
  if(onrun&&id!==this.me){if(ph==='runway'&&s.cur===id&&Math.hypot(u.tx-a.position.x,u.tz-a.position.z)>1.5){a.position.x=u.tx;a.position.z=u.tz}u.moving=Math.hypot(u.tx-a.position.x,u.tz-a.position.z)>.05&&!(ph==='runway'&&s.cur!==id)}
  if(onrun){const sm=Math.min(1,dt*9);a.position.y+=((u.ty||0)-a.position.y)*Math.min(1,dt*10);if(id===this.me){a.position.x=this.pos.x;a.position.z=this.pos.z}}
  if(mode==='pose'&&ph==='runway'){a.rotation.y=Math.sin(t*.9)*.9}else if(onrun&&!u.moving){let dr=(p.r||0)-a.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));a.rotation.y+=dr*Math.min(1,dt*5)}
  if(mode==='walk'&&ph==='runway')mode='idle';
  a.visible=!(ph==='runway'&&s.cur!==id);A.animate(a,t,dt,mode,0);
  if(a.userData.hipY){a.userData.rig.hips.position.y+=0}
 }
 // camera
 const c=this.cam;let tx,ty,tz,px,py,pz;
 if(ph==='runway'){const cur=s.cur&&this.avatars[s.cur];const cp=s.cur&&s.pl[s.cur];const wz=cp?cp.z:(cur?cur.position.z:-22);tx=0;ty=1.15;tz=wz;px=1.9;py=1.7;pz=Math.min(-4,wz+4.3);if(s.cur===this.me){px=-1.9}}
 else if(ph==='results'){tx=0;ty=1.5;tz=-13;px=0;py=3.0;pz=-1}
 else{const dist=this.zoom,cx=this.pos.x+Math.sin(this.yaw)*Math.cos(this.pitch)*dist,cz=this.pos.z+Math.cos(this.yaw)*Math.cos(this.pitch)*dist,cy=Math.sin(this.pitch)*dist+1.45;px=cx;py=cy;pz=cz;
  const sh=ph==='dress'?1.35:0;const rx=Math.cos(this.yaw),rz=-Math.sin(this.yaw);tx=this.pos.x+rx*sh;ty=1.3;tz=this.pos.z+rz*sh;px+=rx*sh;pz+=rz*sh}
 const ck=ph+(s.cur||'');if(this._ck!==ck&&(ph==='results'||(ph==='runway'&&s.pl[s.cur]&&s.pl[s.cur].x===0))){this._ck=ck;c.position.set(px,py,pz)}
 c.position.lerp(new T.Vector3(px,py,pz),1-Math.exp(-dt*(onrun?18:12)));c.lookAt(tx,ty,tz);if(this.sun){this.sun.target.position.set(this.pos.x*.5,0,onrun?-18:0)}};
window.DtiGame=DtiGame;
})();
