/* Truyện mẫu "Đôi giày của ông". Mỗi shot trong project.json có một mục cùng id ở đây.
   Đổi truyện: giữ khung này, thay HERO và viết lại từng draw(). API ở references/ve-bang-code.md */
const BULLY={coat:'#e5484d',shade:'#b92f3c',hair:'#8a4b22'};
const GIRL={coat:'#ff7ab8',shade:'#e0569a',hair:'#f6b52b',hairStyle:'buns'};
const BOY={coat:'#3f8cff',shade:'#2c68cc',hair:'#2a2340'};
const VIOLET={coat:'#8b6cf0',shade:'#6c4cd0',hair:'#3a2a1a',hairStyle:'bob'};
const pair=(y,cx,gap,s,kind='iron')=>{for(const sd of[-1,1])at(cx+sd*gap,y,s,()=>shoe(0,0,sd,kind))};
Object.assign(HERO,{head:'drop',shoes:'iron'});

Object.assign(SCENES,{
 a:{draw(t,d){const u=ease((t-d*.45)/(d*.4));bgSchool(t);
   const crouch=t<d*.45?1-.22*ease(t/(d*.4)):1;hero(960,1000-u*1150,.95,{t,expr:u?'shock':'det',squash:u?1.12:crouch,arms:u?'up':'down',shoes:'bare',noShadow:u>.1});
   pair(1005,965,205,1);dust(960,1000,(t-d*.45)/.8)}},
 b:{focus:[960,250],zoom:1.18,draw(t,d){const u=ease(t/d);bgSchool(t,{hole:true});burst(960,230,t);
   seed=5;for(let i=0;i<22;i++){const a=rnd()*TAU,v=200+rnd()*600;at(960+Math.cos(a)*v*t,240+Math.sin(a)*v*t*.6+280*t*t,1,()=>rr(-25,-14,50,28,5,'#d9543c',5),t*7*(rnd()-.5)*3)}
   hero(960,lerp(560,330,u),.62,{t,expr:'shock',arms:'up',rot:Math.sin(t*5)*.25,shoes:'bare',noShadow:true})}},
 c:{draw(t,d){bgSchool(t,{hole:true});
   [[280,BOY],[640,GIRL],[1000,BULLY],[1360,VIOLET],[1700,GIRL]].forEach(([x,o],i)=>kid(x,1005-(i%2)*30+Math.max(0,.2-Math.abs(t-.15*i-.2))*-200,.78,{...o,t:t+i,expr:'shock',tilt:-.12,arms:i%2?'face':'down'}))}},
 d:{draw(t,d){bgStreet(t);hero(960,1000,.74,{t,expr:'happy',shoes:'sneaker',arms:'wave'});flash(t,.6);sparkles(t,8)}},
 e:{draw(t,d){bgRoom(t);const u=ease(t/.9);
   adult(lerp(2100,1330,u),1010,1.05,{...GRANDPA,t,expr:'happy',arms:'hold',flip:true});
   hero(600,1010,.82,{t,expr:t>d*.5?'happy':'idle',shoes:'sneaker',arms:t>d*.55?'out':'down'});
   if(t>d*.55)emote(760,330,'?',t-d*.55);gift(lerp(2100,1330,u)-90,825)}},
 f:{hit:.45,focus:[960,800],draw(t,d){const hit=.45,u=clamp(t/hit);bgRoom(t);
   adult(1560,1000,.85,{...GRANDPA,t,expr:'happy'});hero(380,1000,.75,{t,expr:t>hit?'shock':'happy',shoes:'sneaker',arms:t>hit?'face':'out'});
   if(t>hit)cracks(960,935,ease((t-hit)*4),1.7);pair(lerp(150,945,u*u),960,130,1.9);dust(960,950,(t-hit)/.9)}},
 g:{focus:[960,560],draw(t,d){bgRoom(t);glow(960,500,800,'rgba(255,240,190,.55)');adult(960,1460,1.8,{...GRANDPA,t,expr:'det',noShadow:true})}},
 h:{draw(t,d){bgRoom(t);tint('rgba(30,10,60,.3)');glow(1300,560,520,'rgba(255,220,120,.5)');
   adult(1300,1040,1.18,{...GRANDPA,t,expr:'det',arms:'shh'});hero(580,1030,.85,{t,expr:t>1.4?'sad':'idle',tilt:.08})}},
 i:{focus:[800,700],draw(t,d){bgStreet(t);hero(lerp(330,720,t/d),990,.82,{t,expr:'sad',walk:t*2.6,tilt:.1});turtle(lerp(-80,1500,t/d),1000,t)}},
 j:{draw(t,d){bgSchool(t);hero(960,990,.8,{t,expr:'sad',tilt:.16});
   kid(430,985,.86,{...BULLY,t,expr:'laugh',arms:'point'});kid(1490,985,.86,{...BOY,t:t+.4,expr:'laugh',arms:'point',flip:true});
   kid(1790,950,.62,{...GIRL,t:t+1,expr:'laugh'});kid(150,950,.62,{...VIOLET,t:t+.7,expr:'laugh'})}},
 k:{draw(t,d){bgRoom(t,{night:true});bed(330,640,t,{expr:'pain'});
   for(let i=0;i<3;i++){const p=(t*1.3+i*.33)%1;line([[1480+i*45,660-p*90],[1500+i*45,620-p*90],[1485+i*45,600-p*90]],`rgba(255,110,110,${1-p})`,12)}}},
 l:{draw(t,d){bgRoom(t,{night:true});glow(1150,700,600,'rgba(255,200,90,.45)');
   const x=lerp(1500,1050,ease(t/d));adult(x,1010,1.0,{...GRANDPA,t,expr:'det',arms:'hold',flip:true});pair(815+Math.sin(t*4)*6,x-70,85,1.25);
   rr(150,760,560,220,40,'#6c7bd6',9);at(290,740,1,()=>kidHead({...HERO,head:'round'},t,'sleep'),-.1);zzz(420,640,t)}},
 m:{draw(t,d){const u=ease((t-.5)/(d-.5));bgSky(t,'#ff8a4a','#ffe0a0');rr(1250,420,600,420,10,'#ffe7b0',8);poly([[1220,425],[1550,270],[1880,425]],'#d9543c',9);ground(830,'#e9d3a2','#c9a266');
   kid(1090,990,.62,{...GIRL,t,expr:'shock',arms:'face'});tree(520,880,1.45,u*1.02);
   hero(180,1030,.72,{t,expr:'shock',arms:'face'});dust(520,890,(t-.4)/1.2)}},
 n:{focus:[960,800],draw(t,d){bgBurst(t,'#5b2bd6','#ff6aa8','rgba(255,240,150,.8)',960,720);ground(900,'#e9d3a2','#c9a266');
   const u=ease((t-.5)/.7);
   for(const sd of[-1,1]){limb([960+sd*170,-100],[960+sd*200,450],[960+sd*230,870-u*160],150,HERO.pants);el(960+sd*245,870-u*160,110,55,SKIN,9);
     at(960+sd*(230+u*310),900,2.3,()=>shoe(0,0,sd,'iron'))}}},
 o:{hit:.4,focus:[960,800],draw(t,d){const hit=.4,u=clamp(t/hit);bgStreet(t);
   if(t>hit){cracks(960,930,ease((t-hit)*3),3);rings(960,930,t-hit)}pair(lerp(-100,930,u*u),960,170,2.2);dust(960,940,(t-hit)/1.3,22)}},
 p:{focus:[960,450],draw(t,d){const u=ease(t/d);bgSky(t,'#1f7dff','#d6f2ff');
   for(let i=0;i<9;i++)house(-200+i*270,1180+u*120-(i%3)*40,190,160,['#ffe2a8','#ffc4c4','#c9e4ff'][i%3]);
   glow(960,420,650,'rgba(255,255,220,.8)');hero(960,820-u*170+Math.sin(t*3)*18,.95,{t,expr:'happy',arms:'out',shoes:'bare',rot:Math.sin(t*1.8)*.1,noShadow:true});sparkles(t)}},
 q:{focus:[1000,620],draw(t,d){bgSchool(t);tint('rgba(30,10,60,.45)');
   kid(700,1350,1.45,{...BULLY,t,expr:'smug',arms:'phone',noShadow:true});
   phone(1015,855,1,()=>hero(0,185+Math.sin(t*4)*25,.55,{t,expr:'happy',arms:'out',shoes:'bare',noShadow:true}));el(1170,860,48,38,SKIN,8)}},
 r:{focus:[960,600],zoom:1.04,draw(t,d){bgBurst(t,'#2b0a1c','#8c1f2f','rgba(255,90,90,.35)',960,500);
   adult(960,1480,1.85,{...GRANDPA,t,expr:'angry',noShadow:true});
   for(const sd of[-1,1])el(960+sd*93,657,76,76,`rgba(255,255,255,${.4*ease((t-.7)/.25)})`,0)}},
});
