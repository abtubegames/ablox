'use strict';
/* Worm 3D: renders the worm core on the shared Collect3D game shell. */
(function(){
const {Game}=Collect3D, W=window.WORM;
function lam(c){return new THREE.MeshLambertMaterial({color:c})}
function WormGame(host,opts){
  Game.call(this,host,opts);
  this.st=W.newState((Date.now()&0xffff)||7,{bots:W.BOTS});
  this.zoom=10; this.pitch=.6; this.hudAt=0; this.pulse=0; this.flash=0;
  if(this.jumpEl)this.jumpEl.style.display='none';
  if(this.joyEl)this.joyEl.style.display='none';
  if(this.emoEl)this.emoEl.style.display='none';
}
WormGame.prototype=Object.create(Game.prototype);
WormGame.prototype.build=function(){
  const S=this.scene, A=W.A;
  S.background=new THREE.Color('#0f2027'); S.fog.color=new THREE.Color('#0f2027'); S.fog.near=30; S.fog.far=70;
  const outer=new THREE.Mesh(new THREE.PlaneGeometry(400,400),lam('#0c1f1a')); outer.rotation.x=-Math.PI/2; outer.position.y=-.5; S.add(outer);
  const g=new THREE.Mesh(new THREE.BoxGeometry(A*2,.6,A*2),lam('#173a33')); g.position.y=-.3; S.add(g);
  const pts=[];
  for(let i=-A;i<=A;i+=3){pts.push(-A,.02,i,A,.02,i,i,.02,-A,i,.02,A)}
  const lg=new THREE.BufferGeometry(); lg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
  S.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:'#27564a'})));
  const bm=lam('#3f8f72');
  [[0,-A,A*2,.8],[0,A,A*2,.8],[-A,0,.8,A*2],[A,0,.8,A*2]].forEach(function(b){
    const m=new THREE.Mesh(new THREE.BoxGeometry(b[2],1.6,b[3]),bm); m.position.set(b[0],.8,b[1]); S.add(m);
  });
  this.foodIM=new THREE.InstancedMesh(new THREE.SphereGeometry(.36,8,6),new THREE.MeshLambertMaterial({color:'#ffd166',emissive:'#6b4c00',emissiveIntensity:.4}),W.FOODN);
  this.foodIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage); S.add(this.foodIM);
  this.segIM=new THREE.InstancedMesh(new THREE.SphereGeometry(W.SEG*.78,10,8),new THREE.MeshLambertMaterial({color:'#ffffff'}),W.MAXSEG*(W.BOTS+1));
  this.segIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage); S.add(this.segIM);
  this.heads=[];const COLS=['#c8ffc0','#ffd166','#8ecae6','#ff9ecb','#c9a7ff','#ffb38a'];
  for(let i=0;i<W.BOTS+1;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(W.SEG*1.15,12,10),new THREE.MeshLambertMaterial({color:COLS[i%6],emissive:'#2f7a4a',emissiveIntensity:.3}));S.add(m);this.heads.push(m)}
  this.cols=COLS.map(c=>new THREE.Color(c)); this._c=new THREE.Color();
  this._m4=this._m4||new THREE.Matrix4();
};
WormGame.prototype.frame=function(t){
  const dt=Math.min(.05,(t-this.last)/1000); this.last=t;
  const k=this.keys||{};
  let turn=this.joy.x+((k.d||k.arrowright)?1:0)-((k.a||k.arrowleft)?1:0);
  if(this.turnReq)turn+=this.turnReq;
  W.step(this.st,{turn:turn},dt);
  const S=this.scene, m4=this._m4, st=this.st, worms=st.worms;
  let n=0, me=worms[0];
  for(let wi=0;wi<worms.length;wi++){
    const w=worms[wi], col=this.cols[wi%this.cols.length];
    const h=this.heads[wi]; if(h){h.position.set(w.x,.45,w.z);h.scale.setScalar(wi===0?1+(this.pulse>0?this.pulse*.4:0):1)}
    for(let i=1;i<w.body.length;i++){
      const c=w.body[i], r=W.SEG*.78*(1-.3*(i/w.body.length));
      m4.makeScale(r/W.SEG,r/W.SEG,r/W.SEG); m4.setPosition(c.x,.45,c.z);
      this.segIM.setMatrixAt(n,m4); this.segIM.setColorAt(n,col); n++;
    }
  }
  this.segIM.count=n; this.segIM.instanceMatrix.needsUpdate=true; if(this.segIM.instanceColor)this.segIM.instanceColor.needsUpdate=true;
  for(let i=0;i<st.food.length;i++){const f=st.food[i];m4.makeTranslation(f.x,.4+Math.sin(st.t*2+i)*.08,f.z);this.foodIM.setMatrixAt(i,m4)}
  this.foodIM.count=st.food.length; this.foodIM.instanceMatrix.needsUpdate=true;
  this.pulse=Math.max(0,this.pulse-dt*3.2); this.flash=Math.max(0,this.flash-dt*2.2);
  S.background.setRGB(.06+this.flash*.5,.13,.15+this.flash*.2);
  const asp=(this.r.domElement.clientWidth||1)/(this.r.domElement.clientHeight||1);
  const tall=asp<1?Math.min(1.9,1/asp):0;
  const zoom=tall?7.5:this.zoom;
  const camX=me.x-Math.cos(me.ang)*zoom, camZ=me.z-Math.sin(me.ang)*zoom, camY=tall?15.5:this.zoom*.62+3;
  this.cam.position.lerp(new THREE.Vector3(camX,camY,camZ),Math.min(1,dt*6));
  this.cam.lookAt(me.x+Math.cos(me.ang)*2,.4,me.z+Math.sin(me.ang)*2);
  for(const e of st.ev){if(e.e==='eat'&&e.id==='me')this.pulse=1; if(e.e==='die'&&e.id==='me')this.flash=1}
  if(t-this.hudAt>100){this.hudAt=t; if(this.opts&&this.opts.onHud)this.opts.onHud(st,st.ev.slice())}
  this.r.render(S,this.cam);
};
window.WormGame=WormGame;
})();
