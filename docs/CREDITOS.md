# CRÉDITOS — arte de Realmcrawl

Ninguna pieza de arte procede de HOMM3. Todo el arte del juego es **CC0 (dominio público)** o generado por el propio proyecto.

## Por qué todo es CC0

El juego se quiere monetizar (ver `docs/GDD.md`), y eso fija una restricción que conviene tener escrita: **nada de CC-BY-SA**. ShareAlike obliga a que el arte derivado siga abierto y a atribuir, y con los sprites incrustados en base64 dentro de `js/sprites.js` la frontera entre "arte" y "código" queda difusa — una zona gris que un producto de pago no debería tener.

CC0 no exige atribución ni arrastra obligaciones. Aun así, aquí se acredita a los autores: es lo correcto aunque no sea obligatorio.

## Sprites de unidades — Tiny Creatures

- **Autor:** Clint Bellanger (clintbellanger.net), como expansión de los sets Tiny Dungeon y Tiny Town de Kenney
- **Licencia:** **CC0 1.0 Universal** (dominio público). Uso comercial permitido, sin permiso ni atribución obligatoria
- **Origen:** https://opengameart.org/content/tiny-creatures
- **Uso:** las 112 unidades de las ocho facciones, las 4 neutrales y el héroe. 117 sprites en total
- **Proceso:** `herramientas/tiny.js` amplía cada tile de 16×16 a 64×64 por vecino más próximo y lo incrusta en base64

**Sin pasar por la paleta común, a propósito.** Esa regla del GDD existía para que 112 criaturas de fuentes distintas pareciesen del mismo juego; viniendo todas del mismo pack ya lo parecen, y cuantizarlas solo emborronaría un arte que ya es coherente.

**Las mejoras comparten el sprite de su unidad base**, porque son la misma criatura mejorada. Darles arte propio es separar la fila en `herramientas/tiny.js`.

## Fondo del tablero y paneles

Textura procedural propia, sin licencia de terceros: `herramientas/textura.js` motea un color base de `js/paleta.js` con manchas de la misma paleta, con envoltura en los bordes para que repita sin costura.

## Sonido

Sintetizado con Web Audio en `js/sonido.js`. No hay ni un archivo de audio, así que no hay licencias de terceros que respetar.

## Retirado

Se usaron durante el desarrollo, y **ya no queda nada suyo en el juego**, porque son CC-BY-SA e incompatibles con la decisión de monetizar:

- **LPC Base Assets** (CC-BY-SA 3.0 / GPL) — 3 sprites, sustituidos
- **The Free Monsters**, de Justin Nichol (CC-BY-SA 3.0 / GPL) — 5 sprites, sustituidos
- **84 Free RPG Beings and Monsters**, de CodeSpree (CC BY-SA 4.0) — nunca llegó a usarse

## Pendiente

- **16 retratos de héroe**: siguen siendo emoji. Buscar en el mismo pack u otro CC0 para no romper la coherencia de estilo.
- **Aviso de producto:** para vender en Steam, el arte tendrá que ser **propio o encargado**. Los packs gratuitos —CC0 incluidos— producen un aspecto que los compradores reconocen como "hecho con assets gratis". El CC0 sirve para llegar hasta ahí sin bloquearse legalmente, no para la versión final de pago.
