/* Sân khấu 3D: dựng bối cảnh khối tròn, ánh sáng thật, bóng mềm, xóa phông; mỗi góc máy vẽ một lần thành "tấm nền".
   setdef('phòng', b=>{ b.box(...); b.ball(...); ... }, {sun,sky,...})      khai báo bối cảnh
   const v=stage('phòng',{pos:[0,1.5,5],look:[0,1,0],fov:35,dof:.04,cast:[[x,z,cao]]})   vẽ nền, trả về máy chiếu
   v.at(x,y,z) -> [px,py,px_mỗi_đơn_vị]. Đơn vị: nhân vật chính cao 1,5. y hướng lên, z hướng về máy quay. */
/* bảng màu cả phim: project.json "bang_mau". Đổi màu mọi bối cảnh, ánh đèn, tối góc cùng lúc. doi: màu riêng; s,l: độ rực, độ sáng chung */
const BANGMAU={
  'nắng ấm':{s:.86,l:.03,doi:{'#8cc3cc':'#ffe19a','#b5dde0':'#ffefc2','#2f7f96':'#62b39c','#6d86b8':'#efcb92','#8aa0cc':'#fbdfae','#3f5fae':'#5aa391','#f5964f':'#fff0cc','#e87a35':'#f6d894','#b8763f':'#d9a066','#a4632f':'#c98d55','#c07a42':'#c58a55'},
    ngay:{vig:'#f3e6d6',bloom:.1,sunColor:'#fff0cf'},dem:{sunColor:'#ffdcb0',sunI:1.3,skyColor:'#ffe6d0',skyI:.9,amb:1.25,bloom:.16,vig:'#d9bfa8',bg:['#24407e','#7f9bd0']},goc:'#8a5a3a',bong:'#c9ac9c',bongDem:'#c0a090',vien:.0},
  'trong sáng':{s:.9,l:.05,doi:{'#8cc3cc':'#c9ecfb','#b5dde0':'#eaf8ff','#2f7f96':'#8fd0ee','#6d86b8':'#a9cdf2','#8aa0cc':'#cfe4fb','#3f5fae':'#6fa8e0','#f5964f':'#ffe066','#e87a35':'#ffd23f','#b8763f':'#edc48a','#a4632f':'#e2b478','#c07a42':'#e0ab6e','#d99a5e':'#efc288'},
    ngay:{vig:'#eef0f8',bloom:.08,sunColor:'#fffaf0',amb:1.5},dem:{sunColor:'#dbe6ff',sunI:1.5,skyColor:'#c8d8ff',skyI:1.1,amb:1.5,bloom:.14,vig:'#b9c6e6',bg:['#2f55a8','#94b6ee']},goc:'#4a6aa0',bong:'#b4bfe0',bongDem:'#ddd6ee',vien:0},
  'phấn dịu':{s:.62,l:.07,doi:{'#8cc3cc':'#ffdccf','#b5dde0':'#fff0e8','#2f7f96':'#f2b5a4','#6d86b8':'#e6bfc8','#8aa0cc':'#f7dde0','#3f5fae':'#c792a8','#f5964f':'#bfe6cf','#e87a35':'#9fd6b8','#b8763f':'#e8c39c','#a4632f':'#ddb288'},
    ngay:{vig:'#f6e8e6',bloom:.12,sunColor:'#fff4e4',amb:1.4},dem:{sunColor:'#ffe2d8',sunI:1.25,skyColor:'#ecd8ff',skyI:1,amb:1.3,bloom:.18,vig:'#cdb4c8',bg:['#4a4a8a','#a8a4dc']},goc:'#8a5a78',bong:'#ccb4cc',bongDem:'#bfa4c4',vien:0}};
let BANG=null;const _mm={};
function mauPhim(c){if(!BANG||typeof c!=='string'||c[0]!=='#'||c.length!==7)return c;const k=BANG.ten+c;if(_mm[k])return _mm[k];const d=BANG.doi[c.toLowerCase()];if(d)return _mm[k]=d;const n=new THREE.Color(c),h={};n.getHSL(h,THREE.SRGBColorSpace);n.setHSL(h.h,h.s*BANG.s,clamp(h.l+(h.l<.9?BANG.l:0)),THREE.SRGBColorSpace);return _mm[k]='#'+n.getHexString(THREE.SRGBColorSpace)}
function bangMau(ten){if(ten&&!BANGMAU[ten])throw new Error(`không có bảng màu "${ten}"; có: ${Object.keys(BANGMAU).join(', ')}`);BANG=ten?{ten,...BANGMAU[ten]}:null}
const SETS={},PLATES=new Map();let R3=null;
function setdef(name,build,light={}){SETS[name]={build,light}}
/* mọi bối cảnh đều có bản đêm: thêm ' đêm' sau tên */
const DEM={sun:[4,5,6],sunColor:'#8fa0ff',sunI:1.05,skyColor:'#6a76ea',skyI:.8,amb:1.2,bg:['#0d1445','#3b4a9a'],bloom:.3,vig:'#8d7cc0',gobo:null,air:'đêm',puppet:{wash:'rgba(60,30,130,.16)',shade:'rgba(30,10,90,.5)',side:'rgba(255,170,80,.34)',dir:-1}};
function timSet(name){if(SETS[name])return SETS[name];const m=/^(.+) đêm$/.exec(name),b=m&&SETS[m[1]];if(!b)throw new Error(`chưa có bối cảnh "${name}"; có: ${Object.keys(SETS).join(', ')} (thêm ' đêm' để có bản ban đêm)`);
  return SETS[name]={build:(q,o)=>{NIGHT=1;try{b.build(q,o)}finally{NIGHT=0}},src:String(b.build),light:{...b.light,...DEM,points:b.light.den||[[[-1.2,1.6,-1],'#ffb45e',12,9]],...b.light.dem}}}
