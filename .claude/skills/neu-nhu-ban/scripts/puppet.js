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
/* cả cánh tay/chân là MỘT ống liền uốn cong qua khớp: không có vạch ở khuỷu, gối, cổ tay. w = bề rộng ở gốc, khớp, ngọn */
function limb(a,k,b,w,col,torso,lw=12){const L=(p,q,u)=>[lerp(p[0],q[0],u),lerp(p[1],q[1],u)],P=L(a,k,.5),Q=L(k,b,.5),c=[],T=g.getTransform(),m=Math.hypot(T.a,T.b)>1.7?3:1;   // vẽ phóng to thì dày điểm hơn, mép ống không răng cưa
  for(let i=0;i<14*m;i++)c.push([...L(a,P,i/14/m),lerp(w[0],w[1],i/28/m)]);
  for(let i=0;i<=20*m;i++){const u=i/20/m;c.push([...L(L(P,k,u),L(k,Q,u),u),lerp(lerp(w[0],w[1],.5),lerp(w[1],w[2],.5),u)])}
  for(let i=1;i<=14*m;i++)c.push([...L(Q,b,i/14/m),lerp(w[1],w[2],.5+i/28/m)]);
  const n=c.map((p,i)=>{const q=c[Math.max(0,i-1)],r=c[Math.min(c.length-1,i+1)],d=Math.hypot(r[0]-q[0],r[1]-q[1])||1;return[(r[1]-q[1])/d,-(r[0]-q[0])/d]});
  const sd=n.reduce((t,p)=>t+p[0]*.7-p[1],0)<0?-1:1;   // phía sáng: trên, phải
  const tube=(f,off,dr=0)=>{g.beginPath();c.forEach((p,i)=>{const x=p[0]+n[i][0]*sd*p[2]*off,y=p[1]+n[i][1]*sd*p[2]*off,r=Math.max(1,p[2]*f+dr);g.moveTo(x+r,y);g.arc(x,y,r,0,TAU)})};
  const line=(off,wd,cl,i0,i1)=>{g.beginPath();for(let i=i0;i<i1;i++)g.lineTo(c[i][0]+n[i][0]*sd*c[i][2]*off,c[i][1]+n[i][1]*sd*c[i][2]*off);g.strokeStyle=cl;g.lineWidth=wd;g.lineCap=g.lineJoin='round';g.stroke()};
  g.fillStyle=INKC;if(torso){g.save();g.beginPath();g.rect(-2000,-2000,4000,4000);torso(1);g.clip('evenodd');tube(.5,0,lw/2);g.fill();g.restore();tube(.5,0,0);g.fill()}else{tube(.5,0,lw/2);g.fill()}   // trên áo thì nét mảnh hơn
  tube(.5,0,-lw/2);g.fillStyle=lum(col,-.22);g.fill();g.save();tube(.5,0,-lw/2);g.clip();tube(.42,.2);g.fillStyle=col;g.fill();
  line(.27,w[1]*.13,lum(col,.24),8*m,30*m);g.restore()}
/* hand: relax fist open point. Lòng bàn tay tô sau cùng, không viền, nên ngón mọc liền ra */
function hand(x,y,rot,kind,col,sd,rim,k=1.32){g.save();g.translate(x,y);g.rotate(rot);g.scale(k,sd*k);if(col==='#fdf9ff')col='#f6eafb';
  const fin=(a,l,w=19,ox=4,oy=0)=>{g.save();g.translate(ox,oy);g.rotate(a);const p=()=>{g.beginPath();g.roundRect(0,-w/2,l,w,w/2)};p();g.fillStyle=col;g.fill();ink(6.5);g.restore()};
  const ring=()=>{g.beginPath();g.ellipse(2,0,26,25,0,0,TAU);ink(7)},palm=()=>{g.beginPath();g.ellipse(2,0,23.5,22.5,0,0,TAU);g.fillStyle=col;g.fill()};
  const crease=(...l)=>{for(const[x0,y0,x1,y1]of l){g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);ink(4.5)}};
  if(rim){ring();g.restore();return}   // viền lòng bàn tay vẽ trước tay áo để cổ tay không có vạch
  if(kind==='open'){fin(-1.75,36,18,0,-10);fin(-.78,50,18,8,-12);fin(-.36,58,19,12,-7);fin(.42,48,17,10,11);fin(.04,56,19,14,2);palm()}
  else if(kind==='point'){fin(-1.1,30,17,0,-14);fin(0,62,20,8,-9);palm();crease([14,4,24,5],[12,13,21,15])}
  else if(kind==='fist'){fin(-.95,26,17,2,-12);palm();crease([12,-8,24,-8],[13,2,25,2],[11,11,22,12])}
  else{fin(-.85,34,18,2,-14);fin(.36,36,16,7,16);fin(.16,43,18,12,8);fin(-.18,42,18,12,-13);fin(0,46,19,13,-3);palm()}
  g.restore()}
