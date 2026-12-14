// OBJETOS y PROPS. Para añadir uno nuevo: copia un bloque, cambia el id y úsalo en la tabla "loot" de un nivel.
const A=BK.api;

// ---- Objetos recogibles (van al inventario) ----
// effects: {hp,th,hu,sa,st}  ·  use(api,slot): lógica propia; devuelve true para gastar 1 unidad
BK.registerItem({id:'water',name:'Botella de agua',icon:'💧',cat:'Consumibles',color:0x4aa8d8,max:4,desc:'Recupera una pequeña cantidad de sed.',effects:{th:25}});
BK.registerItem({id:'almond',name:'Almond Water',icon:'🧴',cat:'Consumibles',color:0xe8dcc0,max:2,desc:'Raro. Recupera sed y calma un poco la mente.',effects:{th:40,sa:10}});
BK.registerItem({id:'food',name:'Lata de conservas',icon:'🥫',cat:'Consumibles',color:0xb0642a,max:3,desc:'Recupera hambre.',effects:{hu:35}});
BK.registerItem({id:'med',name:'Botiquín',icon:'🩹',cat:'Consumibles',color:0xdddddd,max:2,desc:'Recupera vida.',effects:{hp:35}});

// Objeto exclusivo del Nivel 1: solo aparece donde figura en la tabla loot
BK.registerItem({id:'ration',name:'Ración militar',icon:'🍱',cat:'Consumibles',color:0x6a7a4a,max:2,desc:'Comida densa. Recupera mucha hambre.',effects:{hu:60}});

const NOTES=['Día 3, creo. Las luces no se apagan nunca, pero yo sí me estoy apagando. No bebas de la moqueta.',
 'Dibujé el mismo pasillo cuatro veces. Nunca me salió igual.',
 'Si oyes pasos que no son tuyos, no te gires. Sigue caminando.',
 'Hay una pared que parpadea más que las luces. Dicen que no es una pared.',
 'Llevo la cuenta de las habitaciones. Voy por la 212… o por la 12. Ya no lo sé.'];
const DIRS=['este','sur-este','sur','sur-oeste','oeste','nor-oeste','norte','nor-este'];
function noteText(a,k){if(k<5)return NOTES[k];const e=a.G.exit;if(!e)return'«…» La página está rota. Solo se lee: "sigue caminando".';
 const an=Math.atan2(e.z-a.G.z,e.x-a.G.x);return`«La luz buena queda hacia el ${DIRS[a.m(Math.round(an/(Math.PI/4)),8)]}. El zumbido cambia cuando te acercas.»`}
BK.registerItem({id:'note',name:'Nota',icon:'📄',cat:'Documentos',color:0xf0f0d0,max:1,desc:'Un documento arrugado. Pulsa USAR para leerlo.',use:(a,s)=>{a.say(noteText(a,s.k));return false}});

// ---- Props (objetos fijos del escenario con los que se interactúa con [E]) ----
// build(api) devuelve un mesh · prompt: texto tras "[E]" · interact(api,prop): lo que ocurre
// Estado persistente: api.flag('clave') / api.flag('clave',valor)
BK.registerProp({id:'cartel',prompt:'Examinar cartel',
 build:a=>{const m=new a.THREE.Mesh(new a.THREE.BoxGeometry(.5,.9,.12),new a.THREE.MeshLambertMaterial({color:0x8a8a70}));m.position.y=.45;return m},
 interact:(a,p)=>a.toast('Un cartel descolorido: «No hay salida de emergencia».',3500)});
