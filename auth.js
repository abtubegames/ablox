(function(){
const URL_='https://zhnuyxompywksecthixe.supabase.co/rest/v1/rpc/',KEY_='sb_publishable_wRcg6js8SzolbTLVR6eLgg_9en2fOhL',TK='abt_acct_token',UK='abt_acct_user';
const $=id=>document.getElementById(id);
const ERR={bad_username:'اسم المستخدم من ٣ لـ ٢٠ حرف: حروف أو أرقام أو _ بس.',bad_password:'كلمة السر من ٨ لـ ٦٤ حرف.',username_taken:'الاسم ده مستخدم. جرب اسم تاني.',rate_limited:'محاولات كتير. استنى شوية وجرب تاني.',locked:'الحساب اتقفل ١٥ دقيقة بعد محاولات غلط.',bad_credentials:'الاسم أو كلمة السر غلط.',no_session:'الجلسة خلصت. سجل دخول تاني.',bad_recovery:'الاسم أو كود الاسترجاع غلط.'};
async function rpc(fn,args){const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),12000);try{const r=await fetch(URL_+fn,{method:'POST',headers:{apikey:KEY_,'content-type':'application/json'},body:JSON.stringify(args),signal:ctl.signal});if(!r.ok)return{ok:false,error:'net'};return await r.json()}catch(e){return{ok:false,error:'net'}}finally{clearTimeout(t)}}
/* v11.3: rules for NEW names and NEW passwords only. Login never uses these, so old accounts still work. */
const NEWERR={
 uEmpty:'اكتب اسم المستخدم.',
 uChars:'اسم المستخدم لازم يكون حروف إنجليزي (A-Z) أو أرقام إنجليزي (0-9) أو _ بس. من غير مسافات ومن غير حروف عربي أو أي لغة تانية.',
 uLen:'اسم المستخدم من ٣ لـ ٢٠ حرف.',
 pChars:'كلمة السر لازم تكون حروف إنجليزي وأرقام إنجليزي ورموز عادية بس (زي ! @ # $ _ -). من غير مسافات ومن غير حروف عربي أو أي لغة تانية.',
 pLen:'كلمة السر من ٨ لـ ٦٤ حرف.'};
function badNewUser(u){u=String(u||'');if(!u)return NEWERR.uEmpty;if(!/^[A-Za-z0-9_]+$/.test(u))return NEWERR.uChars;if(u.length<3||u.length>20)return NEWERR.uLen;return ''}
function badNewPass(p){p=String(p||'');if(!/^[\x21-\x7E]+$/.test(p))return NEWERR.pChars;if(p.length<8||p.length>64)return NEWERR.pLen;return ''}
window.abtAcctRules={user:badNewUser,pass:badNewPass};
const msg=e=>ERR[e]||'تعذر الاتصال بالخدمة. اتأكد من الإنترنت وجرب تاني.';
function store(r){try{localStorage.setItem(TK,r.token);localStorage.setItem(UK,r.username)}catch(e){}try{setTimeout(()=>window.dispatchEvent(new Event('abt-account-change')),0)}catch(e){}}
function clear(){try{localStorage.removeItem(TK);localStorage.removeItem(UK)}catch(e){}try{setTimeout(()=>window.dispatchEvent(new Event('abt-account-change')),0)}catch(e){}}
function cur(){try{return{t:localStorage.getItem(TK),u:localStorage.getItem(UK)}}catch(e){return{}}}
function say(t,err){const s=$('acctStatus');s.textContent=t;s.classList.toggle('error',!!err)}
function showCode(r){const p=$('profile');p.innerHTML='<div class="topline"><h2>كود الاسترجاع</h2></div><div class="panel"><p>ده كود استرجاع حسابك. هيظهر مرة واحدة بس. صوّره أو اكتبه في مكان آمن، ومتبعتوش لحد.</p><h2 id="acctCode" dir="ltr" style="letter-spacing:2px;user-select:all"></h2><button id="acctCodeOk" class="full">حفظت الكود</button></div>';$('acctCode').textContent=r.recovery;$('acctCodeOk').onclick=()=>view()}
function recoverView(){const p=$('profile');p.innerHTML='<div class="topline"><h2>نسيت كلمة السر</h2><button id="acctBack" class="link">رجوع</button></div><div class="panel"><label for="rcUser">اسم المستخدم</label><input id="rcUser" class="mapname" maxlength="20" dir="ltr" autocapitalize="off"><label for="rcCode">كود الاسترجاع</label><input id="rcCode" class="mapname" maxlength="24" dir="ltr" autocapitalize="characters" autocomplete="off" placeholder="XXXX-XXXX-XXXX-XXXX"><label for="rcPass">كلمة سر جديدة (٨ حروف على الأقل)</label><input id="rcPass" class="mapname" type="password" maxlength="64" dir="ltr" autocomplete="new-password"><button id="rcGo" class="full">غيّر كلمة السر</button></div><div id="acctStatus" class="status" role="status" aria-live="polite"></div>';$('acctBack').onclick=view;
  $('rcGo').onclick=async()=>{const u=$('rcUser').value.trim(),c=$('rcCode').value,n=$('rcPass').value;if(!u||!c||!n)return say('اكتب كل الخانات.',true);{const e2=badNewPass(n);if(e2)return say(e2,true)}$('rcGo').disabled=true;say('ثواني...');const r=await rpc('abt_recover2',{p_user:u,p_code:c,p_newpass:n});if(r&&r.ok){store(r);syncBar();showCode(r)}else{$('rcGo').disabled=false;say(msg(r&&r.error),true)}}}
