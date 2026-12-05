'use strict';
/* Ablox v29: Abox currency (earned by playing), clothes/accessories maker + market. Own generic designs, no uploaded images. */
(function(){
const URL_='https://zhnuyxompywksecthixe.supabase.co/rest/v1/rpc/',KEY_='sb_publishable_wRcg6js8SzolbTLVR6eLgg_9en2fOhL';
const RE=/^[spa]\|#[0-9a-f]{6}\|#[0-9a-f]{6}\|[0-5]\|[0-7]$/i;
const FLD={s:'cs',p:'cp',a:'ca'};
const okSpec=(v,k)=>typeof v==='string'&&RE.test(v)&&(!k||v[0]===k);
const parse=v=>{const a=v.split('|');return{k:a[0],c1:a[1],c2:a[2],p:+a[3],b:+a[4]}};
const tok=()=>{try{return window.ablox_account&&window.ablox_account.token()||''}catch(e){return''}};
async function rpc(fn,args){const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),12000);try{const r=await fetch(URL_+fn,{method:'POST',headers:{apikey:KEY_,'content-type':'application/json'},body:JSON.stringify(args),signal:ctl.signal});if(!r.ok)return{ok:false,error:'net'};return await r.json()}catch(e){return{ok:false,error:'net'}}finally{clearTimeout(t)}}
const call=(fn,a)=>{const t=tok();if(!t)return Promise.resolve({ok:false,error:'no_session'});return rpc(fn,Object.assign({p_token:t},a||{})).then(r=>{if(r&&r.ok===false&&r.error==='no_session'){S.bal=null}return r})};
const S={bal:null,secs:0,today:0,cap:60};
const ERR={no_session:'سجّل دخول بحسابك الأول.',net:'مفيش نت، جرّب تاني.',bad_name:'الاسم مش مسموح، غيّره.',bad_price:'السعر من ٠ لـ ٥٠٠.',bad_spec:'التصميم فيه مشكلة.',too_many:'وصلت أقصى عدد (١٥ قطعة).',daily_limit:'أقصى ٣ قطع في اليوم، كمل بكرة.',no_abox:'الأبوكس مش كفاية.',owned:'انت معاك القطعة دي.',not_found:'القطعة مش موجودة.'};
const em=e=>ERR[e]||'حصلت مشكلة، جرّب تاني.';
function setBal(r){if(r&&r.ok&&typeof r.abox==='number'){S.bal=r.abox;if(r.secs!=null)S.secs=r.secs;if(r.today!=null)S.today=r.today;if(r.cap)S.cap=r.cap;pills()}}
function pills(){document.querySelectorAll('.abx-bal').forEach(e=>e.textContent=S.bal==null?'—':S.bal);const w=document.getElementById('wallet');if(w&&S.bal!=null&&!/أبوكس/.test(w.textContent))w.textContent+=' · أبوكس: '+S.bal}
window.AboxState=S;
/* ---------- drawing ---------- */
const cache=new Map();
function drawTex(c,sp,W,H){const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle=sp.c1;x.fillRect(0,0,W,H);x.fillStyle=sp.c2;
 if(sp.p===1){for(let y=H*.1;y<H;y+=H*.25)x.fillRect(0,y,W,H*.12)}
 else if(sp.p===2){for(let j=0;j<4;j++)for(let i=0;i<4;i++){x.beginPath();x.arc((i+(j%2?.75:.25))*W/4,(j+.5)*H/4,W*.06,0,7);x.fill()}}
 else if(sp.p===3){const n=6;for(let j=0;j<n;j++)for(let i=0;i<n;i++)if((i+j)%2)x.fillRect(i*W/n,j*H/n,W/n,H/n)}
 else if(sp.p===4){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,sp.c1);g.addColorStop(1,sp.c2);x.fillStyle=g;x.fillRect(0,0,W,H)}
 else if(sp.p===5){x.strokeStyle=sp.c2;x.lineWidth=W*.06;for(let y=H*.15;y<H;y+=H*.28){x.beginPath();for(let i=0;i<=8;i++){const px=i*W/8,py=y+(i%2?H*.07:-H*.07);i?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()}}
 if(sp.k!=='a'&&sp.b>0)badge(x,sp.b,W*.5,H*.42,W*.17,sp)}
