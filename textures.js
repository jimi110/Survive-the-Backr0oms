// TEXTURAS: herramientas para generar texturas procedurales de alta resolución, suaves y con relieve.
// Las recetas de cada nivel están en su archivo (level0.js, level1.js...). Uso: const {mk,tex,fbm,mul,grain,blob,gray}=BK.tx;
BK.tx=(()=>{
const prng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mk=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c};
const tex=(c,rx=1,ry=1)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=BK.aniso||4;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;return t};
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