const ARMS={ // [khuỷu, bàn tay, góc bàn tay, kiểu tay] cho tay trái (đối xứng sang phải)
  down:[[-122,-205],[-112,-120],1.6,'relax'],hip:[[-186,-208],[-98,-148],.3,'fist'],up:[[-175,-330],[-165,-440],-1.6,'open'],hold:[[-158,-178],[-50,-190],-.25,'fist'],
  wave:[[-172,-250],[-205,-365],-1.5,'open'],point:[[-150,-265],[-245,-300],3.05,'point'],shrug:[[-140,-190],[-215,-225],2.9,'open'],chin:[[-160,-186],[-66,-276],-1.2,'fist'],
  desk:[[-150,-190],[-85,-168],.1,'relax'],head:[[-206,-372],[-136,-512],-.9,'fist'],cross:[[-150,-176],[2,-196],-.1,'fist'],
  tai:[[-215,-290],[-172,-420],-1.5,'fist'],om:[[-190,-160],[-318,-206],3.05,'relax'],
  voi:[[-205,-262],[-312,-250],3.05,'fist'],cheo:[[-40,-206],[196,-232],-.05,'fist'],   // "voi+cheo": hai tay cùng với sang trái (kéo, đẩy); "cheo+voi": sang phải
  gang:[[-164,-196],[-50,-236],-.75,'open'],chap:[[-150,-196],[-14,-240],-1.1,'open'],   // hai bàn tay cách nhau một gang · chập vào nhau (vỗ)
  ngoay:[[-176,-214],[-6,-292],-1.5,'point'],
  mat:[[-196,-300],[-60,-428],-1.05,'open'],dang:[[-212,-300],[-322,-338],3.05,'open'],giau:[[-150,-206],[-60,-150],0,'giau'],gay:[[-160,-215],[-172,-168],.4,'fist'],vai:[[-190,-250],[-78,-318],-.6,'fist']};
/* dáng người: ha = hạ thân (đơn vị vẽ), chan = vị trí hai bàn chân, rot = nghiêng cả người (nhân với hướng ve: 1 phải, -1 trái) */
const DANG={'ngồi':{ha:92,chan:[[-74,0],[74,0]]},'ngồi xổm':{ha:80,chan:[[-56,0],[56,0]]},'quỳ':{ha:104,chan:[[-40,0],[92,0]]},'cúi':{ha:26,rot:.3},'kéo':{ha:34,rot:-.42,chan:[[-104,0],[70,0]]},'đẩy':{ha:26,rot:.42,chan:[[-84,0],[92,0]]},
  'ngã':{rot:1.02,chan:[[-46,40],[50,8]]},'nằm':{rot:1.5},'nhảy':{chan:[[-86,64],[78,40]]},'gục':{ha:112,rot:.12,chan:[[-84,0],[84,0]],hdy:26},'ôm':{},'nấp':{ha:60,chan:[[-50,0],[50,0]]},'lao':{rot:.62,chan:[[-120,60],[60,20]]}};   // tai: áp điện thoại vào tai · om: vòng tay ôm người đứng cạnh
function headPath(kind){g.beginPath();if(kind==='drop'){g.moveTo(8,-232);g.bezierCurveTo(34,-160,142,-108,142,8);g.bezierCurveTo(142,92,76,140,0,140);g.bezierCurveTo(-76,140,-142,92,-142,8);g.bezierCurveTo(-142,-104,-40,-132,8,-232);g.closePath()}else g.ellipse(0,0,140,138,0,0,TAU)}
function hairBack(o){const c=o.hair,st=o.hairStyle;if(st==='bun'){g.beginPath();g.ellipse(-20,-165,58,52,0,0,TAU);g.fillStyle=c;g.fill();ink()}
  if(st==='pony'){const w=Math.sin((o.t||0)*3)*8;g.beginPath();g.moveTo(96,-108);g.bezierCurveTo(196,-150,236+w,-40,196+w,70);g.bezierCurveTo(170,40,140,-20,96,-60);g.closePath();g.fillStyle=lum(c,-.1);g.fill();ink();g.beginPath();g.ellipse(120,-92,20,20,0,0,TAU);g.fillStyle='#ffd23f';g.fill();ink(7)}
  if(st==='long'){g.beginPath();g.moveTo(-150,-20);g.bezierCurveTo(-196,60,-200,130,-176,168);g.quadraticCurveTo(-120,176,-92,120);g.lineTo(92,120);g.quadraticCurveTo(120,176,176,168);g.bezierCurveTo(200,130,196,60,150,-20);g.closePath();g.fillStyle=lum(c,-.25);g.fill();ink()}}
