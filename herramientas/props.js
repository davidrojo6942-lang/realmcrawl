// Dibuja los objetos de mapa (arbol, roca, tocon, matorral, osamenta) como
// pixel art, y los escupe en js/props.js incrustados en base64.
//
// Por que se dibujan aqui y no salen de un pack: el arte del juego tiene que
// ser CC0 o propio (GDD, decision de monetizar), y el pack que cubre las
// criaturas —Tiny Creatures— no trae terreno ni props. Generarlos es la unica
// via que no bloquea legalmente ni depende de encontrar otro pack.
//
// El estilo copia la receta de un tileset de 16 bits, no una imagen concreta:
//   - contorno oscuro alrededor de toda la silueta,
//   - tres tonos por material (luz, base, sombra) y nada de degradados,
//   - la luz siempre desde arriba a la izquierda,
//   - sombra elipsoidal en el suelo, para que el objeto se apoye.
//
//   node props.js
//
// El objeto se dibuja a 32x32 y se amplia x2 por vecino mas proximo, igual que
// los sprites de unidad: asi el pixel se ve cuadrado y no emborronado.

const fs = require("fs");
const path = require("path");
const { PNG } = require("pngjs");

const TAM = 32, ESCALA = 2;
const SALIDA = path.join(__dirname, "..", "js", "props.js");

const hexA = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const CONTORNO = "#20160f";

function lienzo() {
  const p = new PNG({ width: TAM, height: TAM });
  p.data.fill(0);
  return p;
}
function punto(p, x, y, hex) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= TAM || y >= TAM) return;
  const [r, g, b] = hexA(hex), i = (y * TAM + x) * 4;
  p.data[i] = r; p.data[i + 1] = g; p.data[i + 2] = b; p.data[i + 3] = 255;
}
function disco(p, cx, cy, rad, hex) {
  for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) {
    if (x * x + y * y <= rad * rad) punto(p, cx + x, cy + y, hex);
  }
}
function caja(p, x0, y0, an, al, hex) {
  for (let y = 0; y < al; y++) for (let x = 0; x < an; x++) punto(p, x0 + x, y0 + y, hex);
}
// Elipse achatada de sombra en el suelo, translucida.
function sombraSuelo(p, cx, cy, rx, ry) {
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    if ((x * x) / (rx * rx) + (y * y) / (ry * ry) > 1) continue;
    const px = Math.round(cx + x), py = Math.round(cy + y);
    if (px < 0 || py < 0 || px >= TAM || py >= TAM) continue;
    const i = (py * TAM + px) * 4;
    if (p.data[i + 3] > 0) continue;           // no pisa el objeto
    p.data[i] = 10; p.data[i + 1] = 14; p.data[i + 2] = 8; p.data[i + 3] = 90;
  }
}
// Contorno: todo pixel opaco pegado a uno transparente se vuelve linea oscura.
// Es lo que le da el aspecto de tileset y despega el objeto de la hierba.
function contornear(p) {
  const copia = Buffer.from(p.data);
  const opaco = (x, y) => x >= 0 && y >= 0 && x < TAM && y < TAM && copia[(y * TAM + x) * 4 + 3] > 200;
  for (let y = 0; y < TAM; y++) for (let x = 0; x < TAM; x++) {
    if (!opaco(x, y)) continue;
    if (opaco(x - 1, y) && opaco(x + 1, y) && opaco(x, y - 1) && opaco(x, y + 1)) continue;
    punto(p, x, y, CONTORNO);
  }
}

// --- Los cinco objetos -------------------------------------------------------