let NIGHT=0,AIR=null;
/* không khí: bụi nắng và vệt nắng trong nhà, lá bay ngoài trời, đốm sáng ban đêm */
function drawAir(t){const k=AIR;AIR=null;if(!k)return;g.save();const r=rng(91);
  if(k==='nắng'){g.globalCompositeOperation='screen';for(let i=0;i<3;i++){const x=1250+i*230,a=.045+.015*Math.sin(t*.8+i*2),q=g.createLinearGradient(x,0,x-520,1080);q.addColorStop(0,`rgba(255,225,150,${a*1.5})`);q.addColorStop(1,'rgba(255,225,150,0)');g.fillStyle=q;g.beginPath();g.moveTo(x,-60);g.lineTo(x+110,-60);g.lineTo(x-440,1140);g.lineTo(x-720,1140);g.fill()}}
  if(k==='nắng'||k==='đêm')for(let i=0;i<26;i++){const x=(r()*2100+t*(8+r()*16))%2100-90,y=(r()*1200-t*(6+r()*14)+2400)%1200-60,z=2+r()*5,a=(.12+r()*.3)*(.6+.4*Math.sin(t*(1+r())+i));g.fillStyle=k==='đêm'?`rgba(255,205,130,${a})`:`rgba(255,248,215,${a})`;g.beginPath();g.arc(x,y,z,0,7);g.fill()}
  if(k==='lá')for(let i=0;i<8;i++){const v=60+r()*70,x=(r()*2200+t*v*1.2+Math.sin(t*2+i)*30)%2200-140,y=(r()*1300+t*v)%1300-100,z=9+r()*9;g.save();g.translate(x,y);g.rotate(t*(1+r()*2)+i);g.scale(1,.35+.65*Math.abs(Math.sin(t*2.4+i)));g.fillStyle=['#7ac23c','#a8d84a','#ffcf4a','#5aa838'][i%4];g.beginPath();g.moveTo(-z,0);g.quadraticCurveTo(0,-z,z,0);g.quadraticCurveTo(0,z,-z,0);g.fill();g.restore()}
  g.restore()}
