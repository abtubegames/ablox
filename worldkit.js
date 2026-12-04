/* Ablox world kit (v37): visual-only scenery for every map. No collision, no budget use. */
(function(){
const T=()=>window.THREE;
function hash(s){let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function mkrng(seed){let t=seed>>>0;return()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,1|t);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296}}
function shade(hex,f){const c=new (T().Color)(hex);c.multiplyScalar(f);return c}
function themeOf(S){
 const t=window.__wkTheme;const sky=(S.sky||'').toLowerCase(),fl=(S.floor||'').toLowerCase();
 if(t&&t!=='auto')return t;
 if(sky==='#1b2440')return'night';if(fl==='#e6f0f5')return'snow';if(fl==='#d7b96a')return'island';if(fl==='#8a8f96')return'city';if(fl==='#8a6a45')return'cave';return'town'}
let st=null;
window.wkBuild=function(pv,S,world){
 const THREE=T();if(!THREE||!pv)return;
 if(st&&st.group&&st.group.parent)st.group.parent.remove(st.group);
 const theme=themeOf(S);const R=mkrng(hash(theme+S.sky+S.floor));
 const g=new THREE.Group();const anim=[];
 const lm=c=>new THREE.MeshLambertMaterial({color:c}),bm=c=>new THREE.MeshBasicMaterial({color:c});
 const night=S.sky==='#1b2440'||theme==='night'||theme==='space'||theme==='spooky';
 const floor=S.floor||'#4f9a4b';
 // 1. big outer ground so the map never ends in a void
 const out=new THREE.Mesh(new THREE.PlaneGeometry(400,400),lm(shade(floor,.78)));out.rotation.x=-Math.PI/2;out.position.y=-.06;g.add(out);
 // 2. inside ground patches (visual variety)
 const inBox=(x,z,m)=>{for(const b of S.boxes)if(!b.water&&x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m)return true;return false};
 const pm=[lm(shade(floor,.9)),lm(shade(floor,1.1)),lm(shade(floor,.82))];
 for(let i=0;i<46;i++){const x=(R()-.5)*48,z=(R()-.5)*48;const r=1+R()*3;if(inBox(x,z,r*.8))continue;const m=new THREE.Mesh(new THREE.CircleGeometry(r,14),pm[i%3]);m.rotation.x=-Math.PI/2;m.position.set(x,.012+i*.0004,z);g.add(m)}
 // 3. small details: tufts / flowers / pebbles (themed)
 const det=(n,geo,col,h,scat)=>{for(let i=0;i<n;i++){const x=(R()-.5)*47,z=(R()-.5)*47;if(inBox(x,z,.8))continue;const m=new THREE.Mesh(geo,lm(Array.isArray(col)?col[i%col.length]:col));m.position.set(x,h,z);if(scat)m.rotation.y=R()*6;g.add(m)}};
 const tuft=new THREE.ConeGeometry(.12,.45,5),pebble=new THREE.DodecahedronGeometry(.22,0),flower=new THREE.SphereGeometry(.13,6,5),stick=new THREE.CylinderGeometry(.02,.02,.35,4);
 if(theme==='town'||theme==='forest'||theme==='fun'||theme==='wind'||theme==='island'){
  det(36,tuft,shade(floor,.72),.22,1);
  if(theme!=='island'){const fc=theme==='fun'?['#ff7ab8','#ffe14a','#7ad7ff']:['#ffffff','#ffd84a','#ff7a9a','#c58bff'];for(let i=0;i<22;i++){const x=(R()-.5)*47,z=(R()-.5)*47;if(inBox(x,z,.8))continue;const s=new THREE.Mesh(stick,lm('#3b8a3e'));s.position.set(x,.17,z);const f=new THREE.Mesh(flower,lm(fc[i%fc.length]));f.position.set(x,.38,z);g.add(s,f)}}
 }
 if(theme==='island'){det(20,pebble,['#e8d9a8','#cdbd8c','#f1e8c9'],.1,1)}
 if(theme==='city'||theme==='cave'||theme==='space'){det(30,pebble,[shade(floor,.7),shade(floor,1.2)],.12,1)}
 if(theme==='snow'){det(26,pebble,['#ffffff','#dce8f0'],.12,1)}
 if(theme==='spooky'||theme==='night'){det(26,tuft,shade(floor,.6),.22,1)}
 // 4. soft blob shadows under boxes (depth cue)
 const sh=new THREE.MeshBasicMaterial({color:'#000000',transparent:true,opacity:.2,depthWrite:false});
 let sc=0;for(const b of S.boxes){if(b.water||sc>150)continue;if(b.top<.5)continue;sc++;const w=b.x1-b.x0,d=b.z1-b.z0;const m=new THREE.Mesh(new THREE.PlaneGeometry(w+.7+b.top*.18,d+.7+b.top*.18),sh);m.rotation.x=-Math.PI/2;m.position.set((b.x0+b.x1)/2+.18,.02,(b.z0+b.z1)/2+.18);g.add(m)}
 // 4b. auto-dress solid boxes: roofs, windows, doors, wall caps, platform trims
 {let cnt=0;const CAP=330;const winC=night?'#ffd877':'#bfe3f5',winG=new THREE.PlaneGeometry(.5,.55);const winM=bm(winC),doorM=lm('#4a2e1a');
  const dk=(c,f)=>shade(c,f);
  for(const b of S.boxes){if(b.water||cnt>CAP)continue;const w=b.x1-b.x0,d=b.z1-b.z0,h=b.top,cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;
   const nd=!!(window.__wkNoDress||S.nodress);const big=!nd&&h>=1.8&&w>=2.4&&d>=2.4&&w<=11&&d<=11;
   if(big){// roof cap + trim
    const rc=new THREE.Mesh(new THREE.BoxGeometry(w+.5,.28,d+.5),lm(dk(b.color,.62)));rc.position.set(cx,h+.14,cz);g.add(rc);cnt++;
    const bs=new THREE.Mesh(new THREE.BoxGeometry(w+.2,.22,d+.2),lm(dk(b.color,.75)));bs.position.set(cx,.11,cz);g.add(bs);cnt++;
    if(h>=3.2&&w>=3&&d>=3&&theme!=='cave'){const ro=new THREE.Mesh(new THREE.ConeGeometry(Math.max(w,d)*.78,Math.min(2.2,h*.5),4),lm(dk(b.color,.5)));ro.rotation.y=Math.PI/4;ro.scale.set(w/Math.max(w,d),1,d/Math.max(w,d));ro.position.set(cx,h+.28+Math.min(2.2,h*.5)/2,cz);g.add(ro);cnt++}
    const rows=Math.max(1,Math.floor((h-1.2)/1.6));
    for(const[nx,nz,len]of[[0,1,w],[0,-1,w],[1,0,d],[-1,0,d]]){const cols=Math.max(1,Math.floor(len/1.8));
     for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){if(cnt>CAP)break;const isDoor=r===0&&c===Math.floor(cols/2)&&nz===1;
      const off=(c-(cols-1)/2)*(len/cols);const px=cx+(nx?nx*(w/2+.02):off),pz=cz+(nz?nz*(d/2+.02):off);
      if(isDoor){const dm=new THREE.Mesh(new THREE.PlaneGeometry(.8,1.45),doorM);dm.position.set(px,.73,pz);if(nx)dm.rotation.y=nx*Math.PI/2;g.add(dm);cnt++}
      else if(h>=2.4||r>0){const wm=new THREE.Mesh(winG,winM);wm.position.set(px,.95+r*1.5+(rows===1?.4:0),pz);if(nx)wm.rotation.y=nx*Math.PI/2;else if(nz<0)wm.rotation.y=Math.PI;g.add(wm);cnt++}}}
   }else if(!nd&&h>=.8&&(Math.min(w,d)<=1.4)&&Math.max(w,d)>=2.5){// wall: cap + pillars
    const cap=new THREE.Mesh(new THREE.BoxGeometry(w+(w>d?.1:.35),.22,d+(d>w?.1:.35)),lm(dk(b.color,.7)));cap.position.set(cx,h+.11,cz);g.add(cap);cnt++;
   }else if(nd||(h<1.2&&w>=3&&d>=3)){// platform edge trim
    const tr=new THREE.Mesh(new THREE.BoxGeometry(w+.25,.16,d+.25),lm(dk(b.color,.72)));tr.position.set(cx,h*.35,cz);g.add(tr);cnt++}
  }}
 // 5. boundary: hedge / fence / rock wall around the play area
 const edge=theme==='city'||theme==='space'?'#5d6470':theme==='cave'?'#59493b':theme==='snow'?'#e7f1f7':theme==='island'?'#8a6a45':theme==='spooky'?'#2b2b3a':'#2f7a3f';
 const eg=new THREE.BoxGeometry(2.2,.9,.9);
 for(let i=-12;i<=12;i++){for(const[x,z,rot]of[[i*2,-25,0],[i*2,25,0],[-25,i*2,1],[25,i*2,1]]){const m=new THREE.Mesh(eg,lm(shade(edge,.85+R()*.3)));m.position.set(x,.45+R()*.12,z);if(rot)m.rotation.y=Math.PI/2;g.add(m)}}
 // 6. outer ring: scenery trees / buildings / mountains
 const ring=(n,r0,r1,fn)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2+R()*.2,r=r0+R()*(r1-r0);fn(Math.cos(a)*r,Math.sin(a)*r,i)}};
 const treeG=new THREE.ConeGeometry(1.5,3.4,7),trunkG=new THREE.CylinderGeometry(.3,.4,1.6,6);
 const pine=(x,z,c,s)=>{const t=new THREE.Mesh(trunkG,lm('#6b4a2c'));t.position.set(x,.8*s,z);t.scale.setScalar(s);const l=new THREE.Mesh(treeG,lm(c));l.position.set(x,2.9*s,z);l.scale.setScalar(s);g.add(t,l)};
 if(theme==='town'||theme==='forest'||theme==='fun'||theme==='wind'){ring(26,28,36,(x,z,i)=>pine(x,z,shade(theme==='fun'?'#ff9ad0':'#2f8f46',.8+R()*.4),.9+R()*.9))}
 if(theme==='snow'){ring(26,28,36,(x,z,i)=>{pine(x,z,'#cfe3ee',.9+R()*.9);const c=new THREE.Mesh(new THREE.ConeGeometry(.9,1,7),lm('#ffffff'));c.position.set(x,4.2,z);g.add(c)})}
 if(theme==='island'){const pg=new THREE.CylinderGeometry(.15,.22,3.2,6),lg=new THREE.ConeGeometry(1.6,.5,7);ring(18,27,32,(x,z,i)=>{const t=new THREE.Mesh(pg,lm('#8a6a45'));t.position.set(x,1.6,z);t.rotation.z=(R()-.5)*.3;g.add(t);for(let k=0;k<5;k++){const l=new THREE.Mesh(lg,lm('#2f9a4e'));const a=k/5*6.28;l.position.set(x+Math.cos(a)*.9,3.1,z+Math.sin(a)*.9);l.rotation.z=Math.cos(a)*.9;l.rotation.x=-Math.sin(a)*.9;g.add(l)}});
  const sea=new THREE.Mesh(new THREE.RingGeometry(34,200,40),new THREE.MeshLambertMaterial({color:'#2f9ad8'}));sea.rotation.x=-Math.PI/2;sea.position.y=-.03;g.add(sea);out.visible=true;anim.push(dt=>{sea.position.y=-.03+Math.sin(performance.now()/900)*.05})}
 if(theme==='city'||theme==='space'){const col=theme==='space'?['#2b3a6a','#3d2b6a','#2b556a']:['#8a93a3','#a8927a','#7b8aa8','#9a7b7b'];ring(22,30,44,(x,z,i)=>{const h=6+R()*16,w=3+R()*3;const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),lm(col[i%col.length]));b.position.set(x,h/2,z);g.add(b);const wc=night?'#ffe7a0':'#cfe6f5';for(let k=0;k<Math.floor(h/2.2);k++){if(R()<.35)continue;const wd=new THREE.Mesh(new THREE.PlaneGeometry(w*.55,.7),bm(wc));const a=Math.atan2(-z,-x);wd.position.set(x+Math.cos(a)*(w/2+.02),1.6+k*2.1,z+Math.sin(a)*(w/2+.02));wd.rotation.y=Math.PI/2-a;g.add(wd)}})}
 if(theme==='cave'){const cg=new THREE.ConeGeometry(1.2,5,6);ring(24,27,36,(x,z,i)=>{const m=new THREE.Mesh(cg,lm(shade('#6b5645',.7+R()*.5)));const s=.7+R()*1.4;m.scale.set(s,s*(1+R()),s);m.position.set(x,2.5*s,z);g.add(m)});
  const cry=new THREE.OctahedronGeometry(.5,0);for(let i=0;i<14;i++){const a=R()*6.28,r=24+R()*3;const m=new THREE.Mesh(cry,bm(['#6ad8ff','#ff8ae6','#9aff8a'][i%3]));m.scale.set(1,2,1);m.position.set(Math.cos(a)*r,1,Math.sin(a)*r);g.add(m);anim.push(dt=>{m.rotation.y+=dt})}}
 if(theme==='spooky'){const dg=new THREE.CylinderGeometry(.12,.3,4,5),bg=new THREE.CylinderGeometry(.05,.1,1.8,4);ring(22,27,36,(x,z,i)=>{const t=new THREE.Mesh(dg,lm('#241f2a'));t.position.set(x,2,z);t.rotation.z=(R()-.5)*.25;g.add(t);for(let k=0;k<3;k++){const b=new THREE.Mesh(bg,lm('#241f2a'));b.position.set(x+(R()-.5),3+k*.4,z+(R()-.5));b.rotation.z=(R()-.5)*2;g.add(b)}});
  const gg=new THREE.BoxGeometry(.9,1.3,.25);for(let i=0;i<12;i++){const x=(R()-.5)*46,z=(R()-.5)*46;if(inBox(x,z,1.2)||Math.hypot(x,z)<5)continue;const m=new THREE.Mesh(gg,lm('#7a7a88'));m.position.set(x,.6,z);m.rotation.y=(R()-.5)*.6;g.add(m)}}
 // far mountains
 const mt=new THREE.ConeGeometry(14,16,6);const mc=theme==='snow'?['#dfeaf2','#c8d8e4']:theme==='island'?['#4f9a7a','#3c8068']:night?['#1d2a44','#262040']:theme==='cave'?['#5a4a3c','#4a3c30']:['#6f9fb8','#5d8da8','#7fae9a'];
 for(let i=0;i<14;i++){const a=i/14*6.28+R()*.2,r=70+R()*20,s=.8+R()*1.1;const m=new THREE.Mesh(mt,new THREE.MeshBasicMaterial({color:mc[i%mc.length]}));m.scale.set(s,s*(.8+R()*.8),s);m.position.set(Math.cos(a)*r,8*s,Math.sin(a)*r);g.add(m);if(theme==='snow'||R()<.25){const c=new THREE.Mesh(new THREE.ConeGeometry(4.6,5.3,6),bm('#ffffff'));c.scale.copy(m.scale);c.position.set(m.position.x,m.position.y+8*m.scale.y-2.65*m.scale.y,m.position.z);g.add(c)}}
 // 7. sky: sun/moon, clouds, stars
 if(night){const sg=new THREE.BufferGeometry(),n=220,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=R()*6.28,e=.15+R()*1.2,r=150;p[i*3]=Math.cos(a)*Math.cos(e)*r;p[i*3+1]=Math.sin(e)*r;p[i*3+2]=Math.sin(a)*Math.cos(e)*r}sg.setAttribute('position',new THREE.BufferAttribute(p,3));const pts=new THREE.Points(sg,new THREE.PointsMaterial({color:'#ffffff',size:1.6,sizeAttenuation:false,fog:false}));g.add(pts);
  const moon=new THREE.Mesh(new THREE.SphereGeometry(6,16,12),new THREE.MeshBasicMaterial({color:theme==='space'?'#c9b8ff':'#f7f3d6',fog:false}));moon.position.set(-60,70,-110);g.add(moon);
  if(theme==='space'){const pl=new THREE.Mesh(new THREE.SphereGeometry(14,18,14),new THREE.MeshBasicMaterial({color:'#e0803a',fog:false}));pl.position.set(90,50,-120);g.add(pl);const rg=new THREE.Mesh(new THREE.RingGeometry(18,26,30),new THREE.MeshBasicMaterial({color:'#d9b27a',side:THREE.DoubleSide,transparent:true,opacity:.7,fog:false}));rg.position.copy(pl.position);rg.rotation.x=1.2;g.add(rg)}
 }else{const sun=new THREE.Mesh(new THREE.SphereGeometry(7,16,12),new THREE.MeshBasicMaterial({color:S.sky==='#f2a06a'?'#ffd08a':'#fff6c2',fog:false}));sun.position.set(70,80,-120);g.add(sun);
  const cm=new THREE.MeshBasicMaterial({color:S.sky==='#f2a06a'?'#ffe2cc':'#ffffff',transparent:true,opacity:.92,fog:false});const clouds=new THREE.Group();
  for(let i=0;i<12;i++){const c=new THREE.Group();const n=3+Math.floor(R()*3);for(let k=0;k<n;k++){const s=new THREE.Mesh(new THREE.SphereGeometry(3+R()*3,10,8),cm);s.scale.y=.55;s.position.set(k*4-n*2,R()*1.5,R()*2);c.add(s)}c.position.set((R()-.5)*260,45+R()*25,(R()-.5)*260);clouds.add(c)}g.add(clouds);anim.push(dt=>{for(const c of clouds.children){c.position.x+=dt*1.5;if(c.position.x>140)c.position.x=-140}})}
 // 8. ambient particles
 const pn=theme==='snow'?140:theme==='spooky'||theme==='night'||theme==='forest'?40:theme==='cave'||theme==='space'?50:30;
 const pg2=new THREE.BufferGeometry(),pp=new Float32Array(pn*3);for(let i=0;i<pn;i++){pp[i*3]=(R()-.5)*50;pp[i*3+1]=R()*14;pp[i*3+2]=(R()-.5)*50}pg2.setAttribute('position',new THREE.BufferAttribute(pp,3));
 const pcol=theme==='snow'?'#ffffff':theme==='spooky'?'#9aff9a':theme==='forest'||theme==='night'?'#ffe66a':theme==='cave'?'#ff9a4a':theme==='space'?'#b8c8ff':'#ffffff';
 const parts=new THREE.Points(pg2,new THREE.PointsMaterial({color:pcol,size:theme==='snow'?.28:.2,transparent:true,opacity:theme==='town'||theme==='city'||theme==='island'||theme==='wind'||theme==='fun'?.0:.85}));g.add(parts);
 anim.push(dt=>{const a=pg2.attributes.position.array;for(let i=0;i<pn;i++){if(theme==='snow'){a[i*3+1]-=dt*2.2;a[i*3]+=Math.sin(performance.now()/1000+i)*dt*.3;if(a[i*3+1]<0)a[i*3+1]=14}else{a[i*3+1]+=Math.sin(performance.now()/1300+i)*dt*.4;a[i*3]+=Math.cos(performance.now()/1700+i)*dt*.3}}pg2.attributes.position.needsUpdate=true});
 // 9. lighting mood
 const lt=pv.scene.children.find(o=>o.isDirectionalLight);
 if(lt){lt.color.set(night?'#9fb4ff':S.sky==='#f2a06a'||S.sky==='#f3b6d0'?'#ffc890':'#ffffff');lt.intensity=night?.45:.8}
 pv.scene.add(g);st={group:g,anim};
};
const _ob=window.openBlockStudio;if(typeof _ob==='function')window.openBlockStudio=function(){window.__wkTheme='auto';window.__wkLiquid=null;window.__wkNoDress=false;return _ob.apply(this,arguments)};
window.wkTick=function(dt){if(st)for(const f of st.anim)f(dt)};
})();
