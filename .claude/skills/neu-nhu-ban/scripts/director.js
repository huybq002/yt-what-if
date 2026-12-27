/* Đạo diễn: canh(bối cảnh, cỡ, dàn, tùy chọn) tự đặt người, máy quay, độ nghiêng, xóa phông, tiền cảnh, nhịp tư thế.
   shot('Ai đấy?',canh('phòng ngủ','cận',{me:['open/down','shock/head']}),{who:'me'});
   cỡ:  cận · trung · hai · nhóm · toàn · qua vai · vật
   nhịp: 'mặt/tay' hoặc 'mặt/tay trái+tay phải/hướng(-1..1)'; thêm '@4:' ở đầu = đổi đúng lúc đọc chữ thứ 4, '1.2s:' = đổi ở giây 1,2 */
const VAI={
  me:{...HERO3,h:1.5},
  me_oi:{coat:'#e0607e',pants:'#4b3a7a',hair:'#7a3f1f',hairStyle:'bun',top:'apron',h:1.95,tall:60},
  bo:{coat:'#3f78c8',pants:'#3a3550',hair:'#3b2433',hairStyle:'part',top:'plaid',tie:'#7fb0ee',stache:'#3b2433',h:2.05,tall:70},
  ong:{coat:'#a86a3c',pants:'#5a5470',hair:'#d9d3e6',hairStyle:'bald',glasses:'#2a2140',stache:'#d9d3e6',gia:1,top:'vest',tie:'#fff1d6',h:1.8,tall:30},
  ba:{coat:'#8a5fc0',pants:'#5a4a70',hair:'#d9d3e6',hairStyle:'bun',glasses:'#7a3f5f',gia:1,top:'dots',tie:'#e9d5ff',h:1.72,tall:20},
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
const _lan={};const _cho={};
const CO={'cận':1,'trung':1,'hai':2,'nhóm':3,'toàn':1,'qua vai':2,'vật':0};
function _nhip(s,i){const m=/^(?:@(\d+):|([\d.]+)s:)?([^/]+)(?:\/([^/]+))?(?:\/(-?[\d.]+))?$/.exec(s);if(!m)throw new Error(`nhịp sai "${s}", mẫu đúng: 'shock/up' hoặc '@4:shock/hip+up/.5'`);
  const a=(m[4]||'down').split('+');if(!EXPR[m[3]])throw new Error(`không có mặt "${m[3]}"; có: ${Object.keys(EXPR).join(' ')}`);for(const q of a)if(!ARMS[q])throw new Error(`không có tay "${q}"; có: ${Object.keys(ARMS).join(' ')}`);
  return{chu:m[1]&&+m[1],giay:m[2]&&+m[2],expr:m[3],arms:a.length>1?a:a[0],turn:m[5]===undefined?null:+m[5]}}
const _kt=v=>{v=animeHoa(v);const s=v.h/690,H=v.tall||0,dr=!v.hair&&v.head!=='round';return{top:(H+440+1.14*(v.head==='anime'?(ANIME_CAO[v.toc]||216)+30:v.head==='hoi'?270:dr?232:v.hairStyle==='bun'?215:v.hairStyle==='spiky'||v.hairStyle==='curly'?200:v.hairStyle==='part'||v.hairStyle==='cap'?182:160))*s,cam:(H+440-165)*s}};
/* chỉ, vẫy, chống cằm viết một tên = MỘT tay, về phía nhân vật đang quay */
const _tay=(a,turn)=>typeof a==='string'&&['point','wave','chin'].includes(a)?(turn>0?[a==='chin'?'down':'hip',a]:[a,a==='chin'?'down':'hip']):a;
const _r=a=>a.map(x=>+x.toFixed(3));
function canh(ten,co,dan={},o={}){
  if(!(co in CO))throw new Error(`không có cỡ "${co}"; có: ${Object.keys(CO).join(', ')}`);
  /* cùng nơi, cùng cỡ, cùng người thì xoay vòng hai góc máy: cắt qua cắt lại như phim, nền dùng lại nên vẽ nhanh */
  const ma=[ten,co,...Object.keys(dan)].join('|'),lan=_lan[ma]=(_lan[ma]??-1)+1,k=[...ma].reduce((a,c)=>(a*31+c.charCodeAt(0))%9973,7)+lan%2,S=timSet(ten),goc=S.light.goc||{x:[0,1,-1],z:0},ids=Object.keys(dan);
  if(ids.length<CO[co])throw new Error(`cỡ "${co}" cần ít nhất ${CO[co]} người`);
  const cho=_cho[ten]=_cho[ten]||[];for(const id of ids){if(!VAI[id])throw new Error(`chưa có nhân vật "${id}"; có: ${Object.keys(VAI).join(' ')}; thêm bằng vai('${id}',{...})`);if(!cho.includes(id))cho.push(id)}
  const ng=ids.map(id=>{let q=dan[id];if(typeof q==='string')q=[q];if(Array.isArray(q))q={nhip:q};return{id,...VAI[id],...q,ds:(q.nhip||['idle/down']).map(_nhip),kt:_kt({...VAI[id],...q})}});
  const s=k%2?1:-1,z0=goc.z||0,slot=i=>goc.x[(o.goc??i)%goc.x.length],n=ng.length,TG=f=>Math.tan(f*Math.PI/360);
  let cx,V,cy,fov=38,dof,low,roll=s*[3,4,2.5][k%3];if(o.ngoi)for(const p of ng)p.ngoi??=1;if(o.ban)for(const p of ng)p.ban=1;for(const p of ng)if(p.ngoi){const q=Math.max(0,(150+(animeHoa(p).tall||0))*p.h/690-.46);p.kt.top-=q;p.kt.cam-=q}if(o.ban)for(const p of ng)if(!p.ngoi){p.y=p.y??Math.max(0,.8-((p.tall||0)+170)*p.h/690);p.kt.top+=p.y;p.kt.cam+=p.y}
  const top=Math.max(0,...ng.map(p=>p.kt.top));
  if(co==='vật'){cx=slot(0);V=1.5;cy=1.05;dof=.09;low=0;roll=s*2}
  else if(co==='cận'||co==='trung'||co==='qua vai'){const p=ng[co==='qua vai'?1:0],i=cho.indexOf(p.id);cx=slot(i);p.x=cx;p.z=z0;p.huong=(i%2?-1:1)*.5;fov=36;
    if(co==='cận'){V=(p.kt.top-p.kt.cam)/.67*(TALL?1.18:1);dof=.085;low=.08}else{const hong=window.KIEU==='phim'&&animeHoa(p).head==='anime';   // phim, dàn anime: khung trung cắt từ hông trở lên, không cắt ngang ống chân
      V=(p.kt.top-p.h*(hong?(co==='trung'?.4:.42):co==='trung'?.2:.28))/.8;dof=.06;low=.08}cy=p.kt.top+.16*V-V/2;cx+=p.huong*V*.2*RG}
  else{const big=Math.max(...ng.map(p=>p.h))/1.5,kh=(co==='nhóm'?.92:1.12)*(n>2?.95:1)*big;cx=slot(0);ng.forEach((p,i)=>{p.x=p.x??cx+(i-(n-1)/2)*kh;p.z=p.z??z0-(n>2&&i%2?.35:0);p.huong=n<2?s*.25:i<(n-1)/2?.9:i>(n-1)/2?-.9:0});
    const W=(n-1)*kh+1.5*big;if(co==='toàn'){V=Math.max((top+.12)/.7,W/(1.2*RG));cy=V/2-.13*V;fov=40;dof=.028;low=.03;roll*=.7}else{const min=Math.min(...ng.map(p=>p.h)),rong=W/(1.55*RG);dof=.042;low=.07;
      if(window.KIEU==='phim'&&ng.every(p=>animeHoa(p).head==='anime')){const nua=(top-.42*min)/.8;   // hoặc cắt từ hông, hoặc thấy cả giày: không lưng chừng
        if(rong<=nua*1.08){V=Math.max(nua,rong);cy=top+.12*V-V/2}else{V=Math.max(rong,top*1.16);cy=V/2-.1*V;low=.03}}
      else{V=Math.max((top-(o.ban?.5:.12*min))/.8,rong);cy=V>top*1.12?V/2-.1*V:top+.12*V-V/2}}}
  // đo hình chiếu: đầu ai cũng phải nằm trong khung, nếu không thì lùi máy
  let D,py,px;const chieu=(x,y,z)=>{const N=q=>{const l=Math.hypot(...q);return q.map(e=>e/l)},X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],f=N([cx-px,cy-py,-D]),r=N(X(f,[0,1,0])),u=X(r,f),q=[x-px,y-py,z-z0-D],w=dt(q,f),k=540/TG(fov)/w,a=roll*Math.PI/180,X0=dt(q,r)*k,Y0=-dt(q,u)*k;return[960+X0*Math.cos(a)-Math.abs(Y0*Math.sin(a)),540+Y0*Math.cos(a)-Math.abs(X0*Math.sin(a)),540/TG(fov)/w]};
  for(let i=0;;i++){D=V/2/TG(fov);py=Math.max(.32,cy-low*D);px=cx+s*.1*D;if(i>14||co==='vật'||co==='cận'||co==='qua vai')break;
    const xau=Math.min(...ng.map(p=>chieu(p.x,p.kt.top,p.z)[1])),le=Math.max(...ng.map(p=>{const q=chieu(p.x,p.kt.top*.7,p.z);return Math.abs(q[0]-960)+q[2]*p.h*.27}));if(xau>=(TALL?-200:90)&&le<=960*RG-20)break;if(xau<(TALL?-200:90)){cy+=V*.02;V*=1.035}else V*=1.05}
  const st={...goc.o,...o.dung,pos:_r([px,py,z0+D]),look:_r([cx,cy,z0]),fov,dof,roll:+roll.toFixed(1),props:[...(goc.o&&goc.o.props||[]),...(o.do||[])],cast:ng.filter(p=>p.x!==undefined&&!o.ban).map(p=>_r([p.x,p.z,p.h]))};
  if(o.ban){st.props.push(['table',+cx.toFixed(3),+(z0+.55).toFixed(3),+Math.max(1.3,(n-1)*1.15+1.3).toFixed(2),...(goc.mauBan||o.ngoi?[goc.mauBan||null]:[]),...(o.ngoi?[.56]:[])]);st.near=z0+.2;ng.forEach(p=>{p.noContact=true})}
  const tien=o.tien??(!TALL&&!o.ban&&n<3&&(co==='toàn'||((co==='hai'||co==='trung')&&k%2===0)));
  if(tien&&co!=='vật'){const f=.62,hh=D*(1-f)*TG(fov),yl=py+(cy-py)*(1-f),kind=typeof tien==='string'?tien:goc.tien||'plant',sd=-s,xe=px+(cx-px)*(1-f)+sd*hh*1.78*.9*RG;   // vật mờ ở góc khung, sát máy
    st.props.push(kind==='la'?['la',..._r([xe,yl-hh*.78,z0+D*f]),+(hh*.75).toFixed(3)]:['plant',..._r([xe,yl-hh*1.25,z0+D*f]),+(hh*1.25).toFixed(3)]);st.near=st.near??+(z0+.45).toFixed(3)}
  if(co==='qua vai'){const p=ng[0],f=TALL?.42:.3,hh=D*(1-f)*TG(fov);p.x=px+(cx-px)*(1-f)-s*hh*1.78*(TALL?.92:.8+Math.max(0,p.h/ng[1].h-1)*.45);p.z=z0+D*f;p.y=py+(cy-py)*(1-f)+hh*(TALL?.12:.42)-p.kt.top;p.back=true;p.noContact=true;p.blur=5;p.huong=0;st.cast=st.cast.slice(1)}
  if(window.KIEU==='phim')st.roll=o.nghieng||0;   // kiểu phim: máy thẳng, chỉ nghiêng khi cố ý {nghieng:4}
  st.co=co;const thu=ng.slice().sort((a,b)=>a.z-b.z);
  const ve=(t,d)=>{const v=stage(ten,st),w=(window.WORDS||{})[SHOT.id]||[];
    for(const p of thu){const N=p.ds.length,moc=[];let last=-1;p.ds.forEach((b,i)=>{let a=i?(b.giay?b.giay:b.chu&&w[b.chu-1]?w[b.chu-1][0]:d*(i/N)*.92):0;if(i&&a<last+.3)a=last+.3;last=a;moc.push([a,{expr:b.expr,arms:_tay(b.arms,b.turn??p.huong),turn:b.turn??p.huong,tilt:(p.tilt||0)+(i%2?.05:-.03)*s}])});
      if(N===1&&d>1)moc.push([d*.5,{turn:(p.ds[0].turn??p.huong)*.85,tilt:.06*s}]);   // không để ai đứng im
      const u=p.vao?1-ease(t/(d*.55)):0,mo=p.back&&co==='qua vai',{ds,kt,nhip,huong,vao,...r}=p;
      act(v,[p.x+(vao||0)*u*2.4,p.z,p.y||0],{...r,t:t,seed:p.id.length*.37,...beats(t,moc),...(u>0?{walk:t*9,turn:-Math.sign(vao)*.8}:{}),...(mo?{tilt:.03*Math.sin(t*1.7)}:{})});if(o.ban&&p===thu.at(-1))v.front()}
    if(!o.ban)v.front();
    if(co==='vật'){if(!ITEM[o.vat])throw new Error(`không có đồ vật "${o.vat}"; có: ${Object.keys(ITEM).join(', ')}`);const e=1+.35*Math.exp(-8*t)*Math.cos(20*t),nh=Math.sin(t*2)*.03;g.save();g.translate(960,560+Math.sin(t*2.2)*8);g.rotate(nh-.05*s);g.scale(5.2*e,5.2*e);g.shadowColor='rgba(30,0,70,.45)';g.shadowBlur=40;g.shadowOffsetY=30;g.beginPath();ITEM[o.vat](o.chu,t,1);g.restore()}
    v.nguoi=thu.map(p=>({id:p.id,dau:v.at(p.x,p.kt.top+(o.ban?0:p.y||0)-.27*p.h,p.z),chan:v.at(p.x,p.y||0,p.z)}));   // chỗ đứng trên khung hình [x,y,điểm mỗi mét], cho hiệu ứng bám theo người
    if(o.them){g.beginPath();o.them(v,t,d)}};
  // dấu vân tay cho --changed: hàm nào cũng cùng mã nguồn nên phải ghi cả tham số
  ve.toString=()=>JSON.stringify([ten,co,st,ng,o])+String(o.them||'');ve.canh={ten,co,ids,nhip:Math.max(0,...ng.map(p=>p.ds.length)),mat:ng.map(p=>p.ds[0].expr).join()};return ve
}