function rng(n){let s=n||7;return()=>(s=(s*16807)%2147483647)/2147483647}
function tex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h,rng(11));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t}
/* hoa văn: tham số cuối = cạnh một ô hoa văn tính theo đơn vị sân khấu, tự lặp đúng tỉ lệ trên mọi mặt phẳng */
const tiled=(t,u)=>{t.userData={u};return t};
const TEX={
  wood:(a='#b8763f',b='#a4632f',u=3.2)=>(a=mauPhim(a),b=mauPhim(b),0)||tiled(tex(1024,1024,(c,w,h,r)=>{const n=8;for(let i=0;i<n;i++){const y=i*h/n;let x=-r()*300;while(x<w){const L=300+r()*260;c.fillStyle=r()>.5?a:b;c.fillRect(x,y,L,h/n);
      for(let k=0;k<9;k++){c.strokeStyle=`rgba(60,20,20,${.05+r()*.09})`;c.lineWidth=2;const q=y+r()*h/n;c.beginPath();c.moveTo(x,q);c.bezierCurveTo(x+L*.3,q+6,x+L*.6,q-6,x+L,q);c.stroke()}
      c.fillStyle='rgba(40,8,40,.6)';c.fillRect(x+L-4,y,4,h/n);x+=L}c.fillStyle='rgba(40,8,40,.6)';c.fillRect(0,y,w,4);c.fillStyle='rgba(255,220,160,.18)';c.fillRect(0,y+4,w,3)}}),u),
  grass:(a='#5fae35',u=4)=>(a=mauPhim(a),0)||tiled(tex(1024,1024,(c,w,h,r)=>{c.fillStyle=a;c.fillRect(0,0,w,h);for(let i=0;i<60;i++){const q=c.createRadialGradient(0,0,0,0,0,90+r()*90);q.addColorStop(0,r()>.5?'rgba(170,225,70,.22)':'rgba(10,90,40,.22)');q.addColorStop(1,'rgba(0,0,0,0)');c.save();c.translate(r()*w,r()*h);c.fillStyle=q;c.fillRect(-200,-200,400,400);c.restore()}
      for(let i=0;i<16000;i++){c.strokeStyle=r()>.5?`rgba(200,240,100,${r()*.35})`:`rgba(10,80,30,${r()*.35})`;c.lineWidth=2;const x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*8,y-6-r()*9);c.stroke()}}),u),
  noise:(a,amt=.1,u=2)=>(a=mauPhim(a),0)||tiled(tex(512,512,(c,w,h,r)=>{c.fillStyle=a;c.fillRect(0,0,w,h);for(let i=0;i<9000;i++){c.fillStyle=r()>.5?`rgba(255,255,255,${r()*amt})`:`rgba(30,0,60,${r()*amt})`;c.beginPath();c.arc(r()*w,r()*h,1+r()*2.4,0,7);c.fill()}}),u),
  paper:(a,b,u=1.1,kind='star')=>(a=mauPhim(a),b=mauPhim(b),0)||tiled(tex(512,512,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);c.fillStyle=b;for(const[x,y]of[[128,128],[384,384]]){c.save();c.translate(x,y);
      if(kind==='star'){c.beginPath();for(let i=0;i<8;i++){const q=i%2?9:26,g2=i*Math.PI/4;c.lineTo(Math.cos(g2)*q,Math.sin(g2)*q)}c.fill()}else if(kind==='leaf'){for(const s of[-1,1]){c.beginPath();c.ellipse(s*15,-8,20,9,s*-.6,0,7);c.fill()}c.fillRect(-2,-6,4,34)}else{c.beginPath();c.arc(0,0,15,0,7);c.fill()}c.restore()}}),u),
  dots:(a,b,u=1)=>TEX.paper(a,b,u,'dot'),
  tiles:(a,b,u=1)=>(a=mauPhim(a),b=mauPhim(b),0)||tiled(tex(512,512,(c,w,h)=>{c.fillStyle=b;c.fillRect(0,0,w,h);for(const x of[0,256])for(const y of[0,256]){c.fillStyle=a;c.beginPath();c.roundRect(x+6,y+6,244,244,16);c.fill();c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.roundRect(x+18,y+14,220,16,8);c.fill()}}),u),
  brick:(a,b,u=1.6)=>(a=mauPhim(a),b=mauPhim(b),0)||tiled(tex(512,512,(c,w,h,r)=>{c.fillStyle=b;c.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=-1;x<4;x++){c.fillStyle=lum(a,(r()-.5)*.16);c.beginPath();c.roundRect(x*128+(y%2)*64+4,y*64+4,120,56,7);c.fill()}}),u),
  stripe:(a,b,u=.8)=>(a=mauPhim(a),b=mauPhim(b),0)||tiled(tex(256,256,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);c.fillStyle=b;c.fillRect(0,0,w/2,h)}),u),
  rug:(cs)=>tex(1024,1024,(c,w)=>{cs.forEach((k,i)=>{c.fillStyle=k;c.beginPath();c.arc(w/2,w/2,w/2*(1-i*.17),0,7);c.fill()});c.fillStyle='#fff';for(let i=0;i<22;i++){const q=i/22*TAU;c.beginPath();c.arc(w/2+Math.cos(q)*w*.457,w/2+Math.sin(q)*w*.457,13,0,7);c.fill()}}),
  draw:(fn,w=512,h=512)=>tex(w,h,fn),
  text:(s,o={})=>tex(o.w||1024,o.h||256,(c,w,h)=>{c.fillStyle=o.bg||'#fff';c.fillRect(0,0,w,h);c.fillStyle=o.color||'#210055';c.font=`${o.size||110}px BVP`;c.textAlign='center';c.textBaseline='middle';s.split('\n').forEach((l,i,a)=>c.fillText(l,w/2,h/2+(i-(a.length-1)/2)*(o.size||110)*1.25));o.after&&o.after(c,w,h)}),
};
function builder(scene){
  const mat=(c,o={})=>(c=mauPhim(c),0)||new THREE[o.rough?'MeshStandardMaterial':'MeshLambertMaterial']({...(c&&c.isTexture?{map:c}:{color:c}),...(o.rough&&{roughness:o.rough,metalness:0}),
    ...(o.glow&&{emissive:c&&c.isTexture?0xffffff:c,emissiveMap:c&&c.isTexture?c:null,emissiveIntensity:o.glow}),...(o.alpha&&{transparent:true,opacity:o.alpha})});
  const add=(geo,c,x,y,z,o={})=>{if(c&&c.isTexture&&c.userData&&c.userData.u&&geo.parameters){const p=geo.parameters,u=c.userData.u;c=c.clone();c.repeat.set((p.width||p.radiusTop*6||1)/u,(o.rot&&o.rot[0]<-1||!p.depth?p.height||1:Math.max(p.height,.01)>.3?p.height:p.depth)/u);c.needsUpdate=true}const m=new THREE.Mesh(geo,mat(c,o));m.position.set(x,y,z);if(o.rot)m.rotation.set(...o.rot);if(o.scale)m.scale.set(...o.scale);
    m.castShadow=!o.noCast;m.receiveShadow=true;scene.add(m);return m};
  const b={scene,add,mat,
    box:(x,y,z,w,h,d,c,o={})=>add(o.r===0?new THREE.BoxGeometry(w,h,d):new THREE.RoundedBoxGeometry(w,h,d,Math.min(w,h,d)>.2?3:1,Math.min(o.r??.05,w/2.01,h/2.01,d/2.01)),c,x,y+h/2,z,o),   // y = đáy
    ball:(x,y,z,r,c,o={})=>add(new THREE.SphereGeometry(r,r>.6?40:r>.15?26:12,r>.6?28:r>.15?18:9),c,x,y,z,o),
    cyl:(x,y,z,r,h,c,o={})=>add(new THREE.CylinderGeometry(o.top??r,r,h,r>.3?48:14),c,x,y+h/2,z,o),
    floor:(c,o={})=>add(new THREE.PlaneGeometry(o.w||60,o.d||60),c,o.x||0,o.y||0,o.z||0,{noCast:true,...o,rot:[-Math.PI/2,0,0]}),
    wall:(x,y,z,w,h,c,o={})=>add(new THREE.PlaneGeometry(w,h),c,x,y+h/2,z,{noCast:true,...o}),
    tree:(x,z,s=1,c='#3f9a2a',trunk='#8a5230')=>{b.cyl(x,0,z,.13*s,1.5*s,trunk,{top:.09*s});for(const d of[-1,1])b.cyl(x+d*.17*s,1.05*s,z,.05*s,.6*s,trunk,{rot:[0,0,-d*.6]});const r=rng(Math.round(Math.abs(x*31+z*17))+3);
      for(let i=0;i<19;i++){const a=i*2.4,l=i<8?0:i<15?1:2,q=[.78,.52,.16][l]*(.8+r()*.35);b.ball(x+Math.cos(a)*q*s,([1.6,2.02,2.38][l]+r()*.16)*s,z+Math.sin(a)*q*s*.8,([.36,.38,.36][l]+r()*.09)*s,lum(c,(r()-.35)*.42),{scale:[1.12,.86,1]})}},
    bush:(x,z,s=1,c='#3f9430')=>{const r=rng(Math.round(Math.abs(x*13+z*7))+5);for(let i=0;i<13;i++)b.ball(x+(i/12-.5)*1.7*s,.22*s+(r()*.34)*s*(1-Math.abs(i/6-1)*.5),z+(r()-.5)*.4*s,(.22+r()*.12)*s,lum(c,(r()-.4)*.4));for(let i=0;i<5;i++)b.ball(x+(r()-.5)*1.5*s,(.45+r()*.2)*s,z+.36*s,.045*s,['#ff6b8f','#ffd23f','#ffffff'][i%3],{noCast:true})},
    flowers:(x,z,w,n=14)=>{const r=rng(Math.round(Math.abs(x*19+z*5))+9);for(let i=0;i<n;i++){const fx=x+(r()-.5)*w,fz=z+(r()-.5)*.5,h=.1+r()*.1;b.cyl(fx,0,fz,.008,h,'#2f7a2a',{noCast:true});b.ball(fx,h,fz,.035,['#ff6b8f','#ffd23f','#ffffff','#b58bff'][i%4],{noCast:true})}},
    /* đồ của phố Việt: cột điện chằng dây, bàn ghế nhựa trà đá */
    cotDien:(x,z,o={})=>{b.cyl(x,0,z,.13,5.6,'#b9bcc4',{top:.09});b.box(x,4.5,z,1.5,.09,.09,'#8c919c');b.box(x,4.95,z,1.1,.08,.08,'#8c919c');b.box(x+.02,2.5,z+.14,.3,.42,.18,'#d7dae0',{r:.03});for(let i=0;i<6;i++){const y=4.58-i*.13,c=new THREE.CatmullRomCurve3([-16,-8,0,8,16].map((q,k)=>new THREE.Vector3(x+q,y-(k%2?.34+i*.05:0),z+(i%3-1)*.06)));b.add(new THREE.TubeGeometry(c,48,.014,5),'#3a3f52',0,0,0,{noCast:true})}b.add(new THREE.TorusGeometry(.2,.022,6,20),'#3a3f52',x-.22,4.2,z+.05,{noCast:true})},
    gheNhua:(x,z,c='#e5484d')=>{b.box(x,.3,z,.32,.045,.32,c,{r:.02});for(const p of[-1,1])for(const q of[-1,1])b.cyl(x+p*.13,0,z+q*.13,.028,.31,c,{top:.02});b.box(x,.16,z,.27,.03,.27,lum(c,-.12),{r:.01})},
    traDa:(x,z)=>{b.box(x,.42,z,.62,.05,.46,'#4a90e0',{r:.02});for(const p of[-1,1])for(const q of[-1,1])b.cyl(x+p*.25,0,z+q*.17,.03,.42,'#4a90e0');for(const[a,c]of[[-.16,'#d99a3a'],[.02,'#d99a3a']])b.cyl(x+a,.47,z+.03,.035,.12,c,{top:.045});b.cyl(x+.2,.47,z-.05,.08,.2,'#ff8a3c');b.gheNhua(x-.58,z+.12);b.gheNhua(x+.6,z+.05,'#3f78d8')},
    fence:(x0,x1,z,c='#ffffff')=>{if(BANG){b.box((x0+x1)/2,0,z,x1-x0,.26,.12,'#fff6e2',{r:.02});for(let x=x0+.1;x<x1;x+=.16)b.cyl(x,.26,z,.013,.42,'#3da07c');for(const y of[.32,.62])b.box((x0+x1)/2,y,z,x1-x0,.03,.03,'#3da07c',{r:.005});for(let x=x0;x<=x1+.01;x+=(x1-x0)/Math.max(1,Math.round((x1-x0)/2.4)))b.box(x,0,z,.2,.78,.2,'#ffedc4',{r:.02});return}for(let x=x0;x<=x1;x+=.24){b.box(x,0,z,.13,.62,.04,c,{r:.02});b.add(new THREE.CylinderGeometry(.002,.092,.09,4),c,x,.66,z,{rot:[0,Math.PI/4,0],scale:[1,1,.35]})}for(const y of[.16,.42])b.box((x0+x1)/2,y,z-.035,x1-x0,.06,.03,c,{r:.01})},
    lampPost:(x,z)=>{b.cyl(x,0,z,.11,.16,'#35405f');b.cyl(x,0,z,.045,3.1,'#35405f');b.box(x,3.05,z,.34,.06,.34,'#35405f');b.box(x,3.1,z,.24,.36,.24,'#fff0b8',{glow:NIGHT?2:.6});b.add(new THREE.CylinderGeometry(.03,.26,.2,4),'#35405f',x,3.55,z,{rot:[0,Math.PI/4,0]})},
    plant:(x,y,z,s=1)=>{b.cyl(x,y,z,.13*s,.24*s,'#e2683a',{top:.17*s});for(let i=0;i<9;i++){const a=i*2.4,q=.12+.02*i;b.ball(x+Math.cos(a)*q*s,y+(.42+.05*(i%4))*s,z+Math.sin(a)*q*s,.13*s,i%2?'#3f9a4a':'#58b85a',{scale:[.55,1.25,.55],rot:[Math.sin(a)*.6,0,-Math.cos(a)*.6]})}},
    pic:(x,y,z,w,h,c,frame='#fff4e2',o={})=>{b.box(x,y,z,w,h,.06,frame,{r:.015,...o});b.wall(x,y+h*.07,z+.034,w*.88,h*.86,c)},
    table:(x,z,w=1.4,c='#d99a5e')=>{b.box(x,.68,z,w,.08,.62,c,{r:.03});b.box(x,.58,z,w*.9,.1,.5,lum(c,-.16),{r:.02});for(const p of[-1,1])for(const q of[-1,1])b.box(x+p*w*.42,0,z+q*.2,.07,.6,.07,lum(c,-.25),{r:.02});b.box(x,0,z+.26,w*.94,.66,.05,'#e5484d',{r:.02});for(let i=0;i<Math.round(w/.22);i++)b.box(x-w*.47+.11+i*.22,.01,z+.292,.1,.64,.01,'#fff4e2',{r:.004});b.cyl(x-w*.3,.76,z+.05,.055,.12,'#e5484d',{top:.065});b.box(x+w*.27,.76,z,.26,.05,.2,'#3f78d8',{r:.01,rot:[0,.2,0]});b.box(x+w*.26,.81,z,.24,.04,.19,'#f0b428',{r:.01,rot:[0,-.1,0]})},
    la:(x,y,z,s=1,c='#3f9a2a')=>{const r=rng(Math.round(Math.abs(x*31+z*17))+3);for(let i=0;i<16;i++)b.ball(x+(r()-.5)*1.7*s,y+(r()-.35)*.8*s,z+(r()-.5)*.3*s,(.2+r()*.17)*s,lum(c,(r()-.4)*.45));for(let i=0;i<4;i++)b.ball(x+(r()-.5)*1.3*s,y+.35*s+r()*.2*s,z+.3*s,.07*s,['#ff6b8f','#ffd23f'][i%2])},
    window:(x,y,z,w=1.8,h=1.4,cur='#f5964f')=>{const n=NIGHT;b.box(x,y-.08,z,w+.2,h+.18,.14,'#fff4e2');b.wall(x,y,z+.085,w,h,TEX.draw((c,W,H)=>{const q=c.createLinearGradient(0,0,0,H);q.addColorStop(0,n?'#141c55':'#6fc0ff');q.addColorStop(1,n?'#3b4a9a':'#d8f2ff');c.fillStyle=q;c.fillRect(0,0,W,H);
      if(n){const q2=rng(31);c.fillStyle='#fff';for(let i=0;i<30;i++){const s=2+q2()*4;c.fillRect(q2()*W,q2()*300,s,s)}c.fillStyle='#fff3c4';c.beginPath();c.arc(370,120,44,0,7);c.fill()}else{c.fillStyle='#fff';for(const[a,d,k]of[[130,120,40],[185,105,55],[245,125,38]]){c.beginPath();c.arc(a,d,k,0,7);c.fill()}}
      c.fillStyle=n?'#1f2a6a':'#7cc45a';c.beginPath();c.ellipse(140,500,260,110,0,0,7);c.fill();c.fillStyle=n?'#18205a':'#58a848';c.beginPath();c.ellipse(420,510,220,130,0,0,7);c.fill()}),{glow:n?.55:.8});b.box(x,y,z+.11,.06,h,.05,'#fff4e2');b.box(x,y+h*.5,z+.11,w,.06,.05,'#fff4e2');b.box(x,y-.14,z+.16,w+.35,.07,.3,'#fff4e2');
      if(cur)for(const s of[-1,1])for(let i=0;i<4;i++)b.cyl(x+s*(w/2+.02+i*.11),y-.35,z+.2+(i%2)*.05,.07,h+.65,i%2?cur:lum(cur,-.12),{top:.055})},
    room:(wall,pat,low,floor)=>{b.floor(floor||TEX.wood());b.wall(0,0,-2.6,20,4.8,TEX.paper(wall,pat,.8,'star'));b.wall(0,4.75,-2.6,20,7,wall);b.box(0,0,-2.57,20,1.05,.06,low,{r:.01});b.box(0,1.05,-2.55,20,.08,.1,'#fff4e2',{r:.02});b.box(0,0,-2.52,20,.16,.08,'#fff4e2',{r:.02});for(let x=-7.8;x<8;x+=.6)b.box(x,.16,-2.53,.03,.88,.02,lum(low,-.22),{r:0});b.wall(-5.2,0,0,10,4.8,wall,{rot:[0,Math.PI/2,0]});b.wall(5.6,0,0,10,4.8,wall,{rot:[0,-Math.PI/2,0]})},
    shelf:(x,y,z,w,c='#c98a52')=>{b.box(x,y-.05,z,w,.05,.3,c,{r:.015});for(const s of[-1,1])b.box(x+s*w*.38,y-.17,z-.05,.04,.12,.18,lum(c,-.2),{r:.01})},
    chair:(x,z,c='#3f78d8',back=1)=>{b.box(x,.42,z,.46,.06,.42,c);b.box(x,.62,z+back*.2,.46,.36,.05,c);for(const[a,d]of[[-.19,-.17],[.19,-.17],[-.19,.17],[.19,.17]])b.cyl(x+a,0,z+d,.02,.42,'#4a5a78')},
    /* nhà phố Việt: mái bằng, cửa sắt, ban công hoa giấy, mái tôn, bồn nước. b.house tự dùng khi phim có bảng màu; o.au:1 giữ nhà mái dốc kiểu Âu */
    nhaPho:(x,z,w,h,c,o={})=>{const f=z+1.2,trim='#fffaf0',H=h<2.2?h+.75:h+.55,n=Math.max(2,Math.round(w/1.15)),door=o.doorAt??Math.floor(n/2),sat=o.door||'#3f9a8a',ton=o.roof||'#e2683a',T1=1.62;
      b.box(x,0,z,w,H,2.4,TEX.noise(c,.05,1.5),{r:.02});b.box(x,0,z,w+.05,.34,2.45,TEX.tiles('#c9d2dc','#aab6c4',.5),{r:.02});b.box(x,H,z,w+.22,.14,2.6,trim,{r:.02});b.box(x,H+.14,f-.02,w+.1,.3,.12,c,{r:.02});b.box(x,H+.44,f-.02,w+.18,.06,.2,trim,{r:.02});
      b.cyl(x+w*.27,H+.62,z-.5,.03,.01,trim);b.add(new THREE.CylinderGeometry(.34,.34,1.05,24),'#dfe6ee',x+w*.24,H+.95,z-.2,{rot:[0,0,Math.PI/2],rough:.25});for(const s of[-1,1])b.box(x+w*.24+s*.36,H+.1,z-.2,.06,.62,.5,'#7f8a99',{r:.01});
      for(let i=0;i<5;i++)b.ball(x-w*.36+i*.13,H+.56+(i%2)*.08,f-.05,.13,i%2?'#4fae4a':'#ff5fa0',{noCast:true});
      for(let fl=0;fl*1.62+1.4<H+.05;fl++)for(let i=0;i<n;i++){const wx=x-w/2+(i+.5)*w/n,y=fl*T1;
        if(fl===0&&i===door){b.box(wx,0,f+.02,1,1.42,.08,trim);b.box(wx,0,f+.05,.88,1.34,.06,sat);for(let k=0;k<7;k++)b.box(wx-.36+k*.12,.06,f+.09,.022,1.22,.02,lum(sat,-.22),{r:.004});b.box(wx,.62,f+.1,.86,.05,.02,lum(sat,-.22),{r:.004});b.box(wx+.06,.66,f+.12,.07,.12,.03,'#ffd76a',{r:.01});b.box(wx,0,f+.3,1.05,.09,.55,'#e6dccb');b.box(wx+.62,1.02,f+.05,.2,.13,.03,'#2f6fd0',{r:.01});continue}
        const cao=fl?.98:.74,yy=y+(fl?.34:.6);b.box(wx,yy-.05,f+.02,.66,cao+.1,.08,trim,{r:.02});b.box(wx,yy,f+.05,.54,cao,.05,o.lit||NIGHT?'#ffd98a':'#8fd0f0',{rough:.15,glow:o.lit||NIGHT?1:.12});b.box(wx,yy,f+.085,.03,cao,.02,trim,{r:.004});for(let k=0;k<5;k++)b.box(wx-.22+k*.11,yy,f+.12,.014,cao,.014,'#ffffff',{r:.002});for(const q of[.3,.7])b.box(wx,yy+cao*q,f+.12,.54,.014,.014,'#ffffff',{r:.002})}
      /* mái tôn che cửa */const sg=Math.max(5,Math.round(w/.22));for(let i=0;i<sg;i++)b.box(x-w/2+(i+.5)*w/sg,1.5,f+.36,w/sg*.98,.05,.86,i%2?ton:lum(ton,.1),{r:.01,rot:[.2,0,0]});
      if(H>3){const y=T1+.12;b.box(x,y,f+.24,w*.94,.09,.62,trim,{r:.02});for(let q=-w*.45;q<=w*.451;q+=.14)b.cyl(x+q,y+.09,f+.52,.012,.46,o.shut||'#3f8a94');b.box(x,y+.53,f+.52,w*.93,.045,.05,o.shut||'#3f8a94',{r:.01});for(let i=0;i<10;i++)b.ball(x-w*.4+i*w*.034,y+.5+(i%3)*.07,f+.56,.11,i%3===1?'#ff5fa0':i%3?'#58b85a':'#3f9a4a',{noCast:true});b.plant(x+w*.33,y+.09,f+.4,.9)}
      if(o.bien)b.wall(x,1.66,f+.82,w*.8,.42,TEX.text(o.bien,{bg:'#e5383b',color:'#fff6c8',w:1024,h:200,size:120}))},
    house:(x,z,w,h,c,o={})=>{if(BANG&&!o.au)return b.nhaPho(x,z,w,h,c,o);const f=z+1.2,trim=o.trim||'#fff4df';b.box(x,0,z,w,h,2.4,TEX.noise(c,.05,1.5),{r:.02});b.box(x,0,z,w+.06,.42,2.46,o.base||TEX.brick('#b9654a','#d9b9a0',1.1),{r:.02});
      const rh=h*.32,sh=new THREE.Shape();sh.moveTo(-w/2-.22,0);sh.lineTo(w/2+.22,0);sh.lineTo(w/2-.5,rh);sh.lineTo(-w/2+.5,rh);const geo=new THREE.ExtrudeGeometry(sh,{depth:2.9,bevelEnabled:false});b.add(geo,o.roof||'#d95a36',x,h,z-1.45);b.box(x,h-.07,z,w+.5,.12,2.95,trim,{r:.02});
      for(let i=0;i<4;i++)b.box(x,h+rh*(i+.5)/4,f+.27,w+.3-(i*.27),.03,.03,lum(typeof o.roof==='string'?o.roof:'#d95a36',-.25),{r:.01});b.box(x+w*.24,h+rh*.4,z,.36,.9,.36,TEX.brick('#b9654a','#d9b9a0',.7),{r:.02});
      const n=Math.max(2,Math.round(w/1.15)),door=o.doorAt??Math.floor(n/2);for(let fl=0;fl<Math.max(1,Math.floor(h/1.42));fl++)for(let i=0;i<n;i++){const wx=x-w/2+(i+.5)*w/n,wy=.72+fl*1.42;
        if(fl===0&&i===door){b.box(wx,0,f+.02,.78,1.32,.1,trim);b.box(wx,0,f+.06,.6,1.2,.08,o.door||'#d2492f');b.box(wx,.68,f+.1,.4,.38,.04,'#8fd0f0',{rough:.2});b.ball(wx+.21,.56,f+.13,.032,'#ffd76a');b.box(wx,1.42,f+.24,.96,.07,.52,o.roof||'#d95a36');b.box(wx,0,f+.3,.95,.09,.55,'#d8cdbd');continue}
        b.box(wx,wy,f+.02,.6,.8,.08,trim,{r:.02});b.box(wx,wy+.06,f+.05,.48,.68,.06,o.lit||NIGHT?'#ffd98a':'#86c8ec',{rough:.15,glow:o.lit||NIGHT?1:.12});b.box(wx,wy+.06,f+.09,.035,.68,.02,trim,{r:.005});b.box(wx,wy+.4,f+.09,.48,.035,.02,trim,{r:.005});
        for(const q of[-1,1]){b.box(wx+q*.41,wy,f+.05,.2,.8,.05,o.shut||'#2f8f7a',{r:.015});for(let k=0;k<5;k++)b.box(wx+q*.41,wy+.1+k*.13,f+.08,.14,.03,.02,lum(o.shut||'#2f8f7a',-.25),{r:.005})}
        b.box(wx,wy-.12,f+.14,.64,.13,.2,'#b5733f',{r:.02});if((i+fl)%2===0)for(let k=0;k<6;k++)b.ball(wx-.25+k*.1,wy+.04,f+.16,.065,k%2?'#ff5d7a':'#4aa04a',{noCast:true})}},
    books:(x,y,z,w,o={})=>{const r=rng(o.seed||4),cs=['#d9432f','#2f6fd0','#f0b428','#3d9a5b','#8a4fc0','#f2e6d0'];let q=0;while(q<w-.06){const k=.05+r()*.04;b.box(x+q+k/2,y,z,k,.24+r()*.12,.2,cs[Math.floor(r()*6)],{r:.01});q+=k+.004}},
    lamp:(x,y,z,on)=>{b.cyl(x,y,z,.1,.03,'#8a5a33');b.cyl(x,y,z,.02,.25,'#8a5a33');b.cyl(x,y+.22,z,.17,.22,'#ffe2a0',{top:.1,glow:on?1.6:0,noCast:true})},
    cloud:(x,y,z,s)=>{for(const[a,c,r]of[[-.9,0,.6],[0,.2,.9],[.9,0,.65],[.4,-.1,.7],[-.45,-.1,.6]])b.ball(x+a*s,y+c*s,z,r*s,'#ffffff',{glow:.5,noCast:true})},
  };return b}