function arbol(v) {
  const p = lienzo();
  sombraSuelo(p, 16, 28, 9, 3);
  caja(p, 14, 20, 4, 8, "#6b4a2a");            // tronco
  caja(p, 14, 20, 1, 8, "#8a6238");            // luz del tronco
  // Copa por matas, no un circulo liso: primero la masa oscura, luego grupos
  // separados hacia la luz. Un solo disco claro encima se lee como una bola.
  //
  // Tres siluetas: ancha, alta y desgreñada. Con una sola, un tablero con dos
  // arboles se ve copiado y pegado.
  const forma = [
    { ancho: 9, alto: 15, matas: [[12,14,6],[20,15,6],[16,11,7]] },          // ancha
    { ancho: 7, alto: 13, matas: [[13,12,5],[19,13,5],[16,8,6]] },           // alta
    { ancho: 8, alto: 15, matas: [[11,15,5],[21,13,5],[15,10,6],[19,9,4]] }  // desgreñada
  ][v % 3];
  disco(p, 16, forma.alto, forma.ancho, "#2a5124");
  forma.matas.forEach(([x, y, r]) => disco(p, x, y, r, "#35682c"));
  forma.matas.forEach(([x, y, r], i) => { if (i % 2 === 0) disco(p, x + 1, y - 2, Math.max(2, r - 2), "#468336"); });
  disco(p, 12 + (v % 2), 9, 2, "#5aa447");   // brillos sueltos, arriba-izq
  disco(p, 17, 6 + (v % 2), 2, "#5aa447");
  contornear(p);
  return p;
}
function roca(v) {
  const p = lienzo();
  sombraSuelo(p, 16, 26, 9, 3);
  disco(p, 16, 20, [8, 7, 9][v % 3], "#6a7280");
  disco(p, 14 + (v % 3), 18, [6, 5, 6][v % 3], "#828b9a");
  disco(p, 13, 17, 3, "#9aa3b2");              // faceta iluminada
  caja(p, 9, 22, 14, 4, "#5a626f");            // base asentada
  contornear(p);
  return p;
}
// Elipse rellena: es lo que convierte el tocon en cilindro y no en caja.
function elipse(p, cx, cy, rx, ry, hex) {
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) punto(p, cx + x, cy + y, hex);
  }
}
function tocon(v) {
  const p = lienzo();
  sombraSuelo(p, 16, 27, 9, 3);
  // Corteza: tronco con la elipse de abajo, para que la base sea redonda.
  caja(p, 10, 19, 13, 7, "#5c3f24");
  elipse(p, 16, 26, 6, 2, "#5c3f24");
  caja(p, 10, 19, 3, 7, "#7a5530");            // lado iluminado
  for (let x = 11; x < 23; x += 3) caja(p, x, 21, 1, 5, "#4a3119");  // vetas
  // Corte de arriba: elipse clara con anillos concentricos. Sin esto era una
  // caja de madera, no un tocon.
  elipse(p, 16, 19, [7, 6, 8][v % 3], 3, "#a87c4a");
  elipse(p, 16, 19, 5, 2, "#8f6537");
  elipse(p, 16, 19, 3, 1, "#a87c4a");
  punto(p, 16, 19, "#6b4a2a");
  // Dos raices asomando.
  caja(p, 7, 24, 4, 2, "#5c3f24");
  caja(p, 22, 24, 4, 2, "#5c3f24");
  contornear(p);
  return p;
}
function matorral(v) {
  const p = lienzo();
  sombraSuelo(p, 16, 25, 8, 3);
  disco(p, 16, 21, [6, 5, 7][v % 3], "#2f5a28");
  disco(p, 13, 20, 4, "#3d7333");
  disco(p, 19, 20, 4, "#3d7333");
  disco(p, 15, 18, 3, "#4e8f3f");
  if (v % 2 === 0) { punto(p, 12, 17, "#d8c24a"); punto(p, 20, 18, "#d8c24a"); }   // flores solo en una variante
  contornear(p);
  return p;
}
function osamenta(v) {
  const p = lienzo();
  sombraSuelo(p, 16, 26, 9, 3);
  // Dos huesos cruzados DEBAJO del craneo, no uno descolgado a un lado.
  const hueso = (x0, y0, an, incl) => {
    for (let i = 0; i < an; i++) {
      const y = y0 + Math.round(i * incl);
      caja(p, x0 + i, y, 1, 2, "#c3bca8");
    }
    caja(p, x0 - 1, y0 - 1, 2, 2, "#d9d3c0");
    const yf = y0 + Math.round((an - 1) * incl);
    caja(p, x0 + an - 1, yf - 1, 2, 2, "#d9d3c0");
  };
  // La variante mueve el craneo de sitio y cambia cuantos huesos hay: sin esto
  // las tres salian identicas y el fichero pesaba el triple para nada.
  const dx = [0, -3, 3][v % 3];
  hueso(8, 22, 16, 0.19);
  if (v % 3 !== 1) hueso(8, 26, 16, -0.19);
  if (v % 3 === 2) hueso(6, 19, 11, -0.1);
  // Craneo encima.
  disco(p, 16 + dx, 17, 6, "#d9d3c0");
  caja(p, 12 + dx, 20, 8, 3, "#d9d3c0");       // maxilar
  caja(p, 13 + dx, 16, 3, 3, "#2b2a26");       // cuencas, a media altura
  caja(p, 18 + dx, 16, 3, 3, "#2b2a26");
  caja(p, 16 + dx, 20, 1, 2, "#2b2a26");       // nariz
  for (let x = 13; x < 20; x += 2) caja(p, x + dx, 22, 1, 2, "#8f8a79");   // dientes
  contornear(p);
  return p;
}

