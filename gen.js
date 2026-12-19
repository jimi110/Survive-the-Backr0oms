// GENERADORES de mundo reutilizables. BK.gen.maze (cuadrícula, ya existente) y BK.gen.blocks: bloques con pasillos entre ellos,
// salas grandes con pilares y laberintos. Siempre hay puertas a los 4 lados, así que todo es alcanzable.
BK.gen.blocks=(o={})=>{
 o={B:24,N:8,Cw:3,hall:.28,maze:.34,pil:1.1,pilSkip:.12,lightP:.55,dead:.15,hallDead:.12,red:0,cartel:.18,crates:0,...o};
 const{B,N,Cw}=o,I=B-Cw,cell=I/N,len=cell+.3,h2=B/2;
 const fn=(cx,cz,hh,a)=>{const{S,CH}=a,tx=BK.tx,W=[],P=[],L=[],PR=[],DE=[],SO=[];
  const x0=(cx*CH-.5)*S,x1=x0+CH*S,z0=(cz*CH-.5)*S,z1=z0+CH*S;
  for(let bi=Math.ceil((x0-h2)/B);bi<Math.ceil((x1-h2)/B);bi++)for(let bj=Math.ceil((z0-h2)/B);bj<Math.ceil((z1-h2)/B);bj++){
   const mx=B*bi+h2,mz=B*bj+h2,ox=mx-I/2,oz=mz-I/2,h=n=>hh(bi,bj,n),r=h(100),type=r<o.hall?0:r<o.hall+o.maze?1:2,red=h(101)<o.red?1:0;
   const door=s=>{const i=h(110+s)*N|0,j=h(120+s)<(type?.35:1)?(i+N/2)%N:i;return c=>c===i||c===j},d0=door(0),d1=door(1),d2=door(2),d3=door(3);
   for(let c=0;c<N;c++){const t=(c+.5)*cell;if(!d0(c))W.push([ox+t,oz,0,len]);if(!d1(c))W.push([ox+t,oz+I,0,len]);if(!d2(c))W.push([ox,oz+t,1,len]);if(!d3(c))W.push([ox+I,oz+t,1,len])}
   if(type===0){for(let i=2;i<N;i+=2)for(let j=2;j<N;j+=2)if(h(300+i*10+j)>o.pilSkip)P.push([ox+i*cell,oz+j*cell,o.pil]);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++)L.push([ox+(i+.5)*cell,oz+(j+.5)*cell,h(400+j*N+i)<o.hallDead,1,red])}
   else{const rnd=tx.prng(h(130)*1e9|0),vis=new Uint8Array(N*N),oE=new Uint8Array(N*N),oS=new Uint8Array(N*N),st=[rnd()*N*N|0];vis[st[0]]=1;
    while(st.length){const c=st[st.length-1],i=c%N,j=c/N|0,nb=[];if(i<N-1&&!vis[c+1])nb.push(0);if(i>0&&!vis[c-1])nb.push(1);if(j<N-1&&!vis[c+N])nb.push(2);if(j>0&&!vis[c-N])nb.push(3);
     if(!nb.length){st.pop();continue}const d=nb[rnd()*nb.length|0];let n;if(d===0){n=c+1;oE[c]=1}else if(d===1){n=c-1;oE[n]=1}else if(d===2){n=c+N;oS[c]=1}else{n=c-N;oS[n]=1}vis[n]=1;st.push(n)}
    if(type===2)for(let c=0;c<N*N;c++){if(rnd()<.3)oE[c]=1;if(rnd()<.3)oS[c]=1}
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const c=j*N+i;
     if(i<N-1&&!oE[c])W.push([ox+(i+1)*cell,oz+(j+.5)*cell,1,len]);
     if(j<N-1&&!oS[c])W.push([ox+(i+.5)*cell,oz+(j+1)*cell,0,len]);
     if(rnd()<(red?o.lightP*.5:o.lightP))L.push([ox+(i+.5)*cell,oz+(j+.5)*cell,rnd()<o.dead,0,red])}}
   const q=B/4;[[0,-q],[1,q]].forEach(([k,t])=>{if(h(600+k)<.75)L.push([B*bi,mz+t,h(610+k)<o.dead,0,0]);if(h(620+k)<.75)L.push([mx+t,B*bj,h(630+k)<o.dead,0,0])});
   if(h(640)<.6)L.push([B*bi,B*bj,false,1,0]);
   if(o.pipes){const Hh=a.H;DE.push([B*bi,Hh-.7,mz,.3,.3,B,'pipe'],[mx,Hh-.95,B*bj,B,.3,.3,'pipe']);if(type)for(let j=0;j<N;j+=2)DE.push([mx,Hh-.5,oz+(j+.5)*cell,I,.28,.28,'pipe'])}
   (o.props||[]).forEach((q,k)=>{if(h(800+k)<q.p)PR.push({id:q.id,x:ox+(1.5+(h(810+k)*5|0))*cell+.5,z:oz+(1.5+(h(820+k)*5|0))*cell+.5})});
   if(h(700)<o.cartel)PR.push({id:'cartel',x:ox+1.5*cell+.5,z:oz+1.5*cell+.5});
   if(o.crates&&h(710)<o.crates)SO.push([ox+(2+(h(711)*4|0))*cell,oz+(2+(h(712)*4|0))*cell,1.5,1.1,1,'wood'])}
  return{walls:W,pillars:P,lights:L,props:PR,decor:DE,solids:SO}};
 fn.cfg={B,N,Cw,cell,len,I};return fn};
