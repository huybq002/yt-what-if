/* "Nếu mỗi sáng bạn được chọn chiều cao của mình?" - lời và hình chung một chỗ.
   Sau khi sửa lời: make_clips.js <dự án> --sync, voice.py, make_clips.js, render.py */
Object.assign(HERO,{head:'drop',coat:'#ffcc1a',shade:'#eaa200',shoes:'sneaker'});

/* ===== nhân vật ===== */
const BAO={coat:'#e5484d',shade:'#b92f3c',hair:'#8a4b22'};
const PALS=[{coat:'#3f8cff',shade:'#2c68cc',hair:'#2a2340'},{coat:'#ff7ab8',shade:'#e0569a',hair:'#f6b52b',hairStyle:'buns'},
  {coat:'#8b6cf0',shade:'#6c4cd0',hair:'#3a2a1a',hairStyle:'bob'},{coat:'#2fbf8f',shade:'#219a72',hair:'#7a3b1a',hairStyle:'long'},
  {coat:'#ff9a3d',shade:'#d97716',hair:'#1f1a2e'}];
const me=(x,y,s,o={})=>hero(x,y,s,o);
const bao=(x,y,s,o={})=>kid(x,y,s,{...BAO,...o});
const pal=(i,x,y,s,o={})=>kid(x,y,s,{...PALS[i%5],...o});
const mom=(x,y,s,o={})=>adult(x,y,s,{...MOM,...o});
const lady=(x,y,s,o={})=>adult(x,y,s,{...GRANDMA,coat:'#ff9a3d',dark:'#d97716',hair:'#7a3b1a',glasses:false,...o});
const man=(x,y,s,o={})=>adult(x,y,s,{...DAD,...o});
const post=(x,y,s,o={})=>adult(x,y,s,{...DAD,coat:'#2f9e6a',dark:'#1f7a4f',mustache:false,...o});
function boss(x,y,s,o={}){adult(x,y,s,{...DAD,coat:'#3a3550',dark:'#c9a227',hair:'#c9c9d6',...o});
  at(x,y,s,()=>{rr(-95,-585,190,28,10,'#2a2540',7);rr(-62,-690,124,112,14,'#2a2540',7);rr(-62,-615,124,26,4,'#e5484d',5)})}
/* cận mặt */
const face=(expr,t,o={})=>me(960,1300,1.6,{t,expr,noShadow:true,...o});
const momFace=(expr,t,o={})=>mom(960,1460,1.8,{t,expr,noShadow:true,...o});
function folk(i,x,y,s,o){(i%3===2?[man,lady,post][Math.floor(i/3)%3]:(a,b,c,p)=>pal(i,a,b,c,p))(x,y,s,o)}
function crowd(t,o={}){const n=o.n||7,x0=o.x0??240,x1=o.x1??1680;
  for(let i=0;i<n;i++){const x=n>1?lerp(x0,x1,i/(n-1)):x0;folk(i,x,(o.y||990)-(i%2)*(o.step??30),(o.s||.6)*(i%3===2?.95:1),
    {t:t+i*.37,expr:o.expr||'happy',arms:o.arms?o.arms[i%o.arms.length]:'down'})}}

/* ===== đạo cụ ===== */
function chalk(x,y,s=1,rot=-.5,lit=true){if(lit)glow(x,y,170*s,'rgba(255,230,80,.85)');at(x,y,s,()=>{rr(-70,-17,140,34,15,'#ffd23f',6);line([[-45,-6],[25,-6]],'#fff6a8',6)},rot)}
/* khung cửa đo chiều cao: marks = [[y,màu]] */
function chart(x,marks=[],o={}){rr(x-85,170,170,830,10,'#c9874f',8);rr(x-60,200,120,780,6,'#e0a86a',5);
  for(let y=260;y<980;y+=55)line([[x-60,y],[x-36,y]],'#8a5a33',6);
  marks.forEach(([y,c])=>line([[x-55,y],[x+55,y+3]],c||'#ffd23f',11));
  if(o.title)text(o.title,x,140,44,INK)}
const OLD=[[618,'#fff'],[611,'#fff'],[604,'#fff']];
function shelf(x,y,w=420){rr(x,y,w,30,8,'#8a5a33',7);for(let i=0;i<3;i++){const jx=x+60+i*140;rr(jx,y-95,85,95,18,['#aee2ff','#ffc4c4','#ffe29a'][i],6);rr(jx+10,y-118,65,26,6,'#c9774a',5)}}
function stool(x,y,s=1){at(x,y,s,()=>{line([[-70,-110],[-95,0]],INK,26);line([[70,-110],[95,0]],INK,26);line([[-70,-110],[-95,0]],'#c9874f',16);line([[70,-110],[95,0]],'#c9874f',16);rr(-105,-140,210,40,14,'#e0a86a',7)})}
function cupboard(x,y,w=360,h=520){rr(x-w/2,y-h,w,h,14,'#a86a3d',8);line([[x,y-h+20],[x,y-20]],INK,7);el(x-25,y-h/2,11,11,'#ffd23f',5);el(x+25,y-h/2,11,11,'#ffd23f',5);rr(x-w/2-20,y-h-28,w+40,32,8,'#8a5a33',7)}
function pack(x,y,s=1){at(x,y,s,()=>{rr(-65,-130,130,130,40,'#2fbf8f',7);rr(-42,-62,84,52,16,'#219a72',6);g.beginPath();g.arc(0,-130,32,Math.PI,TAU);g.lineWidth=14;g.strokeStyle=INK;g.stroke()})}
function desk(x,y,s=1){at(x,y,s,()=>{rr(-200,-290,400,46,10,'#c9874f',8);rr(-175,-244,350,110,8,'#a86a3d',7);line([[-165,-134],[-165,0]],INK,22);line([[165,-134],[165,0]],INK,22)})}
function cake(x,y,s=1){at(x,y,s,()=>{rr(-110,-90,220,90,18,'#ffc4d8',7);rr(-110,-90,220,32,14,'#fff',6);for(const i of[-55,0,55]){line([[i,-95],[i,-145]],'#3f8cff',12);el(i,-162,10,17,'#ffd23f',4)}})}
function ferris(x,y,r,t){line([[x-r*.6,y+r*1.5],[x,y],[x+r*.6,y+r*1.5]],'#8d97ad',26);g.beginPath();g.arc(x,y,r,0,TAU);g.lineWidth=16;g.strokeStyle='#e5484d';g.stroke();
  for(let i=0;i<8;i++){const a=i/8*TAU+t*.5,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;line([[x,y],[px,py]],'#8d97ad',7);rr(px-38,py-8,76,58,18,['#ffd23f','#3f8cff','#2fbf8f','#ff7ab8'][i%4],6)}el(x,y,30,30,'#ffd23f',6)}
const trackY=x=>620-260*Math.sin(x/300)*Math.cos(x/900);
function coaster(t,carX,o={}){for(let x=-100;x<2100;x+=130)line([[x,trackY(x)],[x,900]],'#8d97ad',14);
  const pts=[];for(let x=-200;x<=2200;x+=25)pts.push([x,trackY(x)]);line(pts,INK,30);line(pts,'#ff5d7a',18);
  const y=trackY(carX),ang=Math.atan2(trackY(carX+20)-trackY(carX-20),40);
  at(carX,y,1,()=>{if(o.rider)me(0,-10,.45,{t,expr:'laugh',arms:'up',noShadow:true});rr(-140,-110,280,100,36,'#3f8cff',8);el(-80,-8,30,30,'#2a2340',7);el(80,-8,30,30,'#2a2340',7)},ang)}
function heightSign(x,y,o={}){rr(x-22,y-420,44,420,6,'#8d97ad',7);rr(x-190,y-600,380,200,20,'#fff',8);text('CAO TỐI THIỂU',x,y-545,40,INK);text('1m30',x,y-465,90,'#e5484d');line([[x-300,y-400],[x+80,y-400]],'#e5484d',10)}
function parkBg(t){bgSky(t);ferris(1560,430,240,t);tree(180,830,1);ground(830,'#86d26b','#4fae5b');flowers(830,20)}
function photo(x,y,s){at(x,y,s,()=>{rr(-640,-360,1280,720,20,'#8a5a33',12);rr(-600,-320,1200,640,8,'#bfe3ff',8);
  me(110,150,.46,{expr:'sad',noShadow:true});
  for(let i=0;i<5;i++)pal(i,-440+i*220,300,.82,{expr:'happy',noShadow:true});text('LỚP NĂM A',0,-260,60,INK)})}
function stairs(){for(let i=0;i<9;i++)rr(500+i*120,900-i*85,160,400,6,'#8a5a33',7)}
function attic(t,o={}){fillAll(grad(0,900,'#2a1b2e','#5b3f4f'));for(const x of[200,620,1300,1720])line([[x,-100],[x+(x<960?-120:120),900]],'#7a4a2b',40);
  poly([[-100,260],[960,-160],[2020,260]],null,26);el(960,300,110,110,'#3b4a8f',10);el(990,280,45,45,'#fff2b0',0);
  g.fillStyle='rgba(255,240,180,.13)';g.beginPath();g.moveTo(880,300);g.lineTo(1040,300);g.lineTo(1400,930);g.lineTo(520,930);g.fill();
  ground(900,'#7a4a2b','#4a2d1a');web(130,120,1);web(1790,150,-1);
  seed=61;for(let i=0;i<40;i++){const x=rnd()*W,y=(rnd()*H+t*20)%880;el(x,y,4,4,'rgba(255,240,200,.6)',0)}}
function web(x,y,d){g.lineWidth=3;for(let i=0;i<5;i++){const a=i*.35;line([[x,y],[x+d*Math.cos(a)*190,y+Math.sin(a)*190]],'rgba(255,255,255,.45)',3)}for(const r of[60,115,170]){g.beginPath();g.strokeStyle='rgba(255,255,255,.45)';g.arc(x,y,r,d>0?0:Math.PI-1.4,d>0?1.4:Math.PI);g.stroke()}}
function box(x,y,s,open=0){at(x,y,s,()=>{const h=55+open*105;
  if(open>.02){rr(-190,-170-h,380,h+14,18,'#8a5a33',8);rr(-160,-170-h+22,320,Math.max(6,h-34),10,'#5b3a22',5);glow(0,-175,300*open,'rgba(255,230,90,.95)')}
  rr(-190,-170,380,170,14,'#a86a3d',8);line([[-190,-110],[190,-110]],INK,6);rr(-25,-125,50,55,8,'#ffd23f',6);
  if(open<=.02)rr(-190,-225,380,55,16,'#c9874f',8)})}
function beam(x,y,a){g.fillStyle='rgba(255,250,200,.28)';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a-.22)*900,y+Math.sin(a-.22)*900);g.lineTo(x+Math.cos(a+.22)*900,y+Math.sin(a+.22)*900);g.fill();at(x,y,1,()=>rr(-50,-18,70,36,8,'#8d97ad',6),a)}
function mirror(x,y){rr(x-130,y,260,330,120,'#ffd23f',9);rr(x-105,y+25,210,280,100,'#cfeeff',6);line([[x-60,y+110],[x-20,y+60]],'#fff',14)}
function car(x,y){rr(x-420,y-230,840,180,70,'#3f8cff',9);poly([[x-250,y-230],[x-170,y-420],[x+170,y-420],[x+280,y-230]],'#3f8cff',9);rr(x-150,y-390,300,140,20,'#cfeeff',7);el(x-260,y-50,85,85,'#2a2340',9);el(x+260,y-50,85,85,'#2a2340',9);el(x-260,y-50,32,32,'#c9ccd8',6);el(x+260,y-50,32,32,'#c9ccd8',6)}
function hoop(x,y){rr(x+70,y-190,40,190+600,8,'#8d97ad',7);rr(x-30,y-200,130,170,10,'#fff',8);rr(x-10,y-130,80,70,4,null,7);for(let i=0;i<5;i++)line([[x-150+i*34,y],[x-135+i*27,y+80]],'#fff',6);line([[x-160,y],[x+10,y]],'#ff7a2f',16)}
function ball(x,y,r=55){el(x,y,r,r,'#ff8a2a',7);line([[x-r,y],[x+r,y]],INK,5);line([[x,y-r],[x,y+r]],INK,5)}
function appleTree(t){tree(1180,930,1.7);seed=67;for(let i=0;i<16;i++){const x=950+rnd()*470,y=170+rnd()*300;el(x,y,26,26,'#e5484d',6)}}
function lamp(x,h=640,lit=1){rr(x-16,990-h,32,h,6,'#4a5268',7);if(lit)glow(x,990-h,190,'rgba(255,235,120,.9)');el(x,990-h,48,58,lit?'#fff2a0':'#8d97ad',8)}
function kite(x,y,t){line([[x,y+90],[x+Math.sin(t*5)*30,y+170],[x-10,y+250]],INK,6);poly([[x,y-100],[x+80,y],[x,y+90],[x-80,y]],'#ff5d7a',8);line([[x,y-100],[x,y+90]],INK,5);line([[x-80,y],[x+80,y]],INK,5)}
function cat(x,y,s,t,o={}){at(x,y,s,()=>{const tail=Math.sin(t*3)*40;limb([150,-90],[290,-120],[260+tail,-330],52,'#ff9a3d');el(40,-120,190,125,'#ff9a3d',9);for(const i of[0,70,140])line([[i,-240],[i+20,-175]],'#d97716',22);
  for(const i of[-90,0,110])el(i,-12,48,30,'#ffb267',8);poly([[-245,-290],[-235,-420],[-160,-330]],'#ff9a3d',9);poly([[-75,-330],[0,-420],[5,-285]],'#ff9a3d',9);el(-120,-240,135,115,'#ff9a3d',9);
  for(const k of[-1,1]){el(-120+k*52,-255,27,o.wide?38:30,'#c8f564',7);el(-120+k*52,-255,8,o.wide?32:24,INK,0)}el(-120,-205,18,12,'#ff6f91',5);line([[-150,-180],[-120,-192],[-90,-180]],INK,7);for(const k of[-1,1])for(const j of[-12,14])line([[-120+k*60,-198+j/2],[-120+k*180,-205+j*2]],INK,4)})}