/* QUAY: cảnh tự đặt máy và người, khi canh() không làm được (chạy, bay, ngồi, nhìn từ ngoài). Vẫn được soát như canh().
   QUAY('phố','toàn',{may:[[0,1.4,7],[0,1.1,0],40,.03],ng:[['me',-1,.5,['shock/up','1s:doubt/hip/.4'],{sit:1,y:.1,di:(t,d)=>({x:t*2,walk:t*9})}]],
     near:1, props:[], dung:{}, truoc:(v,t,d)=>{}, them:(v,t,d)=>{}, mau:'xưa'|'lạnh'})      truoc = vẽ sau lưng người, them = vẽ trước */
function mauXua(k){g.save();g.globalCompositeOperation='color';fillAll(k==='lạnh'?'rgba(120,140,190,.62)':'rgba(232,160,70,.5)');g.globalCompositeOperation='source-over';const q=g.createRadialGradient(960,540,520,960,540,1200);q.addColorStop(0,'rgba(255,240,210,0)');q.addColorStop(1,k==='lạnh'?'rgba(225,232,250,.75)':'rgba(255,232,190,.8)');fillAll(q);g.restore()}
function QUAY(ten,co,o){const[pos,look,fov=38,dof=.04]=o.may,ng=(o.ng||[]).map(([id,x,z,nhip,ex={}])=>{if(!VAI[id])throw new Error(`chưa có nhân vật "${id}"`);return{id,x,z,ds:[].concat(nhip||'idle/down').map(_nhip),ex}});
  const st={...o.dung,pos,look,fov,dof,roll:o.nghieng||0,props:o.props||[],cast:ng.filter(p=>!p.ex.bay&&!p.ex.back).map(p=>[p.x,p.z,p.ex.h||VAI[p.id].h]),...(o.near!==undefined&&{near:o.near})};
  const f=(t,d)=>{const v=stage(ten,st),w=(window.WORDS||{})[SHOT.id]||[];if(o.truoc){g.save();g.beginPath();o.truoc(v,t,d);g.restore()}
    for(const p of ng){let last=0;const kia=ng.filter(q=>q!==p&&Math.abs(q.x-p.x)>.3&&Math.abs(q.x-p.x)<3.2).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0],nhin=kia?Math.sign(kia.x-p.x)*.8:0;const N=p.ds.length,mo=p.ds.map((b,i)=>{let a=i?(b.giay?b.giay:b.chu&&w[b.chu-1]?w[b.chu-1][0]:d*(i/N)*.92):0;if(i&&a<last+.2)a=last+.2;last=a;return[a,{expr:b.expr,arms:_tay(b.arms,b.turn??0),turn:b.turn??nhin}]}),{di,y=0,bay,...ex}=p.ex,q=di?di(t,d):{},{x=0,z=0,y:qy=0,...r}=q;
      if(!q.an)act(v,[p.x+x,p.z+z,y+qy],{...VAI[p.id],id:p.id,t,seed:p.id.length*.37,noContact:!!bay,...beats(t,mo),...ex,...r})}
    if(o.near!==undefined)v.front();if(o.them){g.save();g.beginPath();o.them(v,t,d);g.restore()}if(o.mau)mauXua(o.mau)};
  f.canh={ten,co,ids:ng.map(p=>p.id),nhip:Math.max(2,...ng.map(p=>p.ds.length)),mat:ng.map(p=>p.ds[0].expr).join()};const src=JSON.stringify([ten,co,o],(k,v)=>typeof v==='function'?String(v):v);f.toString=()=>src;return f}
