'use strict';
/* Friends by account name: search, send request, recipient accepts. Uses the Ablox account service; presence/joining still run over the existing peer links. */
(function(){
const URL_='https://zhnuyxompywksecthixe.supabase.co/rest/v1/rpc/',KEY_='sb_publishable_wRcg6js8SzolbTLVR6eLgg_9en2fOhL',MK='abt_friend_users';
const ERR={bad_query:'اكتب ٣ حروف على الأقل من الاسم (حروف أو أرقام أو _).',not_found:'مفيش حساب بالاسم ده.',self:'ده حسابك انت.',limit:'عندك طلبات وأصحاب كتير.',rate_limited:'محاولات كتير. استنى شوية.',no_session:'سجل دخول الأول.',net:'تعذر الاتصال بالخدمة. جرب تاني.'};
async function rpc(fn,args){const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),12000);try{const r=await fetch(URL_+fn,{method:'POST',headers:{apikey:KEY_,'content-type':'application/json'},body:JSON.stringify(args),signal:ctl.signal});if(!r.ok)return{ok:false,error:'net'};return await r.json()}catch(e){return{ok:false,error:'net'}}finally{clearTimeout(t)}}
const tok=()=>{try{return window.ablox_account&&ablox_account.token()||''}catch(e){return''}};
const getMap=()=>{try{const m=JSON.parse(localStorage.getItem(MK)||'{}');return m&&typeof m==='object'?m:{}}catch(e){return{}}};
let S={friends:[],incoming:[],outgoing:[]},results=[],msg='',query='',loaded=false;
async function sync(){const t=tok();if(!t){loaded=false;S={friends:[],incoming:[],outgoing:[]};return friendRender()}
 const r=await rpc('abt_friends',{p_token:t,p_code:friendCode});if(!r||!r.ok)return;S=r;loaded=true;const m=getMap();let changed=false;const live=new Set();
 for(const f of r.friends){if(!/^[A-Z2-9]{10}$/.test(f.code||'')||f.code===friendCode)continue;live.add(f.code);m[f.code]=f.username;if(!friendList.some(x=>x.code===f.code)&&friendList.length<20){friendList.push({code:f.code,info:infoSafe({name:f.username,color:'#7dea80',avatar:0})});changed=true}}
 for(const code of Object.keys(m))if(!live.has(code)){const had=friendList.length;friendList=friendList.filter(x=>x.code!==code);delete m[code];if(friendList.length!==had){changed=true;friendOnline.delete(code);const l=friendLinks.get(code);friendLinks.delete(code);try{l&&l.close()}catch(e){}}}
 try{localStorage.setItem(MK,JSON.stringify(m))}catch(e){}
 if(changed){friendSave();for(const f of r.friends)if(/^[A-Z2-9]{10}$/.test(f.code||''))friendConnect(f.code)}friendRender()}
async function doSearch(){const q=($('fSearch').value||'').trim();query=q;msg='';if(!q){results=[];return friendRender()}msg='ببحث...';friendRender();const r=await rpc('abt_friend_search',{p_token:tok(),p_q:q});if(r&&r.ok){results=r.results;msg=results.length?'':'مفيش حساب بالاسم ده.'}else{results=[];msg=ERR[r&&r.error]||ERR.net}friendRender()}
async function request(u){msg='';const r=await rpc('abt_friend_request',{p_token:tok(),p_user:u});if(r&&r.ok){msg=r.state==='friend'?'بقيتوا أصحاب.':'اتبعت الطلب لـ '+u+'. استنى يقبله.'}else msg=ERR[r&&r.error]||ERR.net;await sync();if(query)doSearch();else friendRender()}
async function respond(u,yes){const r=await rpc('abt_friend_respond',{p_token:tok(),p_user:u,p_accept:yes});msg=r&&r.ok?(yes?'قبلت '+u+'.':'رفضت الطلب.'):(ERR[r&&r.error]||ERR.net);await sync()}
async function removeFriend(u){await rpc('abt_friend_remove',{p_token:tok(),p_user:u});await sync()}
function btn(t,fn,cls){const b=document.createElement('button');b.textContent=t;if(cls)b.className=cls;b.onclick=fn;return b}
function row(name,...bs){const r=document.createElement('div');r.className='facct-row';const n=document.createElement('b');n.textContent=name;r.append(n,...bs);return r}
function ui(){const el=document.getElementById('friendsStrip');if(!el)return;const old=document.getElementById('fAcct');const had=old&&old.querySelector('#fSearch');const val=had?old.querySelector('#fSearch').value:query,focus=had&&document.activeElement===old.querySelector('#fSearch');if(old)old.remove();
 const box=document.createElement('div');box.id='fAcct';box.className='facct';
 if(!tok()){const p=document.createElement('p');p.className='friend-empty';p.textContent='سجل دخول بحسابك (زرار "تسجيل دخول" فوق) عشان تبحث عن صحابك بالاسم وتبعتلهم طلب.';box.append(p);el.append(box);return}
 const head=document.createElement('div');head.className='facct-search';const inp=document.createElement('input');inp.id='fSearch';inp.maxLength=20;inp.dir='ltr';inp.placeholder='ابحث باسم حساب صاحبك';inp.autocapitalize='off';inp.value=val||'';inp.onkeydown=e=>{if(e.key==='Enter')doSearch()};head.append(inp,btn('بحث',doSearch));box.append(head);
 if(msg){const m=document.createElement('small');m.className='facct-msg';m.textContent=msg;box.append(m)}
 for(const r of results){const b=r.rel==='none'?btn('ابعت طلب',()=>request(r.username)):r.rel==='received'?btn('قبول',()=>respond(r.username,true)):null;const lbl=r.rel==='friend'?'صاحبك':r.rel==='sent'?'الطلب اتبعت':'';box.append(row(r.username,...(b?[b]:[]),...(lbl?[Object.assign(document.createElement('small'),{textContent:lbl})]:[]))) }
 for(const u of S.incoming||[])box.append(row(u+' عايز يضيفك. القبول بيشارك اسمك وحالة الاتصال والغرفة المفتوحة معاه.',btn('قبول',()=>respond(u,true)),btn('رفض',()=>respond(u,false),'sec')));
 for(const u of S.outgoing||[])box.append(row('طلب مبعوت لـ '+u,btn('إلغاء',()=>removeFriend(u),'sec')));
 el.append(box);if(focus){const i=document.getElementById('fSearch');i.focus();try{i.setSelectionRange(i.value.length,i.value.length)}catch(e){}}
 const m=getMap();el.querySelectorAll('.friend-remove').forEach((b,i)=>{const f=friendList[i];const u=f&&m[f.code];if(u)b.addEventListener('click',()=>{removeFriend(u)})})}
const _r=window.friendRender;window.friendRender=function(){_r();ui()};
friendRender();setTimeout(sync,1500);setInterval(sync,20000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});window.addEventListener('abt-account-change',sync);
window.ABT_FRIENDS2={sync,_state:()=>({S,results,msg})};
})();