function tiny(t){fillAll(grad(0,800,'#ffd99a','#ffbf73'));for(const x of[150,520,1420,1800])rr(x,-200,110,1100,20,'#a86a3d',9);rr(-100,60,2200,90,20,'#8a5a33',9);
  g.fillStyle=grad(820,H,'#c9874f','#8a4f28');g.fillRect(-800,820,W+1600,900);line([[-800,820],[W+800,820]],INK,9);for(let x=-700;x<2700;x+=380)line([[x,826],[x-300,1400]],'rgba(20,10,30,.4)',9)}
function sock(x,y,s){at(x,y,s,()=>{poly([[-120,-520],[120,-520],[120,-180],[330,-160],[330,0],[-60,0],[-130,-80]],'#ff7ab8',10);for(const yy of[-460,-370,-280])rr(-120,yy,240,45,4,'#fff',0);rr(-135,-560,270,60,14,'#e0569a',9)})}
function marble(x,y,r){el(x,y,r,r,'#4fc3ff',8);el(x-r*.3,y-r*.35,r*.25,r*.2,'#fff',0);line([[x-r*.6,y+r*.2],[x+r*.5,y-r*.1]],'#fff',8)}
function brick(x,y){rr(x-110,y-90,220,90,8,'#e5484d',8);for(const i of[-55,55])rr(x+i-35,y-120,70,32,6,'#ff6a6a',7)}
function paper(x,y,s,lines,o={}){at(x,y,s,()=>{rr(-330,-430,660,860,14,'#fffdf4',8);rr(-290,-390,580,80,8,'#aee2ff',5);text('PHIẾU KHÁM SỨC KHỎE',0,-350,38,INK);
  lines.forEach((l,i)=>text(l,-270,-240+i*85,44,INK,'left'));for(let i=lines.length;i<7;i++)line([[-270,-240+i*85],[200+(i%3)*30,-240+i*85]],'#c9ccd8',12);if(o.mark)line([[-285,-240+85+38],[170,-240+85+38]],'#e5484d',10)},o.rot||0)}
function cup(x,y,s){at(x,y,s,()=>{g.beginPath();g.arc(165,-150,75,-1.4,1.6);g.lineWidth=52;g.strokeStyle=INK;g.stroke();g.lineWidth=36;g.strokeStyle='#fff';g.stroke();poly([[-190,-270],[190,-270],[140,0],[-140,0]],'#fff',9);el(0,-270,190,42,'#c98a4a',9);rr(-160,-170,320,46,6,'#3f8cff',0)})}
function spoon(x,y,h){line([[x,y],[x,y-h*.7]],INK,42);line([[x,y],[x,y-h*.7]],'#c9ccd8',28);el(x,y-h*.82,55,h*.18,'#dfe3ee',8)}
function table(y=760){rr(-100,y,2120,60,10,'#c9874f',9);g.fillStyle=grad(y+60,H,'#a86a3d','#7a4a2b');g.fillRect(-200,y+60,2320,600)}
function town(t,o={}){const y=o.y||930;if(o.night)fillAll(grad(0,H,'#141a4d','#4a3b85'));else if(o.sky)bgSky(t,o.sky[0],o.sky[1]);else bgSky(t);
  el(420,y+60,620,190,'#86d26b',7);el(1500,y+80,700,220,'#73c65f',7);
  seed=71;for(let i=0;i<13;i++){const x=20+i*150+rnd()*40,yy=y-(i%3)*22;at(x,yy,.34+rnd()*.08,()=>house(0,0,300,260,['#ffe2a8','#ffc4c4','#c9e4ff','#d8ffc4'][i%4]))}
  for(let i=0;i<7;i++)tree(110+i*290,y+30,.26);ground(y+30,'#f2c480','#d99a5b')}
function folksTiny(t,expr='shock',y=1010,n=12){for(let i=0;i<n;i++)folk(i,160+i*(1600/(n-1)),y-(i%2)*22,.17,{t:t+i,expr,arms:i%3===0?'up':'down'})}
function tower(x,y,s){at(x,y,s,()=>{for(const k of[-1,1])line([[k*110,0],[k*60,-430]],'#8d97ad',26);line([[-95,-120],[80,-260]],'#8d97ad',12);rr(-140,-590,280,180,60,'#3f8cff',9);poly([[-150,-580],[0,-670],[150,-580]],'#e2603f',9)})}
function tv(x,y,s,screen){at(x,y,s,()=>{rr(-480,-330,960,620,30,'#2a2340',10);rr(-440,-290,880,520,12,'#7ec8ff',0);g.save();g.beginPath();g.rect(-440,-290,880,520);g.clip();screen();g.restore();rr(-90,290,180,70,8,'#4a5268',8);rr(-200,350,400,40,14,'#4a5268',8)})}
function newspaper(x,y,s,head,pic,rot=0){at(x,y,s,()=>{rr(-430,-500,860,1000,12,'#fffdf4',9);text('BÁO THỊ TRẤN',0,-430,74,INK);line([[-380,-370],[380,-370]],INK,8);text(head,0,-300,58,'#e5484d');
  g.save();g.beginPath();g.rect(-360,-240,720,440);g.clip();g.fillStyle='#bfe8ff';g.fillRect(-360,-240,720,440);pic();g.restore();rr(-360,-240,720,440,4,null,6);for(let i=0;i<5;i++)line([[-360,250+i*45],[360-(i%2)*90,250+i*45]],'#c9ccd8',14)},rot)}
function river(t,y=780){g.fillStyle=grad(y,H,'#4fc3ff','#1f6fbf');g.fillRect(-800,y,W+1600,900);for(let i=0;i<16;i++){const x=((i*260+t*120)%2300)-150,yy=y+50+(i%4)*60;line([[x,yy],[x+45,yy-14],[x+90,yy]],'rgba(255,255,255,.7)',9)}}
function bridge(t,lift=0,broken=true){for(const x of[-100,1470]){rr(x,640,550,70,8,'#a0785a',9);for(let i=0;i<4;i++)rr(x+40+i*140,710,60,260,6,'#8a5a33',8)}
  if(broken)at(960,lerp(1020,675,lift),1,()=>{rr(-520,-35,1040,70,8,'#c9874f',9);for(let i=-4;i<5;i++)line([[i*110,-30],[i*110,30]],INK,5)},(1-lift)*.16)}
function stormBg(t,o={}){fillAll(grad(0,H,'#141a33','#4a5a7a'));for(let i=0;i<7;i++){const x=((i*340+t*60)%2500)-300;at(x,110+(i%3)*60,1.5,()=>{g.beginPath();g.arc(-70,10,60,0,TAU);g.arc(0,-20,80,0,TAU);g.arc(80,8,62,0,TAU);g.fillStyle='#2b3252';g.fill()})}
  if(o.bolt!==false&&(t%1.7)<.12){fillAll('rgba(255,255,255,.35)');poly([[1400,80],[1320,330],[1390,330],[1290,560],[1480,280],[1400,280],[1480,80]],'#fff6a8',5)}
  ground(o.g||930,'#5b6478','#343a4a')}
function rain(t,n=150){seed=83;g.lineWidth=4;g.strokeStyle='rgba(190,220,255,.7)';for(let i=0;i<n;i++){const x=rnd()*2300-200,y=(rnd()*1300+t*1500)%1300-100;g.beginPath();g.moveTo(x,y);g.lineTo(x-18,y+60);g.stroke()}}
function dam(t,o={}){const c=o.crack||0;rr(o.x??1150,240,900,760,10,'#a3a9b8',10);for(let y=330;y<960;y+=130)line([[(o.x??1150)+10,y],[(o.x??1150)+880,y]],'#7c8398',7);
  if(c>0){const x=(o.x??1150)+260;line([[x,240],[x+60,380],[x-20,500],[x+70,640],[x+10,800*c]],INK,14);line([[x+60,380],[x+200,450],[x+240,580]],INK,10);if(c>.5)for(let i=0;i<3;i++){const p=(t*2+i*.33)%1;limb([x+60,420+i*130],[x-100-p*100,430+i*130],[x-180-p*180,520+i*130+p*180],24*c,'#7fd0ff')}}}
function flood(y,t,a=.9){g.globalAlpha=a;g.beginPath();g.moveTo(-200,H+200);g.lineTo(-200,y);for(let x=-200;x<=2150;x+=90)g.quadraticCurveTo(x+45,y+Math.sin(x/130+t*5)*34,x+90,y);g.lineTo(2200,H+200);paint('#2f7fd1',8);g.globalAlpha=1}
function flow(x1,y1,x2,y2,t,color='#ffe45c',n=16){const mx=(x1+x2)/2,my=Math.min(y1,y2)-220;for(let i=0;i<n;i++){const u=(t*.55+i/n)%1,v=1-u;const x=v*v*x1+2*v*u*mx+u*u*x2,y=v*v*y1+2*v*u*my+u*u*y2;glow(x,y,42,'rgba(255,230,90,.9)');spark(x,y,12+(i%3)*5)}}
function panel(i,fn){const x=55+i*610;g.save();g.beginPath();g.roundRect(x,150,580,730,30);g.clip();g.translate(x+290,0);fn();g.restore();rr(x,150,580,730,30,null,14)}
function arrow(x1,y1,x2,y2,color='#e5484d',w=26){const a=Math.atan2(y2-y1,x2-x1);line([[x1,y1],[x2,y2]],INK,w+12);line([[x1,y1],[x2,y2]],color,w);poly([[x2+Math.cos(a)*50,y2+Math.sin(a)*50],[x2+Math.cos(a+2.4)*65,y2+Math.sin(a+2.4)*65],[x2+Math.cos(a-2.4)*65,y2+Math.sin(a-2.4)*65]],color,7)}
/* cảnh khổng lồ: thị trấn thu nhỏ + bạn đứng giữa */
function giant(t,o={}){town(t,o);me(o.x||960,o.feet||990,o.s||1.3,{t,expr:o.expr||'idle',arms:o.arms||'down',tilt:o.tilt||0})}
const night=(t)=>bgRoom(t,{night:true});

/* ================= 1. MÓC CÂU ================= */
chapter('c1','Một buổi sáng kỳ lạ');
shot('Sáng nay, bạn mở mắt ra và thấy mây.',(t,d)=>{bgSky(t,'#1f7dff','#d6f2ff');me(960,1230,1.55,{t,expr:t<d*.45?'sleep':'shock',noShadow:true});bird((t*260)%2200,420,t);bird((t*260+170)%2200,360,t+.4)},{m:'zoom_out',fx:'ding'});
shot('Trần nhà đã thủng một lỗ to bằng cái ao.',(t,d)=>{town(t);at(960,930,1,()=>house(-260,0,520,380,'#ffe2a8'));poly([[800,470],[870,520],[920,440],[990,530],[1070,450],[1120,520],[1100,570],[830,580]],'#2a1b2e',8);me(960,620,.75,{t,expr:'shock',arms:'up',noShadow:true});dust(960,560,(t%1.4)/1.4)},{m:'shake',fx:'boom'});
shot('Hai bàn chân thì thò ra ngoài cửa sổ phòng khách.',(t,d)=>{bgStreet(t);rr(430,300,1060,690,14,'#ffe2a8',10);poly([[390,305],[960,80],[1530,305]],'#e2603f',10);for(const x of[560,1090])rr(x,520,270,240,14,'#3b2f4a',9);
  for(const[x,k]of[[695,-1],[1225,1]]){const w=Math.sin(t*5+k)*14;limb([x,640],[x+k*30,720+w],[x+k*70,800+w],110,'#33569b');at(x+k*75,880+w,2.1,()=>shoe(0,0,k,'sneaker'))}},{m:'zoom_in',fx:'pop'});