function view(){
  const c=cur(),p=$('profile');
  p.innerHTML='<div class="topline"><h2>حسابي</h2><button id="acctBack" class="link">رجوع</button></div>'+
  (c.t?'<div class="panel"><p>مسجل دخول باسم:</p><h2 id="acctName" dir="auto"></h2><p id="acctPlay" style="color:#9fd8b8;margin:6px 0"></p><button id="acctOut" class="full secondary">تسجيل خروج</button></div>':
  '<div class="panel"><label for="acctUser">اسم المستخدم</label><input id="acctUser" class="mapname" maxlength="20" dir="ltr" autocomplete="username" autocapitalize="off" spellcheck="false"><label for="acctPass">كلمة السر (٨ حروف على الأقل)</label><input id="acctPass" class="mapname" type="password" maxlength="64" dir="ltr" autocomplete="current-password"><div class="row"><button id="acctIn" class="full">تسجيل دخول</button><button id="acctUp" class="full secondary">إنشاء حساب</button></div><button id="acctForgot" class="link">نسيت كلمة السر؟</button></div>')+
  '<div id="acctStatus" class="status" role="status" aria-live="polite"></div>'+
  '<div class="notice">كلمة سر الحسابات الجديدة بتظهر لإدارة اللعبة (للمساعدة لو نسيتها)، فمتستخدمش كلمة سر عندك في حساب تاني. الحساب باسم وكلمة سر بس، من غير إيميل. وقت إنشاء الحساب بيظهرلك كود استرجاع مرة واحدة. احفظه: ده الطريقة الوحيدة لو نسيت كلمة السر، ومفيش إيميل. الحساب هنا لتسجيل الدخول بس: تقدمك وفلوسك لسه محفوظين على الموبايل ده ومش بيتنقلوا مع الحساب.</div>';
  $('acctBack').onclick=()=>screen('home');
  if(c.t){$('acctName').textContent=c.u||'';const _pl=$('acctPlay');if(_pl){const _m=(typeof window.abtPlayToday==='function')?window.abtPlayToday():0;_pl.textContent='وقت اللعب النهارده: '+_m+' دقيقة'}$('acctOut').onclick=async()=>{const t=cur().t;clear();syncBar();view();await rpc('abt_logout',{p_token:t})};
    rpc('abt_me',{p_token:c.t}).then(r=>{if(r&&r.ok===false&&r.error==='no_session'){clear();syncBar();view();say(msg('no_session'),true)}})}
  else{
    const go=async fn=>{const u=$('acctUser').value.trim(),pw=$('acctPass').value;if(!u||!pw)return say('اكتب الاسم وكلمة السر.',true);if(fn==='abt_signup2'){const e1=badNewUser(u)||badNewPass(pw);if(e1)return say(e1,true)}
      $('acctIn').disabled=$('acctUp').disabled=true;say('ثواني...');const r=await rpc(fn,{p_user:u,p_pass:pw});
      if(r&&r.ok){store(r);syncBar();if(r.recovery)showCode(r);else{view();say('تم.')}}else{$('acctIn').disabled=$('acctUp').disabled=false;say(msg(r&&r.error),true)}};
    $('acctForgot').onclick=recoverView;$('acctIn').onclick=()=>go('abt_login');$('acctUp').onclick=()=>go('abt_signup2');
    $('acctPass').addEventListener('keydown',e=>{if(e.key==='Enter')go('abt_login')})}
}
function syncBar(){const b=$('acctOpen');if(b){const u=cur().u;b.textContent=cur().t?('حسابي: '+(u||'')).slice(0,24):'تسجيل دخول'}}
const bar=document.querySelector('.profilebar');
if(bar){const b=document.createElement('button');b.id='acctOpen';b.className='secondary';b.onclick=()=>{screen('profile');view()};bar.insertBefore(b,$('mute'));syncBar()}
window.ablox_account={token:()=>cur().t,username:()=>cur().u,auth:async(fn,u,p)=>{const r=await rpc(fn,{p_user:u,p_pass:p});if(r&&r.ok){store(r);syncBar()}return r},err:msg};
})();
