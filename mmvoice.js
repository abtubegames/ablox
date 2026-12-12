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
 '.abvoice{position:fixed;bottom:132px;left:10px;right:auto;z-index:70;display:flex;flex-direction:column;gap:4px;max-width:42vw;pointer-events:auto}'+
 '.abvoice-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}'+
 '.abvoice button{border:0;border-radius:12px;padding:7px 11px;font:inherit;font-weight:700;background:#20303c;color:#eaf4ff;box-shadow:0 2px 6px rgba(0,0,0,.35)}'+
 '.abvoice .vptt{padding:14px 22px;background:#2a6e3f;font-size:1.05em}'+
 '.abvoice .vleave{padding:6px 10px;font-size:.78em;background:#20303ccc}'+
 '.vmic.talk{background:#c0392b!important;color:#fff!important;border-color:#ff8a7a!important}'+
 '.hx-round.vmic-r.talk{background:#c0392bcc!important;border-color:#ffb0a0aa!important} '+
 '.abvoice .vptt.live{background:#c0392b}'+
 '.abvoice .vchip{display:flex;gap:5px;align-items:center;background:#20303cd9;color:#eaf4ff;border-radius:11px;padding:4px 8px;font-size:.78em}'+
 '.abvoice .vchip button{padding:3px 8px;font-size:.9em;background:#31485a;box-shadow:none}'+
 '.abvoice .vnote{font-size:.75em;color:#cfe0ee;background:rgba(20,32,40,.85);border-radius:8px;padding:4px 8px}'+
 '.mmvx{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:90;display:flex;align-items:center;justify-content:center}'+
 '.mmvx .vxin{background:#16242e;color:#eaf4ff;border-radius:16px;padding:18px;max-width:86vw;max-height:80vh;overflow:auto;text-align:center}'+
 '.mmvx h3{margin:0 0 8px}.mmvx p{margin:0 0 14px;line-height:1.7;font-size:.95em}'+
 '.mmvx button{border:0;border-radius:12px;padding:10px 16px;font:inherit;font-weight:700;margin:0 4px}'+
 '.mmvx .vxok{background:#2a6e3f;color:#fff}.mmvx .vxno{background:#31485a;color:#eaf4ff}';
 document.head.appendChild(s)}
function mount(){try{
 style();
 const sc=cur&&cur.screen?cur.screen():null;
 if(!sc)return;
 let host=null,round=false;
 const hx=sc.querySelector('#hxM .hx-row');
 if(hx){host=hx;round=true}
 else{const gc=sc.querySelector('.gchat');if(gc)host=gc}
 /* candidates in order, first visible wins: the mystery/mini round row, the chat bar,
    the studio play HUD that hud28 puts on the body, then the studio view's own HUD */
 const cand=[];if(host)cand.push(host);
 const gc=sc.querySelector('.gchat');if(gc)cand.push(gc);
 const hs=document.querySelector('#hxS .hx-row');if(hs)cand.push(hs);
 const hd=(sc.id==='st2Hud')?sc:sc.querySelector('#st2Hud');if(hd)cand.push(hd);
 host=cand.find(vis)||cand[0]||null;
 if(!host){if(micBtn){micBtn.remove();micBtn=null}return}
 if(!micBtn){micBtn=document.createElement('button');micBtn.type='button';micBtn.id='ablVoiceMic';
  micBtn.onclick=micTap}
 micBtn.className=(round?'hx-round vmic-r':'vmic')+(joined?' vjoin':'')+(joined&&held?' talk':'');
 micBtn.textContent=!joined?'🎙️':(held?'🔴':'🎤');
 micBtn.title=!joined?'دردشة صوتية':(held?'دوس تسكت':'دوس تتكلم');
 if(micBtn.parentNode!==host){
  if(host.id==='st2Hud'){host.append(micBtn)}
  else{const anchor=host.classList.contains('gchat')?host.querySelector('.gchat-btn'):host.children[1];
   if(anchor&&anchor.nextSibling)host.insertBefore(micBtn,anchor.nextSibling);else host.append(micBtn)}}}
catch(e){try{window.__ablVoiceErr='mount:'+String(e&&e.message||e)}catch(_){}}}
function unmount(){if(micBtn){micBtn.remove();micBtn=null}if(bar){bar.remove();bar=null;pttBtn=null}}
function explainer(){return new Promise(res=>{
 const ov=document.createElement('div');ov.className='mmvx';
 const d=document.createElement('div');d.className='vxin';
 const h=document.createElement('h3');h.textContent='دردشة صوتية';
 const p=document.createElement('p');p.textContent='صوتك بيوصل للاعبين اللي في نفس الغرفة بس، ومفيش تسجيل ولا حفظ لأي صوت. زرار المايك هو زرار الكلام: دوس عليه مرة تتكلم، ودوس تاني تسكت. وتقدر تكتم أي لاعب أو تقفل الصوت كله في أي وقت.';
 const ok=document.createElement('button');ok.className='vxok';ok.textContent='تشغيل الميكروفون';
 const no=document.createElement('button');no.className='vxno';no.textContent='إلغاء';
 ok.onclick=()=>{ov.remove();res(true)};no.onclick=()=>{ov.remove();res(false)};
 d.append(h,p,ok,no);ov.append(d);document.body.append(ov)})}