shot('Còn đầu bạn thì cao hơn cả tháp nước của thị trấn.',(t,d)=>{town(t);tower(420,930,1);me(1180,990,1.3,{t,expr:'shock',arms:'out'});arrow(1560,940,1560,lerp(900,230,ease(t/(d*.6))))},{m:'zoom_out',lb:'BA MƯƠI MÉT',f:[960,560]});
shot('Dưới kia, hàng trăm người đang ngước lên nhìn.',(t,d)=>{bgSky(t);ground(560,'#f2c480','#d99a5b');for(let r=0;r<3;r++)for(let i=0;i<9-r;i++)folk(i+r*4,170+i*200+r*90,690+r*150,.3+r*.07,{t:t+i+r,expr:'shock',arms:i%4===0?'up':'down'})},{m:'pan_right',fx:'whoosh'});
shot('Họ reo lên, tưởng đó là một phép màu.',(t,d)=>{bgSky(t);ground(880,'#f2c480','#d99a5b');crowd(t,{n:7,s:.72,expr:'laugh',arms:['up','wave','up']});sparkles(t,12)},{m:'punch'});
shot('Chỉ có bạn biết, đó là vì một viên phấn.',(t,d)=>{bgBurst(t,'#3b2a7a','#8a5bd6','rgba(255,240,150,.45)');chalk(960,540,3.6,-.6+Math.sin(t*2)*.08);sparkles(t,10)},{m:'zoom_in',fx:'ding'});
shot('Và bạn chưa hề biết, cái giá của nó là gì.',(t,d)=>{night(t);tint('rgba(10,0,30,.55)');stool(960,990,1.1);mom(960,890,.55,{t,expr:'sad'});glow(960,700,330,'rgba(160,190,255,.35)')},{m:'zoom_in',fx:'boom'});
shot('Mọi chuyện bắt đầu từ ba tuần trước.',(t,d)=>{fillAll(grad(0,H,'#ffb36b','#ff6aa8'));burst(960,540,t,'rgba(255,255,255,.5)');clockFace(960,560,320,t,-9)},{m:'punch',fx:'whoosh',lb:'BA TUẦN TRƯỚC'});

/* ================= 2. ĐỨA TRẺ THẤP NHẤT LỚP ================= */
chapter('c2','Đứa trẻ thấp nhất lớp');
shot('Khi đó, bạn là đứa trẻ thấp nhất lớp.',(t,d)=>{bgSchool(t);bao(330,990,.98,{t,expr:'happy'});pal(0,640,990,.86,{t:t+1});pal(1,950,990,.8,{t:t+2,expr:'happy'});pal(2,1260,990,.76,{t:t+3});me(1570,990,.52,{t,expr:'sad'});if(t>d*.45)arrow(1570,400,1570,570)},{m:'pan_right',lb:'THẤP NHẤT LỚP'});
shot('Mười tuổi, mà đầu chưa cao tới mặt bàn giáo viên.',(t,d)=>{bgClassroom(t);desk(1150,990,1.75);me(560,990,.6,{t,expr:t>d*.5?'sad':'idle'});emote(700,450,'…',Math.max(0,t-d*.5))},{m:'zoom_in'});
shot('Xếp hàng, lúc nào bạn cũng phải đứng đầu tiên.',(t,d)=>{bgSchool(t);me(330,990,.55,{t,expr:'sad'});for(let i=0;i<5;i++)pal(i,610+i*270,990,.68+i*.07,{t:t+i,expr:'idle'})},{m:'pan_left'});
shot('Chụp ảnh lớp, bạn lúc nào cũng bị che mất.',(t,d)=>{fillAll('#ffe7c2');photo(960,520,1.02);flash(t-d*.3,.35)},{m:'zoom_in',fx:'pop'});
shot('Ngồi bàn cuối thì bạn chỉ thấy toàn gáy.',(t,d)=>{bgClassroom(t);for(let i=0;i<4;i++){const x=330+i*420,yy=Math.sin(t*2+i)*8;rr(x-130,720+yy,260,500,90,PALS[i].coat,9);el(x,600+yy,170,165,PALS[i].hair,9)}me(960,1420,.85,{t,expr:'pain'})},{m:'zoom_out'});
shot('Bảng cao quá, muốn viết bạn phải bắc ghế.',(t,d)=>{bgClassroom(t);stool(760,990,1.3);me(760,808,.6,{t,expr:'det',arms:'point',noShadow:true,rot:Math.sin(t*5)*.04});line([[890,500],[890+ease(t/d)*240,520]],'#fff',9)},{m:'punch'});
shot('Và lần nào như thế, cả lớp cũng cười ồ.',(t,d)=>{bgClassroom(t);me(960,990,.62,{t,expr:'sad',tilt:.15});bao(400,990,.85,{t,expr:'laugh',arms:'point'});pal(1,1520,990,.75,{t,expr:'laugh',arms:'point',flip:true});pal(0,1760,960,.6,{t:t+.3,expr:'laugh'});pal(3,160,960,.6,{t:t+.6,expr:'laugh'})},{m:'zoom_in',fx:'pop'});
shot('Cười to nhất là Bảo, cậu bạn cao nhất lớp.',(t,d)=>{bgBurst(t,'#ff9a3d','#e5484d','rgba(255,255,255,.4)');bao(960,1300,1.6,{t,expr:'laugh',noShadow:true,arms:'point'})},{m:'punch',fx:'boom',lb:'BẢO'});
shot('Bảo rất thích đặt cặp của bạn lên nóc tủ.',(t,d)=>{bgClassroom(t);cupboard(1180,990,420,560);const u=ease(t/(d*.6));bao(820,990,1.05,{t,expr:'smug',arms:u<1?'up':'down'});pack(lerp(880,1180,u),lerp(520,402,u),1.1);me(400,990,.6,{t,expr:'shock'})},{m:'zoom_in'});
shot('Rồi đứng nhìn bạn nhảy mãi mà không với tới.',(t,d)=>{bgClassroom(t);cupboard(960,990,420,600);pack(960,362,1.1);const j=Math.abs(Math.sin(t*6))*130;me(640,990-j,.6,{t,expr:'pain',arms:'up'});bao(1450,990,.92,{t,expr:'laugh'})},{m:'zoom_out',fx:'pop'});
shot('Cuối tuần đó, mẹ đưa bạn đi công viên.',(t,d)=>{parkBg(t);const x=lerp(250,620,t/d);mom(x+260,990,.95,{t,expr:'happy'});me(x,990,.6,{t,expr:'happy',walk:t*6})},{m:'pan_right',fx:'whoosh'});
shot('Bạn đã chờ trò tàu lượn suốt cả một năm.',(t,d)=>{bgSky(t);coaster(t,lerp(100,1900,t/d));ground(900,'#86d26b','#4fae5b');me(420,990,.66,{t,expr:'love',arms:'up'})},{m:'zoom_in'});
shot('Nhưng người soát vé chỉ tay vào tấm bảng.',(t,d)=>{parkBg(t);heightSign(960,990);post(1500,990,.95,{t,expr:'idle',arms:t>d*.3?'out':'down'});me(720,990,.54,{t,expr:t>d*.4?'shock':'happy'})},{m:'punch',fx:'boom'});
shot('Bạn còn thiếu đúng mười hai phân.',(t,d)=>{parkBg(t);heightSign(1060,990);me(830,990,.54,{t,expr:'sad'});if(t>d*.3){line([[690,590],[690,655]],'#e5484d',12);for(const y of[590,655])line([[668,y],[712,y]],'#e5484d',12);text('?',620,625,90,'#e5484d')}},{m:'zoom_in',lb:'THIẾU MƯỜI HAI PHÂN',f:[860,720],z:1.45});
shot('Trên đường về, bạn không nói một lời nào.',(t,d)=>{town(t,{sky:['#ff8a4a','#ffe0a0']});const x=lerp(1250,800,t/d);me(x,990,.6,{t,expr:'sad',walk:t*4,tilt:.14,flip:true});mom(x+320,990,.95,{t,expr:'sad'})},{m:'pan_left'});
shot('Tối đến, như mọi năm, mẹ đo chiều cao cho bạn.',(t,d)=>{night(t);tint('rgba(255,180,80,.18)');chart(960,OLD.slice(0,2));me(790,990,.6,{t,expr:'idle'});mom(1220,990,1,{t,expr:'happy',arms:'out',flip:true});if(t>d*.6)line([[905,604],[1015,607]],'#fff',11)},{m:'zoom_in'});
shot('Sinh nhật nào cũng thế, một vạch phấn trắng trên khung cửa.',(t,d)=>{night(t);tint('rgba(255,180,80,.25)');chart(560,OLD);cake(1150,880,1.6);me(1520,990,.6,{t,expr:'idle'});for(let i=0;i<3;i++)spark(1100+i*60,560-i*20,18,.5+.5*Math.sin(t*8+i))},{m:'pan_right',fx:'ding'});
shot('Vậy mà ba năm liền, ba vạch gần như nằm đè lên nhau.',(t,d)=>{bgRoom(t);at(960,600,2.6,()=>at(-960,-611,1,()=>{chart(960,[]);for(const y of[623,611,599])line([[906,y],[1014,y+2]],'#fff',5)}));for(let i=0;i<3;i++)if(t>i*d*.2)arrow(470,450+i*150,720,569+i*31,'#e5484d',16)},{m:'zoom_in',lb:'BA NĂM',f:[960,600]});
shot('Mẹ xoa đầu bạn và cười, nhỏ bé cũng có cái hay.',(t,d)=>{night(t);tint('rgba(255,170,90,.22)');mom(1150,1040,1.15,{t,expr:'happy',arms:'out',flip:true});me(760+Math.sin(t*5)*6,1040,.75,{t,expr:'sad'});emote(1420,380,'heart',t)},{m:'zoom_in'});
shot('Nhưng bạn không muốn nghe.',(t,d)=>{bgBurst(t,'#4a2a7a','#c0507a','rgba(255,255,255,.3)');face('angry',t,{arms:'face'})},{m:'punch',fx:'pop'});
shot('Bạn chạy vào phòng và đóng sầm cửa lại.',(t,d)=>{night(t);const u=ease(t/(d*.35));rr(700,190,520,800,12,'#3b2a20',10);if(u<1)me(960,990,.62,{t,expr:'angry',walk:t*9});rr(700,190,lerp(40,520,u),800,12,'#a86a3d',10);if(u>=1){el(1150,620,22,22,'#ffd23f',6);dust(960,980,(t-d*.35)/.9)}},{m:'shake',fx:'boom',hit:1});
shot('Đêm ấy, bạn ước được cao lên, bằng bất cứ giá nào.',(t,d)=>{night(t);tint('rgba(20,10,60,.25)');me(1180,990,.8,{t,expr:'det',arms:'hold'});const u=(t/d)%1;spark(lerp(1340,1650,u),lerp(200,360,u),36);for(let i=0;i<6;i++)spark(1360+(i*83)%300,180+(i*61)%260,12,.5+.5*Math.sin(t*5+i))},{m:'zoom_in',fx:'ding'});

