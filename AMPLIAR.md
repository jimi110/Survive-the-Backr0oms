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
