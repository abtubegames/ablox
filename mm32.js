(function(){
if(typeof mmPublic==='function'){const o=mmPublic;mmPublic=function(id){const r=o(id);try{if(mmState&&mmState.gun&&mmState.phase==='play')r.gun={x:mmState.gun.x,z:mmState.gun.z}}catch(e){}return r}}
let gm=null;
function gunMesh(){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(.18,.22,.6),new THREE.MeshLambertMaterial({color:'#2c343c'}));const br=new THREE.Mesh(new THREE.BoxGeometry(.1,.1,.3),new THREE.MeshLambertMaterial({color:'#12181d'}));br.position.set(0,.06,-.4);const ring=new THREE.Mesh(new THREE.TorusGeometry(.5,.04,6,20),new THREE.MeshBasicMaterial({color:'#ffd24a',transparent:true,opacity:.8}));ring.rotation.x=Math.PI/2;ring.position.y=-.35;g.add(b,br,ring);g.userData.ring=ring;return g}
setInterval(function(){
  try{
    if(!window.THREE||typeof mmScene==='undefined'||!mmScene||!mmState)return;
    const gun=mmState.phase==='play'?mmState.gun:null;
    if(!gun){if(gm){if(gm.parent)gm.parent.remove(gm);gm=null}return}
    if(!gm||gm.parent!==mmScene){gm=gunMesh();mmScene.add(gm)}
    const t=performance.now();gm.position.set(gun.x,.75+Math.sin(t/300)*.1,gun.z);gm.rotation.y=t/700;
  }catch(e){}
},50);
setInterval(function(){
  try{
    if(typeof mmHost==='undefined'||!mmHost||!mmState||mmState.phase!=='play')return;
    const P=mmState.players;
    if(mmState.gun){
      for(const p of P){
        if(!p.alive||p.role!=='innocent')continue;
        if(Math.hypot(p.x-mmState.gun.x,p.z-mmState.gun.z)<1.1){
          p.role='detective';p.hold=0;mmState.gun=null;
          if(p.id===mmId&&typeof toast==='function')toast('خدت مسدس المحقق! امسكه من الشريط الأول.');
          mmBroadcast();return;
        }
      }
      if(!P.some(p=>p.alive&&p.role==='innocent')){mmState.gun=null;mmBroadcast()}
      return;
    }
    if(P.some(p=>p.role==='detective'&&p.alive))return;
    const d=P.find(p=>p.role==='detective'&&!p.alive&&!p.gunDropped);
    if(d&&P.some(p=>p.alive&&p.role==='innocent')){
      d.gunDropped=true;mmState.gun={x:d.x,z:d.z};mmBroadcast();
    }
  }catch(e){}
},100);
})();
