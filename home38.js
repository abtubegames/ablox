'use strict';
/* Ablox v38 home: icon sidebar, game search, player pill, friends "Connections" row with what each friend is playing. Own art, Ablox green. */
(function(){
const $=id=>document.getElementById(id);
const D=$('worldDash');if(!D)return;
const URL_='https://zhnuyxompywksecthixe.supabase.co/rest/v1/rpc/',KEY_='sb_publishable_wRcg6js8SzolbTLVR6eLgg_9en2fOhL';
async function rpc(fn,a){try{const r=await fetch(URL_+fn,{method:'POST',headers:{apikey:KEY_,'content-type':'application/json'},body:JSON.stringify(a)});return r.ok?await r.json():{ok:false}}catch(e){return{ok:false}}}
const css=`
#worldDash .world-side{display:flex!important;flex-direction:column;gap:6px}
#worldDash .world-side button.ab-nav{display:flex;flex-direction:column;align-items:center;gap:2px;padding:7px 4px;font-size:11px;line-height:1.15}
#worldDash .world-side button.ab-nav i{font-style:normal;font-size:20px}@media (max-height:340px){#worldDash .world-side button.ab-nav{padding:3px 2px;min-height:0}#worldDash .world-side button.ab-nav svg{width:20px;height:20px}#worldDash .world-side button.ab-nav span{font-size:10px}#worldDash .world-side{overflow-y:auto}}
#worldDash .world-side button.ab-hide{display:none!important}
#worldDash .world-title{display:flex!important;align-items:center;gap:10px;max-height:none!important}
#worldDash .world-title>div:first-child,#worldDash #worldName{display:none!important}
#abSearchBox{position:relative;flex:1;min-width:0}#abSearch{text-transform:none!important;letter-spacing:0!important;font-size:14px!important}#abSearch::placeholder{text-transform:none;letter-spacing:0;font-size:13px}@media (max-width:480px){#abSearch{padding-left:28px;padding-right:6px}#worldDash .world-cards{grid-template-columns:repeat(2,minmax(0,1fr))!important}#abUser b{display:none}}
#abSearch{width:100%;padding:9px 12px 9px 34px;border-radius:12px;border:1px solid #2c8a4f;background:#0c1f15;color:#fff;font-size:15px}
#abSearchBox:before{content:'🔍';position:absolute;left:10px;top:50%;transform:translateY(-50%);font-size:14px;opacity:.8}
#abSearchRes{position:absolute;top:100%;left:0;right:0;z-index:50;background:#0e2318;border:1px solid #2c8a4f;border-radius:12px;margin-top:4px;max-height:50vh;overflow:auto;box-shadow:0 8px 24px #000a}
#abSearchRes .r{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid #1d3a2a;cursor:pointer}
#abSearchRes .r small{color:#9fd0b1}
#abSearchRes .r b{font-size:14px}
#abUser{display:flex;align-items:center;gap:8px;background:#0c1f15;border:1px solid #2c8a4f;border-radius:999px;padding:3px 12px 3px 4px;color:#fff;cursor:pointer;max-width:42%}
#abUser .av{width:34px;height:34px;border-radius:50%;overflow:hidden;background:#17402a;flex:none}
#abUser .av svg{width:100%;height:100%}
#abUser b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#abConn{margin:6px 0 4px}
#abConn h2{margin:0 0 6px;font-size:16px;display:flex;align-items:center;gap:8px}
#abConn h2 em{font-style:normal;font-size:13px;color:#9fd0b1}
#abConnRow{display:flex;gap:12px;overflow-x:auto;padding:4px 2px 8px;scrollbar-width:none}
#abConnRow::-webkit-scrollbar{display:none}
.abc{flex:none;width:68px;text-align:center;cursor:pointer;color:#fff}
.abc .c{position:relative;width:60px;height:60px;border-radius:50%;background:#17402a;margin:0 auto 4px;display:flex;align-items:center;justify-content:center}
.abc .c svg{width:100%;height:100%;border-radius:50%}
.abc .c.plus{background:#1d3a2a;border:2px dashed #3aa56a;font-size:30px;color:#8fe0b0}
.abc .c .dot{position:absolute;right:-1px;bottom:1px;width:14px;height:14px;border-radius:50%;background:#35d07a;border:2px solid #0c1414}
.abc .c .bd{position:absolute;left:-4px;top:-4px;min-width:20px;height:20px;border-radius:10px;background:#e04a4a;font-size:12px;line-height:20px}
.abc b{display:block;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.abc small{display:block;font-size:10.5px;color:#9fd0b1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.abc.off{opacity:.55}
#abSheet{position:fixed;inset:0;z-index:99000;background:#000a;display:flex;align-items:flex-end;justify-content:center}
#abSheet .s{background:#0e2318;border:1px solid #2c8a4f;border-radius:18px 18px 0 0;width:min(100%,460px);padding:16px;display:flex;flex-direction:column;gap:10px;text-align:center;color:#fff}
#abSheet .s .av{width:72px;height:72px;margin:0 auto;border-radius:50%;overflow:hidden}
#abSheet .s .av svg{width:100%;height:100%}
@media (max-height:480px){#abSheet{align-items:center}#abSheet .s{border-radius:18px;max-height:94vh;overflow:auto;padding:10px;gap:6px}#abSheet .s .av{width:44px;height:44px}#abSheet button{padding:8px;font-size:14px}}#abSheet .s{max-height:94vh;overflow:auto}#abSheet button{padding:12px;border-radius:12px;border:0;background:#7ee2a0;color:#06240f;font-weight:700;font-size:16px}
#abSheet button.sec{background:#1d3a2a;color:#fff}
#abAdd{display:none}#abAdd.open{display:block;margin-bottom:6px}
#abMore{position:fixed;z-index:99000;background:#0e2318;border:1px solid #2c8a4f;border-radius:12px;padding:6px;display:flex;flex-direction:column;gap:4px;min-width:150px}
#abMore button{background:#1d3a2a;color:#fff;border:0;border-radius:8px;padding:10px;font-size:14px}
`;
const st=document.createElement('style');st.textContent=css;document.head.append(st);
/* ---- game index: built-in maps + the original game cards ---- */
function maps(){const M=window.ABLOX_MAPS||{};return Object.keys(M).map(id=>({id,title:M[id].title||id,desc:M[id].desc||'',kind:'ماب جاهز',go:()=>window.ablBuiltinPlay(id)}))}
function cards(){return [...document.querySelectorAll('#worldCards .world-map')].filter(c=>!c.classList.contains('pubcard')).map(c=>{const b=c.querySelector('.wplay')||c.querySelector('button');return{id:c.id,title:(c.querySelector('h3')||{}).textContent||'',desc:(c.querySelector('p')||{}).textContent||'',kind:'لعبة أصلية',go:()=>b&&b.click()}})}
function setCur(id,title){window.ablCur={id,title};bcast()}
const bp=window.ablBuiltinPlay;if(typeof bp==='function')window.ablBuiltinPlay=function(id){const M=window.ABLOX_MAPS||{};setCur(id,(M[id]&&M[id].title)||id);return bp.apply(this,arguments)};
/* ---- sidebar ---- */
const side=D.querySelector('.world-side');
function nav(id,ic,tx,fn){let b=$(id);if(!b){b=document.createElement('button');b.id=id}b.className='ab-nav';b.innerHTML='<i>'+ic+'</i><span>'+tx+'</span>';b.onclick=fn;side.append(b);return b}
['worldAcct','worldSettings','worldLegacy'].forEach(i=>{const b=$(i);if(b)b.classList.add('ab-hide')});
nav('worldHome','<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>','الرئيسية',()=>screen('home'));
const homeB=$('worldHome');side.append(homeB);
nav('worldCharts','<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>','الترتيب',charts);
nav('worldSkin','<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="6" r="3"/><path d="M12 9v6M7 11h10M9 21l3-6 3 6"/></svg>','الشخصية',$('worldSkin').onclick);
nav('worldParty','<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M15 15c3 0 6 1.5 6 5"/></svg>','حفلة',()=>$('worldJoin').click());
nav('worldMore','<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>','المزيد',e=>more(e.currentTarget));
function more(btn){let m=$('abMore');if(m){m.remove();return}m=document.createElement('div');m.id='abMore';const r=btn.getBoundingClientRect();m.style.top=Math.max(8,Math.min(r.top,innerHeight-190))+'px';m.style.left=(r.right+6)+'px';
 for(const[t,id]of[['الحساب','worldAcct'],['الإعدادات','worldSettings'],['الألعاب الأصلية','worldLegacy']]){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{m.remove();$(id).click()};m.append(b)}
 document.body.append(m);setTimeout(()=>document.addEventListener('pointerdown',function f(e){if(!m.contains(e.target)){m.remove();document.removeEventListener('pointerdown',f,true)}},true),0)}
/* ---- header: search + player pill ---- */
const hd=D.querySelector('.world-title');
const sb=document.createElement('div');sb.id='abSearchBox';sb.innerHTML='<input id="abSearch" type="search" placeholder="ابحث عن لعبة" autocomplete="off" aria-label="ابحث عن لعبة"><div id="abSearchRes" hidden></div>';
const up=document.createElement('div');up.id='abUser';
function pill(){try{up.innerHTML='<div class="av"></div><b></b>';up.querySelector('.av').innerHTML=avatarSvg(profileData.avatar||0,profileData.color||'#7dea80');up.querySelector('b').textContent=profileData.name||'لاعب'}catch(e){}}
pill();up.onclick=()=>$('worldSkin').click();hd.append(sb,up);window.addEventListener('abt-account-change',pill);setInterval(pill,4000);
const inp=$('abSearch'),res=$('abSearchRes');let tm=0,seq=0;
function row(g){const r=document.createElement('div');r.className='r';const l=document.createElement('div');const b=document.createElement('b');b.textContent=g.title;const s=document.createElement('small');s.textContent=g.kind+(g.extra?' · '+g.extra:'');l.append(b,document.createElement('br'),s);const p=document.createElement('span');p.textContent='▶';r.append(l,p);r.onclick=()=>{res.hidden=true;inp.value='';g.go()};return r}
async function search(){const q=inp.value.trim().toLowerCase();const my=++seq;if(!q){res.hidden=true;return}
 const loc=maps().concat(cards()).filter(g=>(g.title+' '+g.desc+' '+(window.abtTr?abtTr(g.title)+' '+abtTr(g.desc):'')).toLowerCase().includes(q)).slice(0,8);
 res.textContent='';loc.forEach(g=>res.append(row(g)));res.hidden=false;
 if(q.length>=2){const r=await rpc('abt_game_list',{p_q:q,p_sort:'top'});if(my!==seq)return;if(r&&r.ok)for(const g of r.games.slice(0,6))res.append(row({title:g.title,kind:'لعبة من الناس',extra:g.author+' · '+g.plays+' ▶',go:()=>window.st2PlayPub&&window.st2PlayPub(g.id)}))}
 if(!res.children.length){const e=document.createElement('div');e.className='r';e.textContent='مفيش نتيجة';res.append(e)}}
inp.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(search,250)});
document.addEventListener('pointerdown',e=>{if(!sb.contains(e.target))res.hidden=true},true);
/* ---- charts ---- */
async function charts(){screen('solo');const s=$('solo');s.innerHTML='<div class="topline"><h2>الترتيب</h2><button id="abChBack">رجوع</button></div><h3>الأكثر لعبًا من ألعاب الناس</h3><div id="abChPub" class="status">بحمّل...</div><h3>مابات جاهزة</h3><div id="abChMaps"></div>';$('abChBack').onclick=()=>screen('home');
 const box=$('abChMaps');const mk=(g,n)=>{const r=document.createElement('button');r.className='secondary';r.style.cssText='display:block;width:100%;text-align:right;margin:4px 0';r.textContent=(n?n+'. ':'')+g.title+(g.extra?' · '+g.extra:'');r.onclick=g.go;return r};
 maps().sort((a,b)=>a.title.localeCompare(b.title,'ar')).forEach(g=>box.append(mk(g)));
 const r=await rpc('abt_game_list',{p_q:null,p_sort:'top'});const pb=$('abChPub');if(!pb)return;pb.textContent='';if(r&&r.ok&&r.games.length)r.games.slice(0,10).forEach((g,i)=>pb.append(mk({title:g.title,extra:g.author+' · '+g.plays+' ▶',go:()=>window.st2PlayPub&&window.st2PlayPub(g.id)},i+1)));else pb.textContent='مفيش ألعاب منشورة لسه.'}
