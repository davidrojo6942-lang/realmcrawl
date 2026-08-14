# CRÉDITOS — arte de Realmcrawl

Packs elegidos para la Fase 5 (Gráficos). Ninguno usa arte extraído de HOMM3; todos con licencia libre. Antes de incrustar cualquier sprite hay que revisar el `CREDITS.TXT` interno de cada pack (varios son de múltiples autores con licencias por archivo).

## ⚠️ Antes de publicar: lo que implica CC-BY-SA

**Los tres packs son ShareAlike**, y eso no es un detalle de forma: obliga a dos cosas.

1. **Atribuir.** Este archivo tiene que citar a cada autor y su licencia, y viajar con el juego allá donde se publique. Ahora mismo cuadra: hay 8 sprites incrustados y los 8 están listados abajo con su origen.
2. **Compartir igual.** El arte derivado —los sprites recortados y cuantizados a la paleta— **hereda la licencia CC-BY-SA**. En la práctica significa que ese arte no se puede relicenciar ni vender bajo condiciones cerradas, y que quien reciba el juego tiene derecho a reutilizar ese arte con las mismas condiciones.

Si en algún momento se quiere **vender el juego o cerrar la licencia**, hay que sustituir estos sprites por arte propio o de licencia permisiva (CC0 o CC-BY). Conviene decidirlo **antes** de dibujar las 108 unidades que faltan, no después: rehacer el arte es lo caro.

Esto no bloquea publicar gratis en GitHub Pages, que es lo decidido en el GDD. Solo condiciona qué se puede hacer después.

## [LPC] Liberated Pixel Cup — Base Assets
- **Uso:** base humanoide (Castillo, Bastión, Torre, Mazmorra) — personajes, equipo, animaciones de andar/atacar
- **Autores:** Leana "Sharm" Zimmerman, Stephen "Redshrike" Challener y colaboradores (ver `CREDITS.TXT` del pack)
- **Licencia:** doble CC-BY-SA 3.0 / GPL 3.0 (algunas piezas de Sharm/Redshrike también en CC-BY, revisar por archivo)
- **Origen:** https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles

## The Free Monsters
- **Uso:** Necrópolis y Fortaleza — Naga, Ratman, Ent, Troll, Guardián Divino, Señor Liche, Demonio, Goblin, Orco, Harpía, Dragón
- **Autor:** Justin Nichol
- **Licencia:** CC-BY-SA 3.0 / GPL 3.0 / GPL 2.0 (a elegir)
- **Origen:** https://opengameart.org/content/the-free-monsters
- **Ojo, no son pixel art:** son ilustraciones pintadas a resolución alta (1500–3300px) sobre un fondo de color, no sprites de juego. Pipeline: `herramientas/retrato.js` (quita el fondo por color y reduce con promediado de caja, no vecino más próximo) → `herramientas/paleta.js` (cuantiza). El resultado es más un "retrato borroso" que una silueta nítida — sirve, pero es de menor calidad que el resto.
- **Troll y DivineGuardian descartados por ahora:** su fondo es un degradado/viñeta, no un color plano — `retrato.js` deja un aro visible da igual la tolerancia. Necesitarían quitar el fondo a mano (varita mágica por regiones) en vez del recorte automático por color.

## 84 Free RPG Beings and Monsters
- **Uso:** Ciudadela e Inferno — bestias y criaturas variadas
- **Autor:** CodeSpree (algunos iconos basados en game-icons.net, de Lorc y Delapouite — acreditar también)
- **Licencia:** CC BY-SA 4.0
- **Origen:** https://opengameart.org/content/84-free-rpg-beings-and-monsters

## Fondo del tablero y paneles
Textura procedural propia (no viene de ningún pack, sin cuestión de licencia): `herramientas/textura.js` motea un color base de `js/paleta.js` con manchas de otros colores de la misma paleta, con envoltura en los bordes para que repita sin costura. Sustituye los gradientes CSS planos de `.board` y `.panel` en `styles.css`.

## Aplicados (8/112)
- `unidad_castillo_1` (Piqueros del Vado) ← LPC `soldier.png`
- `unidad_castillo_4` (Espadas Juradas) ← LPC `soldier_altcolor.png`
- `unidad_necropolis_3` (Sombras del Sudario) ← LPC `sprites/monsters/ghost.png`
- `unidad_necropolis_5` (Liches de la Ceniza) ← The Free Monsters `Lichlord.png`
- `unidad_necropolis_7` (Dragón de Osario) ← The Free Monsters `Dragon.png`
- `unidad_fortaleza_1` (Trasgos de Gorr) ← The Free Monsters `Goblin.png`
- `unidad_fortaleza_3` (Orcos del Yunque) ← The Free Monsters `Orc.png`
- `unidad_fortaleza_5` (Aves del Trueno) ← The Free Monsters `Harpy.png`

Ambos: recorte del fotograma de reposo (fila "abajo", 64×64) y cuantizado a `js/paleta.js` con `herramientas/paleta.js`.

## Pendiente — huecos sin análogo en los packs actuales
- Ballesteros de Arn (necesita pose con arco/ballesta — no hay en LPC base)
- Grifos de Arn / Grifos de Tormenta (grifo)
- Monjes del Silencio (los intentos con `male_spellcast.png` salen sin ropa: ese sheet es solo el cuerpo base, sin equipo — hace falta un pack con capas de armadura/túnica)
- Jinetes de Arn (caballería) — tampoco hay montura en "The Free Monsters" para los Jinetes de la Ceniza de Necrópolis
- Serafines (ángel)
- Necrópolis: quedan Huesos de Vhal (esqueleto), Cadáveres del Sudario (zombi), Vampiros de Vhal y Jinetes de la Ceniza — ninguno tiene análogo en "The Free Monsters" (no trae esqueleto, zombi ni vampiro pese al nombre del pack)
- Fortaleza: quedan Jinetes de Lobo (montura), Ogros de Gorr, Cíclopes del Yunque y Colosos de Gorr — Troll y DivineGuardian habrían servido para Ogro/Coloso pero están descartados por el fondo degradado (ver arriba)
- Bastión, Torre, Mazmorra, Inferno, Ciudadela — sin empezar. Quedan Naga y Ratman sin usar de "The Free Monsters", podrían servir para Ciudadela (pantano) cuando toque
