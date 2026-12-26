/* Thư viện vẽ của skill neu-nhu-ban: hoạt hình phẳng, viền đậm, canvas 1920x1080.
   Dự án chỉ viết scenes.js (Object.assign(SCENES,{...}) và Object.assign(HERO,{...})). */
const W=1920,H=1080,cv=document.getElementById('c');let g=cv.getContext('2d');
const INK='#1a1730',TAU=Math.PI*2,SKIN='#fff6ea',TAN='#f4c9a0';
const SCENES={};
const HERO={head:'drop',coat:'#ffcc1a',shade:'#eaa200',pants:'#33569b',shoes:'sneaker',skin:SKIN};

/* ---------- video dài: lời và hình chung một chỗ ----------
   chapter('c1','Tên chương'); shot('Lời kể.', (t,d)=>{...}, {m:'punch',fx:'boom',lb:'NHÃN',f:[x,y],z:1.1,hit:.4});
   rồi `node make_clips.js <dự án> --sync` để ghi project.json */
const CHAPTERS=[];
/* chữ trên biển hiệu trong bối cảnh, theo "lang" của dự án; đổi riêng cho truyện: bien({truong:'MAPLE HIGH'}) ở đầu scenes.js */
const BIEN={truong:'TRƯỜNG HOA NẮNG',cuahang:'TẠP HÓA NẮNG',...(window.LANG==='en'&&{truong:'SUNNY HILL HIGH',cuahang:'SUNNY MART'})};
function bien(o){for(const k in o)if(!(k in BIEN))throw new Error(`không có biển "${k}"; có: ${Object.keys(BIEN).join(', ')}`);Object.assign(BIEN,o)}
function chapter(id,title,o={}){CHAPTERS.push({id,title,...(o.nhac&&{nhac:o.nhac}),shots:[]})}   // {nhac:'vui'}: nhạc nền cả chương
function shot(txt,draw,o={}){const c=CHAPTERS.at(-1),id=`${c.id}_${String(c.shots.length+1).padStart(2,'0')}`;
  c.shots.push({id,text:txt,image:'',...(o.m&&{motion:o.m}),...(o.fx&&{sfx:o.fx}),...(o.amb&&{amb:o.amb}),...(o.mu!=null&&{music:o.mu}),...(o.lb&&{label:o.lb}),...(o.who&&{who:o.who}),...(o.cam&&{cam:o.cam}),...(o.hold&&{hold:o.hold}),...(o.im&&{im:o.im}),...(o.cho&&{cho:o.cho}),...(o.nhac&&{nhac:o.nhac})});
  SCENES[id]={draw,focus:o.f,zoom:o.z,hit:o.hit,who:o.who,dong:+(/:(\d+):\d+\)?$/.exec((new Error().stack.split('\n')[2]||'').trim())||[])[1]||0}}
/* giây đọc tới chữ thứ n (đếm từ 1) của cảnh đang vẽ; dùng trong them: if(t>=moc(4)) ... */
const moc=n=>{const w=(window.WORDS||{})[SHOT.id]||[];return w[n-1]?w[n-1][0]:SHOT.d*.45};

/* cách đọc cho nhiều cảnh một lúc: camxuc({'nghẹn':'c5_28 c5_29','gọi':'c6_09'}); xem references/giong-va-nhac.md */
function camxuc(m){for(const [cam,ds] of Object.entries(m))for(const id of ds.trim().split(/\s+/)){const s=CHAPTERS.flatMap(c=>c.shots).find(s=>s.id===id);if(!s)throw Error('camxuc: không có cảnh '+id);s.cam=cam}}
/* bảng tiếng của cả phim, viết một chỗ ở cuối scenes.js: amthanh({c1_01:{fx:BUOC(15,0,1.9),amb:'pho',nhac:'căng'}}); xem references/phim.md */
function amthanh(m){const ds=CHAPTERS.flatMap(c=>c.shots);for(const [id,o] of Object.entries(m)){const s=ds.find(s=>s.id===id);if(!s)throw Error('amthanh: không có cảnh '+id);for(const [k,n] of [['fx','sfx'],['amb','amb'],['nhac','nhac']])if(k in o){if(o[k])s[n]=o[k];else delete s[n]}}}
/* bước chân khớp hình: k là số nhân của t trong walk:t*k, từ giây a tới giây b, to dần hoặc nhỏ dần từ v tới w */
const BUOC=(k,a,b,v=1,w=v)=>{const ds=[];for(let t=a+.06;t<b;t+=Math.PI/k)ds.push(`let@${t.toFixed(2)}s*${(v+(w-v)*(t-a)/Math.max(.01,b-a)).toFixed(2)}`);return ds.join('+')};
/* s giây sau khi đọc hết câu (đi cùng fx:'huyt1@sau0.2' và hold) */
const sau=(s=0)=>{const w=(window.WORDS||{})[SHOT.id]||[];return (w.length?w.at(-1)[1]:SHOT.d*.5)+s};

