// NIVEL 0.1 — Zenith Station: megaestructura incrustada en el Nivel 0 (Wikidot: seguro, sin entidades;
// se pasa entre Nivel 0 y 0.1 simplemente caminando de una sección a otra).
const G01=BK.gen.blocks({B:24,N:8,Cw:3,hall:.3,maze:.4,lightP:.35,dead:.45,hallDead:.4,red:1,cartel:.1});
BK.registerLevel({
 id:'level0_1',info:{"cls": "Clase 0 · seguro", "desc": "Zenith Station: megaestructura metálica degradada incrustada en el Nivel 0, con luz rojiza.", "goal": "Camina de vuelta hacia las secciones amarillas (Nivel 0).", "danger": "Sin entidades confirmadas; la estructura está muy deteriorada."},name:'Level 0.1',sub:'Zenith Station',lat:24,h:2.8,
 fog:{color:0x3a1a16,density:.055},ambient:{color:0x7a4038,intensity:.5},lightColor:0xff4a30,panelColor:0xff6a48,
 textures:()=>BK.tx.office({wall:'#7a463e',floor:'#4f2c28',ceil:'#8a746c',mold:2,peel:3}),
 generate:G01,loot:{count:[3,5],table:{almond:.3,food:.28,med:.24,note:.18}},
 exits:[{to:'level0',kind:'zone',label:'Level 0',minVisited:2,tint:{fog:0xa89b4c,amb:0xe0d28a},place:a=>a.zoneAt(110,180,1)}],
 events:[{every:[60,120],run:a=>a.oddSound()}],onEnter:a=>a.toast('Level 0.1 — Zenith Station',3500)});
