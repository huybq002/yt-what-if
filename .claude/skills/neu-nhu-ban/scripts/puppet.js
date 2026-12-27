/* Con rối 2D đứng trong sân khấu 3D: viền tím than dày, tay chân ghép khúc, mắt đặc có mí ngang, đổ khối nhẹ.
   puppet(x,y,s,o)  (x,y) = giữa hai bàn chân, nhân vật chính cao 640*s. act(v,[x,z],o) đặt vào sân khấu v.
   o: id t expr turn(-1..1) back arms walk sit talk tint head hair hairStyle glasses stache coat pants top h bust */
const INK2='#210055';let INKC=INK2;
/* nhân vật chính, chọn bằng "nhan_vat" trong project.json: giot = đầu giọt nước, áo mưa vàng (mặc định, dự án cũ);
   hoi = dấu hỏi, da bạc hà, áo khoác đỏ (kênh tiếng Anh) */
const HEROES={
  anime:{head:'anime',toc:'roi',mt:'#2c3566',lon2:'#2fd3c0',mat2:'#ff9a1f',skin:'#ffd9bd',coat:'#d92f45',pants:'#2f3f86',shoe:'#ffffff',top:'bomber',tie:'#f3f5ff',tayAo:'#f3f5ff',chu:'?'},
  giot:{head:'drop',coat:'#ffc814',pants:'#2f4fa8',shoe:'#e5484d'},
  hoi:{head:'hoi',skin:'#a9efcf',lon:'#ff4f6d',coat:'#d92f45',tayAo:'#fff1d6',top:'bomber',tie:'#fff1d6',chu:'?',pants:'#2f3f86',shoe:'#fff1d6'}};
const HERO3=HEROES[window.NHAN_VAT||'giot'];if(!HERO3)throw new Error('nhan_vat phải là một trong: '+Object.keys(HEROES).join(', '));
const AO_MUA=HERO3.head==='drop'?HERO3.coat:null;   // mũ, túi, dây rút chỉ có trên áo mưa
const EXPR={   // lid: mí che (0 mở..1 nhắm) · tilt: mí/mày chúc vào (+) hay xuôi ra (-) · brow: mày cao · m: miệng · big: cỡ mắt
  idle:{lid:.5,tilt:0,brow:0,m:'flat'},open:{lid:0,tilt:0,brow:12,m:'small'},smug:{lid:.52,tilt:0,brow:0,one:16,m:'smirk'},
  shock:{lid:0,tilt:-.12,brow:30,m:'o',big:1.18},angry:{lid:.42,tilt:.3,brow:-8,m:'down'},det:{lid:.45,tilt:.2,brow:-4,m:'flat'},
  sad:{lid:.3,tilt:-.28,brow:10,m:'down'},cry:{lid:.3,tilt:-.32,brow:12,m:'down',tear:1},happy:{shut:1,brow:12,m:'grin',blush:1},
  smile:{lid:.35,tilt:0,brow:6,m:'smile'},doubt:{lid:.5,tilt:0,brow:-4,one:24,m:'skew'},sleep:{lid:1,tilt:0,brow:0,m:'small'},touched:{lid:0,tilt:-.25,brow:16,m:'small',big:1.12,wet:1}};
let TALK={who:null,open:0};
function lum(c,k){const n=parseInt(c.slice(1),16),f=v=>Math.round(k>0?v+(255-v)*k:v*(1+k)),r=f(n>>16),gg=f(n>>8&255),b=f(n&255);return`rgb(${r},${gg},${b})`}
function ink(lw=11){g.lineWidth=lw;g.strokeStyle=INKC;g.lineJoin=g.lineCap='round';g.stroke()}
/* cả cánh tay/chân là MỘT ống liền uốn cong qua khớp: không có vạch ở khuỷu, gối, cổ tay. w = bề rộng ở gốc, khớp, ngọn */
let TAY=null;   // vẽ thêm lên tay áo: hoa văn, bo cổ tay (dàn anime)
function limb(a,k,b,w,col,torso,lw=12){const L=(p,q,u)=>[lerp(p[0],q[0],u),lerp(p[1],q[1],u)],P=L(a,k,.5),Q=L(k,b,.5),c=[];
  for(let i=0;i<14;i++)c.push([...L(a,P,i/14),lerp(w[0],w[1],i/28)]);
  for(let i=0;i<=20;i++){const u=i/20;c.push([...L(L(P,k,u),L(k,Q,u),u),lerp(lerp(w[0],w[1],.5),lerp(w[1],w[2],.5),u)])}
  for(let i=1;i<=14;i++)c.push([...L(Q,b,i/14),lerp(w[1],w[2],.5+i/28)]);
  const n=c.map((p,i)=>{const q=c[Math.max(0,i-1)],r=c[Math.min(c.length-1,i+1)],d=Math.hypot(r[0]-q[0],r[1]-q[1])||1;return[(r[1]-q[1])/d,-(r[0]-q[0])/d]});
  const sd=n.reduce((t,p)=>t+p[0]*.7-p[1],0)<0?-1:1;   // phía sáng: trên, phải
  const tube=(f,off,dr=0)=>{g.beginPath();c.forEach((p,i)=>{const x=p[0]+n[i][0]*sd*p[2]*off,y=p[1]+n[i][1]*sd*p[2]*off,r=Math.max(1,p[2]*f+dr);g.moveTo(x+r,y);g.arc(x,y,r,0,TAU)})};
  const line=(off,wd,cl,i0,i1)=>{g.beginPath();for(let i=i0;i<i1;i++)g.lineTo(c[i][0]+n[i][0]*sd*c[i][2]*off,c[i][1]+n[i][1]*sd*c[i][2]*off);g.strokeStyle=cl;g.lineWidth=wd;g.lineCap=g.lineJoin='round';g.stroke()};
  g.fillStyle=INKC;if(torso){g.save();g.beginPath();g.rect(-2000,-2000,4000,4000);torso(1);g.clip('evenodd');tube(.5,0,lw/2);g.fill();g.restore();tube(.5,0,0);g.fill()}else{tube(.5,0,lw/2);g.fill()}   // trên áo thì nét mảnh hơn
  tube(.5,0,-lw/2);g.fillStyle=lum(col,-.22);g.fill();g.save();tube(.5,0,-lw/2);g.clip();tube(.42,.2);g.fillStyle=col;g.fill();
  line(.27,w[1]*.13,lum(col,.24),8,30);if(TAY)TAY(c,n);g.restore()}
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
  tai:[[-215,-290],[-172,-420],-1.5,'fist'],om:[[-190,-160],[-318,-206],3.05,'relax']};   // tai: áp điện thoại vào tai · om: vòng tay ôm người đứng cạnh
ARMS.noi=[[-150,-196],[-108,-212],-.4,'relax'];ARMS.tua=[[-150,-196],[-96,-204],.1,'relax'];ARMS.dui=[[-128,-206],[-66,-142],.5,'relax'];   // noi: đưa tay khi nói · dui: đặt tay lên đùi khi ngồi · tua: đặt tay lên mặt bàn khi ngồi
/* tay phải có việc: không cầm gì thì buông, đang nói thì một tay đưa ra, đi thì đánh tay so le theo chân, chạy thì gập khuỷu.
   Giữ nguyên tư thế ghi trong kịch bản bằng giuTay:1 */
const _tron=(p,r,q,u)=>{const m=(x,y)=>[lerp(x[0],y[0],q),lerp(x[1],y[1],q)];return[m(p[0],r[0]),m(p[1],r[1]),lerp(p[2],r[2],u),u<.5?p[3]:r[3]]};
function tayViec(n,i,o){if(Array.isArray(n))return n;const cam=o.item&&!o.back,A=k=>ARMS[k]||ARMS.down;if(o.giuTay||o.shadow)return A(n);
  if(o.walk&&!(o.item&&(i===(o.itemTay??1)||n==='hold'))&&['up','down','hold','hip'].includes(n)){const p=(Math.sin(o.walk)*(i?1:-1)+1)/2;
    return o.chay??n==='up'?_tron([[-158,-226],[-150,-178],1.2,'fist'],[[-150,-196],[-76,-268],-.9,'fist'],p,p):_tron([[-124,-206],[-132,-128],1.75,'relax'],[[-120,-200],[-88,-126],1.4,'relax'],p,p)}
  if(n==='hold'&&!o.item)return A(o.ngoi?(o.ban?'tua':'dui'):o.id&&TALK.who===o.id&&i===1?'noi':'down');
  if(n==='down'&&o.ngoi)return A(o.ban?'tua':'dui');return A(n)}
