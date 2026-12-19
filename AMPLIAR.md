# Cómo ampliar el juego (todo en la raíz)

**Nuevo objeto**: en `items.js`, copia una línea `BK.registerItem({...})` (id, name, model, max, desc, effects o use). Luego añade su id con un peso a la tabla `loot` del nivel donde quieras que aparezca.

**Nuevo prop interactuable** (puertas, carteles, interruptores): `BK.registerProp({id,prompt,build,interact})` en `items.js`, y colócalo en un nivel con `props:[{id:'miProp',p:0.005}]` dentro de `BK.gen.maze({...})`. Estado persistente con `api.flag('clave',valor)`.

**Nuevo nivel**: copia `level1.js` como `level2.js`, cambia el `id`, texturas, niebla, `generate`, `loot`, `exit` y eventos. Añade `<script src="level2.js"></script>` en `index.html` (antes de `BK.start()`), el nombre del archivo en `sw.js` y súbele el número a `CACHE`. Para enlazarlo, pon `to:'level2'` en la salida del nivel anterior.

**Nueva entidad/evento**: en el nivel, usa `events:[{every:[min,max],run:api=>...}]` o `update(api,dt)` cada frame (mira la Distant Figure en `level0.js`).

**Generador propio**: `generate(cx,cz,hh,api)` puede devolver `{walls,pillars,lights,props}` con tu propia arquitectura en vez de `BK.gen.maze`.

**Objetos exclusivos por nivel**: un objeto solo aparece en los niveles cuya tabla `loot` lo incluya (ejemplo: `ration` solo en `level1.js`).

**Muerte**: con «Conservar inventario» desactivado, al morir los objetos y la sangre quedan en el suelo de ese nivel (se guardan en `G.deaths`); reapareces en el inicio del nivel.

**Guardado**: hay 10 espacios (`bk_slot_0..9`). El progreso solo se guarda al dormir en el suelo (Tab > «Dormir ahora»), eligiendo un espacio vacío o reemplazando uno. El sueño es la estadística `G.sl`.

**Modelos y texturas**: `models.js` tiene el modelo 3D de cada objeto y de la bolsa; `textures.js` las herramientas de texturas (ruido sin costuras, manchas, relieve). Cada nivel define sus texturas en `textures:()=>{...}` (con `wallBump`/`floorBump`/`ceilBump` para el relieve).

**Inventario**: B saca la bolsa de cuero; con ella en la mano eliges un objeto (rueda, 1-9, clic o E) y pasa a tu mano; clic para usarlo (beber, comer, curarse, leer) y G para soltarlo. Tab abre el menú de estado (salud, sueño y dormir).

Los iconos de objeto del inventario se generan solos como una foto del modelo 3D (no hace falta icono). En la pausa solo salen Continuar, Ajustes y Volver al menú principal.

**Generador a medida**: `generate(cx,cz,hh,api)` devuelve `{walls,pillars,lights,props}`: paredes `[x,z,vertical,longitud?]`, pilares `[x,z,tamaño?]`, luces `[x,z,apagada,cuadrada,roja]`. El Nivel 0 usa bloques de 16 m con pasillos de 2,4 m (mira `level0.js`). La salida puede indicar `len` para su longitud.

## Sistemas nuevos
**Salidas**: cada nivel define `exits:[{to,kind,label,minVisited,place,tint?,final?}]`. Tipos: `wall` (pared que parpadea), `door` (puerta metálica) y `zone` (zona que se cruza andando; el ambiente cambia poco a poco con `tint`). Si el nivel de destino no está registrado, la salida no aparece (salvo `final:true`, que muestra una pantalla final con `endText`). Para un nivel nuevo basta con `BK.registerLevel` y añadir su `<script>` en index.html y su nombre en sw.js.

**Entidades**: `entities.js`. `BK.registerEntity({id,name,ai,speed,dmg,...,build})` y en el nivel `ents:[{id,every:[min,max],max,dark?}]` (`dark:true` = solo durante los apagones). `ai`: stalker, weep (solo avanza si no la miras), chase (`shy`: retrocede si la miras) y wander.

**Infecciones y clima**: `api.infect('moho',segundos)` y `api.cure()` (el botiquín cura). Propiedades de nivel: `cold:true` (frío; el calor de las lámparas encendidas protege), `hot:true` (más sed), `water:{...}` (moqueta inundada), `mono:true` (escala de grises), `blackout:{every,dur}` (apagones), `void:{after,to}` (caída sin fin), `h` (altura del techo), `lampY`, `spawn:[x,z]`, `lat` (retícula para zonas).