/* VATTO: cận một vật hoặc bàn tay trên nền xóa phông; ve(t,d,v) vẽ quanh gốc (0,0) = giữa khung 1920x1080 */
function VATTO(ten,ve,o={}){const f=(t,d)=>{const v=stage(ten,{pos:o.pos||[0,1.3,2.6],look:o.look||[0,.9,0],fov:36,dof:.12,roll:0,...o.dung});v.front();g.save();g.translate(960,540);g.beginPath();ve(t,d,v);g.restore();if(o.mau)mauXua(o.mau)};f.canh={ten,co:'vật',ids:[],nhip:2,mat:''};const src=ten+String(ve)+JSON.stringify(o);f.toString=()=>src;return f}
/* bàn tay cận cảnh có tay áo: kieu relax fist open point; goc = hướng ngón tay (0 = sang phải) */
function tayCan(x,y,goc,kieu,id,k=3.2,sd=1){const o=animeHoa({...VAI[id]}),da=o.skin||'#ffd9bd',ao=o.tayAo||o.coat;hand(x,y,goc,kieu,da,sd,1,k);g.save();g.translate(x,y);g.rotate(goc);const w=21*k;g.beginPath();g.moveTo(-15*k,-w*.82);g.lineTo(-420*k,-w*1.5);g.lineTo(-420*k,w*1.5);g.lineTo(-15*k,w*.82);g.closePath();g.fillStyle=ao;g.fill();ink(13);g.beginPath();g.moveTo(-70*k,w*.35);g.lineTo(-420*k,w*.7);g.lineTo(-420*k,w*1.4);g.lineTo(-70*k,w*.85);g.closePath();g.fillStyle='rgba(40,8,80,.18)';g.fill();g.beginPath();g.roundRect(-27*k,-w*.95,13*k,w*1.9,5*k);g.fillStyle=o.top==='bomber'?o.coat:'#fff';g.fill();ink(12);g.restore();hand(x,y,goc,kieu,da,sd,0,k)}