function headPath(kind){g.beginPath();if(kind==='drop'){g.moveTo(8,-232);g.bezierCurveTo(34,-160,142,-108,142,8);g.bezierCurveTo(142,92,76,140,0,140);g.bezierCurveTo(-76,140,-142,92,-142,8);g.bezierCurveTo(-142,-104,-40,-132,8,-232);g.closePath()}
  else if(HEADS[kind])HEADS[kind]();else g.ellipse(0,0,140,138,0,0,TAU)}
/* dáng đầu riêng của nhân vật chính, mỗi dáng là một đường khép kín quanh (0,0) */
const HEADS={
  hoi(){g.ellipse(0,2,136,140,0,0,TAU)}};   // dấu chấm của dấu hỏi, lọn tóc là phần móc
function headExtra(o,t){   // phần mọc trên đầu, vẽ sau lưng đầu
  if(o.head==='hoi'){const w=Math.sin(t*2.4)*5,p=()=>{g.beginPath();g.moveTo(4,-120);g.bezierCurveTo(0,-168,48+w,-164,50+w,-200);g.bezierCurveTo(50+w,-242,-20+w,-248,-33+w,-208)};p();g.strokeStyle=INKC;g.lineCap=g.lineJoin='round';g.lineWidth=52;g.stroke();p();g.strokeStyle=o.shadow?INKC:o.lon||'#ff4f6d';g.lineWidth=29;g.stroke()}}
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
function puppetHead(o,t){if(o.head==='anime')return animeHead(o,t);const turn=o.turn||0,skin=o.skin||'#fdf9ff';
  if(o.hair&&!o.back)hairBack(o);headExtra(o,t);const mau=!!o.skin&&o.skin!=='#fdf9ff';
  headPath(o.head||'round');g.fillStyle=skin;g.fill();
  g.save();headPath(o.head||'round');g.clip();const ld=(o.light&&o.light.dir)||1;
  g.fillStyle=mau?lum(skin,-.26):'#c9b8ea';g.fillRect(-220,-280,440,480);g.save();g.translate(ld*20,10);g.scale(.985,.985);headPath(o.head||'round');g.fillStyle=mau?lum(skin,-.1):'#e9def8';g.fill();g.restore();
  g.save();g.translate(ld*30,14);g.scale(.965,.965);headPath(o.head||'round');g.fillStyle=skin;g.fill();g.restore();
  const chin=g.createLinearGradient(0,30,0,150);chin.addColorStop(0,'rgba(255,214,236,0)');chin.addColorStop(1,'rgba(240,190,226,.55)');g.globalAlpha=mau?.4:1;g.fillStyle=chin;g.fillRect(-220,0,440,200);g.globalAlpha=1;
  if(o.head==='drop'){g.fillStyle='#fff';g.beginPath();g.ellipse(ld*46,-112,9,24,-.6*ld,0,TAU);g.fill();g.beginPath();g.ellipse(ld*66,-82,6,8,0,0,TAU);g.fill()}
  g.restore();headPath(o.head||'round');ink(13);
  if(o.back){if(o.head==='drop'&&o.coat===AO_MUA){g.beginPath();g.moveTo(-128,84);g.quadraticCurveTo(-60,60,0,66);g.quadraticCurveTo(60,60,128,84);g.quadraticCurveTo(96,186,0,198);g.quadraticCurveTo(-96,186,-128,84);g.closePath();g.fillStyle=o.coat;g.fill();ink(12)}if(o.hair){const st=o.hairStyle,bald=st==='bald',c=o.hair;   // gáy: tai, chân tóc, sợi tóc, để nhìn ra là đầu người
    for(const s of[-1,1]){g.beginPath();g.ellipse(s*146,14,24,34,s*.15,0,TAU);g.fillStyle=o.skin||'#fdf9ff';g.fill();ink(11)}
    if(bald){for(const s of[-1,1]){g.beginPath();g.moveTo(s*140,-40);g.quadraticCurveTo(s*158,60,s*92,108);g.quadraticCurveTo(s*96,20,s*140,-40);g.closePath();g.fillStyle=c;g.fill();ink(10)}return}
    const day=st==='long'?170:st==='bowl'?96:84;g.beginPath();g.moveTo(-140,40);g.bezierCurveTo(-168,-110,-96,-164,0,-164);g.bezierCurveTo(96,-164,168,-110,140,40);g.lineTo(118,day);for(let i=1;i<=6;i++)g.quadraticCurveTo(118-(i-.5)*39.3,day+(i%2?26:10),118-i*39.3,day+(i%2?-4:4));g.closePath();g.fillStyle=c;g.fill();ink(12);
    g.save();g.clip();g.strokeStyle=lum(c,.24);g.lineWidth=6;for(let i=-4;i<=4;i++){g.beginPath();g.moveTo(i*5,-150);g.bezierCurveTo(i*40,-110,i*42,-20,i*31,day-16);g.stroke()}g.restore();
    if(st==='bun'){g.beginPath();g.ellipse(0,-140,62,56,0,0,TAU);g.fillStyle=c;g.fill();ink()}
    if(st==='pony'){g.beginPath();g.moveTo(-26,-70);g.quadraticCurveTo(-64,60,0,190);g.quadraticCurveTo(64,60,26,-70);g.closePath();g.fillStyle=lum(c,.08);g.fill();ink();g.beginPath();g.ellipse(0,-70,30,18,0,0,TAU);g.fillStyle='#ffd23f';g.fill();ink(8)}
    if(st==='spiky'||st==='curly')hairFront({...o,hairStyle:st},0);
    if(st==='cap'){g.beginPath();g.moveTo(-152,-40);g.bezierCurveTo(-158,-195,158,-195,152,-40);g.quadraticCurveTo(0,-14,-152,-40);g.closePath();g.fillStyle=o.cap||'#e5484d';g.fill();ink(12)}}return}
  if(!o.shadow)face(o,t);if(o.hair)hairFront(o,turn)}
/* đầu người kiểu anime: head:'anime', skin, toc (kiểu tóc), mt (màu tóc), mat2 (màu tròng), nu (mi dài), gia (nếp nhăn), phu (tai nghe · kẹp · băng).
   Nhân vật chính là 'anime' thì vai phụ nào có `hair` cũng tự thành người anime: ANIME_TOC đổi hairStyle sang kiểu tóc tương ứng. */
const ANIME=HERO3.head==='anime',ANIME_TOC={bowl:'bong',bun:'bui',spiky:'vuot',long:'dai',bald:'troc',part:'re',pony:'duoi',curly:'xoan',cap:'mu',bob:'bob'};
const ANIME_CAO={roi:264,vuot:260,bui:258,troc:178,xoan:236,mu:222};
function animeHoa(o){if(!ANIME||!o.hair||o.head&&o.head!=='round')return o;const st=o.hairStyle||'bowl',M=['#8a5a2f','#2f8a5a','#3f78d8','#6b4ab0','#9a5a2a'];
  return{skin:'#ffd9bd',mat2:M[parseInt(String(o.coat||'#0').slice(1),16)%5||0],nu:st==='bun'||st==='long'||st==='pony',lon:(o.h||1.5)>=1.7,shoe:(o.h||1.5)>=1.7?(st==='bun'||st==='long'?'#8a3f5f':'#5b3a2c'):['#ffb52e','#4fa8e8','#f3f5ff','#7a5cf0'][parseInt(String(o.coat||'#0').slice(1),16)%4||0],...o,head:'anime',toc:o.toc||ANIME_TOC[st]||'bong',mt:o.hair,hair:undefined}}
