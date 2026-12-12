'use strict';
/* Worm UI: home card, solo start screen, HUD, touch turn buttons. No network yet. */
(function(){
const $=id=>document.getElementById(id);
const BASE=(function(){try{const sc=document.querySelector('script[src$="worm-ui.js"]');if(sc){const v=sc.getAttribute('src')||'';return v.replace(/worm-ui\.js.*$/,'')}}catch(e){}return ''})();
const app=document.createElement('div'); app.id='wormApp'; app.hidden=true; app.className='ceapp'; document.body.append(app);
let G=null;
function mount(){
  const cards=$('worldCards'); if(!cards||$('wormCard'))return;
  const d=abtGameCard({
    id:'wormCard',
    art:'<img src="'+BASE+'worm-info.png" alt="الدودة" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">',
    title:'الدودة',
    desc:'دودة بتطول كل ما تاكل · لف وكل النقط وابعد عن نفسك وعن الحيطة · فردي',
    onPlay:open,
    onInfo:function(){if(window.abtGameInfo)abtGameInfo({title:'الدودة',imgs:[],about:'دودة في حلبة مربعة. كل نقطة بتاكلها بتطوّلها. تخبط في الحيطة أو في نفسك ترجع من الأول والطول يرجع، وأحسن نتيجة بتفضل.',how:['لف بالعصا أو بالسهام أو بالأزرار على الشمال واليمين','كل النقط الصفراء عشان تطول','ابعد عن الحيطة وعن جسمك','الطول والنتيجة في الشريط اللي فوق']})},
    extra:{label:'لعب فردي · من غير نت',fn:open}
  });
  const anchor=document.getElementById('bm-forest')||[...cards.querySelectorAll('.bmcard')].pop();
  if(anchor) anchor.insertAdjacentElement('afterend',d); else cards.append(d);
}
function open(){ if(window.abtOrientation)abtOrientation('landscape'); app.hidden=false; document.body.classList.add('collect-open'); menu(); }
function menu(){
  app.innerHTML='<div class="cmenu"><button class="clink" data-a="close">‹ رجوع</button><h2>الدودة</h2>'+
   '<p>لف وكل النقط الصفراء. كل نقطة بتطوّل الدودة. تخبط في الحيطة أو في نفسك ترجع من الأول، والطول يرجع، وأحسن نتيجة بتفضل.</p>'+
   '<div class="crow"><button data-a="start">▶ ابدأ</button></div>'+
   '<small>سير فردي على الجهاز. مفيش نت ومفيش غرف في النسخة دي.</small></div>';
  app.querySelector('[data-a="start"]').onclick=start;
  app.querySelector('[data-a="close"]').onclick=close;
}
function start(){
  stop();
  app.innerHTML='<div class="cgame3"><div id="w3host" class="c3host"></div>'+
   '<div style="position:fixed;top:58px;right:12px;z-index:999;display:flex;gap:14px;align-items:center;padding:8px 14px;border-radius:14px;background:#0b1d13cc;color:#eaffea;font-weight:700;font-size:19px"><b id="wLen">الطول ٧</b><span id="wScore">النقط ٠</span><span id="wBest" style="color:#9fe6c4;font-weight:600;font-size:16px"></span></div>'+
   '<button data-a="exit" style="position:fixed;top:58px;left:12px;z-index:999;border-radius:12px;padding:10px 14px;background:#0b1d13cc;color:#bfe8cd;border:1px solid #2f5b45;font-weight:700">خروج</button>'+
   '<button id="wLeft" style="position:fixed;left:18px;bottom:22px;z-index:998;width:86px;height:86px;border-radius:50%;font-size:28px;background:#26413a;color:#e5f3e8;border:1px solid #3f8f72">↶</button>'+
   '<button id="wRight" style="position:fixed;right:18px;bottom:22px;z-index:998;width:86px;height:86px;border-radius:50%;font-size:28px;background:#26413a;color:#e5f3e8;border:1px solid #3f8f72">↷</button>'+
   '<div class="ctoast" id="wToast"></div><div class="chelp">لف بالعصا أو بالسهام · كل النقط · ابعد عن نفسك وعن الحيطة</div></div>';
  app.querySelector('[data-a="exit"]').onclick=close;
  G=new WormGame($('w3host'),{onHud:hud}); window.WORMUI_G=G;
  const hold=(el,v)=>{el.addEventListener('pointerdown',e=>{e.preventDefault();G.turnReq=v});['pointerup','pointercancel','pointerleave'].forEach(ev=>el.addEventListener(ev,()=>{G.turnReq=0}))};
  hold($('wLeft'),-1); hold($('wRight'),1);
}
function hud(st,evs){
  if(!$('wLen'))return;
  const me=st.worms[0];
  $('wLen').textContent='الطول '+me.body.length;
  $('wScore').textContent='النقط '+me.score;
  $('wBest').textContent='المركز '+st.rank+'/'+st.worms.length;
  for(const e of evs){
    if(e.id!=='me')continue;
    if(e.e==='eat')sfx('coin');
    if(e.e==='die'){sfx('hurt');toast(e.why==='bite'?'حد أكلك · رجعت من الأول':'خبطت · رجعت من الأول')}
  }
}
function sfx(n){try{if(window.Snd&&window.Snd.play)window.Snd.play(n)}catch(e){}}
let toastT=null;
function toast(m){const t=$('wToast'); if(!t)return; t.textContent=m; t.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('on'),1600)}
function stop(){ if(G){try{G.running=false;cancelAnimationFrame(G.raf)}catch(e){} G=null} }
function close(){ stop(); app.hidden=true; document.body.classList.remove('collect-open'); if(window.abtOrientation)abtOrientation('portrait') }
mount();
window.WORMUI={open:open,close:close,start:start};
})();