/* ---------- toán và nét cơ bản ---------- */
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=u=>{u=clamp(u);return u*u*(3-2*u)};
const lerp=(a,b,u)=>a+(b-a)*u;
let seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function paint(fill,lw=6){if(fill){g.fillStyle=fill;g.fill()}if(lw){g.lineWidth=lw;g.strokeStyle=INK;g.lineJoin='round';g.lineCap='round';g.stroke()}}
function el(x,y,rx,ry,fill,lw=6,rot=0){g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);paint(fill,lw)}
function rr(x,y,w,h,r,fill,lw=6){g.beginPath();g.roundRect(x,y,w,h,r);paint(fill,lw)}
function poly(pts,fill,lw=6,close=true){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));if(close)g.closePath();paint(fill,lw)}
function line(pts,color=INK,lw=6){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.strokeStyle=color;g.lineWidth=lw;g.lineCap='round';g.lineJoin='round';g.stroke()}
function grad(y0,y1,a,b){const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q}
function fillAll(style){g.fillStyle=style;g.fillRect(-800,-800,W+1600,H+1600)}
function glow(x,y,r,color){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,color);q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
function limb(a,b,c,w,color){g.beginPath();g.moveTo(...a);g.quadraticCurveTo(...b,...c);g.lineCap='round';g.strokeStyle=INK;g.lineWidth=w+12;g.stroke();g.strokeStyle=color;g.lineWidth=w;g.stroke()}
function text(s,x,y,size,color='#fff',align='center'){g.font=`${size}px BVP, sans-serif`;g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.fillText(s,x,y)}
function at(x,y,s,fn,rot=0){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);fn();g.restore()}

/* ---------- mặt ---------- */
/* expr: idle happy laugh shock sad cry pain angry det smug sleep love */
function eyes(x,y,expr,t,dx=50,r=24){
  const blink=(t%2.7)>2.56;
  for(const s of[-1,1]){const ex=x+s*dx;
    if(expr==='laugh'){line([[ex-r,y+6],[ex,y-14],[ex+r,y+6]],INK,10);continue}
    if(expr==='pain'){line([[ex+s*r,y-14],[ex-s*r,y],[ex+s*r,y+14]],INK,10);continue}
    if(expr==='sleep'){line([[ex-r,y],[ex,y+9],[ex+r,y]],INK,9);continue}
    if(expr==='love'){g.beginPath();g.moveTo(ex,y+r);g.bezierCurveTo(ex-r*1.8,y-r*.4,ex-r*.5,y-r*1.5,ex,y-r*.3);g.bezierCurveTo(ex+r*.5,y-r*1.5,ex+r*1.8,y-r*.4,ex,y+r);paint('#ff4d7a',6);continue}
    if(blink){line([[ex-r,y],[ex+r,y]],INK,9);continue}
    const big=expr==='shock'?1.35:1;
    el(ex,y,r*big,r*1.15*big,'#fff',6);
    el(ex,y+3,expr==='shock'?r*.3:r*.58,expr==='shock'?r*.34:r*.7,INK,0);
    el(ex+r*.2,y-r*.2,r*.2,r*.2,'#fff',0);
    if(expr==='angry'||expr==='det')line([[ex-s*30,y-30],[ex+s*30,y-52]],INK,11);
    if(expr==='sad'||expr==='cry'||expr==='shock')line([[ex-s*28,y-r*big-24],[ex+s*28,y-r*big-8]],INK,9);
    if(expr==='smug'){rr(ex-r-4,y-r-8,2*r+8,r+6,4,'#d8cfe8',0);line([[ex-r-4,y-2],[ex+r+4,y-8]],INK,9)}
    if(expr==='cry'){const p=(t*1.6+(s>0?.4:0))%1;el(ex+s*6,y+r+10+p*70,10,16,'#6fc8ff',4)}
  }
}
function mouth(x,y,expr,t){
  if(expr==='shock'){el(x,y+8,22,34,'#5b1f3a',7);el(x,y+28,13,9,'#ff7d8c',0)}
  else if(expr==='laugh'){g.beginPath();g.moveTo(x-44,y-8);g.quadraticCurveTo(x,y+75+6*Math.sin(t*25),x+44,y-8);g.closePath();paint('#5b1f3a',7)}
  else if(expr==='happy'||expr==='love'){g.beginPath();g.moveTo(x-32,y);g.quadraticCurveTo(x,y+40,x+32,y);paint(null,9)}
  else if(expr==='smug'){g.beginPath();g.moveTo(x-30,y+8);g.quadraticCurveTo(x+10,y+22,x+36,y-10);paint(null,9)}
  else if(expr==='sleep')el(x,y+6,12,10+4*Math.sin(t*2),'#5b1f3a',6);
  else if(['sad','cry','pain','angry'].includes(expr)){g.beginPath();g.moveTo(x-30,y+16);g.quadraticCurveTo(x,y-14,x+30,y+16);paint(null,9)}
  else line([[x-22,y+6],[x+22,y+6]],INK,9);
}