// Salida montada en la pared de un bloque lejano (alcanzable desde el pasillo). dmin/dmax en metros.
BK.gen.exitAt=(fn,a,dmin,dmax,salt=0)=>{const{B,Cw,cell}=fn.cfg,G=a.G,an=a.hash(G.seed,salt,2,3)*6.2832,d=dmin+a.hash(G.seed,salt,5,6)*(dmax-dmin);
 return{x:B*Math.round(G.x/B+Math.cos(an)*d/B)+Cw/2,z:B*Math.round(G.z/B+Math.sin(an)*d/B)+Cw/2+2.5*cell,r:1,len:cell}};

// Hangar colosal: columnas cada 9 m, pilas de contenedores, pasillos de servicio, vigas, tuberías y charcos. Todo abierto y alcanzable.
BK.gen.hangar=(o={})=>{o={g:9,col:1.1,stack:.38,corr:.18,dead:.3,lightP:1,...o};const g=o.g,m4=i=>((i%4)+4)%4;
 const fn=(cx,cz,hh,a)=>{const{S,CH}=a,H=a.H,W=[],P=[],L=[],SO=[],DE=[],x0=(cx*CH-.5)*S,x1=x0+CH*S,z0=(cz*CH-.5)*S,z1=z0+CH*S,i0=Math.ceil(x0/g),i1=Math.ceil(x1/g),j0=Math.ceil(z0/g),j1=Math.ceil(z1/g);
  for(let i=i0;i<i1;i++)for(let j=j0;j<j1;j++){P.push([g*i,g*j,o.col]);const mx=g*i+g/2,mz=g*j+g/2,c=hh(Math.floor(i/4),j,900)<o.corr,dead=hh(i,j,930)<o.dead;
   if(c){if(m4(i)===1||m4(i)===2)for(const s of[-1,1])if(hh(i,j,910+s)>.22)W.push([mx,mz+s*1.45,0,g]);if(hh(i,j,935)<o.lightP)L.push([mx,mz,dead,0,0])}
   else{if(hh(i,j,920)<o.stack){const r=hh(i,j,921)<.5;SO.push([mx,mz,r?5.5:3,r?3:5.5,2.4,'crate']);
     if(hh(i,j,922)<.5)SO.push([mx+(hh(i,j,923)-.5)*2,mz+(hh(i,j,924)-.5)*2,1.4,1.4,1.1,'wood'])}
    if(hh(i,j,925)<.16)SO.push([mx+2.6,mz-2.6,.65,.65,.95,'barrel'],[mx+3.35,mz-2.5,.65,.65,.95,'barrel']);
    if(hh(i,j,936)<o.lightP)L.push([mx,mz,dead,1,0]);
    if(hh(i,j,940)<.3){const w=2+hh(i,j,941)*3.5;DE.push([mx+(hh(i,j,942)-.5)*5,.012,mz+(hh(i,j,943)-.5)*5,w,.01,w*.7,'puddle'])}}
   // Líneas de aparcamiento pintadas y topes de rueda: garaje, no hangar vacío
   if(m4(j)===0)DE.push([mx,.015,g*j+2.2,g*.86,.03,.14,'line']);
   if(m4(i)===2&&hh(i,j,960)<.5)DE.push([g*i+2.2,.09,mz,.18,.18,1.7,'dark'])}
  for(let j=j0;j<j1;j++){DE.push([(x0+x1)/2,H-.5,g*j,x1-x0+2,.5,.35,'steel']);if(!(j&1))DE.push([(x0+x1)/2,H-1.5,g*j+1.6,x1-x0+2,.28,.28,'pipe'])}
  for(let i=i0;i<i1;i++){DE.push([g*i,H-.5,(z0+z1)/2,.35,.5,z1-z0+2,'steel']);if(i&1)DE.push([g*i+1.6,H-1.9,(z0+z1)/2,.28,.28,z1-z0+2,'pipe'])}
  return{walls:W,pillars:P,lights:L,solids:SO,decor:DE}};
 fn.cfg={g,corr:o.corr,stack:o.stack};return fn};