/* ================= 3. VIÊN PHẤN VÀNG ================= */
chapter('c3','Viên phấn vàng');
shot('Bạn nằm mãi mà không sao ngủ được.',(t,d)=>{night(t);bed(330,640,t,{expr:(t%2)>1?'sad':'idle'});clockFace(960,330,110,t,3)},{m:'zoom_in'});
shot('Bỗng có tiếng lạch cạch vang lên từ gác xép.',(t,d)=>{night(t);bed(330,640,t,{expr:'shock'});for(let i=0;i<3;i++){const p=(t*1.6+i*.33)%1;line([[900+i*60,120+p*40],[930+i*60,150+p*40]],`rgba(255,240,150,${1-p})`,12)}emote(800,380,'?',t)},{m:'shake',fx:'pop',hit:.2});
shot('Bạn cầm đèn pin, rón rén leo lên cầu thang.',(t,d)=>{fillAll(grad(0,H,'#1a1330','#3a2a4a'));stairs();const u=t/d,x=lerp(620,1100,u),y=lerp(830,490,u);me(x,y,.55,{t,expr:'det',arms:'point',walk:t*5,noShadow:true});beam(x+120,y-160,-.45)},{m:'pan_right'});
shot('Trên đó bụi bặm, mạng nhện giăng khắp mọi góc.',(t,d)=>{attic(t);me(420,990,.62,{t,expr:'shock',arms:'point'});beam(550,830,-.25+Math.sin(t*2)*.2)},{m:'pan_left'});
shot('Giữa sàn là chiếc hộp gỗ cũ của gia đình.',(t,d)=>{attic(t);box(960,930,1.2);me(360,990,.62,{t,expr:'idle'})},{m:'zoom_in',f:[960,800]});
shot('Và chiếc hộp đang tự rung lên bần bật.',(t,d)=>{attic(t);const s=Math.sin(t*40)*14*(Math.sin(t*5)>-.3?1:0);box(960+s,930,2,0);for(const k of[-1,1])for(let i=0;i<3;i++)line([[960+k*(440+i*25),640+i*90],[960+k*(500+i*25),620+i*90]],'#fff6a8',12)},{m:'punch',fx:'whoosh'});
shot('Bạn nín thở, từ từ mở nắp hộp ra.',(t,d)=>{attic(t);const u=ease((t-.4)/(d*.6));box(1060,930,1.7,u);me(470,990,.75,{t,expr:u>.6?'shock':'det',arms:'point'})},{m:'zoom_in',fx:'ding'});
shot('Bên trong chỉ có đúng một thứ, một viên phấn vàng.',(t,d)=>{bgBurst(t,'#3a2a4a','#a8743d','rgba(255,240,150,.5)');rr(520,620,880,200,30,'#7a4a2b',10);chalk(960,600-Math.sin(t*2)*30,2.8,-.15)},{m:'punch',fx:'ding'});
shot('Nó ấm như thể vừa có ai cầm trên tay.',(t,d)=>{attic(t);tint('rgba(255,190,60,.18)');face('shock',t,{arms:'hold'});chalk(960,1010,1.5,-.3)},{m:'zoom_in'});
shot('Dưới đáy hộp có khắc một dòng chữ nhỏ.',(t,d)=>{attic(t);rr(330,330,1260,480,30,'#a86a3d',12);rr(380,380,1160,380,16,'#c9874f',7);const s='Vạch đến đâu, cao đến đó';text(s.slice(0,Math.floor(clamp((t-.3)/(d*.6))*s.length)),960,570,84,'#3b2416')},{m:'zoom_in',fx:'whoosh'});
shot('Vạch đến đâu, cao đến đó.',(t,d)=>{attic(t);rr(330,330,1260,480,30,'#a86a3d',12);rr(380,380,1160,380,16,'#c9874f',7);glow(960,570,700,'rgba(255,230,90,.55)');text('Vạch đến đâu, cao đến đó',960,570,84,'#3b2416');sparkles(t,9)},{m:'punch',fx:'ding'});
shot('Bạn bật cười, đúng là trò con nít.',(t,d)=>{attic(t);face('smug',t);chalk(1280,760,1.2)},{m:'zoom_out'});
shot('Vậy mà bạn vẫn mang nó xuống khung cửa.',(t,d)=>{night(t);chart(1300,OLD);const x=lerp(350,1000,ease(t/d));me(x,990,.62,{t,expr:'idle',walk:t*5,arms:'point'});chalk(x+145,800,.6)},{m:'pan_right'});
shot('Bạn bắc ghế, vạch một đường cao hơn đầu hai gang tay.',(t,d)=>{night(t);const u=ease((t-d*.4)/(d*.4));chart(1100,OLD);stool(880,990,1.2);me(880,822,.6,{t,expr:'det',arms:'point',noShadow:true});if(u>0){line([[1045,480],[1045+u*110,483]],'#ffd23f',12);chalk(1045+u*110,480,.55)}},{m:'zoom_in',fx:'whoosh'});
shot('Rồi leo lên giường, nhắm mắt lại.',(t,d)=>{night(t);bed(330,640,t,{expr:'sleep'});zzz(820,520,t)},{m:'zoom_out'});
shot('Sáng hôm sau, chân bạn đau như vừa bị kéo dài.',(t,d)=>{bgRoom(t);bed(330,640,t,{expr:'pain'});flash(t,.7);for(let i=0;i<3;i++){const p=(t*1.5+i*.33)%1;line([[1630+i*20,700-p*90],[1665+i*20,665-p*90]],`rgba(229,72,77,${1-p})`,14)}},{m:'zoom_in',fx:'pop'});
shot('Hai bàn chân đã thò hẳn ra khỏi mép giường.',(t,d)=>{bgRoom(t);rr(100,640,1100,300,40,'#6c7bd6',10);rr(1150,620,80,340,16,'#6d4426',9);for(const[y,k]of[[660,0],[790,1]]){limb([1000,y+40],[1300,y+20],[1480,y+50+Math.sin(t*4+k)*14],80,'#33569b');el(1545,y+50+Math.sin(t*4+k)*14,90,52,SKIN,9)}},{m:'punch',fx:'boom'});
shot('Tay áo ngủ chỉ còn dài đến khuỷu.',(t,d)=>{bgRoom(t);me(960,1000,1.05,{t,expr:'shock',arms:'out',coat:'#8fd3ff',shade:'#6bb8ea'});for(const k of[-1,1]){line([[960+k*130,720],[960+k*195,738]],SKIN,34);el(960+k*208,740,30,30,SKIN,7)}emote(1420,300,'?',t)},{m:'zoom_in'});
shot('Bạn lao ra khung cửa, tim đập thình thịch.',(t,d)=>{bgRoom(t);chart(1350,[...OLD,[480]]);const x=lerp(150,1100,ease(t/(d*.8)));me(x,990,.82,{t,expr:'shock',walk:t*11});for(let i=0;i<3;i++)line([[x-230-i*40,640+i*110],[x-120-i*40,640+i*110]],'#fff',14)},{m:'pan_right',fx:'whoosh'});
shot('Đỉnh đầu chạm đúng vạch phấn vàng, không lệch một li.',(t,d)=>{bgRoom(t);chart(1180,[...OLD,[455]]);me(960,990,.86,{t,expr:t>d*.4?'shock':'idle'});if(t>d*.35){line([[780,455],[1125,455]],'#ffd23f',9);sparkles(t,8)}},{m:'zoom_in',fx:'ding',lb:'ĐÚNG VẠCH'});
shot('Bạn cao lên thật rồi!',(t,d)=>{bgBurst(t,'#2f9bff','#ffd23f','rgba(255,255,255,.55)');me(960,990-Math.abs(Math.sin(t*6))*110,1.1,{t,expr:'laugh',arms:'up'});sparkles(t,14)},{m:'punch',fx:'boom'});
shot('Dưới bếp, mẹ đang kiễng chân với hũ đường.',(t,d)=>{bgRoom(t);shelf(760,400);mom(960,990-Math.abs(Math.sin(t*3))*30,.82,{t,expr:'pain',arms:'up'})},{m:'zoom_in'});
shot('Lạ thật, hôm nay cái kệ hình như cao hơn mọi ngày.',(t,d)=>{bgRoom(t);shelf(760,400);mom(700,990,.82,{t,expr:'sad'});emote(1000,520,'?',t);me(1550,990,.86,{t,expr:'happy',arms:'wave'})},{m:'zoom_out'});

/* ================= 4. MỖI NGÀY MỘT CHIỀU CAO ================= */
chapter('c4','Mỗi ngày một chiều cao');
shot('Từ hôm đó, tối nào bạn cũng vạch một đường mới.',(t,d)=>{night(t);const n=1+Math.floor(t/d*4);chart(1150,[...OLD,...[455,400,345,290].slice(0,n).map(y=>[y])]);me(850,990,.86,{t,expr:'happy',arms:'point'});chalk(1010,700,.55)},{m:'zoom_in',fx:'pop'});
shot('Chỉ có một luật, mỗi ngày vạch được đúng một lần.',(t,d)=>{fillAll(grad(0,H,'#141a4d','#4a3b85'));clockFace(660,540,260,t,5);chalk(1280,540,3,-.9);text('x 1',1330,800,130,'#ffd23f')},{m:'zoom_out',fx:'ding',lb:'MỖI NGÀY MỘT LẦN'});
shot('Thứ Hai, bạn chọn cao bằng đúng Bảo.',(t,d)=>{bgSchool(t);bao(650,990,.98,{t,expr:'idle'});me(1270,990,.98,{t,expr:'smug'});if(t>d*.45){line([[480,378],[1450,378]],'#e5484d',9)}},{m:'punch',lb:'THỨ HAI'});
shot('Bảo nhìn bạn, rồi cúi xuống nhìn đôi giày của mình.',(t,d)=>{bgSchool(t);const down=t>d*.5;bao(650,990,.98,{t,expr:down?'sad':'shock',tilt:down?.25:0});me(1270,990,.98,{t,expr:'happy'});emote(880,250,'?',t)},{m:'zoom_in'});
shot('Thứ Ba, bạn cao hơn cậu ta nguyên một cái đầu.',(t,d)=>{bgSchool(t);const s=lerp(.98,1.3,ease(t/(d*.5)));me(1150,990,s,{t,expr:'smug'});bao(650,990,.98,{t,expr:'shock'})},{m:'zoom_out',fx:'whoosh',lb:'THỨ BA'});
shot('Và cái cặp trên nóc tủ hôm nay là của Bảo.',(t,d)=>{bgClassroom(t);cupboard(960,990,420,600);pack(960,362,1.1);const j=Math.abs(Math.sin(t*6))*90;bao(640,990-j,.78,{t,expr:'pain',arms:'up'});me(1420,990,1.15,{t,expr:'smug'})},{m:'zoom_in',fx:'pop'});
shot('Trong lớp, chẳng còn ai cười bạn nữa.',(t,d)=>{bgClassroom(t);me(960,990,1.05,{t,expr:'happy'});[[0,330],[1,590],[2,1330],[3,1600]].forEach(([i,x])=>pal(i,x,990,.7,{t:t+i,expr:'shock'}))},{m:'pan_right'});
shot('Cả lớp giành nhau được đứng cạnh bạn.',(t,d)=>{bgSchool(t);me(960,990,1.05,{t,expr:'laugh'});[[0,560],[1,1360],[2,330],[3,1600],[4,760],[1,1170]].forEach(([i,x],k)=>pal(i,x+Math.sin(t*6+k)*30,990,.68,{t:t+k,expr:'love',arms:'wave'}))},{m:'punch'});
shot('Thứ Tư, đội bóng rổ gọi tên bạn.',(t,d)=>{bgSky(t);ground(900,'#e0a86a','#b97f45');hoop(1450,420);man(420,990,.95,{t,expr:'happy',arms:'out'});me(850,990,1.15,{t,expr:'det',arms:'hold'});ball(850,800+Math.abs(Math.sin(t*7))*-110)},{m:'zoom_in',fx:'pop',lb:'THỨ TƯ'});
shot('Bạn chẳng cần nhảy, chỉ việc đặt bóng vào rổ.',(t,d)=>{bgSky(t);ground(900,'#e0a86a','#b97f45');hoop(1300,420);me(960,990,1.25,{t,expr:'smug',arms:'point'});const u=ease((t-d*.3)/(d*.4));ball(lerp(1228,1215,u),lerp(350,560,u),60)},{m:'punch',fx:'boom'});
shot('Cả sân trường hò reo vang dội.',(t,d)=>{bgSchool(t);crowd(t,{n:8,s:.66,expr:'laugh',arms:['up','wave']});me(960,1000,1,{t,expr:'laugh',arms:'up'});sparkles(t,14)},{m:'zoom_out',fx:'whoosh'});
shot('Thứ Năm, bạn quay lại công viên.',(t,d)=>{parkBg(t);const x=lerp(200,900,t/d);me(x,990,1,{t,expr:'det',walk:t*6})},{m:'pan_right',lb:'THỨ NĂM'});
shot('Người soát vé nhìn tấm bảng, nhìn bạn, rồi gật đầu.',(t,d)=>{parkBg(t);heightSign(960,990);post(1500,990,.95,{t:t+Math.sin(t*9),expr:'happy',arms:'out'});me(680,990,.95,{t,expr:'smug'});if(t>d*.55)emote(1500,330,'idea',t-d*.55)},{m:'zoom_in',fx:'ding'});
shot('Trên đỉnh tàu lượn, bạn hét đến khản cả giọng.',(t,d)=>{bgSky(t,'#1f7dff','#d6f2ff');coaster(t,lerp(250,1500,ease(t/d)),{rider:true});ferris(1750,800,150,t)},{m:'zoom_in',fx:'whoosh'});
shot('Thứ Sáu, bạn chọn hẳn hai mét rưỡi.',(t,d)=>{bgStreet(t);const s=lerp(.9,1.38,ease(t/(d*.5)));me(960,1000,s,{t,expr:'laugh',arms:'out'});pal(0,420,990,.55,{t,expr:'shock'});pal(1,1520,990,.55,{t,expr:'shock'})},{m:'zoom_out',fx:'boom',lb:'HAI MÉT RƯỠI'});
shot('Bạn gỡ con diều mắc trên cây cho em bé hàng xóm.',(t,d)=>{bgSky(t);tree(1320,930,1.5);ground(930,'#86d26b','#4fae5b');const u=ease((t-d*.45)/(d*.45));me(820,990,1.3,{t,expr:'happy',arms:'point'});kite(lerp(1160,1090,u),lerp(330,420,u),t);pal(1,320,990,.5,{t,expr:u>.5?'laugh':'sad',arms:u>.5?'up':'face'})},{m:'zoom_in'});
shot('Hái sạch táo trên ngọn mà chẳng cần thang.',(t,d)=>{bgSky(t);appleTree(t);ground(930,'#86d26b','#4fae5b');me(620,990,1.3,{t,expr:'happy',arms:'point'});rr(200,880,230,110,20,'#c9874f',8);for(let i=0;i<Math.min(9,1+Math.floor(t*4));i++)el(230+(i%5)*42,870-Math.floor(i/5)*38,24,24,'#e5484d',6)},{m:'pan_right',fx:'pop'});
shot('Rồi thay bóng đèn đường cho cả khu phố.',(t,d)=>{town(t,{night:true});const lit=t>d*.55?1:0;lamp(1150,700,lit);me(880,990,1.25,{t,expr:'det',arms:'point'})},{m:'zoom_in',fx:'ding'});
shot('Người lớn bắt đầu xếp hàng nhờ bạn đủ thứ việc.',(t,d)=>{bgStreet(t);me(330,990,1.2,{t,expr:'happy'});[man,lady,post,man,lady].forEach((f,i)=>f(720+i*230,990,.75,{t:t+i,expr:'happy',arms:i%2?'out':'up'}))},{m:'pan_right'});
shot('Còn bạn thì mê cái cảm giác được người ta cần đến.',(t,d)=>{bgBurst(t,'#ff9a3d','#ffd23f','rgba(255,255,255,.5)');face('love',t);emote(1450,330,'heart',t)},{m:'punch'});
shot('Tối nào về nhà, bạn cũng huyên thuyên khoe với mẹ.',(t,d)=>{night(t);tint('rgba(255,170,90,.22)');mom(1300,990,.92,{t,expr:'happy'});me(680,990,1.1,{t,expr:'laugh',arms:Math.sin(t*4)>0?'up':'out'})},{m:'zoom_in'});
shot('Mẹ vẫn cười, nhưng nụ cười hơi mệt.',(t,d)=>{night(t);tint('rgba(255,170,90,.15)');momFace(t>d*.55?'sad':'happy',t)},{m:'zoom_in'});
shot('Rồi mẹ đi ngủ sớm hơn mọi khi.',(t,d)=>{night(t);const x=lerp(900,1700,ease(t/d));mom(x,990,.9,{t,expr:'sleep'});me(450,990,1.1,{t,expr:'idle',arms:'wave'})},{m:'pan_right'});
shot('Bạn không để ý, vì còn mải tính chuyện ngày mai.',(t,d)=>{night(t);me(960,990,1.05,{t,expr:'smug'});emote(520,380,'?',t,1.6);emote(1420,330,'idea',Math.max(0,t-.5),1.6)},{m:'zoom_out',fx:'pop'});

