'use strict';
/* Keyboard parkour UI + online rooms. Host is a lightweight relay: every player's
   physics, level and checkpoint stay on their own device; positions/avatars are shared.
   No room owner: if the host leaves, the room migrates to a remaining player. */
(function(){
const KB=window.KB,$=id=>document.getElementById(id),CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',NS='abtkb7-',KEY='abtkb1-save',MAXP=8,PUB=['PUBKB7A','PUBKB7B','PUBKB7C','PUBKB7D','PUBKB7E','PUBKB7F'];
function rand(n){const a=new Uint8Array(n);crypto.getRandomValues(a);return Array.from(a,x=>CH[x%CH.length]).join('')}
function loadSaved(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}}
const app=document.createElement('div');app.id='kbApp';app.hidden=true;app.className='ceapp';document.body.append(app);
let G=null,toastT=null,lastSave=0,lastSig='';
let peer=null,conns={},role='',code='',me='',players={},lastPl=null,broadT=null,posT=null,timeoutT=null,migrating=false,lastStAt=0,watchT=null,lastMsg={};
function save(force){const now=Date.now();if(!G||(!force&&now-lastSave<1500))return;lastSave=now;try{localStorage.setItem(KEY,JSON.stringify(KB.saveOf(G.st)))}catch(e){}}
function myInfo(){return window.infoSafe?infoSafe(profileData):null}
function menu(msg){const s=loadSaved()||{};app.innerHTML='<div class="cmenu"><button class="clink" data-a="close">‹ رجوع</button><h2>باركور الكيبورد 3D</h2><p>اجري وانط على أزرار كيبورد ضخمة. كل مرحلة فيها فجوات أوسع. اتمرن على سير التمرين عشان سرعتك تزيد وتعدّي الفجوات الكبيرة. لو وقعت بترجع للمرحلة الأولى وبتضيع الفلوس اللي معاكش استلمتها؛ بعد كل مرحلة تقدر تستلم فلوسك (وترجع للأولى) وتشتري بيها ترقية للسير. العب لوحدك أو مع صحابك في نفس الماب.</p><div class="cstatus">'+(msg||'')+'</div><div class="crow"><button data-a="public">▶ العب · سيرفر عام</button></div><div class="crow"><button data-a="create">إنشاء سيرفر خاص</button></div><div class="crow"><input id="kbCode" placeholder="كود الغرفة" maxlength="8" style="text-transform:uppercase"><button data-a="join">دخول</button></div><div class="crow"><button class="sec" data-a="servers">قائمة السيرفرات العامة</button></div><div class="crow"><button class="sec" data-a="start">'+(s.lvl||s.ck?'كمّل فردي':'ابدأ فردي')+'</button></div><small>سرعتك الحالية: '+KB.speedAt(s.lvl|0).toFixed(1)+' · مستواك ونقطة حفظك على الموبايل ده بس، وبيظهروا معاك في الغرف الأونلاين. لو اللي فتح الغرفة خرج، السيرفر بينقل للاعب موجود.</small></div>'}
function open(){if(window.abtOrientation)abtOrientation('landscape');app.hidden=false;document.body.classList.add('collect-open');menu()}
function stop(){save(true);if(G){G.destroy();G=null}}
function netReset(){clearInterval(broadT);clearInterval(posT);clearInterval(watchT);clearTimeout(timeoutT);broadT=posT=watchT=null;lastStAt=0;lastMsg={};try{for(const k in conns)conns[k].close()}catch(e){}conns={};if(peer){try{peer.destroy()}catch(e){}peer=null}role='';me='';players={};lastPl=null;migrating=false}
function close(){stop();netReset();app.hidden=true;document.body.classList.remove('collect-open');if(window.abtOrientation)abtOrientation('landscape')}
function toast(t){const el=$('cToast');if(!el)return;el.textContent=t;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),2600)}
function netHud(){const el=$('kNet');if(!el)return;el.textContent=role?(code+' · '+Object.keys(role==='host'?players:(lastPl||{})).length+' لاعبين'):''}
function broadcast(d){for(const k in conns){try{conns[k].send(d)}catch(e){}}}
function hostBroad(){const nw=Date.now();for(const id in conns)if(lastMsg[id]&&nw-lastMsg[id]>20000){try{conns[id].close()}catch(e){}delete conns[id];delete players[id];netHud()}if(G&&players.host){players.host.x=+G.st.x.toFixed(2);players.host.y=+G.st.y.toFixed(2);players.host.z=+G.st.z.toFixed(2);players.host.w=+G.av.rotation.y.toFixed(2);players.host.l=G.st.lvl|0;players.host.k=G.st.ck|0;G.setRemote(players,me)}broadcast({t:'st',pl:players})}
function sendPos(){if(conns.host&&G)try{conns.host.send({t:'pos',x:+G.st.x.toFixed(2),y:+G.st.y.toFixed(2),z:+G.st.z.toFixed(2),w:+G.av.rotation.y.toFixed(2),l:G.st.lvl|0,k:G.st.ck|0})}catch(e){}}
function validInfo(i){return window.infoSafe?infoSafe(i):null}
function hostData(c,d){if(!d||typeof d!=='object'||JSON.stringify(d).length>900)return;
 if(d.t==='probe'){try{c.send({t:'info',open:Object.keys(players).length<MAXP,count:Object.keys(players).length})}catch(e){}return}
 if(d.t==='hello'){if(players[c.peer]){conns[c.peer]=c;return}if(Object.keys(players).length>=MAXP){try{c.send({t:'full'})}catch(e){}setTimeout(()=>c.close(),200);return}players[c.peer]={i:validInfo(d.info),x:0,y:0,z:0,w:0,l:0,k:0};conns[c.peer]=c;lastMsg[c.peer]=Date.now();netHud();return}
 if(!conns[c.peer])return;lastMsg[c.peer]=Date.now();
 if(d.t==='chat'){if(typeof d.x==='string')chatRelay(c.peer,d.x);return}
 if(d.t==='pos'){const p=players[c.peer];if(p&&[d.x,d.y,d.z,d.w].every(Number.isFinite)&&Math.abs(d.x)<40&&Math.abs(d.y)<80&&Math.abs(d.z)<400){p.x=d.x;p.y=d.y;p.z=d.z;p.w=d.w;p.l=d.l|0;p.k=d.k|0}return}
 if(d.t==='av'){const p=players[c.peer];const v=validInfo(d.info);if(p&&v)p.i=v}}
