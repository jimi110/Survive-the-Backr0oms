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
BK.tx.office=(o={})=>{const{mk,tex,fbm,mul,mulF,grain,blob,gray,prng}=BK.tx,F=BK.low?512:2048,WD=BK.low?512:1024,HD=BK.low?1024:2048,CD=BK.low?512:1024,c={wall:'#d6cb78',floor:'#a8903f',ceil:'#ddd6b4',mold:0,peel:0,frost:0,stripe:0,plain:0,dirty:0,crack:0,base:0,...o};
 // Papel pintado: franjas con relieve suave y motivo floral tono sobre tono
 const wb=mk(512,1024,(x,w,h)=>{x.fillStyle=c.wall;x.fillRect(0,0,w,h);
  for(let i=0;i<w;i+=64){const g=x.createLinearGradient(i,0,i+64,0);g.addColorStop(0,'rgba(255,252,190,.0)');g.addColorStop(.25,'rgba(255,252,190,.22)');g.addColorStop(.5,'rgba(255,252,190,.0)');g.addColorStop(.52,'rgba(90,82,30,.16)');g.addColorStop(.56,'rgba(90,82,30,0)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(i,0,64,h)}
  const petal=(cx,cy,a,l,wd)=>{x.save();x.translate(cx,cy);x.rotate(a);x.beginPath();x.ellipse(0,-l/2,wd,l/2,0,0,6.3);x.fill();x.stroke();x.restore()};
  x.strokeStyle=c.plain?'rgba(120,110,70,.14)':'rgba(120,126,58,.55)';x.fillStyle=c.plain?'rgba(150,140,90,.07)':'rgba(150,154,74,.28)';x.lineWidth=1.6;
  for(let row=0,yy=50;yy<h-130;yy+=100,row++)for(let xx=32+(row&1)*32;xx<w+32;xx+=64){
   petal(xx,yy,0,20,5);petal(xx,yy,Math.PI,20,5);petal(xx,yy,Math.PI/2,15,4);petal(xx,yy,-Math.PI/2,15,4);
   x.beginPath();x.moveTo(xx,yy-9);x.lineTo(xx+7,yy);x.lineTo(xx,yy+9);x.lineTo(xx-7,yy);x.closePath();x.fill();x.stroke();
   petal(xx+20,yy+44,.9,12,3);petal(xx-20,yy+44,-.9,12,3);x.beginPath();x.arc(xx,yy+50,2.4,0,6.3);x.fill()}
  if(c.stripe){x.fillStyle=c.stripe;x.fillRect(0,h*.34,w,26);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,h*.34+26,w,3)}
  x.fillStyle=c.base||'#8c7a3e';x.fillRect(0,h-84,w,84);x.fillStyle=c.base?'rgba(255,255,255,.18)':'#a8924c';x.fillRect(0,h-84,w,6);x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,h-78,w,4);
  x.fillStyle='#bfae60';x.fillRect(0,0,w,18);x.fillStyle='rgba(0,0,0,.2)';x.fillRect(0,18,w,4)});
 const wall=mk(WD,HD,(x,w,h)=>{x.imageSmoothingEnabled=true;x.drawImage(wb,0,0,w,h);const r=prng(5),g=x.createLinearGradient(0,h*.78,0,h);g.addColorStop(0,'rgba(90,70,20,0)');g.addColorStop(1,'rgba(90,70,20,.16)');x.fillStyle=g;x.fillRect(0,h*.78,w,h*.22);
  for(let i=0;i<c.mold;i++)blob(x,w,h,r()*w,h*.35+r()*h*.6,50+r()*110,'34,46,28',.5);for(let i=0;i<c.frost;i++)blob(x,w,h,r()*w,r()*h,50+r()*120,'235,246,255',.5);
  for(let i=0;i<c.peel;i++){const px=r()*w,py=h*.08+r()*h*.5,R=60+r()*120;x.fillStyle='rgba(122,96,58,.95)';x.strokeStyle='rgba(60,48,28,.65)';x.lineWidth=3;x.beginPath();x.moveTo(px,py);for(let k=1;k<9;k++){const a=k/9*6.28;x.lineTo(px+Math.cos(a)*R*(.55+r()*.6),py+Math.sin(a)*R*1.25*(.55+r()*.6))}x.closePath();x.fill();x.stroke();
   x.fillStyle='rgba(214,202,160,.9)';x.beginPath();x.moveTo(px-R*.5,py+R*.4);x.lineTo(px+R*.15,py+R*.75);x.lineTo(px-R*.1,py+R*1.5);x.lineTo(px-R*.65,py+R*1.15);x.closePath();x.fill();x.stroke()}
  for(let i=0;i<c.crack;i++){let px=r()*w,py=r()*h*.35;x.strokeStyle='rgba(45,40,34,.75)';x.lineWidth=2.5;x.beginPath();x.moveTo(px,py);const n=8+(r()*8|0);for(let k=0;k<n;k++){px+=(r()-.5)*90;py+=40+r()*80;x.lineTo(px,py)}x.stroke();
   x.strokeStyle='rgba(45,40,34,.4)';x.lineWidth=1.4;x.beginPath();x.moveTo(px,py);x.lineTo(px+(r()-.5)*160,py+60+r()*90);x.stroke()}
  mul(x,w,h,fbm(w,h,11),.08);grain(x,w,h,2.5,3);grain(x,w,h,1.6,17)});
 // Moqueta CONTINUA húmeda amarillenta/marrón: sin losetas, sin juntas, sin rejilla.
 // Solo fibra, manchas de humedad grandes y variación suave de tono (tileable vía fbm/blob).
 const fb=mk(F,F,(x,w,h)=>{x.fillStyle=c.floor;x.fillRect(0,0,w,h);
  mul(x,w,h,fbm(w,h,23,[2,3,5,9],[.4,.3,.2,.1]),.16)});
 const floor=mk(F,F,(x,w,h)=>{x.drawImage(fb,0,0);const r=prng(21),k=F/1024;
  for(let n=0;n<(c.mold?9:6)+(c.dirty?10:0);n++)blob(x,w,h,r()*w,r()*h,120*k+r()*220*k,c.dirty?'30,26,16':'58,48,14',c.dirty?.34:c.mold?.26:.15);for(let n=0;n<4;n++)blob(x,w,h,r()*w,r()*h,80*k+r()*140*k,'120,104,44',.12);for(let n=0;n<c.frost;n++)blob(x,w,h,r()*w,r()*h,100*k+r()*150*k,'235,246,255',.45);
  x.lineWidth=1;for(let n=0;n<90000*k*k;n++){const px=r()*w,py=r()*h,l=2+r()*3,a=r()*6.3,v=r();x.strokeStyle=v<.5?`rgba(40,30,0,${.05+r()*.07})`:`rgba(255,246,190,${.05+r()*.07})`;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a)*l,py+Math.sin(a)*l);x.stroke()}
  mul(x,w,h,fbm(w,h,31,[2,4,8,16],[.35,.3,.2,.15]),.12);grain(x,w,h,3,4)});
 // Techo de placas acústicas: perforaciones en rejilla regular, juntas y alguna fisura
 const cb=mk(CD,CD,(x,w,h)=>{x.fillStyle=c.ceil;x.fillRect(0,0,w,h);const t=w/4,r=prng(7);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=(r()-.5)*.06;x.fillStyle=v>0?`rgba(255,255,235,${v})`:`rgba(70,60,20,${-v})`;x.fillRect(i*t,j*t,t,t)}
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let a=7;a<t-4;a+=7)for(let b=7;b<t-4;b+=7){const px=i*t+a+((b/7)&1)*3,py=j*t+b;x.fillStyle='rgba(80,70,36,.42)';x.beginPath();x.arc(px,py,1.3,0,6.3);x.fill();x.fillStyle='rgba(255,252,230,.3)';x.beginPath();x.arc(px+.9,py+.9,.8,0,6.3);x.fill()}
  x.fillStyle='rgba(70,62,30,.38)';for(let i=0;i<=4;i++){x.fillRect(i*t-1,0,2,h);x.fillRect(0,i*t-1,w,2)}});
 const ceil=mk(CD,CD,(x,w,h)=>{x.drawImage(cb,0,0);const r=prng(8);for(let i=0;i<(c.mold?5:1);i++)blob(x,w,h,r()*w,r()*h,50+r()*90,c.mold?'60,70,40':'120,100,40',c.mold?.3:.09);for(let i=0;i<c.frost;i++)blob(x,w,h,r()*w,r()*h,50+r()*90,'235,246,255',.4);mul(x,w,h,fbm(w,h,5),.07);grain(x,w,h,2.5,2)});
 return{wall:tex(wall,2,1),floor:tex(floor,40,40),ceil:tex(ceil,80,80),wallBump:tex(gray(wall),2,1),floorBump:tex(gray(floor),40,40),ceilBump:tex(gray(cb),80,80),bumpScale:{wall:.5,floor:.18,ceil:.5}}};