**Generadores**: `BK.gen.blocks` (bloques con pasillos, salas de pilares y laberintos), `BK.gen.hangar` (almacén colosal) y `BK.gen.maze`. Pueden devolver `walls, pillars, lights, props, solids, decor`.

**Modo retro**: por defecto activado (Ajustes). Baja la resolución interna, texturas sin suavizar y filtro VHS.

## Interfaz y aspecto
**Ficha del nivel**: cada nivel puede definir `info:{cls,desc,goal,danger}` (se muestra al entrar, con la tecla I y en la pausa).
**Mapa de niveles** (pausa): sale de las `exits` de cada nivel; para colocar un nivel nuevo en el mapa añade su posición en `MAPPOS` (main.js).
**Dispositivo del brazo** (V): pantalla LCD en 3D con estadísticas, estados y brújula hacia la salida elegida (mapa > «Guiarme con la flecha»).
**Luz y color**: el motor usa espacio de color sRGB y tonos ACES; `ambient.intensity` de cada nivel se multiplica por 0,62. El efecto VHS es un post-proceso real (Ajustes > Efecto VHS).

## Pasada Nivel 0 (2026-12-19)
**Generador `BK.gen.lobby`** (Nivel 0): zonas de 24 m de salas de pilares / habitaciones tabicadas / alcobas, sin anillo de pasillos largos. Devuelve también `platforms:[x,z,w,d,h]` (plataformas bajas con escalón: el motor sube al jugador, `groundY`) y decor de vigas/falsos techos. Salidas con `BK.gen.lobbyExit` (borde de zona) y `BK.gen.holeAt` (centro de zona).
**Tipos de salida nuevos**: `white` (puerta blanca), `glass` (puertas de cristal) y `hole` (hueco en el suelo, bajar con E). Las `zone` ya NO tienen flash ni pantalla de carga: se conserva posición/orientación y el nivel nuevo entra por streaming (`enterLevel(to,'seamless')`); el ambiente se tiñe desde ~95 m (`tint:{fog,amb,density}`).
**Streaming**: anillo radio 2 (160×160 m) priorizado hacia delante, descarga a radio >3, 2 chunks/frame; al entrar en un nivel solo se construye el anillo interior y el resto entra en los siguientes frames.
**Frecuencia de traspasos**: distancias y `minVisited` reducidos a propósito (más comunes que en la wiki) en Nivel 0 y en el resto de niveles.
**Conexiones Nivel 0 (wiki)**: zona/puerta blanca → Nivel 1, Manila → Nivel 1 o 2, romper pared → Nivel -1, romper suelo → Nivel 27 (raro: Void), cristal → Nivel 13, subniveles 0.1/0.2/0.3/0.11 por zonas. Level 427 ya no tiene entrada desde Nivel 0 (sin entrada documentada; pendiente de enlazar desde donde diga la wiki). Nivel 0.1 sin entidades y solo salida andando al Nivel 0 (Wikidot).
**Verticalidad**: el motor sigue siendo de un solo suelo por nivel (sin plantas apiladas ni gravedad/jump): la verticalidad viable son plataformas/escalones transitables, vigas y techos rebajados, huecos de caída entre niveles y alturas de techo distintas por nivel (`h`). Plantas superiores/inferiores reales exigirían suelo por chunk con altura y colisión 3D: pendiente.
**Texturas/VHS**: `BK.tx.office` a 1024×2048 (pared), 2048 (suelo) y 1024 (techo) en escritorio, 512 en móvil; filtro lineal+mipmap fuera de retro y nearest en retro. VHS con tracking ocasional, entrelazado y `amt` reducido con «Reducir parpadeos».