/* ---- connections row ---- */
const strip=$('friendsStrip');
const conn=document.createElement('div');conn.id='abConn';conn.innerHTML='<h2>الأصحاب <em id="abConnN"></em></h2><div id="abConnRow"></div>';
strip.parentNode.insertBefore(conn,strip);strip.id='friendsStrip';strip.classList.add('open');
const addBox=document.createElement('div');addBox.id='abAdd';strip.parentNode.insertBefore(addBox,strip);addBox.append(strip);
function statusOf(o){if(!o)return'غير متصل';if(o.game)return o.game;if(o.playing)return'داخل جولة';if(o.room)return'غرفة مفتوحة '+o.count+'/8';return'متصل'}
function sheet(f,o){let m=$('abSheet');if(m)m.remove();m=document.createElement('div');m.id='abSheet';const s=document.createElement('div');s.className='s';const info=o&&o.info||f.info;
 const av=document.createElement('div');av.className='av';av.innerHTML=avatarSvg(info.avatar||0,info.color||'#7dea80');const n=document.createElement('b');n.textContent=info.name;n.style.fontSize='18px';const t=document.createElement('small');t.textContent=statusOf(o);t.style.color='#9fd0b1';s.append(av,n,t);
 if(o&&o.room&&o.count<8){const b=document.createElement('button');b.textContent='انضم لغرفته';b.onclick=()=>{m.remove();mmSelectedMap=o.map;mmApplyMap(o.map);$('mmCode').value=o.room;$('mmJoin').click()};s.append(b)}
 const M=window.ABLOX_MAPS||{};if(o&&o.gid&&M[o.gid]){const b=document.createElement('button');b.innerHTML='<span>العب</span> <span></span>';b.lastChild.textContent=M[o.gid].title;b.onclick=()=>{m.remove();window.ablBuiltinPlay(o.gid)};s.append(b);const nt=document.createElement('small');nt.textContent='بيفتح نفس الماب عندك. الدخول لنفس الغرفة متاح لغرف مردر ميستري بس.';nt.style.cssText='font-size:11px;color:#9fd0b1';s.append(nt)}
 const c=document.createElement('button');c.className='sec';c.textContent='إغلاق';c.onclick=()=>m.remove();s.append(c);m.append(s);m.onclick=e=>{if(e.target===m)m.remove()};document.body.append(m)}