HEADS.anime=()=>{g.moveTo(-126,-60);g.bezierCurveTo(-132,24,-118,64,-76,100);g.bezierCurveTo(-46,126,-20,140,0,140);g.bezierCurveTo(20,140,46,126,76,100);g.bezierCurveTo(118,64,132,24,126,-60);g.bezierCurveTo(120,-160,-120,-160,-126,-60);g.closePath()};
/* mỗi kiểu: ngoai = viền ngoài từ lọn trái vòng qua đỉnh sang lọn phải; mai = tóc mái từ phải về trái. Điểm lẻ là chân lọn, điểm chẵn là ngọn */
const TOC={
  roi:{ngoai:[[-138,74],[-148,6],[-200,2],[-170,-54],[-222,-104],[-146,-122],[-164,-196],[-76,-168],[-34,-232],[34,-178],[112,-226],[122,-150],[206,-150],[164,-74],[208,-22],[150,0],[138,74]],
    mai:[[116,-6],[100,6],[84,-62],[58,-2],[34,-74],[4,14],[-26,-76],[-54,-2],[-78,-62],[-100,8],[-118,-8]]},
  bong:{ngoai:[[-134,52],[-158,10],[-168,-40],[-156,-100],[-112,-150],[-54,-180],[-6,-184],[34,-214],[56,-180],[118,-144],[158,-92],[168,-40],[158,10],[134,52]],
    mai:[[118,0],[104,8],[92,-50],[70,-8],[40,-60],[10,-2],[-20,-84],[-44,4],[-72,-56],[-104,8],[-118,0]]},
  vuot:{ngoai:[[-134,40],[-150,-36],[-160,-70],[-140,-118],[-120,-166],[-62,-166],[-14,-226],[44,-188],[134,-226],[136,-156],[206,-146],[162,-78],[186,-30],[148,-14],[134,40]],
    mai:[[118,-16],[108,-22],[104,-64],[76,-26],[52,-84],[24,-34],[-8,-104],[-40,-66],[-70,-112],[-98,-34],[-118,-14]]},
  bob:{ngoai:[[-112,138],[-166,120],[-178,60],[-172,-20],[-164,-84],[-130,-136],[-84,-172],[0,-186],[84,-172],[130,-136],[164,-84],[172,-20],[178,60],[166,120],[112,138]],
    mai:[[112,20],[108,2],[92,-46],[74,-4],[50,-62],[34,-6],[10,-70],[-12,-4],[-34,-66],[-58,-6],[-84,-48],[-108,2],[-112,20]]},
  re:{em:1,ngoai:[[-132,34],[-148,-30],[-152,-90],[-122,-148],[-64,-186],[10,-198],[84,-182],[134,-140],[154,-84],[148,-28],[132,34]],
    mai:[[120,-14],[104,-58],[62,-86],[-6,-104],[-52,-122],[-72,-70],[-104,-44],[-120,-12]]},
  tron:{em:1,ngoai:[[-130,60],[-150,-20],[-152,-88],[-122,-146],[-64,-180],[0,-190],[64,-180],[122,-146],[152,-88],[150,-20],[130,60]],
    mai:[[118,6],[108,0],[92,-54],[58,-18],[24,-86],[-14,-26],[-44,-80],[-80,-22],[-104,-2],[-118,6]]},
  xoan:{em:1,k:.42,ngoai:[[-128,48],[-150,0],[-166,-54],[-150,-112],[-112,-158],[-58,-186],[0,-196],[58,-186],[112,-158],[150,-112],[166,-54],[150,0],[128,48]],
    mai:[[112,-14],[78,-34],[36,-46],[-6,-50],[-46,-44],[-84,-32],[-114,-10]]},
  dai:{ngoai:[[-128,140],[-172,126],[-182,60],[-174,-24],[-164,-88],[-128,-140],[-80,-172],[0,-184],[80,-172],[128,-140],[164,-88],[174,-24],[182,60],[172,126],[128,140]],
    mai:[[112,26],[106,14],[96,-50],[60,-34],[14,-104],[-30,-56],[-70,-34],[-104,14],[-112,26]]}};
function _toc(k,q,s=1){if(k==='troc'){g.beginPath();for(const s of[-1,1]){g.moveTo(s*122,-70);g.quadraticCurveTo(s*186,-52,s*158,2);g.quadraticCurveTo(s*168,40,s*122,54);g.quadraticCurveTo(s*108,0,s*122,-70);g.closePath()}return}
  const T=TOC[k]||TOC[k==='bui'||k==='duoi'?'tron':k==='mu'?'re':'roi'],em=T.em||k==='bob'||k==='dai'||k==='bong'||T===TOC.tron||T===TOC.re,U=T.k||.1;g.beginPath();g.moveTo(...T.ngoai[0]);
  const cv2=(P,Q,c,d)=>g.quadraticCurveTo((P[0]+Q[0])/2+(Q[1]-P[1])*c*d,(P[1]+Q[1])/2-(Q[0]-P[0])*c*d,...Q);
  for(let i=1;i<T.ngoai.length;i++)cv2(T.ngoai[i-1],T.ngoai[i],em?U:.17,em?1:i%2?-1:1);
  let p=T.ngoai.at(-1);T.mai.forEach((r,i)=>{const Q=[r[0]+q,r[1]];cv2(p,Q,T.k?.4:.12,T.k?1:i%2?1:-1);p=Q});cv2(p,T.ngoai[0],.1,1);g.closePath()}
/* phần tóc nằm sau lưng: vẽ trước thân áo, nhờ vậy tóc dài không che áo */
function animeSau(o,t,gay){const c=o.mt,k=o.toc,w=Math.sin(t*1.8)*8;g.fillStyle=gay?c:lum(c,-.3);
  if(k==='duoi'){g.beginPath();g.moveTo(70,-120);g.bezierCurveTo(190,-170,236+w,-40,196+w,110);g.quadraticCurveTo(170+w*.6,60,146,84);g.bezierCurveTo(160,0,140,-60,70,-70);g.closePath();const f=g.fillStyle;g.fillStyle=lum(c,-.1);g.fill();ink(11);g.beginPath();g.ellipse(112,-116,20,30,-.9,0,TAU);g.fillStyle='#ffd23f';g.fill();ink(8);g.fillStyle=f}
  if(k==='bui'){g.beginPath();g.ellipse(0,-196,58,50,0,0,TAU);const f=g.fillStyle;g.fillStyle=lum(c,-.08);g.fill();ink(11);g.beginPath();g.arc(4,-198,26,.4,4.4);g.strokeStyle=lum(c,-.38);g.lineWidth=6;g.stroke();g.fillStyle=f}
  if(k==='troc'){if(gay){g.beginPath();g.moveTo(-128,-50);g.quadraticCurveTo(-140,96,0,104);g.quadraticCurveTo(140,96,128,-50);g.quadraticCurveTo(0,10,-128,-50);g.closePath();g.fill();ink(10)}return}
  g.beginPath();if(k==='dai'||k==='bob'){const d=k==='dai'?236:140;g.moveTo(-150,-90);g.bezierCurveTo(-196,40,-178,d,-126,d);g.quadraticCurveTo(0,d+20,126,d);g.bezierCurveTo(178,d,196,40,150,-90);g.quadraticCurveTo(0,-250,-150,-90);g.closePath()}else g.ellipse(0,-36,142,gay?136:124,0,0,TAU);g.fill();if(!gay||k==='dai'||k==='bob')ink(11)}
function animeMu(o,q){const c=o.cap||'#e5484d',vom=()=>{g.beginPath();g.moveTo(-152,-62);g.bezierCurveTo(-166,-226,166,-226,152,-62);g.quadraticCurveTo(0,-104,-152,-62);g.closePath()};vom();g.fillStyle=c;g.fill();g.save();g.clip();g.fillStyle=lum(c,-.18);g.fillRect(-170,-230,72,190);g.fillStyle=lum(c,.22);g.beginPath();g.ellipse(52,-158,40,14,.25,0,TAU);g.fill();g.restore();vom();ink(11);
  if(!o.back){g.beginPath();g.moveTo(-112+q*1.6,-76);g.quadraticCurveTo(q*1.6,-112,112+q*1.6,-76);g.quadraticCurveTo(96+q*2.4,-30,q*2.4,-34);g.quadraticCurveTo(-96+q*2.4,-30,-112+q*1.6,-76);g.closePath();g.fillStyle=lum(c,-.14);g.fill();ink(11)}}
