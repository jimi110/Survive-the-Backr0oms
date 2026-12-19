// NIVEL 0 — Threshold / The Lobby. Salas amplias de pilares y habitaciones (BK.gen.lobby),
// sin pasillos larguísimos. Salidas según la wiki (Fandom ES + Wikidot), algo más frecuentes
// de lo realista para que el jugador pueda recorrer niveles sin explorar eternamente:
//  · vagar lejos: las salas se convierten poco a poco en el Nivel 1 (zona, sin carga)
//  · puerta blanca -> Nivel 1 · habitación Manila -> (quedarse) Nivel 1 o 2
//  · romper una pared -> Nivel -1 · romper el suelo -> Nivel 27 (raro: The Void)
//  · puertas correderas de cristal -> Nivel 13 · subniveles 0.1/0.2/0.3/0.11 por zonas
const G0=BK.gen.lobby({B:24,red:.04});
const X0=(to,kind,label,min,dmin,dmax,salt,extra)=>({to,kind,label,minVisited:min,
 place:kind==='zone'?a=>a.zoneAt(dmin,dmax,salt):kind==='hole'?a=>BK.gen.holeAt(G0,a,dmin,dmax,salt):a=>BK.gen.lobbyExit(G0,a,dmin,dmax,salt),...extra});
BK.registerLevel({
 id:'level0',info:{"cls":"Clase 1 · seguro","desc":"Salas amarillas casi infinitas de pilares y habitaciones, moqueta húmeda y fluorescentes que zumban. Sin entidades confirmadas.","goal":"Vaga hasta que las salas se vuelvan garajes (Nivel 1) o busca una puerta blanca. Las zonas que cambian de ambiente llevan a subniveles.","danger":"La soledad desgasta la cordura: lo que veas u oigas puede ser una alucinación. No bebas de los charcos."},name:'Level 0',sub:'Threshold',lat:24,
 fog:{color:0x8f7f3a,density:.042},ambient:{color:0xf2df9e,intensity:.52},lightColor:0xffe9a3,panelColor:0xf0df9a,
 matTint:{wall:0xece0b4,floor:0xcbbd8a,ceil:0xdfd2a4},
 intro:true,
 textures:()=>BK.tx.office(),
 generate:G0,
 loot:{count:[2,4],table:{almond:.22,food:.26,med:.14,note:.38}},
 exits:[
  X0('level1','zone','Level 1 · Habitable Zone',3,170,260,1,{tint:{fog:0x5a6066,amb:0x9aa2aa,density:.03}}),
  X0('level1','white','Level 1 · puerta blanca',2,110,190,12),
  X0('manila','zone','The Manila Room',3,150,230,3,{tint:{fog:0xcbb27e,amb:0xe8d9a8}}),
  X0('level0_11','zone','Level 0.11 · Water Damage',2,130,210,2,{tint:{fog:0x77804f,amb:0x9a9e62,density:.05}}),
  X0('level0_2','zone','Level 0.2 · Remodeled Mess',3,170,260,5,{tint:{fog:0xd3cbb0,amb:0xe0d8bc}}),
  X0('level0_1','zone','Level 0.1 · Zenith Station',4,210,320,4,{tint:{fog:0x6a3a30,amb:0xa86858,density:.05}}),
  X0('level0_3','zone','Level 0.3 · The Icy Rooms',4,240,360,6,{tint:{fog:0xbcd8ec,amb:0xc8e0f4,density:.055}}),
  X0('level_m1','wall','Level -1 · romper la pared',4,190,290,7),
  X0('level27','hole','Level 27 · romper el suelo',4,210,320,9),
  X0('level13','glass','Level 13 · puertas de cristal',5,280,420,8),
  X0('void','hole','The Void · el suelo cede del todo',9,480,680,11)],
 events:[{every:[90,200],run:a=>{a.rebuildFar(40);a.sanity(-1)}},{every:[50,130],run:a=>a.oddSound()}],
 ents:[{id:'figure',every:[150,320],max:1}]
});
