// TEXTURAS: herramientas para generar texturas procedurales de alta resolución, suaves y con relieve.
// Las recetas de cada nivel están en su archivo (level0.js, level1.js...). Uso: const {mk,tex,fbm,mul,grain,blob,gray}=BK.tx;
BK.tx=(()=>{
const prng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mk=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c};
const tex=(c,rx=1,ry=1)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=BK.aniso||4;t.encoding=THREE.sRGBEncoding;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;return t};
// Ruido de valor sin costuras (tileable): g celdas de ancho
function noise(w,h,g,seed){const r=prng(seed),gx=g,gy=Math.max(1,Math.round(g*h/w)),L=new Float32Array(gx*gy),o=new Float32Array(w*h);for(let i=0;i<L.length;i++)L[i]=r();
 for(let y=0;y<h;y++){const fy=y/h*gy,y0=fy|0,ty=fy-y0,sy=ty*ty*(3-2*ty),ya=y0%gy,yb=(y0+1)%gy;
  for(let x=0;x<w;x++){const fx=x/w*gx,x0=fx|0,tx=fx-x0,sx=tx*tx*(3-2*tx),xa=x0%gx,xb=(x0+1)%gx,a=L[ya*gx+xa],b=L[ya*gx+xb],c=L[yb*gx+xa],d=L[yb*gx+xb];o[y*w+x]=a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy}}return o}
function fbm(w,h,seed,gs=[4,8,16,32],ws=[.5,.28,.15,.07]){const o=new Float32Array(w*h);gs.forEach((g,i)=>{const n=noise(w,h,g,seed+i*77);for(let k=0;k<o.length;k++)o[k]+=n[k]*ws[i]});return o}
function mul(x,w,h,arr,amt){const im=x.getImageData(0,0,w,h),d=im.data;for(let i=0,p=0;i<d.length;i+=4,p++){const f=1+(arr[p]-.5)*amt;d[i]*=f;d[i+1]*=f;d[i+2]*=f}x.putImageData(im,0,0)}
function mulF(x,w,h,f,amt){const im=x.getImageData(0,0,w,h),d=im.data;for(let i=0,p=0;i<d.length;i+=4,p++){const k=1+(f(p%w,p/w|0)-.5)*amt;d[i]*=k;d[i+1]*=k;d[i+2]*=k}x.putImageData(im,0,0)}
function grain(x,w,h,amt,seed=1){const r=prng(seed),im=x.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){const n=(r()-.5)*amt;d[i]+=n;d[i+1]+=n;d[i+2]+=n}x.putImageData(im,0,0)}
// Mancha difusa que continúa por el borde opuesto (la textura se repite sin costuras)
function blob(x,w,h,cx,cy,r,col,a){for(const dx of[-w,0,w])for(const dy of[-h,0,h]){const g=x.createRadialGradient(cx+dx,cy+dy,0,cx+dx,cy+dy,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(cx+dx-r,cy+dy-r,r*2,r*2)}}
// Mapa de relieve (bump) a partir de la propia textura
const gray=c=>mk(c.width,c.height,(x,w,h)=>{x.drawImage(c,0,0);const im=x.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){d[i]=d[i+1]=d[i+2]=d[i]*.3+d[i+1]*.59+d[i+2]*.11}x.putImageData(im,0,0)});
return{prng,mk,tex,noise,fbm,mul,mulF,grain,blob,gray,canvas:(w,h,fn)=>tex(mk(w,h,fn))}})();

