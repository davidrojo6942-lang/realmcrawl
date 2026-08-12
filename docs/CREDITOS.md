# CRÉDITOS — arte de Realmcrawl

Packs elegidos para la Fase 5 (Gráficos). Ninguno usa arte extraído de HOMM3; todos con licencia libre. Antes de incrustar cualquier sprite hay que revisar el `CREDITS.TXT` interno de cada pack (varios son de múltiples autores con licencias por archivo).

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

## 84 Free RPG Beings and Monsters
- **Uso:** Ciudadela e Inferno — bestias y criaturas variadas
- **Autor:** CodeSpree (algunos iconos basados en game-icons.net, de Lorc y Delapouite — acreditar también)
- **Licencia:** CC BY-SA 4.0
- **Origen:** https://opengameart.org/content/84-free-rpg-beings-and-monsters

## Fondo del tablero y paneles
Textura procedural propia (no viene de ningún pack, sin cuestión de licencia): `herramientas/textura.js` motea un color base de `js/paleta.js` con manchas de otros colores de la misma paleta, con envoltura en los bordes para que repita sin costura. Sustituye los gradientes CSS planos de `.board` y `.panel` en `styles.css`.

## Aplicados (2/112)
- `unidad_castillo_1` (Piqueros del Vado) ← LPC `soldier.png`
- `unidad_castillo_4` (Espadas Juradas) ← LPC `soldier_altcolor.png`

Ambos: recorte del fotograma de reposo (fila "abajo", 64×64) y cuantizado a `js/paleta.js` con `herramientas/paleta.js`.

## Pendiente — huecos sin análogo en los packs actuales
- Ballesteros de Arn (necesita pose con arco/ballesta — no hay en LPC base)
- Grifos de Arn / Grifos de Tormenta (grifo)
- Monjes del Silencio (los intentos con `male_spellcast.png` salen sin ropa: ese sheet es solo el cuerpo base, sin equipo — hace falta un pack con capas de armadura/túnica)
- Jinetes de Arn (caballería)
- Serafines (ángel)
- El resto de facciones (Necrópolis, Fortaleza, Bastión, Torre, Mazmorra, Inferno, Ciudadela) — pendientes de packs específicos, "The Free Monsters" cubre parte de Necrópolis/Fortaleza (dragón, trol, orco, harpía)