function animeHead(o,t){const turn=o.turn||0,q=turn*30,skin=o.skin,c=o.mt,ld=(o.light&&o.light.dir)||1,sh=o.shadow;g.translate(0,-20);
  if(o.back)animeSau(o,t);
  if(o.back){if(o.toc==='troc'){g.beginPath();HEADS.anime();g.fillStyle=skin;g.fill();ink(11)}else _toc(o.toc,0);if(o.toc!=='troc'){g.fillStyle=c;g.fill();ink(11)}animeSau(o,t,1);g.strokeStyle=lum(c,-.3);g.lineWidth=6;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(i*14,-150);g.quadraticCurveTo(i*46,-40,i*34,86);if(o.toc!=='troc')g.stroke()}if(o.toc==='mu')animeMu(o,0);return}
  for(const s of[-1,1]){g.beginPath();g.ellipse(s*128+q*-.2,24,20,31,s*-.12,0,TAU);g.fillStyle=skin;g.fill();ink(10);g.beginPath();g.arc(s*130+q*-.2,24,9,s>0?-1.2:1.9,s>0?1.2:4.4);ink(5)}
  const P=()=>{g.beginPath();HEADS.anime()};P();g.fillStyle=skin;g.fill();g.save();P();g.clip();
  g.fillStyle=lum(skin,-.13);g.beginPath();g.moveTo(-ld*150,-160);g.lineTo(-ld*92,-60);g.quadraticCurveTo(-ld*104,60,-ld*30,150);g.lineTo(-ld*160,170);g.closePath();g.fill();
  if(o.toc!=='troc'){g.save();g.translate(6,20);_toc(o.toc,q);g.fillStyle=lum(skin,-.2);g.fill();g.restore()}else{g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(ld*46,-108,30,12,ld*.4,0,TAU);g.fill()}   // bóng tóc mái đổ lên trán
  g.fillStyle='rgba(255,110,120,.3)';for(const s of[-1,1]){g.beginPath();g.ellipse(s*78+q,78,24,11,0,0,TAU);g.fill()}g.restore();P();ink(11);
  if(!sh)animeFace(o,t);
  const w=Math.sin(t*2.2)*2.5;_toc(o.toc,q+w);g.fillStyle=c;g.fill();g.save();_toc(o.toc,q+w);g.clip();
  g.fillStyle=lum(c,-.2);g.beginPath();g.moveTo(-ld*230,-230);g.lineTo(-ld*120,-230);g.quadraticCurveTo(-ld*160,-80,-ld*100,190);g.lineTo(-ld*230,190);g.closePath();g.fill();
  g.fillStyle=lum(c,.42);g.beginPath();g.moveTo(-104+q,-104);g.quadraticCurveTo(q,-162,112+q,-104);for(let i=0;i<=8;i++)g.lineTo(112-i*27+q,(i%2?-86:-112)-Math.sin(i/8*Math.PI)*28);g.closePath();g.globalAlpha=.75;g.fill();g.globalAlpha=1;
  if(o.lon2){g.fillStyle=o.lon2;g.beginPath();g.moveTo(16+q,-190);g.quadraticCurveTo(66+q,-120,62+q,6);g.lineTo(26+q,-70);g.quadraticCurveTo(16+q,-130,-16+q,-184);g.closePath();g.fill()}
  g.strokeStyle=lum(c,-.38);g.lineWidth=5;g.lineCap='round';for(const[a,b,x,y]of[[-30,-150,-64,-70],[6,-156,14,-84],[44,-148,72,-72],[-92,-120,-120,-20],[98,-116,126,-20]]){g.beginPath();g.moveTo(a+q,b);g.quadraticCurveTo((a+x)/2+q+(x<0?-10:10),(b+y)/2,x+q,y);g.stroke()}
  g.restore();_toc(o.toc,q+w);ink(11);
  if(o.toc==='mu')animeMu(o,q);if(!sh&&o.toc!=='mu')animeMay(o,t);
  if(o.phu==='tai nghe'){g.beginPath();g.arc(0,-12,164,Math.PI*1.03,Math.PI*1.97);ink(36);g.beginPath();g.arc(0,-12,164,Math.PI*1.03,Math.PI*1.97);g.strokeStyle='#ff4f5e';g.lineWidth=18;g.stroke();for(const s of[-1,1]){g.beginPath();g.roundRect(s*156-24,-34,48,92,22);g.fillStyle='#ff4f5e';g.fill();ink(11);g.beginPath();g.roundRect(s*164-9,-14,18,52,9);g.fillStyle='#fff1d6';g.fill();ink(6)}}
  if(o.phu==='kẹp'){g.save();g.translate(96+q,-66);g.rotate(.25);g.beginPath();g.arc(0,0,30,0,TAU);g.fillStyle='#ffd23f';g.fill();ink(8);g.fillStyle=INKC;g.font='900 44px BVP';g.textAlign='center';g.textBaseline='middle';g.fillText('?',0,1);g.restore()}
  if(o.phu==='băng'){g.save();g.translate(q*1.2+2,64);g.rotate(-.12);g.beginPath();g.roundRect(-26,-9,52,18,8);g.fillStyle='#ffe9c4';g.fill();ink(6);g.restore()}}
function animeFace(o,t){const e=EXPR[o.expr]||EXPR.idle,turn=clamp(o.turn||0,-1,1),dx=turn*50,blink=!e.shut&&((t+(o.seed||0))%3.1)>2.98,L=blink||e.lid>=1?1:(e.lid||0)*.62,talk=o.id&&TALK.who===o.id?TALK.open:(o.talk||0);
  const B=(e.big?1+(e.big-1)*.6:1)*(o.gia?.76:o.lon?.86:1),W=36*B,H=(o.lon&&!o.nu?40:46)*B,nho=o.expr==='shock';
  for(const s of[-1,1]){const n=1-Math.max(0,s*turn)*.28;g.save();g.translate(s*58*n+dx,24);g.scale(n*s,1);   // vẽ mắt phải, lật cho mắt trái: +x là phía đuôi mắt
    const tl=(e.tilt||0)*26,mi=()=>{const y=-H+2*H*L;g.moveTo(-W,y+7+tl);g.quadraticCurveTo(2,y-16,W,y+15-tl)};
    if(e.shut){g.beginPath();g.moveTo(-W,14);g.quadraticCurveTo(0,-34,W,14);ink(12)}
    else if(L>=.98){g.beginPath();g.moveTo(-W,8);g.quadraticCurveTo(0,24,W,8);ink(11);g.beginPath();g.moveTo(W-6,10);g.lineTo(W+8,18);ink(7)}
    else{const mat=()=>{g.beginPath();mi();g.bezierCurveTo(W+2,H*.5,W*.6,H*.94,2,H*.94);g.bezierCurveTo(-W*.7,H*.94,-W-2,H*.5,-W,-H+2*H*L+7+tl);g.closePath()};
      mat();g.fillStyle='#fff';g.fill();g.save();mat();g.clip();
      const ix=-3+s*turn*13,k=nho?.62:1,rx=26*k*B,ry=(o.lon&&!o.nu?34:39)*k*B,m=g.createLinearGradient(0,-ry,0,ry+4);m.addColorStop(0,lum(o.mat2,-.72));m.addColorStop(.45,lum(o.mat2,-.25));m.addColorStop(1,lum(o.mat2,.42));
      g.beginPath();g.ellipse(ix,3,rx,ry,0,0,TAU);g.fillStyle=m;g.fill();g.strokeStyle=lum(o.mat2,-.75);g.lineWidth=5;g.stroke();
      g.beginPath();g.ellipse(ix,2,rx*.42,ry*.44,0,0,TAU);g.fillStyle=INK2;g.fill();
      g.fillStyle='rgba(40,10,80,.22)';g.beginPath();mi();g.lineTo(W,-H+2*H*L+24);g.quadraticCurveTo(-4,-H+2*H*L+4,-W,-H+2*H*L+28);g.closePath();g.fill();
      g.fillStyle='#fff';g.beginPath();g.ellipse(ix-s*9*k,Math.max(-15*k,-H+2*H*L+20),(e.wet?11:8.5)*k,(e.wet?14:11)*k,0,0,TAU);g.fill();g.beginPath();g.ellipse(ix+s*9*k,20*k,5*k,6*k,0,0,TAU);g.fill();g.restore();
      g.beginPath();mi();ink(13);if(o.nu||o.lon2){g.beginPath();g.moveTo(W-3,-H+2*H*L+15-tl);g.lineTo(W+11,-H+2*H*L+9-tl);ink(8)}if(o.nu){g.beginPath();g.moveTo(W-1,-H+2*H*L+24-tl);g.lineTo(W+13,-H+2*H*L+24-tl);ink(6)}
      g.beginPath();g.moveTo(-13,H*.93);g.quadraticCurveTo(4,H*1.02,20,H*.82);ink(6)}
    if(e.tear){const p=(t*.9+(s>0?.4:0))%1;g.beginPath();g.ellipse(-4-p*8,H+4+p*26,8,12,0,0,TAU);g.fillStyle='#7fd0ff';g.fill();ink(5)}
    if(e.blush){g.strokeStyle='rgba(255,70,110,.7)';g.lineWidth=5;for(const k of[-12,0,12]){g.beginPath();g.moveTo(24+k-4,64);g.lineTo(24+k+4,52);g.stroke()}}g.restore()}
  if(o.phu!=='băng'){g.beginPath();g.moveTo(dx*1.3+2,70);g.lineTo(dx*1.3+7,78);g.lineTo(dx*1.3-1,79);ink(5)}
  if(o.gia){for(const s of[-1,1]){g.beginPath();g.moveTo(s*40+dx,84);g.quadraticCurveTo(s*56+dx,98,s*50+dx,114);g.moveTo(s*102+dx*.8,34);g.lineTo(s*114+dx*.7,28);g.moveTo(s*102+dx*.8,44);g.lineTo(s*115+dx*.7,46)}g.strokeStyle=lum(o.skin,-.42);g.lineWidth=5;g.lineCap='round';g.stroke()}
  if(o.glasses){g.strokeStyle=o.glasses;g.lineWidth=9;for(const s of[-1,1]){const n=1-Math.max(0,s*turn)*.28;g.beginPath();g.roundRect(s*58*n+dx-47*n,-22,94*n,88,34);g.fillStyle='rgba(255,255,255,.16)';g.fill();g.stroke()}g.beginPath();g.moveTo(-12+dx,16);g.quadraticCurveTo(dx,10,12+dx,16);g.stroke()}
  if(o.stache){const x=dx*1.12;g.beginPath();g.moveTo(x,84);g.bezierCurveTo(x+18,74,x+46,82,x+56,102);g.quadraticCurveTo(x+24,100,x,94);g.quadraticCurveTo(x-24,100,x-56,102);g.bezierCurveTo(x-46,82,x-18,74,x,84);g.closePath();g.fillStyle=o.stache;g.fill();ink(7)}
  const m=e.m,X=dx*1.12;g.save();g.translate(X,o.stache?110:101);
  if(talk>.12||m==='o'){const o2=m==='o'&&talk<=.12,h=o2?15:9+talk*19,w=o2?12:18+5*Math.sin(t*9);const mm=()=>{g.beginPath();if(m==='o')g.ellipse(0,2,w,h,0,0,TAU);else{g.moveTo(-w,-9);g.quadraticCurveTo(0,-4,w,-9);g.quadraticCurveTo(w*.8,h,0,h);g.quadraticCurveTo(-w*.8,h,-w,-9);g.closePath()}};mm();g.fillStyle='#7a1530';g.fill();g.save();g.clip();g.fillStyle='#ff8a96';g.beginPath();g.ellipse(0,h,w*.8,h*.5,0,0,TAU);g.fill();if(m!=='o'){g.fillStyle='#fff';g.fillRect(-w,-14,w*2,9)}g.restore();mm();ink(8)}
  else if(m==='grin'){g.beginPath();g.moveTo(-28,-10);g.quadraticCurveTo(0,-4,28,-10);g.quadraticCurveTo(20,18,0,18);g.quadraticCurveTo(-20,18,-28,-10);g.closePath();g.fillStyle='#7a1530';g.fill();g.save();g.clip();g.fillStyle='#ff8a96';g.beginPath();g.ellipse(0,18,16,8,0,0,TAU);g.fill();g.fillStyle='#fff';g.fillRect(-30,-14,60,10);g.restore();g.beginPath();g.moveTo(-28,-10);g.quadraticCurveTo(0,-4,28,-10);g.quadraticCurveTo(20,18,0,18);g.quadraticCurveTo(-20,18,-28,-10);g.closePath();ink(8)}
  else{g.beginPath();if(m==='flat'){g.moveTo(-14,1);g.lineTo(14,0)}else if(m==='small'){g.moveTo(-8,1);g.quadraticCurveTo(0,4,8,1)}else if(m==='smile'){g.moveTo(-21,-5);g.quadraticCurveTo(0,14,21,-5)}else if(m==='smirk'){g.moveTo(-14,3);g.quadraticCurveTo(8,11,22,-7)}else if(m==='skew'){g.moveTo(-13,4);g.lineTo(14,-4)}else{g.moveTo(-15,7);g.quadraticCurveTo(0,-7,15,7)}ink(9)}g.restore()}