function badge(x,b,cx,cy,r,sp){x.save();x.translate(cx,cy);x.fillStyle='#ffffff';x.strokeStyle='#000000';x.lineWidth=Math.max(1,r*.18);x.beginPath();
 if(b===1){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;x.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}x.closePath()}
 else if(b===2){x.moveTo(0,r*.9);x.bezierCurveTo(-r*1.4,r*.1,-r*.7,-r*1.0,0,-r*.3);x.bezierCurveTo(r*.7,-r*1.0,r*1.4,r*.1,0,r*.9)}
 else if(b===3){x.moveTo(r*.2,-r);x.lineTo(-r*.6,r*.15);x.lineTo(-r*.05,r*.15);x.lineTo(-r*.25,r);x.lineTo(r*.6,-r*.2);x.lineTo(r*.05,-r*.2);x.closePath()}
 else if(b===4){x.arc(0,0,r*.8,0,7)}
 else if(b===5){x.moveTo(0,-r);x.lineTo(r*.8,0);x.lineTo(0,r);x.lineTo(-r*.8,0);x.closePath()}
 else if(b===6){x.arc(0,0,r,.5,6.0);x.arc(r*.35,-r*.1,r*.75,5.6,.8,true);x.closePath()}
 else if(b===7){x.moveTo(-r,r*.7);x.lineTo(-r,-r*.5);x.lineTo(-r*.5,0);x.lineTo(0,-r*.8);x.lineTo(r*.5,0);x.lineTo(r,-r*.5);x.lineTo(r,r*.7);x.closePath()}
 x.fill();x.stroke();x.restore()}
function tex(spec){let t=cache.get(spec);if(t)return t;const c=document.createElement('canvas');c.width=c.height=64;drawTex(c,parse(spec),64,64);t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;cache.set(spec,t);return t}
function accIcon(c,sp,S_){const x=c.getContext('2d');const W=S_,k=W/64;x.clearRect(0,0,W,W);x.fillStyle=sp.c1;x.strokeStyle='#000';x.lineWidth=2*k;const f=()=>{x.fill();x.stroke()};x.beginPath();
 if(sp.p===0){x.moveTo(10*k,48*k);x.lineTo(10*k,22*k);x.lineTo(22*k,34*k);x.lineTo(32*k,16*k);x.lineTo(42*k,34*k);x.lineTo(54*k,22*k);x.lineTo(54*k,48*k);x.closePath();f();x.fillStyle=sp.c2;x.beginPath();x.arc(32*k,40*k,4*k,0,7);x.fill()}
 else if(sp.p===1){x.arc(32*k,42*k,22*k,Math.PI,0);x.closePath();f();x.fillStyle=sp.c2;x.beginPath();x.arc(32*k,16*k,6*k,0,7);x.fill()}
 else if(sp.p===2){for(const s of[-1,1]){x.beginPath();x.moveTo(32*k+s*10*k,50*k);x.lineTo(32*k+s*24*k,12*k);x.lineTo(32*k+s*26*k,46*k);x.closePath();f()}}
 else if(sp.p===3){x.lineWidth=7*k;x.strokeStyle=sp.c1;x.beginPath();x.ellipse(32*k,32*k,22*k,8*k,0,0,7);x.stroke();x.lineWidth=2*k;x.strokeStyle=sp.c2;x.beginPath();x.ellipse(32*k,32*k,25*k,11*k,0,0,7);x.stroke()}
 else if(sp.p===4){for(const s of[-1,1]){x.beginPath();x.moveTo(32*k,32*k);x.lineTo(32*k+s*24*k,18*k);x.lineTo(32*k+s*24*k,46*k);x.closePath();f()}x.fillStyle=sp.c2;x.beginPath();x.arc(32*k,32*k,6*k,0,7);x.fill()}
 else{x.fillRect(29*k,18*k,6*k,32*k);x.strokeRect(29*k,18*k,6*k,32*k);x.fillStyle=sp.c2;x.beginPath();x.arc(32*k,14*k,8*k,0,7);x.fill();x.stroke()}}
