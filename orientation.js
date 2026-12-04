'use strict';
function abtOrientation(mode){try{if(window.ABTDevice&&typeof ABTDevice.orientation==='function')ABTDevice.orientation(mode);else window.screen.orientation?.lock(mode).catch(()=>{})}catch(e){}document.body.dataset.orientation=mode}
const orientScreen=screen;screen=function(id){orientScreen(id);abtOrientation(['lobby','play','extra','party','profile'].includes(id)?'portrait':'landscape')};
const orientSoloMenu=showSoloMenu;showSoloMenu=function(){orientSoloMenu();abtOrientation('portrait')};$('worldSolo').onclick=showSoloMenu;$('soloOpen').onclick=showSoloMenu;
const orientSolo=startSolo;startSolo=function(kind){orientSolo(kind);abtOrientation('portrait')};
const orientLegacy=$('worldLegacy').onclick;$('worldLegacy').onclick=()=>{orientLegacy();abtOrientation('portrait');let back=$('legacyBack');if(back){let old=back.onclick;back.onclick=()=>{old();abtOrientation('landscape')}}};
abtOrientation('landscape');
