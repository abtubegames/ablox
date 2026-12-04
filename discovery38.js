/* Original Ablox discovery tools. History records launch taps on this device only. */
(function(){
'use strict';
const grid=document.getElementById('worldCards');if(!grid)return;
const K='ablox_recent_launches_v38';let recent=[];try{const r=JSON.parse(localStorage.getItem(K)||'[]');if(Array.isArray(r))recent=r.filter(x=>typeof x==='string'&&x.length<100).slice(0,8)}catch(e){}
const css=document.createElement('style');css.textContent=`
#abDiscover{margin:8px 0 12px;min-width:0}#abDiscover h2{font-size:16px;margin:6px 0}#abDiscover small{color:#9fd0b1;font-size:11px}
#abFilters{display:flex;gap:6px;overflow-x:auto;padding:7px 1px;max-width:100%;scrollbar-width:thin}
#abFilters button{flex:none;border:1px solid #34664b;border-radius:20px;background:#173326;color:#cfebd7;padding:7px 13px;font-size:12px;min-height:36px}
#abFilters button[aria-pressed=true]{background:#88e5aa;color:#072a15;border-color:#88e5aa}
#abRecRow{display:flex;gap:10px;overflow-x:auto;padding:6px 0;max-width:100%}#abRecRow button{background:#142a1e;color:white;border:1px solid #345a43;border-radius:12px;padding:0;overflow:hidden;width:130px;flex:none;text-align:start}
#abRecRow img{display:block;width:130px;height:72px;object-fit:cover}#abRecRow b{display:block;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;font-size:12px;padding:7px}
#worldCards .world-art{height:auto!important;aspect-ratio:16/9;background:#10251b;display:flex;align-items:center;justify-content:center;overflow:hidden}#worldCards .world-art img{width:100%!important;height:100%!important;object-fit:contain!important;display:block}#abRecRow img{object-fit:contain;background:#10251b}#worldCards{align-items:start!important}#worldCards>.world-map>p{display:none!important}#worldCards>.world-map h3{margin:7px 9px 2px!important;line-height:1.35!important;font-size:14px!important;overflow-wrap:anywhere}#worldCards>.world-map>div:last-child{margin-top:0!important;padding:6px!important;gap:5px!important}#worldCards>.world-map button{min-height:38px!important}#worldCards>.world-map .winfo{flex:0 0 38px!important;min-width:38px!important;padding:0!important}.ab-card-description{white-space:normal;overflow:visible;line-height:1.55}#worldCards>.ab-filtered{display:none!important}#abRecent[hidden]{display:none!important}
`;document.head.append(css);
const box=document.createElement('section');box.id='abDiscover';box.innerHTML='<div id="abRecent" hidden><h2>فتحتها قريب</h2><small>على الجهاز ده بس</small><div id="abRecRow"></div></div><div id="abFilters" role="group" aria-label="تصفية الألعاب"></div>';
grid.parentNode.insertBefore(box,grid);
const tabs=[['all','كل الألعاب'],['maps','مابات جاهزة'],['original','الألعاب الأصلية'],['players','ألعاب الناس'],['create','اصنع لعبتك']];let active='all';
function kind(c){if(c.classList.contains('pubcard'))return'players';if(c.classList.contains('bmcard'))return'maps';if(c.id==='worldBuildCard'||c.querySelector('#worldBuildCard'))return'create';return'original'}
function filter(){for(const c of grid.children)c.classList.toggle('ab-filtered',active!=='all'&&kind(c)!==active)}
for(const[id,title]of tabs){const b=document.createElement('button');b.type='button';b.textContent=title;b.setAttribute('aria-pressed',id==='all');b.onclick=()=>{active=id;for(const el of b.parentNode.children)el.setAttribute('aria-pressed',el===b);filter()};document.getElementById('abFilters').append(b)}
function render(){const row=document.getElementById('abRecRow');row.textContent='';for(const id of recent){const card=document.getElementById(id);if(!card||card.parentNode!==grid||!card.querySelector('.wplay'))continue;const b=document.createElement('button');b.type='button';const src=card.querySelector('.world-art img');if(src)b.append(src.cloneNode());const name=document.createElement('b');name.textContent=card.querySelector('h3')?.textContent||id;b.append(name);b.onclick=()=>card.querySelector('.wplay').click();row.append(b)}document.getElementById('abRecent').hidden=!row.children.length}
grid.addEventListener('click',e=>{const play=e.target.closest('.wplay');if(!play)return;const card=play.closest('.world-map');if(!card||!card.id)return;recent=[card.id,...recent.filter(id=>id!==card.id)].slice(0,8);try{localStorage.setItem(K,JSON.stringify(recent))}catch(e){}render()},true);
new MutationObserver(()=>{filter();render()}).observe(grid,{childList:true});
setTimeout(()=>{filter();render()},1200);
})();