## Iluminación (2026-12-19)
Menos brillo lavado, look fluorescente amarillento opresivo: exposición ACES 0,95→0,82, `AMB_K` 0,75→0,62 y una `HemisphereLight` suave (0,16; cielo = ambiente del nivel, suelo = niebla ×0,42) para que el suelo quede más oscuro que el techo. Pool de luces (sigue 6/4, sin luces nuevas): intensidad 1,3→1,02, alcance 15→12,5 m y decay 1,4→1,75, así la luz cae en charcos y entre paneles queda más tenue; cada panel varía intensidad (×0,8–1,1) y temperatura de forma determinista según su posición, con zumbido leve y parpadeo más sutil y raro (respetando «Reducir parpadeos»). Paneles ya no en blanco puro (`panelColor` ×0,88). Tinte de materiales por nivel opcional `matTint:{wall,floor,ceil}` (por defecto pared/techo claros cálidos y suelo más oscuro). VHS sin lift de negros (+0,012 fuera), curva suave, saturación 0,92→0,88 y viñeta 0,5→0,62. Nivel 0: niebla 0xb5a458→0x8f7f3a (densidad 0,038→0,042), ambiente 0,6→0,52 más amarillento, `lightColor` 0xffe9a3, `panelColor` 0xf0df9a y `matTint` propio. No hay ajuste de brillo en Ajustes; si se añade, debe multiplicar la exposición.
**Linterna**: tecla `F` en escritorio y botón táctil (icono arriba a la derecha, solo en controles táctiles durante el juego). `SpotLight` cálido pegado a la cámara: alcance 22 m, cono 0,46 rad, penumbra 0,55, decay 1,6, intensidad 1,25 con encendido/apagado suave y temblor mínimo (sin temblor con «Reducir parpadeos»). Sin batería de momento; se mantiene entre niveles y se apaga fuera del modo juego.

## Correcciones tras prueba de Jimi (2026-12-19, segunda pasada)
**Sin cuadrados blancos**: eliminadas las plataformas y los falsos techos/vigas de `BK.gen.lobby` (bloques planos en medio de las salas) y los paneles de luz cuadrados (ahora todos fluorescentes rectangulares 1,2×0,5). Ningún generador emite `platforms`.
**Verticalidad de verdad (cotas por sala)**: cada nivel puede definir `elev:{zone,amp,salt}`. Cada zona tiene una cota propia (suavizada entre vecinas, cuantizada a 0,3 m; Nivel 0: ±1,2 m) con meseta en el centro de la sala y rampa suave en el borde entre zonas (pendiente máx. ~0,16). El suelo y el techo se construyen por chunk siguiendo la cota (ya no hay planos globales de 160 m), y paredes (con base enterrada), pilares, sólidos, decor, props, objetos, salidas, luces, entidades, sangre y agua se apoyan en `elevAt(x,z)` (expuesto en `api.elevAt`). La cámara sigue `groundAt` = cota + plataformas legadas. Manila, Hub y Void quedan planos a propósito.
**Moqueta Nivel 0**: `BK.tx.office` ya no dibuja losetas ni juntas: moqueta continua húmeda amarillenta/marrón con fibra, manchas de humedad grandes y bump suave (0,18). Opción nueva `stripe` (franja en la pared, Nivel 0.2 blanco/rojo). Hormigón: juntas de dilatación sutiles, sin rejilla en cruz.
**Apagones Nivel 1**: primer apagón a los 30-55 s, luego cada 80-150 s, duración 20-38 s, con 3 s de parpadeo de aviso. Oscuridad real: ambiente ×0,035, hemisférica ×0,03 y paneles casi negros; la linterna (F/botón) es la luz. Entidades `dark` siguen saliendo en apagón.
**Skybox/niebla**: plano lejano de cámara 70→62 m, color de fondo = niebla ×0,5 (nunca un cielo claro), niebla más densa y oscura en niveles abiertos (Nivel 1: 0,046; Hub 0,042; subniveles 0,046-0,062).
**Aspecto por nivel**: 0.1 hormigón rojizo con tuberías y luz roja; 0.11 lobby degradado con tuberías, moho y agua verdosa; 0.2 paredes blancas con franja roja y moqueta granate; 0.3 azul hielo; Nivel 1 garaje con líneas de aparcamiento, topes, bidones, cajas apiladas y charcos; Nivel 2 pasillos con tuberías y cotas; 13 apartamentos con cajas; 27/−1/427 lobby de madera/gris/morado con cotas (427 las más fuertes, ±~1,5 m); Manila luz única anaranjada y tenue; Void con losas oscuras a la deriva.