/* ================= 5. NGƯỜI TÍ HON ================= */
chapter('c5','Một ngày làm người tí hon');
shot('Rồi một ý tưởng khác nảy ra trong đầu bạn.',(t,d)=>{bgBurst(t,'#5b2bd6','#2f9bff','rgba(255,240,150,.55)');face('det',t);if(t>d*.3)emote(1400,330,'idea',t-d*.3,1.8)},{m:'punch',fx:'ding'});
shot('Nếu vạch thật thấp, thì chuyện gì sẽ xảy ra?',(t,d)=>{night(t);chart(960,[...OLD,[290],[945,'#ffd23f']]);arrow(720,320,720,900,'#ffd23f');me(1350,990,1,{t,expr:'smug'});emote(1650,380,'?',t)},{m:'zoom_in'});
shot('Tối đó, bạn bò ra sàn, vạch một đường sát đất.',(t,d)=>{night(t);const u=ease(t/(d*.7));at(0,-110,1,()=>{chart(1200,OLD);me(850,1120,1,{t,expr:'det',arms:'point',noShadow:true,squash:.72});line([[1145,960],[1145+u*110,963]],'#ffd23f',12);chalk(1145+u*110,955,.6)})},{m:'zoom_in',fx:'whoosh',f:[1100,790]});
shot('Sáng ra, cái gối to như một ngọn đồi.',(t,d)=>{bgRoom(t);el(1200,760,620,300,'#fff',10);el(1050,640,160,60,'rgba(120,130,200,.18)',0);rr(-100,880,2120,300,60,'#6c7bd6',10);me(430,950,.34,{t,expr:'shock',arms:'face'});flash(t,.6)},{m:'zoom_out',fx:'pop',lb:'NĂM PHÂN'});
shot('Chiếc tất của bạn thì rộng như một cái lều.',(t,d)=>{tiny(t);sock(1100,960,1.25);const u=ease(t/d);me(lerp(300,900,u),960,.36,{t,expr:'laugh',walk:t*9,arms:'up'})},{m:'pan_right'});
shot('Còn con mèo mướp nhà mình trông chẳng khác gì con hổ.',(t,d)=>{tiny(t);cat(lerp(1900,1300,ease(t/(d*.6))),990,1.55,t,{wide:true});me(400,990,.36,{t,expr:'shock',arms:'face'})},{m:'shake',fx:'boom',hit:1});
shot('Bạn chạy thục mạng, chui tọt xuống gầm tủ.',(t,d)=>{tiny(t);rr(-100,120,900,640,20,'#a86a3d',10);for(const x of[40,700])rr(x,750,70,120,8,'#8a5a33',8);const u=ease(t/(d*.85));cat(lerp(1900,1300,u),990,1.3,t,{wide:true});me(lerp(1100,380,u),960,.36,{t,expr:'shock',walk:t*14,flip:true});dust(lerp(1150,430,u),970,(t%.6)/.6,6)},{m:'pan_left',fx:'whoosh'});
shot('Trong đó có đủ thứ cả nhà đã đánh mất từ lâu.',(t,d)=>{tiny(t);tint('rgba(20,10,50,.45)');glow(960,800,700,'rgba(255,230,160,.4)');coin(520,860,130,'1');marble(1000,880,110);brick(1420,940);me(760,990,.36,{t,expr:'shock',walk:t*3})},{m:'pan_right'});
shot('Một đồng xu, một viên bi, và một tờ giấy gấp tư.',(t,d)=>{tiny(t);tint('rgba(20,10,50,.35)');if(t>0)coin(470,760,160,'1');if(t>d*.3)marble(960,780,140);if(t>d*.6){rr(1250,620,380,300,16,'#fffdf4',10);line([[1440,620],[1440,920]],'#c9ccd8',9);line([[1250,770],[1630,770]],'#c9ccd8',9)}},{m:'zoom_in',fx:'pop'});
shot('Đó là phiếu khám sức khỏe của mẹ, đề ngày hôm qua.',(t,d)=>{tiny(t);paper(960,lerp(900,540,ease(t/(d*.5))),.98,['Mẹ','Ngày khám: hôm qua'],{rot:-.03});me(1600,990,.36,{t,expr:'idle'})},{m:'zoom_in',fx:'whoosh'});
shot('Chữ to đến mức bạn phải đi bộ dọc từng dòng.',(t,d)=>{rr(-200,-200,2320,1480,0,'#fffdf4',0);for(let i=0;i<6;i++)line([[140,240+i*150],[1780-(i%3)*190,240+i*150]],'#4a4f6a',34);me(lerp(300,1500,t/d),960,.45,{t,expr:'det',walk:t*8})},{m:'pan_right'});
shot('Chiều cao, một mét năm mươi tám.',(t,d)=>{fillAll('#c9874f');paper(960,560,1.25,['Mẹ','Cao: 1m58','Cân nặng: bình thường'],{mark:t>d*.4})},{m:'zoom_in',fx:'boom',f:[900,440]});
shot('Lạ thật, bạn nhớ rõ mẹ cao một mét sáu mươi tư.',(t,d)=>{bgRoom(t);tint('rgba(255,230,180,.35)');mom(1150,990,1,{t,expr:'happy'});line([[870,400],[1450,400]],'#e5484d',9);text('1m64',1560,400,70,'#e5484d');me(450,990,.36,{t,expr:'sad'});emote(540,560,'?',t)},{m:'zoom_out'});
shot('Đúng lúc ấy, một cái vuốt mèo thò vào gầm tủ.',(t,d)=>{tiny(t);tint('rgba(20,10,50,.4)');const u=ease((t-d*.35)/.35);limb([2100,700],[1700,760],[lerp(1900,1100,u),860],150,'#ff9a3d');const x=lerp(1900,1100,u);el(x,860,130,100,'#ffb267',10);for(const k of[-60,0,60])line([[x-120,860+k],[x-190,875+k]],'#fff',16);me(620,990,.4,{t,expr:'shock',arms:'face'})},{m:'shake',fx:'boom',hit:1.2});
shot('Bạn vứt tờ giấy lại, rồi quên bẵng chuyện đó.',(t,d)=>{tiny(t);paper(450,830,.42,['Mẹ','Cao: 1m58'],{rot:-.4});const u=ease(t/d);me(lerp(800,1750,u),960,.36,{t,expr:'laugh',walk:t*12})},{m:'pan_right',fx:'whoosh'});
shot('Cả ngày hôm ấy, bạn cưỡi mèo đi khắp vườn.',(t,d)=>{bgForest(t);const x=lerp(350,1500,t/d),bob=Math.sin(t*9)*14;cat(x,990+bob,1.1,t);me(x+30,745+bob,.34,{t,expr:'laugh',arms:'up',noShadow:true})},{m:'pan_right',fx:'pop'});
shot('Buổi trưa thì đánh một giấc trong tách trà.',(t,d)=>{table(820);bgRoom(t);table(860);cup(960,900,1.7);me(960,540,.56,{t,expr:'sleep',noShadow:true});poly([[640,441],[1280,441],[1200,900],[720,900]],'#fff',10);el(960,441,322,30,'#c98a4a',9);rr(690,620,540,80,8,'#3f8cff',0);zzz(1150,300,t)},{m:'zoom_in'});
shot('Chưa bao giờ làm người tí hon lại vui đến thế.',(t,d)=>{tiny(t);cup(1450,990,1.1);marble(420,890,100);me(960,990-Math.abs(Math.sin(t*5))*160,.5,{t,expr:'laugh',arms:'up'});sparkles(t,16)},{m:'zoom_out',fx:'ding'});

/* ================= 6. NHỮNG DẤU HIỆU LẠ ================= */
chapter('c6','Những dấu hiệu lạ');
shot('Rồi trong nhà bắt đầu xuất hiện những thứ rất lạ.',(t,d)=>{bgRoom(t);tint('rgba(60,40,110,.22)');me(960,990,1,{t,expr:'idle'});emote(1300,350,'?',t)},{m:'zoom_in'});
shot('Một chiếc ghế đẩu tự nhiên nằm giữa bếp.',(t,d)=>{bgRoom(t);shelf(1100,400);cupboard(420,990,380,480);stool(960,990,1.7);glow(960,820,330,'rgba(255,240,170,.6)')},{m:'punch',fx:'pop'});
shot('Mẹ phải trèo lên đó mới mở được tủ bát.',(t,d)=>{bgRoom(t);cupboard(1180,520,460,330);stool(960,990,1.4);mom(960,796,.72,{t,expr:'det',arms:'up',noShadow:true});me(350,990,1,{t,expr:'happy',arms:'wave'})},{m:'zoom_in'});
shot('Ống quần mẹ quét đất, phải xắn lên mấy gấu liền.',(t,d)=>{bgRoom(t);mom(960,990,.8,{t,expr:'sad'});for(const k of[-1,1])for(let i=0;i<3;i++)rr(960+k*40-34,948-i*26,68,24,10,'#6b63a0',6);arrow(1400,780,1090,930,'#e5484d',18)},{m:'zoom_in',f:[960,860],z:1.15});
shot('Cái gương ở cửa, mẹ phải kiễng chân mới soi tới.',(t,d)=>{bgRoom(t);mirror(960,210);mom(960,1150-Math.abs(Math.sin(t*3))*40,.86,{t,expr:'pain'})},{m:'zoom_out'});
shot('Ghế lái ô tô, mẹ kéo sát lên hết cỡ.',(t,d)=>{bgStreet(t);car(960,990);g.save();g.beginPath();g.rect(810,600,300,140);g.clip();mom(960,1010,.6,{t,expr:'det',noShadow:true,arms:'up'});g.restore();el(1070,710,45,45,null,14);arrow(560,480,800,620,'#ffd23f',18)},{m:'pan_right',fx:'whoosh'});
shot('Còn bạn, ngày nào cũng vạch cao hơn hôm trước.',(t,d)=>{night(t);const n=1+Math.floor(t/d*6);chart(960,[...OLD,...[455,400,345,295,250,210].slice(0,n).map(y=>[y])]);me(620,990,1.1,{t,expr:'smug',arms:'point'});arrow(1300,900,1300,lerp(800,230,t/d),'#ffd23f')},{m:'zoom_in'});
shot('Một mét chín.',(t,d)=>{bgRoom(t);chart(1400,[[260]]);me(900,990,1.17,{t,expr:'happy'});mom(380,990,.76,{t,expr:'idle'})},{m:'punch',fx:'pop',lb:'MỘT MÉT CHÍN'});
shot('Hai mét hai.',(t,d)=>{bgRoom(t);chart(1400,[[205]]);me(900,990,1.3,{t,expr:'smug'});mom(380,990,.68,{t,expr:'sad'})},{m:'punch',fx:'pop',lb:'HAI MÉT HAI'});
shot('Ba mét, qua cửa cũng phải cúi gập người.',(t,d)=>{bgRoom(t);rr(640,300,640,690,10,'#3b2a20',12);me(960,1000,1.3,{t,expr:'pain',squash:.86,tilt:.35});rr(560,240,800,90,12,'#a86a3d',10);mom(260,990,.6,{t,expr:'sad'})},{m:'shake',fx:'boom',lb:'BA MÉT',hit:.5});
shot('Có một đêm, bạn bắt gặp mẹ đứng trước khung cửa.',(t,d)=>{night(t);tint('rgba(10,0,30,.35)');glow(1050,700,520,'rgba(255,220,130,.35)');chart(1200,[...OLD,[220]]);mom(900,990,.66,{t,expr:'sad'})},{m:'pan_right'});
shot('Mẹ đưa tay sờ lên vạch sinh nhật năm ngoái của bạn.',(t,d)=>{night(t);glow(1100,620,520,'rgba(255,220,130,.4)');chart(1200,[...OLD,[220]]);mom(960,990,.78,{t,expr:'sad',arms:'out'});if(t>d*.4)spark(1140,606,30,.5+.5*Math.sin(t*7))},{m:'zoom_in',f:[1100,620]});
shot('Rồi mẹ ngước nhìn vạch vàng tít trên cao, đứng lặng rất lâu.',(t,d)=>{night(t);const u=ease((t-.6)/(d*.6));chart(1200,[...OLD,[220]]);glow(1200,220,260,'rgba(255,230,90,.7)');mom(850,990,.74,{t,expr:t>d*.6?'sad':'idle'});for(let i=1;i<7*u;i++)spark(890+i*48,590-i*56,10,.6)},{m:'zoom_out'});
shot('Bạn đứng nấp sau tường, định lên tiếng hỏi.',(t,d)=>{night(t);mom(1350,990,.7,{t,expr:'sad'});me(520,990,1.2,{t,expr:'idle'});rr(-200,-200,520,1400,0,'#2b2250',10);emote(760,250,'…',t)},{m:'zoom_in'});
shot('Nhưng đúng lúc đó, ngoài cửa có tiếng đập rất gấp.',(t,d)=>{night(t);rr(660,180,600,830,14,'#a86a3d',12);el(1180,610,26,26,'#ffd23f',7);for(let i=0;i<3;i++){const p=(t*2.4+i*.33)%1;g.beginPath();g.arc(960,520,120+p*380,0,TAU);g.lineWidth=16;g.strokeStyle=`rgba(255,240,150,${1-p})`;g.stroke()}text('CỘC CỘC!',960,420,110,'#ffd23f')},{m:'shake',fx:'boom',hit:.1});