function mbox(){let m=$('ablVoiceAudio');if(!m){m=document.createElement('div');m.id='ablVoiceAudio';m.hidden=true;document.body.append(m)}return m}
function addAudio(id,rs){let a=audios.get(id);if(!a){a=document.createElement('audio');a.autoplay=true;a.playsInline=true;audios.set(id,a);mbox().append(a)}a.srcObject=rs;a.muted=muted.has(id);const pr=a.play();if(pr&&pr.catch)pr.catch(()=>{});uiSync()}
function drop(id){const c=calls.get(id);if(c){calls.delete(id);try{c.call&&c.call.close()}catch(e){}}const a=audios.get(id);if(a){try{a.srcObject=null;a.remove()}catch(e){}audios.delete(id)}uiSync()}
function register(call){const id=call.peer;calls.set(id,{call,got:false});setTimeout(syncSenders,400);
 call.on('stream',rs=>{const c=calls.get(id);if(c)c.got=true;addAudio(id,rs)});
 call.on('close',()=>drop(id));call.on('error',()=>drop(id));
 setTimeout(()=>{const c=calls.get(id);if(c&&!c.got)drop(id)},12000)}
function attachPeer(p){if(!p||p.__ablV)return;p.__ablV=1;p.on('call',call=>{if(!joined){try{call.close()}catch(e){}return}try{call.answer(stream)}catch(e){try{call.close()}catch(_){}return}register(call)})}
function callAll(){if(!curPeer||!stream)return;for(const o of others()){if(calls.has(o.id))continue;let call;try{call=curPeer.call(o.id,stream)}catch(e){continue}if(call)register(call)}}
function leave(){joined=false;held=false;latch=false;for(const id of[...calls.keys()])drop(id);if(stream){try{stream.getTracks().forEach(t=>t.stop())}catch(e){}stream=null}if(bar){bar.remove();bar=null;pttBtn=null}uiSync()}
function micError(e){const n=(e&&e.name)||'Error';const map={NotAllowedError:'الميكروفون مقفول للتطبيق. افتح إعدادات الجهاز، بعدين التطبيقات، بعدين Ablox، بعدين الأذونات، واسمح بالميكروفون.',NotReadableError:'الجهاز مش قادر يفتح الميكروفون دلوقتي. يا إما تطبيق تاني شغال عليه (مكالمة أو تسجيل)، يا إما مفتاح الميكروفون مقفول من إعدادات الأندرويد. اقفله وجرب تاني.',NotFoundError:'مفيش ميكروفون في الجهاز ده.',OverconstrainedError:'الميكروفون مش بيدعم الإعدادات المطلوبة.'};const txt=map[n]||'الميكروفون مش متاح دلوقتي. جرب تاني.';const ov=document.createElement('div');ov.className='mmvx';const d=document.createElement('div');d.className='vxin';const h=document.createElement('h3');h.textContent='دردشة صوتية';const p=document.createElement('p');p.textContent=txt;const b=document.createElement('button');b.className='vxok';b.textContent='جرب تاني';b.onclick=()=>{ov.remove();join()};const c=document.createElement('button');c.className='vxno';c.textContent='قفل';c.onclick=()=>ov.remove();const sm=document.createElement('div');sm.style.cssText='margin-top:10px;font-size:11px;opacity:.65;direction:ltr';sm.textContent=n+((e&&e.message)?': '+e.message:'');d.append(h,p,b,c,sm);ov.append(d);document.body.append(ov)}
function join(){if(!cur)return;   /* the room is on screen; the peer may still be opening */
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){if(window.toast)toast('الميكروفون مش مدعوم في المتصفح ده.');return}
 const go=async()=>{uiSync(true);
  const tryMic=async c=>{try{return await navigator.mediaDevices.getUserMedia(c)}catch(e){return e}};
  let got=await tryMic({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});
  if(got&&got.name)got=await tryMic({audio:true});
  if(!got||got.name){joined=false;stream=null;micError(got);uiSync();return}
  stream=got;
  joined=true;const t=track();if(t)t.enabled=false;if(curPeer)attachPeer(curPeer);callAll();uiSync()};
 if(explainerSeen){go();return}
 explainer().then(ok=>{explainerSeen=explainerSeen||ok;if(ok)go();else uiSync()})}