/* chân mày vẽ đè lên tóc mái, như anime */
function animeMay(o,t){const e=EXPR[o.expr]||EXPR.idle,turn=clamp(o.turn||0,-1,1),dx=turn*50;for(const s of[-1,1]){const n=1-Math.max(0,s*turn)*.28,y=-52-(e.brow||0)*.7-(s>0&&e.one?e.one*.8:0),k=(e.tilt||0)*34;g.save();g.translate(s*58*n+dx,y);g.scale(s*n,1);g.beginPath();g.moveTo(-28,4+k);g.quadraticCurveTo(2,-9,32,5-k);g.strokeStyle=lum(o.mt,-.55);g.lineCap='round';g.lineWidth=12;g.stroke();g.restore()}}
/* ---- trang phục dàn anime ---- */
function animeThan(o){const e=o.nu?88:97;g.moveTo(-40,-334);g.quadraticCurveTo(-80,-326,-92,-300);g.quadraticCurveTo(-100,-262,-e,-206);g.lineTo(o.dress?-128:-101,-128+(o.dress?30:0));g.quadraticCurveTo(0,-106+(o.dress?30:0),o.dress?128:101,-128+(o.dress?30:0));g.lineTo(e,-206);g.quadraticCurveTo(100,-262,92,-300);g.quadraticCurveTo(80,-326,40,-334);g.quadraticCurveTo(0,-316,-40,-334);g.closePath()}
/* hoa văn trải rộng cả thân và tay áo, cùng một gốc nên liền nhau ở vai */
function animeHoaVan(o,cx){const x=cx*.4;g.save();g.fillStyle=o.tie||'#fff';
  if(o.top==='plaid'){g.globalAlpha=.42;for(let i=-8;i<=8;i++)g.fillRect(x+i*46-8,-520,16,460);for(let i=0;i<10;i++)g.fillRect(-380,-512+i*46,760,16)}
  else if(o.top==='dots')for(let y=0;y<11;y++)for(let i=-8;i<=8;i++){g.beginPath();g.arc(x+i*42+(y%2)*21,-500+y*40,7.5,0,TAU);g.fill()}
  g.restore()}
function animeTay(o,c,n){animeHoaVan(o,(o.turn||0)*30);const coat=o.tayAo||o.coat,N=c.length;
  const band=(i,j,cl)=>{i=Math.max(0,i);j=Math.min(N-1,j);g.beginPath();for(let k=i;k<=j;k++)g.lineTo(c[k][0]+n[k][0]*(c[k][2]*.5+1),c[k][1]+n[k][1]*(c[k][2]*.5+1));for(let k=j;k>=i;k--)g.lineTo(c[k][0]-n[k][0]*(c[k][2]*.5+1),c[k][1]-n[k][1]*(c[k][2]*.5+1));g.closePath();g.fillStyle=cl;g.fill()};
  if(o.top==='stripe'){band(12,18,o.tie||'#fff');band(26,31,o.tie||'#fff')}
  if(o.top==='bomber'){band(N-15,N-1,o.coat);band(N-13,N-12,o.tie||'#fff')}   // bo cổ tay: chỉ đổi màu, không kẻ nét
  else if(o.top==='shirt'||o.top==='vest'){band(N-12,N-1,'#fff')}else band(N-13,N-1,lum(coat,-.2))}
