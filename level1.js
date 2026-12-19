// NIVEL 1 — Habitable Zone: hangar colosal de hormigón con columnas, pilas de contenedores, pasillos de servicio, vigas, tuberías y charcos.
// Apagones periódicos: en la oscuridad aparecen los ladrones de piel y los apagadores. Salidas según el mapa conceptual.
const G1=BK.gen.hangar({g:9,col:1.1,stack:.38,corr:.18,dead:.3});
BK.registerLevel({
 id:'level1',info:{"cls": "Clase 2", "desc": "Habitable Zone: hangar colosal de hormigón con columnas, contenedores, tuberías y pasillos de servicio.", "goal": "Recoge suministros. Busca la puerta de acero (The Hub) o sigue el calor hacia el Nivel 2.", "danger": "Los apagones atraen a ladrones de piel y apagadores. Sin rostros deambulando y sabuesos."},name:'Level 1',sub:'Habitable Zone',lat:9,h:7.5,lampY:5.2,spawn:[0,4.5],
 fog:{color:0x5a6066,density:.03},ambient:{color:0x9aa2aa,intensity:.6},lightColor:0xd8e8ff,panelColor:0xdfeaff,
 textures:()=>BK.tx.concrete(),
 generate:G1,
 loot:{count:[5,7],table:{almond:.3,food:.3,med:.2,note:.2}},
 blackout:{every:[150,300],dur:[30,60]},
 ents:[{id:'faceling',every:[40,90],max:2},{id:'hound',every:[70,140],max:1},{id:'skinstealer',every:[40,80],max:1,dark:true},{id:'duller',every:[40,80],max:1,dark:true}],
 exits:[
  {to:'level2',kind:'zone',label:'Level 2 · Pipe Dreams',minVisited:3,tint:{fog:0x8a4a2a,amb:0xe8a070},place:a=>a.zoneAt(195,292,1)},
  {to:'the_hub',kind:'door',label:'The Hub',minVisited:4,place:a=>BK.gen.hangarExit(G1,a,130,208,2)}],
 events:[{every:[60,140],run:a=>a.oddSound()}],
 onEnter:a=>a.toast('Level 1 — Habitable Zone',3500)
});
