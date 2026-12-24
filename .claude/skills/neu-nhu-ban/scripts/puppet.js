/* Con rối 2D đứng trong sân khấu 3D: viền tím than dày, tay chân ghép khúc, mắt đặc có mí ngang, đổ khối nhẹ.
   puppet(x,y,s,o)  (x,y) = giữa hai bàn chân, nhân vật chính cao 640*s. act(v,[x,z],o) đặt vào sân khấu v.
   o: id t expr turn(-1..1) back arms walk sit talk tint head hair hairStyle glasses stache coat pants top h bust */
const INK2='#210055';let INKC=INK2;
const HERO3={head:'drop',coat:'#ffc814',pants:'#2f4fa8',shoe:'#e5484d'};   // nhân vật chính: đầu giọt nước, áo mưa vàng
const EXPR={   // lid: mí che (0 mở..1 nhắm) · tilt: mí/mày chúc vào (+) hay xuôi ra (-) · brow: mày cao · m: miệng · big: cỡ mắt
  idle:{lid:.5,tilt:0,brow:0,m:'flat'},open:{lid:0,tilt:0,brow:12,m:'small'},smug:{lid:.52,tilt:0,brow:0,one:16,m:'smirk'},
  shock:{lid:0,tilt:-.12,brow:30,m:'o',big:1.18},angry:{lid:.42,tilt:.3,brow:-8,m:'down'},det:{lid:.45,tilt:.2,brow:-4,m:'flat'},
  sad:{lid:.3,tilt:-.28,brow:10,m:'down'},cry:{lid:.3,tilt:-.32,brow:12,m:'down',tear:1},happy:{shut:1,brow:12,m:'grin',blush:1},
  smile:{lid:.35,tilt:0,brow:6,m:'smile'},doubt:{lid:.5,tilt:0,brow:-4,one:24,m:'skew'},sleep:{lid:1,tilt:0,brow:0,m:'small'},touched:{lid:0,tilt:-.25,brow:16,m:'small',big:1.12,wet:1}};
let TALK={who:null,open:0};
function lum(c,k){const n=parseInt(c.slice(1),16),f=v=>Math.round(k>0?v+(255-v)*k:v*(1+k)),r=f(n>>16),gg=f(n>>8&255),b=f(n&255);return`rgb(${r},${gg},${b})`}
function ink(lw=11){g.lineWidth=lw;g.strokeStyle=INKC;g.lineJoin=g.lineCap='round';g.stroke()}
/* một khúc tay/chân: viên nang ba tông (sáng, nền, bóng), các mảng bo tròn */
function seg(a,b,w0,w1,col,lw=12){const an=Math.atan2(b[1]-a[1],b[0]-a[0]),L=Math.hypot(b[0]-a[0],b[1]-a[1]);g.save();g.translate(...a);g.rotate(an);const f=Math.cos(an)<-.05?-1:1;
  const p=()=>{g.beginPath();g.arc(0,0,w0/2,Math.PI/2,-Math.PI/2);g.lineTo(L,-w1/2);g.arc(L,0,w1/2,-Math.PI/2,Math.PI/2);g.closePath()};
  p();g.fillStyle=col;g.fill();g.save();p();g.clip();
  g.fillStyle=lum(col,-.24);g.beginPath();g.roundRect(-w0*.62,f>0?w0*.06:-w0*.72,L+w0*1.05,w0*.66,w0*.3);g.fill();
  g.fillStyle=lum(col,.26);g.beginPath();g.roundRect(-w0*.2,f*-w0*.27-w0*.075,L*.72+w0*.2,w0*.15,w0*.08);g.fill();
  g.fillStyle=lum(col,.1);g.beginPath();g.roundRect(-w0*.2,f*-w0*.09-w0*.03,L*.5+w0*.2,w0*.06,w0*.03);g.fill();g.restore();p();ink(lw);g.restore()}