function thumb(spec,sz){const c=document.createElement('canvas');c.width=c.height=sz||64;c.className='abx-th';const sp=parse(spec);if(sp.k==='a')accIcon(c,sp,c.width);else{drawTex(c,sp,c.width,c.height);if(sp.k==='p'){const x=c.getContext('2d');x.fillStyle='#182d26';x.fillRect(c.width*.46,c.height*.5,c.width*.08,c.height*.5)}}return c}
/* ---------- avatar hooks ---------- */
const box=(w,h,d,m,x,y,z)=>{const e=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);e.position.set(x,y,z);return e};
window.AboxAv={
 pre(info){if(!info)return info;const a=okSpec(info.cs,'s'),b=okSpec(info.cp,'p');if(!a&&!b)return info;const o=Object.assign({},info);if(a)o.shirt=parse(info.cs).c1;if(b)o.pants=parse(info.cp).c1;return o},
 post(g,info,d){if(!info)return;
  if(okSpec(info.cs,'s')){const m=new THREE.MeshLambertMaterial({map:tex(info.cs),transparent:false});for(const s of[1,-1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(d.tw*.98,d.th*.98),m);p.position.set(0,d.ty,s*.222);if(s<0)p.rotation.y=Math.PI;g.add(p)}}
  if(okSpec(info.cp,'p')&&!d.dress){const m=new THREE.MeshLambertMaterial({map:tex(info.cp)});for(const lp of d.legs){const p=new THREE.Mesh(new THREE.PlaneGeometry(d.lw*.96,d.ll*.96),m);p.position.set(0,-d.ll/2,d.lw*.525+.004);lp.add(p)}}
  if(okSpec(info.ca,'a')){const sp=parse(info.ca),m1=new THREE.MeshLambertMaterial({color:sp.c1}),m2=new THREE.MeshLambertMaterial({color:sp.c2,emissive:sp.c2,emissiveIntensity:.25}),k=d.k,hs=d.hs,top=d.top,t=new THREE.Group();
   if(sp.p===0){t.add(box(hs*.9,.14*k,hs*.9,m1,0,top+.08*k,0));for(const [x,z] of[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]]){const c=new THREE.Mesh(new THREE.ConeGeometry(.09*k,.3*k,4),m1);c.position.set(x*hs,top+.28*k,z*hs);t.add(c)}t.add(box(.1*k,.1*k,.05,m2,0,top+.08*k,hs*.46))}
   else if(sp.p===1){const h=new THREE.Mesh(new THREE.SphereGeometry(hs*.62,12,8,0,Math.PI*2,0,Math.PI*.5),m1);h.position.set(0,top-.18*k,0);t.add(h);const b=new THREE.Mesh(new THREE.SphereGeometry(.09*k,8,6),m2);b.position.set(0,top+.34*k,0);t.add(b)}
   else if(sp.p===2){for(const s of[-1,1]){const c=new THREE.Mesh(new THREE.ConeGeometry(.1*k,.42*k,6),m1);c.position.set(s*hs*.36,top+.2*k,0);c.rotation.z=-s*.35;t.add(c);const tip=new THREE.Mesh(new THREE.SphereGeometry(.04*k,6,5),m2);tip.position.set(s*hs*.36+s*.07*k,top+.41*k,0);t.add(tip)}}
   else if(sp.p===3){const r=new THREE.Mesh(new THREE.TorusGeometry(hs*.42,.04*k,6,18),m2);r.rotation.x=Math.PI/2;r.position.set(0,top+.34*k,0);t.add(r)}
   else if(sp.p===4){for(const s of[-1,1]){const c=new THREE.Mesh(new THREE.ConeGeometry(.16*k,.3*k,4),m1);c.rotation.z=s*Math.PI/2;c.position.set(s*.18*k,top+.12*k,0);t.add(c)}const b=new THREE.Mesh(new THREE.SphereGeometry(.08*k,8,6),m2);b.position.set(0,top+.12*k,0);t.add(b)}
   else{t.add(box(.05,.34*k,.05,m1,0,top+.2*k,0));const b=new THREE.Mesh(new THREE.SphereGeometry(.09*k,8,6),m2);b.position.set(0,top+.42*k,0);t.add(b)}
   g.add(t)}}};
