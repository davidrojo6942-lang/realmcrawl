// Hoja de contactos de Tiny Creatures: cuadricula de 10 por fila, ampliada,
// para poder identificar cada tile por su posicion (indice = fila*10 + col + 1).
const fs = require('fs');
const { PNG } = require('pngjs');
const DIR = 'C:/Users/DAVID/Desktop/Claude/herramientas/entrada/tiny/tiny-creatures/Tiles/';
const SALIDA = 'C:/Users/DAVID/Desktop/Claude/herramientas/salida/';

const desde = parseInt(process.argv[2], 10) || 1;
const hasta = parseInt(process.argv[3], 10) || 60;
const ESCALA = 4, COLS = 10, TAM = 16 * ESCALA, SEP = 6;

const total = hasta - desde + 1;
const filas = Math.ceil(total / COLS);
const out = new PNG({ width: COLS * (TAM + SEP) + SEP, height: filas * (TAM + SEP) + SEP });
// fondo claro para que se vean los contornos oscuros
for (let i = 0; i < out.data.length; i += 4) {
  out.data[i] = 40; out.data[i + 1] = 45; out.data[i + 2] = 55; out.data[i + 3] = 255;
}

for (let n = desde; n <= hasta; n++) {
  const nombre = 'tile_' + String(n).padStart(4, '0') + '.png';
  let p;
  try { p = PNG.sync.read(fs.readFileSync(DIR + nombre)); } catch (e) { continue; }
  const idx = n - desde;
  const cx = (idx % COLS) * (TAM + SEP) + SEP;
  const cy = Math.floor(idx / COLS) * (TAM + SEP) + SEP;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const si = (y * p.width + x) << 2;
    if (p.data[si + 3] === 0) continue;
    for (let dy = 0; dy < ESCALA; dy++) for (let dx = 0; dx < ESCALA; dx++) {
      const px = cx + x * ESCALA + dx, py = cy + y * ESCALA + dy;
      if (px >= out.width || py >= out.height) continue;
      const di = (py * out.width + px) << 2;
      out.data[di] = p.data[si]; out.data[di + 1] = p.data[si + 1];
      out.data[di + 2] = p.data[si + 2]; out.data[di + 3] = 255;
    }
  }
}
const archivo = SALIDA + 'hoja_' + desde + '_' + hasta + '.png';
fs.writeFileSync(archivo, PNG.sync.write(out));
console.log('Escrito: ' + archivo + '  (10 por fila, indice = fila*10 + columna + ' + desde + ')');
