// NIVEL 0.11 — Water Damage: Level 0 degradado, papel despegado, moho (infección fúngica) y moqueta inundada.
const G11=BK.gen.blocks({B:24,N:8,Cw:3,hall:.2,maze:.45,lightP:.4,dead:.3,hallDead:.3,cartel:0,props:[{id:'moho',p:.35}]});
BK.registerLevel({
 id:'level0_11',info:{"cls": "Clase 2", "desc": "Level 0 degradado: papel despegado, moho y la moqueta inundada.", "goal": "Sigue el suelo seco para volver al Nivel 0 o busca una puerta metálica hacia el Nivel 1.", "danger": "Moho: infección fúngica (la cura un botiquín). Moverse por el agua cansa."},name:'Level 0.11',sub:'Water Damage',lat:24,
 fog:{color:0x8a8f5c,density:.05},ambient:{color:0xc4c488,intensity:.62},lightColor:0xe8efb0,panelColor:0xe8efc0,
 water:{y:.07,color:0x4d5a38,opacity:.55},
 textures:()=>BK.tx.office({wall:'#c4bd6c',floor:'#9d9455',ceil:'#cfcfae',mold:5,peel:4}),
 generate:G11,
 loot:{count:[4,6],table:{almond:.3,food:.24,med:.3,note:.16}},
 exits:[
  {to:'level0',kind:'zone',label:'Level 0',minVisited:4,tint:{fog:0xa89b4c,amb:0xe0d28a},place:a=>a.zoneAt(140,220,1)},
  {to:'level1',kind:'door',label:'Level 1 · Habitable Zone',minVisited:8,place:a=>BK.gen.exitAt(G11,a,260,380,2)}],
 events:[{every:[50,120],run:a=>a.oddSound()}],
 onEnter:a=>a.toast('Level 0.11 — Water Damage',3500)
});
