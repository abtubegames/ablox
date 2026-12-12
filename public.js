'use strict';
let publicSearch=null;
async function mmFindPublic(){if(publicSearch)return;let cancelled=false;let peer=new Peer(undefined,{debug:0});publicSearch=peer;screen('solo');$('solo').innerHTML='<div class="panel"><h2>سيرفر عام · مردر ميستري</h2><p id="publicStatus">بدور على غرفة مفتوحة. دخول العام يشارك اسمك وشكلك مع اللاعبين الموجودين.</p><p>غرف عامة لحد ٨ لاعبين بالغرفة و١٢ غرفة. مفيش صاحب سيرفر: لو اللي فتح الغرفة خرج، السيرفر بينقل لوحده لجهاز لاعب موجود وبتكملوا عادي. مفيش سيرفر مركزي دائم أو ضمان ألف لاعب.</p><button id="publicCancel">إلغاء</button></div>';$('publicCancel').onclick=()=>{cancelled=true;peer.destroy();publicSearch=null;screen('home')};const status=t=>{if($('publicStatus'))$('publicStatus').textContent=t};try{await new Promise((resolve,reject)=>{let timer=setTimeout(()=>reject(Error('خدمة الاتصال مردتش')),12000);peer.on('open',()=>{clearTimeout(timer);resolve()});peer.on('error',e=>{if(e.type!=='peer-unavailable'){clearTimeout(timer);reject(Error('الاتصال العام مش متاح دلوقتي'))}})});let slots=Array.from({length:12},(_,i)=>'PUBMM8'+String.fromCharCode(65+i)+'X');let firstFree='';for(let code of slots){if(cancelled)return;status('بدور على غرفة متاحة...');let answer=await new Promise(resolve=>{let c=peer.connect('abt-mystery8-'+code,{reliable:true,serialization:'json'}),done=false;const finish=x=>{if(done)return;done=true;clearTimeout(timer);c.close();resolve(x)};let timer=setTimeout(()=>finish('unknown'),1600);c.on('open',()=>c.send({type:'mmPublicProbe'}));c.on('data',d=>{if(d?.type==='mmPublicInfo')finish(d.open?'open':'busy');if(d?.type==='mmError')finish('busy')});c.on('error',()=>finish('free'));c.on('close',()=>finish('free'));peer.on('error',function handler(e){if(e.type==='peer-unavailable'&&e.message?.includes(code))finish('free')})});if(answer==='open'){peer.destroy();publicSearch=null;$('mmCode').value=code;mmOpen(false);return}if(answer==='free'&&!firstFree)firstFree=code}peer.destroy();publicSearch=null;if(cancelled)return;if(firstFree){mmPublicChoice=firstFree;mmSelectedMap='courtyard';mmOpen(true);mmState;return}status('الغرف العامة ممتلئة أو الاتصال مش واضح. جرّب تاني أو اعمل خاص.');}catch(e){peer.destroy();publicSearch=null;status(e.message)}}