// Texturas limpias: patrón nítido, muy poco ruido; el relieve (bump) sale solo del patrón, sin grano.
BK.tx.office=(o={})=>{const{mk,tex,fbm,mul,mulF,grain,blob,gray,prng}=BK.tx,F=BK.low?512:2048,WD=BK.low?512:1024,HD=BK.low?1024:2048,CD=BK.low?512:1024,c={wall:'#d6cb78',floor:'#bba95c',ceil:'#e0dbbd',mold:0,peel:0,frost:0,...o};
 // Papel pintado: franjas con relieve suave y motivo floral tono sobre tono
 const wb=mk(512,1024,(x,w,h)=>{x.fillStyle=c.wall;x.fillRect(0,0,w,h);
  for(let i=0;i<w;i+=64){const g=x.createLinearGradient(i,0,i+64,0);g.addColorStop(0,'rgba(255,252,190,.0)');g.addColorStop(.25,'rgba(255,252,190,.22)');g.addColorStop(.5,'rgba(255,252,190,.0)');g.addColorStop(.52,'rgba(90,82,30,.16)');g.addColorStop(.56,'rgba(90,82,30,0)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(i,0,64,h)}
  const petal=(cx,cy,a,l,wd)=>{x.save();x.translate(cx,cy);x.rotate(a);x.beginPath();x.ellipse(0,-l/2,wd,l/2,0,0,6.3);x.fill();x.stroke();x.restore()};
  x.strokeStyle='rgba(120,126,58,.55)';x.fillStyle='rgba(150,154,74,.28)';x.lineWidth=1.6;
  for(let row=0,yy=50;yy<h-130;yy+=100,row++)for(let xx=32+(row&1)*32;xx<w+32;xx+=64){
   petal(xx,yy,0,20,5);petal(xx,yy,Math.PI,20,5);petal(xx,yy,Math.PI/2,15,4);petal(xx,yy,-Math.PI/2,15,4);
   x.beginPath();x.moveTo(xx,yy-9);x.lineTo(xx+7,yy);x.lineTo(xx,yy+9);x.lineTo(xx-7,yy);x.closePath();x.fill();x.stroke();
   petal(xx+20,yy+44,.9,12,3);petal(xx-20,yy+44,-.9,12,3);x.beginPath();x.arc(xx,yy+50,2.4,0,6.3);x.fill()}
  x.fillStyle='#8c7a3e';x.fillRect(0,h-84,w,84);x.fillStyle='#a8924c';x.fillRect(0,h-84,w,6);x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,h-78,w,4);
  x.fillStyle='#bfae60';x.fillRect(0,0,w,18);x.fillStyle='rgba(0,0,0,.2)';x.fillRect(0,18,w,4)});
 const wall=mk(WD,HD,(x,w,h)=>{x.imageSmoothingEnabled=true;x.drawImage(wb,0,0,w,h);const r=prng(5),g=x.createLinearGradient(0,h*.78,0,h);g.addColorStop(0,'rgba(90,70,20,0)');g.addColorStop(1,'rgba(90,70,20,.16)');x.fillStyle=g;x.fillRect(0,h*.78,w,h*.22);
  for(let i=0;i<c.mold;i++)blob(x,w,h,r()*w,h*.35+r()*h*.6,50+r()*110,'34,46,28',.5);for(let i=0;i<c.frost;i++)blob(x,w,h,r()*w,r()*h,50+r()*120,'235,246,255',.5);
  for(let i=0;i<c.peel;i++){const px=r()*w,py=h*.1+r()*h*.55;x.fillStyle='rgba(205,200,178,.92)';x.strokeStyle='rgba(70,60,40,.5)';x.lineWidth=2;x.beginPath();x.moveTo(px,py);for(let k=1;k<7;k++){const a=k/7*6.28;x.lineTo(px+Math.cos(a)*(30+r()*50),py+Math.sin(a)*(40+r()*70))}x.closePath();x.fill();x.stroke()}
  mul(x,w,h,fbm(w,h,11),.08);grain(x,w,h,2.5,3);grain(x,w,h,1.6,17)});
 // Moqueta de losetas de oficina (50 cm) con fibra corta y juntas
 const fb=mk(F,F,(x,w,h)=>{x.fillStyle=c.floor;x.fillRect(0,0,w,h);const n=8,t=w/n,r=prng(12);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=(r()-.5)*.07;x.fillStyle=v>0?`rgba(255,248,200,${v})`:`rgba(40,30,0,${-v})`;x.fillRect(i*t,j*t,t,t)}
  x.fillStyle='rgba(50,40,8,.5)';for(let i=0;i<n;i++){x.fillRect(i*t-1,0,2,h);x.fillRect(0,i*t-1,w,2)}x.fillStyle='rgba(255,250,210,.16)';for(let i=0;i<n;i++){x.fillRect(i*t+1,0,1,h);x.fillRect(0,i*t+1,w,1)}
  mulF(x,w,h,(i,j)=>((i>>1)+(j>>1))&1?.58:.42,.07)});
 const floor=mk(F,F,(x,w,h)=>{x.drawImage(fb,0,0);const r=prng(21),k=F/1024;
  for(let n=0;n<(c.mold?7:3);n++)blob(x,w,h,r()*w,r()*h,90*k+r()*140*k,'60,50,16',c.mold?.22:.1);for(let n=0;n<c.frost;n++)blob(x,w,h,r()*w,r()*h,100*k+r()*150*k,'235,246,255',.45);
  x.lineWidth=1;for(let n=0;n<90000*k*k;n++){const px=r()*w,py=r()*h,l=2+r()*3,a=r()*6.3,v=r();x.strokeStyle=v<.5?`rgba(40,30,0,${.05+r()*.07})`:`rgba(255,246,190,${.05+r()*.07})`;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a)*l,py+Math.sin(a)*l);x.stroke()}
  mul(x,w,h,fbm(w,h,31,[2,4,8,16],[.35,.3,.2,.15]),.12);grain(x,w,h,3,4)});
 // Techo de placas acústicas: perforaciones en rejilla regular, juntas y alguna fisura
 const cb=mk(CD,CD,(x,w,h)=>{x.fillStyle=c.ceil;x.fillRect(0,0,w,h);const t=w/4,r=prng(7);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=(r()-.5)*.06;x.fillStyle=v>0?`rgba(255,255,235,${v})`:`rgba(70,60,20,${-v})`;x.fillRect(i*t,j*t,t,t)}
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let a=7;a<t-4;a+=7)for(let b=7;b<t-4;b+=7){const px=i*t+a+((b/7)&1)*3,py=j*t+b;x.fillStyle='rgba(80,70,36,.42)';x.beginPath();x.arc(px,py,1.3,0,6.3);x.fill();x.fillStyle='rgba(255,252,230,.3)';x.beginPath();x.arc(px+.9,py+.9,.8,0,6.3);x.fill()}
  x.fillStyle='rgba(70,62,30,.6)';for(let i=0;i<=4;i++){x.fillRect(i*t-2,0,4,h);x.fillRect(0,i*t-2,w,4)}x.fillStyle='rgba(255,252,230,.6)';for(let i=0;i<=4;i++){x.fillRect(i*t+2,0,1,h);x.fillRect(0,i*t+2,w,1)}});
 const ceil=mk(CD,CD,(x,w,h)=>{x.drawImage(cb,0,0);const r=prng(8);for(let i=0;i<(c.mold?5:1);i++)blob(x,w,h,r()*w,r()*h,50+r()*90,c.mold?'60,70,40':'120,100,40',c.mold?.3:.09);for(let i=0;i<c.frost;i++)blob(x,w,h,r()*w,r()*h,50+r()*90,'235,246,255',.4);mul(x,w,h,fbm(w,h,5),.07);grain(x,w,h,2.5,2)});
 return{wall:tex(wall,2,1),floor:tex(floor,40,40),ceil:tex(ceil,80,80),wallBump:tex(gray(wall),2,1),floorBump:tex(gray(fb),40,40),ceilBump:tex(gray(cb),80,80),bumpScale:{wall:.5,floor:.8,ceil:.5}}};
