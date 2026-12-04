'use strict';
(function(){
const {Engine}=window.Dti;
const $=id=>document.getElementById(id),CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',NS='abtdti1-',KEY='abtdti1-save';
function loadSaved(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}}
let lastSave=0;function save(){const now=Date.now();if(now-lastSave<2000||!snap||!snap.pl[me])return;lastSave=now;try{const p=snap.pl[me];localStorage.setItem(KEY,JSON.stringify({cash:p.cash,stars:p.stars,wins:p.wins,fit:p.fit,at:now}))}catch(e){}}
let peer=null,conns={},role='',code='',me='',eng=null,tickT=null,snap=null,view='',seen=0,timeoutT=null,toastT=null,G3=null,near=null,lastTick=0,sel=null,invSig='';
const app=document.createElement('div');app.id='dtiApp';app.hidden=true;app.className='ceapp';document.body.append(app);
function rand(n){const a=new Uint8Array(n);crypto.getRandomValues(a);return Array.from(a,x=>CH[x%CH.length]).join('')}
function myName(){try{return (profileData&&profileData.name)||'لاعب'}catch(e){return 'لاعب'}}
function menu(msg,err){app.innerHTML='<div class="cmenu"><button class="clink" data-a="close">‹ رجوع</button><h2>عرض الأزياء · 3D</h2><p>٢٠٠ ثانية تجهّز نفسك على موضوع الجولة، وبعدها كل واحد يستعرض بالدور والباقي يقيّم بالنجوم، وأعلى ٣ ياخدوا المراكز. الفلوس جوه اللعبة بس، مش فلوس حقيقية.</p><div class="crow"><button data-a="create">اعمل غرفة</button><input id="cCode" maxlength="8" dir="ltr" placeholder="كود الغرفة" aria-label="كود الغرفة"><button data-a="join" class="sec">ادخل</button></div><div class="cstatus'+(err?' err':'')+'" id="cStatus">'+(msg||'')+'</div><small>غرفة بالكود لحد ٨ لاعبين. لو اللي فتح الغرفة خرج، السيرفر بينقل لوحده لجهاز لاعب موجود وبتكملوا عادي. جنينتك بتتحفظ على جهازك وبتكمل تكبر وانت بره. مفيش حماية غش.</small></div>'}
function status(t,err){const s=$('cStatus');if(s){s.textContent=t;s.classList.toggle('err',!!err)}}
function cleanup(){if(G3){G3.destroy();G3=null}near=null;clearInterval(tickT);clearInterval(watchT);clearTimeout(timeoutT);tickT=null;watchT=null;lastSnapAt=0;try{for(const k in conns)conns[k].close()}catch(e){}conns={};if(peer){try{peer.destroy()}catch(e){}peer=null}role='';eng=null;snap=null;seen=0;view='';lastMsg={}}
function close(){cleanup();app.hidden=true;document.body.classList.remove('collect-open');if(window.abtOrientation)abtOrientation('landscape')}
function open(){if(window.abtOrientation)abtOrientation('landscape');app.hidden=false;document.body.classList.add('collect-open');menu()}
function fail(t){cleanup();menu(t,true)}
function begin(host){cleanup();code=host?rand(8):($('cCode').value||'').trim().toUpperCase();if(!/^[A-Z2-9]{8}$/.test(code))return status('اكتب كود من ٨ حروف وأرقام إنجليزي.',true);role=host?'host':'guest';status('جاري الاتصال...');
 try{peer=new Peer(host?NS+code:undefined,{debug:0})}catch(e){return fail('تعذر تشغيل الاتصال.')}
 timeoutT=setTimeout(()=>fail('الاتصال مخدش رد. راجع الكود والإنترنت.'),25000);
 peer.on('error',e=>{if(snap&&role==='guest')return fail('الاتصال اتقطع. الغرفة اتقفلت.');fail(({'peer-unavailable':'الغرفة مش موجودة. راجع الكود.','unavailable-id':'الكود مستخدم. جرب تاني.'})[e.type]||'الاتصال فشل. جرب شبكة تانية.')});
 peer.on('open',()=>{if(host){clearTimeout(timeoutT);me='host';eng=new Engine();eng.add('host',myName(),Date.now(),loadSaved(),window.infoSafe?infoSafe(profileData):null);lastTick=Date.now();tickT=setInterval(hostTick,100);game()}else{const c=peer.connect(NS+code,{reliable:true,serialization:'json'});c.on('open',()=>{clearTimeout(timeoutT);conns.host=c;c.send({t:'hello',name:myName(),saved:loadSaved(),info:window.infoSafe?infoSafe(profileData):null});lastSnapAt=Date.now();clearInterval(watchT);watchT=setInterval(()=>{if(role==='guest'&&conns.host)try{conns.host.send({t:'ping'})}catch(e){}if(role==='guest'&&!migrating&&Date.now()-lastSnapAt>5000)migrate()},2000)});c.on('data',guestData);c.on('close',()=>{if(role==='guest')migrate()});c.on('error',()=>{if(role==='guest'&&!migrating)migrate()})}});
 peer.on('connection',c=>{c.on('data',d=>hostData(c,d));c.on('close',()=>{if(eng&&conns[c.peer]){eng.remove(c.peer);delete conns[c.peer]}})})}
function hostData(c,d){if(!d||typeof d!=='object'||JSON.stringify(d).length>3000)return;if(d.t==='probe'){try{c.send({t:'info',open:Object.keys(eng.players).length<8,count:Object.keys(eng.players).length})}catch(e){}return}if(d.t==='hello'){if(eng.players[c.peer]){conns[c.peer]=c;lastMsg[c.peer]=Date.now();c.send({t:'you',id:c.peer});return}if(!eng.add(c.peer,d.name,Date.now(),d.saved,d.info)){c.send({t:'full'});setTimeout(()=>c.close(),200);return}conns[c.peer]=c;lastMsg[c.peer]=Date.now();c.send({t:'you',id:c.peer});return}if(d.t==='av'){const p=eng.players[c.peer];const v=null;if(p&&v)p.av=v;return}if(d.t==='chat'){if(conns[c.peer]&&typeof d.x==='string')chatRelay(c.peer,d.x);return}if(conns[c.peer]){lastMsg[c.peer]=Date.now();eng.handle(c.peer,d,Date.now())}}
function hostTick(){const now=Date.now(),dt=Math.min(1,(now-lastTick)/1000);lastTick=now;for(const id in conns)if(lastMsg[id]&&now-lastMsg[id]>20000){eng.remove(id);try{conns[id].close()}catch(e){}delete conns[id];delete lastMsg[id]}eng.tick(now,dt);const s=eng.snapshot(now);for(const k in conns)if(conns[k].open)conns[k].send(s);gotSnap(s)}
function guestData(d){if(!d||typeof d!=='object')return;if(d.t==='chat'){if(gchat&&typeof d.x==='string')gchat.add(d.n,d.x,false);return}if(d.t==='you'){me=d.id;game()}else if(d.t==='full')fail('الغرفة مليانة.');else if(d.t==='snap'&&d.pl)gotSnap(d)}
function act(m){if(role==='host')eng.handle('host',m,Date.now());else if(conns.host&&conns.host.open)conns.host.send(m)}
function gotSnap(s){snap=s;lastSnapAt=Date.now();if(view==='game')render();save()}
let gchat=null,chatAt={};
function gchatMount(){gchat=window.GameChat?GameChat.mount(app.querySelector('.cgame3'),{name:myName,send:t=>chatSend(t)}):null}
function chatSend(t){if(role==='host')chatRelay('host',t);else if(conns.host&&conns.host.open)conns.host.send({t:'chat',x:t})}
function chatRelay(from,text){if(!window.GameChat||!eng)return;text=GameChat.clean(text);if(!text)return;const now=Date.now();if(now-(chatAt[from]||0)<900)return;chatAt[from]=now;const pl=eng.players[from];const name=GameChat.cleanName(pl&&pl.name);if(from!=='host'&&gchat)gchat.add(name,text,false);const m={t:'chat',n:name,x:text};for(const k in conns)if(k!==from&&conns[k].open)try{conns[k].send(m)}catch(e){}}

const TABS=[['body','الجسم'],['top','علوي'],['bot','سفلي'],['full','فستان'],['sh','جزم'],['hair','شعر'],['acc','إكسسوار'],['nail','أظافر']];let tab='top';
function myFit(){const p=snap&&snap.pl[me];return p?JSON.parse(JSON.stringify(p.fit)):Dti.naked(0)}
function setFit(f){act({t:'fit',f});if(snap&&snap.pl[me])snap.pl[me].fit=f;panelSig='';panel()}
let panelSig='';
function colorRow(key,val,none){const D=Dti;let h='<div class="dcol">';if(none)h+='<button class="dc'+(val<0?' on':'')+'" data-d="c" data-k="'+key+'" data-v="-1" style="background:linear-gradient(135deg,#fff 45%,#d33 50%,#fff 55%)"></button>';D.COLORS.forEach((c,i)=>{h+='<button class="dc'+(val===i?' on':'')+'" data-d="c" data-k="'+key+'" data-v="'+i+'" style="background:'+c+'"></button>'});return h+'</div>'}
function grid(list,cur,key,filter){let h='<div class="dgrid">';h+='<button class="di'+(cur<0?' on':'')+'" data-d="i" data-k="'+key+'" data-v="-1">بدون</button>';list.forEach((x,i)=>{if(filter&&!filter(x))return;h+='<button class="di'+(cur===i?' on':'')+'" data-d="i" data-k="'+key+'" data-v="'+i+'">'+x.n+'</button>'});return h+'</div>'}
function panel(){const el=$('dPanel');if(!el)return;const s=snap;const dress=s&&s.ph==='dress';el.style.display=dress?'flex':'none';if(!dress)return;const f=myFit(),D=Dti;const sg=JSON.stringify(f)+tab;if(sg===panelSig)return;panelSig=sg;
 let h='<div class="dtabs">'+TABS.map(t=>'<button class="dt'+(tab===t[0]?' on':'')+'" data-d="t" data-v="'+t[0]+'">'+t[1]+'</button>').join('')+'<button class="dt strip" data-d="strip">خلع الكل</button></div><div class="dbody">';
 if(tab==='body'){h+='<div class="dl">النوع</div><div class="dgrid"><button class="di'+(f.g===0?' on':'')+'" data-d="g" data-v="0">ولد</button><button class="di'+(f.g===1?' on':'')+'" data-d="g" data-v="1">بنت</button></div><div class="dl">لون البشرة</div><div class="dcol">'+D.SKINS.map((c,i)=>'<button class="dc'+(f.sk===i?' on':'')+'" data-d="c" data-k="sk" data-v="'+i+'" style="background:'+c+'"></button>').join('')+'</div>'}
 else if(tab==='top'){h+=grid(D.TOPS,f.top,'top')+'<div class="dl">اللون</div>'+colorRow('topc',f.topc)}
 else if(tab==='bot'){h+=grid(D.BOTTOMS,f.bot,'bot')+'<div class="dl">اللون</div>'+colorRow('botc',f.botc)}
 else if(tab==='full'){h+=grid(D.FULLS,f.full,'full')+'<div class="dl">اللون</div>'+colorRow('fc',f.fc)}
 else if(tab==='sh'){h+=grid(D.SHOES,f.sh,'sh')+'<div class="dl">اللون ('+D.SHOES.length+' شكل × '+D.COLORS.length+' لون)</div>'+colorRow('shc',f.shc)}
 else if(tab==='hair'){h+=grid(D.HAIRS,f.hair,'hair',x=>x.g===f.g)+'<div class="dl">لون الشعر</div><div class="dcol">'+D.HAIRC.map((c,i)=>'<button class="dc'+(f.hc===i?' on':'')+'" data-d="c" data-k="hc" data-v="'+i+'" style="background:'+c+'"></button>').join('')+'</div>'}
 else if(tab==='acc'){h+='<div class="dgrid">'+D.ACCS.map((x,i)=>'<button class="di'+(f.acc.includes(i)?' on':'')+'" data-d="a" data-v="'+i+'">'+x.n+'</button>').join('')+'</div><div class="dl">لون الإكسسوار</div>'+colorRow('ac',f.ac)}
 else if(tab==='nail'){h+='<div class="dl">شكل الأظافر</div><div class="dgrid">'+['قصيرة','طويلة','مدببة','فرنش'].map((n,i)=>'<button class="di'+(f.ns===i?' on':'')+'" data-d="ns" data-v="'+i+'">'+n+'</button>').join('')+'</div><div class="dl">لون الطلاء</div>'+colorRow('nl',f.nl,true)}
 el.innerHTML=h+'</div>'}
function game(){view='game';gchat=null;panelSig='';app.innerHTML='<div class="cgame3"><div id="c3host" class="c3host"></div><div class="ctop"><button class="clink" data-a="exit">خروج</button><b id="cMoney"></b><span id="cInfo"></span><span class="cplayers" id="cPlayers"></span><span class="ccode" dir="ltr">'+code+'</span></div><div class="dbanner" id="dBanner"></div><div class="dpanel" id="dPanel" style="display:none"></div><div class="dvote" id="dVote" style="display:none"></div><div class="dres" id="dRes" style="display:none"></div><div class="ctoast" id="cToast"></div></div>';
 if(G3){G3.destroy();G3=null}
 G3=new DtiGame($('c3host'),{onPos:p=>act({t:'pos',x:p.x,y:p.y||0,z:p.z,r:p.r}),onFrame:()=>{}});seen=0;if(snap)G3.setSnap(snap,me);gchatMount()}
function pushAv(){}
const fmtT=ms=>{const t=Math.ceil(ms/1000);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
function render(){const s=snap,p=s.pl[me];if(!p||!G3||!$('cMoney'))return;G3.setSnap(s,me);const D=Dti;
 $('cMoney').textContent=(p.cash|0)+' ج';const th=s.theme>=0?D.THEMES[s.theme].n:'';
 let info='',ban='';if(s.ph==='lobby'){info='بنبدأ بعد '+Math.ceil(s.left/1000)+'ث';ban='جولة جديدة · الموضوع هيظهر مع بداية التجهيز'}else if(s.ph==='dress'){info='تجهيز '+fmtT(s.left);ban='الموضوع: '+th+' · '+fmtT(s.left)}else if(s.ph==='runway'){const c=s.cur&&s.pl[s.cur];info='العرض '+(Math.max(0,s.order.indexOf(s.cur))+1)+'/'+s.order.length;ban=c?(s.cur===me?'دورك! اعرض نفسك':'دور '+c.n+' · قيّمه ⭐'):'...'}else{info='النتيجة';ban='النتيجة · '+th}
 $('cInfo').textContent=info;$('dBanner').textContent=ban;$('cPlayers').textContent=Object.values(s.pl).map(q=>q.n+' ⭐'+q.stars).join(' · ');
 panel();voteBar();resBox();
 for(const e of s.ev){if(e.s>seen&&(!e.to||e.to===me))toast(e.text)}if(s.ev.length)seen=Math.max(seen,s.ev[s.ev.length-1].s)}
function voteBar(){const el=$('dVote');if(!el)return;const s=snap;const show=s.ph==='runway'&&s.cur&&s.cur!==me&&s.pl[s.cur];el.style.display=show?'flex':'none';if(!show)return;const my=(s.myv&&s.myv[me]&&s.myv[me][s.cur])||0;const sg=s.cur+':'+my;if(el.dataset.sg===sg)return;el.dataset.sg=sg;let h='';for(let i=1;i<=5;i++)h+='<button class="dstar'+(i<=my?' on':'')+'" data-d="v" data-v="'+i+'">★</button>';el.innerHTML=h}
function resBox(){const el=$('dRes');if(!el)return;const s=snap;const show=s.ph==='results'&&s.res&&s.res.length;el.style.display=show?'block':'none';if(!show)return;const sg=JSON.stringify(s.res);if(el.dataset.sg===sg)return;el.dataset.sg=sg;el.innerHTML='<b>النتيجة</b>'+s.res.map(r=>'<div class="dr'+(r.id===me?' me':'')+'">'+'#'+r.rank+(r.tie?' (تعادل)':'')+' '+r.n+' · '+(r.novotes?'من غير تقييمات':r.sc.toFixed(1)+' ⭐'+(r.virt?' (لجنة افتراضية)':'')+' · '+r.v+' تقييم')+' · +'+r.cash+' ج</div>').join('')}
function openShop(){}
let migrating=false,lastSnapAt=0,watchT=null,lastMsg={};
function migrate(){if(migrating)return;if(!snap||!snap.pl||!snap.pl[me])return fail('صاحب الغرفة خرج. الغرفة اتقفلت.');migrating=true;toast('اللي فتح الغرفة خرج · بننقل السيرفر لجهاز تاني');
 const s=snap;delete s.pl.host;const rest=Object.values(s.pl);if(!rest.length)return fail('الغرفة اتقفلت.');
 const next=rest.sort((a,b)=>a.s-b.s)[0];conns={};clearInterval(tickT);tickT=null;
 if(next===s.pl[me]){s.pl.host=s.pl[me];delete s.pl[me];me='host';try{peer.destroy()}catch(e){}
  let tries=0;const claim=()=>{try{peer=new Peer(NS+code,{debug:0})}catch(e){migrating=false;return fail('الاتصال فشل. جرب شبكة تانية.')}
   peer.on('open',()=>{role='host';eng=new Engine();eng.import(s,Date.now());lastTick=Date.now();tickT=setInterval(hostTick,100);migrating=false;toast('السيرفر اتنقل لجهازك · كمّلوا لعب عادي')});
   peer.on('error',e=>{if(e.type==='unavailable-id'&&++tries<40)setTimeout(claim,1500);else{migrating=false;fail('الغرفة اتقفلت.')}});
   peer.on('connection',c=>{c.on('data',d=>hostData(c,d));c.on('close',()=>{if(eng&&conns[c.peer]){eng.remove(c.peer);delete conns[c.peer]}})})};claim()}
 else{let tries=0;const rejoin=()=>{if(!peer||peer.destroyed){migrating=false;return fail('الاتصال اتقطع.')}const c=peer.connect(NS+code,{reliable:true,serialization:'json'});c.on('open',()=>{conns.host=c;c.send({t:'hello',name:myName(),info:window.infoSafe?infoSafe(profileData):null});lastSnapAt=Date.now();migrating=false;toast('السيرفر اتنقل · كمّلوا لعب عادي')});c.on('data',guestData);c.on('close',()=>{if(role==='guest'&&!migrating)fail('الاتصال اتقطع. الغرفة اتقفلت.')});c.on('error',()=>{if(++tries<12)setTimeout(rejoin,2000);else{migrating=false;fail('الغرفة اتقفلت.')}})};setTimeout(rejoin,1500+Math.random()*1500)}}
async function playPublic(){open();menu();status('بدور على سيرفر عام...');try{
 const r=await abtScan(NS,['PUBDTI2A','PUBDTI2B','PUBDTI2C','PUBDTI2D','PUBDTI2E','PUBDTI2F']);
 let best=r.filter(x=>x.info&&x.info.open).sort((a,b)=>(b.info.count||0)-(a.info.count||0))[0];
 if(best){beginGuest(best.code);return}
 let free=r.find(x=>x.free);if(!free){status('السيرفرات العامة مليانة دلوقتي. جرب تاني أو اعمل غرفة خاصة.',true);return}
 code=free.code;
 cleanup();status('بفتح سيرفر عام جديد...');peer=new Peer(NS+code,{debug:0});
 timeoutT=setTimeout(()=>fail('الاتصال مخدش رد. راجع الإنترنت.'),25000);
 peer.on('error',e=>{if(e.type==='unavailable-id'){beginGuest(code)}else if(snap&&role==='guest'){migrate()}else fail(({'peer-unavailable':'الغرفة مش موجودة.','unavailable-id':'الكود مستخدم. جرب تاني.'})[e.type]||'الاتصال فشل. جرب شبكة تانية.')});
 peer.on('open',()=>{clearTimeout(timeoutT);me='host';role='host';eng=new Engine();eng.add('host',myName(),Date.now(),loadSaved(),window.infoSafe?infoSafe(profileData):null);lastTick=Date.now();tickT=setInterval(hostTick,100);game()});
 peer.on('connection',c=>{c.on('data',d=>hostData(c,d));c.on('close',()=>{if(eng&&conns[c.peer]){eng.remove(c.peer);delete conns[c.peer]}})})}catch(e){status('خدمة الاتصال مش متاحة دلوقتي.',true)}}
function beginGuest(rc){cleanup();code=rc;role='guest';status('جاري الاتصال...');peer=new Peer(undefined,{debug:0});
 timeoutT=setTimeout(()=>fail('الاتصال مخدش رد. راجع الكود والإنترنت.'),25000);
 peer.on('error',e=>{if(snap&&role==='guest')return migrate();fail(({'peer-unavailable':'الغرفة مش موجودة. راجع الكود.'})[e.type]||'الاتصال فشل. جرب شبكة تانية.')});
 peer.on('open',()=>{const c=peer.connect(NS+code,{reliable:true,serialization:'json'});c.on('open',()=>{clearTimeout(timeoutT);conns.host=c;c.send({t:'hello',name:myName(),saved:loadSaved(),info:window.infoSafe?infoSafe(profileData):null});lastSnapAt=Date.now();clearInterval(watchT);watchT=setInterval(()=>{if(role==='guest'&&conns.host)try{conns.host.send({t:'ping'})}catch(e){}if(role==='guest'&&!migrating&&Date.now()-lastSnapAt>5000)migrate()},2000)});c.on('data',guestData);c.on('close',()=>{if(role==='guest')migrate()});c.on('error',()=>{if(role==='guest'&&!migrating)migrate()})});
 peer.on('connection',c=>c.close())}
async function serverList(){open();app.innerHTML='<div class="cmenu"><button class="clink" data-a="close">‹ رجوع</button><h2>سيرفرات الجنينة العامة</h2><p>٦ غرف عامة لحد ٦ لاعبين. لو اللي فتح الغرفة خرج، السيرفر بينقل للاعب موجود وبتكملوا.</p><div class="cstatus" id="cStatus">جاري فحص الغرف...</div><div id="cRows"></div></div>';
 try{const r=await abtScan(NS,['PUBDTI2A','PUBDTI2B','PUBDTI2C','PUBDTI2D','PUBDTI2E','PUBDTI2F']);const st=$('cStatus');if(!st)return;let rows=$('cRows'),found=0;
  r.forEach((x,i)=>{if(!x.info)return;found++;const row=document.createElement('div');row.className='crow';const b=document.createElement('button');b.textContent='سيرفر '+(i+1)+' · '+x.info.count+'/6 · دخول';b.onclick=()=>beginGuest(x.code);row.append(b);rows.append(row)});
  st.textContent=found?'اتلاقى '+found+' سيرفر شغال.':'مفيش سيرفر عام شغال دلوقتي · دوس ▶ العب من الكارت وافتح واحد.'}catch(e){const st=$('cStatus');if(st)st.textContent='خدمة الاتصال مش متاحة دلوقتي.'}}
function askRel(n){if($('eggRel'))return;const d=document.createElement('div');d.id='eggRel';d.className='eggrel';const lock=n.q>=3;d.innerHTML='<div><b>تسيب '+ZONES[n.z].animal+' '+TIERS[n.q]+'؟</b><p>هيتمسح من مجموعتك ومش هيرجع.</p><button data-r="no" class="sec">لأ، خليه</button><button data-r="yes"'+(lock?' disabled':'')+'>'+(lock?'استنى 2':'أيوه، سيبه')+'</button></div>';app.append(d);const y=d.querySelector('[data-r=yes]');let t=2;if(lock){const iv=setInterval(()=>{t--;if(!document.body.contains(d)){clearInterval(iv);return}if(t<=0){clearInterval(iv);y.disabled=false;y.textContent='أيوه، سيبه'}else y.textContent='استنى '+t},1000)}
 d.addEventListener('click',ev=>{ev.stopPropagation();const b=ev.target.closest('[data-r]');if(!b||b.disabled)return;if(b.dataset.r==='yes')act({t:'rel',k:n.k,z:n.z,q:n.q});d.remove()})}
function toast(t){const el=$('cToast');if(!el)return;el.textContent=t;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),2600)}
app.addEventListener('click',e=>{const d=e.target.closest('[data-d]');if(!d||!snap)return;const a=d.dataset.d,v=+d.dataset.v,f=myFit();
 if(a==='t'){tab=d.dataset.v;panelSig='';panel();return}
 if(a==='strip'){act({t:'strip'});panelSig='';return}
 if(a==='v'){act({t:'vote',s:v});return}
 if(a==='g'){act({t:'fit',f:Dti.naked(v)});return}
 if(a==='i'){f[d.dataset.k]=v}else if(a==='c'){f[d.dataset.k]=v}else if(a==='a'){const i=f.acc.indexOf(v);if(i>=0)f.acc.splice(i,1);else if(f.acc.length<Dti.MAXACC)f.acc.push(v);else{toast('أقصى حاجة ٣ إكسسوارات');return}}else if(a==='ns'){f.ns=v}
 if(a==='i'&&d.dataset.k==='full'&&v>=0){f.top=-1;f.bot=-1}if(a==='i'&&(d.dataset.k==='top'||d.dataset.k==='bot')&&v>=0)f.full=-1;
 setFit(f)});
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a==='close')close();else if(a==='create')begin(true);else if(a==='join')begin(false);else if(a==='exit'){cleanup();menu('خرجت من الغرفة.')}
 else if(false){const n=near;if(n.t==='plant')act({t:'plant',p:n.p,k:n.k,id:n.id});else if(n.t==='harvest')act({t:'harvest',p:n.p});else if(n.t==='fert')act({t:'fert',p:n.p});else if(n.t==='dig')act({t:'dig',p:n.p});else if(n.t==='sell')act({t:'sell'});else if(n.t==='expand')act({t:'expand'});else if(n.t==='shop')openShop(n.w)}});
