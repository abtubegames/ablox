'use strict';
/* Ablox v36 character upgrade: painted faces, new hair, hats and wings, outfits, shoes. Own designs from primitives and a canvas. Stored as one short string "ex" on the look: f=face h=hair a=accessory o=outfit s=shoes. */
(function(){
const NAMES={
 f:['وجه عادي','عيون كبيرة','ضحكة سعيدة','غمزة','قلوب','نجوم','نايم','غضبان','بيعيط','قطة','لسان','نظارة كول','مصاص دماء','روبوت','مكسوف'],
 h:['شعر قديم','أنمي شوكي','بوب بغرة','كعكتين','ضفيرة طويلة','ميلين','كعكة ساموراي','ويف جانبي','كيرلي','ديلين','ذئب'],
 a:['بدون','جناحات ملاك','جناحات شيطان','كيب بطل','هالة','ودان أرنب','قبعة كاوبوي','قبعة شيف','قبعة قرصان','خوذة فارس','قناع ننجا','وشاح','فيونكة','سلسلة دهب','جيتباك','ديل تعلب'],
 o:['زي قديم','بدلة وكرافتة','زي شرطة','زي شيف','بدلة فضاء','زي ننجا','هودي بجيب','أفرول جينز','بدلة بطل','تيشرت أخضر','تيشرت أزرق بنجمة','بلوزة وردي بشورت','قميص كاروهات','قميص أبيض وبنطلون أسود','جاكيت جلد','جاكيت جينز','جاكيت شتوي برتقالي','بلوفر أحمر','بلوفر رمادي بخطوط','فستان أحمر','فستان أزرق ملكي','فستان أخضر','فستان بنفسجي بنجوم','فستان أصفر صيفي','فستان زفاف','تنورة مدرسية','زي كرة قدم أحمر','زي كرة قدم أزرق','زي كرة قدم أخضر','زي كرة سلة','زي سباحة','زي جري','بدلة رياضية','زي كاراتيه','زي دكتور','زي إطفاء','زي بنّاء','زي مزارع','زي قرصان','زي ساحر','زي فارس ذهبي','زي ملك','زي مهرج','زي ديناصور','زي جندي','بدلة سموكنج','جاكيت بومبر أخضر','هودي بنفسجي','فستان سهرة أسود','فستان أميرة وردي','زي سوبر هيرو أحمر','زي رائد فضاء برتقالي','زي الثلج','بدلة سباق أسود وأصفر','جلابية بيضا','زي بحار','زي كاوبوي'],
 s:['حذاء قديم','سنيكرز أبيض','بوت طويل','هاي توب أحمر','صندل','حذاء دهبي','بوت صاروخ']};
const RX=/^(?:[fhaos]\d{1,2}\.?){0,5}$/;
function parse(s){const r={f:0,h:0,a:0,o:0,s:0};if(typeof s!=='string'||!RX.test(s))return r;for(const m of s.matchAll(/([fhaos])(\d{1,2})/g)){const k=m[1],v=+m[2];if(v>=0&&v<NAMES[k].length)r[k]=v}return r}
function pack(r){let o='';for(const k of 'fhaos')if(r[k])o+=(o?'.':'')+k+r[k];return o}
const lam=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
const bas=c=>new THREE.MeshBasicMaterial({color:c});
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);return o};
const box=(w,h,d,m,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
const sph=(r,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=mesh(new THREE.SphereGeometry(r,12,9),m,x,y,z);o.scale.set(sx,sy,sz);return o};
const cyl=(a,b,h,m,x,y,z,n)=>mesh(new THREE.CylinderGeometry(a,b,h,n||12),m,x,y,z);
const cone=(r,h,m,x,y,z)=>mesh(new THREE.ConeGeometry(r,h,8),m,x,y,z);
const clock=()=>performance.now()/1000;
/* ---------- painted faces ---------- */
const fcache={};
function faceTex(i,skin){const key=i+'|'+skin;if(fcache[key])return fcache[key];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=skin;x.fillRect(0,0,128,128);
 const dk='#1b1d24',wh='#fff',blush='rgba(255,110,130,.45)';
 const eye=(cx,cy,w,h,iris)=>{x.fillStyle=wh;x.beginPath();x.ellipse(cx,cy,w,h,0,0,7);x.fill();x.strokeStyle=dk;x.lineWidth=3;x.stroke();x.fillStyle=iris||dk;x.beginPath();x.ellipse(cx,cy+h*.1,w*.62,h*.78,0,0,7);x.fill();x.fillStyle=dk;x.beginPath();x.ellipse(cx,cy+h*.1,w*.34,h*.5,0,0,7);x.fill();x.fillStyle=wh;x.beginPath();x.arc(cx-w*.25,cy-h*.3,w*.2,0,7);x.fill()};
 const arc=(cx,cy,r,a0,a1,w)=>{x.strokeStyle=dk;x.lineWidth=w||5;x.lineCap='round';x.beginPath();x.arc(cx,cy,r,a0,a1);x.stroke()};
 const brow=(x0,y0,x1,y1,w)=>{x.strokeStyle='#2a2018';x.lineWidth=w||5;x.lineCap='round';x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke()};
 const cheeks=()=>{x.fillStyle=blush;for(const s of[-1,1]){x.beginPath();x.ellipse(64+s*38,84,11,7,0,0,7);x.fill()}};
 const mouthSmile=(w,y)=>arc(64,y-w*.4,w,.15*Math.PI,.85*Math.PI,5);
 const E=(cx)=>cx;
 switch(i){
 case 1:eye(40,56,15,19,'#2d6fd6');eye(88,56,15,19,'#2d6fd6');brow(24,34,54,30);brow(74,30,104,34);cheeks();mouthSmile(14,92);break;
 case 2:arc(40,58,15,1.15*Math.PI,1.85*Math.PI,6);arc(88,58,15,1.15*Math.PI,1.85*Math.PI,6);cheeks();x.fillStyle=dk;x.beginPath();x.moveTo(40,84);x.quadraticCurveTo(64,126,88,84);x.closePath();x.fill();x.fillStyle='#e0506a';x.beginPath();x.ellipse(64,102,13,8,0,0,7);x.fill();break;
 case 3:eye(40,58,13,16);arc(88,58,14,1.1*Math.PI,1.9*Math.PI,6);brow(24,36,54,34);brow(74,32,104,28);mouthSmile(16,92);cheeks();x.fillStyle='#ffd24a';x.font='bold 22px sans-serif';break;
 case 4:for(const cx of[40,88]){x.fillStyle='#e8344e';x.beginPath();x.moveTo(cx,72);x.bezierCurveTo(cx-26,50,cx-10,34,cx,50);x.bezierCurveTo(cx+10,34,cx+26,50,cx,72);x.fill()}cheeks();mouthSmile(14,94);break;
 case 5:for(const cx of[40,88]){x.fillStyle='#ffd24a';x.strokeStyle=dk;x.lineWidth=2;x.beginPath();for(let k=0;k<10;k++){const r=k%2?7:17,a=-Math.PI/2+k*Math.PI/5;x.lineTo(cx+Math.cos(a)*r,56+Math.sin(a)*r)}x.closePath();x.fill();x.stroke()}x.fillStyle=dk;x.beginPath();x.ellipse(64,98,13,10,0,0,7);x.fill();x.fillStyle='#e0506a';x.beginPath();x.ellipse(64,104,8,4,0,0,7);x.fill();break;
 case 6:arc(40,58,14,.1*Math.PI,.9*Math.PI,6);arc(88,58,14,.1*Math.PI,.9*Math.PI,6);brow(24,40,54,40,4);brow(74,40,104,40,4);x.strokeStyle=dk;x.lineWidth=5;x.beginPath();x.arc(64,98,8,0,7);x.stroke();x.fillStyle='#7fb8ff';x.font='bold 20px sans-serif';x.fillText('z',100,34);x.fillText('Z',108,22);break;
 case 7:eye(40,60,13,14);eye(88,60,13,14);brow(20,38,54,50,7);brow(74,50,108,38,7);arc(64,108,16,1.15*Math.PI,1.85*Math.PI,6);break;
 case 8:eye(40,56,14,17,'#4a7ac8');eye(88,56,14,17,'#4a7ac8');brow(24,36,54,32,4);brow(74,32,104,36,4);x.fillStyle='#6cc4ff';for(const cx of[34,94]){x.beginPath();x.moveTo(cx,76);x.quadraticCurveTo(cx-9,92,cx,100);x.quadraticCurveTo(cx+9,92,cx,76);x.fill()}arc(64,108,14,1.15*Math.PI,1.85*Math.PI,5);break;
 case 9:eye(38,56,11,15);eye(90,56,11,15);cheeks();x.strokeStyle=dk;x.lineWidth=4;x.lineCap='round';x.beginPath();x.moveTo(64,76);x.lineTo(64,84);x.stroke();arc(52,86,12,.05*Math.PI,.9*Math.PI,4);arc(76,86,12,.1*Math.PI,.95*Math.PI,4);x.lineWidth=2;for(const s of[-1,1])for(const dy of[-6,0,6]){x.beginPath();x.moveTo(64+s*30,78+dy);x.lineTo(64+s*58,76+dy*1.6);x.stroke()}break;
 case 10:eye(40,54,13,16);eye(88,54,13,16);mouthSmile(18,86);x.fillStyle='#e0506a';x.beginPath();x.moveTo(60,98);x.quadraticCurveTo(64,126,76,100);x.closePath();x.fill();x.strokeStyle=dk;x.lineWidth=2;x.stroke();break;
 case 11:x.fillStyle='#10131a';x.beginPath();x.roundRect?x.roundRect(14,38,46,32,8):x.rect(14,38,46,32);x.fill();x.beginPath();x.roundRect?x.roundRect(68,38,46,32,8):x.rect(68,38,46,32);x.fill();x.fillRect(58,46,12,6);x.fillStyle='rgba(120,200,255,.35)';x.fillRect(20,42,14,6);x.fillRect(74,42,14,6);mouthSmile(18,96);break;
 case 12:eye(40,56,13,16,'#c4202e');eye(88,56,13,16,'#c4202e');brow(24,36,54,40);brow(74,40,104,36);mouthSmile(18,90);x.fillStyle=wh;x.strokeStyle=dk;x.lineWidth=2;for(const cx of[50,78]){x.beginPath();x.moveTo(cx-5,94);x.lineTo(cx,112);x.lineTo(cx+5,94);x.closePath();x.fill();x.stroke()}break;
 case 13:x.fillStyle='#232a35';x.fillRect(0,0,128,128);x.fillStyle='#3ee8ff';for(const cx of[38,90]){x.fillRect(cx-16,44,32,24)}x.fillStyle='#fff';x.fillRect(30,48,8,8);x.fillRect(82,48,8,8);x.fillStyle='#3ee8ff';for(let k=0;k<6;k++)x.fillRect(32+k*13,96,9,12);x.strokeStyle='#59616e';x.lineWidth=3;x.strokeRect(4,4,120,120);break;
 case 14:eye(40,58,12,15);eye(88,58,12,15);x.fillStyle='rgba(255,90,110,.6)';for(const s of[-1,1]){x.beginPath();x.ellipse(64+s*38,82,14,9,0,0,7);x.fill()}arc(64,100,7,.2*Math.PI,.8*Math.PI,4);break;
 default:break}
 const t=new THREE.CanvasTexture(c);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;return fcache[key]=t}
/* ---------- hair ---------- */
const HAIRCOL=['#44392d','#1b1b22','#4a2a1c','#2a1c14','#d9a441','#222','#6b3a22','#b86a2b','#23211f','#2a1c14','#8a8f98'];
function addHair(g,h,d,hm){const {hs,hy,top,k}=d;const A=o=>{g.add(o);return o};
 switch(h){
 case 1:A(box(hs+.06,.16*k,hs+.04,hm,0,top+.02,0));for(const [x,z,hh] of[[-.3,.1,.36],[-.12,.18,.46],[.1,.14,.5],[.3,.08,.4],[0,-.15,.42],[-.28,-.12,.34],[.25,-.18,.36]])A(cone(.14*k,hh*k,hm,x*hs*1.6,top+hh*k/2,z*hs*1.4));A(box(hs*.9,hs*.5,.12,hm,0,hy+.05,-hs*.52));for(const s of[-1,1])A(box(.06,.3*k,.3*k,hm,s*hs*.52,hy+.1*k,.05));break;
 case 2:A(box(hs+.08,.2*k,hs+.06,hm,0,top+.03,0));A(box(hs*.94,.16*k,.1,hm,0,hy+.3*k,hs*.5+.02));A(box(hs+.08,hs*.8,.14,hm,0,hy-.1*k,-hs*.52));for(const s of[-1,1])A(box(.12,hs*.75,hs*.82,hm,s*(hs/2+.03),hy-.12*k,-.05));break;
 case 3:A(box(hs+.04,.14*k,hs+.02,hm,0,top,0));A(box(hs*.9,hs*.5,.12,hm,0,hy+.05,-hs*.52));for(const s of[-1,1])A(sph(.22*k,hm,s*hs*.4,top+.2*k,-.05));break;
 case 4:A(box(hs+.04,.14*k,hs+.02,hm,0,top,0));A(box(hs*.92,hs*.9,.12,hm,0,hy-.05*k,-hs*.52));for(let i=0;i<5;i++)A(box(.2*k,.2*k,.18*k,hm,0,hy-.3*k-i*.19*k,-hs*.66-i*.01));A(sph(.1*k,lam('#ff6f9f'),0,hy-.3*k-5*.19*k,-hs*.66));break;
 case 5:A(box(hs+.06,.16*k,hs+.04,hm,0,top+.02,0));A(box(hs*.9,hs*.45,.12,hm,0,hy+.1,-hs*.52));A(box(.22*k,hs*.7,.16*k,hm,0,hy-.25*k,-hs*.62));for(const s of[-1,1])A(box(.14*k,.34*k,.34*k,hm,s*hs*.54,hy+.05*k,0));break;
 case 6:A(box(hs+.04,.12*k,hs+.02,hm,0,top,0));A(box(hs*.9,hs*.4,.1,hm,0,hy+.08,-hs*.52));A(sph(.2*k,hm,0,top+.22*k,-.05));A(cyl(.05*k,.05*k,.14*k,lam('#d84a5a'),0,top+.08*k,-.05,8));break;
 case 7:A(box(hs+.06,.18*k,hs+.04,hm,0,top+.02,0));{const b=box(hs*1.0,.2*k,.24*k,hm,-.08,hy+.28*k,hs*.46);b.rotation.z=.35;A(b)}A(box(hs*.9,hs*.5,.12,hm,0,hy+.05,-hs*.52));A(box(.12,.5*k,hs*.8,hm,hs*.53,hy-.05*k,-.05));break;
 case 8:A(box(hs+.04,.12*k,hs+.02,hm,0,top,0));for(let i=0;i<14;i++){const a=i*0.9,r=hs*.45;A(sph(.13*k,hm,Math.cos(a)*r*(i%3?1:.6),top+.1*k+((i*37)%5)*.02,Math.sin(a)*r))}A(box(hs*.9,hs*.4,.12,hm,0,hy+.1,-hs*.52));break;
 case 9:A(box(hs+.04,.14*k,hs+.02,hm,0,top,0));A(box(hs*.9,hs*.4,.12,hm,0,hy+.1,-hs*.52));for(const s of[-1,1]){A(box(.14*k,.7*k,.2*k,hm,s*hs*.56,hy-.1*k,-.08));A(sph(.1*k,lam('#ff6f9f'),s*hs*.56,hy+.28*k,-.08))}break;
 case 10:A(box(hs+.08,.2*k,hs+.06,hm,0,top+.02,0));for(const [x,z,hh] of[[-.3,.12,.3],[-.1,.2,.38],[.12,.16,.34],[.3,.08,.28],[-.2,-.12,.4],[.2,-.14,.36]])A(cone(.12*k,hh*k,hm,x*hs*1.5,top+hh*k/2,z*hs*1.4));A(box(hs*.94,hs*.7,.14,hm,0,hy-.05*k,-hs*.54));for(const s of[-1,1])A(box(.1,.5*k,.34*k,hm,s*hs*.53,hy-.02*k,-.04));A(box(.1*k,.5*k,.12*k,hm,0,hy-.4*k,-hs*.62));break}}
/* ---------- accessories ---------- */
function addAcc(g,a,d,col,fx){const {hs,hy,top,k,tw,th,ty,ll}=d;const m=lam(col),A=o=>{g.add(o);return o};
 switch(a){
 case 1:case 2:{const c=a===1?'#ffffff':'#7a1424',c2=a===1?'#dfe9ff':'#3a0a14';for(const s of[-1,1]){const w=new THREE.Group();w.position.set(s*(tw/2+.05),ty+th*.1,-.3);const sz=a===1?1:.8;w.add(box(.16*sz,.8*sz,.04,lam(c),s*.1*sz,.3*sz,0));for(let i=0;i<5;i++){const f=box(.2*sz,(.95-i*.13)*sz,.035,lam(i%2?c2:c),s*(.24+i*.15)*sz,(.3-i*.06)*sz,0);f.rotation.z=-s*(.18+i*.13);w.add(f)}if(a===2)w.add(box(.5,.12,.04,lam(c2),s*.2,.28,0));g.add(w);w.userData.s=s;w.onBeforeRender=function(){this.rotation.y=this.userData.s*(.55+.2*Math.sin(clock()*5+this.userData.s))}}break}
 case 3:{const cp=new THREE.Group();cp.position.set(0,ty+th*.45,-.26);const body=box(tw*1.02,th*1.55,.06,m,0,-th*.75,0);cp.add(body);cp.add(box(tw*1.1,.12,.12,lam('#f5c518'),0,-.02,.02));g.add(cp);cp.onBeforeRender=function(){this.rotation.x=.12+.08*Math.sin(clock()*2.2)};break}
 case 4:{const hl=mesh(new THREE.TorusGeometry(.32*k,.045,8,24),lam('#ffe066',{emissive:'#ffcc20',emissiveIntensity:.8}),0,top+.38*k,0);hl.rotation.x=Math.PI/2;g.add(hl);hl.onBeforeRender=function(){this.position.y=top+.38*k+.04*Math.sin(clock()*3)};break}
 case 5:for(const s of[-1,1]){const e=box(.14*k,.62*k,.08*k,m,s*.22*hs,top+.34*k,0);e.rotation.z=-s*.12;g.add(e);const i2=box(.07*k,.46*k,.09*k,lam('#ffb7c8'),s*.22*hs,top+.34*k,.01);i2.rotation.z=-s*.12;g.add(i2)}break;
 case 6:A(cyl(hs*.95,hs*.95,.05,m,0,top+.03,0,20));A(cyl(hs*.45,hs*.5,.3*k,m,0,top+.18*k,0,16));A(cyl(hs*.5,hs*.5,.07,lam('#3a2412'),0,top+.07,0,16));break;
 case 7:A(cyl(hs*.56,hs*.5,.2*k,lam('#ffffff'),0,top+.1*k,0,14));A(sph(hs*.62,lam('#ffffff'),0,top+.38*k,0,1,.8,1));break;
 case 8:A(box(hs*1.3,.1,hs*.7,m,0,top+.05,0));A(box(hs*.9,.2*k,hs*.9,m,0,top+.1*k,0));A(box(hs*1.2,.14,.3,lam('#e0d0a0'),0,top+.13*k,hs*.46));A(box(.12,.12,.04,lam('#f5f5f5'),0,top+.15*k,hs*.62));break;
 case 9:A(mesh(new THREE.SphereGeometry(hs*.62,14,10,0,Math.PI*2,0,Math.PI*.58),m,0,hy+.02,0));A(box(.1,hs*.55,.08,lam('#c8cdd4'),0,hy+.05,hs*.5));A(box(.06,.4*k,.22*k,lam('#d84a5a'),0,top+.2*k,-.06));break;
 case 10:A(box(hs+.08,.16*k,hs+.06,lam('#111'),0,hy+.2*k,0));A(box(hs*.96,.3*k,.06,lam('#111'),0,hy-.1*k,hs*.5+.03));A(box(.08,.18*k,.06,lam('#d33'),hs*.55,hy+.2*k,-.1));break;
 case 11:A(box(tw+.1,.18,.5,m,0,ty+th*.5,0));A(box(.2,.5,.1,m,tw*.25,ty+th*.28,.24));break;
 case 12:A(box(.3,.12,.06,m,0,ty+th*.5-.06,.24));A(box(.07,.14,.07,lam('#222'),0,ty+th*.5-.06,.26));break;
 case 13:for(let i=0;i<7;i++){const an=(i-3)*.32;A(sph(.04,lam('#ffd24a',{emissive:'#6a5000',emissiveIntensity:.6}),Math.sin(an)*tw*.34,ty+th*.46-Math.cos(an)*.08+0*i,.24))}A(sph(.09,lam('#ffd24a',{emissive:'#6a5000',emissiveIntensity:.6}),0,ty+th*.3,.25));break;
 case 14:{const jp=new THREE.Group();jp.position.set(0,ty+.05,-.32);for(const s of[-1,1]){jp.add(cyl(.11,.11,.7,lam('#6b7480'),s*.17,0,0,10));jp.add(cone(.09,.22,lam('#ff7a20',{emissive:'#ff5a00',emissiveIntensity:.9}),s*.17,-.46,0)).rotation.x=Math.PI}g.add(jp);jp.onBeforeRender=function(){this.children[1].scale.y=this.children[3].scale.y=.8+.5*Math.abs(Math.sin(clock()*18))};break}
 case 15:{const t=new THREE.Group();t.position.set(0,ll+.15,-.28);for(let i=0;i<4;i++)t.add(sph(.16-i*.015,lam(i<3?col:'#ffffff'),0,.12*i,-.14*i,1,1,1.3));g.add(t);t.onBeforeRender=function(){this.rotation.y=.35*Math.sin(clock()*3)};break}}}
const OUT2=[['تيشرت أخضر', '#2fa05a', '#ffffff', 0.5, null, 0, 'c'], ['تيشرت أزرق بنجمة', '#2d6fd6', '#ffd24a', 0.5, '#2c3a5a', 1, 'p'], ['بلوزة وردي بشورت', '#e86fa0', '#ffffff', 0.5, '#3d4a8a', 0.5, 'c'], ['قميص كاروهات', '#b02a2a', '#1a1a1a', 1, '#2c3a5a', 1, 'hv'], ['قميص أبيض وبنطلون أسود', '#f3f3f3', '#1a1a1a', 1, '#1a1a1a', 1, 'cb'], ['جاكيت جلد', '#1c1c22', '#8a8f99', 1, '#2a3040', 1, 'vb'], ['جاكيت جينز', '#3d6ab0', '#f5c518', 1, '#2a3a5a', 1, 'p'], ['جاكيت شتوي برتقالي', '#f08a24', '#ffffff', 1, '#2c3a5a', 1, 'cb'], ['بلوفر أحمر', '#c4202e', '#ffffff', 1, '#3a3a44', 1, 'h'], ['بلوفر رمادي بخطوط', '#8a94a3', '#ffffff', 1, '#2a2e36', 1, 'h'], ['فستان أحمر', '#d02a3a', '#ffffff', 0.5, null, 0, 'kb'], ['فستان أزرق ملكي', '#2a4fb0', '#ffd24a', 0, null, 0, 'kb'], ['فستان أخضر', '#2fa05a', '#ffffff', 0.5, null, 0, 'kc'], ['فستان بنفسجي بنجوم', '#7a3ab0', '#ffd24a', 0, null, 0, 'kd'], ['فستان أصفر صيفي', '#f5c518', '#ffffff', 0, null, 0, 'kb'], ['فستان زفاف', '#ffffff', '#e8d8f0', 0, null, 0, 'kc'], ['تنورة مدرسية', '#f3f3f3', '#2a3a8a', 0.5, '#2a3a8a', 0.5, 'kb'], ['زي كرة قدم أحمر', '#d02a2a', '#ffffff', 0.5, '#ffffff', 0.55, 'ns'], ['زي كرة قدم أزرق', '#2d6fd6', '#ffffff', 0.5, '#ffffff', 0.55, 'ns'], ['زي كرة قدم أخضر', '#1f9a4a', '#ffd24a', 0.5, '#1f9a4a', 0.55, 'ns'], ['زي كرة سلة', '#7a3ab0', '#ffd24a', 0, '#7a3ab0', 0.6, 'ns'], ['زي سباحة', '#18b0d8', '#ffffff', 0, '#18b0d8', 0.35, 'h'], ['زي جري', '#14161c', '#f08a24', 0, '#14161c', 0.55, 'vs'], ['بدلة رياضية', '#2a2e36', '#ffffff', 1, '#2a2e36', 1, 'vs'], ['زي كاراتيه', '#ffffff', '#14161c', 1, '#ffffff', 1, 'bv'], ['زي دكتور', '#e9f4f4', '#2fa0a0', 0.5, '#2fa0a0', 1, 'cp'], ['زي إطفاء', '#d02a2a', '#ffd24a', 1, '#d02a2a', 1, 'hb'], ['زي بنّاء', '#f5c518', '#ff7a20', 1, '#3d6ab0', 1, 'hp'], ['زي مزارع', '#c8a060', '#3d6ab0', 1, '#3d6ab0', 1, 'p'], ['زي قرصان', '#f3ead0', '#1a1a1a', 1, '#5a3a22', 1, 'hb'], ['زي ساحر', '#3a2a8a', '#ffd24a', 1, null, 0, 'kdm'], ['زي فارس ذهبي', '#c8a040', '#8a94a3', 1, '#6b7480', 1, 'hbm'], ['زي ملك', '#a02aa0', '#ffd24a', 1, '#2a1a3a', 1, 'cdm'], ['زي مهرج', '#e86fa0', '#2d6fd6', 1, '#f5c518', 1, 'dh'], ['زي ديناصور', '#2fa05a', '#a8e6a8', 1, '#2fa05a', 1, 'dm'], ['زي جندي', '#5a6a3a', '#3a4a22', 1, '#5a6a3a', 1, 'dp'], ['بدلة سموكنج', '#15151c', '#ffffff', 1, '#15151c', 1, 'vc'], ['جاكيت بومبر أخضر', '#4a6a3a', '#f08a24', 1, '#2a2e36', 1, 'hbp'], ['هودي بنفسجي', '#6a3ab0', '#ffffff', 1, '#2a2e36', 1, 'hp'], ['فستان سهرة أسود', '#15151c', '#d8c060', 0, null, 0, 'kdb'], ['فستان أميرة وردي', '#f08ab8', '#ffffff', 0, null, 0, 'kcd'], ['زي سوبر هيرو أحمر', '#d02a2a', '#ffd24a', 1, '#2a4fb0', 1, 'nmb'], ['زي رائد فضاء برتقالي', '#f08a24', '#ffffff', 1, '#f08a24', 1, 'hpb'], ['زي الثلج', '#e6f0f5', '#6aa0d0', 1, '#6aa0d0', 1, 'hb'], ['بدلة سباق أسود وأصفر', '#1c1c22', '#f5c518', 1, '#1c1c22', 1, 'sv'], ['جلابية بيضا', '#f3f3f3', '#c8a040', 1, null, 0, 'kb'], ['زي بحار', '#f3f3f3', '#2a3a8a', 1, '#2a3a8a', 1, 'chb'], ['زي كاوبوي', '#a06a3a', '#f3ead0', 1, '#3d4a6a', 1, 'vbp']];
function addOutfit2(g,o,d){const sp=OUT2[o-9];if(!sp)return;const {tw,th,ty,ll,lw,legs,arms}=d,A=x=>{g.add(x);return x},[,c,t,sl,lc,lf,ex]=sp;
 A(box(tw+.05,th+.02,.47,lam(c),0,ty,0));
 if(sl)for(const a of arms)sleeve(a,(d.al||.8)*(sl>=1?1:.5),c,lw);
 if(lc&&lf)for(const l of legs)l.add(box(lw*1.06,ll*lf,lw*1.1,lam(lc),0,-ll*lf/2,0));
 for(const k of ex){switch(k){
  case 'c':A(box(tw*.5,.1,.5,lam(t),0,ty+th*.46,0));break;
  case 'h':for(const dy of[.22,-.04])A(box(tw+.06,.08,.5,lam(t),0,ty+dy*th,0));break;
  case 'v':A(box(.1,th,.5,lam(t),0,ty,0));break;
  case 'b':A(box(tw+.06,.08,.5,lam(t),0,ty-th*.3,0));break;
  case 'p':A(box(.16,.16,.5,lam(t),-tw*.22,ty+th*.2,.01));break;
  case 'n':A(box(.26,.3,.5,lam(t),0,ty+.02,.01));break;
  case 'd':for(let i=0;i<5;i++)A(sph(.035,lam(t),Math.sin(i*2.1)*tw*.3,ty+th*.4-i*.1,.25));break;
  case 's':if(lc)for(const l of legs)l.add(box(.05,ll*lf,lw*1.14,lam(t),lw*.5,-ll*lf/2,0));break;
  case 'k':A(box(tw+.34,ll*.6,.62,lam(c),0,ty-th*.5-ll*.2,0));A(box(tw+.36,.07,.64,lam(t),0,ty-th*.5-ll*.5,0));break;
  case 'm':A(box(tw*.9,th+ll*.7,.07,lam(t),0,ty-ll*.3,-.3));break}}}
/* ---------- outfits ---------- */
function sleeve(arm,len,col,w){arm.add(box(w*1.04,len,w*1.08,lam(col),0,-len/2+.05,0))}
function addOutfit(g,o,d,shirtc,pantsc){if(o>=9)return addOutfit2(g,o,d);const {tw,th,ty,ll,lw,legs,arms}=d,A=x=>{g.add(x);return x};const body=(c,t)=>A(box(tw+.05,th+.02,.47,lam(c),0,ty,t||0));
 switch(o){
 case 1:body('#2b3345');A(box(.1,th*.8,.5,lam('#d8dcd8'),0,ty,0));A(box(.12,th*.55,.5,lam('#b02a38'),0,ty-.05,.01));A(box(tw*.36,.1,.5,lam('#ffffff'),0,ty+th*.45,0));for(const a of arms)sleeve(a,d.al||.8,'#2b3345',lw);for(const l of legs)l.add(box(lw*1.06,d.ll*.78,lw*1.1,lam('#2b3345'),0,-d.ll*.39,0));break;
 case 2:body('#2f5fa8');A(box(.14,.16,.5,lam('#f5c518'),-tw*.22,ty+th*.25,.01));A(box(tw+.06,.08,.5,lam('#1a2230'),0,ty-th*.3,0));A(box(.16,.1,.5,lam('#c8cdd4'),0,ty-th*.3,.01));for(const a of arms)sleeve(a,d.al*.55||.45,'#2f5fa8',lw);for(const l of legs)l.add(box(lw*1.06,d.ll*.78,lw*1.1,lam('#1f2a44'),0,-d.ll*.39,0));break;
 case 3:body('#ffffff');for(const dy of[.18,.0,-.18])for(const s of[-1,1])A(sph(.04,lam('#c8cdd4'),s*.1,ty+dy*th,.24));A(box(tw+.06,.08,.5,lam('#d84a5a'),0,ty+th*.46,0));for(const a of arms)sleeve(a,d.al*.55||.45,'#ffffff',lw);break;
 case 4:body('#e9edf2');A(box(.3,.22,.5,lam('#d84a5a'),-.12,ty+.12,.01));A(box(.18,.18,.5,lam('#2d6fd6'),.18,ty-.12,.01));A(box(tw+.06,.1,.5,lam('#ffb020'),0,ty-th*.32,0));for(const a of arms)sleeve(a,d.al||.8,'#e9edf2',lw);for(const l of legs)l.add(box(lw*1.06,d.ll*.78,lw*1.1,lam('#dfe4ea'),0,-d.ll*.39,0));break;
 case 5:body('#14161c');A(box(tw+.06,.12,.5,lam('#c4202e'),0,ty-th*.2,0));for(const a of arms)sleeve(a,d.al||.8,'#14161c',lw);for(const l of legs)l.add(box(lw*1.06,d.ll*.8,lw*1.1,lam('#14161c'),0,-d.ll*.4,0));break;
 case 6:body(shirtc);A(box(tw*.7,.28,.1,lam('#00000030'),0,ty-th*.25,.26));A(box(.05,.3,.05,lam('#fff'),-.1,ty+th*.36,.26));A(box(.05,.3,.05,lam('#fff'),.1,ty+th*.36,.26));A(box(tw*.8,.2,.3,lam(shirtc),0,ty+th*.52,-.28));for(const a of arms)sleeve(a,d.al||.8,shirtc,lw);break;
 case 7:A(box(tw+.04,th*.55,.47,lam('#3d6ab0'),0,ty-th*.2,0));A(box(tw*.5,th*.3,.5,lam('#3d6ab0'),0,ty-.02,.01));for(const s of[-1,1])A(box(.1,th*.9,.5,lam('#3d6ab0'),s*tw*.28,ty+th*.04,0));for(const s of[-1,1])A(sph(.04,lam('#f5c518'),s*tw*.28,ty+th*.25,.27));for(const l of legs)l.add(box(lw*1.06,d.ll*.8,lw*1.1,lam('#3d6ab0'),0,-d.ll*.4,0));break;
 case 8:body(shirtc);A(box(tw+.06,.1,.5,lam('#f5c518'),0,ty-th*.32,0));A(box(.2,.2,.5,lam('#f5c518'),0,ty-th*.32,.01));{const st=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.07:.17,a=-Math.PI/2+i*Math.PI/5;i?st.lineTo(Math.cos(a)*r,Math.sin(a)*r):st.moveTo(Math.cos(a)*r,Math.sin(a)*r)}const sm=mesh(new THREE.ShapeGeometry(st),lam('#ffd24a',{emissive:'#a07a00',emissiveIntensity:.5}),0,ty+.08,.245);A(sm)}break}}