function hairFront(o,turn){const c=o.hair,st=o.hairStyle,q=turn*30;g.beginPath();
  if(st==='bald'){for(const s of[-1,1]){g.beginPath();g.ellipse(s*132,-8,24,48,0,0,TAU);g.fillStyle=c;g.fill();ink()}return}
  if(st==='curly'){const c2=[[-138,-26,40],[-122,-84,46],[-78,-128,48],[-20,-150,50],[42,-144,50],[96,-108,48],[134,-52,42],[60,-86,44],[0,-94,44],[-62,-82,44]];for(const[x,y,r]of c2){g.beginPath();g.arc(x+q*.3,y,r,0,TAU);ink(20)}for(const[x,y,r]of c2){g.beginPath();g.arc(x+q*.3,y,r,0,TAU);g.fillStyle=c;g.fill()}g.strokeStyle=lum(c,.25);g.lineWidth=5;for(const[x,y,r]of c2){g.beginPath();g.arc(x+q*.3,y,r*.55,3.6,5.4);g.stroke()}return}
  if(st==='cap'){for(const s of[-1,1]){g.beginPath();g.ellipse(s*134,0,17,36,0,0,TAU);g.fillStyle=c;g.fill();ink(9)}const k=o.cap||'#e5484d';g.beginPath();g.moveTo(-150,-48);g.bezierCurveTo(-158,-190,158,-190,150,-48);g.quadraticCurveTo(0,-88,-150,-48);g.closePath();g.fillStyle=k;g.fill();ink(12);g.beginPath();g.moveTo(-118+q*2,-62);g.quadraticCurveTo(q*2.4,-118,128+q*2,-60);g.quadraticCurveTo(150+q*2,-30,120+q*2,-30);g.quadraticCurveTo(q*2.4,-70,-110+q*2,-32);g.quadraticCurveTo(-142+q*2,-34,-118+q*2,-62);g.closePath();g.fillStyle=lum(k,-.2);g.fill();ink(11);g.beginPath();g.ellipse(q,-122,20,20,0,0,TAU);g.fillStyle='#ffd23f';g.fill();ink(7);return}
  if(st==='part'){g.moveTo(-150,2);g.bezierCurveTo(-172,-120,-90,-176,10,-170);g.bezierCurveTo(110,-172,170,-104,150,2);g.quadraticCurveTo(134,-52,96+q,-84);g.quadraticCurveTo(20+q,-70,-66+q,-112);g.quadraticCurveTo(-128,-70,-150,2);g.closePath()}
  else if(st==='spiky'){g.moveTo(-146,-10);[[-172,-92],[-128,-88],[-140,-168],[-82,-132],[-70,-212],[-22,-146],[10,-222],[44,-144],[92,-196],[98,-118],[158,-140],[136,-72],[172,-60],[146,-10]].forEach(p=>g.lineTo(...p));g.lineTo(100+q,-62);g.lineTo(52+q,-34);g.lineTo(8+q,-70);g.lineTo(-46+q,-36);g.lineTo(-92+q,-66);g.closePath()}
  else{g.moveTo(-149,st==='bowl'?22:-6);g.bezierCurveTo(-168,-110,-90,-160,0,-160);g.bezierCurveTo(90,-160,168,-110,149,st==='bowl'?22:-6);
    if(st==='bowl'){g.lineTo(122,-44);g.lineTo(-122,-44)}else{g.quadraticCurveTo(110+q,-84,36+q,-96);g.quadraticCurveTo(-60+q,-88,-149,-6)}g.closePath()}
  g.fillStyle=c;g.fill();ink(12);g.save();g.clip();g.strokeStyle=lum(c,.2);g.lineWidth=5;for(let i=-4;i<=4;i++){g.beginPath();g.moveTo(-10,-168);g.quadraticCurveTo(i*34,-140,i*42,-40);g.stroke()}g.restore()}