/* while muted, stop sending at the sender as well: a disabled track still ships silence
   frames, and that encoder keeps running next to the game on a low-end phone */
function syncSenders(){
 const t=track();
 for(const c of calls.values()){try{const pc=c.call&&c.call.peerConnection;if(!pc)continue;
  /* walk the transceivers, not the senders: after replaceTrack(null) the sender no longer has a track */
  for(const tr of pc.getTransceivers()){try{const sd=tr.sender;if(!sd)continue;
   const kind=(sd.track&&sd.track.kind)||(tr.receiver&&tr.receiver.track&&tr.receiver.track.kind)||'';
   if(kind!=='audio')continue;
   const r=sd.replaceTrack(held?t:null);if(r&&r.catch)r.catch(()=>{})}catch(e){}}}catch(e){}}
}
function talk(on){held=!!on;const t=track();if(t)t.enabled=held;syncSenders();if(micBtn){micBtn.classList.toggle('talk',joined&&held);micBtn.textContent=!joined?'🎙️':(held?'🔴':'🎤');micBtn.title=!joined?'دردشة صوتية':(held?'دوس تسكت':'دوس تتكلم')}uiSync()}
function micTap(){if(!joined)return join();talk(!held)}
function toggleLatch(){latch=!latch;talk(held)}
function toggleMute(id){if(muted.has(id))muted.delete(id);else muted.add(id);const a=audios.get(id);if(a)a.muted=muted.has(id);uiSync()}
function uiSync(waiting){try{
 if(!cur){if(micBtn)micBtn.remove(),micBtn=null;if(bar)bar.remove(),bar=null;uiSig='';return}
 mount();
 if(micBtn){micBtn.classList.toggle('vjoin',joined);micBtn.classList.toggle('talk',joined&&held);micBtn.textContent=!joined?'🎙️':(held?'🔴':'🎤');micBtn.title=!joined?'دردشة صوتية':(held?'دوس تسكت':'دوس تتكلم')}
 if(!joined&&!waiting){if(bar){bar.remove();bar=null;pttBtn=null}return}
 if(!bar){bar=document.createElement('div');bar.className='abvoice';bar.id='ablVoice';document.body.append(bar)}
 const parts=others().filter(o=>{const c=calls.get(o.id);return c&&c.got});
 const sig=[joined,waiting,held,parts.map(o=>o.id).join(','),[...muted].join(',')].join('|');
 if(sig===uiSig)return;uiSig=sig;
 bar.replaceChildren();
 const row=document.createElement('div');row.className='abvoice-row';
 if(waiting&&!joined){const w=document.createElement('span');w.className='vnote';w.textContent='جاري تشغيل الميكروفون...';row.append(w)}
 const x=document.createElement('button');x.type='button';x.className='vleave';x.textContent='✖ قفل الصوت';x.onclick=leave;row.append(x);
 bar.append(row);
 if(joined){
  const r3=document.createElement('div');r3.className='abvoice-row';
  const me=document.createElement('span');me.className='vchip'+(held?' von':'');me.textContent=held?'إنت بتتكلم 🔴':'إنت ساكت · دوس المايك';r3.append(me);
  for(const o of parts){const ch=document.createElement('span');ch.className='vchip';
   const nm=document.createElement('span');nm.textContent=o.name||'لاعب';
   const mb=document.createElement('button');mb.type='button';mb.textContent=muted.has(o.id)?'شغّل صوته':'كتم';mb.onclick=()=>toggleMute(o.id);
   ch.append(nm,mb);r3.append(ch)}
  bar.append(r3)}}catch(e){}}