function mount(){const cards=$('worldCards');if(!cards||$('dtiCard'))return;const d=abtGameCard({id:'dtiCard',art:'<img src="dti-info.png" alt="عرض الأزياء" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">',title:'عرض الأزياء · جهّز واستعرض',desc:'جهّز لبسك وشعرك وجزمتك وأظافرك على موضوع الجولة في ٢٠٠ ثانية، واستعرض على الممشى، والأصحاب بيقيّموك. أونلاين.',onPlay:playPublic,onInfo:()=>abtGameInfo({title:'عرض الأزياء',imgs:['dti-info.png'],about:'كل جولة ليها موضوع. بتبدأ بملابس داخلية ثابتة وعندك ٢٠٠ ثانية تلبس وتختار الشعر والجزمة والأظافر والإكسسوار، وفيه زرار خلع الكل. بعدها كل لاعب بيمشي على الممشى وباقي اللاعبين بيدّوه من ١ لـ ٥ نجوم، وبعدها المركز الأول والتاني والتالت على المنصة. لو لوحدك، لجنة تحكيم افتراضية بتقيّمك. الفلوس جوه اللعبة بس.',how:['جهّز لبسك من القائمة اللي على اليمين','استنى دورك واستعرض','قيّم اللاعبين بالنجوم'],tips:['اختار ألوان الموضوع','اكتمال اللبس والجزمة والشعر بيزوّد التقييم']}),onCreate:()=>open()});cards.append(d)}
;(window.AblVoiceRegs=window.AblVoiceRegs||[]).push({active:function(){try{return !!(peer&&peer.open&&me&&(me==='host'?eng:snap))}catch(e){return false}},peer:function(){return peer},me:function(){return me==='host'?(peer&&peer.id)||'':me},others:function(){const out=[];try{const pl=me==='host'?(eng&&eng.players):(snap&&snap.pl);if(!pl)return out;for(const k in pl){if(k===me)continue;const nm=(pl[k]&&(pl[k].name||(pl[k].i&&pl[k].i.name)||(pl[k].info&&pl[k].info.name)))||'لاعب';if(k==='host'){const hid=conns.host&&conns.host.peer;if(hid&&me!=='host')out.push({id:hid,name:nm})}else out.push({id:k,name:nm})}}catch(e){}return out},screen:function(){try{return app&&app.querySelector('.cgame3')}catch(e){return null}}});
mount();window.DtiUI={open,close,playPublic,serverList,pushAv,_dbg:()=>({snap,me,role,code,G3,near,eng,sel:()=>sel,act})};
})();