/* hand: relax fist open point */
function hand(x,y,rot,kind,col,sd,k=1.32){g.save();g.translate(x,y);g.rotate(rot);g.scale(k,sd*k);if(col==='#fdf9ff')col='#f6eafb';const sh=lum(col[0]==='#'?col:'#f6eafb',-.13);
  const fin=(a,l,w=19,ox=4,oy=0)=>{g.save();g.translate(ox,oy);g.rotate(a);const p=()=>{g.beginPath();g.roundRect(0,-w/2,l,w,w/2)};p();g.fillStyle=col;g.fill();g.save();p();g.clip();g.fillStyle=sh;g.fillRect(0,w*.16,l,w);g.restore();p();ink(6.5);g.restore()};
  const palm=()=>{const p=()=>{g.beginPath();g.ellipse(2,0,26,25,0,0,TAU)};p();g.fillStyle=col;g.fill();g.save();p();g.clip();g.fillStyle=sh;g.beginPath();g.ellipse(-4,17,30,15,0,0,TAU);g.fill();g.restore();p();ink(7)};
  if(kind==='open'){fin(-.78,50,18,8,-12);fin(-.36,58,19,12,-7);fin(.04,56,19,14,2);fin(.42,48,17,10,11);palm();fin(-1.75,36,18,0,-10)}
  else if(kind==='point'){fin(0,62,20,8,-9);palm();fin(.05,24,17,10,4);fin(.12,21,16,8,17);fin(-1.1,30,17,0,-14)}
  else if(kind==='fist'){palm();fin(0,25,17,6,-13);fin(.04,27,17,7,0);fin(.08,24,16,5,13);fin(.9,28,16,-6,-14)}
  else{fin(-.18,42,18,12,-13);fin(0,46,19,13,-3);fin(.16,43,18,12,8);fin(.36,36,16,7,16);palm();fin(-.85,34,18,2,-14)}
  g.restore()}
const ARMS={ // [khuỷu, bàn tay, góc bàn tay, kiểu tay] cho tay trái (đối xứng sang phải)
  down:[[-122,-205],[-112,-120],1.6,'relax'],hip:[[-168,-205],[-92,-150],.3,'fist'],up:[[-175,-330],[-165,-440],-1.6,'open'],hold:[[-136,-196],[-46,-196],-.25,'fist'],
  wave:[[-172,-250],[-205,-365],-1.5,'open'],point:[[-150,-265],[-245,-300],3.05,'point'],shrug:[[-140,-190],[-215,-225],2.9,'open'],chin:[[-146,-196],[-66,-276],-1.2,'fist'],
  desk:[[-150,-190],[-85,-168],.1,'relax'],head:[[-190,-330],[-128,-420],-.9,'fist'],cross:[[-128,-205],[20,-222],-.1,'fist']};
function headPath(kind){g.beginPath();if(kind==='drop'){g.moveTo(8,-232);g.bezierCurveTo(34,-160,142,-108,142,8);g.bezierCurveTo(142,92,76,140,0,140);g.bezierCurveTo(-76,140,-142,92,-142,8);g.bezierCurveTo(-142,-104,-40,-132,8,-232);g.closePath()}else g.ellipse(0,0,140,138,0,0,TAU)}
function hairBack(o){const c=o.hair,st=o.hairStyle;if(st==='bun'){g.beginPath();g.ellipse(-20,-165,58,52,0,0,TAU);g.fillStyle=c;g.fill();ink()}
  if(st==='long'){g.beginPath();g.moveTo(-150,-20);g.bezierCurveTo(-190,120,-150,210,-120,215);g.lineTo(120,215);g.bezierCurveTo(150,210,190,120,150,-20);g.closePath();g.fillStyle=lum(c,-.25);g.fill();ink()}}
function hairFront(o,turn){const c=o.hair,st=o.hairStyle,q=turn*30;g.beginPath();
  if(st==='bald'){for(const s of[-1,1]){g.beginPath();g.ellipse(s*132,-8,24,48,0,0,TAU);g.fillStyle=c;g.fill();ink()}return}
  if(st==='spiky'){g.moveTo(-146,-10);[[-172,-92],[-128,-88],[-140,-168],[-82,-132],[-70,-212],[-22,-146],[10,-222],[44,-144],[92,-196],[98,-118],[158,-140],[136,-72],[172,-60],[146,-10]].forEach(p=>g.lineTo(...p));g.lineTo(100+q,-62);g.lineTo(52+q,-34);g.lineTo(8+q,-70);g.lineTo(-46+q,-36);g.lineTo(-92+q,-66);g.closePath()}
  else{g.moveTo(-149,st==='bowl'?22:-6);g.bezierCurveTo(-168,-110,-90,-160,0,-160);g.bezierCurveTo(90,-160,168,-110,149,st==='bowl'?22:-6);
    if(st==='bowl'){g.lineTo(122,-44);g.lineTo(-122,-44)}else{g.quadraticCurveTo(110+q,-84,36+q,-96);g.quadraticCurveTo(-60+q,-88,-149,-6)}g.closePath()}
  g.fillStyle=c;g.fill();ink(12);g.save();g.clip();g.strokeStyle=lum(c,.2);g.lineWidth=5;for(let i=-4;i<=4;i++){g.beginPath();g.moveTo(-10,-168);g.quadraticCurveTo(i*34,-140,i*42,-40);g.stroke()}g.restore()}