function face(o,t){
  const e=EXPR[o.expr]||EXPR.idle,turn=o.turn||0,dx=turn*42,blink=!e.shut&&((t+(o.seed||0))%3.1)>2.98,L=blink||[].concat(o.arms||'').includes('mat')?1:(e.lid||0);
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
  else if(o.sun&&(m==='smile'||m==='grin')){g.beginPath();g.moveTo(-34,-8);g.quadraticCurveTo(0,44,34,-8);g.closePath();g.fillStyle='#2a0560';g.fill();ink(9);for(const q of[-22,8])_hop(q,-7,13,13,3,'#fff',3)}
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
  if(o.back){if(o.head==='drop'&&o.coat===HERO3.coat){g.beginPath();g.moveTo(-128,84);g.quadraticCurveTo(-60,60,0,66);g.quadraticCurveTo(60,60,128,84);g.quadraticCurveTo(96,186,0,198);g.quadraticCurveTo(-96,186,-128,84);g.closePath();g.fillStyle=o.coat;g.fill();ink(12)}if(o.hair){const st=o.hairStyle,bald=st==='bald',c=o.hair;   // gáy: tai, chân tóc, sợi tóc, để nhìn ra là đầu người
    for(const s of[-1,1]){g.beginPath();g.ellipse(s*146,14,24,34,s*.15,0,TAU);g.fillStyle=o.skin||'#fdf9ff';g.fill();ink(11)}
    if(bald){for(const s of[-1,1]){g.beginPath();g.moveTo(s*140,-40);g.quadraticCurveTo(s*158,60,s*92,108);g.quadraticCurveTo(s*96,20,s*140,-40);g.closePath();g.fillStyle=c;g.fill();ink(10)}return}
    const day=st==='long'?170:st==='bowl'?96:84;g.beginPath();g.moveTo(-140,40);g.bezierCurveTo(-168,-110,-96,-164,0,-164);g.bezierCurveTo(96,-164,168,-110,140,40);g.lineTo(118,day);for(let i=1;i<=6;i++)g.quadraticCurveTo(118-(i-.5)*39.3,day+(i%2?26:10),118-i*39.3,day+(i%2?-4:4));g.closePath();g.fillStyle=c;g.fill();ink(12);
    g.save();g.clip();g.strokeStyle=lum(c,.24);g.lineWidth=6;for(let i=-4;i<=4;i++){g.beginPath();g.moveTo(i*5,-150);g.bezierCurveTo(i*40,-110,i*42,-20,i*31,day-16);g.stroke()}g.restore();
    if(st==='bun'){g.beginPath();g.ellipse(0,-140,62,56,0,0,TAU);g.fillStyle=c;g.fill();ink()}
    if(st==='pony'){g.beginPath();g.moveTo(-26,-70);g.quadraticCurveTo(-64,60,0,190);g.quadraticCurveTo(64,60,26,-70);g.closePath();g.fillStyle=lum(c,.08);g.fill();ink();g.beginPath();g.ellipse(0,-70,30,18,0,0,TAU);g.fillStyle='#ffd23f';g.fill();ink(8)}
    if(st==='spiky'||st==='curly')hairFront({...o,hairStyle:st},0);
    if(st==='cap'){g.beginPath();g.moveTo(-152,-40);g.bezierCurveTo(-158,-195,158,-195,152,-40);g.quadraticCurveTo(0,-14,-152,-40);g.closePath();g.fillStyle=o.cap||'#e5484d';g.fill();ink(12)}}return}
  if(!o.shadow)face(o,t);if(o.hair)hairFront(o,turn)}