/* infoSafe: other players can see custom wear (validated strings only) */
if(typeof infoSafe==='function'){const _is=infoSafe;infoSafe=function(i){const r=_is(i);if(i){for(const k of['s','p','a'])if(okSpec(i[FLD[k]],k))r[FLD[k]]=i[FLD[k]]}return r}}
const _up=typeof updateProfile==='function'?updateProfile:null;if(_up){updateProfile=function(){const r=_up.apply(this,arguments);try{pills()}catch(e){}return r}}
/* ---------- earn by playing ---------- */
let lastInput=Date.now(),lastTick=0,toastEl=null;
const actSec=new Set();['pointerdown','pointermove','keydown','touchstart','touchmove'].forEach(ev=>addEventListener(ev,()=>{lastInput=Date.now();actSec.add(Math.floor(Date.now()/1000))},{passive:true,capture:true}));function actCount(){const n=Math.floor(Date.now()/1000);let c=0;for(const t of actSec){if(n-t<=60)c++;else actSec.delete(t)}return c}
function inGame(){if(document.visibilityState!=='visible')return false;for(const c of document.querySelectorAll('canvas')){if(c.closest('#wardrobePreview,.abx-th,#abxPrev'))continue;const r=c.getBoundingClientRect();if(r.width>=200&&r.height>=150&&c.offsetParent!==null)return true}return false}
function toast(t){if(!toastEl){toastEl=document.createElement('div');toastEl.className='abx-toast';document.body.append(toastEl)}toastEl.textContent=t;toastEl.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>toastEl.classList.remove('on'),2800)}
async function tick(){if(!tok())return;const r=await call('abt_play_tick2',{p_act:actCount()});if(r&&r.ok){setBal(r);if(r.gain>0)toast('+'+r.gain+' أبوكس 🎉');if(r.gain>0)try{Snd.play('levelup')}catch(e){}}}
window.AboxTickNow=tick;
setInterval(()=>{if(!tok()||!inGame()||Date.now()-lastInput>60000)return;if(Date.now()-lastTick<58000)return;lastTick=Date.now();tick()},5000);
setTimeout(()=>{if(tok())call('abt_wallet_get').then(setBal)},1500);
/* ---------- UI (inside the wardrobe) ---------- */
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let tryBack=null;
const KN={s:'قميص',p:'بنطلون',a:'إكسسوار'};
const PAT=['سادة','خطوط','نقط','مربعات','تدرّج','زيجزاج'],APAT=['تاج','طاقية','قرون','هالة','فيونكة','هوائي'],BAD=['بدون','نجمة','قلب','برق','دايرة','معين','هلال','تاج'];
function restore(cur,make){if(tryBack){cur[tryBack.f]=tryBack.v;tryBack=null;make&&make()}}
function tryOn(cur,make,it){const f=FLD[it.kind];if(!tryBack)tryBack={f,v:cur[f]};else if(tryBack.f!==f){cur[tryBack.f]=tryBack.v;tryBack={f,v:cur[f]}}cur[f]=it.spec;make()}
function needLogin(g){g.innerHTML='<div class="abx-note">سجّل دخول بحسابك (زرار "تسجيل دخول" في الصفحة الرئيسية) عشان تكسب أبوكس وتشتري وتبيع ملابس.</div>';}
function head(g){const h=el('div','abx-head','<span>أبوكس: <b class="abx-bal">'+(S.bal==null?'—':S.bal)+'</b></span><small>٣ أبوكس كل ٥ دقايق لعب · النهارده '+S.today+'/'+S.cap+'</small>');g.append(h)}
function card(it,cur,make,sel,onSel){const c=el('button','abx-card'+(sel?' on':''));c.append(thumb(it.spec,64));c.append(el('b','',esc(it.name)));c.append(el('small','',KN[it.kind]+' · '+(it.price>0?it.price+' أبوكس':'مجاني')));c.append(el('small','',esc(it.maker||'')));c.onclick=()=>onSel(it);return c}
async function market(g,cur,make,mode,sel){g.innerHTML='';if(!tok())return needLogin(g);head(g);
 const sub=el('div','abx-sub');[['market','السوق'],['owned','ملابسي']].forEach(([m,t])=>{const b=el('button','wopt'+(m===mode?' on':''),t);b.onclick=()=>{restore(cur,make);market(g,cur,make,m)};sub.append(b)});g.append(sub);
 const list=el('div','abx-list','<div class="abx-note">ثواني...</div>');g.append(list);const bar=el('div','abx-bar');g.append(bar);
 const r=await call('abt_item_list',{p_mode:mode,p_limit:40});if(!g.isConnected)return;if(!r.ok){list.innerHTML='<div class="abx-note">'+em(r.error)+'</div>';return}
 list.innerHTML='';if(!r.items.length)list.innerHTML='<div class="abx-note">'+(mode==='owned'?'لسه معندكش قطع. اشتري من السوق أو صمّم.':'السوق فاضي، كن أول واحد ينشر!')+'</div>';
 const pick=it=>{tryOn(cur,make,it);list.querySelectorAll('.abx-card').forEach(c=>c.classList.toggle('on',c.dataset.id===it.id));bar.innerHTML='';const f=FLD[it.kind];
  bar.append(el('div','abx-info','<b>'+esc(it.name)+'</b> · '+esc(it.maker||'')+' · '+(it.price>0?it.price+' أبوكس':'مجاني')));
  const row=el('div','abx-row');
  if(it.own){const w=el('button','abx-go','لبس');w.onclick=()=>{cur[f]=it.spec;tryBack=null;make();toast('اتلبست · اضغط حفظ ورجوع');};row.append(w);const o=el('button','secondary','نزّل');o.onclick=()=>{cur[f]='';tryBack=null;make()};row.append(o)}
  else{const b=el('button','abx-go','شراء بـ '+it.price);b.onclick=async()=>{b.disabled=true;const rr=await call('abt_item_buy',{p_item:it.id});if(rr.ok){setBal(rr);it.own=true;toast('اتشتريت ✓');cur[f]=it.spec;tryBack=null;make();market(g,cur,make,mode)}else{b.disabled=false;toast(em(rr.error))}};row.append(b)}
  if(!it.mine){const rp=el('button','secondary','إبلاغ');rp.onclick=async()=>{if(!(await (window.abtAsk?abtAsk('تبلّغ عن القطعة دي؟','إبلاغ'):Promise.resolve(confirm('تبلّغ عن القطعة دي؟')))))return;const rr=await call('abt_item_report',{p_item:it.id});toast(rr.ok?'تم الإبلاغ، شكرًا':em(rr.error))};row.append(rp)}
  bar.append(row)};
 for(const it of r.items){const c=card(it,cur,make,false,pick);c.dataset.id=it.id;list.append(c)}}
