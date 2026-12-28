/* Đạo diễn: canh(bối cảnh, cỡ, dàn, tùy chọn) tự đặt người, máy quay, độ nghiêng, xóa phông, tiền cảnh, nhịp tư thế.
   shot('Ai đấy?',canh('phòng ngủ','cận',{me:['open/down','shock/head']}),{who:'me'});
   cỡ:  cận · trung · hai · nhóm · toàn · qua vai · vật
   nhịp: 'mặt/tay' hoặc 'mặt/tay trái+tay phải/hướng(-1..1)'; thêm '@4:' ở đầu = đổi đúng lúc đọc chữ thứ 4 */
const VAI={
  me:{...HERO3,h:1.5},
  me_oi:{coat:'#e0607e',pants:'#4b3a7a',hair:'#7a3f1f',hairStyle:'bun',top:'apron',h:1.95,tall:60},
  bo:{coat:'#3f78c8',pants:'#3a3550',hair:'#3b2433',hairStyle:'part',top:'plaid',tie:'#7fb0ee',stache:'#3b2433',h:2.05,tall:70},
  ong:{coat:'#a86a3c',pants:'#5a5470',hair:'#d9d3e6',hairStyle:'bald',glasses:'#2a2140',stache:'#d9d3e6',top:'vest',tie:'#fff1d6',h:1.8,tall:30},
  ba:{coat:'#8a5fc0',pants:'#5a4a70',hair:'#d9d3e6',hairStyle:'bun',glasses:'#7a3f5f',top:'dots',tie:'#e9d5ff',h:1.72,tall:20},
  thay:{coat:'#3d7a5b',hair:'#4a2c1f',hairStyle:'part',glasses:'#c0562b',top:'shirt',tie:'#e5484d',h:2.05,tall:70},   // không ria, có tóc: khỏi lẫn với ông
  co:{coat:'#2f9a94',pants:'#3a3550',hair:'#2f2440',hairStyle:'long',glasses:'#c0392b',top:'shirt',tie:'#ffd23f',h:1.95,tall:60},
  ban1:{coat:'#8a4fc0',hair:'#3a2030',hairStyle:'spiky',top:'stripe',tie:'#ffd23f',h:1.5},
  ban2:{coat:'#e8743b',hair:'#6b3a1f',hairStyle:'pony',top:'dots',tie:'#ffe2b8',h:1.48},
  ban3:{coat:'#3da85b',hair:'#241a2e',hairStyle:'curly',top:'plaid',tie:'#a8e6a0',h:1.55},
  be:{coat:'#ff9ab8',pants:'#7a5fc0',hair:'#8a4a22',hairStyle:'pony',top:'dots',tie:'#ffffff',h:1.12},
  chu:{coat:'#2f9a94',pants:'#3a3550',hair:'#3b2433',hairStyle:'cap',cap:'#e5484d',top:'apron',tie:'#ffffff',h:2,tall:60},
  cong_an:{coat:'#3a5fae',pants:'#26305a',hair:'#2a2140',hairStyle:'cap',cap:'#26305a',top:'shirt',tie:'#26305a',h:2.05,tall:70},
};
/* "tuoi":"teen" trong project.json: cả nhóm bạn khoảng 16 tuổi, chân dài hơn, cao gần bằng người lớn */
if(window.TUOI==='teen')for(const id of['me','ban1','ban2','ban3'])Object.assign(VAI[id],{h:+(VAI[id].h*1.06).toFixed(2),tall:95});
function vai(id,o){VAI[id]={h:1.5,...VAI[id],...o}}
const RG=TALL?.5625:1;   // short dọc chỉ thấy phần giữa khung
const SINHVAT=new Set(['mèo','chim','ốc sên','muỗi','cục lông','thú to','nhà bay']);   // con vật trong cảnh thì người nhìn theo; thêm: SINHVAT.add('tên')
const _lan={};const _cho={};
const CO={'cảnh':0,'cận':1,'mắt':1,'sâu':2,'trung':1,'hai':2,'nhóm':3,'toàn':1,'qua vai':2,'vật':0};
function _nhip(s,i){const m=/^(?:@(\d+):)?([^/]+)(?:\/([^/]+))?(?:\/(-?[\d.]+))?$/.exec(s);if(!m)throw new Error(`nhịp sai "${s}", mẫu đúng: 'shock/up' hoặc '@4:shock/hip+up/.5'`);
  const a=(m[3]||'down').split('+');if(!EXPR[m[2]])throw new Error(`không có mặt "${m[2]}"; có: ${Object.keys(EXPR).join(' ')}`);for(const q of a)if(!ARMS[q])throw new Error(`không có tay "${q}"; có: ${Object.keys(ARMS).join(' ')}`);
  return{chu:m[1]&&+m[1],expr:m[2],arms:a.length>1?a:a[0],turn:m[4]===undefined?null:+m[4]}}