function face(o,t){
  const e=EXPR[o.expr]||EXPR.idle,turn=o.turn||0,dx=turn*42,blink=!e.shut&&((t+(o.seed||0))%3.1)>2.98,L=blink?1:(e.lid||0);
  const talk=o.id&&TALK.who===o.id?TALK.open:(o.talk||0);
  const ey=16,rx=31*(e.big||1),ry=38*(e.big||1);
  for(const s of[-1,1]){const nar=1-Math.max(0,s*turn)*.28,x=s*62*nar+dx,rX=rx*nar;g.save();g.translate(x,ey);
    if(e.shut){g.beginPath();g.moveTo(-rX,8);g.quadraticCurveTo(0,-36,rX,8);ink(16)}
    else if(L>=1){g.beginPath();g.moveTo(-rX-8,4);g.lineTo(rX+8,4);ink(17)}
    else{const top=-ry+2*ry*L,tl=(e.tilt||0)*s;
      g.save();if(L>0){g.beginPath();g.moveTo(-90,top-90*-tl);g.lineTo(90,top-90*tl);g.lineTo(90,120);g.lineTo(-90,120);g.closePath();g.clip()}
      g.beginPath();if(L>.3)g.roundRect(-rX,-ry,rX*2,ry*1.86,[10,10,rX*.8,rX*.8]);else g.ellipse(0,0,rX,ry,0,0,TAU);const q=g.createLinearGradient(0,-ry,0,ry);q.addColorStop(0,INKC);q.addColorStop(.6,INKC);q.addColorStop(1,INKC===INK2?'#5a2a9a':INKC);g.fillStyle=q;g.fill();
      if(L<.45&&!o.shadow){g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.ellipse(-8+turn*8,-ry*(L?.02:.36),8*(e.wet?1.5:1),11*(e.wet?1.4:1),0,0,TAU);g.ellipse(10+turn*8,ry*.32,5,6,0,0,TAU);g.fill()}
      else if(!o.shadow){g.fillStyle='rgba(214,200,240,.9)';g.beginPath();g.ellipse(-9+turn*8,top+15,7,7,0,0,TAU);g.fill()}g.restore();
      if(L>0){const w=rX+10;g.beginPath();g.moveTo(-w,top+w*tl);g.lineTo(w,top-w*tl);ink(20)}}
    const by=-ry-30-(e.brow||0)-(s>0&&e.one?e.one:0),bt=(e.tilt||0)*1.1*s;g.beginPath();const cut=Math.max(0,s*turn)*20;g.moveTo(-38*nar+(s<0?cut:0),by+38*bt+(s<0?5:-2));g.quadraticCurveTo(0,by-10,38*nar-(s>0?cut:0),by-38*bt+(s<0?-2:5));ink(21);
    if(e.tear){const p=(t*.9+(s>0?.4:0))%1;g.beginPath();g.ellipse(s*10,ry+12+p*70,9,14,0,0,TAU);g.fillStyle='#7fd0ff';g.fill();ink(5)}
    if(e.blush||o.blush){g.strokeStyle='rgba(255,80,130,.75)';g.lineWidth=6;for(const k of[-14,0,14]){g.beginPath();g.moveTo(s*28+k-4,62);g.lineTo(s*28+k+5,50);g.stroke()}}
    g.restore()}
  if(o.glasses){for(const s of[-1,1]){const nar=1-Math.max(0,s*turn)*.28;g.beginPath();g.ellipse(s*58*nar+dx,ey+2,50*nar,50,0,0,TAU);g.fillStyle='rgba(255,255,255,.14)';g.fill();g.strokeStyle=o.glasses;g.lineWidth=12;g.stroke()}g.beginPath();g.moveTo(-9+dx,ey);g.lineTo(9+dx,ey);g.stroke()}
  const mx=dx*1.15,my=88,m=e.m;g.save();g.translate(mx,my);
  if(talk>.12||m==='o'){const o2=m==='o'&&talk<=.12,h=o2?40:16+talk*36,w=o2?15:22+7*Math.sin(t*9);g.beginPath();
    if(o2||m==='o')g.ellipse(0,6,w*.9,h*.55,0,0,TAU);else{g.moveTo(-w,-10);g.quadraticCurveTo(0,-5,w+3,-12);g.quadraticCurveTo(w*.95,h*.55,w*.25,h-8);g.quadraticCurveTo(0,h,-w*.3,h-10);g.quadraticCurveTo(-w*.9,h*.5,-w,-10);g.closePath()}
    g.fillStyle=o.shadow?'#fff3c4':'#2a0560';g.fill();ink(9);g.save();g.clip();if(!o.shadow){g.fillStyle='#ff7f9c';g.beginPath();g.ellipse(2,h-2,w*.62,h*.38,0,0,TAU);g.fill()}g.restore()}
  else{g.beginPath();if(m==='flat'){g.moveTo(-19,3);g.lineTo(19,0)}else if(m==='small'){g.moveTo(-10,2);g.lineTo(10,2)}else if(m==='smile'||m==='grin'){const w=m==='grin'?38:24;g.moveTo(-w,-6);g.quadraticCurveTo(0,w*.75,w,-6)}
    else if(m==='smirk'){g.moveTo(-20,4);g.quadraticCurveTo(8,16,26,-8)}else if(m==='skew'){g.moveTo(-18,6);g.lineTo(18,-4)}else{g.moveTo(-21,9);g.quadraticCurveTo(0,-11,21,9)}ink(14)}
  g.restore();
  if(o.stache){g.beginPath();g.moveTo(mx,62);g.bezierCurveTo(mx+20,44,mx+62,56,mx+72,82);g.bezierCurveTo(mx+40,84,mx+18,84,mx,74);g.bezierCurveTo(mx-18,84,mx-40,84,mx-72,82);g.bezierCurveTo(mx-62,56,mx-20,44,mx,62);g.fillStyle=o.stache;g.fill();ink(8)}
}
function puppetHead(o,t){const turn=o.turn||0,skin=o.skin||'#fdf9ff';
  if(o.hair&&!o.back)hairBack(o);
  headPath(o.head||'round');g.fillStyle=skin;g.fill();
  g.save();headPath(o.head||'round');g.clip();const ld=(o.light&&o.light.dir)||1;
  g.fillStyle='#c9b8ea';g.fillRect(-220,-280,440,480);g.save();g.translate(ld*20,10);g.scale(.985,.985);headPath(o.head||'round');g.fillStyle='#e9def8';g.fill();g.restore();
  g.save();g.translate(ld*30,14);g.scale(.965,.965);headPath(o.head||'round');g.fillStyle=skin;g.fill();g.restore();
  const chin=g.createLinearGradient(0,30,0,150);chin.addColorStop(0,'rgba(255,214,236,0)');chin.addColorStop(1,'rgba(240,190,226,.55)');g.fillStyle=chin;g.fillRect(-220,0,440,200);
  if(o.head==='drop'){g.fillStyle='#fff';g.beginPath();g.ellipse(ld*46,-112,9,24,-.6*ld,0,TAU);g.fill();g.beginPath();g.ellipse(ld*66,-82,6,8,0,0,TAU);g.fill()}
  g.restore();headPath(o.head||'round');ink(13);
  if(o.back){if(o.head==='drop'&&o.coat===HERO3.coat){g.beginPath();g.moveTo(-128,84);g.quadraticCurveTo(-60,60,0,66);g.quadraticCurveTo(60,60,128,84);g.quadraticCurveTo(96,186,0,198);g.quadraticCurveTo(-96,186,-128,84);g.closePath();g.fillStyle=o.coat;g.fill();ink(12)}if(o.hair){g.beginPath();g.ellipse(0,-14,148,146,0,0,TAU);g.fillStyle=o.hair;g.fill();ink(12)}return}
  if(!o.shadow)face(o,t);if(o.hair)hairFront(o,turn)}