/* ---------- nhân vật nhỏ ---------- */
function shoe(x,y,dir,kind){
  if(kind==='iron'){rr(x-52,y-52,104,56,18,'#8d97ad',7);rr(x-56,y-6,112,20,8,'#4a5268',6);for(const i of[-30,0,30])el(x+i,y-30,7,7,'#e8edf7',4);line([[x-36,y-46],[x+30,y-46]],'#fff',6)}
  else if(kind==='bare')el(x+dir*14,y-10,38,18,SKIN,6);
  else if(kind==='boot'){rr(x-40,y-70,80,74,20,'#3d8b57',7);el(x+dir*16,y-6,50,20,'#3d8b57',7)}
  else{const cx=x+dir*14,oval=()=>{g.beginPath();g.ellipse(cx,y-14,50,28,0,0,TAU)};
    oval();paint('#e5484d',0);g.save();oval();g.clip();g.fillStyle='#fff';g.fillRect(cx-60,y,120,30);line([[cx-60,y],[cx+60,y]],INK,5);g.restore();oval();paint(null,7)}
}
/* head: drop round square cat  ·  hair: null spiky long buns bob */
/* tóc dài: hai lọn buông hai bên mặt, chừa trống dưới cằm */
function locks(cx,cy,k,col){for(const d of[-1,1])at(cx,cy,k,()=>{g.beginPath();g.moveTo(d*40,-140);
  g.bezierCurveTo(d*185,-130,d*185,20,d*172,90);g.quadraticCurveTo(d*200,185,d*140,200);g.quadraticCurveTo(d*88,190,d*92,110);g.lineTo(d*60,-20);g.closePath();paint(col,8)})}
function kidHead(o,t,expr){
  const skin=o.skin,style=o.hair?(o.hairStyle||'spiky'):null;
  if(style==='spiky'){g.beginPath();g.moveTo(-135,-10);for(let i=0;i<=8;i++)g.lineTo(-135+i*34,i%2?-190:-105);g.lineTo(135,-10);paint(o.hair,8)}
  if(style==='long')locks(0,0,1,o.hair);
  if(style==='bob')rr(-155,-135,310,250,100,o.hair,8);
  if(style==='buns')for(const s of[-1,1])el(s*125,-105,62,62,o.hair,8);
  const head=style?'round':(o.head||'round');
  if(head==='drop'){g.beginPath();g.moveTo(10,-205);g.bezierCurveTo(40,-140,135,-100,135,5);g.bezierCurveTo(135,90,70,135,0,135);g.bezierCurveTo(-70,135,-135,90,-135,5);g.bezierCurveTo(-135,-95,-40,-120,10,-205);g.closePath();paint(skin,8)}
  else if(head==='square')rr(-135,-130,270,265,70,skin,8);
  else{if(head==='cat')for(const s of[-1,1])poly([[s*125,-40],[s*130,-185],[s*30,-125]],skin,8);el(0,0,135,135,skin,8)}
  if(style){g.beginPath();g.moveTo(-134,-20);g.arc(0,0,135,Math.PI+.15,TAU-.15);g.quadraticCurveTo(60,-95,0,-70);g.quadraticCurveTo(-60,-105,-134,-20);paint(o.hair,8)}
  else el(-80,-55,20,32,'rgba(255,255,255,.95)',0,.6);
  eyes(0,5,expr,t);mouth(0,68,expr,t);
  el(-95,55,22,13,'rgba(255,110,140,.45)',0);el(95,55,22,13,'rgba(255,110,140,.45)',0);
}
/* (x,y) = điểm giữa hai bàn chân; cao khoảng 620*s.
   arms: down up out hold face point phone wave · walk: pha bước (vd t*6) · shoes: sneaker iron boot bare */
function kid(x,y,s,o={}){
  o={...HERO,shoes:'sneaker',head:'round',...o};
  const t=o.t||0,expr=o.expr||'idle',walk=o.walk||0,br=Math.sin(t*3.2)*4;
  g.save();g.translate(x,y);g.rotate(o.rot||0);g.scale(s*(o.flip?-1:1),s*(o.squash||1));
  if(!o.noShadow)el(0,12,130,22,'rgba(20,10,40,.22)',0);
  const st=Math.sin(walk)*34,l1=walk?Math.max(0,Math.cos(walk))*26:0,l2=walk?Math.max(0,-Math.cos(walk))*26:0;
  limb([-38,-150],[-48,-90],[-52+st,-24-l1],38,o.pants);limb([38,-150],[48,-90],[52-st,-24-l2],38,o.pants);
  shoe(-52+st,-6-l1,-1,o.shoes);shoe(52-st,-6-l2,1,o.shoes);
  g.translate(0,br*.6);
  poly([[-72,-306],[72,-306],[108,-128],[0,-112],[-108,-128]],o.coat,8);
  poly([[30,-300],[72,-306],[108,-128],[55,-120]],o.shade,0);
  line([[0,-290],[0,-118]],INK,5);for(const yy of[-255,-210,-165])el(18,yy,8,8,'#fff',4);
  const wave=Math.sin(t*10)*30;
  const hands={down:[[-128,-160],[128,-160]],up:[[-175,-440],[175,-440]],out:[[-200,-250],[200,-250]],
    hold:[[-60,-170],[60,-170]],face:[[-95,-345],[95,-345]],point:[[-128,-160],[215,-290]],
    phone:[[-128,-160],[120,-330]],wave:[[-128,-160],[195+wave,-420]]}[o.arms||'down'];
  hands.forEach((h,i)=>{const sd=i?1:-1;limb([sd*68,-282],[sd*135,(h[1]-282)/2-10],h,36,o.coat);el(h[0],h[1],27,27,o.skin,7)});
  at(0,-420,1,()=>{g.rotate((o.tilt||0)+Math.sin(t*1.7)*.025);kidHead(o,t,expr)});
  g.restore();
}
/* nhân vật chính của dự án */
const hero=(x,y,s,o={})=>kid(x,y,s,{...HERO,...o});

