/* Ablox v11.3 - map loading screen.
   Covers the jump into a map with that map's picture so the map can build behind it.
   abtLoad.show(img,title) then abtLoad.hideWhenReady() once the map is starting. */
(function(){
  var DEF='map-base.png';
  var ov=null,imEl=null,tEl=null,shownAt=0,capT=null,pollT=null,gone=true;
  function css(){
    if(document.getElementById('abtLoadCss'))return;
    var s=document.createElement('style');s.id='abtLoadCss';
    s.textContent='@keyframes abtSpin{to{transform:rotate(360deg)}}'+
      '#abtLoadOv{position:fixed;inset:0;z-index:99980;background:#08150f;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .22s ease}'+
      '#abtLoadOv.on{opacity:1}'+
      '#abtLoadOv img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}'+
      '#abtLoadOv .sc{position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,16,11,.6),rgba(4,16,11,.45) 45%,rgba(4,16,11,.85))}'+
      '#abtLoadOv .bx{position:relative;display:flex;flex-direction:column;align-items:center;gap:14px;padding:20px 26px;background:rgba(6,20,14,.72);border:1px solid rgba(159,216,184,.25);border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.45)}'+
      '#abtLoadOv .sp{width:36px;height:36px;border-radius:50%;border:3px solid rgba(255,255,255,.22);border-top-color:#3fae6a;animation:abtSpin .85s linear infinite}'+
      '#abtLoadOv .tt{color:#eaf6ee;font:700 20px Tahoma,Arial,sans-serif;text-align:center;max-width:72vw;text-shadow:0 2px 10px rgba(0,0,0,.85)}'+
      '#abtLoadOv .wm{position:absolute;bottom:12px;left:0;right:0;text-align:center;color:#9fd8b8;font:600 12px Tahoma,Arial,sans-serif;letter-spacing:2px;opacity:.8}';
    (document.head||document.documentElement).appendChild(s);
  }
  function build(){
    if(ov)return ov;
    css();
    var d=document.createElement('div');d.id='abtLoadOv';
    var im=document.createElement('img');im.alt='';
    var sc=document.createElement('div');sc.className='sc';
    var bx=document.createElement('div');bx.className='bx';
    var sp=document.createElement('div');sp.className='sp';
    var tt=document.createElement('div');tt.className='tt';
    var wm=document.createElement('div');wm.className='wm';wm.textContent='ABLOX';
    bx.append(sp,tt);d.append(im,sc,bx,wm);
    im.onerror=function(){if(im.src.indexOf(DEF)<0){im.src=DEF}};
    (document.body||document.documentElement).appendChild(d);
    ov=d;imEl=im;tEl=tt;return d;
  }
  function stopTimers(){if(capT){clearTimeout(capT);capT=null}if(pollT){clearTimeout(pollT);pollT=null}}
  function show(img,title){
    try{
      build();stopTimers();
      imEl.src=img||DEF;
      tEl.textContent=title?String(title).slice(0,60):'';
      tEl.style.display=title?'block':'none';
      ov.style.display='flex';
      void ov.offsetWidth;
      ov.classList.add('on');
      shownAt=Date.now();gone=false;
      capT=setTimeout(function(){hide()},5000);
    }catch(e){}
  }
  function hide(){
    try{
      stopTimers();
      if(!ov||gone)return;
      gone=true;
      ov.classList.remove('on');
      setTimeout(function(){try{if(ov&&gone)ov.style.display='none'}catch(e){}},260);
    }catch(e){}
  }
  function gameCanvas(){
    try{
      for(var c of document.querySelectorAll('canvas')){
        if(c.closest('#wardrobePreview,.abx-th,#abxPrev'))continue;
        var r=c.getBoundingClientRect();
        if(r.width>=200&&r.height>=150&&c.offsetParent!==null)return true;
      }
    }catch(e){}
    return false;
  }
  function hideWhenReady(){
    try{
      if(!ov||gone)return;
      var minMs=750;
      var tick=function(){
        if(gone)return;
        var waited=Date.now()-shownAt;
        if(waited<minMs){pollT=setTimeout(tick,120);return}
        if(gameCanvas()||waited>5000){hide();return}
        pollT=setTimeout(tick,120);
      };
      pollT=setTimeout(tick,120);
    }catch(e){}
  }
  window.abtLoad={show:show,hide:hide,hideWhenReady:hideWhenReady,def:DEF};
})();