## Pasada visual con fotos de referencia de Jimi (2026-12-19)
Jimi pasó dos láminas («asi tiene que lucir el juego»): LEVEL 0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8 / LEVEL 1, MANILA ROOM, 0.1, 0.2, 0.3, 37, 44, 46, 113, 188, 232, 262, 313, 421, -1, 38. Ajustados los niveles existentes a las fotos, sin tocar conexiones ni sistemas (streaming, cotas, apagones, linterna, salidas wiki):
- **Level 0**: pilares gruesos (`pil:1.45` en `BK.gen.lobby`), más salas de pilares y menos tabiques, papel amarillo con motivo, moqueta marrón-amarillenta continua, luz cálida, niebla algo menos densa para que se vean las filas de fluorescentes a lo lejos.
- **0.1**: deja el hormigón rojo; ahora amarillo intenso deteriorado — `office` con `peel:9` (papel arrancado que deja ver yeso marrón con tiras colgando), `crack`, `dirty` (suelo sucio oscuro), fluorescentes escasos (`lightP:.3`, `dead:.42`), escombros (`debris` en lobby) y niebla oscura (fondo negro).
- **0.2**: oficina reformada gris/neutra — moqueta gris, paredes blancas lisas (`plain`, rodapié gris), mobiliario sólido con color (`furn` en lobby: sofá granate/azul, sillón marrón, mesa, estantería, planta; materiales `sofa/sofa2/chair/table/shelf/plant` en main.js), placas de techo caídas (`brokenCeil`, huecos oscuros) y pared de acento azul (`blueWall`).
- **0.3**: textura nueva `BK.tx.ice` (paredes heladas rugosas con vetas, suelo de nieve, techo de hielo, bump fuerte) y carámbanos colgando (`icicles` en lobby, material `ice`); luz fría azul y niebla azul oscura.
- **Level 1**: hormigón gris oscuro — techo oscuro (`concrete({ceil,polish,stripe:0})`), suelo pulido, pilares gruesos en filas (`col:1.35`), muchas menos pilas de contenedores (`stack:.14`) y pasillos de servicio, fluorescentes largos y escasos (`panelLen:2.1` por nivel en main.js + `lightP` en hangar), ambiente más bajo y niebla más oscura. Apagones intactos.
- **Manila Room**: paredes crema lisas, moqueta marrón, mesa y silla simples, un fluorescente y **puerta roja** característica (tipo de salida nuevo `red`, como `white` pero roja; la salida al Nivel 0 es la roja).
- **Level -1**: textura nueva `BK.tx.cracked` (yeso blanco agrietado, desconchones, suelo de escombros), más habitaciones estrechas, luces escasas, escombros y niebla muy oscura.
- **0.11**: papel pelado y grietas más marcados. 2, 13, 27, 427, Hub y Void sin cambios visuales en esta pasada.
- **Candidatos futuros (NO añadidos)**: las fotos muestran 0.4, 0.5, 0.6, 0.7, 0.8, 37 (piscinas), 44, 46, 113, 188 (ventanas), 232, 262, 313 (cristal), 421 (bolas), 38; quedan para cuando Jimi los pida.
- Opciones nuevas: `BK.gen.lobby({pil,furn,icicles,debris,brokenCeil,blueWall})`, `BK.gen.hangar({lightP})`, `BK.tx.office({plain,dirty,crack,base})`, `BK.tx.concrete({ceil,polish,stripe})`, nivel `panelLen`, salida `kind:'red'`. Caché sw v16→v17.
- **Nada sin textura (petición de Jimi)**: nueva `BK.tx.surf(color)` — superficie procedural cacheada (grano, manchas, vetas) para cualquier objeto. `textureAll()` en main.js (al arrancar, porque textures.js carga después) pone mapa a todo `decM` (acero, tuberías, madera, cajas, bidones, sofás, sillas, mesas, estanterías, plantas, pared azul, hielo, escombros, borde de hueco), a los difusores fluorescentes (`BK.tx.panelTex`, rejilla prismática) y a la sangre. En models.js, `ph()` añade `surf` a todo material con color sin mapa (puertas, habitación del prólogo, botella, lata, botiquín, bolsa). Entidades (`M()` en entities.js) y props (cartel ahora con texto «SALIDA DE EMERGENCIA» tachado, moho, hoja de Manila con escritura) también texturizados. Losas de salida blanca/roja/cristal y pared parpadeante con `surf`. Únicos colores planos intencionados: ojos/sonrisa brillantes del Sonriente y silueta de la Figura (emisión), interior negro del hueco, charcos (superficie reflectante), ventana y lámpara del prólogo (luz). Verificado en Node: 14 niveles × 25 chunks, todos los materiales de decor/solids usados están definidos en `decM` y reciben mapa; salidas a niveles existentes; texturas de pared/suelo/techo en todos los niveles salvo Void (sin suelo a propósito).

