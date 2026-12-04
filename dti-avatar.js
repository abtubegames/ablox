'use strict';
/* Smooth (non-block) humanoid builder for the fashion map: lathe/sphere bodies, layered clothing, hair, shoes, accessories, and animation. */
(function(){
const D=window.Dti;const T=THREE;
const matC={};const stdm=(c,r,m,o)=>{const k=c+'|'+r+'|'+m+'|'+(o?JSON.stringify(o):'');if(!matC[k])matC[k]=new T.MeshStandardMaterial(Object.assign({color:c,roughness:r==null?.7:r,metalness:m||0},o||{}));return matC[k]};
const lerp=(a,b,t)=>a+(b-a)*t;
function lathe(pts,seg,mat,sx,sz){const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg||20);const m=new T.Mesh(g,mat);m.scale.set(sx||1,1,sz||1);m.castShadow=true;return m}
function sph(r,mat,x,y,z,sx,sy,sz,ws,hs){const m=new T.Mesh(new T.SphereGeometry(r,ws||16,hs||12),mat);m.position.set(x||0,y||0,z||0);m.scale.set(sx||1,sy||1,sz||1);m.castShadow=true;return m}
function cyl(rt,rb,h,mat,x,y,z,seg){const m=new T.Mesh(new T.CylinderGeometry(rt,rb,h,seg||14),mat);m.position.set(x||0,y||0,z||0);m.castShadow=true;return m}
function tor(R,r,mat,x,y,z,rx,seg){const m=new T.Mesh(new T.TorusGeometry(R,r,8,seg||24),mat);m.position.set(x||0,y||0,z||0);m.rotation.x=rx||0;return m}
// interpolate a radius table [[y,r],...]
function prof(tab,y){if(y<=tab[0][0])return tab[0][1];for(let i=1;i<tab.length;i++)if(y<=tab[i][0]){const t=(y-tab[i-1][0])/(tab[i][0]-tab[i-1][0]);return lerp(tab[i-1][1],tab[i][1],t)}return tab[tab.length-1][1]}
const TOR={0:[[-.08,.15],[-.02,.165],[.12,.158],[.34,.19],[.5,.205],[.555,.15],[.6,.06]],1:[[-.08,.17],[-.03,.2],[.1,.16],[.2,.135],[.34,.176],[.5,.172],[.555,.13],[.6,.055]]};
function shell(tab,y0,y1,pad,seg,mat,sz,steps){const pts=[];steps=steps||10;for(let i=0;i<=steps;i++){const y=lerp(y0,y1,i/steps);pts.push([prof(tab,y)+pad,y])}return lathe(pts,seg||22,mat,1,sz)}
function limb(r0,r1,len,mat,mid){const pts=[[.0001,-len-r1*.9]];const N=7;for(let i=0;i<=N;i++){const t=i/N;let r=lerp(r0,r1,t);if(mid)r+=Math.sin(t*Math.PI)*mid;pts.push([r,-len*t])}pts.push([r0*.8,r0*.5]);pts.push([.0001,r0*.9]);return lathe(pts.sort((a,b)=>a[1]-b[1]),16,mat)}
function Rig(){return {}}
const FIX={m:'#2b2e36',f:'#efe2da'};
function build(fit,name){fit=D.cleanFit(fit);const F=fit.g===1;const sc=1.3;const root=new T.Group();const R={};
 const skin=stdm(D.SKINS[fit.sk],.5,0,{});const lip=stdm(F?'#c4455a':'#a85a4a',.45);const tor_=TOR[fit.g];
 const hipY=.93,Wm=F?1:1.1;
 const hips=new T.Group();hips.position.y=hipY;root.add(hips);R.hips=hips;
 hips.add(sph(F?.19:.165,skin,0,-.02,0,1,.78,.68));
 const spine=new T.Group();hips.add(spine);R.spine=spine;
 const body=lathe(TOR[fit.g].map(p=>[p[1],p[0]]),26,skin,1,F?.62:.64);body.userData.body=1;spine.add(body);
 // neck + head
 spine.add(cyl(.05,.058,.14,skin,0,.62,0,14));
 const head=new T.Group();head.position.set(0,.74,0);spine.add(head);R.head=head;
 const sk=sph(.108,skin,0,.04,.005,.96,1.14,1.04,28,20);head.add(sk);
 head.add(sph(.074,skin,0,-.04,.05,1,.82,.9));
 for(const s of[-1,1]){head.add(sph(.022,skin,s*.1,.02,0,.6,1,.8,10,8));const eyew=sph(.019,stdm('#ffffff',.3),s*.04,.05,.092,1.2,1,.5,12,8);head.add(eyew);head.add(sph(.011,stdm(['#2a1a10','#1f3a5a','#2a5a3a','#4a3020'][(fit.sk+fit.hc)%4],.2),s*.04,.05,.1,1,1,.5,10,8));
  const br=sph(.03,stdm(D.HAIRC[fit.hc],.8),s*.042,.088,.093,1.4,.28,.5,10,6);br.rotation.z=-s*.12;head.add(br)}
 head.add(sph(.014,skin,0,.01,.112,1,1.2,1,10,8));head.add(sph(.03,lip,0,-.05,.092,1.5,.5,.5,12,8));
 // arms
 const mkArm=s=>{const sh=new T.Group();sh.position.set(s*(F?.19:.225),.5,0);spine.add(sh);sh.add(sph(F?.052:.062,skin,0,0,0));const up=limb(F?.046:.056,F?.037:.044,.29,skin);sh.add(up);const el=new T.Group();el.position.y=-.29;sh.add(el);el.add(sph(F?.037:.044,skin,0,0,0));const fo=limb(F?.036:.042,F?.026:.031,.26,skin,.004);el.add(fo);const hd=new T.Group();hd.position.y=-.27;el.add(hd);hd.add(sph(.036,skin,0,-.04,0,.75,1.25,.45));hd.add(sph(.012,skin,s*.02,-.05,.03,1,1.6,1));{const nm=fit.nl>=0?stdm(D.COLORS[fit.nl],.25,.15):stdm('#f0cfc0',.35);const L=[.012,.017,.02,.017,.013][0];const ns=fit.ns;const len=[.012,.022,.026,.018][ns];for(let i=0;i<4;i++){const nx=(i-1.5)*.015;const n=sph(.0085,nm,nx,-.09-(i===1||i===2?.012:0)-len*.4,.017,1,len/.0085,.5,8,6);if(ns===2)n.scale.y*=1.3;hd.add(n);if(ns===3)hd.add(sph(.0087,stdm('#ffffff',.3),nx,-.09-(i===1||i===2?.012:0)-len*.8,.0175,1,.35,.5,8,6))}}return{sh,el,hd}};
 const aL=mkArm(-1),aR=mkArm(1);R.armL=aL;R.armR=aR;
 const mkLeg=s=>{const hp=new T.Group();hp.position.set(s*(F?.095:.088),-.04,0);hips.add(hp);const th=limb(F?.085:.08,F?.055:.058,.44,skin,.008);hp.add(th);const kn=new T.Group();kn.position.y=-.44;hp.add(kn);kn.add(sph(F?.055:.058,skin,0,0,0));const sn=limb(F?.052:.056,F?.034:.036,.42,skin,.014);kn.add(sn);const ft=new T.Group();ft.position.y=-.43;kn.add(ft);ft.add(sph(.036,skin,0,-.01,.0));const foot=sph(.05,skin,0,-.042,.05,.82,.55,1.9,14,10);ft.add(foot);return{hp,kn,ft,foot}};
 const lL=mkLeg(-1),lR=mkLeg(1);R.legL=lL;R.legR=lR;
 // ---------- underwear (fixed)
  if(F&&!(fit.full>=0||fit.top>=0)){for(const s of[-1,1])spine.add(sph(.06,skin,s*.062,.35,.075,1,1,.8))}
 const uw=stdm(F?FIX.f:FIX.m,.6);const hasTop=fit.full>=0||fit.top>=0,hasBot=fit.full>=0||fit.bot>=0;
 if(!hasTop&&F){const br=shell(tor_,.3,.44,.01,22,uw,F?.62:.64);spine.add(br);for(const s of[-1,1])spine.add(sph(.066,uw,s*.062,.35,.08,1,1,.8));spine.add(tor(.085,.01,uw,0,.5,0,Math.PI/2,16))}
 if(!hasBot){hips.add(shell(tor_,-.1,.12,.012,22,uw,F?.62:.64));for(const l of[lL,lR]){const u=limb((F?.085:.08)+.01,(F?.055:.058)+.01,F?.1:.2,uw);l.hp.add(u)}}
 // ---------- clothes
 const cm=c=>stdm(D.COLORS[c],.78);
 const sleeve=(sl,mat,pad)=>{if(!sl)return;for(const a of[aL,aR]){const u=limb((F?.046:.056)+pad,(F?.037:.044)+pad,sl===1?.14:.29,mat);a.sh.add(u);if(sl===2){const f=limb((F?.036:.042)+pad*.9,(F?.026:.031)+pad*.7,.25,mat);a.el.add(f);a.el.add(sph((F?.037:.044)+pad,mat,0,0,0))}}};
 const skirt=(len,flare,mat,y0)=>{const bot=y0-len*.88;const w0=prof(tor_,y0)+.012;const pts=[[.0001,bot],[w0*(flare||1.4)+len*.1,bot],[w0*(1+(flare||1.4))/2+.03,lerp(bot,y0,.5)],[w0,y0],[.0001,y0+.01]];const m=lathe(pts,28,mat,1,F?.82:.86);m.userData.skirt=1;hips.add(m);return m};
 const legsShell=(len,w,mat,f2)=>{for(const l of[lL,lR]){const full=len>=.95;const th=len>=.45?.44:len/.44*.44;const r0=(F?.085:.08)+.012,r1=(F?.055:.058)+.012;const up=limb(r0*w,r1*w,Math.min(.44,len*.88),mat);l.hp.add(up);if(len>.5){l.kn.add(sph(r1*w,mat,0,0,0));const ln=Math.min(.42,len*.88-.44+.0);if(ln>0.02){const sn=limb((F?.052:.056)*w+.012,((F?.034:.036)+.012)*(full?w*.98:w),full?.4:ln,mat);l.kn.add(sn)}}}};
 const tp=fit.top>=0?D.TOPS[fit.top]:null,bt=fit.bot>=0?D.BOTTOMS[fit.bot]:null,fu=fit.full>=0?D.FULLS[fit.full]:null;
 if(fu){const mat=cm(fit.fc);const y0=fu.jump?-.05:.2;spine.add(shell(tor_,fu.jump?-.06:.12,.555,.012,24,mat,F?.62:.64));
  if(fu.jump){hips.add(shell(tor_,-.1,.14,.013,24,mat,F?.62:.64));legsShell(fu.len,1.12,mat)}else{hips.add(shell(tor_,.0,.2,.012,24,mat,F?.62:.64));skirt(fu.len,fu.fl,mat,.16)}
  sleeve(fu.sl,mat,.012);spine.add(tor(.075,.012,stdm(D.COLORS[fit.fc],.7),0,.57,0,Math.PI/2,16))}
 else{
  if(tp){const mat=cm(fit.topc);const w=tp.w||1,y0=.56-.6*tp.len;spine.add(shell(tor_,Math.max(-.06,y0),.555,.011*w+.003,24,mat,F?.62:.64,12));
   sleeve(tp.sl,mat,.011*w+.002);const nk=tp.col||tp.hood?.62:.6;
   if(tp.col){spine.add(tor(.07,.014,mat,0,.585,.0,Math.PI/2,18));for(const s of[-1,1]){const c=sph(.03,mat,s*.025,.55,.1,1,1.3,.3);c.rotation.z=s*.5;spine.add(c)}}
   if(tp.hood){const hd=sph(.12,mat,0,.62,-.07,1.2,.9,.9);spine.add(hd)}
   if(tp.stripe){const sm=stdm('#ffffff',.7);for(const y of[.1,.22,.34,.46]){spine.add(shell(tor_,y,y+.04,.014,22,sm,F?.62:.64,2))}}
   if(tp.lap){const dm=stdm('#222831',.5);for(const s of[-1,1]){const l=sph(.05,dm,s*.045,.45,.115,.6,2.6,.3);l.rotation.z=s*.28;spine.add(l)}}
   if(tp.len<1.05&&tp.len>.9&&tp.col)spine.add(sph(.012,stdm('#fff',.4),0,.35,.125));}
  if(bt){const mat=cm(fit.botc);if(bt.skirt)skirt(bt.skirt,bt.flare,mat,.12);else{hips.add(shell(tor_,-.1,.12,.013,24,mat,F?.62:.64));legsShell(bt.len,bt.w,mat)}
   hips.add(tor(prof(tor_,.11)+.012,.012,stdm('#222',.6),0,.115,0,Math.PI/2,26).clone());}
 }
 // ---------- shoes
 if(fit.sh>=0){const s=D.SHOES[fit.sh];const mat=stdm(D.COLORS[fit.shc],.55,.05);const sole=stdm(s.sole===2?'#222':'#f4f4f4',.7);const toe=s.toe||1;
  for(const l of[lL,lR]){const ft=l.ft;const open=s.strap>0&&s.strap<3&&s.sh<.1;
   if(!open){ft.add(sph(.054,mat,0,-.046+s.h*.03,.052,.9,.62+s.sh*.1,2*toe,16,12));l.foot.visible=false}
   else{ft.add(sph(.054,mat,0,-.062,.052,.9,.16,2*toe,16,10));for(let i=0;i<s.strap;i++)ft.add(tor(.052,.008,mat,0,-.035,.035+i*.035,0,12).rotateX?(function(){const t=tor(.05,.008,mat,0,-.04,.02+i*.045,Math.PI/2,12);return t})():null);if(s.strap>1)ft.add(tor(.044,.008,mat,0,.0,0,Math.PI/2,14))}
   const hb=s.h;if(hb>.1){ft.add(cyl(s.wedge?.04:.014,s.wedge?.045:.02,hb*.12*2,mat,0,-.07-hb*.04+0,-.03,10));ft.rotation.x=hb*.45*.5;ft.position.y=-.43}
   ft.add(sph(.054,sole,0,-.078-(s.sole?0.012*s.sole:0),.05,.92,.1+(s.sole||0)*.06,2.05*toe,14,8));
   if(s.sh>.15){const h=Math.min(.4,s.sh*.38);const sh2=limb(.044,.05,h,mat);sh2.position.y=h-.0;l.kn.add(sh2);sh2.position.y=-.43+h-.02;sh2.scale.set(1,1,1)}
  }}
 // ---------- hair
 if(fit.hair>=0){const H=D.HAIRS[fit.hair];const hm=stdm(D.HAIRC[fit.hc],.55,.1);const k=H.k;
  const cap=(th,sz)=>{const g=new T.SphereGeometry(.118,28,18,0,Math.PI*2,0,(th||Math.PI*.58)*.97);const m=new T.Mesh(g,hm);m.position.set(0,.05,-.012);m.rotation.x=-.62;m.scale.set(1.0*(sz||1),1.14*(sz||1),1.08*(sz||1));m.castShadow=true;head.add(m);return m};
  if(k==='buzz'){const m=cap(Math.PI*.5,.98)}
  else if(k==='short'){cap(Math.PI*.56);head.add(sph(.05,hm,0,.14,.06,1.6,.7,1))}
  else if(k==='part'){cap(Math.PI*.58);head.add(sph(.07,hm,.05,.12,.07,1.4,.7,1))}
  else if(k==='quiff'){cap(Math.PI*.55);head.add(sph(.07,hm,0,.17,.07,1.2,1,1.5))}
  else if(k==='curly'){cap(Math.PI*.55);for(let i=0;i<26;i++){const a=i*2.4,b=.35+((i*7)%10)/14;head.add(sph(.034,hm,Math.sin(a)*.1*Math.sin(b*1.3),.05+Math.cos(b*1.3)*.12,Math.cos(a)*.1*Math.sin(b*1.3)-.01))}}
  else if(k==='afro'){head.add(sph(.18,hm,0,.09,-.015,1,.95,1,22,16))}
  else if(k==='wavyl'||k==='long'||k==='curlyl'||k==='side'){cap(Math.PI*.64);const L=k==='long'?.55:.5;head.add(sph(.15,hm,0,-.1,-.06,.95,L*2.3,.62));for(const s of[-1,1])head.add(sph(.05,hm,s*.11,-.04,.0,.8,2.6,.8));if(k==='curlyl')for(let i=0;i<14;i++)head.add(sph(.04,hm,Math.sin(i)*.13,-.2-i*.016,-.06-(i%3)*.02));if(k==='side')head.add(sph(.085,hm,.08,.1,.08,1.5,.8,1));if(k==='wavyl'){const w=head.children[head.children.length-2];}}
  else if(k==='bun'||k==='bunh'){cap(Math.PI*.58);head.add(sph(k==='bun'?.06:.075,hm,0,k==='bun'?.18:.22,-.04))}
  else if(k==='mohawk'){cap(Math.PI*.4,.99);for(let i=0;i<7;i++){const c=new T.Mesh(new T.ConeGeometry(.026,.09,8),hm);c.position.set(0,.14-Math.abs(i-3)*.012,.07-i*.026);c.rotation.x=-.1;head.add(c)}}
  else if(k==='bob'){cap(Math.PI*.62);for(const s of[-1,1])head.add(sph(.065,hm,s*.095,-.03,.0,.8,1.5,1.2));head.add(sph(.13,hm,0,-.03,-.06,1,1.1,.7));head.add(sph(.1,hm,0,.12,.08,1.3,.5,.8))}
  else if(k==='pony'){cap(Math.PI*.6);R.pony=sph(.05,hm,0,.08,-.15,.8,2.6,.8);head.add(R.pony)}
  else if(k==='pig'){cap(Math.PI*.6);R.pigs=[];for(const s of[-1,1]){const p=sph(.045,hm,s*.14,-.04,-.01,.8,2.4,.8);head.add(p);R.pigs.push(p);head.add(sph(.02,stdm('#e83a6a'),s*.13,.05,0))}}
  else if(k==='braid'){cap(Math.PI*.6);R.braid=new T.Group();R.braid.position.set(0,.0,-.12);head.add(R.braid);for(let i=0;i<8;i++)R.braid.add(sph(.036-i*.002,hm,Math.sin(i*1.4)*.015,-.05-i*.045,-.01-i*.004))}
  else if(k==='pixie'){cap(Math.PI*.6);head.add(sph(.08,hm,.04,.1,.08,1.5,.6,.9))}
  else if(k==='bangs'){cap(Math.PI*.64);head.add(sph(.12,hm,0,-.1,-.06,.95,1.2,.62));head.add(sph(.1,hm,0,.12,.08,1.5,.55,.8))}
 }
 // ---------- accessories
 for(const ai of fit.acc){const A=D.ACCS[ai];const am=stdm(D.COLORS[fit.ac],.45,.2);const dark=stdm('#14161a',.25,.3);
  switch(A.k){
   case'glasses':for(const s of[-1,1])head.add(tor(.026,.004,dark,s*.04,.052,.1,0,18));head.add(cyl(.003,.003,.02,dark,0,.055,.1,6).rotateZ(Math.PI/2));break;
   case'sun':for(const s of[-1,1]){const d=sph(.03,dark,s*.04,.052,.1,1.2,.9,.2);head.add(d)}head.add(cyl(.003,.003,.02,dark,0,.057,.102,6).rotateZ(Math.PI/2));break;
   case'cap':{const c=new T.Mesh(new T.SphereGeometry(.124,24,14,0,Math.PI*2,0,Math.PI*.5),am);c.position.set(0,.06,-.004);c.scale.set(1,1,1.08);c.castShadow=true;head.add(c);const br=new T.Mesh(new T.CylinderGeometry(.09,.09,.01,18,1,false,-Math.PI*.5,Math.PI),am);br.position.set(0,.065,.11);br.rotation.y=Math.PI;br.scale.set(1,1,1.1);head.add(br)}break;
   case'beanie':{const c=new T.Mesh(new T.SphereGeometry(.126,24,14,0,Math.PI*2,0,Math.PI*.52),am);c.position.set(0,.05,-.004);c.scale.set(1.01,1.1,1.1);head.add(c);head.add(sph(.03,am,0,.2,0))}break;
   case'crown':{const g=stdm('#f2c230',.25,.8);head.add(tor(.1,.012,g,0,.15,-.005,Math.PI/2,24));for(let i=0;i<7;i++){const a=i/7*Math.PI*2,c=new T.Mesh(new T.ConeGeometry(.02,.07,8),g);c.position.set(Math.sin(a)*.1,.19,Math.cos(a)*.1-.005);head.add(c);head.add(sph(.009,stdm(D.COLORS[fit.ac],.2,.1),Math.sin(a)*.1,.225,Math.cos(a)*.1-.005))}}break;
   case'band':head.add(tor(.12,.01,am,0,.1,-.006,Math.PI/2.4,26));break;
   case'ear':for(const s of[-1,1]){head.add(sph(.012,stdm('#f2c230',.2,.9),s*.108,-.025,.0));head.add(sph(.016,am,s*.108,-.055,.0))}break;
   case'neck':spine.add(tor(.075,.005,stdm('#f2c230',.2,.9),0,.52,.05,Math.PI/2.6,24));spine.add(sph(.014,am,0,.45,.1));break;
   case'scarf':spine.add(tor(.085,.025,am,0,.585,0,Math.PI/2,20));{const t=sph(.03,am,.05,.42,.1,1,3.2,.5);spine.add(t)}break;
   case'bag':{const b=new T.Group();b.position.set(F?.22:.26,-.06,.02);hips.add(b);const bm=stdm(D.COLORS[fit.ac],.5);const bx=new T.Mesh(new T.BoxGeometry(.06,.14,.2),bm);bx.castShadow=true;b.add(bx);b.add(cyl(.004,.004,.62,dark,-.0,.5,0,6)).rotation.z=.0;const st=tor(.28,.008,dark,.0,.4,0,0,22);st.rotation.set(0,Math.PI/2,.35);st.position.set(0,.1,0);spine.add(st)}break;
   case'watch':{const w=sph(.03,stdm('#222',.3,.6),0,-.2,0,1,.4,1);aL.el.add(w);aL.el.add(tor(.034,.007,stdm('#c8b080',.3,.7),0,-.2,0,Math.PI/2,12))}break;
   case'hat':{const c=new T.Mesh(new T.SphereGeometry(.122,24,14,0,Math.PI*2,0,Math.PI*.46),am);c.position.set(0,.075,-.004);head.add(c);const br=cyl(.24,.24,.01,am,0,.075,0,28);head.add(br)}break}
 }
 if(R.fixSpine)null;
 root.scale.setScalar(sc);root.userData.rig=R;root.userData.fit=fit;
 root.userData.legs=[lL.hp,lR.hp];root.userData.arms=[aL.sh,aR.sh];root.userData.hipY=hipY;
 root.userData.shoeLift=fit.sh>=0?(D.SHOES[fit.sh].h||0)*.04:0;
 root.traverse(o=>{if(o.isMesh){o.castShadow=true}});
 return root}
// pose/animation: called each frame after the base gait. mode: idle|walk|runway|pose|jump
function animate(av,t,dt,mode,spd){const R=av.userData.rig;if(!R)return;const u=av.userData;u.ap=(u.ap||0)+dt*(mode==='runway'?5.2:mode==='walk'?9:2);const p=u.ap;
 const hipY=u.hipY+u.shoeLift;
 const L=R.legL,Rr=R.legR,aL=R.armL,aR=R.armR;
 const set=(o,x,y,z)=>{o.rotation.set(x||0,y||0,z||0)};
 if(mode==='walk'||mode==='runway'){const run=mode==='runway';const A=run?.55:.7,s=Math.sin(p),c=Math.cos(p);
  set(L.hp,s*A,0,run?-.04:0);set(Rr.hp,-s*A,0,run?.04:0);set(L.kn,Math.max(0,-Math.sin(p+.9))*.9*(run?.6:1),0,0);set(Rr.kn,Math.max(0,Math.sin(p+.9))*.9*(run?.6:1),0,0);
  set(L.ft,-Math.max(0,s)*.3,0,0);set(Rr.ft,-Math.max(0,-s)*.3,0,0);
  if(run){set(aL.sh,-s*.25,0,.12);set(aR.sh,s*.25,0,-.12);set(aL.el,-.5,0,0);set(aR.el,-.5,0,0)}else{set(aL.sh,-s*.7,0,.05);set(aR.sh,s*.7,0,-.05);set(aL.el,-.25-Math.max(0,s)*.5,0,0);set(aR.el,-.25-Math.max(0,-s)*.5,0,0)}
  set(R.spine,.04,-s*(run?.2:.12),Math.sin(p)*.02);set(R.head,0,s*(run?.12:.06),0);R.hips.rotation.y=s*(run?.22:.1);R.hips.position.y=hipY-Math.abs(Math.cos(p))*(run?.012:.025);R.hips.position.x=run?Math.sin(p)*.03:0}
 else if(mode==='pose'){const s=Math.sin(t*1.6);set(L.hp,.05,0,.08);set(Rr.hp,-.18,0,-.05);set(L.kn,.05,0,0);set(Rr.kn,.25,0,0);set(L.ft,0,0,0);set(Rr.ft,-.1,0,0);
  set(aL.sh,.1,0,.55);set(aL.el,-.9,0,0);set(aR.sh,-.1,0,-.2);set(aR.el,-.2,0,0);set(R.spine,0,.12,.07+s*.01);set(R.head,0,-.08+s*.05,-.06);R.hips.rotation.set(0,.0,-.1);R.hips.position.y=hipY;R.hips.position.x=.0}
 else if(mode==='jump'){set(L.hp,-.6,0,.05);set(Rr.hp,-.6,0,-.05);set(L.kn,1,0,0);set(Rr.kn,1,0,0);set(aL.sh,-.3,0,.7);set(aR.sh,-.3,0,-.7);set(aL.el,-.3,0,0);set(aR.el,-.3,0,0);R.hips.position.y=hipY}
 else{const s=Math.sin(t*1.3+(u.seed||0));set(L.hp,0,0,.03);set(Rr.hp,0,0,-.03);set(L.kn,0,0,0);set(Rr.kn,0,0,0);set(L.ft,0,0,0);set(Rr.ft,0,0,0);set(aL.sh,s*.02,0,.07);set(aR.sh,-s*.02,0,-.07);set(aL.el,-.08,0,0);set(aR.el,-.08,0,0);
  set(R.spine,s*.012,0,0);set(R.head,0,Math.sin(t*.6+(u.seed||0))*.15,0);R.hips.rotation.set(0,0,0);R.hips.position.y=hipY+s*.003;R.hips.position.x=0}
 const sw=Math.sin(t*3+(u.seed||0));if(R.pony)R.pony.rotation.x=.25+(mode==='walk'||mode==='runway'?Math.abs(Math.sin(p))*.5:sw*.04);if(R.braid)R.braid.rotation.x=(mode==='walk'||mode==='runway'?Math.abs(Math.sin(p))*.4:sw*.03);if(R.pigs)for(const g of R.pigs)g.rotation.z=(g.position.x>0?1:-1)*(.1+(mode==='walk'||mode==='runway'?Math.abs(Math.sin(p))*.4:sw*.03));
 av.traverse(o=>{if(o.userData&&o.userData.skirt)o.rotation.x=0})}
window.DtiAvatar={build,animate,stdm,lathe,sph,cyl,tor};
})();
