/* Máy quay thật trong nền đã vẽ sẵn: nền có kèm độ sâu, nên máy tiến, lùi, lượn, lên cao mà gần xa trôi khác nhau (thị sai) như phim.
   stage(tên,o,di)   di={x,y,z,lx,ly,roll}: máy dời bao nhiêu (tỉ lệ theo khoảng cách tới nhân vật), lx ly dời điểm nhìn. Nền không vẽ lại. */
const ZG=TALL?[180,320]:[320,180];let RW=null,RWs=null;
/* độ sâu từng ô lưới, lấy chỗ gần nhất trong ô để mép đồ vật không bị kéo giãn */
function doSau(sc,cam,solid){const an=[];sc.traverse(m=>{if(m.isMesh&&!solid.includes(m)&&m.visible){m.visible=false;an.push(m)}});const bg=sc.background,fog=sc.fog;sc.background=null;sc.fog=null;R3.setClearColor(0,1);R3.shadowMap.enabled=false;
  sc.overrideMaterial=new THREE.ShaderMaterial({vertexShader:'varying float z;void main(){vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'varying float z;void main(){float w=clamp(.25/z,0.,.999)*255.;gl_FragColor=vec4(floor(w)/255.,fract(w),0.,1.);}'});
  const c=cam.clone();c.setViewOffset(1920,1080,-PX,-PY,VW,VH);R3.render(sc,c);const gl=R3.getContext(),px=new Uint8Array(PW*PH*4);gl.readPixels(0,0,PW,PH,gl.RGBA,gl.UNSIGNED_BYTE,px);sc.overrideMaterial.dispose();sc.overrideMaterial=null;sc.background=bg;sc.fog=fog;R3.shadowMap.enabled=true;for(const m of an)m.visible=true;
  const[gx,gy]=ZG,o=document.createElement('canvas');o.width=gx+1;o.height=gy+1;const q=o.getContext('2d'),im=q.createImageData(gx+1,gy+1),rx=PW/gx,ry=PH/gy;
  for(let j=0;j<=gy;j++)for(let i=0;i<=gx;i++){let w=0;for(let y=Math.max(0,Math.round((j-1)*ry));y<Math.min(PH,(j+1)*ry);y+=2)for(let x=Math.max(0,Math.round((i-1)*rx));x<Math.min(PW,(i+1)*rx);x+=2){const k=((PH-1-y)*PW+x)*4,v=px[k]*256+px[k+1];if(v>w)w=v}
    const k=(j*(gx+1)+i)*4;im.data[k]=w>>8;im.data[k+1]=w&255;im.data[k+3]=255}q.putImageData(im,0,0);return o}
function luoi(plate,cam){const[gx,gy]=ZG,d=plate.z.getContext('2d').getImageData(0,0,gx+1,gy+1).data,P=new Float32Array((gx+1)*(gy+1)*3),U=new Float32Array((gx+1)*(gy+1)*2),I=[],T=Math.tan(cam.fov*Math.PI/360),v=new THREE.Vector3();
  for(let j=0;j<=gy;j++)for(let i=0;i<=gx;i++){const k=j*(gx+1)+i,w=(d[k*4]*256+d[k*4+1])/65280,z=w>0.002?.25/w:120,ex=i===0?-500:i===gx?500:0,ey=j===0?-400:j===gy?400:0,X=i/gx*VW-PX+ex,Y=j/gy*VH-PY+ey;
    v.set((X/960-1)*T*16/9*z,(1-Y/540)*T*z,-z).applyMatrix4(cam.matrixWorld);P.set([v.x,v.y,v.z],k*3);U.set([i/gx,1-j/gy],k*2);if(i<gx&&j<gy)I.push(k,k+gx+1,k+1,k+1,k+gx+1,k+gx+2)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('uv',new THREE.BufferAttribute(U,2));geo.setIndex(I);
  return[plate,...plate.fronts||[]].map(c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.premultiplyAlpha=true;
    const m=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:{m:{value:t}},side:THREE.DoubleSide,blending:THREE.NoBlending,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D m;varying vec2 u;void main(){gl_FragColor=texture2D(m,u);}'}));m.frustumCulled=false;return m})}
function veNen(plate,cam0,cam,i=0){   // i=0 nền, i>0 lớp trước
  if(!RW){RW=new THREE.WebGLRenderer({antialias:false,alpha:true,preserveDrawingBuffer:true});RW.setPixelRatio(1);RW.setSize(VW,VH,false);RW.setClearColor(0,0);RWs=new THREE.Scene()}
  if(!plate.luoi)plate.luoi=luoi(plate,cam0);const m=plate.luoi[i];if(!m)return;RWs.children.length=0;RWs.add(m);const c=cam.clone();c.near=.02;c.setViewOffset(1920,1080,-PX,-PY,VW,VH);RW.render(RWs,c);g.drawImage(RW.domElement,-PX,-PY,VW,VH)}
function boNen(p){for(const m of p.luoi||[]){m.geometry.dispose();m.material.uniforms.m.value.dispose();m.material.dispose()}p.luoi=null}

/* ---------- ánh sáng trên nhân vật: màu lấy từ chính chỗ họ đứng, mảng tối mềm phía khuất sáng, viền sáng, chân tối dần ---------- */
const _cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},NB2=_cv(cv.width,cv.height),NG=NB2.getContext('2d'),NS=_cv(Math.ceil(cv.width/4),Math.ceil(cv.height/4)),SG=NS.getContext('2d'),NT=_cv(NS.width,NS.height),TG2=NT.getContext('2d');
function mauNen(pl,x,y,w,h){if(!pl||!pl.width)return null;if(!pl.nho){const c=_cv(48,27),q=c.getContext('2d',{willReadFrequently:true});q.drawImage(pl,0,0,48,27);pl.nho=q.getImageData(0,0,48,27).data}const r=[0,0,0];let n=0;
  for(const a of[-1,-.6,.6,1])for(const b of[.15,.4,.65,.9]){const i=Math.round(clamp((x+a*w+PX)/VW)*47),j=Math.round(clamp((y-b*h+PY)/VH)*26),k=(j*48+i)*4;for(let c=0;c<3;c++)r[c]+=pl.nho[k+c];n++}return r.map(v=>v/n)}
function nhuom(M,x,y,s,o,li){const p=M.transformPoint(new DOMPoint(x,y)),S=s*M.a,ng=Math.abs(o.rot||0)>.5?620:0,x0=Math.max(0,Math.floor((p.x-(430+ng)*S)/4)*4),y0=Math.max(0,Math.floor((p.y-(800+(o.tall||0)+(o.nay||0))*S)/4)*4),x1=Math.min(LAYER.width,Math.ceil((p.x+(430+ng)*S)/4)*4),y1=Math.min(LAYER.height,Math.ceil((p.y+(90+ng)*S)/4)*4),w=x1-x0,h=y1-y0;if(w<8||h<8)return;
  const w4=w/4,h4=h/4,d=li.dir||1,dem=li.dir===-1&&li.shade,bong=(mau,dx,dy,bl,q)=>{q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.filter='none';q.clearRect(0,0,w4+8,h4+8);q.drawImage(NS,0,0,w4,h4,0,0,w4,h4);q.globalCompositeOperation='source-in';q.fillStyle=mau;q.fillRect(0,0,w4,h4);q.globalCompositeOperation='destination-out';if(bl>.6)q.filter=`blur(${bl.toFixed(1)}px)`;q.drawImage(NS,0,0,w4,h4,dx,dy,w4,h4);q.filter='none'};
  NG.clearRect(x0,y0,w,h);NG.drawImage(LAYER,x0,y0,w,h,x0,y0,w,h);SG.clearRect(0,0,w4+8,h4+8);SG.drawImage(LAYER,x0,y0,w,h,0,0,w4,h4);
  LG.globalAlpha=1;LG.globalCompositeOperation='multiply';
  const c=mauNen(o.nen,x,y,190*s,640*s);if(c&&o.monen!==0){const m=Math.max(...c,1),l=(c[0]*.3+c[1]*.59+c[2]*.11)/255,k=BANG?(dem?.04:.1):dem?.13:.15,f=lerp(.93,1.03,clamp(l*1.6));LG.fillStyle=`rgb(${c.map(v=>Math.round(Math.min(255,255*f*lerp(1,v/m,k)))).join()})`;LG.fillRect(x0,y0,w,h)}   // màu môi trường hắt lên người
  if(li.wash&&(!BANG||/70,90,190/.test(li.wash))){LG.globalCompositeOperation='source-over';LG.fillStyle=li.wash;LG.globalAlpha=.16;LG.fillRect(x0,y0,w,h);LG.globalAlpha=1;LG.globalCompositeOperation='multiply'}
  const u=S/4;bong(BANG?(dem?BANG.bongDem:BANG.bong):dem?'#9482dc':'#b39ad6',d*46*u,-20*u,20*u,TG2);LG.globalAlpha=.62;LG.drawImage(NT,0,0,w4,h4,x0,y0,w,h);LG.globalAlpha=1;   // khối: bên khuất sáng tối dần
  const q=LG.createLinearGradient(0,p.y-330*S,0,p.y);q.addColorStop(0,'#ffffff');q.addColorStop(1,BANG?'#dccbc8':dem?'#c6b8ec':'#c2add8');LG.fillStyle=q;LG.fillRect(x0,Math.max(y0,p.y-330*S),w,h);   // xuống chân tối dần, người đứng hẳn trên sàn
  const vien=li.vien||(li.side||'rgba(255,225,160,.2)').replace(/[\d.]+\)$/,dem?'.95)':'.8)');bong(vien,-d*17*u,9*u,5*u,TG2);LG.globalCompositeOperation=dem?'color-dodge':'overlay';LG.globalAlpha=dem?(BANG?BANG.vien:.38):.7;LG.drawImage(NT,0,0,w4,h4,x0,y0,w,h);LG.globalAlpha=1;   // viền sáng phía đèn
  LG.globalCompositeOperation='destination-in';LG.drawImage(NB2,x0,y0,w,h,x0,y0,w,h);if(x0||y0||x1<LAYER.width||y1<LAYER.height){}}

/* ---------- lái máy: mỗi cú máy phải có lý do. mq: tĩnh · đẩy · kéo · lượn · lia trái · lia phải · cần lên · cần xuống · dồn · hút · cầm tay
   không ghi thì tự chọn: mặt xúc động thì tiến chậm tới, toàn cảnh thì lượn cho thấy chiều sâu, cảnh ngắn thì đứng yên ---------- */
const LAIMAY={'tĩnh':()=>null,'đẩy':u=>({z:.11*u}),'kéo':u=>({z:.11*(1-u)}),'lượn':(u,s)=>({x:s*(.075-.15*u),z:.03*u}),'lia trái':u=>({x:.05-.1*u,lx:.09-.18*u}),'lia phải':u=>({x:-.05+.1*u,lx:-.09+.18*u}),
  'cần lên':u=>({y:-.07+.15*u,z:.02}),'cần xuống':u=>({y:.09-.15*u,z:.05*u}),'dồn':(u,s,t,d)=>{const h=SHOT.hit??d*.4,q=clamp((t-h)/.2);return{z:.15*(1-(1-q)**3)+.02*u}},'hút':u=>({z:-.3*u,hut:1}),
  'cầm tay':(u,s,t)=>({x:.012*Math.sin(t*1.9)+.006*Math.sin(t*4.3+1),y:.01*Math.sin(t*2.3+2)+.005*Math.sin(t*5.1),z:.03*u,roll:.5*Math.sin(t*1.4)})};
const _XUC=new Set(['sad','cry','nghẹn','lo','lim','touched','shock','hoảng','angry','tức','khóc cười','dịu']);
function lai(mq,t,d,{co,V,s,k,mat}){if(mq&&!LAIMAY[mq])throw new Error(`không có cú máy "${mq}"; có: ${Object.keys(LAIMAY).join(', ')}`);
  if(!mq){const m={zoom_in:'đẩy',zoom_out:'kéo',pan_left:'lia trái',pan_right:'lia phải',punch:'dồn',shake:'cầm tay'}[SHOT.m];const xuc=mat.some(e=>_XUC.has(e)),rong=co==='toàn'||co==='cảnh'&&V>=3;
    if(m&&SHOT.m!=='auto')mq=m;else if(d<1.15)mq='tĩnh';else if(rong)mq=k%3===0?'cần lên':'lượn';else if(xuc&&d>1.4)mq='đẩy';else if(co==='vật')mq=d>1.6?'đẩy':'tĩnh';else if(co==='hai'||co==='nhóm'||co==='sâu'||co==='qua vai')mq=d>1.8?'lượn':'tĩnh';else mq=['tĩnh','đẩy','tĩnh','lượn'][k%4]}
  const u=clamp((t/Math.max(d,.1)-.06)/.9),e=d>2.6?ease(u)*.7+u*.3:ease(u);return LAIMAY[mq](e,s,t,d)}

/* ---------- tông màu theo cảm xúc của đoạn (mặc định theo nhạc), như bảng màu của phim: người xem cảm được trước khi hiểu ---------- */
const SAC={'vui':['#fff0b8','#ff9ac8',.2,'#6a3a90',.2],'tò mò':['#a8f0e0','#6a48d0',.2,'#2a2070',.34],'căng':['#7a98ec','#5a1a68',.3,'#120a3c',.56],'buồn':['#8fb0e8','#3a4a98',.3,'#141a50',.42,.13],'ấm':['#ffe0a0','#ff7038',.26,'#5a1a50',.32],
  'lạnh':['#a0d8ff','#2a50c0',.32,'#0a1a58',.42,.1],'ký ức':['#ffe6b0','#d08848',.42,'#5a2a10',.55,.4],'nguy':['#ff8a60','#90003a',.42,'#30001a',.7],'trắng':['#ffffff','#c0f4ff',.4,'#6a90b0',.25,.3],'mộng':['#ffc0f0','#6a70ff',.34,'#3a1a80',.4],'trong':null};
function sac(ten,t){const q=SAC[ten];if(!q)return;let[a,b,k,c,m,xam]=q;if(BANG){k*=.5;m*=.4;c=BANG.goc;xam=(xam||0)*.6}const w=cv.width,h=cv.height;g.save();
  if(xam){g.globalCompositeOperation='saturation';g.fillStyle=`rgba(128,128,128,${xam})`;g.fillRect(0,0,w,h)}
  g.globalCompositeOperation='soft-light';g.globalAlpha=k*1.6;const l=g.createLinearGradient(0,0,w*.25,h);l.addColorStop(0,a);l.addColorStop(1,b);g.fillStyle=l;g.fillRect(0,0,w,h);
  g.globalCompositeOperation='multiply';g.globalAlpha=m*(ten==='nguy'?.85+.15*Math.sin(t*5):1);const r=g.createRadialGradient(w/2,h*.46,h*.42,w/2,h*.5,Math.hypot(w,h)*.56);r.addColorStop(0,'#fff');r.addColorStop(1,c);g.fillStyle=r;g.fillRect(0,0,w,h);g.restore()}
