/* Block Studio v3 layout: round category strip, flag/stop row, stage size toggle, object panel, tidy top bar. Own code. */
(function(){
const $=id=>document.getElementById(id);
const SHAPES=[['cube','مكعب'],['ball','كرة'],['cone','مخروط'],['tower','برج']];
let sel='',tmr=0;
function objBlocks(){try{return studioWorkspace.getTopBlocks(false).filter(b=>b.type==='ab6_obj')}catch(e){return[]}}
function tint(){document.querySelectorAll('.st2 .blocklyToolboxCategory').forEach(r=>{const c=r.style.borderLeftColor||r.style.borderRightColor;if(c)r.style.setProperty('--c',c)})}
function upgrade(){
 const st=document.querySelector('.st2');if(!st||st.dataset.v3)return;st.dataset.v3='1';st.classList.add('v3');
 const bar=st.querySelector('.studio-bar');const fb=document.createElement('button');fb.id='studioForest';fb.textContent='🌲 غابة وقتال';fb.onclick=()=>window.st2ForestExample&&window.st2ForestExample();bar.appendChild(fb);
 // top bar: keep Back, title, Save; rest into a menu
 const menu=document.createElement('div');menu.id='st2Menu';menu.className='st2-menu';
 ['studioLoad','studioExample','studioForest','studioPub','studioGames'].forEach(id=>{const b=$(id);if(b)menu.appendChild(b)});
 const more=document.createElement('button');more.id='st2More';more.textContent='⋯';more.onclick=e=>{e.stopPropagation();menu.classList.toggle('show')};
 bar.appendChild(more);bar.appendChild(menu);
 document.addEventListener('click',e=>{if(!menu.contains(e.target)&&e.target!==more)menu.classList.remove('show')});
 menu.addEventListener('click',()=>menu.classList.remove('show'));
 const run=$('studioPlay');if(run)run.classList.add('st2-hidden');
 // flag / stop / size row above the stage
 const side=st.querySelector('.st2-side'),view=$('st2View'),oldRow=st.querySelector('.st2-row');
 const top=document.createElement('div');top.className='st2-top';
 top.innerHTML='<button id="st2Flag" class="st2-flag" title="🏁">⚑</button><span class="st2-sp"></span><button id="st2AiT" class="st2-sz">✨</button><button id="st2Sm" class="st2-sz" title="S">▫</button><button id="st2Lg" class="st2-sz" title="L">▭</button>';
 side.insertBefore(top,view);
 const stop=$('st2Stop');stop.classList.add('st2-stopbtn');stop.textContent='⏹';top.insertBefore(stop,$('st2Flag').nextSibling);
 $('st2Flag').onclick=()=>{const r=$('studioPlay');if(r)r.click()};
 const setSz=w=>{st.classList.toggle('wide',w);setTimeout(()=>{try{pvSize();Blockly.svgResize(studioWorkspace)}catch(e){}},60)};
 $('st2AiT').onclick=()=>st.classList.toggle('aiopen');$('st2Sm').onclick=()=>setSz(false);$('st2Lg').onclick=()=>setSz(true);
 const big=$('st2Big');big.classList.add('st2-sz');big.textContent='⤢';top.appendChild(big);
 const objb=$('studioObj');
 // object panel
 const p=document.createElement('div');p.id='st2Sprites';p.className='st2-sprites';
 p.innerHTML='<div class="st2-spinfo" id="st2SpInfo"></div><div class="st2-sprow" id="st2SpRow"></div>';
 side.insertBefore(p,oldRow);
 oldRow.classList.add('st2-hidden');
 p.querySelector('#st2SpRow').appendChild(objb);objb.className='st2-addobj';objb.textContent='＋';
 try{studioWorkspace.addChangeListener(e=>{if(e.isUiEvent)return;clearTimeout(tmr);tmr=setTimeout(refresh,250)})}catch(e){}
 try{studioWorkspace.getToolbox().getToolboxItems().length}catch(e){}
 tint();setTimeout(tint,300);setTimeout(tint,1200);
 refresh();setTimeout(()=>{try{Blockly.svgResize(studioWorkspace);pvSize()}catch(e){}},200);
}
function focusBlock(b){try{studioWorkspace.centerOnBlock(b.id);b.select()}catch(e){}}
function refresh(){
 const row=$('st2SpRow'),info=$('st2SpInfo');if(!row||!info)return;
 const objs=objBlocks();
 row.querySelectorAll('.st2-tile').forEach(x=>x.remove());
 const add=$('studioObj');
 const mk=(key,label,color,shape,fn)=>{const t=document.createElement('button');t.className='st2-tile'+(sel===key?' on':'');t.innerHTML='<i style="background:'+color+'" class="sh-'+shape+'"></i><span></span>';t.querySelector('span').textContent=label;t.onclick=()=>{sel=key;fn&&fn();refresh()};row.insertBefore(t,add);return t};
 mk('','لاعب','#f2c14e','player',()=>{const s=studioWorkspace.getTopBlocks(true).find(b=>b.type==='abt_start');s&&focusBlock(s)});
 objs.forEach(b=>{const nm=b.getFieldValue('NAME')||'';mk(nm||b.id,nm,b.getFieldValue('COLOR')||'#888',b.getFieldValue('SHAPE')||'cube',()=>focusBlock(b))});
 if(!objs.some(b=>(b.getFieldValue('NAME')||b.id)===sel))sel='';
 info.innerHTML='';
 const b=objs.find(b=>(b.getFieldValue('NAME')||b.id)===sel);
 if(!b){info.textContent=window.t?window.t('اللاعب: بيتحرك بالبلوكات اللي تحت العلم'):'اللاعب: بيتحرك بالبلوكات اللي تحت العلم';return}
 const num=(lab,f)=>{const l=document.createElement('label');l.textContent=lab;const i=document.createElement('input');i.type='number';i.value=b.getFieldValue(f);i.onchange=()=>{const v=Math.max(-24,Math.min(24,+i.value||0));i.value=v;b.setFieldValue(String(v),f)};l.appendChild(i);return l};
 const shp=document.createElement('select');SHAPES.forEach(([v,n])=>{const o=document.createElement('option');o.value=v;o.textContent=n;shp.appendChild(o)});shp.value=b.getFieldValue('SHAPE');shp.onchange=()=>b.setFieldValue(shp.value,'SHAPE');
 const col=document.createElement('input');col.type='color';try{col.value=b.getFieldValue('COLOR')}catch(e){}col.onchange=()=>b.setFieldValue(col.value,'COLOR');
 const del=document.createElement('button');del.className='st2-del';del.textContent='🗑';del.onclick=()=>{try{b.dispose(true)}catch(e){}sel='';refresh()};
 info.appendChild(num('x',"X"));info.appendChild(num('z',"Z"));info.appendChild(shp);info.appendChild(col);info.appendChild(del);
 if(window.__i18nApply)try{window.__i18nApply(info)}catch(e){}
}
const _o=window.openBlockStudio;
window.openBlockStudio=function(){sel='';const r=_o.apply(this,arguments);setTimeout(upgrade,150);return r};
})();
/* v36 emote button (play-only) */
(function(){let btn=null,menu=null;
function mk(){btn=document.createElement('button');btn.id='st2Emo';btn.textContent='😄';btn.setAttribute('aria-label','حركات');btn.style.cssText='position:fixed;right:18px;bottom:148px;z-index:99990;width:46px;height:46px;border-radius:50%;border:2px solid #ffffff55;background:#0b2a1fcc;color:#fff;font-size:22px;touch-action:manipulation';
 menu=document.createElement('div');menu.id='st2EmoMenu';menu.hidden=true;menu.style.cssText='position:fixed;right:72px;bottom:140px;z-index:99991;display:flex;gap:6px;background:#0b2a1fee;border-radius:14px;padding:6px';
 [['👋',1],['💃',2],['🙌',3],['😂',4]].forEach(([e,k])=>{const b=document.createElement('button');b.textContent=e;b.style.cssText='width:44px;height:44px;border-radius:12px;border:0;background:#1f4a38;font-size:22px;color:#fff';b.onclick=()=>{menu.hidden=true;window.st2Emote&&window.st2Emote(k)};menu.append(b)});
 btn.onclick=()=>{menu.hidden=!menu.hidden};document.body.append(btn,menu)}
setInterval(()=>{const on=!!document.querySelector('.st2.playonly');if(on&&!btn)mk();else if(!on&&btn){btn.remove();menu.remove();btn=menu=null}},600)})();