BK.tx.concrete=(o={})=>{const{mk,tex,fbm,mul,grain,blob,gray,prng}=BK.tx,F=BK.low?512:1024,c={wall:'#8e9194',floor:'#646668',ceil:'#3c4044',line:0,polish:0,...o};
 const wb=mk(512,1024,(x,w,h)=>{x.fillStyle=c.wall;x.fillRect(0,0,w,h);
  for(let k=1;k<4;k++){x.fillStyle='rgba(40,42,44,.5)';x.fillRect(0,k*256-1,w,3);x.fillStyle='rgba(225,228,232,.22)';x.fillRect(0,k*256+2,w,2)}
  for(let i=0;i<2;i++)for(let k=0;k<4;k++){const cx=128+i*256,cy=128+k*256;x.fillStyle='rgba(30,32,34,.65)';x.beginPath();x.arc(cx,cy,6,0,6.3);x.fill();x.fillStyle='rgba(215,218,222,.3)';x.beginPath();x.arc(cx,cy-2,5,0,6.3);x.fill()}
  if(o.stripe!==0){x.fillStyle='#d8aa22';x.fillRect(0,h-140,w,10);x.fillStyle='rgba(45,47,49,.6)';x.fillRect(0,h-130,w,130)}});
 const wall=mk(512,1024,(x,w,h)=>{x.drawImage(wb,0,0);const r=prng(41);for(let i=0;i<5;i++){const xx=r()*w,yy=r()*h*.5,l=120+r()*260,g=x.createLinearGradient(0,yy,0,yy+l);g.addColorStop(0,'rgba(110,60,25,0)');g.addColorStop(.4,'rgba(110,60,25,.2)');g.addColorStop(1,'rgba(110,60,25,0)');x.fillStyle=g;x.fillRect(xx,yy,2+r()*6,l)}
  for(let i=0;i<3;i++)blob(x,w,h,r()*w,r()*h,60+r()*110,'40,42,44',.18);mul(x,w,h,fbm(w,h,43),.14);grain(x,w,h,4,5)});
 const fb=mk(F,F,(x,w,h)=>{x.fillStyle=c.floor;x.fillRect(0,0,w,h);mul(x,w,h,fbm(w,h,57,[2,4,8],[.45,.35,.2]),.15);
  x.strokeStyle='rgba(20,22,24,.28)';x.lineWidth=2;x.strokeRect(0,0,w,h);
  if(c.line){x.fillStyle='rgba(216,170,34,.75)';x.fillRect(w*.08,h/2-5,w*.34,10);x.fillRect(w*.58,h/2-5,w*.34,10)}});
 const floor=mk(F,F,(x,w,h)=>{x.drawImage(fb,0,0);const r=prng(51);for(let i=0;i<4;i++)blob(x,w,h,r()*w,r()*h,80+r()*140,'24,26,28',.16);mul(x,w,h,fbm(w,h,53,[2,4,8,16],[.35,.3,.2,.15]),c.polish?.09:.16);grain(x,w,h,c.polish?2:5,6)});
 const cb=mk(512,512,(x,w,h)=>{x.fillStyle=c.ceil;x.fillRect(0,0,w,h);x.fillStyle='rgba(20,22,24,.5)';x.fillRect(0,0,w,5);x.fillRect(0,0,5,h)});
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

// Hielo (0.3): paredes rugosas azuladas con vetas, suelo de nieve, techo helado.
BK.tx.ice=(o={})=>{const{mk,tex,fbm,mul,grain,blob,gray,prng}=BK.tx,F=BK.low?512:1024;
 const wall=mk(512,1024,(x,w,h)=>{x.fillStyle='#a9c4d6';x.fillRect(0,0,w,h);const r=prng(61);
  mul(x,w,h,fbm(w,h,61,[3,6,12,24,48],[.34,.28,.2,.12,.06]),.34);
  for(let i=0;i<26;i++){const px=r()*w;x.strokeStyle=`rgba(235,248,255,${.18+r()*.3})`;x.lineWidth=2+r()*7;x.beginPath();x.moveTo(px,-20);x.bezierCurveTo(px+(r()-.5)*70,h*.35,px+(r()-.5)*70,h*.7,px+(r()-.5)*50,h+20);x.stroke()}
  for(let i=0;i<12;i++)blob(x,w,h,r()*w,r()*h,60+r()*130,'70,105,135',.28);
  for(let i=0;i<10;i++)blob(x,w,h,r()*w,r()*h,50+r()*110,'240,250,255',.4);grain(x,w,h,5,9)});
 const floor=mk(F,F,(x,w,h)=>{x.fillStyle='#c3d5e2';x.fillRect(0,0,w,h);const r=prng(67);
  mul(x,w,h,fbm(w,h,67,[2,4,9,18],[.4,.3,.2,.1]),.2);
  for(let i=0;i<12;i++)blob(x,w,h,r()*w,r()*h,80+r()*160,'240,248,255',.4);
  for(let i=0;i<7;i++)blob(x,w,h,r()*w,r()*h,70+r()*130,'110,145,175',.3);grain(x,w,h,6,10)});
 const ceil=mk(512,512,(x,w,h)=>{x.fillStyle='#93b2c8';x.fillRect(0,0,w,h);const r=prng(71);
  mul(x,w,h,fbm(w,h,71,[3,7,14,28],[.36,.3,.2,.14]),.3);
  for(let i=0;i<9;i++)blob(x,w,h,r()*w,r()*h,50+r()*110,'235,248,255',.42);grain(x,w,h,5,11)});
 return{wall:tex(wall,2,1),floor:tex(floor,40,40),ceil:tex(ceil,80,80),wallBump:tex(gray(wall),2,1),floorBump:tex(gray(floor),40,40),ceilBump:tex(gray(ceil),80,80),bumpScale:{wall:1.1,floor:.5,ceil:.9}}};

// Pared agrietada (-1): yeso blanco/gris roto, grietas, desconchones, suelo de escombros.
BK.tx.cracked=(o={})=>{const{mk,tex,fbm,mul,grain,blob,gray,prng}=BK.tx,F=BK.low?512:1024;
 const wall=mk(512,1024,(x,w,h)=>{x.fillStyle='#b9b4aa';x.fillRect(0,0,w,h);const r=prng(83);
  mul(x,w,h,fbm(w,h,83,[3,7,14,28],[.36,.3,.2,.14]),.2);
  for(let i=0;i<10;i++)blob(x,w,h,r()*w,r()*h,60+r()*140,'88,80,70',.3);
  for(let i=0;i<16;i++){let px=r()*w,py=r()*h*.5;x.strokeStyle='rgba(38,34,30,.85)';x.lineWidth=2+r()*2.5;x.beginPath();x.moveTo(px,py);
   const n=7+(r()*9|0);for(let k=0;k<n;k++){px+=(r()-.5)*110;py+=45+r()*90;x.lineTo(px,py)}x.stroke();
   x.strokeStyle='rgba(240,238,230,.35)';x.lineWidth=1.2;x.beginPath();x.moveTo(px+3,py);x.lineTo(px+3+(r()-.5)*120,py+70);x.stroke()}
  for(let i=0;i<9;i++){const px=r()*w,py=h*.25+r()*h*.65,R=26+r()*70;x.fillStyle='rgba(96,86,74,.95)';x.strokeStyle='rgba(40,36,30,.7)';x.lineWidth=2.5;
   x.beginPath();x.moveTo(px,py);for(let k=1;k<8;k++){const a=k/8*6.28;x.lineTo(px+Math.cos(a)*R*(.5+r()*.7),py+Math.sin(a)*R*(.5+r()*.7))}x.closePath();x.fill();x.stroke()}
  const g=x.createLinearGradient(0,h*.7,0,h);g.addColorStop(0,'rgba(40,36,30,0)');g.addColorStop(1,'rgba(40,36,30,.42)');x.fillStyle=g;x.fillRect(0,h*.7,w,h*.3);grain(x,w,h,5,13)});
 const floor=mk(F,F,(x,w,h)=>{x.fillStyle='#6e6a62';x.fillRect(0,0,w,h);const r=prng(89);
  mul(x,w,h,fbm(w,h,89,[2,5,10,20],[.4,.3,.2,.1]),.24);
  for(let i=0;i<12;i++)blob(x,w,h,r()*w,r()*h,70+r()*150,'36,33,28',.36);
  for(let i=0;i<700;i++){const px=r()*w,py=r()*h,s=2+r()*7;x.fillStyle=r()<.5?'rgba(50,46,40,.5)':'rgba(190,184,170,.45)';x.fillRect(px,py,s,s*.7)}
  grain(x,w,h,6,14)});
 const ceil=mk(512,512,(x,w,h)=>{x.fillStyle='#8d897f';x.fillRect(0,0,w,h);const r=prng(97);
  mul(x,w,h,fbm(w,h,97,[3,7,14],[.4,.35,.25]),.22);
  for(let i=0;i<7;i++)blob(x,w,h,r()*w,r()*h,50+r()*110,'50,46,40',.34);grain(x,w,h,5,15)});
 return{wall:tex(wall,2,1),floor:tex(floor,40,40),ceil:tex(ceil,80,80),wallBump:tex(gray(wall),2,1),floorBump:tex(gray(floor),40,40),ceilBump:tex(gray(ceil),80,80),bumpScale:{wall:.9,floor:.6,ceil:.6}}};

// Superficie genérica texturizada para cualquier objeto/decor/entidad: grano, manchas y
// variación de tono sobre un color base. Nada en el juego debe quedar con color plano.
// Cacheada por color; devuelve textura tileable 256x256.
BK.tx.surf=(()=>{const cache=new Map();return(c,amt=.22)=>{const hex=typeof c==='number'?c:(c&&c.getHex?c.getHex():parseInt(String(c).replace('#',''),16));
 if(cache.has(hex))return cache.get(hex);
 const{mk,tex,fbm,mul,grain,blob,prng}=BK.tx,base='#'+hex.toString(16).padStart(6,'0');
 const cv=mk(256,256,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);const r=prng(hex&0xffff);
  mul(x,w,h,fbm(w,h,hex&0xfff,[3,7,14,28],[.36,.3,.2,.14]),amt);
  for(let i=0;i<6;i++)blob(x,w,h,r()*w,r()*h,30+r()*80,r()<.5?'0,0,0':'255,255,255',.1);
  x.strokeStyle='rgba(0,0,0,.14)';x.lineWidth=1;
  for(let i=0;i<130;i++){const px=r()*w,py=r()*h;x.beginPath();x.moveTo(px,py);x.lineTo(px+(r()-.5)*36,py+(r()-.5)*8);x.stroke()}
  grain(x,w,h,7,hex&0xff)});
 const t=tex(cv,1,1);cache.set(hex,t);return t}})();