/* ---------- người lớn ---------- */
const GRANDPA={coat:'#2f9e6a',dark:'#1f7a4f',pants:'#6b5a4a',hair:'#f3f4fa',hairStyle:'curls',glasses:true,mustache:true};
const GRANDMA={coat:'#e5484d',dark:'#b92f3c',pants:'#3f5aa8',hair:'#d9dbe6',hairStyle:'bun',glasses:true};
const DAD={coat:'#3f8cff',dark:'#2c68cc',pants:'#3a3550',hair:'#4a2f1d',hairStyle:'short',mustache:true};
const MOM={coat:'#8b6cf0',dark:'#6c4cd0',pants:'#3a3550',hair:'#7a3b1a',hairStyle:'long'};
/* cao khoảng 600*s; arms: down hold shh cross up out */
function adult(x,y,s,o={}){
  o={...DAD,mustache:false,skin:TAN,...o};
  const t=o.t||0,expr=o.expr||'idle',br=Math.sin(t*2.4)*4;
  g.save();g.translate(x,y);g.scale(s*(o.flip?-1:1),s);
  if(!o.noShadow)el(0,12,140,22,'rgba(20,10,40,.22)',0);
  limb([-40,-140],[-45,-80],[-50,-20],46,o.pants);limb([40,-140],[45,-80],[50,-20],46,o.pants);
  el(-64,-10,46,22,'#3b2f2a',7);el(64,-10,46,22,'#3b2f2a',7);
  g.translate(0,br*.6);
  rr(-110,-330,220,220,80,o.coat,8);line([[0,-300],[0,-120]],o.dark,14);for(const yy of[-250,-200,-150])el(22,yy,9,9,'#ffe08a',4);
  const hands={down:[[-130,-160],[130,-160]],hold:[[-75,-200],[75,-200]],shh:[[-130,-160],[8,-345]],cross:[[55,-215],[-55,-235]],
    up:[[-180,-480],[180,-480]],out:[[-210,-260],[210,-260]]};
  const pose=hands[o.arms]||hands[{wave:'up',point:'out',face:'hold',phone:'hold'}[o.arms]]||hands.down;
  const drawArms=()=>pose.forEach((h,i)=>{const sd=i?1:-1;limb([sd*85,-285],[sd*150,-210],h,42,o.coat);el(h[0],h[1],27,27,o.skin,7)});
  if(o.arms!=='shh')drawArms();
  if(o.hairStyle==='long')locks(0,-445,.95,o.hair);
  if(o.hairStyle==='bun')el(0,-600,62,55,o.hair,8);
  el(0,-440,125,128,o.skin,8);
  el(-128,-430,26,34,o.skin,7);el(128,-430,26,34,o.skin,7);
  if(o.hairStyle==='curls'){for(const sd of[-1,1]){el(sd*112,-500,34,44,o.hair,6);el(sd*90,-540,30,30,o.hair,6)}el(-45,-535,30,16,'rgba(255,255,255,.7)',0,-.5)}
  else{g.beginPath();g.moveTo(-124,-455);g.arc(0,-445,127,Math.PI+.08,TAU-.08);g.quadraticCurveTo(50,-535,0,-515);g.quadraticCurveTo(-60,-545,-124,-455);paint(o.hair,7)}
  eyes(0,-445,expr,t,48,17);
  if(o.glasses)for(const sd of[-1,1]){el(sd*50,-442,43,43,'rgba(190,235,255,.18)',0);g.beginPath();g.arc(sd*50,-442,43,0,TAU);g.lineWidth=8;g.strokeStyle='#5a3d1e';g.stroke()}
  if(o.glasses)line([[-8,-445],[8,-445]],'#5a3d1e',8);
  for(const sd of[-1,1])line([[sd*22,-505+(expr==='angry'?26:0)],[sd*82,-505]],o.hair,17);
  const lady=!o.mustache&&(o.hairStyle==='long'||o.hairStyle==='bun');
  if(lady){el(0,-405,11,10,'#e9ab82',0);for(const sd of[-1,1]){el(sd*82,-405,22,13,'rgba(235,90,110,.45)',0);line([[sd*66,-458],[sd*80,-470]],INK,6)}}
  else el(0,-400,24,28,'#e9ab82',6);
  if(o.mustache){g.beginPath();g.moveTo(0,-378);g.quadraticCurveTo(-60,-395,-95,-345);g.quadraticCurveTo(-45,-330,0,-355);g.quadraticCurveTo(45,-330,95,-345);g.quadraticCurveTo(60,-395,0,-378);paint(o.hair,7)}
  else at(0,-370,.75,()=>mouth(0,0,expr,t));
  if(o.arms==='shh')drawArms();
  g.restore();
}

