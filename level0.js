// NIVEL 0 — Threshold. Plantilla para crear niveles nuevos: copia este archivo.
BK.registerLevel({
 id:'level0',name:'Level 0',sub:'Threshold',
 fog:{color:0xb9aa55,density:.04},ambient:{color:0xe6d890,intensity:.9},lightColor:0xfff2b0,panelColor:0xfffbd0,
 intro:['Una habitación normal. Nada fuera de lugar.','…el suelo cede…'],   // quitar esta línea = sin secuencia inicial
 // Texturas de alta resolución con relieve (bump): papel pintado, moqueta húmeda y techo de placas perforadas
 textures:()=>{const{mk,tex,fbm,mul,mulF,grain,blob,gray,prng}=BK.tx;
  const wall=mk(512,1024,(x,w,h)=>{x.fillStyle='#dacd73';x.fillRect(0,0,w,h);
   for(let i=0;i<w;i+=64){x.fillStyle='rgba(150,118,30,.20)';x.fillRect(i,0,32,h);x.fillStyle='rgba(120,92,20,.35)';x.fillRect(i+30,0,2,h);x.fillStyle='rgba(240,225,140,.22)';x.fillRect(i+32,0,2,h)}
   x.strokeStyle='rgba(110,85,20,.22)';x.lineWidth=2;for(let yy=40;yy<h-110;yy+=96)for(let xx=16;xx<w;xx+=64){x.beginPath();x.moveTo(xx,yy-14);x.lineTo(xx+12,yy);x.lineTo(xx,yy+14);x.lineTo(xx-12,yy);x.closePath();x.stroke();x.fillStyle='rgba(110,85,20,.12)';x.fill()}
   const r=prng(5);for(let i=0;i<7;i++)blob(x,w,h,r()*w,h*.45+r()*h*.55,60+r()*110,'90,62,10',.22);
   for(let i=0;i<5;i++){const xx=r()*w,yy=r()*h*.6,l=80+r()*220,g=x.createLinearGradient(0,yy,0,yy+l);g.addColorStop(0,'rgba(80,55,10,0)');g.addColorStop(.3,'rgba(80,55,10,.25)');g.addColorStop(1,'rgba(80,55,10,0)');x.fillStyle=g;x.fillRect(xx,yy,3+r()*6,l)}
   const gr=x.createLinearGradient(0,h*.72,0,h);gr.addColorStop(0,'rgba(70,45,5,0)');gr.addColorStop(1,'rgba(70,45,5,.5)');x.fillStyle=gr;x.fillRect(0,h*.72,w,h*.28);
   x.fillStyle='#5b4a22';x.fillRect(0,h-84,w,84);x.fillStyle='#7a6532';x.fillRect(0,h-84,w,6);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,h-78,w,4);
   x.fillStyle='#a8944a';x.fillRect(0,0,w,18);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,18,w,4);
   mul(x,w,h,fbm(w,h,11),.35);grain(x,w,h,14,3)});
  const floor=mk(1024,1024,(x,w,h)=>{x.fillStyle='#b4a34f';x.fillRect(0,0,w,h);const r=prng(21);
   for(let i=0;i<10;i++)blob(x,w,h,r()*w,r()*h,70+r()*160,i%3?'60,45,10':'40,32,8',.22+r()*.15);
   mulF(x,w,h,(i,j)=>((i>>1)+(j>>1))&1?.62:.38,.14);
   mul(x,w,h,fbm(w,h,31,[2,4,8,16,64],[.3,.25,.2,.15,.1]),.5);grain(x,w,h,26,4)});
  const ceil=mk(512,512,(x,w,h)=>{x.fillStyle='#dcd6b5';x.fillRect(0,0,w,h);const r=prng(7),t=w/4;
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=`rgba(${r()<.5?'120,100,40':'255,245,200'},${.04+r()*.07})`;x.fillRect(i*t,j*t,t,t)}
   x.fillStyle='rgba(60,50,25,.55)';for(let i=0;i<=4;i++){x.fillRect(i*t-2,0,4,h);x.fillRect(0,i*t-2,w,4)}
   x.fillStyle='rgba(255,250,225,.5)';for(let i=0;i<=4;i++){x.fillRect(i*t+2,0,1,h);x.fillRect(0,i*t+2,w,1)}
   for(let k=0;k<2200;k++){x.fillStyle=`rgba(70,60,30,${.25+r()*.3})`;x.beginPath();x.arc(r()*w,r()*h,.8+r()*1.2,0,6.3);x.fill()}
   for(let i=0;i<6;i++)blob(x,w,h,r()*w,r()*h,40+r()*90,'120,90,20',.2);
   mul(x,w,h,fbm(w,h,5),.3);grain(x,w,h,10,2)});
  return{wall:tex(wall,2,1),floor:tex(floor,40,40),ceil:tex(ceil,80,80),wallBump:tex(gray(wall),2,1),floorBump:tex(gray(floor),40,40),ceilBump:tex(gray(ceil),80,80),bumpScale:{wall:.7,floor:1.4,ceil:.8}}},
 // Arquitectura por bloques de 16 m: pasillos de 2,4 m entre bloques; cada bloque es una sala con pilares, un laberinto o una mezcla (siempre con puertas a los 4 lados, así todo es alcanzable)
 generate(cx,cz,hh,a){const{S,CH}=a,tx=BK.tx,B=16,N=6,cell=13.6/N,len=cell+.3,W=[],P=[],L=[],PR=[];
  const x0=(cx*CH-.5)*S,x1=x0+CH*S,z0=(cz*CH-.5)*S,z1=z0+CH*S;
  for(let bi=Math.ceil((x0-8)/B);bi<Math.ceil((x1-8)/B);bi++)for(let bj=Math.ceil((z0-8)/B);bj<Math.ceil((z1-8)/B);bj++){
   const mx=B*bi+8,mz=B*bj+8,ox=mx-6.8,oz=mz-6.8,h=n=>hh(bi,bj,n),r=h(100),type=r<.28?0:r<.62?1:2,red=h(101)<.06?1:0;
   const door=s=>{const i=h(110+s)*N|0,j=h(120+s)<(type?.35:1)?(i+3)%N:i;return c=>c===i||c===j};
   for(let c=0;c<N;c++){const t=(c+.5)*cell;
    if(!door(0)(c))W.push([ox+t,oz,0,len]);if(!door(1)(c))W.push([ox+t,oz+13.6,0,len]);
    if(!door(2)(c))W.push([ox,oz+t,1,len]);if(!door(3)(c))W.push([ox+13.6,oz+t,1,len])}
   if(type===0){for(const i of[2,4])for(const j of[2,4])if(h(140+i*7+j)>.12)P.push([ox+i*cell,oz+j*cell,1.1]);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++)L.push([ox+(i+.5)*cell,oz+(j+.5)*cell,h(150+j*N+i)<.12,1,red])}
   else{const rnd=tx.prng(h(130)*1e9|0),vis=new Uint8Array(N*N),oE=new Uint8Array(N*N),oS=new Uint8Array(N*N),st=[rnd()*N*N|0];vis[st[0]]=1;
    while(st.length){const c=st[st.length-1],i=c%N,j=c/N|0,nb=[];if(i<N-1&&!vis[c+1])nb.push(0);if(i>0&&!vis[c-1])nb.push(1);if(j<N-1&&!vis[c+N])nb.push(2);if(j>0&&!vis[c-N])nb.push(3);
     if(!nb.length){st.pop();continue}const d=nb[rnd()*nb.length|0];let n;if(d===0){n=c+1;oE[c]=1}else if(d===1){n=c-1;oE[n]=1}else if(d===2){n=c+N;oS[c]=1}else{n=c-N;oS[n]=1}vis[n]=1;st.push(n)}
    if(type===2)for(let c=0;c<N*N;c++){if(rnd()<.3)oE[c]=1;if(rnd()<.3)oS[c]=1}
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const c=j*N+i;
     if(i<N-1&&!oE[c])W.push([ox+(i+1)*cell,oz+(j+.5)*cell,1,len]);
     if(j<N-1&&!oS[c])W.push([ox+(i+.5)*cell,oz+(j+1)*cell,0,len]);
     if(rnd()<(red?.3:.55))L.push([ox+(i+.5)*cell,oz+(j+.5)*cell,rnd()<.15,0,red])}}
   for(const t of[-4,4]){if(h(160+t)<.75)L.push([B*bi,mz+t,h(162+t)<.12,0,0]);if(h(170+t)<.75)L.push([mx+t,B*bj,h(172+t)<.12,0,0])}
   if(h(180)<.6)L.push([B*bi,B*bj,false,1,0]);
   if(h(190)<.18)PR.push({id:'cartel',x:ox+1.5*cell+.5,z:oz+1.5*cell+.5})}
  return{walls:W,pillars:P,lights:L,props:PR}},
 // Objetos por sector: cuántos y con qué peso (ids registrados en items.js)
 loot:{count:[4,6],table:{almond:.32,food:.28,med:.18,note:.22}},
 // Salida: aparece tras explorar "minVisited" sectores; "to" = id del siguiente nivel
 exit:{minVisited:10,to:'level1',place:a=>{const G=a.G,an=a.hash(G.seed,1,2,3)*6.2832,d=30+a.hash(G.seed,4,5,6)*15,bi=Math.round(G.x/16+Math.cos(an)*d),bj=Math.round(G.z/16+Math.sin(an)*d);
   return{x:16*bi+1.2,z:16*bj+1.2+2.5*(13.6/6),r:1,len:2.4}}},
 // Eventos periódicos [min,max] segundos
 events:[{every:[90,200],run:a=>{a.rebuildFar(40);a.sanity(-1)}},{every:[50,130],run:a=>a.oddSound()}],
 // Distant Figure (fenómeno ambiental original)
 onEnter(a){if(!this.fig){const mt=new a.THREE.MeshBasicMaterial({color:0x030201,fog:false}),g=new a.THREE.Group(),b=new a.THREE.Mesh(new a.THREE.BoxGeometry(.5,1.5,.28),mt),h=new a.THREE.Mesh(new a.THREE.BoxGeometry(.26,.28,.26),mt);b.position.y=.75;h.position.y=1.65;g.add(b,h);this.fig=g;this.t=0;this.seen=false;this.next=70}
  this.fig.visible=false;a.scene.add(this.fig)},
 onLeave(a){if(this.fig)a.scene.remove(this.fig)},
 update(a,dt){const f=this.fig,G=a.G,fx=-Math.sin(G.yaw),fz=-Math.cos(G.yaw);
  if(f.visible){this.t+=dt;const dx=f.position.x-G.x,dz=f.position.z-G.z,d=Math.hypot(dx,dz),dot=(dx*fx+dz*fz)/d;
   if(!this.seen&&dot>.7){this.seen=true;a.sanity(-6)}
   if(d<10||this.t>14||(this.seen&&dot<0))f.visible=false}
  else if((this.next-=dt)<=0){this.next=70+Math.random()*120;for(let i=0;i<8;i++){const an=G.yaw+(Math.random()-.5)*1.6,x=G.x-Math.sin(an)*19,z=G.z-Math.cos(an)*19;if(!a.blocked(x,z,.5)){f.position.set(x,0,z);f.rotation.y=Math.atan2(G.x-x,G.z-z);this.t=0;this.seen=false;f.visible=true;break}}}}
});