function render(){const row=$('abConnRow');if(!row)return;row.textContent='';
 const plus=document.createElement('div');plus.className='abc';plus.innerHTML='<div class="c plus">＋</div><b>إضافة</b><small>صاحب جديد</small>';plus.onclick=()=>{addBox.classList.toggle('open');if(addBox.classList.contains('open'))addBox.scrollIntoView({block:'nearest'})};row.append(plus);
 const inc=(friendPending||[]).filter(p=>!p.outgoing).length;
 const list=(friendList||[]).slice().sort((a,b)=>(friendOnline.has(b.code)?1:0)-(friendOnline.has(a.code)?1:0));
 for(const f of list){const o=friendOnline.get(f.code),info=(o&&o.info)||f.info;const d=document.createElement('div');d.className='abc'+(o?'':' off');
  const c=document.createElement('div');c.className='c';c.innerHTML=avatarSvg(info.avatar||0,info.color||'#7dea80')+(o?'<span class="dot"></span>':'');const nm=document.createElement('b');nm.textContent=info.name;const sm=document.createElement('small');sm.textContent=statusOf(o);d.append(c,nm,sm);d.onclick=()=>sheet(f,o);row.append(d)}
 $('abConnN').textContent='('+list.length+')'+(inc?' · '+inc+' طلب':'');
 if(inc&&!addBox.classList.contains('open'))addBox.classList.add('open')}
const fr=window.friendRender;if(typeof fr==='function'){window.friendRender=function(){fr.apply(this,arguments);try{render()}catch(e){}}}
render();setInterval(render,5000);
/* ---- presence broadcast of the current game ---- */
function bcast(){try{for(const[c,l]of friendLinks)if(l&&l.open&&friendList.some(f=>f.code===c))friendSend(l,friendPresence())}catch(e){}}
const sc=window.screen_;const s0=screen;screen=function(id){s0.apply(this,arguments);if(id==='home'&&window.ablCur){window.ablCur=null;bcast()}};
const pp=window.st2PlayPub;if(typeof pp==='function')window.st2PlayPub=function(id,btn){setCur('pub-'+id,'لعبة من الناس');return pp.apply(this,arguments)};
})();
;document.addEventListener('pointerdown',e=>{const m=document.getElementById('abMore');if(m&&!m.contains(e.target)&&!e.target.closest('#worldMore'))m.remove()},true);
