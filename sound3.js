'use strict';
/* Ablox v38 extra sounds and menu music. Free: all synthesized with WebAudio, no files, no services. */
(function(){
const Snd=window.Snd;if(!Snd||!Snd.tone)return;
const tone=Snd.tone,noise=Snd.noise,orig=Snd.play;
const on=()=>{try{return typeof soundOn==='undefined'||!!soundOn}catch(e){return true}};
const S3={
 buy(){tone(784,.1,'square',.07);tone(1047,.1,'square',.07,.08);tone(1568,.35,'triangle',.1,.16);noise(.08,'highpass',6000,8000,.05,.02)},
 equip(){tone(440,.08,'triangle',.1);tone(660,.14,'triangle',.1,.07)},
 levelup(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.16,'triangle',.11,i*.08));tone(1568,.5,'sine',.08,.45)},
 error(){tone(220,.14,'square',.08);tone(165,.22,'square',.08,.12)},
 swoosh(){noise(.28,'bandpass',400,3000,.14,0,1)},
 bell(){tone(1319,.9,'sine',.1);tone(1976,.7,'sine',.05,.01);tone(2637,.5,'sine',.03,.01)},
 drum(){tone(140,.18,'sine',.3,0,50);noise(.06,'lowpass',900,300,.12)},
 clap(){for(let i=0;i<9;i++)noise(.05,'bandpass',1800+Math.random()*1200,1500,.12,i*.045,1)},
 bubble(){tone(300,.12,'sine',.1,0,900);tone(420,.1,'sine',.07,.09,1200)},
 door(){tone(120,.1,'sine',.25,0,70);noise(.12,'lowpass',700,200,.15)},
 engine(){tone(70,.7,'sawtooth',.07,0,110);noise(.7,'lowpass',250,500,.06)},
 chime(){[1047,1319,1568].forEach((f,i)=>tone(f,.4,'sine',.07,i*.1))},
 welcome(){[392,523,659,784,1047].forEach((f,i)=>tone(f,.28,'triangle',.1,i*.11));tone(1319,.8,'sine',.06,.6)}
};
Snd.play=function(n){if(S3[n]){if(!on())return;if(!Snd.resume())return;try{S3[n]()}catch(e){}}else orig(n)};
Snd.names=Snd.names.concat(Object.keys(S3));
/* menu music: soft looping pentatonic loop, 3 tunes */
const TUNES={
 menu:{bpm:92,bass:[0,0,-5,-5,-7,-7,-5,-5],lead:[0,2,4,7,4,2,4,-1, 0,4,7,9,7,4,2,4],root:261.63,wave:'triangle'},
 fun:{bpm:118,bass:[0,0,5,5,7,7,5,5],lead:[0,4,7,4,9,7,4,2, 0,4,7,12,9,7,4,7],root:293.66,wave:'square'},
 night:{bpm:76,bass:[0,0,-4,-4,-2,-2,-4,-4],lead:[0,3,7,3,5,3,0,-2, 0,3,7,10,7,3,5,3],root:220,wave:'sine'}
};
const MAJ=[0,2,4,7,9,12];
let mus=null;
function hz(root,semi){return root*Math.pow(2,semi/12)}
function stopMusic(){if(mus){clearInterval(mus.iv);mus=null}}
function startMusic(name){stopMusic();const T=TUNES[name||'menu'];if(!T)return;let i=0;const step=60/T.bpm/2*1000;
 const tick=()=>{if(!on()||!Snd.resume())return;const L=T.lead[i%T.lead.length],B=T.bass[(i>>1)%T.bass.length];
  if(i%2===0)tone(hz(T.root/2,B),.5,'sine',.07);
  if(L>-1)tone(hz(T.root,L),.28,T.wave,T.wave==='square'?.025:.045);
  if(i%8===4)tone(hz(T.root*2,L),.5,'sine',.02);
  i++};
 mus={iv:setInterval(tick,step)};tick()}
Snd.startMusic=startMusic;Snd.stopMusic=stopMusic;
})();