/* ---------- bối cảnh (vẽ rộng hơn khung để máy quay không lộ mép) ---------- */
function cloud(x,y,s){at(x,y,s,()=>{g.beginPath();g.arc(-70,10,50,0,TAU);g.arc(0,-20,75,0,TAU);g.arc(80,8,55,0,TAU);g.rect(-70,8,150,52);g.fillStyle='#fff';g.fill()})}
function bird(x,y,t){const f=Math.sin(t*9)*14;line([[x-30,y-f],[x,y],[x+30,y-f]],INK,6)}
function bgSky(t,a='#2f9bff',b='#bfe8ff'){g.fillStyle=grad(-200,H,a,b);g.fillRect(-800,-1400,W+1600,H+2200);for(let i=0;i<6;i++)cloud(((i*430+t*30)%2600)-300,110+(i%3)*110,.8+(i%2)*.4)}
function tree(x,y,s,rot=0){at(x,y,s,()=>{poly([[-38,0],[-24,-260],[24,-260],[38,0]],'#8a5a33',8);for(const[a,b,r]of[[-105,-290,105],[110,-300,100],[0,-390,135],[0,-280,100]])el(a,b,r,r*.9,'#3fb85a',8);el(-30,-420,50,35,'#7fdc74',0)},rot)}
function house(x,y,w,h,col){rr(x,y-h,w,h,8,col,7);poly([[x-30,y-h],[x+w/2,y-h-120],[x+w+30,y-h]],'#e2603f',8);for(let i=0;i<2;i++){const wx=x+40+i*(w-140);rr(wx,y-h+55,60,80,10,'#8fd3ff',6);rr(wx-8,y-h+135,76,18,6,'#c9774a',5);for(let k=0;k<3;k++)el(wx+10+k*20,y-h+132,9,9,['#ff5d7a','#ffd23f','#ff5d7a'][k],4)}rr(x+w/2-35,y-100,70,100,10,'#7a4a2b',6)}
function ground(y,a='#f2c480',b='#d99a5b'){g.fillStyle=grad(y,H+300,a,b);g.fillRect(-800,y,W+1600,1100);line([[-800,y],[W+800,y]],INK,7)}
function flowers(y,n=14){seed=23;for(let i=0;i<n;i++){const x=rnd()*W,yy=y+20+rnd()*50;line([[x,yy],[x,yy+22]],'#2e8b47',5);el(x,yy,11,11,['#ff5d7a','#ffd23f','#fff','#b08bff'][i%4],4)}}
function bgStreet(t){bgSky(t);bird((t*90+300)%2200,250,t);bird((t*90+420)%2200,200,t+.3);el(300,860,560,260,'#86d26b',7);el(1500,880,700,300,'#73c65f',7);house(60,800,330,330,'#ffe2a8');house(470,800,260,260,'#ffc4c4');house(1450,800,370,350,'#c9e4ff');tree(1310,800,.8);tree(830,800,.55);ground(800);flowers(800)}
function bgSchool(t,o={}){bgSky(t);tree(150,830,1.1);tree(1790,830,1);rr(330,330,1260,500,10,'#ffe7b0',8);poly([[290,335],[960,140],[1630,335]],'#d9543c',9);
  el(960,265,52,52,'#fff',8);line([[960,265],[960,232]],INK,7);line([[960,265],[985,275]],INK,7);
  for(let r=0;r<2;r++)for(let i=0;i<6;i++)if(!(r===1&&(i===2||i===3))){const x=400+i*195,y=390+r*200;rr(x,y,120,135,12,'#7fcaff',7);line([[x+60,y+4],[x+60,y+131]],INK,5);line([[x+15,y+55],[x+45,y+22]],'rgba(255,255,255,.8)',9)}
  rr(860,610,200,220,90,'#8a5a33',8);rr(710,345,500,44,10,'#fff',5);text(o.name||'TRƯỜNG HOA NẮNG',960,368,30,INK);
  if(o.hole)poly([[840,190],[900,230],[935,170],[975,240],[1050,200],[1020,270],[1090,300],[860,305],[800,270],[880,260]],'#2a1b2e',8);
  ground(830,'#e9d3a2','#c9a266')}
