// NIVEL 0 — Threshold / The Lobby. Salas amplias de pilares y habitaciones (BK.gen.lobby),
// sin pasillos larguísimos. Salidas según la wiki (Fandom ES + Wikidot), algo más frecuentes
// de lo realista para que el jugador pueda recorrer niveles sin explorar eternamente:
//  · vagar lejos: las salas se convierten poco a poco en el Nivel 1 (zona, sin carga)
//  · puerta blanca -> Nivel 1 · habitación Manila -> (quedarse) Nivel 1 o 2
//  · romper una pared -> Nivel -1 · romper el suelo -> Nivel 27 (raro: The Void)
//  · puertas de cristal -> 13/188/313 · subniveles 0.1-0.8 · mapa conceptual: 37/44/46/113/232/262/421/38 temáticos y raros
const G0=BK.gen.lobby({B:24,red:.04,pil:1.45,hall:.62,rooms:.24,lightP:.5,dead:.12});
const X0=(to,kind,label,min,dmin,dmax,salt,extra)=>({to,kind,label,minVisited:min,
 place:kind==='zone'?a=>a.zoneAt(dmin,dmax,salt):kind==='hole'?a=>BK.gen.holeAt(G0,a,dmin,dmax,salt):a=>BK.gen.lobbyExit(G0,a,dmin,dmax,salt),...extra});
BK.registerLevel({
 id:'level0',info:{"cls":"Clase 1 · seguro","desc":"Salas amarillas casi infinitas de pilares y habitaciones, moqueta húmeda y fluorescentes que zumban. Sin entidades confirmadas.","goal":"Vaga hasta que las salas se vuelvan garajes (Nivel 1) o busca una puerta blanca. Las zonas que cambian de ambiente llevan a subniveles.","danger":"La soledad desgasta la cordura: lo que veas u oigas puede ser una alucinación. No bebas de los charcos."},name:'Level 0',sub:'Threshold',lat:24,elev:{zone:24,amp:1.05,salt:77},
 fog:{color:0x9a8a44,density:.038},ambient:{color:0xf4e2a4,intensity:.56},lightColor:0xffeda8,panelColor:0xf6e7ae,
 matTint:{wall:0xf2e6bc,floor:0xbfae7e,ceil:0xe8ddb6},
 intro:true,
 textures:()=>BK.tx.office({wall:'#d9cd7e',floor:'#9c843f',ceil:'#e2dab8'}),
 generate:G0,
 loot:{count:[2,4],table:{almond:.22,food:.26,med:.14,note:.38}},
 exits:[
  X0('level1','zone','Level 1 · Habitable Zone',3,170,260,1,{tint:{fog:0x5a6066,amb:0x9aa2aa,density:.03}}),
  X0('level1','white','Level 1 · puerta blanca',2,110,190,12),
  X0('manila','zone','The Manila Room',3,150,230,3,{tint:{fog:0xcbb27e,amb:0xe8d9a8}}),
  X0('level0_11','zone','Level 0.11 · Water Damage',2,130,210,2,{tint:{fog:0x77804f,amb:0x9a9e62,density:.05}}),
  X0('level0_2','zone','Level 0.2 · Remodeled Mess',3,170,260,5,{tint:{fog:0x8f8c84,amb:0xcfccc2}}),
  X0('level0_1','zone','Level 0.1 · Zenith Station',4,210,320,4,{tint:{fog:0x7a6c2e,amb:0xcbb96a,density:.05}}),
  X0('level0_3','zone','Level 0.3 · The Icy Rooms',4,240,360,6,{tint:{fog:0xbcd8ec,amb:0xc8e0f4,density:.055}}),
  X0('level_m1','wall','Level -1 · romper la pared',4,190,290,7),
  X0('level27','hole','Level 27 · romper el suelo',4,210,320,9),
  X0('level13','glass','Level 13 · puertas de cristal',5,280,420,8),
  X0('level0_4','white','Level 0.4 · puerta beige',3,180,270,21),
  X0('level0_5','zone','Level 0.5 · vigas y entresuelos',4,210,320,22,{tint:{fog:0x8a7a42,amb:0xe4d096}}),
  X0('level0_6','zone','Level 0.6 · la oscuridad',5,250,380,23,{tint:{fog:0x0a0a0a,amb:0x35322c,density:.07}}),
  X0('level0_7','woodglass','Level 0.7 · puerta de casa',4,220,330,24),
  X0('level0_8','zone','Level 0.8 · suelo inundado',4,220,330,25,{tint:{fog:0x3e4642,amb:0xaeb8ae,density:.055}}),
  X0('level37','zone','Level 37 · Sublimity',6,320,470,26,{tint:{fog:0x9fc8c4,amb:0xcfe8e2,density:.035}}),
  X0('level44','door','Level 44 · puerta blindada',6,320,470,27),
  X0('level46','zone','Level 46 · arena bajo la moqueta',6,330,480,28,{tint:{fog:0x8a6238,amb:0xe8c090}}),
  X0('level113','zone','Level 113 · patio nocturno',7,360,520,29,{tint:{fog:0x1e2028,amb:0x8a90a4,density:.055}}),
  X0('level188','glass','Level 188 · ventana oscura',7,360,520,30),
  X0('level232','woodglass','Level 232 · puerta con cristal',6,320,470,31),
  X0('level262','festive','Level 262 · puerta con luces de colores',6,320,470,32),
  X0('level313','glass','Level 313 · mampara de cristal',6,320,470,33),
  X0('level421','zone','Level 421 · bolas de colores',7,380,540,34,{tint:{fog:0x8a7a5e,amb:0xe8dcc0}}),
  X0('level38','zone','Level 38 · atardecer imposible',8,430,600,35,{tint:{fog:0xc98aa4,amb:0xf0c4d4,density:.05}}),
  X0('void','hole','The Void · el suelo cede del todo',9,480,680,11)],
 events:[{every:[90,200],run:a=>{a.rebuildFar(40);a.sanity(-1)}},{every:[50,130],run:a=>a.oddSound()}],
 ents:[{id:'figure',every:[150,320],max:1}]
});
