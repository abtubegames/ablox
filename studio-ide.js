(function(){
const ICON={cube:'🟥',ball:'🔵',cone:'🔺',tower:'🏛',person:'🧍',custom:'🧩'};
let tab='tree',selId=null,sw=null;
function ws(){try{return studioWorkspace}catch(e){return null}}
function objs(){const w=ws();return w?w.getTopBlocks(true).filter(b=>b.type==='ab6_obj'):[]}
function scenes(){const w=ws();return w?w.getTopBlocks(true).filter(b=>b.type==='ab7_scene'):[]}
function startB(){const w=ws();return w?w.getTopBlocks(true).filter(b=>b.type==='abt_start'):[]}
function selBlock(){const w=ws();if(!w||!selId)return null;return w.getBlockById(selId)}
function goTo(b){const w=ws();if(!w||!b)return;try{b.select();w.centerOnBlock(b.id)}catch(e){}selId=b.id;render()}
function mk(t,c,txt){const e=document.createElement(t);if(c)e.className=c;if(txt!==undefined)e.textContent=txt;return e}
function renderTree(p){
  const ul=mk('ul','ide-tree');
  const root=mk('li','root','🌍 الماب');root.onclick=()=>{selId=null;render()};ul.append(root);
  for(const b of startB().slice(0,1)){const li=mk('li','kid'+(selId===b.id?' sel':''),'🧍 اللاعب · سكربت البداية');li.onclick=()=>goTo(b);ul.append(li)}
  for(const b of objs()){const n=b.getFieldValue('NAME')||'كائن';const li=mk('li','kid'+(selId===b.id?' sel':''),(ICON[b.getFieldValue('SHAPE')]||'🟦')+' '+n);li.onclick=()=>{goTo(b);tab='prop';render()};
    const nx=b.getNextBlock(),hid=!!(nx&&nx.type==='ab2_vis'&&nx.getFieldValue('V')==='0');const eye=mk('span','',hid?'🙈':'👁');eye.style.cssText='float:left;padding:0 8px;cursor:pointer';eye.title='إخفاء/إظهار';eye.onclick=e=>{e.stopPropagation();const w=ws();if(hid){nx.unplug(true);nx.dispose(false)}else{const v=w.newBlock('ab2_vis');v.setFieldValue('0','V');v.initSvg&&v.initSvg();v.render&&v.render();if(nx){const old=nx;old.unplug(false);b.nextConnection.connect(v.previousConnection);v.nextConnection.connect(old.previousConnection)}else b.nextConnection.connect(v.previousConnection)}render()};li.append(eye);ul.append(li)}
  for(const b of scenes()){const li=mk('li','kid'+(selId===b.id?' sel':''),'🎬 '+(b.getFieldValue('NAME')||'مشهد'));li.onclick=()=>goTo(b);ul.append(li)}
  if(!objs().length&&!scenes().length){ul.append(mk('li','kid','اضغط ➕ كائن فوق عشان تضيف أول كائن'))}
  const add=mk('li','kid','➕ عالم جديد');add.onclick=()=>{const w=ws();if(!w)return;let k=scenes().length+2,nm;const ex=new Set(scenes().map(b=>b.getFieldValue('NAME')));do{nm='عالم'+k++}while(ex.has(nm));const y=Math.max(40,...w.getTopBlocks(false).map(b=>b.getRelativeToSurfaceXY().y+b.getHeightWidth().height+40));const b=Blockly.serialization.blocks.append({type:'ab7_scene',x:20,y:y,fields:{NAME:nm}},w);goTo(b)};ul.append(add);
  p.append(ul)}
function field(b,name,val){try{b.setFieldValue(String(val),name)}catch(e){}}
function renderProp(p){
  const b=selBlock();
  if(!b||b.type!=='ab6_obj'){p.append(mk('div','ide-empty','اختار كائن من المستكشف عشان تغيّر خصائصه'));return}
  const g=mk('div','ide-prop');
  const nm=mk('input');nm.value=b.getFieldValue('NAME');nm.maxLength=14;nm.onchange=()=>{field(b,'NAME',nm.value.trim()||'كائن');render()};
  const sh=mk('select');for(const [l,v] of b.getField('SHAPE').getOptions()){const o=mk('option','',l);o.value=v;sh.append(o)}sh.value=b.getFieldValue('SHAPE');sh.onchange=()=>field(b,'SHAPE',sh.value);
  const sc=mk('div','ide-sw');const cur=b.getFieldValue('COLOR');for(const [l,v] of b.getField('COLOR').getOptions()){const i=mk('i',v===cur?'on':'');i.style.background=v;i.title=l;i.onclick=()=>{field(b,'COLOR',v);render()};sc.append(i)}
  const num=(n)=>{const e=mk('input');e.type='number';e.min=-20;e.max=20;e.step=1;e.value=b.getFieldValue(n);e.onchange=()=>{let v=Math.max(-20,Math.min(20,parseFloat(e.value)||0));e.value=v;field(b,n,v)};return e};
  g.append(mk('label','','الاسم'),nm,mk('label','','الشكل'),sh,mk('label','','اللون'),sc,mk('label','','س (يمين)'),num('X'),mk('label','','ص (قدام)'),num('Z'));
  const r=mk('div','ide-row');
  const code=mk('button','','🧩 سكربته');code.onclick=()=>{try{const w=ws();w.centerOnBlock(b.id);b.select()}catch(e){}};
  const dup=mk('button','','⧉ نسخة');dup.onclick=()=>{try{if(objs().length>=8)return;const w=ws();const d=Blockly.serialization.blocks.save(b);d.x=(d.x||20)+30;d.y=(d.y||20)+60;delete d.id;d.fields=d.fields||{};d.fields.NAME=(b.getFieldValue('NAME')+'2').slice(0,14);d.fields.X=Math.max(-20,Math.min(20,(+b.getFieldValue('X')||0)+3));const nb=Blockly.serialization.blocks.append(d,w);selId=nb.id;render()}catch(e){}};
  const del=mk('button','','🗑 احذف');del.onclick=()=>{try{b.dispose(true);selId=null;tab='tree';render()}catch(e){}};
  r.append(code,dup,del);g.append(r);p.append(g)}
function render(){
  const host=document.getElementById('ideHost');if(!host)return;
  host.replaceChildren();
  const tabs=mk('div','ide-tabs');
  for(const [k,l] of [['tree','🗂 المستكشف'],['prop','⚙ الخصائص']]){const bt=mk('button',tab===k?'on':'',l);bt.onclick=()=>{tab=k;render()};tabs.append(bt)}
  const p=mk('div','ide-panel');
  if(tab==='tree')renderTree(p);else renderProp(p);
  host.append(tabs,p)}
let t=null;
function later(){clearTimeout(t);t=setTimeout(()=>{if(document.getElementById('ideHost'))render()},250)}
const orig=window.openBlockStudio;
window.openBlockStudio=function(){
  const r=orig.apply(this,arguments);
  try{
    const side=document.querySelector('.st2-side');
    if(side&&!document.getElementById('ideHost')){const h=mk('div');h.id='ideHost';const row=side.querySelector('.st2-row');side.insertBefore(h,row?row.nextSibling:null)}
    selId=null;tab='tree';render();
    const w=ws();
    if(w){w.addChangeListener(ev=>{if(ev.type==='selected'||ev.type==='click'){const b=ev.newElementId&&w.getBlockById(ev.newElementId);if(b){const top=b.getRootBlock();if(top&&top.type==='ab6_obj'){selId=top.id}}}later()})}
  }catch(e){window.__ideErr=String(e.message||e)}
  return r};
})();