function animeAo(o,cx){const c=o.coat,k=o.tie||(o.top==='apron'?'#fff1d6':'#ffffff'),ld=(o.light&&o.light.dir)||1,F=(cl)=>{g.fillStyle=cl;g.fill()};g.fillStyle=c;g.fillRect(-200,-380,400,340);animeHoaVan(o,cx);
  if(o.top==='stripe'){g.fillStyle=k;g.fillRect(-200,-262,400,28);g.fillRect(-200,-206,400,28)}
  if(!['bomber','apron'].includes(o.top)){g.beginPath();g.moveTo(-160,-146);g.quadraticCurveTo(0,-124,160,-146);g.lineTo(160,-60);g.lineTo(-160,-60);g.closePath();F(lum(c,-.16))}   // bo gấu áo
  if(!o.back){
    if(o.top==='shirt'||o.top==='vest'){const y=o.top==='vest'?-204:-240;g.beginPath();g.moveTo(cx-46,-345);g.lineTo(cx+46,-345);g.lineTo(cx,y);g.closePath();F('#fff');g.beginPath();g.moveTo(cx-46,-345);g.lineTo(cx,y);g.lineTo(cx+46,-345);g.strokeStyle=lum(c,-.3);g.lineWidth=15;g.lineJoin='round';g.stroke();
      if(o.top==='shirt'){g.beginPath();g.moveTo(cx-11,-306);g.lineTo(cx+11,-306);g.lineTo(cx+7,-290);g.lineTo(cx+14,-262);g.lineTo(cx,-246);g.lineTo(cx-14,-262);g.lineTo(cx-7,-290);g.closePath();F(k==='#ffffff'?'#e5484d':k);ink(5)}
      else{g.beginPath();g.moveTo(cx,y);g.lineTo(cx,-60);ink(6);for(const v of[-186,-158,-132]){g.beginPath();g.arc(cx+13,v,6,0,TAU);F('#ffd76a');ink(4)}g.beginPath();g.roundRect(cx-74,-190,44,7,3);F(lum(c,-.34));}}
    else if(o.top==='apron'){for(const s of[-1,1]){g.beginPath();g.moveTo(cx+s*40,-284);g.lineTo(cx+s*62,-345);ink(24);g.beginPath();g.moveTo(cx+s*40,-284);g.lineTo(cx+s*62,-345);g.strokeStyle=k;g.lineWidth=13;g.stroke()}
      g.beginPath();g.moveTo(-160,-204);g.lineTo(160,-204);ink(22);g.beginPath();g.moveTo(-160,-204);g.lineTo(160,-204);g.strokeStyle=lum(k,-.12);g.lineWidth=12;g.stroke();
      g.beginPath();g.moveTo(cx-46,-290);g.lineTo(cx+46,-290);g.quadraticCurveTo(cx+50,-226,cx+76,-212);g.lineTo(cx+84,-60);g.lineTo(cx-84,-60);g.lineTo(cx-76,-212);g.quadraticCurveTo(cx-50,-226,cx-46,-290);g.closePath();F(k);ink(7);g.beginPath();g.moveTo(cx-34,-184);g.lineTo(cx+34,-184);g.lineTo(cx+32,-150);g.quadraticCurveTo(cx,-138,cx-32,-150);g.closePath();F(lum(k,-.08));ink(5)}
    else if(o.top==='plaid'){g.fillStyle=lum(c,-.12);g.fillRect(cx-9,-340,18,290);for(const x of[-9,9]){g.beginPath();g.moveTo(cx+x,-330);g.lineTo(cx+x,-60);g.strokeStyle=lum(c,-.42);g.lineWidth=3.5;g.stroke()}for(const v of[-272,-228,-184,-140]){g.beginPath();g.arc(cx,v,5.5,0,TAU);F('#fff');ink(3.5)}}
    else if(o.top==='bomber'||o.top==='phao'){
      if(o.top==='phao')for(const y of[-268,-222,-176]){g.beginPath();g.moveTo(-130,y);g.quadraticCurveTo(cx,y+18,130,y);g.strokeStyle=lum(c,-.42);g.lineWidth=6;g.stroke();g.beginPath();g.moveTo(-130,y+9);g.quadraticCurveTo(cx,y+27,130,y+9);g.strokeStyle=lum(c,.2);g.lineWidth=5;g.stroke()}
      else{if(o.chu){g.fillStyle=k;g.font='900 66px BVP';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(o.chu,cx-48,-212)}
        for(const s of[-1,1]){g.beginPath();g.moveTo(cx+s*70,-196);g.lineTo(cx+s*54,-164);g.strokeStyle=lum(c,-.42);g.lineWidth=13;g.lineCap='round';g.stroke();g.strokeStyle=k;g.lineWidth=6;g.stroke()}}
      g.beginPath();g.moveTo(cx,-320);g.lineTo(cx,-60);ink(7)}}
  if(o.top==='bomber'){const hem=(y,h,cl)=>{g.beginPath();g.moveTo(-160,y);g.quadraticCurveTo(0,y+22,160,y);g.lineTo(160,y+h);g.quadraticCurveTo(0,y+h+22,-160,y+h);g.closePath();F(cl)};hem(-150,60,k);hem(-140,6,c);if(!o.back){g.beginPath();g.moveTo(cx,-150);g.lineTo(cx,-60);ink(6);g.beginPath();g.roundRect(cx-6,-288,12,24,5);F('#ffe27a');ink(4)}}
  {const q=g.createLinearGradient(-ld*100,0,-ld*30,0);q.addColorStop(0,'rgba(40,8,80,.24)');q.addColorStop(1,'rgba(40,8,80,0)');g.fillStyle=q;g.beginPath();g.moveTo(-ld*170,-232);g.quadraticCurveTo(-ld*60,-226,-ld*28,-60);g.lineTo(-ld*170,-60);g.closePath();g.fill()}   // bóng phía khuất sáng, mờ dần, bắt đầu dưới nách
  g.fillStyle='rgba(40,8,80,.15)';g.beginPath();g.ellipse(cx*.6,-330,66,20,0,0,TAU);g.fill();   // bóng cằm
  g.strokeStyle='rgba(40,8,80,.26)';g.lineWidth=5;g.lineCap='round';for(const[a,b,x,y]of[[-90,-176,-70,-168],[90,-186,72,-176]]){g.beginPath();g.moveTo(a,b);g.quadraticCurveTo((a+x)/2,b+8,x,y);g.stroke()}}   // nếp vải ở eo
/* cổ áo, vẽ sau tay để ôm lấy cổ */
function animeCo(o,cx){const c=o.coat,x=cx*.7,k=o.tie||'#fff';
  if(['shirt','vest','plaid'].includes(o.top)){const m=o.top==='plaid'?lum(c,.12):'#fff';for(const s of[-1,1]){g.beginPath();g.moveTo(x+s*2,-309);g.lineTo(x+s*38,-344);g.quadraticCurveTo(x+s*54,-338,x+s*58,-320);g.lineTo(x+s*30,-284);g.closePath();g.fillStyle=m;g.fill();ink(7)}return}
  const cao=o.top==='bomber'||o.top==='phao',m=o.top==='bomber'?k:lum(c,o.top==='phao'?-.12:-.2),h=cao?26:15,p=()=>{g.beginPath();g.moveTo(x-46,-340);g.quadraticCurveTo(x,-306,x+46,-340);g.quadraticCurveTo(x+54,-330,x+50,-340+h);g.quadraticCurveTo(x,-306+h*1.25,x-50,-340+h);g.quadraticCurveTo(x-54,-330,x-46,-340);g.closePath()};
  p();g.fillStyle=m;g.fill();if(o.top==='bomber'){g.save();p();g.clip();g.beginPath();g.moveTo(x-54,-340+h*.5);g.quadraticCurveTo(x,-306+h*.62,x+54,-340+h*.5);g.strokeStyle=c;g.lineWidth=5;g.stroke();g.restore()}p();ink(7);if(cao){g.beginPath();g.moveTo(x,-322);g.lineTo(x,-320+h);ink(5)}}