function guestData(d){if(!d||typeof d!=='object')return;if(d.t==='chat'){if(gchat&&typeof d.x==='string')gchat.add(d.n,d.x,false);return}
 if(d.t==='st'&&d.pl&&typeof d.pl==='object'&&Object.keys(d.pl).length<=MAXP){lastPl=d.pl;lastStAt=Date.now();if(G)G.setRemote(d.pl,me);netHud();return}
 if(d.t==='full'){netReset();menu('الغرفة كاملة · الحد ٨ لاعبين.')}}
function failRoom(){netReset();if(G){toast('الغرفة اتقفلت · مكمل فردي');netHud()}else menu('الغرفة اتقفلت.')}
function hostWire(){peer.on('connection',c=>{c.on('data',d=>hostData(c,d));c.on('close',()=>{if(players[c.peer]){delete players[c.peer];delete conns[c.peer];netHud()}})})}
function beginHost(cd){open();menu('بفتح غرفة...');netReset();code=cd;
 try{peer=new Peer(NS+code,{debug:0})}catch(e){return menu('تعذر تشغيل الاتصال.')}
 timeoutT=setTimeout(()=>{if(!role){netReset();menu('خدمة الاتصال مردتش. جرب شبكة تانية.')}},15000);
 hostWire();
 peer.on('open',()=>{clearTimeout(timeoutT);me='host';role='host';players={host:{i:myInfo(),x:0,y:0,z:0,w:0,l:0,k:0}};broadT=setInterval(hostBroad,125);game()});
 peer.on('error',e=>{if(!role){clearTimeout(timeoutT);netReset();menu(e.type==='unavailable-id'?'الكود ده مستخدم. جرب كود تاني.':'خدمة الاتصال مش متاحة دلوقتي.')}})}