async function mmServerList(){if(publicSearch)return;let cancelled=false,peer=new Peer(undefined,{debug:0}),connections=[];publicSearch=peer;screen('solo');$('solo').innerHTML='<div class="server-list cmenu mmsv"><button id="serverBack" class="clink">‹ رجوع</button><h2>سيرفرات مردر ميستري العامة</h2><p>١٢ غرفة عامة لحد ٨ لاعبين. لو اللي فتح الغرفة خرج، السيرفر بينقل للاعب موجود وبتكملوا. الغرف الخاصة مش بتظهر هنا. الأرقام وقت الفحص وممكن تتغير قبل ما تدخل.</p><div class="cstatus" id="serverListStatus">جاري فحص الغرف العامة...</div><div class="mmsv-bar"><i id="serverBar"></i></div><div id="serverRows"></div><button id="serverRefresh" class="sec full">تحديث القائمة</button></div>';let stop=()=>{cancelled=true;connections.forEach(c=>c.close());peer.destroy();if(publicSearch===peer)publicSearch=null};$('serverBack').onclick=()=>{stop();screen('home')};$('serverRefresh').disabled=true;$('serverRefresh').onclick=()=>{stop();mmServerList()};try{await new Promise((resolve,reject)=>{let timer=setTimeout(()=>reject(Error('خدمة الاتصال مردتش')),10000);peer.on('open',()=>{clearTimeout(timer);resolve()});peer.on('error',e=>{if(e.type!=='peer-unavailable'){clearTimeout(timer);reject(Error('اتصال القائمة مش متاح دلوقتي'))}})});let codes=Array.from({length:12},(_,i)=>'PUBMM8'+String.fromCharCode(65+i)+'X'),found=0;for(let code of codes){if(cancelled)return;let info=await new Promise(resolve=>{let done=false,c=peer.connect('abt-mystery8-'+code,{reliable:true,serialization:'json'});connections.push(c);let finish=x=>{if(done)return;done=true;clearTimeout(timer);c.close();resolve(x)},timer=setTimeout(()=>finish(null),1300);c.on('open',()=>c.send({type:'mmPublicProbe'}));c.on('data',d=>{if(d?.type==='mmPublicInfo'&&(d.public===true||d.public===undefined&&typeof d.open==='boolean')&&(d.count===undefined||Number.isInteger(d.count)&&d.count>0&&d.count<=8))finish(d);else if(d?.type==='mmError')finish(null)});c.on('error',()=>finish(null));c.on('close',()=>finish(null));peer.on('error',e=>{if(e.type==='peer-unavailable'&&e.message?.includes(code))finish(null)})});if(cancelled)return;if(info){found++;let n=codes.indexOf(code)+1,row=document.createElement('div');row.className='mmsv-row'+(info.open?' open':' shut');let box=document.createElement('div');box.className='mmsv-info';let ttl=document.createElement('b');ttl.textContent='سيرفر '+n;let dots=document.createElement('span');dots.className='mmsv-dots';dots.dir='ltr';for(let q=0;q<8;q++){let d=document.createElement('i');if(info.count!==undefined&&q<info.count)d.className='on';dots.append(d)}let cnt=document.createElement('small');cnt.textContent=(info.count===undefined?'العدد غير متاح':info.count+' / ٨ لاعبين')+' · '+(worldMaps[info.map]?.name||'ساحة النافورة');let chip=document.createElement('em');chip.textContent=info.phase==='lobby'?'في السبون':info.phase==='play'?'جولة شغالة':info.phase==='end'?'نهاية الجولة':info.open?'متاحة':'غير متاحة';box.append(ttl,chip,dots,cnt);let join=document.createElement('button');join.textContent=info.open?'دخول':info.count>=8?'مليان':'استنى الجولة';join.disabled=!info.open;join.onclick=()=>{stop();$('mmCode').value=code;mmOpen(false)};row.append(box,join);$('serverRows').append(row)}$('serverListStatus').textContent='بفحص '+(codes.indexOf(code)+1)+'/12 غرفة...';{let br=$('serverBar');if(br)br.style.width=((codes.indexOf(code)+1)/12*100)+'%'}}if(!cancelled){{let br=$('serverBar');if(br)br.parentElement.remove()}$('serverListStatus').textContent=found?'اتلاقى '+found+' سيرفر عام شغال. لو القائمة قديمة اضغط تحديث.':'مفيش غرف عامة متاحة في الفحص ده. افتح ▶ عام من الرئيسية عشان تعمل أو تدخل غرفة.';$('serverRefresh').disabled=false;peer.destroy();if(publicSearch===peer)publicSearch=null}}catch(e){if(!cancelled){$('serverListStatus').textContent=e.message;$('serverRefresh').disabled=false}stop()}}

/* ---------- 11.24: online count + one-tap quick play ---------- */
function ablProbeRoom(peer,code){return new Promise(function(res){var done=false;var c=null;try{c=peer.connect('abt-mystery8-'+code,{reliable:true,serialization:'json'})}catch(e){return res(null)}
 var fin=function(x){if(done)return;done=true;try{c.close()}catch(e){};res(x)};var t=setTimeout(function(){fin(null)},1700);
 c.on('open',function(){try{c.send({type:'mmPublicProbe'})}catch(e){fin(null)}});
 c.on('data',function(d){if(d&&d.type==='mmPublicInfo'){fin({code:code,count:Number(d.count)||0,open:!!d.open})}else if(d&&d.type==='mmError'){fin(null)}});
 c.on('error',function(){fin(null)});c.on('close',function(){fin(null)})})}
