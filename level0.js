// NIVEL 0 — Threshold. Plantilla para crear niveles nuevos: copia este archivo.
BK.registerLevel({
 id:'level0',name:'Level 0',sub:'Threshold',
 fog:{color:0x6e6128,density:.07},ambient:{color:0xcfc080,intensity:.4},lightColor:0xfff2b0,panelColor:0xfffbd0,
 intro:['Una habitación normal. Nada fuera de lugar.','…el suelo cede…'],   // quitar esta línea = sin secuencia inicial
 // Texturas de alta resolución con relieve (bump): papel pintado, moqueta húmeda y techo de placas perforadas
 textures:()=>{const{mk,tex,fbm,mul,mulF,grain,blob,gray,prng}=BK.tx;
  const wall=mk(512,1024,(x,w,h)=>{x.fillStyle='#c8b45a';x.fillRect(0,0,w,h);
   for(let i=0;i<w;i+=64){x.fillStyle='rgba(150,118,30,.20)';x.fillRect(i,0,32,h);x.fillStyle='rgba(120,92,20,.35)';x.fillRect(i+30,0,2,h);x.fillStyle='rgba(240,225,140,.22)';x.fillRect(i+32,0,2,h)}
   x.strokeStyle='rgba(110,85,20,.22)';x.lineWidth=2;for(let yy=40;yy<h-110;yy+=96)for(let xx=16;xx<w;xx+=64){x.beginPath();x.moveTo(xx,yy-14);x.lineTo(xx+12,yy);x.lineTo(xx,yy+14);x.lineTo(xx-12,yy);x.closePath();x.stroke();x.fillStyle='rgba(110,85,20,.12)';x.fill()}
   const r=prng(5);for(let i=0;i<7;i++)blob(x,w,h,r()*w,h*.45+r()*h*.55,60+r()*110,'90,62,10',.22);
   for(let i=0;i<5;i++){const xx=r()*w,yy=r()*h*.6,l=80+r()*220,g=x.createLinearGradient(0,yy,0,yy+l);g.addColorStop(0,'rgba(80,55,10,0)');g.addColorStop(.3,'rgba(80,55,10,.25)');g.addColorStop(1,'rgba(80,55,10,0)');x.fillStyle=g;x.fillRect(xx,yy,3+r()*6,l)}
   const gr=x.createLinearGradient(0,h*.72,0,h);gr.addColorStop(0,'rgba(70,45,5,0)');gr.addColorStop(1,'rgba(70,45,5,.5)');x.fillStyle=gr;x.fillRect(0,h*.72,w,h*.28);
   x.fillStyle='#5b4a22';x.fillRect(0,h-84,w,84);x.fillStyle='#7a6532';x.fillRect(0,h-84,w,6);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,h-78,w,4);
   x.fillStyle='#a8944a';x.fillRect(0,0,w,18);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,18,w,4);
   mul(x,w,h,fbm(w,h,11),.35);grain(x,w,h,14,3)});
  const floor=mk(1024,1024,(x,w,h)=>{x.fillStyle='#867330';x.fillRect(0,0,w,h);const r=prng(21);
   for(let i=0;i<10;i++)blob(x,w,h,r()*w,r()*h,70+r()*160,i%3?'60,45,10':'40,32,8',.22+r()*.15);
   mulF(x,w,h,(i,j)=>((i>>1)+(j>>1))&1?.62:.38,.14);
   mul(x,w,h,fbm(w,h,31,[2,4,8,16,64],[.3,.25,.2,.15,.1]),.5);grain(x,w,h,26,4)});
  const ceil=mk(512,512,(x,w,h)=>{x.fillStyle='#c5bc96';x.fillRect(0,0,w,h);const r=prng(7),t=w/4;
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=`rgba(${r()<.5?'120,100,40':'255,245,200'},${.04+r()*.07})`;x.fillRect(i*t,j*t,t,t)}
   x.fillStyle='rgba(60,50,25,.55)';for(let i=0;i<=4;i++){x.fillRect(i*t-2,0,4,h);x.fillRect(0,i*t-2,w,4)}
   x.fillStyle='rgba(255,250,225,.5)';for(let i=0;i<=4;i++){x.fillRect(i*t+2,0,1,h);x.fillRect(0,i*t+2,w,1)}
   for(let k=0;k<2200;k++){x.fillStyle=`rgba(70,60,30,${.25+r()*.3})`;x.beginPath();x.arc(r()*w,r()*h,.8+r()*1.2,0,6.3);x.fill()}
   for(let i=0;i<6;i++)blob(x,w,h,r()*w,r()*h,40+r()*90,'120,90,20',.2);
   mul(x,w,h,fbm(w,h,5),.3);grain(x,w,h,10,2)});
  return{wall:tex(wall,2,1),floor:tex(floor,40,40),ceil:tex(ceil,80,80),wallBump:tex(gray(wall),2,1),floorBump:tex(gray(floor),40,40),ceilBump:tex(gray(ceil),80,80),bumpScale:{wall:.7,floor:1.4,ceil:.8}}},
 // Arquitectura: probabilidades de pared vertical/horizontal, pilares, luces, luces muertas y props por celda
 generate:BK.gen.maze({wallV:.6,wallH:.38,pillar:.07,light:.5,dead:.2,props:[{id:'cartel',p:.004}]}),
 // Objetos por sector: cuántos y con qué peso (ids registrados en items.js)
 loot:{count:[3,5],table:{almond:.32,food:.28,med:.18,note:.22}},
 // Salida: aparece tras explorar "minVisited" sectores; "to" = id del siguiente nivel
 exit:{minVisited:10,to:'level1',place:a=>a.farExit(120,180)},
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