BK.gen.hangarExit=(fn,a,dmin,dmax,salt=0)=>{const{g}=fn.cfg,G=a.G,an=a.hash(G.seed,salt,2,3)*6.2832,d=dmin+a.hash(G.seed,salt,5,6)*(dmax-dmin),h0=(x,z,n)=>a.hash(x,z,n,G.seed);
 let i=Math.round((G.x+Math.cos(an)*d)/g),j=Math.round((G.z+Math.sin(an)*d)/g);
 for(let k=0;k<30;k++){if(!(h0(Math.floor(i/4),j,900)<fn.cfg.corr)&&!(h0(i,j,920)<fn.cfg.stack))break;i++}
 return{x:g*i+g/2,z:g*j+g/2,r:h0(i,j,950)<.5?1:0,len:2.4}};

// BK.gen.lobby — Nivel 0 fiel a las imágenes clásicas: salas amplias de pilares y habitaciones
// comunicadas por vanos anchos, SIN el anillo de pasillos largos de BK.gen.blocks.
// Zonas de 24 m: sala de pilares (55%), habitaciones tabicadas con puertas anchas (30%),
// alcobas en U (15%). Paredes de borde parciales con 2-3 vanos por lado (borde canónico:
// solo se dibujan oeste y norte, así el vecino no duplica ni contradice la abertura).
// Verticalidad: salas a distinta cota con rampas entre zonas (LV.elev en el motor), sin bloques.
BK.gen.lobby=(o={})=>{
 o={B:24,hall:.55,rooms:.3,red:.04,dead:.14,lightP:.45,cartel:.12,pipes:0,pil:1.05,furn:0,icicles:0,debris:0,brokenCeil:0,blueWall:0,theme:'',...o};
 const B=o.B,cell=3,N=B/cell,h2=B/2;
 const fn=(cx,cz,hh,a)=>{const{S,CH}=a,W=[],P=[],L=[],PR=[],DE=[],SO=[];
  const x0=(cx*CH-.5)*S,x1=x0+CH*S,z0=(cz*CH-.5)*S,z1=z0+CH*S;
  for(let bi=Math.ceil((x0-h2)/B);bi<Math.ceil((x1-h2)/B);bi++)for(let bj=Math.ceil((z0-h2)/B);bj<Math.ceil((z1-h2)/B);bj++){
   const mx=B*bi,mz=B*bj,ox=mx-h2,oz=mz-h2,h=n=>hh(bi,bj,n),r=h(100),spawnZone=!bi&&!bj,type=spawnZone?0:r<o.hall?0:r<o.hall+o.rooms?1:2,red=h(101)<o.red?1:0;
   // Bordes parciales: vanos anchos garantizados; en salas, más abierto que en habitaciones
   const edge=(vert,seed)=>{const open=new Set(),nOpen=type===0?3:2;
     for(let k=0;k<nOpen;k++)open.add((hh(bi,bj,seed+k)*N)|0);
     for(let c=0;c<N;c++){if(open.has(c))continue;if(hh(bi,bj,seed+10+c)>(type===0?.62:.92))continue;
      const t=ox+(c+.5)*cell,tz=oz+(c+.5)*cell;
      if(vert)W.push([ox,tz,1,cell+.3]);else W.push([t,oz,0,cell+.3])}};
   edge(1,900);edge(0,920);
   if(type===0){ // sala casi infinita de pilares, algún tabique corto que no cierra el paso
    for(let i=1;i<N;i+=2)for(let j=1;j<N;j+=2)if(h(300+i*10+j)>.1&&!(spawnZone&&Math.abs(ox+i*cell)<5&&Math.abs(oz+j*cell)<5))P.push([ox+i*cell,oz+j*cell,o.pil]);
    for(let k=0;k<3;k++)if(h(350+k)<.55){const v=h(360+k)<.5,l=cell*(1+(h(370+k)*2|0));
     W.push([ox+(1.5+(h(380+k)*5|0))*cell,oz+(1.5+(h(390+k)*5|0))*cell,v?1:0,l+.3])}
   }else if(type===1){ // habitaciones: dos tabiques en cruz con vanos desplazados
    const gx=1+(h(410)*6|0),gz=1+(h(411)*6|0);
    for(let c=0;c<N;c++){if(c!==gx)W.push([ox+(c+.5)*cell,mz,0,cell+.3]);if(c!==gz)W.push([mx,oz+(c+.5)*cell,1,cell+.3])}
    if(h(412)<.6)P.push([ox+cell*2,oz+cell*2,o.pil]);if(h(413)<.6)P.push([ox+cell*6,oz+cell*6,o.pil]);
   }else{ // alcobas en U abiertas a la sala vecina
    for(let k=0;k<2;k++){const ax=ox+(2+k*4)*cell,az=oz+(2+((h(420+k)*4)|0))*cell;
     W.push([ax,az-cell,0,cell*2+.3],[ax-cell,az,1,cell*2+.3],[ax+cell,az,1,cell*2+.3])}
    P.push([mx,mz,o.pil]);
   }
   // Verticalidad real: la cota de la sala la pone el motor (LV.elev); aquí no hay bloques.
   // Tuberías oxidadas pegadas al techo en niveles degradados/industriales (o.pipes)
   if(o.pipes&&h(510)<o.pipes){const v=h(511)<.5;DE.push(v?[mx-h2+1.2,a.H-.45,mz,.28,.28,B,'pipe']:[mx,a.H-.45,mz-h2+1.2,B,.28,.28,'pipe'])}
   // Fluorescentes en retícula irregular (como la wiki: colocación inconsistente)
   for(let i=0;i<N;i++)for(let j=0;j<N;j++){const q=h(600+j*N+i);
    if(q<o.lightP)L.push([ox+(i+.5)*cell+(h(700+j*N+i)-.5)*.8,oz+(j+.5)*cell+(h(800+j*N+i)-.5)*.8,h(900+j*N+i)<o.dead,1,red])}
   // Mobiliario de oficina reformada (0.2): sofá, sillón, mesa, estantería, planta — sólidos con color, nada blanco
   if(o.furn&&type!==1&&h(1500)<o.furn){const fx=ox+cell*(2+(h(1501)*4|0)),fz=oz+cell*(2+(h(1502)*4|0)),v=h(1503)<.5;
    SO.push([fx,fz,v?2.3:.95,v?.95:2.3,.62,h(1504)<.6?'sofa':'sofa2'],[fx+(v?0:1.9),fz+(v?1.9:0),.85,.85,.72,'chair'],
     [fx+(v?2.6:0),fz+(v?0:2.6),1.5,.8,.74,'table'],[fx-(v?2.4:0),fz-(v?0:2.4),v?1.9:.45,v?.45:1.9,1.85,'shelf'],
     [fx+1.6,fz-1.6,.5,.5,1.15,'plant'])}
   // Pared de acento azul/gris (0.2): panel fino pegado a un borde de la zona
   if(o.blueWall&&h(1520)<o.blueWall)DE.push(h(1521)<.5?[mx,a.H/2,oz+.22,B*.7,a.H,.16,'blue']:[ox+.22,a.H/2,mz,.16,a.H,B*.7,'blue']);
   // Placas de techo caídas (0.2): huecos oscuros en el techo
   if(o.brokenCeil)for(let k=0;k<5;k++)if(h(1530+k)<o.brokenCeil)DE.push([ox+cell*(1+(h(1540+k)*6|0)),a.H-.04,oz+cell*(1+(h(1550+k)*6|0)),2.6,.07,2.6,'dark']);
   // Carámbanos (0.3): púas de hielo colgando del techo
   if(o.icicles)for(let k=0;k<14;k++)if(h(1560+k)<o.icicles){const l=.45+h(1570+k)*.85;DE.push([ox+h(1580+k)*B,a.H-l/2,oz+h(1590+k)*B,.13,l,.13,'ice'])}
   // Escombros/suciedad en el suelo (0.1, -1): cascotes pequeños oscuros
   if(o.debris)for(let k=0;k<10;k++)if(h(1600+k)<o.debris)DE.push([ox+h(1610+k)*B,.05,oz+h(1620+k)*B,.3+h(1630+k)*.55,.1,.25+h(1640+k)*.45,'rubble']);

   // Temas del mapa conceptual: decoración característica, siempre texturizada
   if(o.theme==='beams'){DE.push([mx,a.H-.55,mz,B,.55,.7,'beam'],[mx,a.H-1.25,mz,B*.72,.45,.55,'beam'],[ox+3,a.H/2,mz,.65,a.H,.65,'beam'],[ox+B-3,a.H/2,mz,.65,a.H,.65,'beam'])}
   if(o.theme==='stairs'&&h(1700)<.75){for(let s=0;s<7;s++)SO.push([ox+5+s*.85,mz+5,.85,2.2,.28+s*.28,'wood']);DE.push([ox+8,mz+6.25,0,0,0,0,'wood']);DE.pop();
    for(let s=0;s<6;s++)DE.push([ox+5.4+s*.85,.75+s*.28,mz+6.18,.09,.9,.09,'wood']);DE.push([ox+7.6,1.85,mz+6.18,6.2,.09,.09,'wood']);
    DE.push([mx,1.55,oz+.24,2.2,1.7,.12,'windowLit'],[mx-.75,1.55,oz+.32,.55,1.7,.08,'curtain'],[mx+.75,1.55,oz+.32,.55,1.7,.08,'curtain'])}
   if(o.theme==='balls'){const cols=['ballR','ballB','ballY','ballG'];for(let k=0;k<42;k++)DE.push([ox+h(1710+k)*B,.24+h(1740+k)*.22,oz+h(1770+k)*B,.46,.46,.46,cols[k%4]])}
   if(o.theme==='windows'){for(let k=0;k<3;k++)DE.push([ox+4+k*8,1.6,oz+.24,2.1,1.45,.12,h(1800+k)<.72?'windowLit':'dark'],[ox+.24,1.6,oz+5+k*7,.12,1.45,2.1,'windowLit'])}
   if(o.theme==='facade'){DE.push([mx,a.H*.62,oz+.3,B*.92,a.H*.9,.45,'facade'],[mx,a.H*.55,oz+B-.3,B*.8,a.H*.75,.45,'facade'])}
   if(o.theme==='glass'){for(let k=0;k<3;k++)DE.push([ox+4+k*8,a.H/2,mz,5.8,a.H,.1,'glass'],[mx,a.H/2,oz+4+k*8,.1,a.H,5.8,'glass'])}
   if(o.theme==='floating'){for(let k=0;k<5;k++){const bx=ox+h(1830+k)*B,bz=oz+h(1860+k)*B,by=2.2+h(1890+k)*3.2;DE.push([bx,by,bz,2+h(1920+k)*3.4,1.4+h(1950+k)*2.4,2+h(1980+k)*3,'building'],[bx,by+1.25,bz,2.4,0.28,2.4,'roof'])}}
   if(o.theme==='pool'){for(let k=0;k<4;k++)DE.push([ox+3+k*6,a.H-.12,mz,3.6,.16,5.5,'skylight'])}
   if(o.theme==='sand'){for(let k=0;k<12;k++)DE.push([ox+h(2010+k)*B,.18,oz+h(2040+k)*B,.5+h(2070+k)*1.3,.36,.45+h(2100+k)*1.1,'rock'])}
   if(o.theme==='metal'){for(let k=0;k<4;k++)DE.push([ox+3+k*6,a.H-.45,mz,.32,.32,B,'pipe']);SO.push([mx-6,mz+6,2.4,1.1,1.25,'metal'],[mx+6,mz-6,1.4,1.4,1,'barrel'])}
   if(o.theme==='dark'){if(h(2130)<.5)DE.push([mx,1.55,oz+.24,1.15,1.25,.12,'windowLit'])}
   if(h(640)<o.cartel)PR.push({id:'cartel',x:ox+1.5*cell+.5,z:oz+1.5*cell+.5});
   (o.props||[]).forEach((q,k)=>{if(h(650+k)<q.p)PR.push({id:q.id,x:ox+(1.5+(h(660+k)*5|0))*cell,z:oz+(1.5+(h(670+k)*5|0))*cell})});
  }
  return{walls:W,pillars:P,lights:L,props:PR,decor:DE,solids:SO}};
 fn.cfg={B,Cw:0,cell,N};return fn};
// Salida en el borde de una zona del lobby (pared/puerta anómala sobre la línea de tabique)
BK.gen.lobbyExit=(fn,a,dmin,dmax,salt=0)=>{const{B,cell}=fn.cfg,G=a.G,an=a.hash(G.seed,salt,2,3)*6.2832,d=dmin+a.hash(G.seed,salt,5,6)*(dmax-dmin);
 return{x:B*Math.round((G.x+Math.cos(an)*d)/B),z:B*Math.round((G.z+Math.sin(an)*d)/B)+(a.hash(G.seed,salt,7,8)*5|0)*cell-2*cell,r:1,len:cell}};
// Hueco en el suelo en el centro de una zona (romper el suelo -> Nivel 27 / Void)
BK.gen.holeAt=(fn,a,dmin,dmax,salt=0)=>{const{B}=fn.cfg,G=a.G,an=a.hash(G.seed,salt,2,3)*6.2832,d=dmin+a.hash(G.seed,salt,5,6)*(dmax-dmin);
 return{x:B*Math.round((G.x+Math.cos(an)*d)/B),z:B*Math.round((G.z+Math.sin(an)*d)/B),r:0,len:2.4}};