function creator(g,cur,make){g.innerHTML='';if(!tok())return needLogin(g);head(g);
 const st={k:'s',c1:'#e0594a',c2:'#ffffff',p:1,b:1,name:'',price:10,pub:true};
 const spec=()=>st.k+'|'+st.c1+'|'+st.c2+'|'+st.p+'|'+(st.k==='a'?0:st.b);
 const form=el('div','abx-form');g.append(form);
 const prev=el('div','abx-prevrow');const pv=el('div','',''),note=el('small','abx-cost','');
 function draw(){form.innerHTML='';
  const kr=el('div','abx-sub');for(const k of['s','p','a']){const b=el('button','wopt'+(st.k===k?' on':''),KN[k]);b.onclick=()=>{st.k=k;if(k==='a'&&st.p>5)st.p=0;draw()};kr.append(b)}form.append(kr);
  const cr=el('div','wgrid','<label class="wcol">اللون الأول<input type="color" id="abxC1" value="'+st.c1+'"></label><label class="wcol">اللون التاني<input type="color" id="abxC2" value="'+st.c2+'"></label>');form.append(cr);
  cr.querySelector('#abxC1').oninput=e=>{st.c1=e.target.value;live()};cr.querySelector('#abxC2').oninput=e=>{st.c2=e.target.value;live()};
  const names=st.k==='a'?APAT:PAT;const pr=el('div','abx-sub');names.forEach((n,i)=>{const b=el('button','wopt'+(st.p===i?' on':''),n);b.onclick=()=>{st.p=i;pr.querySelectorAll('.wopt').forEach((x,j)=>x.classList.toggle('on',j===i));live()};pr.append(b)});form.append(el('small','','الشكل'),pr);
  if(st.k!=='a'){const br=el('div','abx-sub');BAD.forEach((n,i)=>{const b=el('button','wopt'+(st.b===i?' on':''),n);b.onclick=()=>{st.b=i;br.querySelectorAll('.wopt').forEach((x,j)=>x.classList.toggle('on',j===i));live()};br.append(b)});form.append(el('small','','الشارة'),br)}
  const nm=el('input','abx-in');nm.maxLength=20;nm.placeholder='اسم القطعة (لحد ٢٠ حرف)';nm.value=st.name;nm.oninput=()=>st.name=nm.value;form.append(nm);
  const pr2=el('label','abx-pr','السعر بالأبوكس (٠ لـ ٥٠٠) <input type="number" min="0" max="500" value="'+st.price+'">');pr2.querySelector('input').oninput=e=>st.price=Math.max(0,Math.min(500,e.target.value|0));form.append(pr2);
  const pb=el('label','abx-pr','<input type="checkbox" '+(st.pub?'checked':'')+'> انشرها في السوق');pb.querySelector('input').onchange=e=>st.pub=e.target.checked;form.append(pb);
  const go=el('button','abx-go','انشر القطعة');form.append(go);form.append(note);live();
  go.onclick=async()=>{const n=st.name.trim();if(!n)return toast('اكتب اسم للقطعة');go.disabled=true;const r=await call('abt_item_create',{p_kind:st.k,p_spec:spec(),p_name:n,p_price:st.price,p_pub:st.pub});if(r.ok){setBal(r);toast('تم! القطعة بتاعتك'+(r.fee?' (-'+r.fee+' أبوكس)':''));cur[FLD[st.k]]=spec();tryBack=null;make();st.name='';loadMine()}else{go.disabled=false;toast(r.error==='no_abox'?'محتاج '+r.need+' أبوكس':em(r.error))}}}
 function live(){const f=FLD[st.k];if(!tryBack)tryBack={f,v:cur[f]};else if(tryBack.f!==f){cur[tryBack.f]=tryBack.v;tryBack={f,v:cur[f]}}cur[f]=spec();make()}
 const mine=el('div','abx-mine');g.append(mine);
 async function loadMine(){const r=await call('abt_item_list',{p_mode:'mine',p_limit:30});if(!r.ok||!mine.isConnected)return;mine.innerHTML='<small>قطعك ('+r.items.length+'/15) · أول ٣ مجانًا، بعدين ١٠ أبوكس للقطعة · الحد ٣ قطع في اليوم</small>';
  for(const it of r.items){const row=el('div','abx-mrow');row.append(thumb(it.spec,40));row.append(el('span','',esc(it.name)+(it.hidden?' · مخفية':'')+' · '+it.sales+' مبيعات'));const pb=el('button','secondary',it.published?'اسحب':'انشر');pb.onclick=async()=>{const rr=await call('abt_item_toggle',{p_item:it.id,p_pub:!it.published,p_price:null});if(rr.ok)loadMine();else toast(em(rr.error))};row.append(pb);mine.append(row)}}
 draw();loadMine()}
