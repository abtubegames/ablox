/* Ablox v36: 6 more Murder Mystery maps (own designs). Same roles, rounds and online as the other maps. */
(function(){
'use strict';
const NEW=['school','mall','ship','castle','lab','carnival'];
worldMaps.school={name:'المدرسة المهجورة',tag:'فصول، ممر طويل وخزائن',color:'#8a8f6a',icon:'✎'};
worldMaps.mall={name:'المول الكبير',tag:'محلات، نافورة وبهو واسع',color:'#b0809a',icon:'▣'};
worldMaps.ship={name:'سفينة الرحلات',tag:'كبائن، سطح وحمام سباحة',color:'#4a8aa8',icon:'⚓'};
worldMaps.castle={name:'القلعة القديمة',tag:'أبراج، قاعة العرش وساحة',color:'#7a7a86',icon:'♞'};
worldMaps.lab={name:'المعمل السري',tag:'غرف تجارب ومفاعل ومخازن',color:'#4a9a8a',icon:'⚗'};
worldMaps.carnival={name:'مدينة الملاهي',tag:'خيم، دولاب هوا ومتاهة',color:'#d08a4a',icon:'✪'};
/* helpers: horizontal wall at z with doors (centers, width 2), vertical wall at x */
function hw(z,doors,x0=-12,x1=12,dw=2.2){const o=[];let a=x0;for(const c of [...doors].sort((p,q)=>p-q)){if(c-dw/2>a)o.push([a,z,c-dw/2-a,.35]);a=c+dw/2}if(x1>a)o.push([a,z,x1-a,.35]);return o}
function vw(x,z0,z1,doors=[],dw=2.2){const o=[];let a=z0;for(const c of [...doors].sort((p,q)=>p-q)){if(c-dw/2>a)o.push([x,a,.35,c-dw/2-a]);a=c+dw/2}if(z1>a)o.push([x,a,.35,z1-a]);return o}
const D={};
/* each: walls, props [x,z,w,d,h,color,shape], spawns, floor, wall, roof, sky, extra(box,scene,cyl) */
function room4(cx,z0,flip){const o=[];const s=flip?-1:1;const zz=a=>flip?-a:a;const z=a=>a;return o}
{const w=[...hw(-3,[-9,-3,3,9]),...hw(3,[-9,-3,3,9]),...vw(-6,-12,-3),...vw(0,-12,-3),...vw(6,-12,-3),...vw(-6,3,12),...vw(0,3,12),...vw(6,3,12)];
 const p=[];for(const cx of[-9,-3,3,9]){for(const sg of[-1,1]){const z0=sg*9.4,z1=sg*7.2;p.push([cx-1.6,z0-.4,1.2,.8,.75,'#a8794a','b'],[cx+.4,z0-.4,1.2,.8,.75,'#a8794a','b'],[cx-1.6,z1-.4,1.2,.8,.75,'#a8794a','b'],[cx+.4,z1-.4,1.2,.8,.75,'#a8794a','b'],[cx-1,sg*11.2-.35,2,.7,.9,'#6b4a33','b'])}}
 for(const x of[-6,0,6]){p.push([x-.6,-2.95,1.2,.55,2.1,'#5a7a9a','b'],[x-.6,2.4,1.2,.55,2.1,'#5a7a9a','b'])}
 D.school={walls:w,props:p,spawns:[[-10,0],[10,0],[0,0],[-9,-8],[9,-8],[-3,8],[3,-6],[9,8]],floor:'#9a9a7a',wall:'#c9c2a0',roof:1,sky:'#263c4a'}}
{const w=[...hw(-7,[-8,0,8],-12,12,3),...hw(7,[-8,0,8],-12,12,3),...vw(-4,-12,-7),...vw(4,-12,-7),...vw(-4,7,12),...vw(4,7,12)];
 const p=[[-2,-2,4,4,.9,'#7fb6d6','c'],[-9,-1,1.4,1.4,1.2,'#4f8a4f','c'],[9,-1,1.4,1.4,1.2,'#4f8a4f','c'],[-9,3,1.4,1.4,1.2,'#4f8a4f','c'],[9,3,1.4,1.4,1.2,'#4f8a4f','c'],
 [-11,-11.5,3,.8,1,'#c05a8a','b'],[-7.5,-11.5,3,.8,1,'#c05a8a','b'],[-2,-11.5,3.5,.8,1,'#5a8ac0','b'],[3,-11.5,3.5,.8,1,'#5a8ac0','b'],[7.5,-11.5,3,.8,1,'#c0a04a','b'],[10,-11.5,2,.8,1,'#c0a04a','b'],
 [-11,10.7,3,.8,1,'#c05a8a','b'],[-7.5,10.7,3,.8,1,'#c05a8a','b'],[-2,10.7,3.5,.8,1,'#5a8ac0','b'],[3,10.7,3.5,.8,1,'#5a8ac0','b'],[7.5,10.7,3,.8,1,'#c0a04a','b'],
 [-6,-6,1.6,.6,.55,'#6b4a33','b'],[5,5,1.6,.6,.55,'#6b4a33','b'],[-6,5,1.6,.6,.55,'#6b4a33','b'],[5,-6,1.6,.6,.55,'#6b4a33','b']];
 D.mall={walls:w,props:p,spawns:[[-8,-4],[8,-4],[-6,3],[8,4],[0,-5],[0,5],[-8,-9],[8,9]],floor:'#d8d0c8',wall:'#e8dcd0',roof:1,sky:'#263c4a'}}
{const w=[...hw(-5.5,[-9,-3,3,9]),...vw(-6,-12,-5.5),...vw(0,-12,-5.5),...vw(6,-12,-5.5)];
 const p=[[-8.5,-0.5,2.4,2.4,3.2,'#c8472a','c'],[2,-3.5,1.2,1.2,.8,'#8a6a3a','b'],[3.4,-3.5,1.2,1.2,.8,'#8a6a3a','b'],[2.7,-2.3,1.2,1.2,.8,'#8a6a3a','b'],
 [9,-3.5,2.6,1.2,.9,'#e8e4dc','b'],[9,2,2.6,1.2,.9,'#e8e4dc','b'],[-11.2,4,.9,4,.9,'#e8e4dc','b'],[-4,8.5,2,1,.8,'#c8a060','b'],[-1,9,1.2,1.2,.8,'#c8a060','b'],[4,8.8,1.6,1.2,.8,'#8a6a3a','b']];
 for(const cx of[-9,-3,3,9])p.push([cx-1.6,-11.2,1.2,.9,.7,'#6b4a33','b'],[cx+.6,-11.2,1,.9,.7,'#e8dccc','b']);
 D.ship={walls:w,props:p,spawns:[[-9,-3],[-3,-3],[3,-9],[9,-9],[-9,6],[-1,5],[8,8],[10,0]],floor:'#a8794a',wall:'#e8e4dc',roof:0,sky:'#8bc4e0',pool:[4.5,3.5,7,6]}}
{const w=[...hw(-4.5,[0],-5.5,5.5,2.6),...hw(4.5,[0],-5.5,5.5,2.6),...vw(-5.5,-4.5,4.5,[0],2.6),...vw(5.5,-4.5,4.5,[0],2.6)].map(r=>r);
 const p=[[-12,-12,4.5,4.5,5.5,'#8a8a96','b'],[7.5,-12,4.5,4.5,5.5,'#8a8a96','b'],[-12,7.5,4.5,4.5,5.5,'#8a8a96','b'],[7.5,7.5,4.5,4.5,5.5,'#8a8a96','b'],
 [-1.2,-3.9,2.4,1,.7,'#8a2a3a','b'],[-.8,-5,1.6,.5,1.2,'#c8a040','b'],[-3.2,-3.2,.7,.7,2,'#b8b0a0','c'],[2.5,-3.2,.7,.7,2,'#b8b0a0','c'],[-1,-1,2,2,.8,'#7a8a96','c'],
 [-10,-1,1.4,2.4,.9,'#6b4a33','b'],[9,-1,1.4,2.4,.9,'#6b4a33','b'],[-1,9.5,2,1,.9,'#6b4a33','b'],[-7,-7,1,1,1.6,'#b8b0a0','c'],[7,-7,1,1,1.6,'#b8b0a0','c'],[-7,7,1,1,1.6,'#b8b0a0','c'],[7,7,1,1,1.6,'#b8b0a0','c']];
 D.castle={walls:w,props:p,spawns:[[0,2],[0,-8],[0,8],[-8,0],[8,0],[-8,-4.5],[8,4.5],[-4,9.5]],floor:'#8a8a82',wall:'#a8a8b2',roof:0,sky:'#7ab0d0',towerTops:1}}
{const w=[...hw(-4,[-8,0,8]),...hw(4,[-8,0,8]),...vw(-4,-12,-4),...vw(4,-12,-4),...vw(-4,4,12),...vw(4,4,12),...vw(-4,-4,4,[0]),...vw(4,-4,4,[0])];
 const p=[[-1.2,-1.2,2.4,2.4,3,'#3ad0a0','c'],[-9.5,-11.2,2,.9,1,'#6a8a9a','b'],[-6.5,-11.2,1.6,.9,1,'#6a8a9a','b'],[6.5,-11.2,2,.9,1,'#6a8a9a','b'],[9.5,-11.2,1.6,.9,1,'#6a8a9a','b'],
 [-9.5,7,1.4,1.4,2,'#3a8aa0','c'],[-6.8,7,1.4,1.4,2,'#3a8aa0','c'],[7,7,1.4,1.4,2,'#3a8aa0','c'],[9.7,7,1.4,1.4,2,'#3a8aa0','c'],[-1,10.5,2,1,1,'#6a8a9a','b'],[-1,-10.5,2,1,1,'#6a8a9a','b'],
 [-11,-1,1,2.4,1.1,'#9aa6ae','b'],[10,-1,1,2.4,1.1,'#9aa6ae','b']];
 D.lab={walls:w,props:p,spawns:[[-8,-8],[8,-8],[-8,5.5],[8,5.5],[0,-8],[0,8],[-8,0],[8,0]],floor:'#b8c4c8',wall:'#d8e4e4',roof:1,sky:'#263c4a'}}
{const w=[...hw(-8,[-9,0],-12,-3.5,2.4),...vw(-8,-12,-8),...vw(10,-1,5),...hw(5,[],7.5,12),...hw(-1,[],7.5,12).slice(0,1)];
 const p=[[-2,-2,4,4,2.2,'#d85a8a','c'],[-9,3,3,3,2.4,'#e8c040','c'],[6,-10,3,3,2.6,'#4a8ad8','c'],[8.5,6.5,3,3,2.6,'#d84a4a','c'],[-3,8.5,2,1.2,1.3,'#e8d8a0','b'],[-10,9,2.4,1.2,1.3,'#4aa86a','b'],[3,8.5,2,1.2,1.3,'#8a4ad0','b'],[-11,-3.5,1.2,1.2,1.4,'#e8d8a0','b']];
 D.carnival={walls:w,props:p,spawns:[[0,8],[0,-9],[-6,-4],[5,-4],[-8,0],[5,2],[-6,9],[10,10.5]],floor:'#b89a68',wall:'#e8c870',roof:0,sky:'#8bc4e0',wheel:1}}
const oldApply=mmApplyMap;
mmApplyMap=function(id){if(!D[id]){oldApply(id);return}oldApply('house');mmCurrentMap=id;mmWalls.length=0;mmProps.length=0;mmWalls.push([-12,-12,24,.5],[-12,12,24,.5],[-12,-12,.5,24],[12,-12,.5,24]);const d=D[id];for(const r of d.walls)mmWalls.push(r.slice());for(const q of d.props)mmProps.push([q[0],q[1],q[2],q[3]])};
const oldSp=mmMapSpawns;
mmMapSpawns=function(){const d=D[mmCurrentMap];return d?d.spawns.map(p=>p.slice()):oldSp()};
const oldDec=mmDecorate;
mmDecorate=function(box,scene){const id=mmCurrentMap,d=D[id];if(!d)return oldDec(box,scene);
 function cyl(x,y,z,r,h,color,seg){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg||16),new THREE.MeshLambertMaterial({color}));m.position.set(x,y,z);scene.add(m);return m}
 function cone(x,y,z,r,h,color){const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,14),new THREE.MeshLambertMaterial({color}));m.position.set(x,y,z);scene.add(m);return m}
 box(0,.012,0,24,.03,24,d.floor);
 for(const o of scene.children)if(o.userData&&o.userData.wall){o.material.color.set(d.wall)}
 scene.background=new THREE.Color(d.sky);if(scene.fog)scene.fog.color.set(d.sky);
 if(d.roof){const r=box(0,3.5,0,24,.2,24,id==='lab'?'#c8d4d4':'#b7afa0');r.userData.cameraSolid=true;r.material.side=THREE.DoubleSide}
 for(const [x,z,w,dp,h,c,s] of d.props){if(s==='c'){const r=Math.min(w,dp)/2;cyl(x+w/2,h/2,z+dp/2,r,h,c)}else box(x+w/2,h/2,z+dp/2,w,h,dp,c)}
 /* per-map details */
 if(id==='school'){for(const cx of[-9,-3,3,9]){box(cx,1.6,-11.9,2.6,1.2,.06,'#2f5a44');box(cx,1.6,11.9,2.6,1.2,.06,'#2f5a44')}box(0,.02,0,22,.03,5.4,'#7a7a60');for(let x=-10;x<=10;x+=4)box(x,.03,0,.4,.03,5.4,'#8a8a6e')}
 if(id==='mall'){cyl(0,.95,0,.4,1,'#c8e4f0');cyl(0,1.5,0,.9,.1,'#7fb6d6');for(const x of[-9,9])for(const z of[-1,3]){cone(x+.7,1.7,z+.7,.7,1.2,'#3f7a3f')}for(const [x,c] of[[-9.5,'#c05a8a'],[-6,'#c05a8a'],[0,'#5a8ac0'],[5,'#5a8ac0'],[9,'#c0a04a']]){box(x,2.3,-11.75,3,.7,.08,c);}box(0,.02,0,16,.03,10,'#c8bcb0')}
 if(id==='ship'){const [px,pz,pw,pd]=d.pool;box(px,.03,pz,pw,.04,pd,'#3aa0d8');box(px,.01,pz,pw+.5,.03,pd+.5,'#e8e4dc');box(0,.02,-8.5,24,.03,6.5,'#8a6238');cyl(-8.5,3.4,-.5+1.2,.0,.0,'#000');cyl(-7.3,3.35,.7,.5,.2,'#e8e4dc');for(const x of[-11.5,11.5])for(let z=-4;z<11;z+=2.5)box(x,.5,z,.1,1,.1,'#e8e4dc');box(0,.5,11.8,24,.08,.08,'#e8e4dc');box(-11.8,.6,3.5,.08,.08,15,'#e8e4dc')
  box(-10.5,.9,11,3,1.2,1.2,'#e86a2a');box(-10.5,1.6,11,2.6,.2,1,'#fff');box(10.5,.9,11,3,1.2,1.2,'#e86a2a');box(10.5,1.6,11,2.6,.2,1,'#fff')}
 if(id==='castle'){for(const [x,z] of[[-9.75,-9.75],[9.75,-9.75],[-9.75,9.75],[9.75,9.75]]){cone(x,7,z,3.4,3,'#a83a3a')}for(const x of[-4,4])box(x,3.5,-4.4,.5,.15,.5,'#a83a3a');box(0,1.3,-5.2,4,2,.1,'#a83a3a');box(0,1.3,-5.1,2,.5,.06,'#e8c040');box(0,.02,0,11,.03,9,'#a8a098');cyl(0,.5,0,.01,.01,'#000');for(let i=-4;i<=4;i+=2){box(i,2.2,-11.75,.9,1.2,.08,'#3a5a9a')}}
 if(id==='lab'){cyl(0,2.1,0,.5,.8,'#8ff0d0');cyl(0,3.1,0,.8,.2,'#5a6a72');for(const x of[-9.5,-6.8,7,9.7])cyl(x+.7,2.1,7.7,.5,.3,'#a8e8f8');for(const x of[-8,0,8])box(x,.03,-4,2.2,.03,.4,'#e8c040');box(-10,1,-11.9,2.6,.8,.06,'#2a3a3a');box(10,1,-11.9,2.6,.8,.06,'#2a3a3a')}
 if(id==='carnival'){const g=new THREE.Group();g.position.set(-7,6,-11.4);const ring=new THREE.Mesh(new THREE.TorusGeometry(4.2,.15,6,28),new THREE.MeshLambertMaterial({color:'#e8e4dc'}));g.add(ring);for(let i=0;i<8;i++){const a=i*Math.PI/4;const sp=box(0,0,0,.08,8.4,.08,'#e8e4dc');sp.rotation.z=a;scene.remove(sp);g.add(sp);const gd=new THREE.Mesh(new THREE.BoxGeometry(.9,.8,.7),new THREE.MeshLambertMaterial({color:['#d84a4a','#e8c040','#4a8ad8','#4aa86a'][i%4]}));gd.position.set(Math.cos(a)*4.2,Math.sin(a)*4.2-.6,0);g.add(gd)}scene.add(g);g.onBeforeRender=function(){this.rotation.z+=.0}
  box(-7,.1,-11.4,.5,10.5,.5,'#a8a098').position.y=2.5;for(const [x,z,c] of[[-2,-2,'#d85a8a']]){cone(x+2,3.2,z+2,2.4,1.4,'#e8e4dc')}for(const [x,z,c] of[[-9,3,'#e8c040'],[6,-10,'#4a8ad8'],[8.5,6.5,'#d84a4a']]){cone(x+1.5,3.0,z+1.5,2.4,1.2,c)}
  for(let i=-5;i<=5;i++){box(i*1.2,2.6,11.8,.2,.5,.05,i%2?'#d84a4a':'#e8e4dc')}box(0,.03,0,24,.03,24,'#c8a870')}
};
/* 12 inside the mystery start: add the new ids to the random map pool */
window.ablMMNew=NEW;
})();
