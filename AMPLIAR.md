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