const OBJETOS = { roca, arbol, tocon, matorral, osamenta };
const VARIANTES = 3;

// Ampliado por vecino mas proximo: el pixel se ve cuadrado, no emborronado.
function aBase64(p) {
  const lado = TAM * ESCALA;
  const out = new PNG({ width: lado, height: lado });
  for (let y = 0; y < TAM; y++) for (let x = 0; x < TAM; x++) {
    const si = (y * TAM + x) << 2;
    for (let dy = 0; dy < ESCALA; dy++) for (let dx = 0; dx < ESCALA; dx++) {
      const di = ((y * ESCALA + dy) * lado + (x * ESCALA + dx)) << 2;
      out.data[di] = p.data[si]; out.data[di + 1] = p.data[si + 1];
      out.data[di + 2] = p.data[si + 2]; out.data[di + 3] = p.data[si + 3];
    }
  }
  return "data:image/png;base64," + PNG.sync.write(out).toString("base64");
}

// Tres variantes por objeto. El render elige una segun la casilla, asi que la
// misma piedra sale siempre igual pero dos piedras del tablero no son gemelas.
const filas = [];
for (const k of Object.keys(OBJETOS)) {
  for (let v = 0; v < VARIANTES; v++) {
    filas.push('  ' + k + (v ? '_' + v : '') + ':"' + aBase64(OBJETOS[k](v)) + '"');
  }
}
const cabecera = `// Realmcrawl — objetos de mapa: una imagen por tipo de obstaculo.
//
// Generado por herramientas/props.js. NO se edita a mano: se cambia el dibujo
// en la herramienta y se vuelve a generar.
//
// Son propios, dibujados por codigo, porque el arte del juego tiene que ser CC0
// o propio (GDD) y el pack de criaturas no trae terreno ni props. Van en base64
// dentro del codigo por lo mismo que los sprites: con file:// el navegador no
// deja cargar imagenes sueltas, y el juego se abre con doble clic.

const PROPS={
`;
const pie = "};\n"
 + "// Que variante toca. Se elige por la CASILLA y no al azar: asi la misma\n"
 + "// piedra sale siempre igual entre dibujado y dibujado — si no, parpadearia\n"
 + "// en cada render — pero dos piedras del tablero no son gemelas.\n"
 + "const VARIANTES_PROP=" + VARIANTES + ";\n"
 + "function propDe(id,x,y){\n"
 + " if(!id)return null;\n"
 + " const n=(((x|0)*7+(y|0)*13)%VARIANTES_PROP+VARIANTES_PROP)%VARIANTES_PROP;\n"
 + " return PROPS[n?id+\"_\"+n:id]||PROPS[id]||null;\n"
 + "}\n";
fs.writeFileSync(SALIDA, cabecera + filas.join(",\n") + "\n" + pie);
console.log("Escrito: " + SALIDA + "  (" + filas.length + " objetos, " +
  (fs.statSync(SALIDA).size / 1024).toFixed(1) + " KB)");