function beginGuest(cd){open();menu('بدخل الغرفة...');netReset();code=cd;
 try{peer=new Peer(undefined,{debug:0})}catch(e){return menu('تعذر تشغيل الاتصال.')}
 timeoutT=setTimeout(()=>{if(!role){netReset();menu('الغرفة مردتش. راجع الكود والنت.')}},15000);
 peer.on('open',()=>{const c=peer.connect(NS+code,{reliable:true,serialization:'json'});c.on('open',()=>{clearTimeout(timeoutT);conns.host=c;me=peer.id;c.send({t:'hello',info:myInfo()});role='guest';lastStAt=Date.now();clearInterval(watchT);watchT=setInterval(()=>{if(role==='guest'&&!migrating&&Date.now()-lastStAt>6000)migrate()},2000);game()});c.on('data',guestData);c.on('close',()=>{if(role==='guest'&&!migrating)migrate()});c.on('error',()=>{if(role==='guest'&&!migrating)migrate()})});
 peer.on('error',e=>{if(!role){clearTimeout(timeoutT);netReset();menu(e.type==='peer-unavailable'?'الغرفة مش موجودة أو اتقفلت. راجع الكود.':'خدمة الاتصال مش متاحة دلوقتي.')}})}
function migrate(){if(migrating)return;if(role!=='guest'||!lastPl)return failRoom();migrating=true;toast('اللي فتح الغرفة خرج · بننقل السيرفر لجهاز تاني');
 const pl=lastPl,rest=Object.keys(pl).filter(k=>k!=='host');if(!rest.length){migrating=false;return failRoom()}
 conns={};clearInterval(broadT);broadT=null;
 if(rest[0]===me){try{peer.destroy()}catch(e){}
  let tries=0;const claim=()=>{try{peer=new Peer(NS+code,{debug:0})}catch(e){migrating=false;return failRoom()}
   hostWire();
   peer.on('open',()=>{me='host';role='host';players={};players.host=Object.assign({},pl[rest[0]]);for(const k of rest.slice(1))players[k]=pl[k];broadT=setInterval(hostBroad,125);migrating=false;toast('السيرفر اتنقل لجهازك · كمّلوا لعب عادي');netHud()});
   peer.on('error',e=>{if(e.type==='unavailable-id'&&++tries<40)setTimeout(claim,1500);else{migrating=false;failRoom()}})};claim()}
 else{let tries=0;const rejoin=()=>{if(!peer||peer.destroyed){migrating=false;return failRoom()}const c=peer.connect(NS+code,{reliable:true,serialization:'json'});c.on('open',()=>{conns.host=c;c.send({t:'hello',info:myInfo()});lastStAt=Date.now();migrating=false;toast('السيرفر اتنقل · كمّلوا لعب عادي')});c.on('data',guestData);c.on('close',()=>{if(role==='guest'&&!migrating)failRoom()});c.on('error',()=>{if(++tries<12)setTimeout(rejoin,2000);else{migrating=false;failRoom()}})};setTimeout(rejoin,1500+Math.random()*1500)}}
async function playPublic(){open();menu('بدور على سيرفر عام...');try{
 const r=await abtScan(NS,PUB);
 let best=r.filter(x=>x.info&&x.info.open).sort((a,b)=>(b.info.count||0)-(a.info.count||0))[0];
 if(best){beginGuest(best.code);return}
 let free=r.find(x=>x.free);if(!free){menu('السيرفرات العامة مليانة دلوقتي. جرب تاني أو اعمل غرفة خاصة.');return}
 beginHost(free.code)}catch(e){menu('خدمة الاتصال مش متاحة دلوقتي. جرب شبكة تانية.')}}
async function serverList(){open();app.innerHTML='<div class="cmenu"><button class="clink" data-a="close">‹ رجوع</button><h2>سيرفرات باركور الكيبورد العامة</h2><p>٦ غرف عامة لحد ٨ لاعبين. لو اللي فتح الغرفة خرج، السيرفر بينقل للاعب موجود وبتكملوا.</p><div class="cstatus" id="cStatus">جاري فحص الغرف...</div><div id="cRows"></div></div>';
 try{const r=await abtScan(NS,PUB);const st=$('cStatus');if(!st)return;let rows=$('cRows'),found=0;
  r.forEach((x,i)=>{if(!x.info)return;found++;const row=document.createElement('div');row.className='crow';const b=document.createElement('button');b.textContent='سيرفر '+(i+1)+' · '+x.info.count+'/'+MAXP+' · دخول';b.onclick=()=>beginGuest(x.code);row.append(b);rows.append(row)});
  st.textContent=found?'اتلاقى '+found+' سيرفر شغال.':'مفيش سيرفر عام شغال دلوقتي · دوس ▶ العب من الكارت وافتح واحد.'}catch(e){const st=$('cStatus');if(st)st.textContent='خدمة الاتصال مش متاحة دلوقتي.'}}
