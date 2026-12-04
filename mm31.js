(function(){
function fx(kid,tid){
  try{
    if(typeof mmTone==='function'){mmTone(1300,.06,.07,'square');setTimeout(()=>mmTone(180,.22,.09,'sawtooth'),50);setTimeout(()=>mmTone(90,.3,.08,'triangle'),140)}
    if(!window.THREE||typeof mmScene==='undefined'||!mmScene||!mmState)return;
    let v=mmState.players.find(p=>p.id===tid),k=mmState.players.find(p=>p.id===kid);if(!v)return;
    let vm=mmMeshes.get(tid),km=mmMeshes.get(kid),t0=performance.now();
    let g=new THREE.Group();
    let ring=new THREE.Mesh(new THREE.TorusGeometry(.4,.05,6,18),new THREE.MeshBasicMaterial({color:'#ff3b3b',transparent:true,opacity:.9}));ring.rotation.x=Math.PI/2;
    let slash=new THREE.Mesh(new THREE.BoxGeometry(.06,1.2,.06),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.95}));slash.rotation.z=.8;
    g.add(ring,slash);g.position.set(v.x,1,v.z);mmScene.add(g);
    function tick(){
      let a=(performance.now()-t0)/450;
      if(a>=1||!mmScene){mmScene.remove(g);if(vm){vm.rotation.z=0}if(km){km.rotation.x=0}return}
      ring.scale.setScalar(1+a*2.2);ring.material.opacity=.9*(1-a);slash.material.opacity=.95*(1-a);slash.rotation.z=.8-a*1.6;slash.position.y=.2-a*.3;
      if(vm&&a<.8)vm.rotation.z=Math.min(1.5,a*3.4);
      if(km&&a<.4)km.rotation.x=Math.sin(a/.4*Math.PI)*.5;
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }catch(e){}
}
window.mmStabFx=fx;
let og=window.mmGuestData||(typeof mmGuestData==='function'?mmGuestData:null);
if(typeof mmGuestData==='function'){
  let orig=mmGuestData;
  mmGuestData=function(d){if(d&&d.type==='mmStab'){fx(String(d.k||''),String(d.t||''));return}return orig(d)};
}
setInterval(function(){
  try{
    if(typeof mmHost==='undefined'||!mmHost||!mmState||mmState.phase!=='play')return;
    let now=Date.now();
    for(let p of mmState.players){
      if(p.role!=='killer'||!p.alive||p.hold!==1||p.stabbing||now-(p.actionAt||0)<1200)continue;
      let best=null,bd=1.35;
      for(let t of mmState.players){if(t===p||!t.alive)continue;let d=Math.hypot(t.x-p.x,t.z-p.z);if(d<bd&&mmLine(p,t)){bd=d;best=t}}
      if(!best)continue;
      p.stabbing=true;let kid=p.id,tid=best.id,round=mmState.round;
      let m={type:'mmStab',k:kid,t:tid};for(let [,c]of mmConns)mmSend(c,m);fx(kid,tid);
      setTimeout(function(){p.stabbing=false;if(!mmState||mmState.round!==round||mmState.phase!=='play')return;let t=mmState.players.find(x=>x.id===tid);if(t&&t.alive&&p.alive)mmAction(kid,tid,round)},320)
    }
  }catch(e){}
},80);
})();