/* ================= 7. NGƯỜI HÙNG CỦA THỊ TRẤN ================= */
chapter('c7','Người khổng lồ tốt bụng');
shot('Người đứng ngoài cửa là ông thị trưởng.',(t,d)=>{town(t,{night:true});rr(560,200,800,800,14,'#ffcf8a',14);boss(960,990,1.1,{t,expr:'sad'})},{m:'zoom_in',fx:'whoosh'});
shot('Cây cầu duy nhất bắc qua sông vừa bị gãy một nhịp.',(t,d)=>{bgSky(t,'#7a8ab0','#d8dcea');river(t);const u=ease((t-.5)/.8);bridge(t,1-u);if(t>1.3)dust(960,850,(t-1.3)/1.2)},{m:'shake',fx:'boom',hit:1.2});
shot('Xe cứu thương không sang được, trẻ con không thể đến trường.',(t,d)=>{bgSky(t,'#7a8ab0','#d8dcea');river(t);bridge(t,0);rr(230,500,300,150,30,'#fff',9);rr(450,450,90,60,14,'#e5484d',6);text('✚',350,575,100,'#e5484d');el(300,655,42,42,'#2a2340',8);el(470,655,42,42,'#2a2340',8);for(let i=0;i<3;i++)pal(i,1580+i*110,640,.42,{t:t+i,expr:'sad'})},{m:'pan_right'});
shot('Thợ sửa cầu bảo phải mất ba tháng nữa mới xong.',(t,d)=>{bgStreet(t);for(const[x,k]of[[620,0],[1180,1]]){man(x,990,.95,{t:t+k,expr:'sad',coat:'#ff9a3d',dark:'#d97716'});el(x,455,135,60,'#ffd23f',9);rr(x-150,480,300,24,10,'#ffd23f',7)}rr(1450,320,320,330,16,'#fff',9);text('3',1610,450,160,'#e5484d');text('THÁNG',1610,580,60,INK)},{m:'zoom_in'});
shot('Ông thị trưởng ngước nhìn bạn, đầy hy vọng.',(t,d)=>{bgStreet(t);me(1250,1000,1.3,{t,expr:'idle'});boss(520,990,.72,{t,expr:'love',arms:'out'});emote(760,450,'…',t)},{m:'zoom_out',fx:'pop'});
shot('Tối đó, bạn vạch một đường trên tận ống khói nhà mình.',(t,d)=>{town(t,{night:true});at(1100,990,1,()=>{house(-280,0,560,420,'#ffe2a8');rr(100,-640,130,200,8,'#a0685a',9)});line([[760,990],[1080,360]],'#c9874f',22);line([[860,990],[1180,360]],'#c9874f',22);for(let i=1;i<8;i++)line([[760+i*40,990-i*79],[860+i*40,990-i*79]],'#c9874f',14);me(1020,560,.5,{t,expr:'det',arms:'point',noShadow:true});if(t>d*.5){line([[1205,385],[1320,388]],'#ffd23f',12);glow(1260,386,150,'rgba(255,230,90,.8)')}},{m:'zoom_in',fx:'ding'});
shot('Sáng hôm sau, bạn cao đúng mười mét.',(t,d)=>{const s=lerp(.6,1.3,ease(t/(d*.55)));giant(t,{s,expr:'laugh',arms:'out'});folksTiny(t,'shock');flash(t,.4)},{m:'punch',fx:'boom',lb:'MƯỜI MÉT'});
shot('Bạn lội xuống sông, nước chỉ ngập đến đầu gối.',(t,d)=>{bgSky(t);bridge(t,0,false);me(960,1010,1.25,{t,expr:'det',walk:t*3});river(t,860);for(const k of[-1,1])el(960+k*70,862,90,22,'rgba(255,255,255,.7)',0)},{m:'pan_right',fx:'whoosh'});
shot('Rồi nhấc nhịp cầu lên, đặt vào chỗ cũ như xếp đồ chơi.',(t,d)=>{bgSky(t);const u=ease((t-d*.15)/(d*.65));me(960,lerp(1060,930,u),1.25,{t,expr:u>.95?'happy':'det',arms:u>.95?'down':'out'});river(t,850);bridge(t,u);if(u>=1)sparkles(t,10)},{m:'zoom_in',fx:'ding'});
shot('Cả thị trấn vỡ òa trong tiếng reo mừng.',(t,d)=>{town(t,{y:760});crowd(t,{n:9,s:.6,expr:'laugh',arms:['up','wave','up'],y:1000});sparkles(t,18)},{m:'zoom_out',fx:'whoosh'});
shot('Ảnh bạn chễm chệ ngay trên trang nhất.',(t,d)=>{fillAll('#a86a3d');newspaper(960,560,.88,'NGƯỜI HÙNG MƯỜI MÉT',()=>{me(0,210,.62,{t,expr:'happy',arms:'wave',noShadow:true})},lerp(.5,-.04,ease(t/.5)))},{m:'punch',fx:'pop'});
shot('Ti vi gọi bạn là người khổng lồ tốt bụng.',(t,d)=>{bgRoom(t);tv(960,500,1,()=>{g.fillStyle='#bfe8ff';g.fillRect(-440,-290,880,520);me(0,260,.7,{t,expr:'happy',arms:'wave',noShadow:true});rr(-420,140,840,70,10,'#e5484d',6);text('NGƯỜI KHỔNG LỒ TỐT BỤNG',0,177,44)})},{m:'zoom_in'});
shot('Cả vùng ai cũng biết tên bạn.',(t,d)=>{bgStreet(t);me(960,990,1.1,{t,expr:'love',arms:'wave'});[0,1,2,3].forEach(i=>{pal(i,[330,560,1360,1600][i],990,.66,{t:t+i,expr:'love',arms:'wave'})});emote(520,380,'heart',t);emote(1420,360,'heart',Math.max(0,t-.3))},{m:'pan_left'});
shot('Kể cả Bảo, người đang xem ti vi mà mặt xị xuống.',(t,d)=>{night(t);tint('rgba(10,0,30,.3)');glow(960,560,800,'rgba(150,200,255,.35)');bao(960,1300,1.6,{t,expr:'angry',noShadow:true})},{m:'zoom_in',fx:'boom'});
shot('Bảo không tin vào phép màu.',(t,d)=>{night(t);bao(960,990,1.1,{t,expr:'det',arms:'hold'});emote(1330,330,'?',t,1.6)},{m:'punch'});
shot('Đêm đó, cậu ta lén đến bên cửa sổ nhà bạn.',(t,d)=>{town(t,{night:true});rr(1050,180,800,810,14,'#ffe2a8',12);rr(1180,340,420,380,14,'#ffcf6a',10);const x=lerp(100,900,ease(t/d));bao(x,990,.85,{t,expr:'smug',walk:t*4,arms:'phone'})},{m:'pan_right'});
shot('Và quay được cảnh bạn đang vạch phấn lên khung cửa.',(t,d)=>{fillAll('#141a4d');phone(960,560,1.65,()=>{g.fillStyle='#34407f';g.fillRect(-143,-255,286,490);at(0,0,.33,()=>at(-960,-600,1,()=>{chart(1120,[[300]]);me(830,990,.95,{t,expr:'det',arms:'point'});chalk(1010,690,.7)}))})},{m:'zoom_in',fx:'pop'});
shot('Sáng ra, đoạn phim đã lan khắp thị trấn.',(t,d)=>{town(t,{y:900});for(let i=0;i<7;i++){const u=ease((t-i*d*.08)/.4);if(u>0)at(220+i*250,i%2?330:620,.5*u,()=>phone(0,0,1,()=>{g.fillStyle='#34407f';g.fillRect(-143,-255,286,490);chalk(0,-40,1.2)}),(i%2?.12:-.12))}},{m:'zoom_out',fx:'whoosh'});
shot('Người ta xếp hàng trước cửa từ lúc trời chưa sáng.',(t,d)=>{town(t,{night:true});rr(1450,330,450,660,12,'#ffe2a8',11);rr(1540,600,180,390,8,'#7a4a2b',9);for(let i=0;i<7;i++)folk(i,200+i*180,990-(i%2)*16,.55,{t:t+i,expr:'idle'});lamp(120,620)},{m:'pan_right'});
shot('Người muốn bạn chắn gió, người nhờ kéo xe, người đòi hái mây làm mưa.',(t,d)=>{bgStreet(t);man(400,990,.9,{t,expr:'happy',arms:'up'});lady(960,990,.9,{t,expr:'happy',arms:'out'});post(1520,990,.9,{t,expr:'happy',arms:'up'});const b=(x,at0,fn)=>{if(t>at0){el(x,250,150,120,'#fff',9);fn(x)}};b(400,0,x=>{for(let i=0;i<3;i++)line([[x-90,210+i*40],[x+40+i*20,210+i*40],[x+90,190+i*40]],'#3f8cff',14)});b(960,d*.33,x=>{rr(x-90,220,180,60,20,'#e5484d',7);el(x-50,290,24,24,'#2a2340',6);el(x+50,290,24,24,'#2a2340',6)});b(1520,d*.66,x=>{cloud(x,215,.7);for(let i=-2;i<3;i++)line([[x+i*35,285],[x+i*35-10,320]],'#3f8cff',10)})},{m:'zoom_in'});
shot('Bạn không từ chối một ai cả.',(t,d)=>{bgStreet(t);me(960,1000,1.25,{t:t*1.5,expr:'happy',arms:Math.sin(t*4)>0?'out':'up'});crowd(t,{n:6,s:.45,expr:'happy',arms:['up','out']})},{m:'punch',fx:'pop'});
shot('Vì bạn sợ, hễ nhỏ lại là chẳng còn ai cần mình nữa.',(t,d)=>{fillAll(grad(0,H,'#2a1b4a','#6a3b7a'));g.globalAlpha=.35;me(1250,1150,1.9,{t,expr:'smug',noShadow:true,coat:'#1a1730',shade:'#1a1730',skin:'#2a2340'});g.globalAlpha=1;me(600,990,.55,{t,expr:'sad',tilt:.16})},{m:'zoom_in'});
shot('Và thế là vạch phấn cứ cao mãi, cao mãi.',(t,d)=>{town(t,{night:true});const u=ease(t/d);tower(960,990,1.35);for(let i=0;i<Math.floor(1+u*7);i++){const y=880-i*105;line([[900,y],[1020,y+3]],'#ffd23f',13);glow(960,y,90,'rgba(255,230,90,.5)')}me(1450,990,1.3,{t,expr:'det',arms:'point'})},{m:'zoom_out',fx:'ding'});

