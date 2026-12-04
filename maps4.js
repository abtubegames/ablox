/* Ablox v42: 1 more Murder Mystery map (own design). Same roles, rounds and online as the other maps. */
(function(){
'use strict';
worldMaps.souk={name:'السوق القديم',tag:'أزقة ومحلات وبير قديم',color:'#b08a5a',icon:'⛺'};
/* helpers: horizontal wall at z with doors (centers, width 2), vertical wall at x */
function hw(z,doors,x0=-12,x1=12,dw=2.2){const o=[];let a=x0;for(const c of [...doors].sort((p,q)=>p-q)){if(c-dw/2>a)o.push([a,z,c-dw/2-a,.35]);a=c+dw/2}if(x1>a)o.push([a,z,x1-a,.35]);return o}
function vw(x,z0,z1,doors=[],dw=2.2){const o=[];let a=z0;for(const c of [...doors].sort((p,q)=>p-q)){if(c-dw/2>a)o.push([x,a,.35,c-dw/2-a]);a=c+dw/2}if(z1>a)o.push([x,a,.35,z1-a]);return o}
const D={};
/* souk: open market lane in the middle band, 4 small shops top and bottom, stalls and an old well */
{const w=[...hw(-6,[-9,-3,3,9]),...hw(6,[-9,-3,3,9]),
 ...vw(-6,-12,-6,[-9]),...vw(0,-12,-6,[-9]),...vw(6,-12,-6,[-9]),
 ...vw(-6,6,12,[9]),...vw(0,6,12,[9]),...vw(6,6,12,[9])];
 const p=[[-1,-1,2,2,.9,'#7a8a96','c']];
 for(const z of[-4.6,-2.2,.2,2.6]){p.push([-5.1,z,1.6,1,.85,'#a8794a','b'],[3.5,z,1.6,1,.85,'#a8794a','b'])}
 for(const [x,z] of[[-10.5,-11],[-8.9,-11],[2.5,10.8],[8.9,-10.8],[-2.5,10.8],[10.5,7.5],[-11,7.2],[1.5,-10.8]])p.push([x,z,1.2,1.2,.8,'#8a6a3a','b']);
 D.souk={walls:w,props:p,spawns:[[-10,0],[10,0],[0,-4],[0,4],[-9,-9],[9,-9],[-9,9],[9,9]],floor:'#c9b189',wall:'#dcc79c',roof:0,sky:'#8bc4e0'}}
const oldApply=mmApplyMap;
mmApplyMap=function(id){if(!D[id]){oldApply(id);return}oldApply('house');mmCurrentMap=id;mmWalls.length=0;mmProps.length=0;mmWalls.push([-12,-12,24,.5],[-12,12,24,.5],[-12,-12,.5,24],[12,-12,.5,24]);const d=D[id];for(const r of d.walls)mmWalls.push(r.slice());for(const q of d.props)mmProps.push([q[0],q[1],q[2],q[3]])};
const oldSp=mmMapSpawns;
mmMapSpawns=function(){const d=D[mmCurrentMap];return d?d.spawns.map(p=>p.slice()):oldSp()};
const oldDec=mmDecorate;
mmDecorate=function(box,scene){const id=mmCurrentMap,d=D[id];if(!d)return oldDec(box,scene);
 function cyl(x,y,z,r,h,color,seg){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg||16),new THREE.MeshLambertMaterial({color}));m.position.set(x,y,z);scene.add(m);return m}
 box(0,.012,0,24,.03,24,d.floor);
 for(const o of scene.children)if(o.userData&&o.userData.wall){o.material.color.set(d.wall)}
 scene.background=new THREE.Color(d.sky);if(scene.fog)scene.fog.color.set(d.sky);
 for(const [x,z,w,dp,h,c,s] of d.props){if(s==='c'){const r=Math.min(w,dp)/2;cyl(x+w/2,h/2,z+dp/2,r,h,c)}else box(x+w/2,h/2,z+dp/2,w,h,dp,c)}
 /* souk details: striped awnings over the stalls, center lane rug, water in the well, fabric over the lane */
 {const aw=['#c04545','#e8e0d0'];let i=0;for(const z of[-4.6,-2.2,.2,2.6]){for(const x of[-5.1,3.5]){box(x+.8,1.55,z+.5,2.1,.08,1.5,aw[i%2]);i++}}}
 box(0,.02,0,6.6,.03,12,'#b59a6a');cyl(0,1,0,1.15,.25,'#5d6a72');cyl(0,.95,0,.85,.1,'#3aa0d8');
 for(const z of[-3.4,3.4])box(0,2.6,z,7.2,.06,1.1,'#d8b46a');
 for(const x of[-9,9]){cyl(x,.8,-6,.09,1.6,'#6b4a33');cyl(x,.8,6,.09,1.6,'#6b4a33');box(x,1.7,-6,.5,.3,.5,'#e8c040');box(x,1.7,6,.5,.3,.5,'#e8c040')}
};
/* ordered rotation: position in this list is the map-knowledge number a client reports */
window.ablMMRotation=['house','base','hotel','museum','library','school','mall','ship','castle','lab','carnival','souk'];
window.ablMMMapSeq=12;window.ablMMOldSeq=11;
})();