## Megaproyecto: mapa conceptual del Nivel 0 (2026-12-19)
Jimi pasó la imagen «Mapa conceptual del Nivel 0»: subniveles 0.1-0.8 a la izquierda, Nivel 0 en el centro y conexiones 1/Manila/37/44/46/113/188/232/262/313/421/-1/38 a la derecha. Añadidos 15 niveles nuevos (29 en total), cada uno con archivo propio, registrados en `index.html` y `sw.js` (caché v18):
- **0.4 Totally Remodeled** (`level0_4.js`): oficina blanca/gris vacía. Llegar: puerta beige en Nivel 0 (wiki Fandom ES). Salir: zona a Nivel 0; zonas de casa a 0.7.
- **0.5** (`level0_5.js`): vigas/entresuelos de hormigón amarillo, cotas ±1,9 m (`theme:'beams'`). Llegar/salir: zona desde/hacia Nivel 0.
- **0.6 Lights Out** (`level0_6.js`): oscuridad casi total, ventana lejana, Sonriente; linterna imprescindible. Zona oscura desde Nivel 0, vuelta por la zona con zumbido.
- **0.7 The House** (`level0_7.js`): papel floral, moqueta roja, escalera con barandilla y ventana con cortina (`theme:'stairs'`, `BK.tx.theme('floral')`). Llegar: puerta de casa; salir: Nivel 0 o puerta con cristal a 232.
- **0.8 Flooded Halls** (`level0_8.js`): hormigón inundado reflectante. Llegar: suelo inundado; salir: suelo seco a Nivel 0 o seguir el agua a 37.
- **37 Sublimity** (`level37.js`): piscinas turquesa, claraboyas, sin entidades (wiki: desprovisto de vida; cuidado con agua oscura). Llegar: zona inundada desde Nivel 0/0.8; salir: Nivel 0 o pasillos del hotel a 188.
- **44 Shining Corner** (`level44.js`): búnker metálico oscuro (`theme:'metal'`). Puerta blindada ida y vuelta.
- **46 The Wasteland** (`level46.js`): cueva de arena/roca cálida, calor. Zona de arena ida y vuelta.
- **113 The Courtyard** (`level113.js`): patio nocturno con fachadas de ventanas (`BK.tx.theme('facade')`, hangar). Zona patio ida y vuelta.
- **188 Windowed Courtyard** (`level188.js`): habitaciones oscuras, ventanas luminosas, Sonriente/Figura. Llegar: ventana oscura de cristal; salir: hotel a 37 (wiki) o ventana con niebla a Nivel 0.
- **232 Liminal House** (`level232.js`): casa floral, puerta de madera con cristal (salida nueva `kind:'woodglass'`). Ida/vuelta por esa puerta; también a 0.7.
- **262 Christmas Door** (`level262.js`): moqueta roja y puerta rodeada de luces de colores (salida nueva `kind:'festive'`, bombillas de colores). Ida/vuelta por la puerta festiva.
- **313 Glass Office** (`level313.js`): mamparas de cristal (`theme:'glass'`). Llegar: mampara en Nivel 0; salir: Nivel 0 o cristal a 13.
- **421 Ball Pit** (`level421.js`): piscina de bolas de colores (suelo de bolas + bolas 3D `theme:'balls'`). Zona ida y vuelta.
- **38 Floating City** (`level38.js`): edificios flotando sobre niebla rosa (`theme:'floating'`). Zona atardecer ida y vuelta.
- **Frecuencias**: subniveles 180-380 m; exóticos 320-600 m con `minVisited` 6-8 (raros pero alcanzables, como pidió Jimi). Donde la wiki no documenta salida desde Nivel 0, el método es temático según su mapa (esquema orientativo).
- **Texturas**: nueva `BK.tx.theme(kind)` (pool/sand/metal/facade/balls/floral/dark/glass/sky/tilewater) y temas de decoración en `BK.gen.lobby({theme})`: beams/stairs/balls/windows/facade/glass/floating/pool/sand/metal/dark. Materiales nuevos en `decM` (beam/glass/windowLit/curtain/ballR/B/Y/G/facade/building/roof/skylight/rock/metal), todos con `surf` vía `textureAll()`: nada sin textura.
- **Mapas**: `mapa.html` reordenado como la imagen (subniveles izquierda, Nivel 0 centro, conexiones derecha) con los 15 niveles nuevos, conexiones y métodos inyectados tras `BACKROOMS_DB`; mapa en pausa (`MAPPOS`) con la misma disposición.