/* ---------- shoes ---------- */
function addShoes(g,s,d){const {legs,lw,ll}=d;legs.forEach(l=>{const A=o=>{l.add(o);return o};
 switch(s){
 case 1:A(box(lw*1.14,.16,lw*1.62,lam('#ffffff'),0,-ll+.08,lw*.22));A(box(lw*1.16,.05,lw*1.64,lam('#d84a5a'),0,-ll+.02,lw*.22));break;
 case 2:A(box(lw*1.12,.4,lw*1.14,lam('#3a2a1c'),0,-ll+.2,0));A(box(lw*1.14,.14,lw*1.6,lam('#2a1c12'),0,-ll+.07,lw*.22));break;
 case 3:A(box(lw*1.14,.3,lw*1.2,lam('#d93a3a'),0,-ll+.15,0));A(box(lw*1.14,.14,lw*1.6,lam('#ffffff'),0,-ll+.07,lw*.22));A(box(lw*1.0,.04,.02,lam('#fff'),0,-ll+.3,lw*.6));break;
 case 4:A(box(lw*1.1,.06,lw*1.6,lam('#8a5a2a'),0,-ll+.03,lw*.2));A(box(lw*1.0,.04,.06,lam('#8a5a2a'),0,-ll+.12,lw*.2));break;
 case 5:A(box(lw*1.14,.18,lw*1.62,lam('#ffd24a',{emissive:'#6a5000',emissiveIntensity:.5}),0,-ll+.09,lw*.22));break;
 case 6:A(box(lw*1.14,.36,lw*1.2,lam('#6b7480'),0,-ll+.18,0));A(cone(.08,.2,lam('#ff7a20',{emissive:'#ff5a00',emissiveIntensity:.9}),0,-ll-.05,-lw*.2)).rotation.x=Math.PI;break}})}