const _kt=v=>{const s=v.h/690,H=v.tall||0,dr=!v.hair&&v.head!=='round';const hh=v.ha||0,cr=Math.max(.72,Math.cos(v.rot||0));return{top:cr*(H-hh+440+1.14*(dr?232:v.hairStyle==='bun'?215:v.hairStyle==='spiky'||v.hairStyle==='curly'?200:v.hairStyle==='part'||v.hairStyle==='cap'?182:160))*s,cam:cr*(H-hh+440-165)*s}};
/* chỉ, vẫy, chống cằm viết một tên = MỘT tay, về phía nhân vật đang quay */
const _tay=(a,turn)=>typeof a==='string'&&['point','wave','chin'].includes(a)?(turn>0?[a==='chin'?'down':'hip',a]:[a,a==='chin'?'down':'hip']):a;
const _r=a=>a.map(x=>+x.toFixed(3));
function canh(ten,co,dan={},o={}){
  if(!(co in CO))throw new Error(`không có cỡ "${co}"; có: ${Object.keys(CO).join(', ')}`);
  /* cùng nơi, cùng cỡ, cùng người thì xoay vòng hai góc máy: cắt qua cắt lại như phim, nền dùng lại nên vẽ nhanh */
  const ma=[ten,co,...Object.keys(dan)].join('|'),lan=_lan[ma]=(_lan[ma]??-1)+1,k=[...ma].reduce((a,c)=>(a*31+c.charCodeAt(0))%9973,7)+lan%2,S=timSet(ten),goc=S.light.goc||{x:[0,1,-1],z:0},ids=Object.keys(dan);
  if(ids.length<CO[co])throw new Error(`cỡ "${co}" cần ít nhất ${CO[co]} người`);
  const cho=_cho[ten]=_cho[ten]||[];for(const id of ids){if(!VAI[id])throw new Error(`chưa có nhân vật "${id}"; có: ${Object.keys(VAI).join(' ')}; thêm bằng vai('${id}',{...})`);if(!cho.includes(id))cho.push(id)}
  const ng=ids.map(id=>{let q=dan[id];if(typeof q==='string')q=[q];if(Array.isArray(q))q={nhip:q};if(q.dang){const e=DANG[q.dang];if(!e)throw new Error(`không có dáng "${q.dang}"; có: ${Object.keys(DANG).join(', ')}`);q={...e,...q,rot:(q.rot??e.rot??0)*(q.rot===undefined?(q.ve||1):1)};if(q.ve<0&&e.chan&&q.chan===e.chan)q.chan=e.chan.map(c=>[-c[0],c[1]]).reverse()}return{id,...VAI[id],...q,ds:(q.nhip||['idle/down']).map(_nhip),kt:_kt({...VAI[id],...q})}});
  /* giữ trục 180 độ: ai xuất hiện trước ở nơi này thì luôn đứng bên trái, nhìn sang phải */
  if(['hai','nhóm','toàn'].includes(co)&&ng.every(p=>p.x===undefined&&!p.dx&&!p.ve&&p.ds.every(b=>b.turn===null)))ng.sort((a,b)=>cho.indexOf(a.id)-cho.indexOf(b.id));
  const doi=id=>{const x=cho.filter(q=>q!==id).at(-1);return x&&VAI[x]};
  let s=k%2?1:-1;const z0=o.z??goc.z??0,slot=i=>o.x??goc.x[(o.goc??i)%goc.x.length],n=ng.length,TG=f=>Math.tan(f*Math.PI/360);
  let cx,V,cy,fov=38,dof,low,roll=s*[1.4,2.2,.8][k%3];if(o.ban)for(const p of ng){p.y=p.y??Math.max(0,.8-((p.tall||0)+170)*p.h/690);p.kt.top+=p.y;p.kt.cam+=p.y}
  const top=Math.max(0,...ng.map(p=>p.kt.top));
  const may={'cao':-.62,'thấp':.3}[o.may];if(co==='cảnh'){cx=slot(0);V=o.V||3;cy=o.cy??V*.37;fov=40;dof=o.dof??.03;low=.03;roll=s*1.5;ng.forEach((p,i)=>{p.x=p.x??cx;p.z=p.z??z0;p.huong=p.ve?p.ve*.5:s*.2;p.tuQuay=!p.ve})}
  else if(co==='vật'){cx=slot(0);V=1.5;cy=1.05;dof=.09;low=0;roll=s*2}
  else if(co==='mắt'){const p=ng[0],i=cho.indexOf(p.id),h=p.h/690;cx=slot(i);p.x=cx;p.z=z0;p.huong=(i%2?-1:1)*.3;V=o.V||270*h*(TALL?1.6:1);cy=p.kt.cam+150*h;fov=30;dof=.1;low=.02;roll=0;cx+=p.huong*.1}
  else if(co==='sâu'){const[a,b]=ng,w=a.h/1.5;cx=slot(0);V=(a.kt.top-a.kt.cam)/.6*(TALL?1.2:1);a.x=cx-s*V*.36*RG;a.z=z0+.1;b.x=cx+s*V*.5*RG;b.z=z0-1.5;a.huong=-s*.35;b.huong=-s*.4;b.blur=b.blur??3;fov=40;dof=.05;low=.1;cy=a.kt.top+.13*V-V/2}
  else if(co==='cận'||co==='trung'||co==='qua vai'){const p=ng[co==='qua vai'?1:0],i=cho.indexOf(p.id);cx=slot(i);p.x=cx;p.z=z0;p.huong=(i%2?-1:1)*.42;fov=36;if(co==='qua vai')s=-Math.sign(p.huong);
    if(co==='cận'){V=(p.kt.top-p.kt.cam)/.67*(TALL?1.18:1);dof=.085;low=.08}else{V=(p.kt.top-p.h*(co==='trung'?.2:.28))/.8;dof=.06;low=.08}cy=p.kt.top+.16*V-V/2;cx+=p.huong*V*.24*RG;const q=doi(p.id);if(q&&may===undefined&&co!=='qua vai')low+=clamp((p.h-q.h)*.22,-.17,.12)}   // chừa khoảng trống phía đang nhìn; người thấp thì máy chúc xuống, người cao thì ngước lên
  else{const big=Math.max(...ng.map(p=>p.h))/1.5,kh=(co==='nhóm'?.92:1.12)*(n>2?.95:1)*big;cx=slot(0);ng.forEach((p,i)=>{p.x=p.x??cx+(i-(n-1)/2)*kh;p.z=p.z??z0-(n>2&&i%2?.35:0);p.huong=n<2?s*.25:i<(n-1)/2?.55:i>(n-1)/2?-.55:0});
    const W=(n-1)*kh+1.5*big;if(co==='toàn'){V=Math.max((top+.12)/.7,W/(1.2*RG));cy=V/2-.13*V;fov=40;dof=.028;low=.03;roll*=.7}else{const min=Math.min(...ng.map(p=>p.h));V=Math.max((top-(o.ban?.5:.12*min))/.8,W/(1.55*RG));cy=V>top*1.12?V/2-.1*V:top+.12*V-V/2;dof=.042;low=.07}}
  if(may!==undefined)low=may;if(o.roll!==undefined)roll=o.roll;for(const p of ng){p.x+=p.dx||0;p.z+=p.dz||0;if(p.dy)p.y=(p.y||0)+p.dy;if(Math.abs(p.rot||0)>.5){p.x-=Math.sin(p.rot)*p.h*.52;if(Math.abs(p.rot)>1.3)p.y=(p.y||0)+.2*p.h}}
  for(const p of ng)if(p.tuQuay&&!p.back){const q=ng.filter(e=>e!==p).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0],e=!q&&(o.dat||[]).find(e=>SINHVAT.has(e[0])),x=q?q.x:e?cx+(e[1]||0):null;if(x!==null&&Math.abs(x-p.x)>.12)p.huong=Math.sign(x-p.x)*.58}   // hai người thì nhìn nhau, một người thì nhìn con vật
  if(o.xa){V*=o.xa;cy=cy-V*.02}
  // đo hình chiếu: đầu ai cũng phải nằm trong khung, nếu không thì lùi máy
  let D,py,px;const chieu=(x,y,z)=>{const N=q=>{const l=Math.hypot(...q);return q.map(e=>e/l)},X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],f=N([cx-px,cy-py,-D]),r=N(X(f,[0,1,0])),u=X(r,f),q=[x-px,y-py,z-z0-D],w=dt(q,f),k=540/TG(fov)/w,a=roll*Math.PI/180,X0=dt(q,r)*k,Y0=-dt(q,u)*k;return[960+X0*Math.cos(a)-Math.abs(Y0*Math.sin(a)),540+Y0*Math.cos(a)-Math.abs(X0*Math.sin(a)),540/TG(fov)/w]};
  for(let i=0;;i++){D=V/2/TG(fov);py=Math.max(.32,cy-low*D);px=cx+s*.1*D;if(i>14||co==='vật'||co==='cận'||co==='mắt'||co==='sâu'||co==='qua vai'||co==='cảnh')break;
    const xau=Math.min(...ng.map(p=>chieu(p.x,p.kt.top,p.z)[1])),le=Math.max(...ng.map(p=>{const q=chieu(p.x,p.kt.top*.7,p.z);return Math.abs(q[0]-960)+q[2]*p.h*.27}));if(xau>=(TALL?-200:90)&&le<=960*RG-20)break;if(xau<(TALL?-200:90)){cy+=V*.02;V*=1.035}else V*=1.05}
  const st={...goc.o,...o.dung,pos:_r([px,py,z0+D]),look:_r([cx,cy,z0]),fov,dof,roll:+roll.toFixed(1),props:[...(goc.o&&goc.o.props||[]),...(o.do||[])],cast:ng.filter(p=>p.x!==undefined&&!o.ban).map(p=>_r([p.x,p.z,p.h]))};
  if(o.ban){st.props.push(['table',+cx.toFixed(3),+(z0+.55).toFixed(3),+Math.max(1.3,(n-1)*1.15+1.3).toFixed(2)]);st.near=z0+.2;ng.forEach(p=>{p.noContact=true})}
  const tien=o.tien??(!TALL&&!o.ban&&n<3&&!o.dat&&!may&&(co==='toàn'||((co==='hai'||co==='trung')&&k%2===0)));
  if(tien&&co!=='vật'&&co!=='cảnh'){const f=.62,hh=D*(1-f)*TG(fov),yl=py+(cy-py)*(1-f),kind=typeof tien==='string'?tien:goc.tien||'plant',sd=-s,xe=px+(cx-px)*(1-f)+sd*hh*1.78*.9*RG;   // vật mờ ở góc khung, sát máy
    st.props.push(kind==='la'?['la',..._r([xe,yl-hh*.78,z0+D*f]),+(hh*.75).toFixed(3)]:['plant',..._r([xe,yl-hh*1.25,z0+D*f]),+(hh*1.25).toFixed(3)]);st.near=st.near??+(z0+.45).toFixed(3)}
  if(co==='qua vai'){const p=ng[0],f=TALL?.42:.3,hh=D*(1-f)*TG(fov);p.x=px+(cx-px)*(1-f)-s*hh*1.78*(TALL?.92:.8+Math.max(0,p.h/ng[1].h-1)*.45);p.z=z0+D*f;p.y=py+(cy-py)*(1-f)+hh*(TALL?.12:.42)-p.kt.top;p.back=true;p.noContact=true;p.blur=5;p.huong=0;st.cast=st.cast.slice(1)}
  st.co=co;const thu=ng.slice().sort((a,b)=>a.z-b.z);
  /* mắt nhìn đâu: {nhin:'me'|'tên đồ'|'máy'|[x,y]}; không ghi thì nhìn người đang nói, người đang nói nhìn người nghe, một mình thì nhìn về phía người vừa ở đây */
  const matCao=p=>(p.y||0)+(p.tall||0)*p.h/690+p.h*.62;
  const nhinDau=(p,n,t)=>{if(Array.isArray(n))return n;if(n==='máy')return[0,0];const who=(SCENES[SHOT.id]||{}).who,ng2=id=>ng.find(q=>q.id===id&&q!==p),dg=e=>{const r=e[3]&&e[3].roi?e[3].roi(t):{};return[cx+(e[1]||0)+(r.dx||0),((e[3]||{}).y||0)+(r.dy||0)+((e[3]||{}).h||DO[e[0]].m||.4)*.6]};
    let T=null;const q=(n&&ng2(n))||(!n&&(ng2(who)||ng.filter(e=>e!==p&&!e.back).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0]))||(co==='qua vai'&&!p.back&&ng[0]);const e=(o.dat||[]).find(e=>n?e[0]===n:!q&&SINHVAT.has(e[0]));
    if(q)T=[q.x,co==='qua vai'?matCao({...q,y:0}):matCao(q)];else if(e)T=dg(e);
    if(T){const dx=T[0]-p.x,dy=T[1]-matCao(p),D=Math.max(.5,Math.hypot(dx,dy));return[clamp(dx/D*1.1,-1,1),clamp(-dy/D*1.2,-1,1)]}
    const b=doi(p.id),sg=Math.sign(p.huong||1);return[sg*.65,b?clamp((p.h-b.h)*.9,-.7,.7):0]};
  /* đồ đặt trong cảnh: [tên, dx so với tâm khung, z, {y,h,lat,rot,truoc,...}]; xếp trước sau theo z */
  const dat=(o.dat||[]).map(([ten,dx,z,q={}])=>{if(!DO[ten])throw new Error(`không có đồ "${ten}"; có: ${Object.keys(DO).join(', ')}`);return{ten,x:cx+(dx||0),z:z0+(z||0),...q}});
  const veDo=(v,q,t)=>{const D0=DO[q.ten],roi=q.roi?q.roi(t):{},[x,y,u]=v.at(q.x+(roi.dx||0),(q.y||0)+(roi.dy||0),q.z),k=(q.h||D0.m)*u/D0.cu;if(!q.y&&!roi.dy&&q.bong!==0){g.save();g.translate(x,y);g.rotate(-(v.roll||0));g.scale(1,.13);const w=(q.h||D0.m)*u*(q.bongr||.55),r=g.createRadialGradient(0,0,0,0,0,w);r.addColorStop(0,'rgba(35,5,70,.42)');r.addColorStop(1,'rgba(35,5,70,0)');g.fillStyle=r;g.beginPath();g.arc(0,0,w,0,TAU);g.fill();g.restore()}
    g.save();const loc=[o.bac&&!q.mau&&LOC_BAC(o.bac),q.mo&&`blur(${q.mo}px)`].filter(Boolean).join(' ');if(loc)g.filter=loc;g.translate(x,y);g.rotate((q.rot||0)+(roi.rot||0)-(v.roll||0));g.scale(k*(q.lat?-1:1),k);g.beginPath();const li=v.light.puppet;D0.ve(q,q.im?0:t);g.restore()};
  const ve=(t,d)=>{const di=lai(o.may3||o.mq,t,d,{co,V,s,k,mat:ng.map(p=>p.ds.at(-1).expr),o}),v=stage(ten,st,di),w=(window.WORDS||{})[SHOT.id]||[];if(o.bac){const k=+o.bac;g.save();g.globalCompositeOperation='saturation';g.globalAlpha=.92*k;g.fillStyle='#808080';g.fillRect(-900,-1100,3720,3600);g.globalCompositeOperation='screen';g.globalAlpha=.2*k;g.fillStyle='#fff';g.fillRect(-900,-1100,3720,3600);g.restore()}
    if(o.sau){g.beginPath();o.sau(v,t,d)}
    const lop=[...thu.map(p=>({p,z:p.z})),...dat.map(q=>({q,z:q.z}))].sort((a,b)=>a.z-b.z);let con=thu.length;
    for(const{p,q:qq}of lop){if(qq){veDo(v,qq,t);continue}con--;const N=p.ds.length,moc=[];let last=-1;p.ds.forEach((b,i)=>{let a=i?(b.chu&&w[b.chu-1]?w[b.chu-1][0]:d*(i/N)*.92):0;if(i&&a<last+.3)a=last+.3;last=a;moc.push([a,{expr:b.expr,arms:_tay(b.arms,b.turn??p.huong),turn:b.turn??p.huong,tilt:(p.tilt||0)+(i%2?.05:-.03)*s}])});
      if(N===1&&d>1)moc.push([d*.5,{turn:(p.ds[0].turn??p.huong)*.4+(p.huong>0?-.12:.12),tilt:.06*s}]);   // không để ai đứng im
      const u=p.vao?1-ease(t/(d*.55)):0,mo=p.back&&co==='qua vai',{ds,kt,nhip,huong,vao,tuQuay,nhin,di:_di,...r}=p;r.nhin=nhinDau(p,nhin,t);
      if(o.bac&&!p.mau)r.bac=o.bac;
      const tt=p.dong?0:t;   // {dong:true}: người bị đứng yên giữa thời gian dừng, không chớp mắt, không mấp máy
      /* di:[dx, dz, từ giây, đến giây, {chay:1}]: đi thật từ chỗ đứng tới chỗ mới, bước chân khớp quãng đường nên không trượt */
      let ox=0,oz=0,buoc={};if(p.di&&!p.dong){const[dx,dz,s0=0,s1=d,q={}]=p.di,L=Math.hypot(dx,dz)||.01,h=clamp((tt-s0)/Math.max(.1,s1-s0)),e=h*h*(3-2*h)*.35+h*.65,sai=q.chay?2.1:1.6;ox=dx*e;oz=dz*e;if(h>0&&h<1)buoc={walk:L*e/(80*sai*p.h/690)*Math.PI+.4,sai,turn:Math.abs(dx)>.25*L?Math.sign(dx)*(q.chay?.8:.65):p.huong*.5,rot:Math.sign(dx)*(q.chay?.16:.05)*Math.min(1,Math.abs(dx)/L*1.4),giuTay:q.giuTay||p.item&&[0,1],...(dz<-.4*L?{back:true}:{})};else if(h>=1&&dz<-.4*L)buoc={back:true}}
      act(v,[p.x+(vao||0)*u*2.4+ox,p.z+oz,p.y||0],{...r,t:tt,seed:p.id.length*.37,...beats(tt,moc),...(p.dong?{id:undefined}:{}),...(u>0&&!p.dong?{walk:t*9,turn:-Math.sign(vao)*.8}:{}),...(p.chay&&!p.dong?{walk:t*17+.4,sai:2.1,turn:p.chay*.75,rot:p.chay*.17}:{}),...buoc,...(p.keo&&!p.dong?{rot:(p.rot||0)*(1+.16*Math.sin(t*5))}:{}),dungHinh:p.dong,...(p.run?{rot:(p.rot||0)+Math.sin(t*40)*.012}:{}),...(p.khoc?{squash:1+.02*Math.sin(t*11)}:{}),/* chay: 1 sang phải, -1 sang trái */...(mo?{tilt:.03*Math.sin(t*1.7)}:{})});if(o.ban&&!con)v.front()}
    if(!o.ban)v.front();
    if(co==='vật'){if(!ITEM[o.vat])throw new Error(`không có đồ vật "${o.vat}"; có: ${Object.keys(ITEM).join(', ')}`);const e=1+.05*ease(t/Math.max(d,.6)),nh=Math.sin(t*2)*.03;g.save();g.translate(960,560+Math.sin(t*2.2)*8);g.rotate(nh-.05*s);g.scale((o.vatCo||5.2)*e,(o.vatCo||5.2)*e);g.shadowColor='rgba(30,0,70,.45)';g.shadowBlur=40;g.shadowOffsetY=30;g.beginPath();ITEM[o.vat](o.chu,t,1);g.restore()}
    if(o.them){g.beginPath();o.them(v,t,d)}};
  // dấu vân tay cho --changed: hàm nào cũng cùng mã nguồn nên phải ghi cả tham số
  ve.toString=()=>JSON.stringify([ten,co,st,ng,o])+String(o.them||'');ve.canh={ten,co:co==='cảnh'?`cảnh ${Math.round(V*2)/2}${o.may||''}`:co,ids,nhan:[...(o.vat?[o.vat]:[]),...dat.map(q=>q.ten),...ng.filter(p=>p.item).map(p=>p.item),...ng.filter(p=>p.dang).map(p=>'~'+p.dang),...ng.filter(p=>p.chay||p.di&&(p.di[4]||{}).chay).map(()=>'~chạy'),...ng.filter(p=>p.di).map(()=>'~đi'),...(o.co||[]),...(SETS[ten.replace(/ đêm$/,'')]||{}).nhan||[]],don:ng.length===1&&!dat.length&&!ng[0].dang&&!ng[0].item&&!ng[0].chay&&!ng[0].vao&&!ng[0].di&&!ng[0].walk&&!o.them,gan:co==='cảnh'&&V<=1.85&&!!(ng.length||dat.length),nhip:Math.max(0,...ng.map(p=>p.ds.length)),mat:ng.map(p=>p.ds[0].expr).join(),V:co==='toàn'?Math.max(3,V):V,mats:ng.flatMap(p=>p.ds.map(q=>q.expr)),tays:ng.flatMap(p=>p.ds.map(q=>String(q.arms)))};return ve
}