let gchat=null,chatAt={};
function kbName(){try{return (profileData&&profileData.name)||'لاعب'}catch(e){return 'لاعب'}}
function gchatMount(){gchat=window.GameChat?GameChat.mount(app.querySelector('.cgame3'),{name:kbName,send:t=>chatSend(t)}):null}
function chatSend(t){if(role==='host')chatRelay('host',t);else if(role==='guest'&&conns.host&&conns.host.open)conns.host.send({t:'chat',x:t})}
function chatRelay(from,text){if(!window.GameChat)return;text=GameChat.clean(text);if(!text)return;const now=Date.now();if(now-(chatAt[from]||0)<900)return;chatAt[from]=now;const name=GameChat.cleanName(from==='host'?kbName():(players[from]&&players[from].i&&players[from].i.name));if(from!=='host'&&gchat)gchat.add(name,text,false);const m={t:'chat',n:name,x:text};for(const k in conns)if(k!==from&&conns[k].open)try{conns[k].send(m)}catch(e){}}
function game(){gchat=null;app.innerHTML='<div class="cgame3"><div id="c3host" class="c3host"></div><div class="ctop"><button class="clink" data-a="exit">خروج</button><b id="kSp"></b><span id="kSt"></span><span class="cplayers" id="kPr"></span><span class="cplayers" id="kNet"></span></div><button class="kcash" data-a="kup" id="kUp"></button><div class="kdlg" id="kDlg" hidden></div><button class="cguard" data-a="back">آخر نقطة</button><button class="cact kjump" id="kJump" aria-label="jump"><svg viewBox="0 0 24 24" width="30" height="30"><path d="M12 3l8 9h-5v9H9v-9H4z" fill="#fff" stroke="#0006" stroke-width="1.2" stroke-linejoin="round"/></svg></button><div class="ctoast" id="cToast"></div><div class="chelp">الشمال: حرّك · اسحب: لف الكاميرا · قفز · السير بيزوّد سرعتك</div></div>';
 stop();G=new KBGame($('c3host'),{onHud:hud},loadSaved());const j=$('kJump');j.addEventListener('pointerdown',e=>{e.preventDefault();G.jumpReq=true});
 if(lastPl)G.setRemote(lastPl,me);gchatMount();
 clearInterval(posT);if(role==='guest')posT=setInterval(sendPos,100);
 netHud()}
function dlg(st){const d=$('kDlg');if(!d)return;if(!st.done){return}const i=st.done;st.done=0;const win=st.won&&i>=KB.STAGES.length;d.hidden=false;d.innerHTML='<span>'+(win?'وصلت للنهاية! ':'مرحلة '+i+' خلصت · ')+'معاك <b>'+st.pend+'</b> فلوس غير مستلمة</span><button data-a="kget">استلم وارجع للمرحلة ١</button>'+(win?'':'<button class="sec" data-a="kgo">كمّل (ممكن تخسرهم لو وقعت)</button>')}
function cashChip(st){const u=$('kUp');if(!u)return;const c=st.lvl>=KB.MAXLVL?'':KB.upCost(st.lvl);u.textContent='💰 '+st.cash+(st.pend?' (+'+st.pend+')':'')+(c!==''?' · ترقية السير '+c:' · السير أقصى مستوى')}
function hud(st,evs){if(!$('kSp'))return;cashChip(st);dlg(st);const sig=st.lvl+'|'+st.ck+'|'+Math.floor(st.prog)+'|'+st.onT+'|'+st.cash+'|'+st.pend;$('kSp').textContent='سرعة '+KB.speedAt(st.lvl).toFixed(1)+' · مستوى '+st.lvl;
 $('kSt').textContent=st.won?'خلصت كل المراحل!':KB.STAGES[Math.min(st.ck,KB.STAGES.length-1)].name;
 $('kPr').textContent=st.onT?'تدريب '+Math.floor(st.prog)+'/'+KB.lvlCost(st.lvl)+' م':'';
 for(const e of evs)if(e!=='jump')toast(e);if(sig!==lastSig){lastSig=sig;save(evs.length>0)}}