/* ---------- hooks used by collect3d.js ---------- */
function pre(info){const e=parse(info&&info.ex);if(!(e.f||e.h||e.a||e.o||e.s))return info;const r=Object.assign({},info);if(e.f)r.face=99;if(e.h)r.avatar=0;if(e.a)r.acc=0;if(e.o)r.outfit=0;return r}
function post(g,info,d){const e=parse(info&&info.ex);if(!(e.f||e.h||e.a||e.o||e.s))return;const hx=v=>/^#[0-9a-f]{6}$/i.test(v)?v:null,sk=hx(info.color)||'#e8b98f';
 if(e.f){const rd=d.hd===1,fz=rd?0:d.hs*.5+.03,fs=rd?d.hs*.8:d.hs*.985;const pl=mesh(rd?new THREE.SphereGeometry(d.hs*.62,24,18,Math.PI/2-.72,1.44,Math.PI/2-.72,1.44):new THREE.PlaneGeometry(fs,fs),new THREE.MeshLambertMaterial({map:faceTex(e.f,sk),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),0,d.hy,fz);pl.material.map.needsUpdate=true;g.add(pl)}
 if(e.o)addOutfit(g,e.o,d,hx(info.shirt)||'#e0594a',hx(info.pants)||'#2c3a5a');
 if(e.s)addShoes(g,e.s,d);
 if(e.h&&![7,8,9,10].includes(e.a))addHair(g,e.h,d,lam(hx(info.hairc)||HAIRCOL[e.h]));
 if(e.a)addAcc(g,e.a,d,hx(info.accc)||{3:'#c4202e',5:'#f1d08c',6:'#8a5a2a',8:'#222',9:'#9aa4ad',11:'#d84a5a',12:'#d84a5a',15:'#e07a2b'}[e.a]||'#888888')}
window.Av2={NAMES,parse,pack,pre,post,RX};
if(typeof infoSafe==='function'){const _is=infoSafe;infoSafe=function(i){const r=_is(i);if(i&&typeof i.ex==='string'&&RX.test(i.ex))r.ex=i.ex;return r}}
})();