BK.tx.concrete=(o={})=>{const{mk,tex,fbm,mul,grain,blob,gray,prng}=BK.tx,F=BK.low?512:1024,c={wall:'#8e9194',floor:'#646668',line:0,...o};
 const wb=mk(512,1024,(x,w,h)=>{x.fillStyle=c.wall;x.fillRect(0,0,w,h);
  for(let k=1;k<4;k++){x.fillStyle='rgba(40,42,44,.5)';x.fillRect(0,k*256-1,w,3);x.fillStyle='rgba(225,228,232,.22)';x.fillRect(0,k*256+2,w,2)}
  for(let i=0;i<2;i++)for(let k=0;k<4;k++){const cx=128+i*256,cy=128+k*256;x.fillStyle='rgba(30,32,34,.65)';x.beginPath();x.arc(cx,cy,6,0,6.3);x.fill();x.fillStyle='rgba(215,218,222,.3)';x.beginPath();x.arc(cx,cy-2,5,0,6.3);x.fill()}
  x.fillStyle='#d8aa22';x.fillRect(0,h-140,w,10);x.fillStyle='rgba(45,47,49,.6)';x.fillRect(0,h-130,w,130)});
 const wall=mk(512,1024,(x,w,h)=>{x.drawImage(wb,0,0);const r=prng(41);for(let i=0;i<5;i++){const xx=r()*w,yy=r()*h*.5,l=120+r()*260,g=x.createLinearGradient(0,yy,0,yy+l);g.addColorStop(0,'rgba(110,60,25,0)');g.addColorStop(.4,'rgba(110,60,25,.2)');g.addColorStop(1,'rgba(110,60,25,0)');x.fillStyle=g;x.fillRect(xx,yy,2+r()*6,l)}
  for(let i=0;i<3;i++)blob(x,w,h,r()*w,r()*h,60+r()*110,'40,42,44',.18);mul(x,w,h,fbm(w,h,43),.14);grain(x,w,h,4,5)});
 const fb=mk(F,F,(x,w,h)=>{x.fillStyle=c.floor;x.fillRect(0,0,w,h);if(c.line){x.fillStyle='#d8aa22';x.fillRect(40,h/2-6,w/2-80,12);x.fillRect(w/2+40,h/2-6,w/2-80,12)}x.strokeStyle='rgba(20,22,24,.6)';x.lineWidth=3;x.strokeRect(0,0,w,h);x.strokeStyle='rgba(190,194,198,.22)';x.lineWidth=1;x.strokeRect(4,4,w-8,h-8);x.strokeStyle='rgba(20,22,24,.45)';x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.moveTo(0,h/2);x.lineTo(w,h/2);x.stroke()});
 const floor=mk(F,F,(x,w,h)=>{x.drawImage(fb,0,0);const r=prng(51);for(let i=0;i<4;i++)blob(x,w,h,r()*w,r()*h,80+r()*140,'24,26,28',.16);mul(x,w,h,fbm(w,h,53,[2,4,8,16],[.35,.3,.2,.15]),.16);grain(x,w,h,5,6)});
 const cb=mk(512,512,(x,w,h)=>{x.fillStyle='#74787c';x.fillRect(0,0,w,h);x.fillStyle='rgba(20,22,24,.5)';x.fillRect(0,0,w,5);x.fillRect(0,0,5,h)});
 const ceil=mk(512,512,(x,w,h)=>{x.drawImage(cb,0,0);mul(x,w,h,fbm(w,h,63),.14);grain(x,w,h,4,7)});
 return{wall:tex(wall,2,1),floor:tex(floor,40,40),ceil:tex(ceil,80,80),wallBump:tex(gray(wb),2,1),floorBump:tex(gray(fb),40,40),ceilBump:tex(gray(cb),80,80),bumpScale:{wall:.6,floor:.5,ceil:.4}}};