const LAYER=document.createElement('canvas');LAYER.width=cv.width;LAYER.height=cv.height;const LG=LAYER.getContext('2d'),MAIN=g;
function puppet(x,y,s,o={}){
  if(o.main!==false&&!o.coat)o={...HERO3,...o};o=animeHoa(o);
  const t=(o.t||0)+(o.seed||0),br=Math.sin(t*2.6)*3,turn=o.turn||0,coat=o.coat,pants=o.pants||'#2b2f63',skin=o.skin||'#fdf9ff',H2=o.tall||0,tk=o.id&&TALK.who===o.id?TALK.open:0;
  const AN=o.head==='anime',HD=AN?-474:-440;   // người anime có cổ nên đầu cao hơn
  const M=MAIN.getTransform();LG.setTransform(1,0,0,1,0,0);LG.clearRect(0,0,LAYER.width,LAYER.height);LG.setTransform(M);
  const t0=o.t||0,sq=(o.squash||1)*(1+(o.shadow?0:.045)*Math.exp(-7*t0)*Math.cos(24*t0));const chay=o.walk&&!o.back&&!o.giuTay&&(o.chay??o.arms==='up'),place=()=>{g.translate(x,y);if(o.mat)g.transform(...o.mat,0,0);g.rotate((o.rot||0)+(chay?.11*Math.sign(turn||0):0));g.scale(s*(o.flip?-1:1)*(2-sq),s*sq)};g=LG;g.save();place();
  const bc=chay?66:40,nc=chay?52:30,st=o.walk?Math.sin(o.walk)*bc:0,l1=o.walk?Math.max(0,Math.cos(o.walk))*nc:0,l2=o.walk?Math.max(0,-Math.cos(o.walk))*nc:0,leg=(sx,off,up)=>{const hip=[sx*36,-150-H2],foot=[sx*42+off,-26-up],kn=[(hip[0]+foot[0])/2+(o.walk?14:0),(hip[1]+foot[1])/2-up*.3];
    limb(hip,kn,foot,[58,54,50],pants);const c=o.shoe||'#e5484d',d=turn<-.2?-1:turn>.2?1:sx;g.save();g.translate(foot[0],foot[1]+24);g.beginPath();g.moveTo(-24*1,-34);g.lineTo(24,-34);g.quadraticCurveTo(d>0?62:26,-24,d>0?58:28,0);g.lineTo(d>0?-28:-58,0);g.quadraticCurveTo(d>0?-26:-62,-24,-24,-34);g.closePath();g.fillStyle=c;g.fill();ink(9);g.beginPath();g.moveTo(d>0?-28:-58,-3);g.lineTo(d>0?58:28,-3);g.strokeStyle='#fff';g.lineWidth=7;g.stroke();g.restore()};
  const HA=o.ngoi?Math.max(0,150+H2-(o.caoGhe||.46)*690/(o.h||1.5)):0;   // ngồi: hạ mông xuống mặt ghế, đùi hướng về phía máy, bàn chân chạm sàn
  if(o.ngoi){const y=-150-H2+HA,c=o.ghe||'#c97b3f',R=(x,yy,w,h,rr,cl)=>{g.beginPath();g.roundRect(x,yy,w,h,rr);g.fillStyle=cl;g.fill();ink(9)};
    if(o.ghe!==false){for(const k of[-1,1])R(k*96-11,y-150,22,-y+132,6,lum(c,-.3));for(const k of[-1,1])R(k*84-12,y+20,24,-y-24,6,lum(c,-.12));R(-108,y-158,216,64,14,c);R(-112,y+6,224,30,10,lum(c,.08))}
    for(const k of[-1,1]){const kx=k*50,ky=y+34;limb([k*46,ky+4],[k*47,(ky-26)/2],[k*47,-26],[62,56,50],lum(pants,-.1));g.save();g.translate(k*47,-2);g.beginPath();g.moveTo(-26,-34);g.lineTo(26,-34);g.quadraticCurveTo(44,-18,38,4);g.lineTo(-38,4);g.quadraticCurveTo(-44,-18,-26,-34);g.closePath();g.fillStyle=o.shoe||'#e5484d';g.fill();ink(9);g.beginPath();g.moveTo(-36,1);g.lineTo(36,1);g.strokeStyle='#fff';g.lineWidth=7;g.stroke();g.restore();
      g.beginPath();g.moveTo(k*12,y-34);g.quadraticCurveTo(k*70,y-44,k*88,y-4);g.quadraticCurveTo(k*98,ky+36,k*52,ky+40);g.quadraticCurveTo(k*12,ky+38,k*10,y);g.closePath();g.fillStyle=pants;g.fill();ink(10)}}
  else if(!o.sit){leg(-1,st,l1);leg(1,-st,l2);if(AN){const y=-H2,q=()=>{g.beginPath();g.moveTo(-66,-172+y);g.lineTo(66,-172+y);g.lineTo(65,-112+y);g.lineTo(10,-98+y);g.quadraticCurveTo(0,-110+y,-10,-98+y);g.lineTo(-65,-112+y);g.closePath()};q();g.fillStyle=pants;g.fill();g.beginPath();g.moveTo(-66,-150+y);g.lineTo(-65,-112+y);g.moveTo(66,-150+y);g.lineTo(65,-112+y);ink(9);g.beginPath();g.moveTo(-9,-96+y);g.quadraticCurveTo(0,-108+y,9,-96+y);ink(8)}}
  if(o.sit&&!o.ngoi&&AN&&o.chan!==false){const y=-150-H2,c=o.shoe||'#e5484d';   // ngồi bệt: hai chân xếp bằng, gối xoè hai bên, bàn chân bắt chéo phía trước
    for(const k of[1,-1])limb([k*40,y+20],[k*172,y+58],[k*16,y+(k>0?86:102)],[72,66,58],k>0?lum(pants,-.1):pants);
    for(const k of[1,-1]){g.save();g.translate(k>0?-52:52,y+(k>0?90:112));g.rotate(k*.14);g.beginPath();g.ellipse(0,0,42,23,0,0,TAU);g.fillStyle=c;g.fill();ink(9);g.beginPath();g.moveTo(-28,10);g.quadraticCurveTo(0,21,28,10);g.strokeStyle='#fff';g.lineWidth=7;g.stroke();g.restore()}}
  g.translate(0,br-H2+HA+(o.walk?Math.abs(Math.sin(o.walk))*-6:0));
  const TT=o._tay&&o._tay.ra===o.arms?o._tay:null,_c=v=>Array.isArray(v)?v:[v||'down',v||'down'],A=[0,1].map(i=>TT?_tron(tayViec(_c(TT.a)[i],i,o),tayViec(_c(TT.b)[i],i,o),TT.q,TT.u):tayViec(_c(o.arms)[i],i,o)).map(a=>AN&&(a[1][1]<-340||Math.abs(a[1][0])<100&&a[1][1]<-260)?[[a[0][0],a[0][1]-16],[a[1][0],a[1][1]-28],a[2],a[3]]:a);
  const arm=(i,over)=>{const sd=i?1:-1,a=A[i],m=p=>[-sd*p[0],p[1]],wv=(o.arms===undefined?0:1)&&(Array.isArray(o.arms)?o.arms[i]:o.arms)==='wave'?Math.sin(t*9)*26:Math.sin(t*2.1+i)*3+tk*8,sh=AN?[sd*78,-284]:[sd*92,-280],el2=m(a[0]),h=m([a[1][0]-wv,a[1][1]-tk*6]);
    const hd=q=>hand(h[0],h[1],sd<0?a[2]:Math.PI-a[2],a[3],skin,sd<0?1:-1,q);
    g.save();if(over){const m0=g.getTransform();g.translate(turn*12,HD+(o.hdy||0)-tk*5);g.rotate((o.tilt||0)+Math.sin(t*1.6)*.022+tk*.025);g.scale(1.14,1.14);headPath(o.head||'round');g.setTransform(m0);g.moveTo(150,-296);g.ellipse(0,-296,150,60,0,0,TAU);g.clip();hd(1);g.restore();return hd()}   // tay nằm sau đầu, chỉ bàn tay đặt lên mặt
    hd(1);
    if(o.sleeve===false){limb(sh,el2,h,[60,52,44],skin);limb(sh,[(sh[0]+el2[0])/2,(sh[1]+el2[1])/2],el2,[70,66,62],coat,body)}else if(AN){TAY=(c,n)=>animeTay(o,c,n);limb(sh,el2,h,[60,52,44],o.tayAo||coat,body);TAY=null}else limb(sh,el2,h,[70,60,48],o.tayAo||coat,body);g.restore();
    if(!over){g.save();g.beginPath();if(AN){g.arc(sh[0]-sd*2,sh[1]-2,40,0,TAU);g.clip();if(o.tayAo){g.beginPath();g.moveTo(sd*36,-345);g.quadraticCurveTo(sd*62,-292,sd*72,-226);g.lineTo(0,-226);g.lineTo(0,-345);g.closePath();g.clip()}}else{g.arc(sh[0]-sd*4,sh[1],43,0,TAU);g.clip()}torso();g.restore()}   // vai liền vào thân
    if(o.item&&i===(o.itemTay??1)){const f=ITEM[o.item];if(!f)throw new Error(`không có đồ vật "${o.item}"; có: ${Object.keys(ITEM).join(', ')}`);g.save();g.translate(h[0]+sd*8,h[1]);g.scale(o.itemCo||1,o.itemCo||1);g.beginPath();f(o.itemChu,t);g.restore()}
    hd()};
  const front=A.map(a=>Math.abs(a[1][0])<100&&a[1][1]<-260||a===ARMS.head||a[1][1]<-380);
  if(o.head==='anime'&&!o.back&&!o.shadow){g.save();g.translate(turn*12,HD+(o.hdy||0)-tk*5);g.rotate((o.tilt||0)+Math.sin(t*1.6)*.022+tk*.025);g.scale(1.14,1.14);g.translate(0,-20);animeSau(o,t);g.restore()}
  if(o.hood!==false&&AO_MUA===coat&&!o.back){g.beginPath();g.ellipse(0,-312,146,52,0,0,TAU);g.fillStyle=lum(coat,-.28);g.fill();ink()}
  // thân áo
  const body=(add)=>{if(add!==1)g.beginPath();if(AN)return animeThan(o);g.moveTo(-84,-316);g.quadraticCurveTo(0,-336,84,-316);g.quadraticCurveTo(104,-300,106,-250);g.lineTo(o.dress?132:112,-128+(o.dress?30:0));g.quadraticCurveTo(0,-108+(o.dress?30:0),o.dress?-132:-112,-128+(o.dress?30:0));g.lineTo(-106,-250);g.quadraticCurveTo(-104,-300,-84,-316);g.closePath()};
  const cx=turn*30,torso=()=>{g.save();body();g.clip();if(AN){animeAo(o,cx);g.restore();return}g.fillStyle=coat;g.fill();g.fillStyle=lum(coat,-.17);g.beginPath();g.moveTo(-140,-232);g.quadraticCurveTo(-92,-232,-76,-196);g.quadraticCurveTo(-64,-150,-74,-90);g.lineTo(-140,-90);g.fill();g.fillStyle=lum(coat,-.24);g.beginPath();g.ellipse(0,-322,104,30,0,0,TAU);g.fill();g.fillStyle=lum(coat,.24);g.beginPath();g.roundRect(56,-262,13,104,7);g.fill();
  if(!o.back){
    if(o.top==='shirt'){g.fillStyle='#fff';g.beginPath();g.moveTo(cx-34,-336);g.lineTo(cx+34,-336);g.lineTo(cx,-230);g.fill();ink(7);g.fillStyle=o.tie||'#d9432f';g.beginPath();g.moveTo(cx-10,-322);g.lineTo(cx+10,-322);g.lineTo(cx+15,-240);g.lineTo(cx,-222);g.lineTo(cx-15,-240);g.closePath();g.fill();ink(6)}
    else if(o.top==='apron'){g.fillStyle=o.tie||'#fff1d6';g.beginPath();g.roundRect(cx-62,-270,124,180,20);g.fill();ink(8);g.beginPath();g.roundRect(cx-34,-205,68,44,12);ink(6)}
    else if(o.top==='plaid'){g.fillStyle=o.tie||'#fff';g.globalAlpha=.55;for(let i=-3;i<4;i++)g.fillRect(cx*.4+i*46-9,-340,18,260);for(let i=0;i<5;i++)g.fillRect(-150,-312+i*46,300,18);g.globalAlpha=1;g.beginPath();g.moveTo(cx,-322);g.lineTo(cx,-100);ink(6)}
    else if(o.top==='dots'){g.fillStyle=o.tie||'#fff';for(let y=0;y<5;y++)for(let i=-3;i<4;i++){g.beginPath();g.arc(cx*.4+i*44+(y%2)*22,-292+y*42,8,0,TAU);g.fill()}}
    else if(o.top==='vest'){g.fillStyle=o.tie||'#fff';g.beginPath();g.moveTo(cx-46,-340);g.lineTo(cx+46,-340);g.lineTo(cx,-190);g.closePath();g.fill();ink(7);g.beginPath();g.moveTo(cx,-190);g.lineTo(cx,-100);ink(6);for(const y of[-172,-140]){g.beginPath();g.arc(cx+14,y,6,0,TAU);g.fillStyle='#ffd76a';g.fill();ink(4)}}
    else if(o.top==='bomber'||o.top==='phao'){const k=o.tie||'#fff';
      if(o.top==='phao'){for(const y of[-262,-214,-166]){g.beginPath();g.moveTo(-130,y);g.quadraticCurveTo(cx,y+20,130,y);ink(6)}}
      else{g.fillStyle=k;g.fillRect(-150,-146,300,60);g.beginPath();g.moveTo(-150,-146);g.lineTo(150,-146);ink(7);if(o.chu){g.fillStyle=k;g.font='900 50px BVP';g.textAlign='center';g.fillText(o.chu,cx-52,-212)}}
      g.beginPath();g.moveTo(cx,-322);g.lineTo(cx,-100);ink(8);g.beginPath();g.roundRect(cx-7,-292,14,26,6);g.fillStyle='#ffe27a';g.fill();ink(5)}
    else if(o.top==='stripe'){g.fillStyle=o.tie||'#fff';g.fillRect(-150,-236,300,30);g.fillRect(-150,-180,300,30)}
    else{g.beginPath();g.moveTo(cx,-322);g.lineTo(cx,-100);ink(7);if(o.coat===AO_MUA)for(const q of[-1,1]){g.beginPath();g.roundRect(cx+q*62-26,-188,52,44,9);g.fillStyle=lum(coat,-.1);g.fill();ink(7);g.beginPath();g.roundRect(cx+q*62-30,-196,60,17,8);g.fillStyle=coat;g.fill();ink(7)}for(const yy of[-256,-206,-156]){g.beginPath();g.ellipse(cx+20,yy,9,9,0,0,TAU);g.fillStyle='#fff';g.fill();ink(5)}}}
  g.restore()};const sau=i=>AN&&o.back&&!front[i]&&Math.abs(A[i][1][0])<95&&A[i][1][1]<-120;   // quay lưng: tay ôm trước ngực nằm khuất sau thân
  if(AN){g.beginPath();g.moveTo(turn*8-27,-384);g.lineTo(turn*4-32,-312);g.lineTo(turn*4+32,-312);g.lineTo(turn*8+27,-384);g.closePath();g.fillStyle=lum(skin,-.16);g.fill();ink(9)}for(const i of[0,1])if(sau(i))arm(i);torso();body();ink(12);for(const i of[0,1])if(!sau(i))arm(i);
  if(!o.back&&coat===AO_MUA){for(const sd of[-1,1]){   // cổ mũ áo mưa ôm dưới cằm và dây rút
      const p=()=>{g.beginPath();g.moveTo(cx+sd*2,-262);g.quadraticCurveTo(cx+sd*20,-292,cx+sd*70,-318);g.quadraticCurveTo(sd*150,-346,sd*138,-296);g.quadraticCurveTo(sd*112,-258,cx+sd*34,-244);g.quadraticCurveTo(cx+sd*8,-240,cx+sd*2,-262);g.closePath()};
      p();g.fillStyle=lum(coat,.06);g.fill();g.save();p();g.clip();g.fillStyle=lum(coat,-.18);g.beginPath();g.ellipse(sd*96,-256,80,20,sd*-.45,0,TAU);g.fill();g.restore();p();ink(11);
      g.beginPath();g.moveTo(cx+sd*32,-258);g.quadraticCurveTo(cx+sd*(44+Math.sin(t*2)*3),-244,cx+sd*35,-224);g.strokeStyle=INK2;g.lineWidth=19;g.lineCap='round';g.stroke();g.strokeStyle='#ff7a1a';g.lineWidth=10;g.stroke()}}
  else if(AN){if(!o.back)animeCo(o,cx);else{g.beginPath();g.ellipse(0,-306,70,40,0,0,TAU);g.fillStyle=lum(coat,-.12);g.fill();ink(9)}}   // quay lưng: cổ áo che gốc cổ, đầu không tách khỏi thân
  else if(!o.back&&o.top!=='shirt'){g.beginPath();g.ellipse(cx*.6,-312,66,20,0,0,Math.PI);g.fillStyle=o.top==='bomber'?o.tie||'#fff':lum(coat,-.12);g.fill();ink(9)}
  g.save();g.translate(turn*12,HD+(o.hdy||0)-tk*5);g.rotate((o.tilt||0)+Math.sin(t*1.6)*.022+tk*.025);g.scale(1.14,1.14*(1+tk*.012));puppetHead(o,t);g.restore();
  for(const i of[0,1])if(front[i])arm(i,1);
  if(o.extra)o.extra();
  g.restore();
  let li=o.light;if(li&&li.wash&&o.head==='anime')li={...li,wash:'rgba(110,30,110,.07)',shade:'rgba(80,16,110,.34)'};   // da người: nhuộm nhẹ và ấm, khỏi xám mặt ban đêm
  LG.save();LG.setTransform(1,0,0,1,0,0);
  if(o.shadow){LG.globalCompositeOperation='source-in';LG.fillStyle=o.shadow===true?'#2b1157':o.shadow;LG.fillRect(0,0,LAYER.width,LAYER.height)}
  else if(li){LG.globalCompositeOperation='source-atop';   // ánh sáng của bối cảnh nhuộm lên nhân vật
    if(li.wash){LG.fillStyle=li.wash;LG.fillRect(0,0,LAYER.width,LAYER.height)}
    if(li.side){const p=M.transformPoint(new DOMPoint(x,y)),w=114*s*M.a,d=li.dir||1,q=LG.createLinearGradient(p.x-d*w,0,p.x+d*w,0);q.addColorStop(0,li.shade||'rgba(40,10,90,.13)');q.addColorStop(.5,'rgba(40,10,90,0)');q.addColorStop(1,li.side);LG.globalAlpha*=.6;   // dừng ở mép đầu: tay vươn ra không ngả màu đèn quá mặt
      LG.fillStyle=q;LG.fillRect(0,0,LAYER.width,LAYER.height);LG.globalAlpha=1}}
  LG.restore();
  if(o.shadow){g.save();place();g.translate(turn*12,HD-H2+br+(o.hdy||0)-tk*5);g.rotate((o.tilt||0)+Math.sin(t*1.6)*.022+tk*.025);g.scale(1.14,1.14*(1+tk*.012));INKC='#fff3c4';face(o,t);INKC=INK2;g.restore()}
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
    const P=v=>(Array.isArray(v)?v:[v||'down',v||'down']).map(n=>Array.isArray(n)?n:ARMS[n]||ARMS.down),A=P(a.arms),B=P(b.arms);if(a.arms!==b.arms)o.arms=[0,1].map(s=>{const p=A[s],r=B[s],m=(x,y)=>[lerp(x[0],y[0],q),lerp(x[1],y[1],q)];return[m(p[0],r[0]),m(p[1],r[1]),lerp(p[2],r[2],u),u<.5?p[3]:r[3]]});if(a.arms!==b.arms)o._tay={a:a.arms,b:b.arms,q,u,ra:o.arms}}
  o.squash=1-.07*Math.exp(-9*dt)*Math.cos(22*dt);return o}
/* mức há miệng tại giây t, theo mốc từng chữ của giọng đọc */
function setTalk(who,words,t){let open=0;for(const[a,b]of words||[])if(t>=a-.03&&t<=b+.02){const u=(t-a)/Math.max(.08,b-a);open=Math.sin(clamp(u*1.05)*Math.PI)*(.75+.25*Math.sin(t*31))}TALK={who:who||null,open:clamp(open)}}
