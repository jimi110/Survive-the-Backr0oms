// OBJETOS y PROPS. Pocos objetos, con buen modelo 3D (models.js). Para añadir uno: crea su modelo en models.js,
// copia un bloque registerItem y añade su id con un peso a la tabla "loot" de un nivel.
// effects: {hp,th,hu,sa,st}  ·  use(api,slot): lógica propia, devuelve true para gastar 1 unidad
//  flat: se coloca tumbado en el suelo · handTilt: cuánto se inclina al usarlo · handScale: tamaño en la mano
BK.registerItem({id:'almond',name:'Almond Water',cat:'Consumibles',max:3,desc:'Agua de almendras. Recupera sed y calma un poco la mente.',effects:{th:40,sa:5},model:BK.models.almond,handTilt:1.35});
BK.registerItem({id:'food',name:'Lata de conservas',cat:'Consumibles',max:3,desc:'Recupera hambre.',effects:{hu:40},model:BK.models.food,handTilt:1.1});
BK.registerItem({id:'med',name:'Botiquín',cat:'Consumibles',max:2,desc:'Recupera vida y cura infecciones.',use:a=>{a.stat('hp',40);a.cure();return true},model:BK.models.med,handTilt:.35,handScale:1.1});

const NOTES=['Día 3, creo. Las luces no se apagan nunca, pero yo sí me estoy apagando. No bebas de la moqueta.',
 'Dibujé el mismo pasillo cuatro veces. Nunca me salió igual.',
 'Si oyes pasos que no son tuyos, no te gires. Sigue caminando.',
 'Hay una pared que parpadea más que las luces. Dicen que no es una pared.',
 'Llevo la cuenta de las habitaciones. Voy por la 212… o por la 12. Ya no lo sé.'];
const DIRS=['este','sur-este','sur','sur-oeste','oeste','nor-oeste','norte','nor-este'];
function noteText(a,k){if(k<5)return NOTES[k];const e=(a.G.exits||[]).find(q=>q.kind!=='zone');if(!e)return'«…» La página está rota. Solo se lee: "sigue caminando".';
 const an=Math.atan2(e.z-a.G.z,e.x-a.G.x);return`«La luz buena queda hacia el ${DIRS[a.m(Math.round(an/(Math.PI/4)),8)]}. El zumbido cambia cuando te acercas.»`}
BK.registerItem({id:'note',name:'Nota',cat:'Documentos',max:1,desc:'Un papel arrugado con algo escrito.',model:BK.models.note,flat:true,handTilt:.15,handScale:1.7,use:(a,s)=>{a.say(noteText(a,s.k));return false}});

// ---- Props (objetos fijos del escenario con los que se interactúa con [E]) ----
// build(api) devuelve un mesh · prompt: texto tras "[E]" · interact(api,prop): lo que ocurre · estado: api.flag('clave',valor)
BK.registerProp({id:'cartel',prompt:'Examinar cartel',
 build:a=>{const m=new a.THREE.Mesh(new a.THREE.BoxGeometry(.5,.9,.12),new a.THREE.MeshPhongMaterial({color:0x8a8a70}));m.position.y=.45;return m},
 interact:(a,p)=>a.toast('Un cartel descolorido: «No hay salida de emergencia».',3500)});

// Moho: peligro pasivo. Quedarte cerca te contagia una infección fúngica (se cura con un botiquín).
BK.registerProp({id:'moho',prompt:'Examinar el moho',
 build:a=>{const g=new a.THREE.Group(),m=new a.THREE.MeshPhongMaterial({color:0x2f4a2a,shininess:5,emissive:0x0a1a08});for(let i=0;i<9;i++){const s=.12+Math.random()*.22,q=new a.THREE.Mesh(new a.THREE.SphereGeometry(s,7,6),m);q.position.set((Math.random()-.5)*.9,s*.5,(Math.random()-.5)*.9);q.scale.y=.6;g.add(q)}return g},
 near:(a,p,d)=>{if(d<1.4)a.infect('moho',120)},
 interact:(a,p)=>a.toast('Moho oscuro y húmedo. No respires cerca de él.',3000)});
BK.registerProp({id:'guia_manila',prompt:'Leer las instrucciones',
 build:a=>{const m=new a.THREE.Mesh(new a.THREE.PlaneGeometry(.3,.4),new a.THREE.MeshPhongMaterial({color:0xe6dfc6,side:a.THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.y=.83;return m},
 interact:(a,p)=>a.say('Hoja pegada en la mesa: «Estás en una sala segura. Esta puerta vuelve al Nivel 0. La pared del este parpadea: crúzala para llegar al Nivel 1. Descansa. Aquí no entra nadie.»')});
BK.registerProp({id:'puerta_num',prompt:'Probar la puerta',
 build:(a,p)=>BK.models.door(p.label||'?').clone(),
 interact:(a,p)=>a.toast('Cerrada con llave. Este número no es el tuyo.',2500)});
