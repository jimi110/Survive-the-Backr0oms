// NIVEL 1 — Habitable Zone (base inicial: hormigón, salas más abiertas y oscuras). Amplíalo a tu gusto.
BK.registerLevel({
 id:'level1',name:'Level 1',sub:'Habitable Zone',
 fog:{color:0x2a2c2e,density:.06},ambient:{color:0x8a9098,intensity:.45},lightColor:0xd8e8ff,panelColor:0xdfeaff,
 textures:()=>{const{mk,tex,fbm,mul,grain,blob,gray,prng}=BK.tx;
  const wall=mk(512,1024,(x,w,h)=>{x.fillStyle='#8c8f91';x.fillRect(0,0,w,h);const r=prng(41);
   for(let k=0;k<4;k++){x.fillStyle='rgba(30,32,34,.5)';x.fillRect(0,k*256,w,3);x.fillStyle='rgba(220,224,228,.25)';x.fillRect(0,k*256+3,w,2)}
   for(let i=0;i<2;i++)for(let k=0;k<4;k++){x.fillStyle='rgba(25,27,29,.6)';x.beginPath();x.arc(128+i*256,128+k*256,6,0,6.3);x.fill();x.fillStyle='rgba(210,214,218,.3)';x.beginPath();x.arc(128+i*256,126+k*256,5,0,6.3);x.fill()}
   for(let i=0;i<8;i++){const xx=r()*w,yy=r()*h*.5,l=120+r()*300,g=x.createLinearGradient(0,yy,0,yy+l);g.addColorStop(0,'rgba(110,60,25,0)');g.addColorStop(.4,'rgba(110,60,25,.28)');g.addColorStop(1,'rgba(110,60,25,0)');x.fillStyle=g;x.fillRect(xx,yy,2+r()*8,l)}
   for(let i=0;i<6;i++)blob(x,w,h,r()*w,r()*h,50+r()*120,'40,42,44',.25);
   x.fillStyle='#e0b020';x.fillRect(0,h-150,w,10);x.fillStyle='rgba(40,40,40,.55)';x.fillRect(0,h-140,w,140);
   mul(x,w,h,fbm(w,h,43),.4);grain(x,w,h,16,5)});
  const floor=mk(1024,1024,(x,w,h)=>{x.fillStyle='#606264';x.fillRect(0,0,w,h);const r=prng(51);
   for(let i=0;i<9;i++)blob(x,w,h,r()*w,r()*h,60+r()*160,i%2?'25,26,28':'150,150,150',.2);
   x.strokeStyle='rgba(15,15,17,.55)';x.lineWidth=3;x.strokeRect(0,0,w,h);x.strokeStyle='rgba(180,184,188,.2)';x.lineWidth=1;x.strokeRect(4,4,w-8,h-8);
   x.strokeStyle='rgba(20,20,22,.6)';x.lineWidth=1.4;for(let c=0;c<5;c++){let px=r()*w,py=r()*h;x.beginPath();x.moveTo(px,py);for(let s=0;s<24;s++){px+=(r()-.5)*40;py+=(r()-.3)*34;x.lineTo(px,py)}x.stroke()}
   mul(x,w,h,fbm(w,h,53,[2,4,8,16,64],[.3,.25,.2,.15,.1]),.45);grain(x,w,h,20,6)});
  const ceil=mk(512,512,(x,w,h)=>{x.fillStyle='#6f7377';x.fillRect(0,0,w,h);const r=prng(61);x.fillStyle='rgba(20,22,24,.45)';x.fillRect(0,0,w,4);x.fillRect(0,0,4,h);
   for(let i=0;i<7;i++)blob(x,w,h,r()*w,r()*h,50+r()*100,'30,32,34',.3);mul(x,w,h,fbm(w,h,63),.45);grain(x,w,h,18,7)});
  return{wall:tex(wall,2,1),floor:tex(floor,40,40),ceil:tex(ceil,80,80),wallBump:tex(gray(wall),2,1),floorBump:tex(gray(floor),40,40),ceilBump:tex(gray(ceil),80,80),bumpScale:{wall:.9,floor:1,ceil:.9}}},
 generate:BK.gen.maze({wallV:.35,wallH:.22,pillar:.18,light:.3,dead:.3,props:[{id:'cartel',p:.006}]}),
 loot:{count:[3,6],table:{almond:.3,food:.3,med:.2,note:.2}},
 exit:{minVisited:12,to:null,place:a=>a.farExit(100,160),endText:['NIVEL 1 — HABITABLE ZONE','Has llegado hasta aquí. Continuará…']},
 events:[{every:[60,140],run:a=>a.oddSound()}],
 onEnter:a=>a.toast('Nivel 1 — Habitable Zone',3500)
});
