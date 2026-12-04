/* Ablox v43: opt-in voice chat for every PeerJS room (Murder Mystery, البلوكات, البيض, الجنينة, الأزياء, الكتعة).
   Off by default in every room. Push-to-talk (mic stays closed until the talk button is held),
   optional mic latch, per-player mute, nothing recorded or relayed: audio goes peer to peer only. */
(function(){
'use strict';
if(!window.Peer)return;
let joined=false,stream=null,held=false,latch=false,explainerSeen=false,uiSig='';
let cur=null,curPeer=null,micBtn=null,bar=null,pttBtn=null;
const adapters=[],calls=new Map(),audios=new Map(),muted=new Set();
const $=id=>document.getElementById(id);
/* game scripts push their room adapter here; load order does not matter */
window.AblVoiceRegs=window.AblVoiceRegs||[];
for(const a of window.AblVoiceRegs)adapters.push(a);
window.AblVoiceRegs={push:function(a){adapters.push(a)}};
window.AblVoiceRegister=function(a){adapters.push(a)};
function inRoom(){try{return !!(cur&&curPeer&&curPeer.open&&cur.active())}catch(e){return false}}
function others(){if(!inRoom())return[];try{return (cur.others()||[]).filter(o=>o&&o.id)}catch(e){return[]}}
function track(){return stream&&stream.getAudioTracks()[0]}
function style(){if($('ablVoiceCss'))return;const s=document.createElement('style');s.id='ablVoiceCss';s.textContent=
 '.vmic{background:#1f3a2c;color:#ffe08a;border:1px solid #5d8a6e;border-radius:18px;padding:6px 14px;font-size:14px;font-weight:bold;min-height:34px;pointer-events:auto}'+
 '.vmic.vjoin{background:#2a6e3f;color:#fff}'+
 '.hx-round.vmic-r.vjoin{background:#2a6e3fd9!important;border-color:#7dffa5aa!important}'+
 '.abvoice{position:fixed;bottom:8px;inset-inline-start:10px;z-index:70;display:flex;flex-direction:column;gap:6px;max-width:60vw;pointer-events:auto}'+
 '.abvoice-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}'+
 '.abvoice button{border:0;border-radius:14px;padding:10px 14px;font:inherit;font-weight:700;background:#20303c;color:#eaf4ff;box-shadow:0 2px 6px rgba(0,0,0,.35)}'+
 '.abvoice .vptt{padding:14px 22px;background:#2a6e3f;font-size:1.05em}'+
 '.abvoice .vptt.live{background:#c0392b}'+
 '.abvoice .vchip{display:flex;gap:6px;align-items:center;background:#20303c;color:#eaf4ff;border-radius:12px;padding:6px 10px;font-size:.85em}'+
 '.abvoice .vchip button{padding:3px 8px;font-size:.9em;background:#31485a;box-shadow:none}'+
 '.abvoice .vnote{font-size:.75em;color:#cfe0ee;background:rgba(20,32,40,.85);border-radius:8px;padding:4px 8px}'+
 '.mmvx{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:90;display:flex;align-items:center;justify-content:center}'+
 '.mmvx .vxin{background:#16242e;color:#eaf4ff;border-radius:16px;padding:18px;max-width:86vw;max-height:80vh;overflow:auto;text-align:center}'+
 '.mmvx h3{margin:0 0 8px}.mmvx p{margin:0 0 14px;line-height:1.7;font-size:.95em}'+
 '.mmvx button{border:0;border-radius:12px;padding:10px 16px;font:inherit;font-weight:700;margin:0 4px}'+
 '.mmvx .vxok{background:#2a6e3f;color:#fff}.mmvx .vxno{background:#31485a;color:#eaf4ff}';
 document.head.appendChild(s)}
function mount(){
 style();
 const sc=cur&&cur.screen?cur.screen():null;
 if(!sc)return;
 let host=null,round=false;
 const hx=sc.querySelector('#hxM .hx-row');
 if(hx){host=hx;round=true}
 else{const gc=sc.querySelector('.gchat');if(gc)host=gc}
 if(!host){if(micBtn){micBtn.remove();micBtn=null}return}
 if(!micBtn){micBtn=document.createElement('button');micBtn.type='button';micBtn.id='ablVoiceMic';
  micBtn.onclick=()=>{if(joined)leave();else join()}}
 micBtn.className=(round?'hx-round vmic-r':'vmic')+(joined?' vjoin':'');
 micBtn.textContent=joined?'🔇':'🎙️';
 micBtn.title=joined?'قفل الصوت':'دردشة صوتية';
 if(micBtn.parentNode!==host){
  const anchor=host.classList.contains('gchat')?host.querySelector('.gchat-btn'):host.children[1];
  if(anchor&&anchor.nextSibling)host.insertBefore(micBtn,anchor.nextSibling);else host.append(micBtn)}
}
function unmount(){if(micBtn){micBtn.remove();micBtn=null}if(bar){bar.remove();bar=null;pttBtn=null}}
function explainer(){return new Promise(res=>{
 const ov=document.createElement('div');ov.className='mmvx';
 const d=document.createElement('div');d.className='vxin';
 const h=document.createElement('h3');h.textContent='دردشة صوتية';
 const p=document.createElement('p');p.textContent='صوتك بيوصل للاعبين اللي في نفس الغرفة بس، ومفيش تسجيل ولا حفظ لأي صوت. الميكروفون مقفول غير لما تدوس زرار الكلام، وتقدر تكتم أي لاعب أو تقفل الصوت كله في أي وقت.';
 const ok=document.createElement('button');ok.className='vxok';ok.textContent='تشغيل الميكروفون';
 const no=document.createElement('button');no.className='vxno';no.textContent='إلغاء';
 ok.onclick=()=>{ov.remove();res(true)};no.onclick=()=>{ov.remove();res(false)};
 d.append(h,p,ok,no);ov.append(d);document.body.append(ov)})}
function mbox(){let m=$('ablVoiceAudio');if(!m){m=document.createElement('div');m.id='ablVoiceAudio';m.hidden=true;document.body.append(m)}return m}
function addAudio(id,rs){let a=audios.get(id);if(!a){a=document.createElement('audio');a.autoplay=true;a.playsInline=true;audios.set(id,a);mbox().append(a)}a.srcObject=rs;a.muted=muted.has(id);const pr=a.play();if(pr&&pr.catch)pr.catch(()=>{});uiSync()}
function drop(id){const c=calls.get(id);if(c){calls.delete(id);try{c.call&&c.call.close()}catch(e){}}const a=audios.get(id);if(a){try{a.srcObject=null;a.remove()}catch(e){}audios.delete(id)}uiSync()}
function register(call){const id=call.peer;calls.set(id,{call,got:false});
 call.on('stream',rs=>{const c=calls.get(id);if(c)c.got=true;addAudio(id,rs)});
 call.on('close',()=>drop(id));call.on('error',()=>drop(id));
 setTimeout(()=>{const c=calls.get(id);if(c&&!c.got)drop(id)},12000)}
function attachPeer(p){if(!p||p.__ablV)return;p.__ablV=1;p.on('call',call=>{if(!joined){try{call.close()}catch(e){}return}try{call.answer(stream)}catch(e){try{call.close()}catch(_){}return}register(call)})}
function callAll(){if(!curPeer||!stream)return;for(const o of others()){if(calls.has(o.id))continue;let call;try{call=curPeer.call(o.id,stream)}catch(e){continue}if(call)register(call)}}
function leave(){joined=false;held=false;latch=false;for(const id of[...calls.keys()])drop(id);if(stream){try{stream.getTracks().forEach(t=>t.stop())}catch(e){}stream=null}if(bar){bar.remove();bar=null;pttBtn=null}uiSync()}
function join(){if(!inRoom())return;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){if(window.toast)toast('الميكروفون مش مدعوم في المتصفح ده.');return}
 const go=async()=>{uiSync(true);
  try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){joined=false;stream=null;if(window.toast)toast('الميكروفون مش متاح ('+((e&&e.name)||'error')+'). اسمح بالمايكروفون من إعدادات الجهاز وجرب تاني.');uiSync();return}
  joined=true;const t=track();if(t)t.enabled=false;if(curPeer)attachPeer(curPeer);callAll();uiSync()};
 if(explainerSeen){go();return}
 explainer().then(ok=>{explainerSeen=explainerSeen||ok;if(ok)go();else uiSync()})}