function bgRoom(t,o={}){const night=o.night;g.fillStyle=grad(0,850,night?'#1c2458':'#ffd99a',night?'#34407f':'#ffbf73');fillAll(g.fillStyle);
  rr(1330,150,360,330,16,night?'#0d1440':'#aee2ff',10);line([[1510,150],[1510,480]],INK,9);line([[1330,315],[1690,315]],INK,9);
  if(night){el(1600,230,42,42,'#fff2b0',5);for(let i=0;i<9;i++)el(1350+(i*97)%320,180+(i*53)%270,4,4,'#fff',0)}
  for(const sd of[0,1])poly([[1300+sd*420,130],[1360+sd*300,130],[1340+sd*340,330],[1300+sd*420,500]],night?'#5b3f8f':'#ff7a6b',7);
  rr(180,200,330,230,12,'#8a5a33',9);rr(205,225,280,180,6,night?'#4a5aa0':'#8fd3ff',0);el(345,320,55,55,TAN,5);
  g.fillStyle=grad(850,H+300,night?'#2b2250':'#b9713d',night?'#1a1535':'#8a4f28');g.fillRect(-800,850,W+1600,1100);line([[-800,850],[W+800,850]],INK,7);
  for(let x=-700;x<2700;x+=230)line([[x,855],[x-190,1400]],'rgba(20,10,30,.35)',5)}
function bgCity(t,o={}){const night=o.night;if(night){fillAll(grad(0,H,'#141a4d','#4a3b85'));seed=31;for(let i=0;i<60;i++)el(rnd()*W,rnd()*420,3,3,'#fff',0);el(1650,170,75,75,'#fff2b0',6);el(1622,150,62,62,'#1b215a',0)}else bgSky(t);
  seed=41;for(let i=0,x=-200;x<2100;i++){const w=170+rnd()*130,h=280+rnd()*330;rr(x,830-h,w,h,8,night?['#2b2f6b','#3a2f6e','#243a6e'][i%3]:['#ffb4a2','#a8d0ff','#ffe29a'][i%3],7);
    for(let wy=830-h+30;wy<770;wy+=75)for(let wx=x+25;wx<x+w-50;wx+=62)rr(wx,wy,34,46,6,night?(rnd()>.45?'#ffd95e':'#10143a'):'#7fcaff',4);x+=w+14}
  ground(830,night?'#3b3a63':'#b9bccb',night?'#222140':'#8b8fa3');for(let x=-500;x<2500;x+=260)rr(x,985,130,20,6,night?'#8a86b8':'#fff',0)}
function bgForest(t){bgSky(t,'#4fb3ff','#d8f6c8');for(let i=0;i<12;i++)tree(i*180-60,800,.75+(i%3)*.12);for(let i=0;i<6;i++)tree(i*420-100+(i%2)*90,850,1.15);ground(850,'#86d26b','#3f9e55');flowers(850,30)}
function bgClassroom(t){fillAll(grad(0,850,'#cfeedd','#a9dcc4'));rr(420,170,1080,430,14,'#8a5a33',9);rr(445,195,1030,380,6,'#2f6b4f',6);
  text('2 + 2 = 4',720,300,70,'rgba(255,255,255,.85)');line([[560,420],[900,420]],'rgba(255,255,255,.6)',8);line([[1100,470],[1220,280],[1340,470],[1100,470]],'#ffe08a',8);
  el(1700,240,65,65,'#fff',9);line([[1700,240],[1700,198]],INK,8);line([[1700,240],[1728,255]],INK,8);
  ground(850,'#e0b074','#b97f45');for(const x of[170,1750]){rr(x-150,760,300,40,10,'#c9874f',8);line([[x-110,800],[x-110,980]],INK,16);line([[x+110,800],[x+110,980]],INK,16)}}
function bgWater(t){fillAll(grad(0,H,'#59d0ff','#06326e'));for(let i=0;i<6;i++){const x=i*380-100+Math.sin(t+i)*40;g.fillStyle='rgba(255,255,255,.1)';g.beginPath();g.moveTo(x,-200);g.lineTo(x+120,-200);g.lineTo(x+420,H+200);g.lineTo(x+180,H+200);g.fill()}
  seed=51;for(let i=0;i<34;i++){const x=rnd()*W,r=6+rnd()*16,y=H-((t*(60+rnd()*90)+rnd()*H)%H);el(x,y,r,r,'rgba(255,255,255,.35)',3)}
  ground(940,'#f5d79a','#c9a266');for(let i=0;i<9;i++){const x=i*240+40;line([[x,950],[x+Math.sin(t*2+i)*30,860],[x+Math.sin(t*2+i+1)*40,780]],'#2e9e5b',22)}}
/* nền kịch tính cho cú sốc / cận cảnh */
function bgBurst(t,a='#5b2bd6',b='#ff6aa8',ray='rgba(255,240,150,.8)',cx=960,cy=540){fillAll(grad(0,H,a,b));burst(cx,cy,t,ray)}

