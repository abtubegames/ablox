'use strict';
/* Ablox v38 welcome screen. Own art: map covers as a tilted collage, green Ablox look. Name + password only, no email. */
(function(){
const TK='abt_acct_token';
const tok=()=>{try{return localStorage.getItem(TK)}catch(e){return null}};
const COVERS=['pizza','hospital','island','tag','fire','space','camp','pirate','zoo','arena','farm','haunted','cafe','police','tsunami','forest','kb','egg','garden','studio','mine','fish','neon','city'];
const css=`#abWel{position:fixed;inset:0;z-index:99990;background:#08130d;color:#fff;font-family:inherit;direction:rtl;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:flex-end}
#abWel .bg{position:absolute;inset:-18% -25%;display:flex;gap:10px;transform:rotate(-8deg);opacity:.95}
#abWel .col{flex:1;display:flex;flex-direction:column;gap:10px;min-width:0}
#abWel .col:nth-child(even){margin-top:-90px}
#abWel .tile{border-radius:18px;aspect-ratio:1/1.05;background-size:cover;background-position:center;box-shadow:0 4px 14px #0008}
#abWel .shade{position:absolute;inset:0;background:linear-gradient(#08130dcc 0%,#08130d66 30%,#08130d99 62%,#08130df0 100%)}
#abWel .logo{position:absolute;top:9%;left:0;right:0;text-align:center}
#abWel .logo b{display:inline-block;font:900 clamp(44px,13vmin,84px)/1 system-ui,sans-serif;letter-spacing:2px;color:#fff;text-shadow:0 3px 0 #2c8a4f,0 8px 22px #000a;direction:ltr}
#abWel .logo b i{display:inline-block;width:.62em;height:.62em;border:.13em solid #7ee2a0;border-radius:.12em;transform:rotate(-12deg) translateY(.02em);margin:0 .03em;background:#1b5e37}
#abWel .logo small{display:block;margin-top:8px;font-size:clamp(13px,3.4vmin,18px);color:#d6f7e2;text-shadow:0 2px 8px #000}
#abWel .box{position:relative;width:min(92%,460px);padding:0 0 max(18px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px}
#abWel button{font:700 clamp(17px,4.6vmin,22px) system-ui,sans-serif;border-radius:12px;padding:15px 12px;border:2px solid #fff;cursor:pointer;width:100%}
#abWel .p{background:#7ee2a0;color:#06240f;border-color:#7ee2a0}
#abWel .s{background:#0008;color:#fff}
#abWel .g{background:none;border:0;color:#bfe9cf;font-size:15px;padding:6px;text-decoration:underline;font-weight:600;width:auto;align-self:center}
#abWel .lnk{display:flex;gap:26px;justify-content:center;font-size:16px}
#abWel .lnk a{color:#8fd5ff;text-decoration:underline;cursor:pointer;font-weight:600}
#abWel .card{background:#0e1f15f2;border:1px solid #2c8a4f;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px}
#abWel .card h2{margin:0;font-size:20px;text-align:center}
#abWel input{width:100%;padding:13px;border-radius:10px;border:1px solid #2c8a4f;background:#06140c;color:#fff;font-size:17px;direction:ltr}
#abWel label{font-size:14px;color:#cfeedd}
#abWel .st{min-height:20px;text-align:center;color:#ffd27e;font-size:14px}
#abWel .note{font-size:12px;color:#a9cdb8;line-height:1.5}
#abWel .code{font:800 26px/1.3 monospace;text-align:center;letter-spacing:2px;user-select:all;direction:ltr;background:#06140c;border-radius:10px;padding:12px}
#abWel .txt{max-height:48vh;overflow:auto;font-size:14px;line-height:1.7;color:#e3f6ea}
@media (orientation:landscape){#abWel .logo{top:4%}#abWel .logo b{font-size:clamp(34px,11vmin,60px)}#abWel .box{flex-direction:column;gap:8px}#abWel button{padding:9px}}`;
let el=null,mode='home',shown=false;
const T={
 terms:'<p>١. أبلوكس لعبة مجانية من غير إعلانات، عملها عبدالرحمن (Abtube).</p><p>٢. الحساب بالاسم وكلمة السر بس، من غير إيميل. كلمة السر والكود بتاعك مسؤوليتك.</p><p>٣. ممنوع الإساءة للاعبين، أو الشتيمة، أو الغش، أو نشر ألعاب فيها محتوى مسيء. اللعبة ممكن تخفي أي لعبة منشورة بعد بلاغات.</p><p>٤. العملات والعناصر جوه اللعبة مجانية وملهاش قيمة مالية ولا بتتحول لفلوس.</p><p>٥. ممكن نغيّر اللعبة أو نمسح حساب بيخالف القواعد.</p>',
 priv:'<p>١. الحساب بيحفظ اسمك وكلمة سرك وتقدمك في اللعبة (عملات، ملابس، ألعاب منشورة) على خادم اللعبة.</p><p>٢. مفيش إيميل ولا رقم تليفون ولا موقع بنطلبه.</p><p>٣. كلمة السر بتظهر لإدارة اللعبة عشان تساعدك لو نسيتها، فمتستخدمش كلمة سر عندك في حساب تاني.</p><p>٤. الشات داخل اللعبة بيشوفه اللاعبين في نفس الغرفة.</p><p>٥. تقدر تطلب مسح حسابك من مطوّر اللعبة.</p>'};
function mk(t,c,h){const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.textContent=h;return e}
function build(){
 const st=document.createElement('style');st.textContent=css;document.head.append(st);
 el=mk('div');el.id='abWel';
 const bg=mk('div','bg');const cols=3;
 for(let c=0;c<cols;c++){const col=mk('div','col');for(let i=0;i<12;i++){const t=mk('div','tile');t.style.backgroundImage='url('+COVERS[(c*7+i*5+c)%COVERS.length]+'-info.png)';col.append(t)}bg.append(col)}
 el.append(bg,mk('div','shade'));
 const lg=mk('div','logo');const b=document.createElement('b');b.innerHTML='Abl<i></i>x';lg.append(b,mk('small','','العب مع أصحابك واعمل مابك بإيدك'));el.append(lg);
 document.body.append(el);
 const first=()=>{el&&el.removeEventListener('pointerdown',first,true);try{Snd.play('welcome');Snd.startMusic&&Snd.startMusic('menu')}catch(e){}};el.addEventListener('pointerdown',first,true);
}
function box(){const old=el.querySelector('.box');if(old)old.remove();const b=mk('div','box');el.append(b);return b}
function close(){try{Snd.stopMusic&&Snd.stopMusic()}catch(e){}if(el){el.remove();el=null}shown=false;try{abtOrientation('landscape')}catch(e){}try{screen('home')}catch(e){}}
function home(){mode='home';const b=box();
 const up=mk('button','p','إنشاء حساب'),inn=mk('button','s','تسجيل دخول');
 up.onclick=()=>form('up');inn.onclick=()=>form('in');
 const g=mk('button','g','كمّل من غير حساب');g.onclick=close;
 const l=mk('div','lnk');const a1=mk('a','','الشروط'),a2=mk('a','','الخصوصية');a1.onclick=()=>doc('الشروط',T.terms);a2.onclick=()=>doc('الخصوصية',T.priv);l.append(a1,a2);
 b.append(up,inn,g,l)}
function doc(title,html){const b=box();const c=mk('div','card');c.append(mk('h2','',title));const t=mk('div','txt');t.innerHTML=html;c.append(t);const k=mk('button','p','رجوع');k.onclick=home;c.append(k);b.append(c)}
function form(m){mode=m;const b=box();const c=mk('div','card');c.append(mk('h2','',m==='up'?'إنشاء حساب':'تسجيل دخول'));
 const l1=mk('label','','اسم المستخدم (٣ لـ ٢٠ حرف إنجليزي أو أرقام)'),u=document.createElement('input');u.autocapitalize='off';u.autocomplete='username';u.maxLength=20;u.spellcheck=false;
 const l2=mk('label','','كلمة السر (٨ حروف على الأقل)'),p=document.createElement('input');p.type='password';p.maxLength=64;p.autocomplete=m==='up'?'new-password':'current-password';
 const stt=mk('div','st');const go=mk('button','p',m==='up'?'إنشاء الحساب':'دخول');
 c.append(l1,u,l2,p,stt,go);
 if(m==='up')c.append(mk('div','note','الحساب باسم وكلمة سر بس، من غير إيميل. كلمة السر بتظهر لإدارة اللعبة للمساعدة، فمتستخدمش كلمة سر عندك في حساب تاني. هتاخد كود استرجاع مرة واحدة: احفظه.'));
 const row=mk('div');row.style.cssText='display:flex;justify-content:space-between;gap:8px';
 const bk=mk('button','g','رجوع');bk.onclick=home;row.append(bk);
 if(m==='in'){const fg=mk('button','g','نسيت كلمة السر');fg.onclick=()=>{close();try{document.getElementById('acctOpen').click();setTimeout(()=>{const f=document.getElementById('acctForgot');f&&f.click()},60)}catch(e){}};row.append(fg)}
 c.append(row);b.append(c);
 const run=async()=>{const un=u.value.trim(),pw=p.value;if(!un||!pw){stt.textContent='اكتب الاسم وكلمة السر.';return}go.disabled=true;stt.textContent='ثواني...';
  const r=await window.ablox_account.auth(m==='up'?'abt_signup2':'abt_login',un,pw);
  if(r&&r.ok){if(r.recovery)codeView(r.recovery);else close()}else{go.disabled=false;stt.textContent=window.ablox_account.err(r&&r.error)}};
 go.onclick=run;p.addEventListener('keydown',e=>{if(e.key==='Enter')run()})}
function codeView(code){const b=box();const c=mk('div','card');c.append(mk('h2','','كود الاسترجاع'));c.append(mk('div','note','ده كود استرجاع حسابك. هيظهر مرة واحدة بس. صوّره أو اكتبه في مكان آمن، ومتبعتوش لحد.'));c.append(mk('div','code',code));const k=mk('button','p','حفظت الكود');k.onclick=close;c.append(k);b.append(c)}
function show(){if(shown||tok())return;shown=true;build();home();try{abtOrientation('portrait')}catch(e){}}
window.ablWelcome={show,close};
window.addEventListener('abt-account-change',()=>{if(!tok()&&!shown)setTimeout(show,300)});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(show,150));else setTimeout(show,150);
})();
