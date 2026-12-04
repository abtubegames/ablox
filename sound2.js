'use strict';
/* Ablox v36 sound kit. Free: every sound is synthesized with WebAudio, no files, no services. */
(function(){
let ac=null,master=null,noiseBuf=null,amb=null,ambT=0;
const on=()=>{try{return typeof soundOn==='undefined'||!!soundOn}catch(e){return true}};
function ctx(){if(ac)return ac;const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;try{ac=new A();master=ac.createGain();master.gain.value=.55;const comp=ac.createDynamicsCompressor();master.connect(comp);comp.connect(ac.destination);const n=ac.sampleRate*1.5,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;noiseBuf=b}catch(e){ac=null}return ac}
function resume(){const a=ctx();if(a&&a.state==='suspended')a.resume().catch(()=>{});return a}
function env(g,t,a,d,v,end){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d+(end||0))}
function tone(f,dur,type,vol,delay,slide){const a=ctx();if(!a)return;const t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,slide),t+dur);env(g,t,.008,dur,vol||.2);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05)}
function noise(dur,fType,f0,f1,vol,delay,q){const a=ctx();if(!a)return;const t=a.currentTime+(delay||0),s=a.createBufferSource();s.buffer=noiseBuf;const fl=a.createBiquadFilter();fl.type=fType||'lowpass';fl.frequency.setValueAtTime(f0,t);if(f1)fl.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);if(q)fl.Q.value=q;const g=a.createGain();env(g,t,.005,dur,vol||.3);s.connect(fl);fl.connect(g);g.connect(master);s.start(t,Math.random()*.5);s.stop(t+dur+.08)}
const S={
 step(){noise(.07,'lowpass',900+Math.random()*500,300,.16)},
 stepgrass(){noise(.09,'bandpass',1800,900,.1,0,1)},
 jump(){tone(260,.16,'square',.07,0,620);noise(.08,'highpass',1200,3000,.06)},
 land(){noise(.12,'lowpass',500,120,.3);tone(90,.1,'sine',.2,0,50)},
 coin(){tone(988,.09,'square',.08);tone(1319,.22,'square',.08,.07);tone(1976,.3,'sine',.05,.09)},
 hit(){noise(.14,'lowpass',2200,300,.34);tone(150,.12,'sawtooth',.14,0,60)},
 swing(){noise(.18,'bandpass',500,2600,.18,0,2)},
 hurt(){tone(300,.25,'sawtooth',.14,0,110);noise(.15,'lowpass',1500,200,.2)},
 boom(){noise(.9,'lowpass',900,60,.55);tone(70,.7,'sine',.5,0,28)},
 win(){[523,659,784,1047].forEach((f,i)=>tone(f,.22,'triangle',.14,i*.1))},
 lose(){[392,330,262,196].forEach((f,i)=>tone(f,.28,'sawtooth',.09,i*.14))},
 click(){tone(1100,.04,'square',.04);tone(1500,.03,'sine',.04,.02)},
 pop(){tone(500,.1,'sine',.12,0,900)},
 ding(){tone(1568,.5,'sine',.12);tone(2093,.6,'sine',.06,.04)},
 cash(){tone(1760,.1,'square',.07);tone(2349,.4,'square',.07,.09);noise(.1,'highpass',6000,8000,.06,.02)},
 splash(){noise(.45,'bandpass',900,2500,.32,0,.7);noise(.3,'lowpass',500,150,.2,.05)},
 sizzle(){noise(.6,'highpass',5000,9000,.14)},
 oven(){tone(660,.18,'sine',.12);tone(660,.18,'sine',.12,.22);tone(880,.4,'sine',.12,.44)},
 siren(){for(let i=0;i<4;i++){tone(780,.22,'sawtooth',.06,i*.44);tone(620,.22,'sawtooth',.06,i*.44+.22)}},
 honk(){tone(330,.28,'square',.1);tone(415,.28,'square',.08)},
 knock(){tone(160,.07,'sine',.28,0,90);tone(160,.07,'sine',.28,.14,90)},
 whoosh(){noise(.5,'bandpass',300,2400,.2,0,1.2)},
 meteor(){noise(1.2,'bandpass',2600,300,.25,0,1);tone(900,1.1,'sine',.07,0,120)},
 alarm(){for(let i=0;i<4;i++)tone(880,.12,'square',.07,i*.2)},
 power(){[392,523,659,880].forEach((f,i)=>tone(f,.15,'square',.08,i*.07))},
 zap(){tone(1400,.2,'sawtooth',.08,0,200);noise(.2,'highpass',3000,6000,.1)},
 page(){noise(.12,'highpass',2500,4000,.08)}
};
function play(n){if(!on())return;if(!resume())return;const f=S[n];if(f)try{f()}catch(e){}}
/* ---------- ambience ---------- */
function stopAmb(){if(amb){try{amb.nodes.forEach(n=>{try{n.stop&&n.stop()}catch(e){}try{n.disconnect&&n.disconnect()}catch(e){}})}catch(e){}clearInterval(amb.iv);amb=null}}
function startAmb(kind){stopAmb();if(!kind||!on()||!resume())return;const a=ac,nodes=[],g=a.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(1,a.currentTime+2);g.connect(master);nodes.push(g);
 const loopNoise=(type,f,q,vol)=>{const s=a.createBufferSource();s.buffer=noiseBuf;s.loop=true;const fl=a.createBiquadFilter();fl.type=type;fl.frequency.value=f;if(q)fl.Q.value=q;const v=a.createGain();v.gain.value=vol;s.connect(fl);fl.connect(v);v.connect(g);s.start();nodes.push(s,fl,v);return {v,fl}};
 const o={nodes};let iv=null;
 if(kind==='wind'||kind==='forest'||kind==='island'){const w=loopNoise('bandpass',kind==='island'?500:700,.6,.05);o.lfo=0;iv=setInterval(()=>{if(!ac)return;const t=a.currentTime;w.fl.frequency.linearRampToValueAtTime(400+Math.random()*500,t+2);w.v.gain.linearRampToValueAtTime(.03+Math.random()*.05,t+2)},2000)}
 if(kind==='island'){const sea=loopNoise('lowpass',380,.4,.07);iv=setInterval(()=>{if(!ac)return;const t=a.currentTime;sea.v.gain.linearRampToValueAtTime(.03+Math.random()*.09,t+3);if(Math.random()<.18)S.splash&&noise(.8,'lowpass',500,200,.07)},3000)}
 if(kind==='forest'){iv=setInterval(()=>{if(!ac||!on())return;if(Math.random()<.5){const f=2400+Math.random()*1800,n=2+(Math.random()*3|0);for(let i=0;i<n;i++)tone(f+(i%2?300:0),.07,'sine',.035,i*.11,f*1.2)}},1700)}
 if(kind==='city'||kind==='town'){loopNoise('lowpass',260,.5,.07);iv=setInterval(()=>{if(!ac||!on())return;if(Math.random()<.22)S.honk&&tone(300+Math.random()*80,.22,'square',.025);},3000)}
 if(kind==='cave'){loopNoise('lowpass',160,.7,.06);iv=setInterval(()=>{if(!ac||!on())return;if(Math.random()<.4)tone(900+Math.random()*400,.5,'sine',.02,0,500)},2500)}
 if(kind==='space'){loopNoise('lowpass',120,.7,.05);iv=setInterval(()=>{if(!ac||!on())return;if(Math.random()<.4)tone(200+Math.random()*600,1.2,'sine',.015,0,100+Math.random()*100)},2200)}
 if(kind==='snow'){loopNoise('highpass',1500,.4,.03);loopNoise('bandpass',600,.6,.04)}
 if(kind==='spooky'){loopNoise('lowpass',200,.6,.07);iv=setInterval(()=>{if(!ac||!on())return;if(Math.random()<.35)tone(220,1.4,'sawtooth',.012,0,180)},2600)}
 if(kind==='fun'){iv=setInterval(()=>{},60000)}
 o.iv=iv;amb=o}