// Difusor de fluorescente: rejilla prismática sutil (paneles de luz, no blanco plano)
BK.tx.panelTex=()=>BK.tx.canvas(256,128,(x,w,h)=>{x.fillStyle='#f4ecd2';x.fillRect(0,0,w,h);
 for(let i=0;i<w;i+=8)for(let j=0;j<h;j+=8){x.fillStyle=((i+j)/8)%2?'rgba(190,175,120,.35)':'rgba(255,255,240,.4)';x.fillRect(i,j,7,7)}
 x.strokeStyle='rgba(120,110,80,.8)';x.lineWidth=6;x.strokeRect(0,0,w,h);BK.tx.grain(x,w,h,4,3)});

// Temas foto-referencia (mapa conceptual Nivel 0): piscina, arena/roca, metal, fachada,
// bolas, papel floral, oscuridad, cristal, ciudad flotante. Todo procedural y tileable.
BK.tx.theme=(kind)=>{
 const {mk,tex,fbm,mul,grain,blob,gray,prng}=BK.tx,F=BK.low?512:1024;
 const pal={
  pool:{wall:'#cfe4e2',floor:'#2e8f96',ceil:'#d8e6e2'},sand:{wall:'#a97d4e',floor:'#c9a468',ceil:'#8a653c'},
  metal:{wall:'#4c5257',floor:'#33373b',ceil:'#24282c'},facade:{wall:'#8a7d68',floor:'#5c554b',ceil:'#2c2c34'},
  balls:{wall:'#cfc4a8',floor:'#7a6a4a',ceil:'#ddd6c2'},floral:{wall:'#d8c49a',floor:'#8a3d34',ceil:'#e8ddc8'},
  dark:{wall:'#24231f',floor:'#171613',ceil:'#100f0e'},glass:{wall:'#b8c4bc',floor:'#9a9484',ceil:'#d8d4c4'},
  sky:{wall:'#9a8a96',floor:'#6e5f6e',ceil:'#c99ab0'},tilewater:{wall:'#7d7f78',floor:'#4c5552',ceil:'#5d605c'}}[kind]||{wall:'#aaa',floor:'#777',ceil:'#bbb'};
 const wall=mk(512,1024,(x,w,h)=>{x.fillStyle=pal.wall;x.fillRect(0,0,w,h);const r=prng(kind.length*131+7);
  if(kind==='pool'||kind==='tilewater'){x.strokeStyle='rgba(60,90,95,.55)';x.lineWidth=3;for(let i=0;i<=w;i+=64){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}for(let j=0;j<=h;j+=64){x.beginPath();x.moveTo(0,j);x.lineTo(w,j);x.stroke()}
   for(let i=0;i<40;i++){x.fillStyle=`rgba(255,255,255,${.05+r()*.12})`;x.fillRect((r()*8|0)*64,(r()*16|0)*64,64,64)}}
  if(kind==='metal'){for(let i=0;i<w;i+=128){x.fillStyle='rgba(0,0,0,.55)';x.fillRect(i-2,0,4,h);x.fillStyle='rgba(220,230,240,.18)';x.fillRect(i+2,0,2,h)}
   for(let j=0;j<h;j+=256){x.fillStyle='rgba(0,0,0,.5)';x.fillRect(0,j-2,w,4)}for(let i=0;i<48;i++){x.fillStyle='rgba(20,22,24,.8)';x.beginPath();x.arc(18+(i%8)*64,18+((i/8)|0)*160,5,0,6.3);x.fill()}}
  if(kind==='sand'){for(let i=0;i<26;i++){x.strokeStyle=`rgba(80,52,24,${.16+r()*.25})`;x.lineWidth=3+r()*9;x.beginPath();let px=r()*w;x.moveTo(px,0);x.bezierCurveTo(px+(r()-.5)*120,h*.35,px+(r()-.5)*120,h*.7,px+(r()-.5)*80,h);x.stroke()}}
  if(kind==='facade'){for(let j=0;j<6;j++)for(let i=0;i<4;i++){const wx=36+i*122,wy=54+j*158;x.fillStyle='#3a3428';x.fillRect(wx-5,wy-5,72,104);x.fillStyle=r()<.28?'#e8c878':'#20242c';x.fillRect(wx,wy,62,94);x.strokeStyle='rgba(230,220,190,.5)';x.lineWidth=3;x.strokeRect(wx,wy,62,94);x.beginPath();x.moveTo(wx+31,wy);x.lineTo(wx+31,wy+94);x.moveTo(wx,wy+47);x.lineTo(wx+62,wy+47);x.stroke()}}
  if(kind==='floral'||kind==='balls'){for(let yy=42;yy<h;yy+=92)for(let xx=34;xx<w;xx+=76){x.fillStyle='rgba(150,90,70,.34)';for(let k=0;k<5;k++){x.beginPath();x.ellipse(xx+Math.cos(k*1.256)*13,yy+Math.sin(k*1.256)*13,8,13,k*1.256,0,6.3);x.fill()}x.fillStyle='rgba(190,150,70,.55)';x.beginPath();x.arc(xx,yy,6,0,6.3);x.fill()}
   x.fillStyle='rgba(90,55,30,.85)';x.fillRect(0,h-92,w,92);x.fillStyle='rgba(255,230,190,.25)';x.fillRect(0,h-92,w,5)}
  if(kind==='glass'){x.fillStyle='rgba(190,225,220,.34)';x.fillRect(0,0,w,h);x.strokeStyle='rgba(70,80,74,.85)';x.lineWidth=7;for(let i=0;i<=w;i+=128){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}for(let j=0;j<=h;j+=256){x.beginPath();x.moveTo(0,j);x.lineTo(w,j);x.stroke()}}
  if(kind==='sky'){for(let j=0;j<8;j++)for(let i=0;i<6;i++){x.fillStyle=r()<.4?'rgba(255,220,150,.75)':'rgba(40,36,52,.65)';x.fillRect(28+i*82,44+j*118,38,52)}}
  mul(x,w,h,fbm(w,h,101),kind==='dark'?.3:.16);grain(x,w,h,4,19)});
 const floor=mk(F,F,(x,w,h)=>{x.fillStyle=pal.floor;x.fillRect(0,0,w,h);const r=prng(kind.length*197+3);
  if(kind==='balls'){const cols=['#d83a30','#e8b820','#2858c8','#28a848','#e87820','#b840a8','#28b8c8'];for(let yy=26;yy<h;yy+=52)for(let xx=26;xx<w;xx+=52){x.fillStyle=cols[(r()*cols.length)|0];x.beginPath();x.arc(xx+(r()-.5)*10,yy+(r()-.5)*10,25,0,6.3);x.fill();x.fillStyle='rgba(255,255,255,.38)';x.beginPath();x.arc(xx-8,yy-9,7,0,6.3);x.fill();x.strokeStyle='rgba(0,0,0,.22)';x.stroke()}}
  else if(kind==='pool'||kind==='tilewater'){x.strokeStyle='rgba(220,250,250,.35)';x.lineWidth=2;for(let i=0;i<=w;i+=64){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}for(let j=0;j<=h;j+=64){x.beginPath();x.moveTo(0,j);x.lineTo(w,j);x.stroke()}
   for(let i=0;i<50;i++){x.strokeStyle=`rgba(255,255,255,${.08+r()*.18})`;x.lineWidth=2+r()*3;x.beginPath();const px=r()*w,py=r()*h;x.moveTo(px,py);x.bezierCurveTo(px+50,py-12,px+110,py+12,px+170,py);x.stroke()}}
  else if(kind==='sand'){for(let i=0;i<90;i++){x.strokeStyle=`rgba(120,84,40,${.1+r()*.2})`;x.lineWidth=2+r()*4;x.beginPath();const py=r()*h;x.moveTo(0,py);x.bezierCurveTo(w*.3,py+(r()-.5)*36,w*.7,py+(r()-.5)*36,w,py+(r()-.5)*20);x.stroke()}}
  else if(kind==='metal'||kind==='facade'||kind==='sky'){x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=3;for(let i=0;i<=w;i+=128){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}for(let j=0;j<=h;j+=128){x.beginPath();x.moveTo(0,j);x.lineTo(w,j);x.stroke()}}
  for(let i=0;i<8;i++)blob(x,w,h,r()*w,r()*h,70+r()*150,'0,0,0',kind==='dark'?.4:.16);
  mul(x,w,h,fbm(w,h,103,[2,4,9,18],[.4,.3,.2,.1]),kind==='balls'?.07:.18);grain(x,w,h,5,23)});
 const ceil=mk(512,512,(x,w,h)=>{x.fillStyle=pal.ceil;x.fillRect(0,0,w,h);const r=prng(107);
  if(kind==='pool'){x.fillStyle='rgba(190,235,240,.75)';for(let i=0;i<4;i++)x.fillRect(28+i*124,60,92,150);x.strokeStyle='rgba(80,110,115,.7)';x.lineWidth=5;for(let i=0;i<4;i++)x.strokeRect(28+i*124,60,92,150)}
  else if(kind!=='sand'&&kind!=='dark'){x.strokeStyle='rgba(60,55,40,.42)';x.lineWidth=3;for(let i=0;i<=w;i+=128){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}for(let j=0;j<=h;j+=128){x.beginPath();x.moveTo(0,j);x.lineTo(w,j);x.stroke()}}
  mul(x,w,h,fbm(w,h,109),.14);grain(x,w,h,4,29)});
 return{wall:tex(wall,2,1),floor:tex(floor,40,40),ceil:tex(ceil,80,80),wallBump:tex(gray(wall),2,1),floorBump:tex(gray(floor),40,40),ceilBump:tex(gray(ceil),80,80),bumpScale:{wall:.65,floor:kind==='balls'?.9:.45,ceil:.5}}};
