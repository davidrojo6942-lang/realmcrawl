// Genera el telon de fondo del combate: colinas lejanas, colinas medias y una
// linea de arboles, en capas. Sale una tira ancha que repite en horizontal.
//
// Por que hace falta: entre el cielo y el trapecio de hierba habia una franja
// oscura vacia, sin horizonte. El tablero se veia soso porque no habia NADA al
// fondo, no porque le faltase detalle al suelo.
//
// La regla que hace que funcione es la perspectiva aerea: lo lejano no se pinta
// con menos detalle, se pinta con menos CONTRASTE y menos saturacion, tirando
// al color del cielo. Por eso las tres capas van de un azul palido a un verde
// casi negro, y no de "verde claro" a "verde oscuro".
//
//   node fondo.js
//
// La tira se escribe en salida/fondo.png y su base64 en salida/fondo.b64.txt,
// que es lo que se pega en styles.css.

const fs = require("fs");
const path = require("path");
const { PNG } = require("pngjs");

const ANCHO = 512, ALTO = 120;

function rng(semilla) {
  let s = semilla >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const hexA = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

const png = new PNG({ width: ANCHO, height: ALTO });
png.data.fill(0);

function pinta(x, y, color, alfa) {
  if (x < 0 || y < 0 || x >= ANCHO || y >= ALTO) return;
  const i = (y * ANCHO + x) * 4;
  const a0 = png.data[i + 3] / 255;
  const aN = alfa + a0 * (1 - alfa);
  for (let c = 0; c < 3; c++) {
    png.data[i + c] = Math.round((color[c] * alfa + png.data[i + c] * a0 * (1 - alfa)) / (aN || 1));
  }
  png.data[i + 3] = Math.round(aN * 255);
}

// Perfil de colina: suma de senos, para que ondule sin repetirse a ojo. El
// periodo divide a ANCHO exacto o la tira no casaria al repetir.
function perfil(x, base, ondas) {
  let y = base;
  for (const [amp, ciclos, fase] of ondas) {
    y += amp * Math.sin((x / ANCHO) * ciclos * Math.PI * 2 + fase);
  }
  return y;
}
function capaColinas(base, ondas, hex, alfa) {
  const color = hexA(hex);
  for (let x = 0; x < ANCHO; x++) {
    const y0 = Math.round(perfil(x, base, ondas));
    for (let y = y0; y < ALTO; y++) pinta(x, y, color, alfa);
  }
}

// 1) Colinas lejanas: casi del color del cielo, apenas se distinguen. Es lo que
//    da profundidad; si se ven mucho, el fondo se come al tablero.
capaColinas(46, [[9, 1, 0.4], [4, 3, 1.1]], "#4a5a7a", 0.55);
// 2) Colinas medias.
capaColinas(64, [[8, 2, 2.3], [4, 5, 0.2]], "#33445e", 0.8);
// 3) Loma cercana, ya verdosa: enlaza con la hierba del tablero.
capaColinas(84, [[6, 3, 4.1], [3, 7, 1.7]], "#243b34", 0.95);

// 4) Linea de arboles sobre la loma cercana. Siluetas simples: un cono para las
//    coniferas y un disco para las frondosas. No llevan detalle a proposito —
//    a esta distancia el ojo solo lee el perfil del bosque.
const azar = rng(11);
const negro = hexA("#16241f");
for (let i = 0; i < 150; i++) {
  const x = Math.round(azar() * ANCHO);
  const suelo = Math.round(perfil(x, 84, [[6, 3, 4.1], [3, 7, 1.7]])) + 2;
  const alto = 7 + Math.round(azar() * 9);
  const ancho = 3 + Math.round(azar() * 3);
  if (azar() < 0.55) {
    // Conifera: triangulo.
    for (let dy = 0; dy < alto; dy++) {
      const w = Math.round(ancho * (dy / alto));
      for (let dx = -w; dx <= w; dx++) pinta(((x + dx) % ANCHO + ANCHO) % ANCHO, suelo - alto + dy, negro, 1);
    }
  } else {
    // Frondosa: copa redonda y un tronco de un pixel.
    const r = Math.max(2, ancho);
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy <= r * r) pinta(((x + dx) % ANCHO + ANCHO) % ANCHO, suelo - alto + dy, negro, 1);
    }
    for (let dy = 0; dy < alto - r; dy++) pinta(x, suelo - dy, negro, 1);
  }
}

// 5) Bruma al pie del arbolado: sin esto el bosque termina en un corte seco
//    contra la hierba del tablero.
const bruma = hexA("#8fa6b8");
for (let y = ALTO - 34; y < ALTO; y++) {
  const t = (y - (ALTO - 34)) / 34;
  for (let x = 0; x < ANCHO; x++) pinta(x, y, bruma, 0.16 * t);
}

const salida = path.join(__dirname, "salida", "fondo.png");
fs.mkdirSync(path.dirname(salida), { recursive: true });
const datos = PNG.sync.write(png);
fs.writeFileSync(salida, datos);
fs.writeFileSync(salida.replace(/\.png$/, ".b64.txt"), "data:image/png;base64," + datos.toString("base64"));
console.log("Escrito: " + salida + "  (" + ANCHO + "x" + ALTO + ", " + (datos.length / 1024).toFixed(1) + " KB)");