function sky3(a,b){return tex(16,512,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,a);q.addColorStop(1,b);c.fillStyle=q;c.fillRect(0,0,w,h)})}
const TALL=cv.height>cv.width,PS=TALL?1.35:1,PX=TALL?-440:96,PY=TALL?420:54,VW=1920+2*PX,VH=1080+2*PY,PW=Math.round(VW*PS),PH=Math.round(VH*PS);   // short dọc: nền là dải đứng, nét gấp 1,35
// nền rộng hơn khung để máy quay lia không hở mép
function stage(name,o={},di=null){
  const S=timSet(name);
  const L={sun:[4,7,5],sunColor:'#fff0d0',sunI:2.6,skyColor:'#cfe0ff',skyI:1.5,amb:1.1,bg:['#4f9ff0','#cfeaff'],...S.light,...(BANG&&(/ (đêm|bão)$/.test(name)?BANG.dem:BANG.ngay)),...(BANG&&S.light.ext&&/ (đêm|bão)$/.test(name)?{sunColor:'#a9c0ff',sunI:.85,skyColor:'#7d9af0',skyI:.85,amb:.75,bloom:.3,vig:'#a3aedd',puppet:{...(S.light.puppet||{}),wash:'rgba(70,90,190,.13)'}}:{}),...o.light};if(BANG&&/ đêm$/.test(name)&&L.grade===undefined)L.grade='contrast(1.05) saturate(1.05) brightness(1.04)';AIR=o.air===undefined?L.air:o.air;
  const cam=new THREE.PerspectiveCamera(o.fov||32,16/9,.05,200),pos=o.pos||[0,1.5,6],look=o.look||[0,.9,0];
  cam.position.set(...pos);const tl=(o.roll||0)*Math.PI/180;cam.up.set(Math.sin(tl),Math.cos(tl),0);cam.lookAt(...look);cam.updateMatrixWorld();cam.updateProjectionMatrix();const cam0=cam;let mv=cam,rl=tl;
  if(di){mv=cam.clone();const F=new THREE.Vector3(...look).sub(cam.position),D=F.length();F.normalize();const R=new THREE.Vector3().crossVectors(F,cam.up).normalize(),U=new THREE.Vector3().crossVectors(R,F),k=(v,a,x)=>v.addScaledVector(a,(x||0)*D);   // máy dời, tâm nhìn giữ nguyên (lượn vòng) trừ khi có lx, ly
    k(k(k(mv.position,R,di.x),U,di.y),F,di.z);rl=tl+(di.roll||0)*Math.PI/180;mv.up.set(Math.sin(rl),Math.cos(rl),0);if(di.hut){mv.fov=2*Math.atan(Math.tan(cam.fov*Math.PI/360)/(1-(di.z||0)))*180/Math.PI;mv.updateProjectionMatrix()}   // hút: máy lùi mà ống kính dài ra, người giữ cỡ, phông dồn tới
    mv.lookAt(k(k(new THREE.Vector3(...look),R,di.lx),U,di.ly));mv.updateMatrixWorld()}
  const at=(x,y,z)=>{const v=new THREE.Vector3(x,y,z),e=v.clone().applyMatrix4(mv.matrixWorldInverse),p=v.project(mv);
    return[(p.x+1)*960,(1-p.y)*540,540/(-e.z*Math.tan(mv.fov*Math.PI/360))]};
  const key=JSON.stringify([name,o,...(BANG?[BANG.ten]:[])]);if(window.PLATE_ASK){window.PLATE_ASK.push([key,(S.src||String(S.build))+JSON.stringify(S.light)]);return{at,cam:mv,light:L,roll:rl,di,front(){}}}
  const near=o.near===undefined?[]:[].concat(o.near);let plate=PLATES.get(key);
  if(!plate){
    if(!R3){R3=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R3.setPixelRatio(1);R3.setSize(PW,PH,false);R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.BasicShadowMap;
      R3.toneMapping=THREE.NeutralToneMapping;R3.toneMappingExposure=1}
    const sc=new THREE.Scene();sc.background=sky3(...L.bg);if(L.fog)sc.fog=new THREE.Fog(...L.fog);
    const b=builder(sc);S.build(b,o);for(const[k,...a]of o.props||[])b[k](...a);   // đồ thêm riêng cho góc máy này
    const solid=[];sc.traverse(m=>{if(m.isMesh)solid.push(m)});
    for(const[x,z,h=1.5,y=0]of o.cast||[]){   // bóng đổ của nhân vật (hình nhân vật vẽ 2D ở lớp trên)
      const hid=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
      for(const[geo,yy]of[[new THREE.SphereGeometry(h*.2,20,14),h*.72],[new THREE.CylinderGeometry(h*.1,h*.15,h*.55,16),h*.28]]){const m=new THREE.Mesh(geo,hid);m.position.set(x,y+yy,z);m.castShadow=true;sc.add(m)}}
    const c=new THREE.Vector3(...(o.center||look)),ext=o.ext||L.ext||7;
    const dl=(col,i)=>{const l=new THREE.DirectionalLight(col,i);l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-ext,right:ext,top:ext,bottom:-ext,near:.1,far:60});l.shadow.bias=-.0006;l.shadow.normalBias=.03;l.target.position.copy(c);sc.add(l,l.target);return l};
    const sun=dl(L.sunColor,L.sunI),dome=dl(L.skyColor,L.skyI);sc.add(new THREE.AmbientLight(L.skyColor,L.amb));
    if(L.gobo)for(const[gx,gy,gz,gs]of L.gobo){const q=rng(Math.round(gx*7+gy*3)+13);for(let i=0;i<34;i++){const m=new THREE.Mesh(new THREE.SphereGeometry((.1+q()*.13)*gs,8,6),new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));m.position.set(gx+(q()-.5)*2.6*gs,gy+(q()-.5)*1.5*gs,gz+(q()-.5)*.6*gs);m.castShadow=true;sc.add(m)}}   // tán lá ngoài khung: chỉ đổ bóng
    const pts=(L.points||[]).map(([p,col,i,dist])=>{const l=new THREE.PointLight(col,i,dist||0,1.6);l.position.set(...p);l.castShadow=true;l.shadow.mapSize.set(512,512);l.shadow.bias=-.004;sc.add(l);return[l,p]});
    const shots=[],N=window.PLATE_N===5?5:Math.max(o.n||0,(o.dof||0)>=.06?36:18),acc=new Float32Array(PW*PH*3),gl=R3.getContext(),px=new Uint8Array(PW*PH*4),r=rng(77);
    const fwd=new THREE.Vector3(...look).sub(cam.position).normalize(),right=new THREE.Vector3().crossVectors(fwd,cam.up).normalize(),up=new THREE.Vector3().crossVectors(right,fwd);
    const fd=o.focus||new THREE.Vector3(...look).distanceTo(cam.position),ap=o.dof||0,lens=cam.clone();
    for(let i=0;i<N;i++){
      const a=i*2.399963,q=Math.sqrt((i+.5)/N),dx=Math.cos(a)*q*ap,dy=Math.sin(a)*q*ap;     // ống kính thật: mờ dần theo khoảng cách
      lens.position.copy(cam.position).addScaledVector(right,dx).addScaledVector(up,dy);
      lens.up.copy(cam.up);lens.lookAt(cam.position.clone().addScaledVector(fwd,fd));
      const jx=r()-.5,jy=r()-.5;lens.setViewOffset(1920,1080,-PX+jx/PS,-PY+jy/PS,VW,VH);shots.push([lens.position.clone(),lens.quaternion.clone(),jx,jy]);
      const sd=new THREE.Vector3(...L.sun);sun.position.copy(c).addScaledVector(sd.normalize(),25).add(new THREE.Vector3(r()-.5,r()-.5,r()-.5).multiplyScalar(L.soft??1.6));
      const y=.15+.85*((i*.618+.3)%1),ph=i*2.399963+1,h=Math.sqrt(1-y*y);dome.position.copy(c).add(new THREE.Vector3(Math.cos(ph)*h,y,Math.abs(Math.sin(ph))*h).multiplyScalar(25));
      for(const[l,p]of pts)l.position.set(p[0]+(r()-.5)*.12,p[1]+(r()-.5)*.12,p[2]+(r()-.5)*.12);
      R3.render(sc,lens);gl.readPixels(0,0,PW,PH,gl.RGBA,gl.UNSIGNED_BYTE,px);
      for(let k=0,j=0;k<px.length;k+=4,j+=3){acc[j]+=px[k];acc[j+1]+=px[k+1];acc[j+2]+=px[k+2]}}
    plate=document.createElement('canvas');plate.width=PW;plate.height=PH;const p2=plate.getContext('2d'),im=p2.createImageData(PW,PH);
    for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){const j=((PH-1-y)*PW+x)*3,k=(y*PW+x)*4,d=(r()-.5)*1.2;im.data[k]=acc[j]/N+d;im.data[k+1]=acc[j+1]/N+d;im.data[k+2]=acc[j+2]/N+d;im.data[k+3]=255}
    p2.putImageData(im,0,0);
    {const sm=document.createElement('canvas');sm.width=PW/4;sm.height=PH/4;const q=sm.getContext('2d');q.filter='brightness(.92) contrast(1.9) blur(9px) saturate(1.3)';q.drawImage(plate,0,0,sm.width,sm.height);   // quầng sáng, tương phản, tối góc
     const cp=document.createElement('canvas');cp.width=PW;cp.height=PH;const c2=cp.getContext('2d');c2.filter=L.grade||'contrast(1.1) saturate(1.12) brightness(1.03)';c2.drawImage(plate,0,0);p2.drawImage(cp,0,0);
     p2.globalCompositeOperation='screen';p2.globalAlpha=L.bloom??.16;p2.drawImage(sm,0,0,PW,PH);p2.globalAlpha=1;p2.globalCompositeOperation='multiply';
     const v=p2.createRadialGradient(PW/2,PH*.48,TALL?PH*.34:PH*.45,PW/2,PH*.5,TALL?PH*.62:PW*.62);v.addColorStop(0,'#fff');v.addColorStop(1,L.vig||'#c3b2da');p2.fillStyle=v;p2.fillRect(0,0,PW,PH);p2.globalCompositeOperation='source-over'}
    // lớp trước: mọi vật nằm trọn phía trước mặt phẳng z=near, tách ra để che lên nhân vật
    plate.fronts=near.map(z=>{const white=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),keep=new Set(solid.filter(m=>new THREE.Box3().setFromObject(m).min.z>=z)),old=[];
      sc.traverse(m=>{if(m.isMesh){old.push([m,m.visible,m.material]);m.visible=keep.has(m);if(m.visible)m.material=white}});const bg=sc.background,fog=sc.fog,ma=new Float32Array(PW*PH);sc.background=null;sc.fog=null;R3.setClearColor(0,1);R3.shadowMap.enabled=false;
      for(const[p,q,jx,jy]of shots){lens.position.copy(p);lens.quaternion.copy(q);lens.setViewOffset(1920,1080,-PX+jx/PS,-PY+jy/PS,VW,VH);R3.render(sc,lens);gl.readPixels(0,0,PW,PH,gl.RGBA,gl.UNSIGNED_BYTE,px);for(let j=0;j<ma.length;j++)ma[j]+=px[j*4]}
      R3.shadowMap.enabled=true;sc.background=bg;sc.fog=fog;for(const[m,v,mt]of old){m.visible=v;m.material=mt}white.dispose();
      const f=document.createElement('canvas');f.width=PW;f.height=PH;const c=f.getContext('2d'),im=p2.getImageData(0,0,PW,PH);for(let y=0;y<PH;y++)for(let x=0;x<PW;x++)im.data[(y*PW+x)*4+3]=ma[(PH-1-y)*PW+x]/N;c.putImageData(im,0,0);return f});
    plate.z=doSau(sc,cam,solid);
    sc.traverse(m=>{m.geometry&&m.geometry.dispose();if(m.material){m.material.map&&m.material.map.dispose();m.material.dispose()}m.shadow&&m.shadow.dispose&&m.shadow.dispose()});sc.background.dispose();
    PLATES.set(key,plate);if(PLATES.size>4){const k=PLATES.keys().next().value;boNen(PLATES.get(k));PLATES.delete(k)}}
  const lia=di&&plate.z&&!window.KHONG_MAY;if(lia)veNen(plate,cam0,mv);else g.drawImage(plate,-PX,-PY,VW,VH);
  return{at,cam:mv,light:L,roll:rl,di,plate,front(i=0){const f=plate.fronts&&plate.fronts[i];if(!f)return;if(lia)return veNen(plate,cam0,mv,i+1);const z=o.ban||o.props&&o.props.some(p=>p[0]==='table')?1:1+.035*clamp(SHOT.t/Math.max(1,SHOT.d));g.drawImage(f,960-(960+PX)*z,540-(540+PY)*z,VW*z,VH*z)}};   // gọi v.front() sau khi vẽ người đứng sau đồ vật
}