/* ================= 8. SỰ THẬT ================= */
chapter('c8','Sự thật về viên phấn');
shot('Tối thứ Bảy, bạn về đến nhà thì thấy đèn tắt om.',(t,d)=>{night(t);tint('rgba(0,0,20,.62)');rr(700,200,420,800,10,'#ffd99a',10);const x=lerp(1500,930,ease(t/d));me(x,990,.95,{t,expr:'idle',walk:t*4,flip:true})},{m:'pan_left'});
shot('Không có mùi cơm, cũng chẳng có tiếng ti vi.',(t,d)=>{night(t);tint('rgba(0,0,20,.5)');table(760);rr(380,640,300,120,50,'#4a5268',9);el(530,640,160,30,'#5b6478',8);rr(1100,330,460,290,16,'#10143a',10);me(960,1180,.8,{t,expr:'sad'})},{m:'zoom_out'});
shot('Bạn cất tiếng gọi mẹ.',(t,d)=>{night(t);tint('rgba(0,0,20,.4)');face('sad',t,{arms:'face'});emote(1420,330,'?',t,1.6)},{m:'zoom_in'});
shot('Có tiếng đáp rất khẽ vọng lên từ mặt bàn bếp.',(t,d)=>{night(t);tint('rgba(0,0,20,.45)');table(700);cup(860,700,.8);glow(1180,620,260,'rgba(255,230,170,.55)');for(let i=0;i<3;i++){const p=(t*1.2+i*.33)%1;g.beginPath();g.arc(1180,640,50+p*150,-1.9,-1.2);g.lineWidth=9;g.strokeStyle=`rgba(255,255,255,${1-p})`;g.stroke()}},{m:'zoom_in',f:[1180,640]});
shot('Mẹ đang ngồi đó, ngay bên cạnh tách trà.',(t,d)=>{night(t);glow(1150,620,420,'rgba(255,230,170,.55)');table(780);cup(720,780,1.25);mom(1200,780,.5,{t,expr:'happy',arms:'out'})},{m:'punch',fx:'boom'});
shot('Cả người mẹ chỉ còn cao bằng cái thìa.',(t,d)=>{night(t);table(830);spoon(720,830,420);mom(1150,830,.66,{t,expr:'sad'});line([[560,420],[1360,420]],'#e5484d',9)},{m:'zoom_in',lb:'BẰNG CÁI THÌA',f:[960,640]});
shot('Bạn đứng chết lặng.',(t,d)=>{bgBurst(t,'#140a2a','#4a2a6a','rgba(255,255,255,.25)');face('shock',t)},{m:'punch',fx:'boom'});
shot('Và rồi bạn hiểu ra tất cả.',(t,d)=>{night(t);tint('rgba(0,0,20,.4)');mom(420,990,.45,{t,expr:'sad'});me(1420,990,1.3,{t,expr:'shock'});flow(420,780,1420,420,t)},{m:'zoom_out',fx:'ding'});
shot('Viên phấn không hề tạo ra một phân chiều cao nào.',(t,d)=>{fillAll(grad(0,H,'#141a4d','#4a3b85'));chalk(960,540,3.2,-.6);if(t>d*.4){line([[640,240],[1280,840]],'#e5484d',50);line([[1280,240],[640,840]],'#e5484d',50)}},{m:'zoom_in',fx:'boom'});
shot('Nó chỉ lấy của người này, đưa sang cho người kia.',(t,d)=>{fillAll(grad(0,H,'#141a4d','#4a3b85'));mom(420,940,.9,{t,expr:'sad'});me(1500,940,.9,{t,expr:'idle'});flow(520,560,1420,560,t);chalk(960,800,1.4,0)},{m:'pan_right',fx:'whoosh'});
shot('Mà người nó lấy, là người thương bạn nhất.',(t,d)=>{night(t);tint('rgba(0,0,20,.3)');glow(960,620,600,'rgba(255,200,140,.45)');momFace('happy',t);emote(1450,330,'heart',t,1.5)},{m:'zoom_in'});
shot('Mỗi phân bạn cao thêm, là một phân mẹ thấp đi.',(t,d)=>{night(t);const u=ease(t/d);me(1300,990,lerp(.6,1.3,u),{t,expr:'shock'});mom(600,990,lerp(1,.4,u),{t,expr:'sad'});arrow(1700,800,1700,300,'#ffd23f');arrow(220,400,220,900,'#e5484d')},{m:'zoom_in',fx:'boom',lb:'MỘT PHÂN ĐỔI MỘT PHÂN'});
shot('Cái ghế đẩu, gấu quần xắn cao, tờ phiếu khám.',(t,d)=>{fillAll('#1a1330');panel(0,()=>{bgRoom(t);stool(0,800,1.7)});if(t>d*.3)panel(1,()=>{bgRoom(t);mom(0,820,.95,{t,expr:'sad'});for(const k of[-1,1])for(let i=0;i<3;i++)rr(k*48-40,772-i*30,80,28,10,'#6b63a0',6)});if(t>d*.6)panel(2,()=>{g.fillStyle='#c9874f';g.fillRect(-300,0,600,1080);paper(0,520,.78,['Mẹ','Cao: 1m58'],{mark:true})})},{m:'zoom_in',fx:'pop'});
shot('Mọi thứ đã bày ra ngay trước mắt bạn.',(t,d)=>{bgBurst(t,'#2a1b4a','#7a3b6a','rgba(255,255,255,.3)');face('cry',t)},{m:'zoom_in'});
shot('Đau nhất là, mẹ đã biết ngay từ ngày đầu tiên.',(t,d)=>{bgRoom(t);tint('rgba(255,220,170,.3)');chart(1250,[...OLD,[455]]);mom(850,990,1,{t,expr:'sad',arms:'out'});emote(560,360,'…',t)},{m:'pan_right',fx:'whoosh'});
shot('Chiếc hộp gỗ ấy, chính mẹ từng mở hồi còn nhỏ.',(t,d)=>{attic(t);tint('rgba(150,100,40,.28)');box(1150,930,1.3,1);kid(620,990,.75,{t,expr:'shock',coat:'#8b6cf0',shade:'#6c4cd0',hair:'#7a3b1a',hairStyle:'long',arms:'point'});text('hai mươi năm trước',960,160,56,'#ffe7b0')},{m:'zoom_in',fx:'ding'});
shot('Mẹ biết, nhưng mẹ không nói.',(t,d)=>{night(t);tint('rgba(0,0,20,.25)');momFace('sad',t)},{m:'zoom_in'});
shot('Vì suốt ba năm, giờ mẹ mới thấy bạn cười trở lại.',(t,d)=>{night(t);tint('rgba(255,180,90,.2)');bed(330,640,t,{expr:'happy'});mom(1500,720,.42,{t,expr:'happy'});emote(1500,330,'heart',t)},{m:'zoom_out'});
shot('Bạn khóc đến mức sàn bếp ướt nhoẹt.',(t,d)=>{night(t);const u=ease(t/d);el(960,1000,200+u*500,40+u*60,'#7fd0ff',8);me(960,990,1.25,{t,expr:'cry',arms:'face',squash:.9});for(let i=0;i<8;i++){const p=(t*1.4+i*.125)%1,k=i%2?1:-1;el(960+k*(90+p*260),480+p*p*480,13,20,'#7fd0ff',4)}},{m:'zoom_in'});
shot('Bạn chộp lấy viên phấn, định vạch thật thấp để trả lại mẹ.',(t,d)=>{night(t);chart(1150,[...OLD,[220]]);me(850,990,1.05,{t,expr:'det',arms:'point'});const y=lerp(380,800,ease(t/d));chalk(1045,y,.7)},{m:'zoom_in',fx:'whoosh'});
shot('Đúng lúc ấy, còi báo động của thị trấn hú lên.',(t,d)=>{stormBg(t,{bolt:false});tower(960,930,1.2);el(960,130,60,50,Math.sin(t*12)>0?'#ff3b3b':'#8a1f2f',9);for(let i=0;i<4;i++){const p=(t*1.3+i*.25)%1;g.beginPath();g.arc(960,130,80+p*800,0,TAU);g.lineWidth=20;g.strokeStyle=`rgba(255,70,70,${1-p})`;g.stroke()}rain(t,90)},{m:'shake',fx:'boom',hit:.1});

/* ================= 9. CƠN BÃO ================= */
chapter('c9','Cơn bão và ba nghìn vạch phấn');
shot('Ngoài kia, bầu trời đã đen kịt.',(t,d)=>{stormBg(t);town(t,{night:true,y:930});tint('rgba(10,10,30,.3)');rain(t)},{m:'zoom_out',fx:'boom'});
shot('Mưa trút ba ngày trên núi, và con đập bắt đầu nứt.',(t,d)=>{stormBg(t);dam(t,{x:760,crack:ease(t/d)});rain(t)},{m:'shake',fx:'boom',hit:1.6});
shot('Nếu đập vỡ, chỉ nửa tiếng là cả thị trấn chìm dưới nước.',(t,d)=>{stormBg(t,{bolt:false});for(let i=0;i<7;i++)at(230+i*240,930,.55,()=>house(-110,0,220,200,['#ffe2a8','#ffc4c4','#c9e4ff'][i%3]));flood(lerp(1050,600,ease(t/d)),t,.85);rain(t,80)},{m:'zoom_in',lb:'NỬA TIẾNG'});
shot('Mọi người đổ dồn đến trước cửa nhà bạn.',(t,d)=>{stormBg(t);rr(760,240,400,700,12,'#ffcf8a',12);const u=ease(t/d);for(let i=0;i<4;i++){folk(i,lerp(-100,260+i*170,u),990-(i%2)*20,.6,{t:t+i,expr:'shock',arms:'up'});folk(i+4,lerp(2000,1660-i*170,u),990-(i%2)*20,.6,{t:t+i,expr:'shock',arms:'face'})}rain(t)},{m:'zoom_in',fx:'whoosh'});
shot('Chỉ người khổng lồ mới chặn nổi dòng nước ấy.',(t,d)=>{stormBg(t);dam(t,{x:1100,crack:.8});g.globalAlpha=.35+.2*Math.sin(t*5);me(720,990,1.35,{t,arms:'out',noShadow:true,coat:'#bfe8ff',shade:'#9cd4f5',skin:'#e0f4ff'});g.globalAlpha=1;rain(t)},{m:'pan_right'});
shot('Phải cao ít nhất ba mươi mét.',(t,d)=>{stormBg(t);dam(t,{x:1000,crack:.9});arrow(720,920,720,lerp(880,250,ease(t/(d*.7))),'#ffd23f',40);text('30 m',430,450,150,'#ffd23f');rain(t)},{m:'zoom_in',fx:'boom',lb:'BA MƯƠI MÉT'});
shot('Mà mẹ thì chỉ còn vài phân để cho.',(t,d)=>{night(t);table(800);cup(560,800,1);mom(1100,800,.36,{t,expr:'sad'});line([[1240,580],[1240,800]],'#e5484d',10);text('vài phân',1420,690,54,'#fff')},{m:'zoom_in',f:[1100,700]});
shot('Vạch thêm đường nữa, mẹ sẽ biến mất.',(t,d)=>{night(t);tint('rgba(0,0,20,.4)');table(830);g.globalAlpha=1-.85*ease(t/d);mom(960,830,.75,{t,expr:'happy'});g.globalAlpha=1;sparkles(t,8)},{m:'zoom_in',fx:'ding'});
shot('Mẹ nhìn bạn, rồi khẽ gật đầu.',(t,d)=>{night(t);const n=t>d*.45?Math.sin(clamp((t-d*.45)/.9)*Math.PI)*60:0;glow(960,620,650,'rgba(255,210,150,.4)');mom(960,1460+n,1.8,{t,expr:'happy',noShadow:true})},{m:'zoom_in'});
shot('Rồi mẹ ôm viên phấn to hơn người, lê nó về phía khung cửa.',(t,d)=>{night(t);chart(1450,[...OLD,[220]]);const x=lerp(350,900,ease(t/d));chalk(x+110,915,1.6,-.12);mom(x,990,.4,{t:t*2,expr:'pain',arms:'out'})},{m:'pan_right'});
shot('Bạn nhẹ nhàng đưa tay giữ mẹ lại.',(t,d)=>{night(t);table(830);mom(820,830,.45,{t,expr:'shock'});const x=lerp(2000,1060,ease(t/(d*.7)));limb([2150,900],[x+500,700],[x,730],150,'#ffcc1a');el(x,730,110,95,SKIN,10);for(const k of[-45,0,45])limb([x-40,730+k],[x-90,730+k],[x-140,745+k],34,SKIN)},{m:'zoom_in',fx:'pop'});
shot('Lần này, bạn sẽ không lấy của mẹ thêm một phân nào nữa.',(t,d)=>{bgBurst(t,'#2a3b7a','#c0703a','rgba(255,230,150,.45)');face('det',t,{arms:'hold'});chalk(960,1010,1.4)},{m:'punch',fx:'ding'});
shot('Bạn bước ra giữa mưa, giơ cao viên phấn.',(t,d)=>{stormBg(t);me(960,990,1.15,{t,expr:'det',arms:'point'});chalk(1185,lerp(800,640,ease(t/(d*.6))),1.1);rain(t)},{m:'zoom_out',fx:'whoosh'});
shot('Rồi kể cho cả thị trấn nghe toàn bộ sự thật.',(t,d)=>{stormBg(t);me(960,900,1,{t,expr:t%1>.5?'sad':'det',arms:'out'});crowd(t,{n:9,s:.45,expr:'idle',y:1010,step:14});rain(t,100)},{m:'zoom_in'});
shot('Muốn cứu thị trấn, phải có người chịu thấp đi.',(t,d)=>{stormBg(t);arrow(960,300,960,720,'#e5484d',34);man(480,990,.8,{t,expr:'sad'});lady(1440,990,.8,{t,expr:'sad'});rain(t,100)},{m:'zoom_in',fx:'boom'});
shot('Cả đám đông im phăng phắc.',(t,d)=>{stormBg(t,{bolt:false});crowd(0,{n:9,s:.62,expr:'sad'});emote(960,380,'…',t,1.6);rain(t,100)},{m:'pan_right'});
shot('Không một ai bước lên.',(t,d)=>{stormBg(t,{bolt:false});me(960,990,.95,{t,expr:t>d*.5?'sad':'idle',arms:'hold'});chalk(960,840,.8);rain(t)},{m:'zoom_out'});
shot('Cho đến khi một bàn tay chìa ra, cầm lấy viên phấn.',(t,d)=>{stormBg(t);const u=ease(t/(d*.65));chalk(960,560,2.6,-.2);const x=lerp(-200,800,u);limb([-200,800],[x-300,620],[x,590],140,'#e5484d');el(x,590,100,85,SKIN,10);rain(t,90)},{m:'punch',fx:'whoosh'});
shot('Là Bảo.',(t,d)=>{stormBg(t,{bolt:false});glow(960,600,750,'rgba(255,230,140,.6)');bao(960,1300,1.6,{t,expr:'det',noShadow:true,arms:'hold'});chalk(960,1010,1.3);rain(t,60)},{m:'punch',fx:'ding',lb:'BẢO'});
shot('Cậu ấy vạch tên mình lên tường, thấp hơn đầu đúng một phân.',(t,d)=>{stormBg(t);rr(900,260,800,730,10,'#c9874f',10);const u=ease(t/(d*.6));bao(700,990,.9,{t,expr:'det',arms:'point'});line([[920,480],[920+u*240,482]],'#ffd23f',13);if(u>=1)text('Bảo',1290,480,70,'#fff');rain(t,80)},{m:'zoom_in',fx:'pop'});
shot('Cô bán bánh cũng vạch thêm một đường.',(t,d)=>{stormBg(t);rr(900,260,800,730,10,'#c9874f',10);line([[920,480],[1160,482]],'#ffd23f',13);text('Bảo',1290,480,70,'#fff');const u=ease(t/(d*.6));lady(700,990,.85,{t,expr:'happy',arms:'out'});line([[920,600],[920+u*240,602]],'#ffd23f',13);if(u>=1)text('Cô Ba',1300,600,70,'#fff');rain(t,80)},{m:'zoom_in',fx:'pop'});
shot('Rồi ông thị trưởng, bác đưa thư, cả những người từng xếp hàng nhờ vả.',(t,d)=>{stormBg(t);rr(980,230,860,760,10,'#c9874f',10);const n=Math.floor(clamp(t/d)*11);for(let i=0;i<n;i++){const y=300+i*60;line([[1010+(i%3)*30,y],[1600+(i%2)*120,y+3]],'#ffd23f',11)}boss(330,990,.7,{t,expr:'det'});post(620,990,.72,{t,expr:'happy'});lady(850,990,.68,{t,expr:'happy',arms:'out'});rain(t,70)},{m:'pan_right'});
shot('Mỗi người chỉ cho đi đúng một phân.',(t,d)=>{stormBg(t,{bolt:false});crowd(t,{n:7,s:.68,expr:'happy',arms:['hold']});for(let i=0;i<7;i++)chalk(240+i*240,840-(i%2)*30,.55,-.4);rain(t,70)},{m:'zoom_in',fx:'ding',lb:'MỖI NGƯỜI MỘT PHÂN'});
shot('Nhưng cả thị trấn có hơn ba nghìn người.',(t,d)=>{fillAll(grad(0,H,'#1c2458','#4a5a7a'));for(let r=0;r<9;r++)for(let i=0;i<22;i++){const x=i*92+(r%2)*46,y=300+r*92+Math.sin(t*4+i+r)*5;rr(x-24,y,48,55,16,PALS[(i*7+r)%5].coat,4);el(x,y-8,25,25,SKIN,4);glow(x,y-30,28,'rgba(255,230,90,.7)')}rain(t,60)},{m:'zoom_out',fx:'whoosh',lb:'BA NGHÌN NGƯỜI'});
shot('Và bạn lớn lên bằng ba nghìn phân của họ.',(t,d)=>{const s=lerp(.6,1.33,ease(t/(d*.75)));town(t,{night:true});flow(100,900,960,350,t,'#ffe45c',12);flow(1820,900,960,350,t+.3,'#ffe45c',12);me(960,990,s,{t,expr:'det',arms:'out'});folksTiny(t,'happy');rain(t,70)},{m:'zoom_in',fx:'ding'});
shot('Bạn đứng giữa thung lũng, tì lưng vào thân đập.',(t,d)=>{stormBg(t);dam(t,{x:1080,crack:.9});me(900,990,1.35,{t,expr:'det',arms:'out',rot:.12});for(let i=0;i<8;i++)tree(80+i*75,990,.2);rain(t)},{m:'shake',fx:'boom',hit:.5});
shot('Nước ập vào người lạnh buốt, chân trượt đi trong bùn.',(t,d)=>{stormBg(t);dam(t,{x:1350,crack:1});const slide=Math.sin(t*3)*50;me(960+slide,990,1.3,{t,expr:'pain',arms:'out',rot:-.1});flood(820,t,.85);dust(960+slide,900,(t%.9)/.9,10);rain(t)},{m:'shake',fx:'whoosh',hit:.2});
shot('Nhưng bạn nghĩ đến mẹ, và đứng vững.',(t,d)=>{stormBg(t);tint('rgba(10,10,30,.2)');face('det',t);el(1350,300,210,190,'#fff',9);g.save();g.beginPath();g.ellipse(1350,300,200,180,0,0,TAU);g.clip();g.fillStyle='#ffd99a';g.fillRect(1100,80,500,450);mom(1350,660,.72,{t,expr:'happy',noShadow:true});g.restore();rain(t,90)},{m:'zoom_in',fx:'ding'});
shot('Đến rạng sáng thì mưa tạnh hẳn.',(t,d)=>{const u=ease(t/d);town(t,{sky:['#6a7ac0','#ffd9a0']});el(1500,lerp(620,300,u),110,110,'#fff2a0',7);glow(1500,lerp(620,300,u),480,'rgba(255,230,140,.6)');me(560,990,1.3,{t,expr:'happy'});rain(t,Math.floor(150*(1-u)))},{m:'zoom_out',fx:'ding'});
shot('Cả thị trấn không mất lấy một mái nhà.',(t,d)=>{town(t,{y:900});crowd(t,{n:8,s:.45,expr:'laugh',arms:['up','wave'],y:1010});for(let i=0;i<5;i++)spark(250+i*350,720,26,.5+.5*Math.sin(t*5+i))},{m:'pan_right'});

