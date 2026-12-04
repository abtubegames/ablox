'use strict';
/* In-game text chat overlay shared by every online map. Transport is supplied by each game (host relays). Text is always set with textContent. */
(function(){
const MAXLEN=120;
function clean(t){return String(t==null?'':t).replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,MAXLEN)}
function cleanName(n){return String(n==null?'':n).replace(/[<>&"'\u0000-\u001f]/g,'').trim().slice(0,14)||'لاعب'}
function mount(host,opt){
 opt=opt||{};const root=document.createElement('div');root.className='gchat'+(opt.cls?' '+opt.cls:'');
 root.innerHTML='<div class="gchat-feed" aria-live="polite"></div><button type="button" class="gchat-btn">شات</button><div class="gchat-box" hidden><div class="gchat-log"></div><form class="gchat-form"><input maxlength="'+MAXLEN+'" placeholder="اكتب رسالة" autocomplete="off" aria-label="رسالة"><button type="submit">ابعت</button></form></div>';
 host.append(root);
 const feed=root.querySelector('.gchat-feed'),btn=root.querySelector('.gchat-btn'),box=root.querySelector('.gchat-box'),log=root.querySelector('.gchat-log'),form=root.querySelector('form'),inp=root.querySelector('input');
 let last=0,unread=0,muted=false;
 const line=(n,t,mine)=>{const d=document.createElement('div');d.className='gchat-msg'+(mine?' mine':'');const a=document.createElement('b');a.textContent=n+': ';const b=document.createElement('span');b.textContent=t;d.append(a,b);return d};
 const api={add(name,text,mine){text=clean(text);if(!text)return;name=cleanName(name);log.append(line(name,text,mine));while(log.childNodes.length>40)log.firstChild.remove();log.scrollTop=log.scrollHeight;
  if(box.hidden){const f=line(name,text,mine);feed.append(f);while(feed.childNodes.length>4)feed.firstChild.remove();setTimeout(()=>f.remove(),9000);if(!mine){unread++;btn.classList.add('unread')}}},
  destroy(){root.remove()},root};
 btn.onclick=()=>{box.hidden=!box.hidden;if(!box.hidden){unread=0;btn.classList.remove('unread');feed.replaceChildren();log.scrollTop=log.scrollHeight;setTimeout(()=>inp.focus(),50)}};
 form.onsubmit=e=>{e.preventDefault();const t=clean(inp.value);if(!t)return;const now=Date.now();if(now-last<1000)return;last=now;inp.value='';api.add(opt.name?opt.name():'أنا',t,true);try{opt.send&&opt.send(t)}catch(_){}};
 for(const ev of['pointerdown','touchstart','keydown','keyup'])root.addEventListener(ev,e=>e.stopPropagation());
 return api}
window.GameChat={mount,clean,cleanName,MAXLEN};
})();