window.AboxShop={owned:new Set(),loaded:false,
 price(k){const m=/^(xf|xh|xa|xo|xs|ch):(\d{1,2})$/.exec(k||'');if(!m)return null;const i=+m[2];if(i<1)return null;return({xf:15,xh:20,xa:35,xo:40,xs:25,ch:80})[m[1]]+(i%4)*5},
 has(k){return this.owned.has(k)},
 async load(){if(!tok())return false;const r=await call('abt_shop_mine');if(r&&r.ok&&Array.isArray(r.keys)){this.owned=new Set(r.keys.map(String));this.loaded=true;return true}return false},
 async buy(k){const r=await call('abt_shop_buy',{p_key:k});if(r&&r.ok){this.owned.add(k);try{Snd.play('buy')}catch(e){}if(typeof r.abox==='number')setBal({ok:true,abox:r.abox})}else if(r&&r.error==='owned')this.owned.add(k);return r},
 bal(){return S.bal},loggedIn(){return !!tok()}};
window.AboxUI={tabs:[{id:'abx_mkt',t:'🛍️ السوق'},{id:'abx_mk',t:'✂️ صمّم'}],
 render(id,g,cur,make){restore(cur,make);if(id==='abx_mkt')market(g,cur,make,'market');else creator(g,cur,make);call('abt_wallet_get').then(setBal)},
 leave(cur,make){restore(cur,make)},
 clean(cur){for(const f of['cs','cp','ca'])if(cur[f]&&!okSpec(cur[f],f==='cs'?'s':f==='cp'?'p':'a'))cur[f]=''},
 thumb,okSpec};
})();