BK.tx.wood=(o={})=>{const{mk,tex,fbm,mul,grain,gray,prng}=BK.tx,F=BK.low?512:1024,c={wall:'#6b4528',floor:'#7a4e2c',ceil:'#8a6238',...o};
 const gl=(x,w,h,vert,n,seed)=>{const r=prng(seed);for(let i=0;i<n;i++){const p=r()*(vert?w:h),l=r()*(vert?h:w),a=r()*(vert?h:w);x.strokeStyle=r()<.5?`rgba(30,15,5,${.06+r()*.1})`:`rgba(255,220,170,${.04+r()*.06})`;x.lineWidth=1+r()*1.5;x.beginPath();if(vert){x.moveTo(p,a);x.bezierCurveTo(p+4,a+l*.3,p-4,a+l*.6,p,a+l)}else{x.moveTo(a,p);x.bezierCurveTo(a+l*.3,p+4,a+l*.6,p-4,a+l,p)}x.stroke()}};
 const wb=mk(512,1024,(x,w,h)=>{x.fillStyle=c.wall;x.fillRect(0,0,w,h);const r=prng(3);for(let i=0;i<w;i+=128){const v=(r()-.5)*.12;x.fillStyle=v>0?`rgba(255,220,170,${v})`:`rgba(20,8,0,${-v})`;x.fillRect(i,0,128,h)}
  x.fillStyle='rgba(20,8,0,.7)';for(let i=0;i<=w;i+=128)x.fillRect(i-1,0,3,h);x.fillStyle='#4d3019';x.fillRect(0,h*.42,w,22);x.fillStyle='rgba(255,220,170,.25)';x.fillRect(0,h*.42,w,3);x.fillStyle='#3e2512';x.fillRect(0,h-84,w,84);x.fillStyle='#5a3a1f';x.fillRect(0,h-84,w,6);x.fillStyle='#4d3019';x.fillRect(0,0,w,20)});
 const wall=mk(512,1024,(x,w,h)=>{x.drawImage(wb,0,0);gl(x,w,h,true,500,4);mul(x,w,h,fbm(w,h,12),.1);grain(x,w,h,3,3)});
 const fb=mk(F,F,(x,w,h)=>{x.fillStyle=c.floor;x.fillRect(0,0,w,h);const r=prng(8),pw=F/8;for(let j=0;j<8;j++){const off=(j&1)*F/4;for(let i=-1;i<5;i++){const v=(r()-.5)*.14;x.fillStyle=v>0?`rgba(255,220,170,${v})`:`rgba(20,8,0,${-v})`;x.fillRect(i*F/4+off,j*pw,F/4,pw)}}
  x.fillStyle='rgba(20,8,0,.6)';for(let j=0;j<=8;j++)x.fillRect(0,j*pw-1,w,2);for(let j=0;j<8;j++){const off=(j&1)*F/4;for(let i=-1;i<5;i++)x.fillRect(i*F/4+off-1,j*pw,2,pw)}});
 const floor=mk(F,F,(x,w,h)=>{x.drawImage(fb,0,0);gl(x,w,h,false,900,5);mul(x,w,h,fbm(w,h,32,[2,4,8,16],[.35,.3,.2,.15]),.12);grain(x,w,h,3,4)});
 const cb=mk(512,512,(x,w,h)=>{x.fillStyle=c.ceil;x.fillRect(0,0,w,h);const t=w/2;x.fillStyle='rgba(20,8,0,.55)';for(let i=0;i<=2;i++){x.fillRect(i*t-6,0,12,h);x.fillRect(0,i*t-6,w,12)}x.fillStyle='rgba(255,220,170,.22)';for(let i=0;i<=2;i++){x.fillRect(i*t+6,0,2,h);x.fillRect(0,i*t+6,w,2)}});
 const ceil=mk(512,512,(x,w,h)=>{x.drawImage(cb,0,0);gl(x,w,h,true,160,6);mul(x,w,h,fbm(w,h,6),.1);grain(x,w,h,3,5)});
 return{wall:tex(wall,2,1),floor:tex(floor,40,40),ceil:tex(ceil,80,80),wallBump:tex(gray(wb),2,1),floorBump:tex(gray(fb),40,40),ceilBump:tex(gray(cb),80,80),bumpScale:{wall:.6,floor:.6,ceil:.5}}};
