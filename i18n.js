/* Ablox languages. The game text is written in Arabic; other languages are applied by a phrase dictionary
   (lang-xx.js) on the screen text, on canvas text, on alert boxes and on the Blockly editor. Arabic = no change. */
(function(){
const LS='abt_lang';
// Resolve locale assets beside this script, not beside the page that loaded it.
const ASSET_BASE=new URL('.',document.currentScript?.src||document.baseURI);
const asset=name=>new URL(name,ASSET_BASE).href;
const LANGS={en:{n:'English',dir:'ltr'},ar:{n:'العربية',dir:'rtl'},es:{n:'Español',dir:'ltr'},fr:{n:'Français',dir:'ltr'}};
let lang='en';try{let s=localStorage.getItem(LS);if(s&&LANGS[s])lang=s}catch(e){}
window.abtLangs=LANGS;window.abtFillLangPickers=function(r){(r||document).querySelectorAll('select[data-lang-pick]:not([data-f])').forEach(s=>{s.dataset.f=1;for(const k in LANGS){let o=document.createElement('option');o.value=k;o.textContent=LANGS[k].n;s.appendChild(o)}s.value=lang;s.onchange=()=>abtSetLang(s.value)})};window.abtLang=lang;
const root=document.documentElement;root.lang=lang;root.dir=LANGS[lang].dir;root.classList.add('lang-'+lang);
window.abtSetLang=function(l){if(!LANGS[l])return;try{localStorage.setItem(LS,l)}catch(e){}location.reload()};
window.abtLoadBlocklyMsg=function(){document.write('<script src="'+asset(lang==='ar'?'blockly-ar.js':'blockly-msg-'+lang+'.js')+'"><\/script>')};
const miss=window.__i18nMiss=new Set();
if(lang==='ar'){new MutationObserver(()=>abtFillLangPickers()).observe(document.documentElement,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',()=>abtFillLangPickers());window.abtTr=s=>s;window.abtTrDeep=o=>o;return}
document.write('<link rel="stylesheet" href="'+asset('i18n.css')+'"><script src="'+asset('lang-'+lang+'.js')+'"><\/script>');
let D={};
const AR=/[\u0621-\u064A\u0671-\u06D3\u0750-\u077F]/;
const RUN=/[\u0621-\u064A\u0671-\u06D3\u0750-\u077F][\u0621-\u065F\u0670-\u06D3\u0750-\u077F\s٠-٩،؟؛!.:ـ]*/g;
const cache=new Map();
function core(k){
  if(cache.has(k))return cache.get(k);
  let r=D[k];
  if(r===undefined){
    let parts=k.split(/(?<=[.!؟:،؛])\s+/);
    if(parts.length>1){let out=[],ok=false;for(let p of parts){let t=D[p];if(t===undefined){out.push(p);miss.add(p)}else{out.push(t);ok=true}}r=ok?out.join(' '):k}
    else{r=k;miss.add(k)}
  }
  cache.set(k,r);return r;
}
function tr(s){
  if(typeof s!=='string'||!AR.test(s))return s;
  if(!Object.keys(D).length)D=(window.__L&&window.__L[lang])||{};
  /* whole-string only: never substitute inside a string that contains Arabic */
  let hit=D[s];
  if(hit===undefined){const t=s.trim();if(t)hit=D[t];if(hit===undefined&&t)hit=D[t.replace(/\s+/g,' ')]}
  if(hit===undefined){miss.add(s);return s}
  const t=s.trim();
  if(!t)return s;
  const i=s.indexOf(t);
  return s.slice(0,i)+hit+s.slice(i+t.length);
}
function trDeep(o){
  if(typeof o==='string')return tr(o);
  if(Array.isArray(o))return o.map(trDeep);
  if(o&&typeof o==='object'){let r={};for(let k in o)r[k]=(k==='type'||k==='name'||k==='kind')?o[k]:(k==='options'&&Array.isArray(o[k]))?o[k].map(p=>Array.isArray(p)&&typeof p[0]==='string'?[tr(p[0])].concat(p.slice(1)):p):trDeep(o[k]);return r}
  return o;
}
window.abtTr=tr;window.abtTrDeep=trDeep;
/* dialogs */
for(const f of ['alert','confirm','prompt']){const o=window[f];window[f]=function(a,b){return o.call(window,tr(a),typeof b==='string'?tr(b):b)}}
/* canvas text (3D name tags, labels) */
try{const P=CanvasRenderingContext2D.prototype;for(const f of ['fillText','strokeText']){const o=P[f];P[f]=function(t,...r){return o.call(this,tr(String(t)),...r)}}const m=P.measureText;P.measureText=function(t){return m.call(this,tr(String(t)))}}catch(e){}
try{const dsc=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');Object.defineProperty(HTMLInputElement.prototype,'value',{get:dsc.get,set:function(v){dsc.set.call(this,v==='لاعب'?tr(v):v)},configurable:true})}catch(e){}
/* DOM text */
const ATTR=['placeholder','title','aria-label','alt','value','label'];
function skip(n){return n.nodeType===1&&(/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.nodeName)||n.closest&&n.closest('svg.blocklySvg'))}
function fixText(t){let d=t.data;if(d===t.__t||!AR.test(d))return;let o=tr(d);if(o!==d){t.__t=o;t.data=o}}
function fixAttrs(e){for(const a of ATTR){if(!e.hasAttribute||!e.hasAttribute(a))continue;if(a==='value'&&!(e.nodeName==='INPUT'&&/^(button|submit)$/i.test(e.type))&&e.nodeName!=='OPTION')continue;let v=e.getAttribute(a);if(AR.test(v)){let o=tr(v);if(o!==v)e.setAttribute(a,o)}}}
function walk(n){
  if(n.nodeType===3){fixText(n);return}
  if(n.nodeType!==1||skip(n))return;
  fixAttrs(n);
  for(let c=n.firstChild;c;c=c.nextSibling)walk(c);
}
let started=false;
function start(){
  if(started)return;started=true;abtFillLangPickers();new MutationObserver(()=>abtFillLangPickers()).observe(document.documentElement,{childList:true,subtree:true});
  document.title=tr(document.title);
  walk(document.documentElement);
  new MutationObserver(rs=>{for(const r of rs){
    if(r.type==='childList'){r.addedNodes.forEach(n=>walk(n))}
    else if(r.type==='characterData'){if(r.target.parentNode&&!skip(r.target.parentNode))fixText(r.target)}
    else if(r.type==='attributes'){if(!skip(r.target))fixAttrs(r.target)}
  }}).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
window.addEventListener('load',()=>walk(document.documentElement));
/* Blockly: translate block definitions, toolbox and make the workspace follow the text direction */
function patchBlockly(){
  if(!window.Blockly||window.Blockly.__abtI18n)return false;
  const B=window.Blockly;B.__abtI18n=true;
  const d=B.defineBlocksWithJsonArray;if(d)B.defineBlocksWithJsonArray=function(a){return d.call(this,trDeep(a))};
  const inj=B.inject;if(inj)B.inject=function(el,opt){opt=Object.assign({},opt);if(opt.toolbox)opt.toolbox=trDeep(opt.toolbox);opt.rtl=LANGS[lang].dir==='rtl';return inj.call(this,el,opt)};
  const S=B.serialization;
  function trState(o){if(Array.isArray(o))return o.forEach(trState);if(o&&typeof o==='object'){for(let k in o){if(k==='fields'&&o[k]&&typeof o[k]==='object'&&typeof o[k].TEXT==='string')o[k].TEXT=tr(o[k].TEXT);else trState(o[k])}}}
  if(S&&S.workspaces){const l=S.workspaces.load;S.workspaces.load=function(st,ws,o){try{trState(st)}catch(e){}return l.call(this,st,ws,o)}}
  if(S&&S.blocks){const l=S.blocks.append;S.blocks.append=function(st,ws,o){try{trState(st)}catch(e){}return l.call(this,st,ws,o)}}
  return true;
}
window.abtPatchBlockly=patchBlockly;
})();
