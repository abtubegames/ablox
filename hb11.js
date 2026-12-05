/* Ablox v11.1 - play heartbeat for the admin app.
   While the app is open and the player is logged in, this sends abt_heartbeat(p_token,p_act)
   about once a minute so the server can record last_seen, sessions and play minutes.
   It never touches Abox: the coin tick stays in abox.js.
   p_act = seconds with real touch/key input in the last minute, so an idle phone sends 0. */
(function(){
  var URL_='https://zhnuyxompywksecthixe.supabase.co/rest/v1/rpc/',
      KEY_='sb_publishable_wRcg6js8SzolbTLVR6eLgg_9en2fOhL',
      TK='abt_acct_token', PK='abt_play1';
  var lastInput=Date.now(), act=new Set(), lastBeat=0, busy=false;
  function now(){return Date.now()}
  function tok(){try{return localStorage.getItem(TK)}catch(e){return null}}
  function vis(){return document.visibilityState==='visible'}
  function mark(){lastInput=now();act.add(Math.floor(now()/1000))}
  ['pointerdown','keydown','touchstart','touchmove','pointermove'].forEach(function(ev){
    try{addEventListener(ev,mark,{passive:true,capture:true})}catch(e){}
  });
  function actSec(){
    var n=Math.floor(now()/1000),c=0;
    act.forEach(function(t){if(n-t<=60)c++;else act.delete(t)});
    return Math.min(c,60);
  }
  function day(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function today(){
    var o={d:day(),s:0};
    try{var v=JSON.parse(localStorage.getItem(PK)||'null');if(v&&v.d===o.d&&typeof v.s==='number'&&v.s>=0&&v.s<86400)o.s=v.s}catch(e){}
    return o;
  }
  function addSec(n){
    var t=today();t.s+=n;
    try{localStorage.setItem(PK,JSON.stringify(t))}catch(e){}
  }
  window.abtPlayToday=function(){return Math.floor(today().s/60)};
  function beat(force){
    var t=tok();
    if(!t||!vis())return;
    if(now()-lastInput>600000)return;
    if(!force&&now()-lastBeat<55000)return;
    if(busy)return;
    lastBeat=now();busy=true;
    var ctl=null,to=null;
    try{
      if(typeof AbortController==='function'){ctl=new AbortController();to=setTimeout(function(){try{ctl.abort()}catch(e){}},12000)}
      fetch(URL_+'abt_heartbeat',{method:'POST',headers:{apikey:KEY_,'content-type':'application/json'},
        body:JSON.stringify({p_token:t,p_act:actSec()}),signal:ctl?ctl.signal:undefined})
        .then(function(r){return r.json()})
        .then(function(){busy=false})
        .catch(function(){busy=false});
    }catch(e){busy=false}
    if(to)setTimeout(function(){clearTimeout(to)},13000);
  }
  window.abtBeat=beat;
  setInterval(function(){
    if(!vis()||!tok())return;
    if(now()-lastInput<120000)addSec(5);
  },5000);
  setInterval(function(){beat(false)},60000);
  document.addEventListener('visibilitychange',function(){if(vis()){mark();beat(true)}});
  addEventListener('abt-account-change',function(){if(tok()){mark();beat(true)}else{lastBeat=0}});
  setTimeout(function(){beat(true)},4000);

  /* in-page dialog: the app's WebView has no native alert/confirm/prompt, so those do nothing */
  var css=0;
  function style(){
    if(css)return;css=1;
    var s=document.createElement('style');
    s.textContent='#abtDlg{position:fixed;inset:0;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;z-index:99999;padding:16px}'+
      '#abtDlg .bx{background:#16302a;border:2px solid #ffd24a;border-radius:14px;padding:16px;max-width:420px;width:100%;color:#eaf6ee;font:15px Tahoma,Arial,sans-serif;direction:rtl}'+
      '#abtDlg .t{white-space:pre-wrap;margin-bottom:12px;line-height:1.5}'+
      '#abtDlg .r{display:flex;gap:8px;justify-content:flex-start}'+
      '#abtDlg button{padding:10px 16px;border-radius:10px;border:0;font:700 15px Tahoma,Arial,sans-serif}'+
      '#abtDlg .ok{background:#3fae6a;color:#06200f}#abtDlg .no{background:#2d4a3d;color:#eaf6ee}';
    (document.head||document.documentElement).appendChild(s);
  }
  window.abtAsk=function(msg,okLabel,noLabel){
    return new Promise(function(res){
      style();
      var d=document.createElement('div');d.id='abtDlg';
      var bx=document.createElement('div');bx.className='bx';
      var t=document.createElement('div');t.className='t';t.textContent=String(msg==null?'':msg);
      var r=document.createElement('div');r.className='r';
      var ok=document.createElement('button');ok.className='ok';ok.textContent=okLabel||'تمام';
      var no=document.createElement('button');no.className='no';no.textContent=noLabel||'إلغاء';
      r.appendChild(ok);r.appendChild(no);bx.appendChild(t);bx.appendChild(r);d.appendChild(bx);
      function done(v){try{d.remove()}catch(e){}res(v)}
      ok.onclick=function(){done(true)};
      no.onclick=function(){done(false)};
      d.onclick=function(e){if(e.target===d)done(false)};
      (document.body||document.documentElement).appendChild(d);
      try{ok.focus()}catch(e){}
    });
  };
})();
