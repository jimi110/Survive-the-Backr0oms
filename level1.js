// NIVEL 1 — Habitable Zone (base inicial: hormigón, salas más abiertas y oscuras). Amplíalo a tu gusto.
BK.registerLevel({
 id:'level1',name:'Level 1',sub:'Habitable Zone',
 fog:{color:0x2a2c2e,density:.06},ambient:{color:0x8a9098,intensity:.45},lightColor:0xd8e8ff,panelColor:0xdfeaff,
 textures:({tex,grain})=>({
  wall:tex(64,(x,s)=>{x.fillStyle='#8a8d8f';x.fillRect(0,0,s,s);for(let i=0;i<s;i+=16){x.fillStyle='rgba(40,42,44,.35)';x.fillRect(0,i,s,1)}grain(x,s,.4)},2,1),
  floor:tex(64,(x,s)=>{x.fillStyle='#5c5e60';x.fillRect(0,0,s,s);grain(x,s,.5);x.strokeStyle='rgba(20,20,20,.4)';x.strokeRect(0,0,s,s)},80,80),
  ceil:tex(64,(x,s)=>{x.fillStyle='#707478';x.fillRect(0,0,s,s);grain(x,s,.3)},80,80)}),
 generate:BK.gen.maze({wallV:.35,wallH:.22,pillar:.18,light:.3,dead:.3,props:[{id:'cartel',p:.006}]}),
 loot:{count:[3,6],table:{water:.28,food:.27,med:.15,note:.2,almond:.05,ration:.05}},
 exit:{minVisited:12,to:null,place:a=>a.farExit(100,160),endText:['NIVEL 1 — HABITABLE ZONE','Has llegado hasta aquí. Continuará…']},
 events:[{every:[60,140],run:a=>a.oddSound()}],
 onEnter:a=>a.toast('Nivel 1 — Habitable Zone',3500)
});