const LAYER=document.createElement('canvas');LAYER.width=cv.width;LAYER.height=cv.height;const LG=LAYER.getContext('2d'),MAIN=g;
function puppet(x,y,s,o={}){
  if(o.main!==false&&!o.coat)o={...HERO3,...o};
  const t=(o.t||0)+(o.seed||0),br=Math.sin(t*2.6)*3,turn=o.turn||0,coat=o.coat,pants=o.pants||'#2b2f63',skin=o.skin||'#fdf9ff',H2=o.tall||0,tk=o.id&&TALK.who===o.id?TALK.open:0;
  const M=MAIN.getTransform();LG.setTransform(1,0,0,1,0,0);LG.clearRect(0,0,LAYER.width,LAYER.height);LG.setTransform(M);
  const t0=o.t||0,sq=(o.squash||1)*(1+(o.shadow?0:.045)*Math.exp(-7*t0)*Math.cos(24*t0));const place=()=>{g.translate(x,y);if(o.mat)g.transform(...o.mat,0,0);g.rotate(o.rot||0);g.scale(s*(o.flip?-1:1)*(2-sq),s*sq)};g=LG;g.save();place();
  const sai=o.sai||1,ha=o.ha||0,st=o.walk?Math.sin(o.walk)*40*sai:0,l1=o.walk?Math.max(0,Math.cos(o.walk))*30*sai:0,l2=o.walk?Math.max(0,-Math.cos(o.walk))*30*sai:0,leg=(sx,off,up)=>{const cc=o.chan&&!o.walk?o.chan[sx<0?0:1]:null,hip=[sx*36,-150-H2+ha],foot=cc?[cc[0],-26-cc[1]]:[sx*42+off,-26-up],kn=[(hip[0]+foot[0])/2+(o.walk?14*sai:0),(hip[1]+foot[1])/2-up*.3];
    if(ha||cc){const L=(126+H2)/2*1.12,dx=foot[0]-hip[0],dy=foot[1]-hip[1],d=Math.hypot(dx,dy)||1,h=Math.sqrt(Math.max(0,L*L-d*d/4)),q=sx;kn[0]=(hip[0]+foot[0])/2+dy/d*h*q;kn[1]=(hip[1]+foot[1])/2-Math.abs(dx/d*h)*.6-(ha?ha*.16:0)}   // gối gập ra ngoài
    limb(hip,kn,foot,[58,54,50],pants);const c=o.shoe||'#e5484d',d=turn<-.2?-1:turn>.2?1:sx;g.save();g.translate(foot[0],foot[1]+24);g.beginPath();g.moveTo(-24*1,-34);g.lineTo(24,-34);g.quadraticCurveTo(d>0?62:26,-24,d>0?58:28,0);g.lineTo(d>0?-28:-58,0);g.quadraticCurveTo(d>0?-26:-62,-24,-24,-34);g.closePath();g.fillStyle=c;g.fill();ink(9);g.beginPath();g.moveTo(d>0?-28:-58,-3);g.lineTo(d>0?58:28,-3);g.strokeStyle='#fff';g.lineWidth=7;g.stroke();g.restore()};
  if(!o.sit){leg(-1,st,l1);leg(1,-st,l2)}
  g.translate(0,br-H2+ha+(o.walk?Math.abs(Math.sin(o.walk))*-6*sai:0));
  const A=(Array.isArray(o.arms)?o.arms:[o.arms||'down',o.arms||'down']).map(a=>Array.isArray(a)?a:ARMS[a]||ARMS.down);
  if(o.sai&&o.walk)for(const i of[0,1]){const q=Math.sin(o.walk)*(i?1:-1);A[i]=[[-168,-214+q*26],[-96-q*40,-236-q*74],-.7-q*.5,'fist']}   // chạy: hai tay đánh so le
  const arm=(i,over)=>{const sd=i?1:-1,a=A[i],m=p=>[-sd*p[0],p[1]],wv=(o.arms===undefined?0:1)&&(Array.isArray(o.arms)?o.arms[i]:o.arms)==='wave'?Math.sin(t*9)*26:Math.sin(t*2.1+i)*3+tk*8,sh=[sd*92,-280],el2=m(a[0]),h=m([a[1][0]-wv,a[1][1]-tk*6]);
    const hd=q=>o.sleeve!=='dài'&&hand(h[0],h[1],sd<0?a[2]:Math.PI-a[2],a[3],skin,sd<0?1:-1,q);
    g.save();if(over){const m0=g.getTransform();g.translate(turn*12,-440+(o.hdy||0)-tk*5);g.rotate((o.tilt||0)+Math.sin(t*1.6)*.022+tk*.025);g.scale(1.14,1.14);headPath(o.head||'round');g.setTransform(m0);g.moveTo(150,-296);g.ellipse(0,-296,150,60,0,0,TAU);g.clip();hd(1);g.restore();return hd()}   // tay nằm sau đầu, chỉ bàn tay đặt lên mặt
    hd(1);
    if(o.sleeve==='dài'){const q=[h[0]+(h[0]-el2[0])*.3,h[1]+(h[1]-el2[1])*.3+18];limb(sh,el2,q,[70,66,64],coat,body);g.restore();if(!over){g.save();g.beginPath();g.arc(sh[0]-sd*4,sh[1],43,0,TAU);g.clip();torso();g.restore()}return}
    if(o.sleeve==='cộc'){limb(sh,el2,h,[60,50,42],skin);limb(sh,[(sh[0]*.35+el2[0]*.65),(sh[1]*.35+el2[1]*.65)],[lerp(el2[0],h[0],.12),lerp(el2[1],h[1],.12)],[70,64,60],coat,body)}else if(o.sleeve===false){limb(sh,el2,h,[60,52,44],skin);limb(sh,[(sh[0]+el2[0])/2,(sh[1]+el2[1])/2],el2,[70,66,62],coat,body)}else limb(sh,el2,h,[70,60,48],coat,body);g.restore();
    if(!over){g.save();g.beginPath();g.arc(sh[0]-sd*4,sh[1],43,0,TAU);g.clip();torso();g.restore()}   // vai liền vào thân
    if(o.item&&i===(o.itemTay??1)){const f=ITEM[o.item];if(!f)throw new Error(`không có đồ vật "${o.item}"; có: ${Object.keys(ITEM).join(', ')}`);g.save();g.translate(h[0]+sd*8,h[1]);g.scale(o.itemCo||1,o.itemCo||1);g.beginPath();f(o.itemChu,t);g.restore()}
    hd()};
  const front=A.map(a=>Math.abs(a[1][0])<100&&a[1][1]<-260||a===ARMS.head||a[1][1]<-380);
  if(o.hood!==false&&HERO3.coat===coat&&!o.back){g.beginPath();g.ellipse(0,-312,146,52,0,0,TAU);g.fillStyle=lum(coat,-.28);g.fill();ink()}
  // thân áo
  const body=(add)=>{if(add!==1)g.beginPath();g.moveTo(-84,-316);g.quadraticCurveTo(0,-336,84,-316);g.quadraticCurveTo(104,-300,106,-250);g.lineTo(o.dress?132:112,-128+(o.dress?30:0));g.quadraticCurveTo(0,-108+(o.dress?30:0),o.dress?-132:-112,-128+(o.dress?30:0));g.lineTo(-106,-250);g.quadraticCurveTo(-104,-300,-84,-316);g.closePath()};
  const cx=turn*30,torso=()=>{g.save();body();g.clip();g.fillStyle=coat;g.fill();g.fillStyle=lum(coat,-.17);g.beginPath();g.moveTo(-140,-232);g.quadraticCurveTo(-92,-232,-76,-196);g.quadraticCurveTo(-64,-150,-74,-90);g.lineTo(-140,-90);g.fill();g.fillStyle=lum(coat,-.24);g.beginPath();g.ellipse(0,-322,104,30,0,0,TAU);g.fill();g.fillStyle=lum(coat,.24);g.beginPath();g.roundRect(56,-262,13,104,7);g.fill();
  if(!o.back){
    if(o.top==='shirt'){g.fillStyle='#fff';g.beginPath();g.moveTo(cx-34,-336);g.lineTo(cx+34,-336);g.lineTo(cx,-230);g.fill();ink(7);g.fillStyle=o.tie||'#d9432f';g.beginPath();g.moveTo(cx-10,-322);g.lineTo(cx+10,-322);g.lineTo(cx+15,-240);g.lineTo(cx,-222);g.lineTo(cx-15,-240);g.closePath();g.fill();ink(6)}
    else if(o.top==='apron'){g.fillStyle=o.tie||'#fff1d6';g.beginPath();g.roundRect(cx-62,-270,124,180,20);g.fill();ink(8);g.beginPath();g.roundRect(cx-34,-205,68,44,12);ink(6)}
    else if(o.top==='plaid'){g.fillStyle=o.tie||'#fff';g.globalAlpha=.55;for(let i=-3;i<4;i++)g.fillRect(cx*.4+i*46-9,-340,18,260);for(let i=0;i<5;i++)g.fillRect(-150,-312+i*46,300,18);g.globalAlpha=1;g.beginPath();g.moveTo(cx,-322);g.lineTo(cx,-100);ink(6)}
    else if(o.top==='dots'){g.fillStyle=o.tie||'#fff';for(let y=0;y<5;y++)for(let i=-3;i<4;i++){g.beginPath();g.arc(cx*.4+i*44+(y%2)*22,-292+y*42,8,0,TAU);g.fill()}}
    else if(o.top==='vest'){g.fillStyle=o.tie||'#fff';g.beginPath();g.moveTo(cx-46,-340);g.lineTo(cx+46,-340);g.lineTo(cx,-190);g.closePath();g.fill();ink(7);g.beginPath();g.moveTo(cx,-190);g.lineTo(cx,-100);ink(6);for(const y of[-172,-140]){g.beginPath();g.arc(cx+14,y,6,0,TAU);g.fillStyle='#ffd76a';g.fill();ink(4)}}
    else if(o.top==='stripe'){g.fillStyle=o.tie||'#fff';g.fillRect(-150,-236,300,30);g.fillRect(-150,-180,300,30)}
    else{g.beginPath();g.moveTo(cx,-322);g.lineTo(cx,-100);ink(7);if(o.coat===HERO3.coat)for(const q of[-1,1]){g.beginPath();g.roundRect(cx+q*62-26,-188,52,44,9);g.fillStyle=lum(coat,-.1);g.fill();ink(7);g.beginPath();g.roundRect(cx+q*62-30,-196,60,17,8);g.fillStyle=coat;g.fill();ink(7)}for(const yy of[-256,-206,-156]){g.beginPath();g.ellipse(cx+20,yy,9,9,0,0,TAU);g.fillStyle='#fff';g.fill();ink(5)}}}
  g.restore()};const giau=A.map(a=>a[3]==='giau');for(const i of[0,1])if(giau[i])limb([(i?1:-1)*92,-280],[(i?1:-1)*150,-206],[(i?1:-1)*60,-150],[70,60,48],coat);torso();body();ink(12);for(const i of[0,1])if(!giau[i])arm(i);
  if(!o.back&&coat===HERO3.coat){for(const sd of[-1,1]){   // cổ mũ áo mưa ôm dưới cằm và dây rút
      const p=()=>{g.beginPath();g.moveTo(cx+sd*2,-262);g.quadraticCurveTo(cx+sd*20,-292,cx+sd*70,-318);g.quadraticCurveTo(sd*150,-346,sd*138,-296);g.quadraticCurveTo(sd*112,-258,cx+sd*34,-244);g.quadraticCurveTo(cx+sd*8,-240,cx+sd*2,-262);g.closePath()};
      p();g.fillStyle=lum(coat,.06);g.fill();g.save();p();g.clip();g.fillStyle=lum(coat,-.18);g.beginPath();g.ellipse(sd*96,-256,80,20,sd*-.45,0,TAU);g.fill();g.restore();p();ink(11);
      g.beginPath();g.moveTo(cx+sd*32,-258);g.quadraticCurveTo(cx+sd*(44+Math.sin(t*2)*3),-244,cx+sd*35,-224);g.strokeStyle=INK2;g.lineWidth=19;g.lineCap='round';g.stroke();g.strokeStyle='#ff7a1a';g.lineWidth=10;g.stroke()}}
  else if(!o.back&&o.top!=='shirt'){g.beginPath();g.ellipse(cx*.6,-312,66,20,0,0,Math.PI);g.fillStyle=lum(coat,-.12);g.fill();ink(9)}
  g.save();g.translate(turn*12,-440+(o.hdy||0)-tk*5);g.rotate((o.tilt||0)+Math.sin(t*1.6)*.022+tk*.025);g.scale(1.14,1.14*(1+tk*.012));puppetHead(o,t);g.restore();
  for(const i of[0,1])if(front[i])arm(i,1);
  if(o.extra)o.extra();
  g.restore();
  const li=o.light;LG.save();LG.setTransform(1,0,0,1,0,0);
  if(o.shadow){LG.globalCompositeOperation='source-in';LG.fillStyle=o.shadow===true?'#2b1157':o.shadow;LG.fillRect(0,0,LAYER.width,LAYER.height)}
  else if(li){LG.globalCompositeOperation='source-atop';   // ánh sáng của bối cảnh nhuộm lên nhân vật
    if(li.wash){LG.fillStyle=li.wash;LG.fillRect(0,0,LAYER.width,LAYER.height)}
    if(li.side){const p=M.transformPoint(new DOMPoint(x,y)),w=114*s*M.a,d=li.dir||1,q=LG.createLinearGradient(p.x-d*w,0,p.x+d*w,0);q.addColorStop(0,li.shade||'rgba(40,10,90,.13)');q.addColorStop(.5,'rgba(40,10,90,0)');q.addColorStop(1,li.side);LG.globalAlpha*=.6;   // dừng ở mép đầu: tay vươn ra không ngả màu đèn quá mặt
      LG.fillStyle=q;LG.fillRect(0,0,LAYER.width,LAYER.height);LG.globalAlpha=1}}
  LG.restore();
  if(o.shadow){g.save();place();g.translate(turn*12,-440-H2+ha+br+(o.hdy||0)-tk*5);g.rotate((o.tilt||0)+Math.sin(t*1.6)*.022+tk*.025);g.scale(1.14,1.14*(1+tk*.012));INKC='#fff3c4';face(o,t);INKC=INK2;g.restore()}
  g=MAIN;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=o.alpha||1;g.filter=[o.blur&&`blur(${o.blur}px)`,o.halo&&'drop-shadow(0 0 14px rgba(255,150,70,.75))'].filter(Boolean).join(' ')||'none';g.drawImage(LAYER,0,0);g.restore();
}
/* đồ cầm tay (item:'thư') và cận cảnh đồ vật (canh cỡ 'vật'). Gốc tọa độ ở giữa đồ, cao khoảng 100 */
const _hop=(x,y,w,h,r,c,lw=8)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();ink(lw)};
const _chu=(s,y,c,co)=>{if(!s)return;g.fillStyle=c;g.font=`${co}px BVP`;g.textAlign='center';g.textBaseline='middle';String(s).split('\n').forEach((l,i,a)=>g.fillText(l,0,y+(i-(a.length-1)/2)*co*1.2))};
const ITEM={
  'điện thoại':(s)=>{_hop(-32,-62,64,118,12,'#2a2140',7);_hop(-25,-52,50,92,5,'#8fe0ff',3);_chu(s,-8,'#210055',11);g.fillStyle='#fff';g.globalAlpha=.4;g.beginPath();g.moveTo(-20,-50);g.lineTo(2,-50);g.lineTo(-20,-8);g.fill();g.globalAlpha=1},
  'thư':(s)=>{_hop(-58,-42,116,80,7,'#fff6e0',7);g.beginPath();g.moveTo(-55,-38);g.lineTo(0,8);g.lineTo(55,-38);ink(6);g.beginPath();g.arc(0,8,12,0,TAU);g.fillStyle='#e5484d';g.fill();ink(5);_chu(s,28,'#210055',11)},
  'tờ giấy':(s)=>{_hop(-46,-60,92,118,5,'#fffdf4',7);if(s)_chu(s,0,'#210055',13);else for(let i=0;i<5;i++){g.beginPath();g.moveTo(-30,-38+i*18);g.lineTo(i===4?6:30,-38+i*18);g.strokeStyle='#8a86b8';g.lineWidth=5;g.stroke()}},
  'sách':(s)=>{_hop(-50,-58,100,112,7,'#c0392b',8);g.fillStyle='#8e2a20';g.fillRect(-46,-54,16,104);_hop(-20,-40,58,40,5,'#ffe2a0',4);_chu(s,-20,'#210055',11);g.fillStyle='#fff6e0';g.fillRect(-44,44,90,6)},
  'cốc':()=>{g.beginPath();g.ellipse(38,-6,20,22,0,0,TAU);ink(16);g.beginPath();g.ellipse(38,-6,20,22,0,0,TAU);g.strokeStyle='#4fa8e8';g.lineWidth=7;g.stroke();_hop(-34,-40,68,72,12,'#4fa8e8',8);g.fillStyle='#7cc4f6';g.fillRect(-24,-30,10,46);g.beginPath();g.ellipse(0,-38,30,8,0,0,TAU);g.fillStyle='#6a3a28';g.fill();ink(5)},
  'đèn pin':(s,t)=>{g.save();const q=g.createLinearGradient(0,-60,0,-330);q.addColorStop(0,'rgba(255,240,160,.7)');q.addColorStop(1,'rgba(255,240,160,0)');g.fillStyle=q;g.beginPath();g.moveTo(-22,-60);g.lineTo(-110,-330);g.lineTo(110,-330);g.lineTo(22,-60);g.fill();g.restore();_hop(-14,-30,28,86,8,'#4a5a78',7);_hop(-24,-62,48,34,8,'#ffc94a',7)},
  'chìa khóa':()=>{g.beginPath();g.arc(0,-34,24,0,TAU);ink(24);g.beginPath();g.moveTo(0,-8);g.lineTo(0,54);g.moveTo(0,50);g.lineTo(22,50);g.moveTo(0,32);g.lineTo(17,32);ink(24);g.strokeStyle='#ffc928';g.lineWidth=12;g.beginPath();g.arc(0,-34,24,0,TAU);g.stroke();g.beginPath();g.moveTo(0,-8);g.lineTo(0,54);g.moveTo(0,50);g.lineTo(22,50);g.moveTo(0,32);g.lineTo(17,32);g.stroke()},
  'bánh':()=>{g.beginPath();g.moveTo(-52,0);g.quadraticCurveTo(0,-90,52,0);g.closePath();g.fillStyle='#ff9ab8';g.fill();ink(8);g.beginPath();g.moveTo(-46,0);g.lineTo(-32,48);g.lineTo(32,48);g.lineTo(46,0);g.closePath();g.fillStyle='#e0a45a';g.fill();ink(8);for(const x of[-16,0,16]){g.beginPath();g.moveTo(x*1.4,4);g.lineTo(x,44);ink(4)}g.beginPath();g.arc(0,-50,13,0,TAU);g.fillStyle='#e5484d';g.fill();ink(6)},
  'quà':()=>{_hop(-46,-34,92,84,7,'#8a4fc0',8);g.fillStyle='#ffd23f';g.fillRect(-9,-30,18,76);_hop(-52,-46,104,24,6,'#a56ada',7);for(const s of[-1,1]){g.beginPath();g.ellipse(s*20,-60,20,12,s*.5,0,TAU);g.fillStyle='#ffd23f';g.fill();ink(6)}},
  'hộp':(s)=>{_hop(-54,-40,108,88,6,'#c98a52',8);g.fillStyle='#e8c28a';g.fillRect(-12,-36,24,80);_chu(s,14,'#210055',14)},
  'ô':()=>{g.beginPath();g.moveTo(0,-150);g.lineTo(0,30);g.quadraticCurveTo(0,52,20,46);ink(15);g.strokeStyle='#c07a42';g.lineWidth=6;g.stroke();g.beginPath();g.moveTo(-130,-140);g.bezierCurveTo(-110,-280,110,-280,130,-140);g.quadraticCurveTo(100,-168,66,-140);g.quadraticCurveTo(32,-168,0,-140);g.quadraticCurveTo(-32,-168,-66,-140);g.quadraticCurveTo(-100,-168,-130,-140);g.closePath();g.fillStyle='#e5484d';g.fill();ink(9)},
  'đồng hồ':(s,t)=>{g.beginPath();g.arc(0,0,54,0,TAU);g.fillStyle='#fff';g.fill();ink(20);g.beginPath();g.arc(0,0,54,0,TAU);g.strokeStyle='#e5484d';g.lineWidth=9;g.stroke();for(let i=0;i<12;i++){const a=i*Math.PI/6;g.beginPath();g.moveTo(Math.cos(a)*42,Math.sin(a)*42);g.lineTo(Math.cos(a)*36,Math.sin(a)*36);ink(4)}for(const[a,l,w]of[[t*1.2,34,5],[t*.2-1,22,8]]){g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*l,Math.sin(a)*l);ink(w)}},
};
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
