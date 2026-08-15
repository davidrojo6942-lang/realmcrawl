// Convierte tiles de Tiny Creatures (CC0) en los sprites del juego.
//
// Por que este pack y no los anteriores: es CC0 (dominio publico), asi que vale
// para un juego de pago sin atribucion obligatoria ni ShareAlike — que es la
// restriccion que fija el GDD desde que se decidio monetizar. Ademas son 180
// criaturas en UN SOLO estilo, que resuelve el problema de mezclar packs que
// parecian de juegos distintos.
//
// NO se pasa por la paleta comun a proposito. Esa regla del GDD existia para
// que 112 criaturas de fuentes distintas pareciesen del mismo juego; viniendo
// todas del mismo pack ya lo parecen, y cuantizarlas solo emborronaria un arte
// que ya es coherente.
//
//   node tiny.js            genera js/sprites.js con el mapeo de abajo

const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');

const TILES = path.join(__dirname, 'entrada/tiny/tiny-creatures/Tiles');
const ESCALA = 4;   // 16x16 -> 64x64, con vecino mas proximo para no emborronar

// Unidad base -> numero de tile. Las mejoras reutilizan el tile de su base: son
// la misma criatura mejorada, y asi 56 decisiones cubren las 112 unidades.
const MAPA = {
  castillo:   [17, 18, 33, 19, 98, 55, 36],
  necropolis: [2, 1, 20, 3, 4, 5, 9],
  fortaleza:  [10, 21, 11, 15, 32, 45, 29],
  bastion:    [51, 68, 12, 53, 114, 52, 35],
  torre:      [7, 48, 29, 66, 49, 77, 44],
  mazmorra:   [22, 133, 6, 41, 16, 34, 30],
  inferno:    [40, 56, 103, 39, 124, 46, 4],
  ciudadela:  [147, 143, 141, 148, 27, 78, 8]
};

function tile(n) {
  const f = path.join(TILES, 'tile_' + String(n).padStart(4, '0') + '.png');
  return PNG.sync.read(fs.readFileSync(f));
}

// Ampliado por vecino mas proximo y centrado en un lienzo cuadrado.
function aSprite(n) {
  const p = tile(n);
  const lado = 16 * ESCALA;
  const out = new PNG({ width: lado, height: lado });
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const si = (y * p.width + x) << 2;
    for (let dy = 0; dy < ESCALA; dy++) for (let dx = 0; dx < ESCALA; dx++) {
      const di = ((y * ESCALA + dy) * lado + (x * ESCALA + dx)) << 2;
      out.data[di] = p.data[si]; out.data[di + 1] = p.data[si + 1];
      out.data[di + 2] = p.data[si + 2]; out.data[di + 3] = p.data[si + 3];
    }
  }
  return 'data:image/png;base64,' + PNG.sync.write(out).toString('base64');
}

// Las neutrales son los enemigos de los primeros tramos: sin ellas el jugador
// veria criaturas de verdad en su bando y marcadores enfrente.
const NEUTRALES = { unidad_neutral_1: 10, unidad_neutral_2: 15, unidad_neutral_3: 2, unidad_neutral_4: 68 };
// Un sprite propio para cada una de las 16 clases de heroe. Comparten fila con
// las unidades en el tablero, asi que tienen que distinguirse a simple vista:
// se eligieron figuras humanoides con silueta y color muy separados entre si.
// Este mismo dibujo hace de retrato en el panel y en la eleccion de heroe.
const HEROES_TILE = {
  heroe_castillo_1: 19,   heroe_castillo_2: 38,    // Caballero, Clériga
  heroe_necropolis_1: 5,  heroe_necropolis_2: 66,  // Caballero de la Muerte, Nigromante
  heroe_fortaleza_1: 68,  heroe_fortaleza_2: 67,   // Bárbaro, Chamana
  heroe_bastion_1: 101,   heroe_bastion_2: 111,    // Guardabosques, Druida
  heroe_torre_1: 98,      heroe_torre_2: 110,      // Alquimista, Maga
  heroe_mazmorra_1: 16,   heroe_mazmorra_2: 26,    // Señor de la Guerra, Hechicera
  heroe_inferno_1: 39,    heroe_inferno_2: 103,    // Demoníaco, Hereje
  heroe_ciudadela_1: 45,  heroe_ciudadela_2: 97,   // Bestiario, Bruja
  // Legendarios (js/datos.js): tienen que cantar mas que las 16 clases, asi que
  // se eligieron las siluetas mas raras que quedaban libres — un armado con
  // escudo, una figura alada y un caminante palido.
  heroe_legendario_1: 108, heroe_legendario_2: 70, heroe_legendario_3: 96
};

const filas = [];
for (const fac of Object.keys(MAPA)) {
  MAPA[fac].forEach((n, i) => {
    const nivel = i + 1;
    const datos = aSprite(n);
    filas.push('  unidad_' + fac + '_' + nivel + ':"' + datos + '"');
    filas.push('  unidad_' + fac + '_' + nivel + '_mej:"' + datos + '"');
  });
}
for (const id of Object.keys(NEUTRALES)) filas.push('  ' + id + ':"' + aSprite(NEUTRALES[id]) + '"');
for (const id of Object.keys(HEROES_TILE)) filas.push('  ' + id + ':"' + aSprite(HEROES_TILE[id]) + '"');

const cabecera = `// Realmcrawl — sprites: una imagen por id de unidad.
//
// Generado por herramientas/tiny.js a partir del pack "Tiny Creatures" de Clint
// Bellanger (CC0, dominio publico). Se eligio CC0 porque el juego se quiere
// monetizar: no obliga a atribuir ni arrastra ShareAlike. Ver docs/CREDITOS.md.
//
// Van en base64 dentro del codigo porque con file:// el navegador no deja
// cargar imagenes sueltas, y el juego debe abrirse con doble clic (GDD).
//
// Las mejoras comparten el sprite de su unidad base: son la misma criatura
// mejorada. Para darles arte propio, basta con separar la fila aqui.
const SPRITES={
`;

fs.writeFileSync(path.join(__dirname, '..', 'js', 'sprites.js'),
  cabecera + filas.join(',\n') + '\n};\n\nfunction spriteDe(id){return SPRITES[id]||null}\n');

console.log(filas.length + ' sprites escritos en js/sprites.js');