/* ---------- đạo cụ ---------- */
function gift(x,y,s=1){at(x,y,s,()=>{rr(-130,-75,260,150,16,'#e5484d',8);rr(-145,-105,290,50,14,'#ff6a6a',8);rr(-18,-105,36,180,4,'#ffd23f',6);el(-45,-115,45,25,'#ffd23f',6,.4);el(45,-115,45,25,'#ffd23f',6,-.4)})}
function bed(x,y,t,o={}){/* (x,y) = góc trên trái thành giường; người nằm: chỉ vẽ đầu trên gối, không xoay cả thân */
  rr(x,y,1270,330,30,'#8a5a33',9);rr(x,y-120,130,450,30,'#6d4426',9);el(x+310,y,170,80,'#fff',7);
  rr(x+290,y+50,970,240,60,o.blanket||'#6c7bd6',9);for(let i=0;i<5;i++)line([[x+430+i*170,y+60],[x+410+i*170,y+280]],'rgba(255,255,255,.3)',16);
  at(x+310,y-25,1,()=>kidHead({...HERO,...o.who},t,o.expr||'sleep'),-.35);el(x+390,y+80,30,30,SKIN,7)}
function phone(x,y,s,screen){at(x,y,s,()=>{rr(-165,-295,330,590,44,'#14121f',10);rr(-143,-255,286,490,16,'#7ec8ff',0);
  if(screen){g.save();g.beginPath();g.rect(-143,-255,286,490);g.clip();screen();g.restore()}el(-110,-220,14,14,'#ff3b3b',0);text('REC',-85,-219,30,'#fff','left')})}
function turtle(x,y,t,s=1){at(x,y,s,()=>{el(0,-55,85,55,'#4fae5b',7);for(const a of[-40,10,45])el(a,-60,17,14,'#8be08a',4);el(100,-62,34,28,'#a8e27c',6);el(110,-70,6,6,INK,0);for(const a of[-55,45])el(a+Math.sin(t*14+a)*10,-8,20,14,'#a8e27c',5)})}
function sign(x,y,label,s=1){at(x,y,s,()=>{rr(-12,0,24,260,6,'#8d97ad',6);el(0,-90,150,150,'#fff',8);g.beginPath();g.arc(0,-90,128,0,TAU);g.strokeStyle='#e5484d';g.lineWidth=30;g.stroke();line([[-90,-180],[90,0]],'#e5484d',26);g.lineWidth=14;g.strokeStyle='#fff';g.font='66px BVP, sans-serif';g.textAlign='center';g.textBaseline='middle';g.strokeText(label,0,-90);text(label,0,-90,66,INK)})}
function clockFace(x,y,r,t,speed=1){el(x,y,r,r,'#fff',12);for(let i=0;i<12;i++){const a=i/12*TAU;line([[x+Math.cos(a)*r*.82,y+Math.sin(a)*r*.82],[x+Math.cos(a)*r*.92,y+Math.sin(a)*r*.92]],INK,8)}
  const a=t*speed;line([[x,y],[x+Math.sin(a)*r*.75,y-Math.cos(a)*r*.75]],INK,12);line([[x,y],[x+Math.sin(a/12)*r*.5,y-Math.cos(a/12)*r*.5]],'#e5484d',16);el(x,y,14,14,INK,0)}
function coin(x,y,r,label='1'){el(x,y,r,r,'#ffd23f',7);el(x,y,r*.72,r*.72,'#ffe784',5);text(label,x,y,r*.8,INK)}
/* biểu tượng cảm xúc trên đầu (thay cho thoại): ? ! … heart idea */
function emote(x,y,kind,t,s=1){const k=Math.min(1,t/.25);at(x,y+Math.sin(t*4)*8,s*(.4+.6*ease(k)),()=>{el(0,0,75,70,'#fff',8);poly([[-25,58],[-45,110],[18,66]],'#fff',8);el(0,0,70,65,'#fff',0);
  if(kind==='heart')eyes(0,0,'love',0,0,34);else if(kind==='idea'){el(0,-10,28,30,'#ffd23f',6);rr(-14,18,28,22,6,'#8d97ad',5)}else text(kind,0,4,88,kind==='!'?'#e5484d':INK)})}