function pushAv(){const v=myInfo();if(!v)return;if(role==='host'&&players.host)players.host.i=v;else if(role==='guest'&&conns.host)try{conns.host.send({t:'av',info:v})}catch(e){}}
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a==='close')close();
 else if(a==='start'){netReset();game()}
 else if(a==='public')playPublic();
 else if(a==='create')beginHost(rand(8));
 else if(a==='join'){const v=($('kbCode')?.value||'').trim().toUpperCase();if(!/^[A-Z2-9]{8}$/.test(v))return menu('اكتب كود الغرفة من ٨ حروف وأرقام.');beginGuest(v)}
 else if(a==='servers')serverList();
 else if(a==='exit'){netReset();stop();menu('خرجت من الغرفة.')}
 else if(a==='back'&&G){KB.toCheck(G.st)}
 else if(a==='kget'&&G){KB.collect(G.st);$('kDlg').hidden=true;cashChip(G.st);save(true);for(const e of G.st.ev)toast(e)}
 else if(a==='kgo'){$('kDlg').hidden=true}
 else if(a==='kup'&&G){const r=KB.upgrade(G.st);if(r==='max')toast('السير على أقصى مستوى');else if(r)toast('محتاج '+r+' فلوس للترقية');else{for(const e of G.st.ev)toast(e);save(true)}cashChip(G.st)}});
function play(){open();netReset();game()}
function mount(){const cards=$('worldCards');if(!cards||$('kbCard'))return;const d=abtGameCard({id:'kbCard',art:'<img src="kb-info.png" alt="باركور الكيبورد" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">',title:'باركور الكيبورد',desc:'انط على أزرار كيبورد ضخمة واتمرن على السير عشان تبقى أسرع وتعدّي فجوات أكبر · لوحدك أو أونلاين مع صحابك.',onPlay:playPublic,onInfo:()=>abtGameInfo({title:'باركور الكيبورد',imgs:['kb-info.png'],about:'باركور 3D على أزرار كيبورد ضخمة وسط الفضاء. ٨ مراحل (وردي، شوكولاتة، حلوى، سما الليل، برج، حيطة وحلويات، كوبري قوس قزح، بوابات السرعة). سير التمرين جمب البداية وكل نقطة حفظ بيزوّد سرعتك، والسرعة بتخليك تنط أبعد. أونلاين: بتشوفوا بعض بتجروا في نفس الماب، وكل لاعب مستواه ونقطة حفظه بتتحفظ على جهازه.',how:['حرّك بالعصا، ودوس زرار قفز عشان تنط.','اجري على السير عشان تملى عداد التدريب وترفع مستوى سرعتك.','بصبعين قرّب وبعّد الكاميرا.','السيرفرات العامة بتكمل حتى لو اللي فتحها خرج.'],onPlay:playPublic,onPrivate:()=>beginHost(rand(8)),onPublicList:serverList,extra:{label:'لعب فردي · من غير نت',fn:play}})});cards.append(d)}
;(window.AblVoiceRegs=window.AblVoiceRegs||[]).push({active:function(){try{return !!(peer&&peer.open&&me&&(me==='host'||lastPl))}catch(e){return false}},peer:function(){return peer},me:function(){return me==='host'?(peer&&peer.id)||'':me},others:function(){const out=[];try{const pl=me==='host'?players:lastPl;if(!pl)return out;for(const k in pl){if(k===me)continue;const nm=(pl[k]&&pl[k].i&&pl[k].i.name)||'لاعب';if(k==='host'){const hid=conns.host&&conns.host.peer;if(hid&&me!=='host')out.push({id:hid,name:nm})}else out.push({id:k,name:nm})}}catch(e){}return out},screen:function(){try{return app&&app.querySelector('.cgame3')}catch(e){return null}}});
mount();window.KBUI={open,close,play,playPublic,serverList,beginHost,beginGuest,pushAv,_dbg:()=>({G,role,me,code,players,lastPl})};
})();