const LAYER=document.createElement('canvas');LAYER.width=cv.width;LAYER.height=cv.height;const LG=LAYER.getContext('2d'),MAIN=g;
function puppet(x,y,s,o={}){
  if(o.main!==false&&!o.coat)o={...HERO3,...o};
  const t=(o.t||0)+(o.seed||0),br=Math.sin(t*2.6)*3,turn=o.turn||0,coat=o.coat,pants=o.pants||'#2b2f63',skin=o.skin||'#fdf9ff',H2=o.tall||0,tk=o.id&&TALK.who===o.id?TALK.open:0;
  const M=MAIN.getTransform();LG.setTransform(1,0,0,1,0,0);LG.clearRect(0,0,LAYER.width,LAYER.height);LG.setTransform(M);
  const t0=o.t||0,sq=(o.squash||1)*(1+(o.shadow?0:.045)*Math.exp(-7*t0)*Math.cos(24*t0));const place=()=>{g.translate(x,y);if(o.mat)g.transform(...o.mat,0,0);g.rotate(o.rot||0);g.scale(s*(o.flip?-1:1)*(2-sq),s*sq)};g=LG;g.save();place();
  const st=o.walk?Math.sin(o.walk)*40:0,l1=o.walk?Math.max(0,Math.cos(o.walk))*30:0,l2=o.walk?Math.max(0,-Math.cos(o.walk))*30:0,leg=(sx,off,up)=>{const hip=[sx*36,-150-H2],foot=[sx*42+off,-26-up],kn=[(hip[0]+foot[0])/2+(o.walk?14:0),(hip[1]+foot[1])/2-up*.3];
    seg(kn,foot,52,50,pants);seg(hip,kn,56,52,pants);const c=o.shoe||'#e5484d',d=turn<-.2?-1:turn>.2?1:sx;g.save();g.translate(foot[0],foot[1]+24);g.beginPath();g.moveTo(-24*1,-34);g.lineTo(24,-34);g.quadraticCurveTo(d>0?62:26,-24,d>0?58:28,0);g.lineTo(d>0?-28:-58,0);g.quadraticCurveTo(d>0?-26:-62,-24,-24,-34);g.closePath();g.fillStyle=c;g.fill();ink(9);g.beginPath();g.moveTo(d>0?-28:-58,-3);g.lineTo(d>0?58:28,-3);g.strokeStyle='#fff';g.lineWidth=7;g.stroke();g.restore()};
  if(!o.sit){leg(-1,st,l1);leg(1,-st,l2)}
  g.translate(0,br-H2+(o.walk?Math.abs(Math.sin(o.walk))*-6:0));
  const A=(Array.isArray(o.arms)?o.arms:[o.arms||'down',o.arms||'down']).map(a=>Array.isArray(a)?a:ARMS[a]||ARMS.down);
  const arm=(i)=>{const sd=i?1:-1,a=A[i],m=p=>[-sd*p[0],p[1]],wv=(o.arms===undefined?0:1)&&(Array.isArray(o.arms)?o.arms[i]:o.arms)==='wave'?Math.sin(t*9)*26:Math.sin(t*2.1+i)*3+tk*8,sh=[sd*92,-280],el2=m(a[0]),h=m([a[1][0]-wv,a[1][1]-tk*6]);
    seg(el2,h,54,46,o.sleeve===false?skin:coat);seg(sh,el2,70,58,coat);hand(h[0],h[1],sd<0?a[2]:Math.PI-a[2],a[3],skin,sd<0?1:-1)};
  const front=A.map(a=>Math.abs(a[1][0])<100&&a[1][1]<-260||a===ARMS.head||a[1][1]<-380);
  if(o.hood!==false&&HERO3.coat===coat&&!o.back){g.beginPath();g.ellipse(0,-312,146,52,0,0,TAU);g.fillStyle=lum(coat,-.28);g.fill();ink()}
  // thân áo
  const body=()=>{g.beginPath();g.moveTo(-84,-316);g.quadraticCurveTo(0,-336,84,-316);g.quadraticCurveTo(104,-300,106,-250);g.lineTo(o.dress?132:112,-128+(o.dress?30:0));g.quadraticCurveTo(0,-108+(o.dress?30:0),o.dress?-132:-112,-128+(o.dress?30:0));g.lineTo(-106,-250);g.quadraticCurveTo(-104,-300,-84,-316);g.closePath()};
  body();g.fillStyle=coat;g.fill();g.save();body();g.clip();g.fillStyle=lum(coat,-.17);g.beginPath();g.moveTo(-140,-340);g.lineTo(-66,-340);g.quadraticCurveTo(-52,-220,-74,-90);g.lineTo(-140,-90);g.fill();g.fillStyle=lum(coat,-.24);g.beginPath();g.ellipse(0,-322,104,30,0,0,TAU);g.fill();g.fillStyle=lum(coat,.24);g.beginPath();g.roundRect(56,-262,13,104,7);g.fill();
  const cx=turn*30;if(!o.back){
    if(o.top==='shirt'){g.fillStyle='#fff';g.beginPath();g.moveTo(cx-34,-336);g.lineTo(cx+34,-336);g.lineTo(cx,-230);g.fill();ink(7);g.fillStyle=o.tie||'#d9432f';g.beginPath();g.moveTo(cx-10,-322);g.lineTo(cx+10,-322);g.lineTo(cx+15,-240);g.lineTo(cx,-222);g.lineTo(cx-15,-240);g.closePath();g.fill();ink(6)}
    else if(o.top==='apron'){g.fillStyle=o.tie||'#fff1d6';g.beginPath();g.roundRect(cx-62,-270,124,180,20);g.fill();ink(8);g.beginPath();g.roundRect(cx-34,-205,68,44,12);ink(6)}
    else if(o.top==='stripe'){g.fillStyle=o.tie||'#fff';g.fillRect(-150,-236,300,30);g.fillRect(-150,-180,300,30)}
    else{g.beginPath();g.moveTo(cx,-322);g.lineTo(cx,-100);ink(7);if(o.coat===HERO3.coat)for(const q of[-1,1]){g.beginPath();g.roundRect(cx+q*62-26,-188,52,44,9);g.fillStyle=lum(coat,-.1);g.fill();ink(7);g.beginPath();g.roundRect(cx+q*62-30,-196,60,17,8);g.fillStyle=coat;g.fill();ink(7)}for(const yy of[-256,-206,-156]){g.beginPath();g.ellipse(cx+20,yy,9,9,0,0,TAU);g.fillStyle='#fff';g.fill();ink(5)}}}
  g.restore();body();ink(12);for(const i of[0,1])if(!front[i])arm(i);
  if(!o.back&&coat===HERO3.coat){for(const sd of[-1,1]){   // cổ mũ áo mưa ôm dưới cằm và dây rút
      const p=()=>{g.beginPath();g.moveTo(cx+sd*2,-262);g.quadraticCurveTo(cx+sd*20,-292,cx+sd*70,-318);g.quadraticCurveTo(sd*150,-346,sd*138,-296);g.quadraticCurveTo(sd*112,-258,cx+sd*34,-244);g.quadraticCurveTo(cx+sd*8,-240,cx+sd*2,-262);g.closePath()};
      p();g.fillStyle=lum(coat,.06);g.fill();g.save();p();g.clip();g.fillStyle=lum(coat,-.18);g.beginPath();g.ellipse(sd*96,-256,80,20,sd*-.45,0,TAU);g.fill();g.restore();p();ink(11);
      g.beginPath();g.moveTo(cx+sd*32,-258);g.quadraticCurveTo(cx+sd*(44+Math.sin(t*2)*3),-244,cx+sd*35,-224);g.strokeStyle=INK2;g.lineWidth=19;g.lineCap='round';g.stroke();g.strokeStyle='#ff7a1a';g.lineWidth=10;g.stroke()}}
  else if(!o.back&&o.top!=='shirt'){g.beginPath();g.ellipse(cx*.6,-312,66,20,0,0,Math.PI);g.fillStyle=lum(coat,-.12);g.fill();ink(9)}
  g.save();g.translate(turn*12,-440+(o.hdy||0)-tk*5);g.rotate((o.tilt||0)+Math.sin(t*1.6)*.022+tk*.025);g.scale(1.14,1.14*(1+tk*.012));puppetHead(o,t);g.restore();
  for(const i of[0,1])if(front[i])arm(i);
  if(o.extra)o.extra();
  g.restore();
  const li=o.light;LG.save();LG.setTransform(1,0,0,1,0,0);
  if(o.shadow){LG.globalCompositeOperation='source-in';LG.fillStyle=o.shadow===true?'#2b1157':o.shadow;LG.fillRect(0,0,LAYER.width,LAYER.height)}
  else if(li){LG.globalCompositeOperation='source-atop';   // ánh sáng của bối cảnh nhuộm lên nhân vật
    if(li.wash){LG.fillStyle=li.wash;LG.fillRect(0,0,LAYER.width,LAYER.height)}
    if(li.side){const p=M.transformPoint(new DOMPoint(x,y)),w=190*s*M.a,d=li.dir||1,q=LG.createLinearGradient(p.x-d*w,0,p.x+d*w,0);q.addColorStop(0,li.shade||'rgba(40,10,90,.13)');q.addColorStop(.5,'rgba(40,10,90,0)');q.addColorStop(1,li.side);LG.fillStyle=q;LG.fillRect(0,0,LAYER.width,LAYER.height)}}
  LG.restore();
  if(o.shadow){g.save();place();g.translate(turn*12,-440-H2+br+(o.hdy||0)-tk*5);g.rotate((o.tilt||0)+Math.sin(t*1.6)*.022+tk*.025);g.scale(1.14,1.14*(1+tk*.012));INKC='#fff3c4';face(o,t);INKC=INK2;g.restore()}
  g=MAIN;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=o.alpha||1;g.filter=[o.blur&&`blur(${o.blur}px)`,o.halo&&'drop-shadow(0 0 14px rgba(255,150,70,.75))'].filter(Boolean).join(' ')||'none';g.drawImage(LAYER,0,0);g.restore();
}
/* đứng trong sân khấu: v = stage(...), p = [x,z] hoặc [x,z,y]; o.h = chiều cao thật (nhân vật chính 1,5) */
function act(v,p,o={}){let[x,y,u]=v.at(p[0],p[2]||0,p[1]);
  if(!o.shadow&&!o.noContact){const w=(o.h||1.5)*u*.2,[gx,gy]=v.at(p[0],0,p[1]),k=1/(1+(p[2]||0)*4);g.save();g.translate(gx,gy);g.rotate(-(v.roll||0));g.scale(1,.2);const q=g.createRadialGradient(0,0,0,0,0,w);q.addColorStop(0,`rgba(35,5,70,${.5*k})`);q.addColorStop(.55,`rgba(35,5,70,${.3*k})`);q.addColorStop(1,'rgba(35,5,70,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,w,0,TAU);g.fill();g.restore()}   // bóng tiếp đất
  const pr=o.shadow?0:clamp(u/900)*.05*ease((o.t||0)/3);x=960+(x-960)*(1+pr);y=540+(y-540)*(1+pr);   // người ở gần trôi nhanh hơn nền
puppet(x,y,(o.h||1.5)*u/690*(1+pr),{light:v.light.puppet,...o,rot:(o.rot||0)-(v.roll||0)});return[x,y,u]}
/* đổi tư thế trong một cảnh: ...beats(t,[[0,{expr:'idle',arms:'down'}],[.7,{expr:'shock',arms:'up',turn:.5}]])  (mốc tính bằng giây)
   Tay, đầu chuyển mượt và vọt quá đà một chút; mặt đổi ngay, người nhún nhẹ. */
function beats(t,list){let i=0;while(i+1<list.length&&t>=list[i+1][0])i++;let a={};for(let k=0;k<i;k++)a={...a,...list[k][1]};const b={...a,...list[i][1]},dt=t-list[i][0];if(!i)return b;
  const u=clamp(dt/.26),c=1.7,q=1+(c+1)*(u-1)**3+c*(u-1)**2,o={...b};if(u<1){for(const k of['turn','tilt','hdy','rot','h'])if(a[k]!==undefined||b[k]!==undefined){if(k==='h'&&(a[k]===undefined||b[k]===undefined))continue;o[k]=lerp(a[k]||0,b[k]||0,k==='h'?u:q)}
    const P=v=>(Array.isArray(v)?v:[v||'down',v||'down']).map(n=>Array.isArray(n)?n:ARMS[n]||ARMS.down),A=P(a.arms),B=P(b.arms);if(a.arms!==b.arms)o.arms=[0,1].map(s=>{const p=A[s],r=B[s],m=(x,y)=>[lerp(x[0],y[0],q),lerp(x[1],y[1],q)];return[m(p[0],r[0]),m(p[1],r[1]),lerp(p[2],r[2],u),u<.5?p[3]:r[3]]})}
  o.squash=1-.07*Math.exp(-9*dt)*Math.cos(22*dt);return o}
/* mức há miệng tại giây t, theo mốc từng chữ của giọng đọc */
function setTalk(who,words,t){let open=0;for(const[a,b]of words||[])if(t>=a-.03&&t<=b+.02){const u=(t-a)/Math.max(.08,b-a);open=Math.sin(clamp(u*1.05)*Math.PI)*(.75+.25*Math.sin(t*31))}TALK={who:who||null,open:clamp(open)}}