/* ================= 10. TRẢ LẠI ================= */
chapter('c10','Một phân của chính bạn');
shot('Nước rút rồi, bạn không vội ăn mừng.',(t,d)=>{town(t,{sky:['#8ac8ff','#ffe9c0']});me(960,990,1.3,{t,expr:'idle'});emote(1330,280,'…',t)},{m:'zoom_in'});
shot('Bạn mang viên phấn đến ngồi trước bức tường đầy vạch.',(t,d)=>{bgSky(t);ground(930,'#f2c480','#d99a5b');rr(700,200,1000,790,10,'#c9874f',10);for(let i=0;i<11;i++)line([[730+(i%3)*30,270+i*65],[1550+(i%2)*110,273+i*65]],'#ffd23f',11);me(420,990,1,{t,expr:'det',arms:'point'});chalk(590,760,.7)},{m:'pan_right'});
shot('Rồi xóa tên từng người một.',(t,d)=>{bgSky(t);ground(930,'#f2c480','#d99a5b');rr(700,200,1000,790,10,'#c9874f',10);const n=11-Math.floor(clamp(t/d)*9);for(let i=0;i<n;i++)line([[730+(i%3)*30,270+i*65],[1550+(i%2)*110,273+i*65]],'#ffd23f',11);const y=270+n*65;rr(1100+Math.sin(t*14)*200,y-30,170,70,20,'#6c7bd6',8);dust(1200,y,(t%.5)/.5,6);me(420,990,1,{t,expr:'idle',arms:'point'})},{m:'zoom_in',fx:'whoosh'});
shot('Xóa đến đâu, người ta cao trở lại đến đấy.',(t,d)=>{bgStreet(t);const u=ease(t/d);[man,lady,boss,post].forEach((f,i)=>f(360+i*400,990,lerp(.74,.95,u),{t:t+i,expr:'laugh',arms:'up'}));sparkles(t,14)},{m:'zoom_out',fx:'ding'});
shot('Cuối cùng, chỉ còn lại vạch của mẹ.',(t,d)=>{night(t);tint('rgba(255,180,90,.2)');chart(960,[...OLD,[300]]);glow(960,300,230,'rgba(255,230,90,.8)');me(620,990,.9,{t,expr:'idle'});mom(1350,990,.3,{t,expr:'happy'})},{m:'zoom_in'});
shot('Bạn xóa nó thật chậm.',(t,d)=>{night(t);const u=ease(t/(d*.85));chart(960,[...OLD]);line([[905+u*110,300],[1015,303]],'#ffd23f',11);rr(890+u*110,268,80,62,18,'#6c7bd6',8);me(620,990,1.05,{t,expr:'det',arms:'point'})},{m:'zoom_in',f:[960,400]});
shot('Mẹ lớn dần, lớn dần, cho đến khi ôm được bạn vào lòng.',(t,d)=>{night(t);tint('rgba(255,180,90,.25)');const u=ease(t/(d*.7));glow(960,650,700,'rgba(255,220,150,.45)');mom(lerp(1350,1040,u),990,lerp(.3,1.05,u),{t,expr:'happy',arms:u>.9?'out':'down'});me(lerp(700,860,u),990,lerp(.9,.62,u),{t,expr:u>.9?'cry':'shock'});sparkles(t,12)},{m:'zoom_in',fx:'ding'});
shot('Còn bạn trở về đúng bằng đứa trẻ của ba tuần trước.',(t,d)=>{night(t);chart(1100,OLD);me(930,990,.6,{t,expr:'happy'});mom(1450,990,1,{t,expr:'happy'});line([[700,610],[1045,610]],'#fff',9)},{m:'zoom_out'});
shot('Vẫn là thấp nhất lớp.',(t,d)=>{night(t);face('smug',t)},{m:'punch',fx:'pop'});
shot('Bạn bẻ đôi viên phấn, cất vào hộp gỗ, khóa lại.',(t,d)=>{attic(t);const u=ease((t-d*.2)/(d*.3)),v=ease((t-d*.55)/(d*.35));box(960,930,1.6,1-v);if(v<1){chalk(960-u*140,lerp(380,640,v),1.1,-.3-u*.6,false);chalk(960+u*140,lerp(380,640,v),1.1,-.3+u*.6,false)}else{rr(920,720,80,70,16,'#ffd23f',7)}},{m:'zoom_in',fx:'pop'});
shot('Thứ Hai, bạn lại đứng đầu hàng như cũ.',(t,d)=>{bgSchool(t);me(330,990,.6,{t,expr:'happy'});for(let i=0;i<5;i++)pal(i,610+i*270,990,.7+i*.06,{t:t+i,expr:'happy'})},{m:'pan_left'});
shot('Nhưng giờ thì Bảo tự lấy cặp trên nóc tủ xuống cho bạn.',(t,d)=>{bgClassroom(t);cupboard(1180,990,420,560);const u=ease(t/(d*.65));bao(850,990,1.05,{t,expr:'happy',arms:u<.5?'up':'out'});pack(lerp(1180,800,u),lerp(402,850,u),1.1);me(470,990,.6,{t,expr:u>.8?'love':'idle',arms:u>.8?'out':'down'})},{m:'zoom_in',fx:'ding'});
shot('Và cũng chẳng còn ai cười bạn nữa.',(t,d)=>{bgSchool(t);me(960,990,.65,{t,expr:'happy',arms:'wave'});bao(640,990,.95,{t,expr:'happy'});pal(0,1270,990,.82,{t,expr:'happy',arms:'wave'});pal(1,1540,990,.76,{t:t+1,expr:'happy'});pal(3,340,990,.74,{t:t+2,expr:'happy'})},{m:'zoom_out'});
shot('Đến sinh nhật năm sau, mẹ lại đo cho bạn ở khung cửa.',(t,d)=>{night(t);tint('rgba(255,180,90,.25)');chart(960,OLD);me(790,990,.63,{t,expr:'idle'});mom(1220,990,1,{t,expr:'happy',arms:'out',flip:true});cake(1620,880,1.1)},{m:'pan_right',fx:'whoosh'});
shot('Bằng một viên phấn trắng rất đỗi bình thường.',(t,d)=>{night(t);tint('rgba(255,180,90,.3)');chalkWhite(960,540,3)},{m:'zoom_in'});
shot('Vạch mới cao hơn năm ngoái đúng một phân.',(t,d)=>{bgRoom(t);at(960,560,2.6,()=>at(-960,-600,1,()=>{chart(960,OLD);const u=ease(t/(d*.5));line([[905,585],[905+u*110,588]],'#fff',11)}));if(t>d*.55)arrow(520,610,520,540,'#e5484d',22)},{m:'zoom_in',fx:'ding',lb:'MỘT PHÂN',f:[960,560]});
shot('Một phân của chính bạn.',(t,d)=>{night(t);tint('rgba(255,190,100,.28)');face('happy',t);emote(1420,330,'heart',t,1.5)},{m:'zoom_in'});
shot('Chưa bao giờ, một phân lại cao đến thế.',(t,d)=>{const u=ease(t/d);town(t,{sky:['#2f9bff','#ffe9c0'],y:930});mom(1180,990,.9,{t,expr:'happy',arms:'out'});me(800,990,.63,{t,expr:'laugh',arms:'up'});sparkles(t,16)},{m:'zoom_out',fx:'ding'});

function chalkWhite(x,y,s){glow(x,y,170*s,'rgba(255,255,255,.6)');at(x,y,s,()=>{rr(-70,-17,140,34,15,'#f3f4fa',6);line([[-45,-6],[25,-6]],'#fff',6)},-.5)}
/* thumbnail (không thuộc video) */
SCENES.thumb={draw(t,d){town(t,{y:900});rr(948,-20,24,1120,6,'#fff',8);
  me(470,990,.5,{t:.5,expr:'sad'});chart(230,[[610,'#fff'],[190,'#ffd23f']]);me(1440,1000,1.42,{t:.5,expr:'laugh',arms:'out'});
  mom(1790,990,.3,{t:.5,expr:'shock'});arrow(640,640,1120,400,'#ffd23f',44);
  g.font='150px BVP, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  for(const[s,x,y,c]of[['1m18',440,330,'#fff'],['30 MÉT?!',1420,110,'#ffd23f']]){g.lineWidth=34;g.strokeStyle=INK;g.strokeText(s,x,y);text(s,x,y,150,c)}}};
