// NIVEL 0 — Threshold. Plantilla para niveles nuevos: copia este archivo. Salidas según el mapa conceptual (mapa.html).
const G0=BK.gen.blocks({B:24,N:8,Cw:3,red:.06});
// Salida: (destino, tipo, nombre, sectores mínimos explorados, distancia mín/máx en metros, semilla, extras)
// tipos: wall = pared parpadeante, door = puerta metálica, zone = zona que se cruza andando (con cambio gradual de ambiente)
// Si el nivel de destino aún no existe, la salida no aparece hasta que lo crees (basta con registrarlo).
const X0=(to,kind,label,min,dmin,dmax,salt,extra)=>({to,kind,label,minVisited:min,place:kind==='zone'?a=>a.zoneAt(dmin,dmax,salt):a=>BK.gen.exitAt(G0,a,dmin,dmax,salt),...extra});
BK.registerLevel({
 id:'level0',info:{"cls": "Clase 1 · seguro", "desc": "Laberinto de habitaciones y pasillos amarillos, moqueta húmeda y fluorescentes que zumban.", "goal": "Explora y busca la pared que parpadea (Nivel 1). También hay zonas que cambian poco a poco el ambiente.", "danger": "Sin entidades confirmadas. La soledad desgasta la cordura. No bebas de los charcos."},name:'Level 0',sub:'Threshold',lat:24,
 fog:{color:0xb5a458,density:.04},ambient:{color:0xfff4d8,intensity:.6},lightColor:0xfff2b0,panelColor:0xfffbd0,
 intro:true,   // secuencia inicial: habitación normal, el suelo cede y caes desde arriba
 textures:()=>BK.tx.office(),
 generate:G0,
 loot:{count:[4,6],table:{almond:.32,food:.28,med:.18,note:.22}},
 exits:[
  X0('level1','wall','Level 1 · Habitable Zone',10,520,780,1),
  X0('level0_11','zone','Level 0.11 · Water Damage',6,260,380,2,{tint:{fog:0x77804f,amb:0x9a9e62}}),
  X0('manila','zone','The Manila Room',8,750,1000,3),
  X0('level0_1','door','Level 0.1 · Zenith Station',8,420,600,4),
  X0('level0_2','zone','Level 0.2 · Remodeled Mess',8,330,480,5,{tint:{fog:0xd3cbb0,amb:0xe0d8bc}}),
  X0('level0_3','zone','Level 0.3 · The Icy Rooms',8,560,760,6,{tint:{fog:0xbcd8ec,amb:0xc8e0f4}}),
  X0('level_m1','door','Level -1',10,600,800,7),X0('level13','wall','Level 13',10,650,850,8),
  X0('level27','door','Level 27',10,700,900,9),X0('level427','wall','Level 427',12,800,1000,10),X0('void','wall','The Void',14,900,1100,11)],
 events:[{every:[90,200],run:a=>{a.rebuildFar(40);a.sanity(-1)}},{every:[50,130],run:a=>a.oddSound()}],
 ents:[{id:'figure',every:[70,190],max:1}]   // Distant Figure: fenómeno ambiental original; el Nivel 0 no tiene entidades confirmadas
});