/* ---------- hiệu ứng ---------- */
function cracks(x,y,u,s=1){seed=7;for(let i=0;i<9;i++){let a=i/9*TAU,px=x,py=y,pts=[[x,y]];for(let k=0;k<4;k++){a+=(rnd()-.5);px+=Math.cos(a)*75*s*u;py+=Math.sin(a)*30*s*u;pts.push([px,py])}line(pts,INK,9*s)}}
function dust(x,y,u,n=14){if(u<=0||u>=1)return;seed=11;g.globalAlpha=1-u;for(let i=0;i<n;i++){const d=(rnd()-.5)*2;el(x+d*520*ease(u),y-rnd()*130*u,30+rnd()*55*u,28+rnd()*40*u,'#fff3dc',5)}g.globalAlpha=1}
function burst(cx,cy,t,color='rgba(255,255,255,.75)'){seed=3+Math.floor(t*12);g.fillStyle=color;for(let i=0;i<46;i++){const a=rnd()*TAU,r=520+rnd()*260;g.beginPath();g.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);g.lineTo(cx+Math.cos(a-.012)*1800,cy+Math.sin(a-.012)*1800);g.lineTo(cx+Math.cos(a+.012)*1800,cy+Math.sin(a+.012)*1800);g.fill()}}
function rings(x,y,p0){g.lineWidth=18;for(let i=0;i<3;i++){const p=p0*1.4-i*.18;if(p>0&&p<1){g.strokeStyle=`rgba(255,255,255,${1-p})`;g.beginPath();g.ellipse(x,y,p*1300,p*330,0,0,TAU);g.stroke()}}}
function spark(x,y,r,a=1){g.globalAlpha=a;poly([[x,y-r],[x+r*.25,y-r*.25],[x+r,y],[x+r*.25,y+r*.25],[x,y+r],[x-r*.25,y+r*.25],[x-r,y],[x-r*.25,y-r*.25]],'#fff6a8',4);g.globalAlpha=1}
function sparkles(t,n=14){for(let i=0;i<n;i++)spark(200+(i*347)%1550,110+(i*223)%700,18+i%3*10,.4+.6*Math.abs(Math.sin(t*4+i)))}
function zzz(x,y,t){for(let i=0;i<3;i++){const p=(t*.6+i*.33)%1;g.globalAlpha=1-p;text('z',x+p*120,y-p*220,60);g.globalAlpha=1}}
function flash(t,len=.5){const q=1-ease(t/len);if(q>0)fillAll(`rgba(255,255,255,${q})`)}
function tint(color='rgba(30,10,60,.4)'){fillAll(color)}

/* ---------- máy quay theo "motion" của shot ---------- */
function camera(motion,t,d,sc){
  if(cv.height>cv.width)return portrait(motion,t,d,sc);
  const u=clamp(t/Math.max(d,.1)),[fx,fy]=sc.focus||[960,600],hit=sc.hit||0;
  let z=1.02+.13*u,dx=0,sx=0,sy=0;
  if(motion==='dung')z=1.04;else if(motion==='day')z=1.03+.11*ease(u);else if(motion==='lui')z=1.14-.11*ease(u);   // kiểu phim: đứng yên, đẩy vào chậm, lùi ra chậm
  if(motion==='zoom_out')z=1.16-.13*u;
  else if(motion==='pan_left'||motion==='pan_right'){z=1.14;dx=(motion==='pan_left'?-1:1)*110*(1-2*u)}
  else if(motion==='punch')z=1.02+.13*(1-(1-clamp(t/.22))**3)+.03*u;
  else if(motion==='shake'){z=1.08;if(t>=hit){const a=42*Math.exp(-3.2*(t-hit));sx=a*Math.sin(t*67);sy=a*Math.cos(t*53)}}
  g.translate(fx+dx+sx,fy+sy);g.scale(z*(sc.zoom||1),z*(sc.zoom||1));g.translate(-fx,-fy);
}
/* SCENES[id] = {draw(t,d), focus:[x,y], zoom:1, hit:giây va chạm} */
/* short dọc 1080x1920: thế giới vẽ vẫn 1920x1080, máy quay chọn một khung đứng.
   f:[x,y] = điểm giữa khung, z = độ phóng (mặc định 1.35 -> thấy rộng 800, cao 1420) */
function portrait(motion,t,d,sc){
  const u=clamp(t/Math.max(d,.1)),[fx,fy]=sc.focus||[960,640],hit=sc.hit||0;
  let z=1+.08*u,dx=0,sx=0,sy=0;
  if(motion==='dung')z=1.02;else if(motion==='day')z=1+.09*ease(u);else if(motion==='lui')z=1.09-.09*ease(u);
  if(motion==='zoom_out')z=1.08-.08*u;
  else if(motion==='pan_left'||motion==='pan_right'){z=1.06;dx=(motion==='pan_left'?-1:1)*60*(1-2*u)}
  else if(motion==='punch')z=1+.08*(1-(1-clamp(t/.22))**3)+.02*u;
  else if(motion==='shake'){z=1.05;if(t>=hit){const a=30*Math.exp(-3.2*(t-hit));sx=a*Math.sin(t*67);sy=a*Math.cos(t*53)}}
  g.translate(cv.width/2+sx,cv.height/2+sy);g.scale(z*(sc.zoom||1.35),z*(sc.zoom||1.35));g.translate(-fx+dx,-fy)}
let SHOT={id:null,t:0,d:1};
function frame(id,motion,t,d){
  const sc=SCENES[id];g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);
  SHOT={id,t,d};if(typeof setTalk==='function')setTalk(sc.who,(window.WORDS||{})[id],t);camera(motion,t,d,sc);sc.draw(t,d);if(typeof drawAir==='function')drawAir(t);g.restore();return cv.toDataURL('image/jpeg',.93);
}