function vis(el){try{return !!(el&&!el.hidden&&(el.offsetParent||el.getClientRects().length))}catch(e){return false}}
const visAt=new Map();
function poll(){try{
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
}catch(e){}}
setInterval(poll,1000);
/* Murder Mystery's own adapter lives here; the other games register from their UI files */
window.AblVoiceRegs.push({
 active:function(){try{return !!(mmPeer&&mmPeer.open&&mmState&&!mmOffline&&mmId&&mmId!=='explorer')}catch(e){return false}},
 peer:function(){try{return mmPeer}catch(e){return null}},
 me:function(){try{return mmId}catch(e){return''}},
 others:function(){try{return mmState.players.filter(p=>p.id!==mmId).map(p=>({id:p.id,name:(p.info&&p.info.name)||'لاعب'}))}catch(e){return[]}},
 screen:function(){return $('mystery')}});
window.AblVoice={_state:()=>({joined,held,latch,room:inRoom(),calls:[...calls.keys()],parts:others().filter(o=>{const c=calls.get(o.id);return c&&c.got}).map(o=>o.id)}),join,leave,talk};
function stInfo(){try{return window.st2CoopInfo?window.st2CoopInfo():null}catch(e){return null}}
function stClean(v){return String(v||'').replace(/[^A-Za-z0-9]/g,'')}
let stPeer=null,stKey='';
function stPeerGet(){try{
 if(!joined)return null;                 /* no connection just for standing in a player map */
 const i=stInfo();if(!i||!i.on||!i.gid||!window.Peer)return null;
 const key=stClean(i.gid)+'-'+stClean(i.id);
 if(stPeer&&stKey===key)return stPeer;
 try{if(stPeer)stPeer.destroy()}catch(e){}
 stKey=key;
 if(!key||key==='-')return null;
 try{stPeer=new Peer('ABLVST'+key,{debug:0})}catch(e){stPeer=null}
 return stPeer}catch(e){return null}}
window.AblVoiceRegs.push({
 active:function(){const i=stInfo();return !!(i&&i.on&&i.gid&&window.Peer)},
 peer:stPeerGet,
 me:function(){const i=stInfo();return i?String(i.id||''):''},
 others:function(){try{const i=stInfo();if(!i||!i.ghosts||!i.ghosts.length)return[];const g=stClean(i.gid);
   if(!g)return[];return i.ghosts.map(x=>({id:'ABLVST'+g+'-'+stClean(x.i),name:x.n||'لاعب'}))}catch(e){return[]}},
 screen:function(){try{const ok=el=>!!(el&&!el.hidden&&(el.offsetParent||el.getClientRects().length));const a=$('st2View'),b=$('st2Hud');if(ok(a))return a;if(ok(b))return b;return a||b}catch(e){return null}}});
window.AblVoice._dbg=()=>({cur:adapters.indexOf(cur),n:adapters.length,act:adapters.map(a=>{try{return !!a.active()}catch(e){return 'err'}}),vis:adapters.map(a=>{try{return vis(a.screen&&a.screen())}catch(e){return 'err'}}),screen:adapters.map(a=>{try{const s=a.screen&&a.screen();return s?(s.id||s.className||'el'):'null'}catch(e){return 'err'}})});
window.MMVoice=window.AblVoice;
})();