/* ---------- footsteps and jump from the sim ---------- */
let lx=null,lz=null,ly=0,lastStep=0,wasAir=false,lastT=0;
function poll(){try{if(typeof window.__st2S!=='function'||!document.querySelector('.st2.playonly')){lx=null;return}const S=window.__st2S();if(!S||!S.hero||S.stopped)return;const h=S.hero,t=performance.now();if(lx!==null){const d=Math.hypot(h.x-lx,h.z-lz),dt=Math.max(.001,(t-lastT)/1000),sp=d/dt;const air=h.y>(ly<=0.05?.06:ly+.08)&&Math.abs(h.y-ly)>.01;if(h.y-ly>.08&&!wasAir&&sp<30){play('jump')}
 if(wasAir&&h.y<=.06&&ly>.2)play('land');wasAir=h.y>.12;
 if(sp>.8&&sp<20&&h.y<.3&&t-lastStep>(sp>4?260:360)){lastStep=t;play(S.floor&&/#(?:4|5|6)[0-9a-f]{5}/i.test(S.floor)?'stepgrass':'step')}}lx=h.x;lz=h.z;ly=h.y;lastT=t}catch(e){}}
setInterval(poll,70);
/* ---------- UI clicks ---------- */
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button,.wtile,.wtab,.world-map .wplay');if(!b||b.disabled)return;if(b.closest('.st2')&&!b.closest('.st2-bar'))return;resume();play('click')},true);
window.Snd={play,startAmb,stopAmb,resume,names:Object.keys(S),tone,noise};
})();
