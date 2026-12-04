(function(){
'use strict';
worldMaps.museum={name:'متحف الأسرار',tag:'قاعة كبيرة، معارض وتماثيل',color:'#8a7a5c',icon:'♛'};
worldMaps.library={name:'المكتبة القديمة',tag:'رفوف كتب، ممرات وركن قراءة',color:'#7a5a44',icon:'▦'};
const oldApply=mmApplyMap;
mmApplyMap=function(id){oldApply(id);if(id==='museum'){mmWalls.push([-12,-5,7,.35],[-2,-5,4,.35],[7,-5,5,.35],[-12,5,6,.35],[-3,5,4,.35],[5,5,7,.35],[-1,-12,.35,6],[1,6,.35,6]);mmProps.push([-9,-1,2,2],[-2,-1,4,2],[7,-1,2,2],[-10,-10,2,2],[8,-10,2,2],[-10,8,2,2],[8,8,2,2])}
 if(id==='library'){mmWalls.push([-10,-8,7,.6],[1,-8,9,.6],[-10,-3,5,.6],[-2,-3,7,.6],[7,-3,3,.6]);mmProps.push([-2,6,4,1.5],[-9,3,3,1.5],[6,3,3,1.5],[-10,9,3,1.5],[7,9,3,1.5])}};
const oldSp=mmMapSpawns;
mmMapSpawns=function(){const raw={museum:[[0,8],[0,-9],[-6,-9],[6,-9],[-5,0],[5,0],[-6,9],[6,9]],library:[[0,-10],[-6,-10],[8,-10],[-8,-5.5],[0,-5.5],[6,-5.5],[-5,10],[8,6]]}[mmCurrentMap];return raw?raw.map(p=>p.slice()):oldSp()};
const oldDec=mmDecorate;
mmDecorate=function(box,scene){oldDec(box,scene);const id=mmCurrentMap;
 function cyl(x,y,z,r,h,color){let m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,14),new THREE.MeshLambertMaterial({color}));m.position.set(x,y,z);scene.add(m);return m}
 function rug(x,z,w,d,c){box(x,.018,z,w,.025,d,c)}
 if(id==='museum'){
  rug(0,0,10,5,'#7b2d3a');rug(0,-9,6,6,'#2f4a6b');rug(0,9,6,6,'#2f4a6b');
  for(const x of[-7,-3.5,3.5,7])for(const z of[-5,5]){cyl(x,1.6,z,.28,3.2,'#d8d2c0');cyl(x,3.25,z,.38,.18,'#bdb69f')}
  // central statue on its base
  box(0,.4,0,3.6,.8,1.6,'#b9b2a0');cyl(0,1.9,0,.38,2.2,'#e6e0d0');let h=new THREE.Mesh(new THREE.SphereGeometry(.45,14,10),new THREE.MeshLambertMaterial({color:'#e6e0d0'}));h.position.set(0,3.35,0);scene.add(h);
  // display cases (props)
  for(const [x,z,c] of [[-8,0,'#6aa6c9'],[8,0,'#c9a24a']]){box(x,.45,z,2,.9,2,'#3c2f2a');box(x,1.2,z,1.8,.7,1.8,'#bfe3ee').material.transparent=true;box(x,1.2,z,.5,.5,.5,c)}
  for(const [x,z] of [[-9,-9],[9,-9],[-9,9],[9,9]]){box(x,.5,z,2,1,2,'#4a3d36');cyl(x,1.5,z,.4,1,'#d6a74a')}
  // framed paintings on north and south walls
  const cols=['#a24b3f','#3f6fa2','#d3a548','#4f8a5a','#8a5aa2'];
  for(let i=0;i<5;i++){const x=-9+i*4.5;box(x,2,-11.7,1.8,1.3,.08,'#3a2a1e');box(x,2,-11.64,1.5,1,.06,cols[i]);box(x,2,11.7,1.8,1.3,.08,'#3a2a1e');box(x,2,11.64,1.5,1,.06,cols[(i+2)%5])}
 }
 if(id==='library'){
  rug(0,8,10,6,'#31506b');rug(-8,-5.5,4,3,'#6b3b3b');rug(8,-5.5,4,3,'#6b3b3b');
  const bc=['#a33b3b','#3b6ea3','#d1a23f','#4b8a55','#8a4ba3','#c9733b','#e8e0cf'];
  for(const [x,z,w,d] of [[-10,-8,7,.6],[1,-8,9,.6],[-10,-3,5,.6],[-2,-3,7,.6],[7,-3,3,.6]]){
   for(let k=0;k<w*3;k++){const bx=x+.17+k*.33;if(bx>x+w-.1)break;const hh=.5+(k*37%5)*.09,c=bc[(k*5+Math.floor(x))%7+0>6?0:(k*5+Math.abs(Math.floor(x)))%7];
    box(bx,1.0+hh/2,z-.02,.27,hh,.04,c);box(bx,1.0+hh/2,z+d+.02,.27,hh,.04,bc[(k*3+1)%7]);box(bx,1.9+hh/2,z-.02,.27,hh,.04,bc[(k*2+3)%7])}
   box(x+w/2,.9,z+d/2,w,.06,d+.12,'#4a3322');box(x+w/2,1.85,z+d/2,w,.06,d+.12,'#4a3322')}
  // librarian desk, reading tables
  box(0,.55,6.75,4,1.1,1.5,'#6b4a33');box(0,1.15,6.75,4.2,.1,1.7,'#3c2a1e');
  for(const [x,z] of [[-7.5,3.75],[7.5,3.75],[-8.5,9.75],[8.5,9.75]]){box(x,.5,z,3,1,1.5,'#7a5a3e');box(x,1.02,z,3.1,.08,1.6,'#5a3e29');box(x-.6,1.12,z,.5,.12,.4,'#e8e0cf');box(x+.6,1.12,z,.5,.12,.4,'#a33b3b')}
  for(const x of[-9,0,9])for(const z of[-10]){cyl(x,.12,z+1.5,.0,.0,'#000')}
  for(const x of[-6,6]){cyl(x,.75,1.5,.07,1.5,'#6c706c');let m=new THREE.Mesh(new THREE.ConeGeometry(.45,.5,10),new THREE.MeshLambertMaterial({color:'#ffdda0'}));m.position.set(x,1.6,1.5);scene.add(m)}
 }};
/* v28: drop collision rects that have no visible solid object (invisible walls) */
const dec2=mmDecorate;
mmDecorate=function(box,scene){dec2(box,scene);try{const bxs=[];for(const o of scene.children){if(o.userData&&o.userData.cameraSolid)continue;o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o);if(isFinite(b.min.x)&&b.max.y>.5&&b.min.y<1.5)bxs.push(b)}
 for(let i=mmProps.length-1;i>=0;i--){const [a,b,w,h]=mmProps[i];if(!bxs.some(q=>q.min.x<a+w&&q.max.x>a&&q.min.z<b+h&&q.max.z>b))mmProps.splice(i,1)}}catch(e){}};
})();