function ablQuickScan(){return new Promise(function(res){var peer;try{peer=new Peer(undefined,{debug:0})}catch(e){return res({rooms:[],total:0,best:null,free:null})}
 var done=false;var t=setTimeout(function(){if(done)return;done=true;try{peer.destroy()}catch(e){};res({rooms:[],total:0,best:null,free:null})},9000);
 peer.on('open',async function(){var codes=[];for(var i=0;i<12;i++)codes.push('abt-mystery8-'+'PUBMM8'+String.fromCharCode(65+i)+'X');
   var rooms=[];var got=await Promise.all(codes.map(function(c){return ablProbeRoom(peer,c)}));
   got.forEach(function(g,i){if(g)rooms.push(g)});
   if(done)return;done=true;clearTimeout(t);try{peer.destroy()}catch(e){}
   var best=null,total=0;rooms.forEach(function(r){if(r.open&&r.count>0){total+=r.count;if(!best||r.count>best.count)best=r}});
   var free=null;for(var i=0;i<codes.length;i++){var code=codes[i].replace('abt-mystery8-','');var seen=rooms.some(function(r){return r.code===code});if(!seen){free=code;break}}
   res({rooms:rooms,total:total,best:best,free:free})});
 peer.on('error',function(){if(done)return;done=true;clearTimeout(t);try{peer.destroy()}catch(e){};res({rooms:[],total:0,best:null,free:null})})})}
var ablOnline=null;
function ablPaintQuick(){
  var c=document.getElementById('ablQuickCnt');if(!c)return;
  c.textContent=ablOnline===null?'بندوّر على اللاعبين...':(ablOnline===0?'مفيش حد أونلاين دلوقتي — ادخل وهتلاقي اللعبة جاهزة':ablOnline+' لاعب أونلاين دلوقتي');
}
function ablRefreshQuick(){ablQuickScan().then(function(r){ablOnline=r.total;ablPaintQuick();ablQuickCache=r})}
var ablQuickCache=null;
function ablQuickPlay(){
  var btn=document.getElementById('ablQuickBtn');if(btn){btn.disabled=true;btn.textContent='بندخل...'}
  var go=function(r){
    if(r&&r.best){try{document.getElementById('mmCode').value=r.best.code;mmOpen(false);return}catch(e){}}
    if(r&&r.free){try{mmPublicChoice=r.free;mmSelectedMap='courtyard';mmOpen(true);return}catch(e){}}
    try{mmFindPublic()}catch(e){}
  };
  (ablQuickCache?Promise.resolve(ablQuickCache):ablQuickScan()).then(function(r){ablQuickCache=r;ablOnline=r.total;ablPaintQuick();go(r);
    setTimeout(function(){
      if(btn){btn.disabled=false;btn.textContent='▶ العب دلوقتي'}
      try{var solo=document.getElementById('mmSolo');var t=document.body.innerText||'';if(solo&&/محتاجين ٢|Need at least 2/.test(t)){solo.click()}}catch(e){}
    },4500)});
}
function ablQuickCard(){
  if(document.getElementById('ablQuick'))return;
  var h=document.querySelector('#worldDash .world-main')||document.querySelector('#worldDash')||document.getElementById('home');if(!h)return;
  var d=document.createElement('div');d.id='ablQuick';
  d.style.cssText='margin:0 0 14px;padding:12px;border-radius:16px;background:linear-gradient(160deg,#1d3b2c,#16261f);border:1px solid #2f5b45;text-align:center';
  d.innerHTML='<button id="ablQuickBtn" style="width:100%;min-height:52px;font-size:17px;font-weight:700;border-radius:12px;background:#2f7a5c;color:#fff;border:1px solid #9fe6c4">▶ العب دلوقتي</button>'+
              '<div id="ablQuickCnt" style="margin-top:8px;font-size:13px;color:#9fe6c4">بندوّر على اللاعبين...</div>';
  h.insertBefore(d,h.firstChild);
  document.getElementById('ablQuickBtn').onclick=ablQuickPlay;
  ablPaintQuick();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(function(){ablQuickCard();ablRefreshQuick();setInterval(function(){if(document.getElementById('home')&&!document.getElementById('home').hidden)ablRefreshQuick()},90000)},2500)});
else setTimeout(function(){ablQuickCard();ablRefreshQuick()},2500);