function talk(on){held=!!on;const t=track();if(t)t.enabled=held||latch;if(pttBtn){pttBtn.classList.toggle('live',held||latch);pttBtn.textContent=(held||latch)?'🔴 بتتسمع… شيل إيدك تسكت':'🎤 دوس وكلم'}}
function toggleLatch(){latch=!latch;talk(held)}
function toggleMute(id){if(muted.has(id))muted.delete(id);else muted.add(id);const a=audios.get(id);if(a)a.muted=muted.has(id);uiSync()}
function uiSync(waiting){
 if(!inRoom()){if(micBtn)micBtn.remove(),micBtn=null;if(bar)bar.remove(),bar=null;uiSig='';return}
 mount();
 if(micBtn){micBtn.classList.toggle('vjoin',joined);micBtn.textContent=joined?'🔇':'🎙️';micBtn.title=joined?'قفل الصوت':'دردشة صوتية'}
 if(!joined&&!waiting){if(bar){bar.remove();bar=null;pttBtn=null}return}
 if(!bar){bar=document.createElement('div');bar.className='abvoice';bar.id='ablVoice';document.body.append(bar)}
 const parts=others().filter(o=>{const c=calls.get(o.id);return c&&c.got});
 const sig=[joined,waiting,latch,parts.map(o=>o.id).join(','),[...muted].join(',')].join('|');
 if(sig===uiSig)return;uiSig=sig;
 bar.replaceChildren();
 const row=document.createElement('div');row.className='abvoice-row';
 if(waiting&&!joined){const w=document.createElement('span');w.className='vnote';w.textContent='جاري تشغيل الميكروفون...';row.append(w)}
 const x=document.createElement('button');x.type='button';x.textContent='🔇 قفل الصوت';x.onclick=leave;row.append(x);
 bar.append(row);
 if(joined){
  const r2=document.createElement('div');r2.className='abvoice-row';
  pttBtn=document.createElement('button');pttBtn.type='button';pttBtn.className='vptt'+(held||latch?' live':'');
  pttBtn.textContent=(held||latch)?'🔴 بتتسمع… شيل إيدك تسكت':'🎤 دوس وكلم';
  pttBtn.onpointerdown=e=>{e.preventDefault();try{pttBtn.setPointerCapture(e.pointerId)}catch(_){}talk(true)};
  pttBtn.onpointerup=pttBtn.onpointercancel=()=>talk(false);
  const lb=document.createElement('button');lb.type='button';lb.textContent=latch?'📌 شيل التثبيت':'📌 ثبّت الميك';lb.onclick=toggleLatch;
  r2.append(pttBtn,lb);bar.append(r2);
  const r3=document.createElement('div');r3.className='abvoice-row';
  const me=document.createElement('span');me.className='vchip';me.textContent='إنت 🎙️';r3.append(me);
  for(const o of parts){const ch=document.createElement('span');ch.className='vchip';
   const nm=document.createElement('span');nm.textContent=o.name||'لاعب';
   const mb=document.createElement('button');mb.type='button';mb.textContent=muted.has(o.id)?'شغّل صوته':'كتم';mb.onclick=()=>toggleMute(o.id);
   ch.append(nm,mb);r3.append(ch)}
  bar.append(r3)}
}
function vis(el){try{return !!(el&&!el.hidden&&(el.offsetParent||el.getClientRects().length))}catch(e){return false}}
const visAt=new Map();
function poll(){
 /* prefer the room whose screen is showing; when several rooms are connected at once
    (one left in the background), the most recently opened screen wins */
 let a=null,at=-1;
 for(const x of adapters){
  let v=false;try{v=x.active()&&vis(x.screen&&x.screen())}catch(e){}
  if(v){if(!visAt.has(x))visAt.set(x,Date.now());const t=visAt.get(x);if(t>=at){at=t;a=x}}
  else visAt.delete(x)}
 const p=a&&a.peer?a.peer():null;
 if(a!==cur){leave();cur=a;curPeer=p;if(p)attachPeer(p);if(!a){unmount()}return}
 if(p!==curPeer){curPeer=p;if(p)attachPeer(p);if(joined&&p)callAll()}
 if(cur){mount();uiSync()}
}
setInterval(poll,1000);
/* Murder Mystery's own adapter lives here; the other games register from their UI files */
window.AblVoiceRegs.push({
 active:function(){try{return !!(mmPeer&&mmPeer.open&&mmState&&!mmOffline&&mmId&&mmId!=='explorer')}catch(e){return false}},
 peer:function(){try{return mmPeer}catch(e){return null}},
 me:function(){try{return mmId}catch(e){return''}},
 others:function(){try{return mmState.players.filter(p=>p.id!==mmId).map(p=>({id:p.id,name:(p.info&&p.info.name)||'لاعب'}))}catch(e){return[]}},
 screen:function(){return $('mystery')}});
window.AblVoice={_state:()=>({joined,held,latch,room:inRoom(),calls:[...calls.keys()],parts:others().filter(o=>{const c=calls.get(o.id);return c&&c.got}).map(o=>o.id)}),join,leave,talk};
window.MMVoice=window.AblVoice;
})();
