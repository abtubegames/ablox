'use strict';
/* Ablox cloud save: progress + character are kept on the player's account (Supabase RPCs abt_save_get / abt_save_put).
   Local storage stays the source the games read; cloud is a mirror restored after login. Per-key newest wins; empty never overwrites. */
(function(){
const URL_='https://zhnuyxompywksecthixe.supabase.co/rest/v1/rpc/',KEY='sb_publishable_wRcg6js8SzolbTLVR6eLgg_9en2fOhL',META='abt_cloud_meta',BACKUP='abt_cloud_backup';
const FIXED=['abt_profile','abt_maps','abt_trivia_pack','abt_studio','abt_studio_stash','abt_studio_ai','abtcollect9-save','abtdti1-save','abtegg13-save','abtegg14-treads','abtgarden1-save','abtkb1-save','abt_hx28'];
const tracked=k=>FIXED.includes(k)||/^abtegg12-/.test(k);
const ls=window.localStorage,rawSet=Storage.prototype.setItem;
let meta={};try{meta=JSON.parse(ls.getItem(META)||'{}')||{}}catch(e){}
const saveMeta=()=>{try{rawSet.call(ls,META,JSON.stringify(meta))}catch(e){}};
let state='idle',timer=null,pulled=false,lastErr='';
const token=()=>{try{return window.ablox_account&&window.ablox_account.token()||''}catch(e){return ''}};
async function rpc(fn,args){const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),15000);try{const r=await fetch(URL_+fn,{method:'POST',headers:{apikey:KEY,'content-type':'application/json'},body:JSON.stringify(args),signal:ctl.signal});if(!r.ok)return{ok:false,error:'net'};return await r.json()}catch(e){return{ok:false,error:'net'}}finally{clearTimeout(t)}}
Storage.prototype.setItem=function(k,v){rawSet.call(this,k,v);if(this===ls&&tracked(k)){meta[k]=Date.now();saveMeta();if(pulled)schedulePush()}};
function localKeys(){const out=[];for(let i=0;i<ls.length;i++){const k=ls.key(i);if(tracked(k))out.push(k)}return out}
function snapshot(){const k={},t={};let size=0;for(const key of localKeys()){const v=ls.getItem(key);if(!v||v==='null'||v==='{}'||v==='[]')continue;if(v.length>70000)continue;size+=v.length;if(size>180000)break;k[key]=v;t[key]=meta[key]||0}return{v:1,k,t}}
function banner(txt){try{const d=document.createElement('div');d.textContent=txt;d.style.cssText='position:fixed;top:10px;left:50%;transform:translateX(-50%);background:#0b2a1f;color:#fff;padding:8px 14px;border-radius:12px;z-index:999999;font:14px sans-serif;box-shadow:0 2px 8px #0008';document.body.append(d);setTimeout(()=>d.remove(),5000)}catch(e){}}
async function push(){const tk=token();if(!tk)return;state='pushing';const s=snapshot();if(!Object.keys(s.k).length){state='idle';return}const r=await rpc('abt_save_put',{p_token:tk,p_data:s});state=r&&r.ok?'saved':'error';lastErr=r&&r.ok?'':(r&&r.error||'')}
function schedulePush(){clearTimeout(timer);timer=setTimeout(push,5000)}
async function pull(){const tk=token();if(!tk){pulled=false;return}state='pulling';const r=await rpc('abt_save_get',{p_token:tk});if(!r||!r.ok){state='error';lastErr=r&&r.error||'';if(r&&r.error==='no_session')return;pulled=true;return}
 const cloud=(r.data&&r.data.k)||{},ct=(r.data&&r.data.t)||{};let applied=0,backup={};
 for(const key of Object.keys(cloud)){if(!tracked(key)||typeof cloud[key]!=='string'||!cloud[key])continue;const lt=meta[key]||0,cur=ls.getItem(key);if(cur===cloud[key])continue;if(!cur||(ct[key]||0)>lt){if(cur)backup[key]=cur;rawSet.call(ls,key,cloud[key]);meta[key]=ct[key]||Date.now();applied++}}
 saveMeta();pulled=true;
 if(applied){try{if(Object.keys(backup).length)rawSet.call(ls,BACKUP,JSON.stringify(backup))}catch(e){}state='restored';
  if(!sessionStorage.getItem('abt_cloud_reloaded')){sessionStorage.setItem('abt_cloud_reloaded','1');try{sessionStorage.setItem('abt_cloud_banner','1')}catch(e){}location.reload();return}}
 else{sessionStorage.removeItem('abt_cloud_reloaded')}
 const s=snapshot();const need=Object.keys(s.k).some(k=>(s.t[k]||0)>(ct[k]||0)||!(k in cloud));if(need)await push();else state='saved'}
window.ablox_cloud={status:()=>({state,lastErr,keys:localKeys().length}),pull,push,snapshot};
window.addEventListener('abt-account-change',()=>{pulled=false;if(token())setTimeout(pull,300)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&pulled&&token()){clearTimeout(timer);push()}});
const start=()=>{try{if(sessionStorage.getItem('abt_cloud_banner')){sessionStorage.removeItem('abt_cloud_banner');banner('تم استرجاع تقدمك وشخصيتك من حسابك')}}catch(e){}if(token())pull()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(start,800));else setTimeout(start,800);
})();
