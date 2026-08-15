// Genera una loseta tileable de hierba. Todo lo que dibuja envuelve por los
// bordes (wrap), asi que la loseta repite sin costura visible.
//
// Por que se reescribio: la version anterior sembraba manchas de 1-2 pixeles de
// color PLANO, y a la densidad que hacia falta para que se notase el resultado
// era confeti — puntos verdes y rojos sueltos, como estatica de television.
// El problema no era la densidad sino la forma: pixeles sueltos que pisan el
// fondo. Ahora hay tres capas, y ninguna pisa: todas MEZCLAN.
//
//   1. Fondo con variacion suave a gran escala (manchas anchas y translucidas),
//      que es lo que hace que no parezca una alfombra lisa.
//   2. Matas: trazos verticales cortos, en grupos, mas oscuros que el fondo.
//      Son lo que lee el ojo como "hierba" en un tileset de 16 bits.
//   3. Detalle disperso y ESCASO: florecillas y piedrecitas. La clave es que
//      sean pocas; en cuanto se pasa de densidad vuelve el confeti.
//
// Uso: node textura.js [salida.png] [semilla]

const fs = require("fs");
const path = require("path");
const { PNG } = require("pngjs");

function rng(semilla) {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const hexA = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

// Paleta: verdes cercanos entre si. Que esten cerca es lo que evita el confeti;
// el contraste lo ponen las matas por forma, no por color.
const BASE   = "#4e7a3a";
const CLARO  = "#5f8f45";
const OSCURO = "#3d6330";
const MATA   = "#356029";
const TIERRA = "#6b5636";
const FLOR   = "#d8c24a";

function generar(tam, semilla) {
  const png = new PNG({ width: tam, height: tam });
  const azar = rng(semilla);
  const [br, bg, bb] = hexA(BASE);
  for (let i = 0; i < png.data.length; i += 4) {
    png.data[i] = br; png.data[i + 1] = bg; png.data[i + 2] = bb; png.data[i + 3] = 255;
  }

  // Mezcla en vez de pisar: alfa entre 0 y 1.
  const pinta = (x, y, color, alfa) => {
    const px = ((x % tam) + tam) % tam, py = ((y % tam) + tam) % tam;
    const i = (py * tam + px) * 4;
    for (let c = 0; c < 3; c++) {
      png.data[i + c] = Math.round(png.data[i + c] * (1 - alfa) + color[c] * alfa);
    }
  };

  // 1) Variacion a gran escala: manchas anchas y muy translucidas.
  const anchas = [hexA(CLARO), hexA(OSCURO)];
  for (let i = 0; i < 26; i++) {
    const cx = azar() * tam, cy = azar() * tam;
    const radio = tam * (0.14 + azar() * 0.16);
    const color = anchas[Math.floor(azar() * anchas.length)];
    for (let dy = -radio; dy <= radio; dy++) for (let dx = -radio; dx <= radio; dx++) {
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > radio) continue;
      // Borde desvanecido: sin esto se ven circulos.
      pinta(Math.round(cx + dx), Math.round(cy + dy), color, 0.30 * (1 - d / radio));
    }
  }

  // 2) Matas de hierba: trazos verticales de 2-4 px, en grupos de 3-6.
  const mata = hexA(MATA), claro = hexA(CLARO);
  const grupos = Math.round(tam * tam / 85);
  for (let g = 0; g < grupos; g++) {
    const gx = azar() * tam, gy = azar() * tam;
    const cuantas = 3 + Math.floor(azar() * 4);
    for (let m = 0; m < cuantas; m++) {
      const x = Math.round(gx + (azar() - 0.5) * 7);
      const y = Math.round(gy + (azar() - 0.5) * 5);
      const alto = 2 + Math.floor(azar() * 3);
      const inclina = azar() < 0.5 ? 0 : (azar() < 0.5 ? -1 : 1);
      // Una punta clara encima del trazo oscuro: da relieve sin subir contraste.
      for (let k = 0; k < alto; k++) {
        pinta(x + (k === alto - 1 ? inclina : 0), y - k, mata, 0.55);
      }
      if (azar() < 0.35) pinta(x + inclina, y - alto, claro, 0.5);
    }
  }

  // 3) Detalle disperso: pocas flores y piedras. Aqui la moderacion ES el
  //    diseno; con el doble de densidad vuelve a parecer ruido.
  const flor = hexA(FLOR), tierra = hexA(TIERRA);
  const detalles = Math.max(2, Math.round(tam * tam / 900));
  for (let i = 0; i < detalles; i++) {
    const x = Math.round(azar() * tam), y = Math.round(azar() * tam);
    if (azar() < 0.55) {
      // Florecilla: cuatro petalos alrededor de un centro.
      pinta(x, y, flor, 0.85);
      pinta(x + 1, y, flor, 0.5); pinta(x - 1, y, flor, 0.5);
      pinta(x, y + 1, flor, 0.5); pinta(x, y - 1, flor, 0.5);
    } else {
      // Piedrecita: dos pixeles de tierra con una luz arriba.
      pinta(x, y, tierra, 0.7); pinta(x + 1, y, tierra, 0.7);
      pinta(x, y - 1, tierra, 0.35);
    }
  }
  return png;
}

if (require.main === module) {
  const salida = process.argv[2] || path.join(__dirname, "salida", "tex_campo.png");
  const semilla = parseInt(process.argv[3] || "7", 10);
  const TAM = 128;   // cuanto mas grande, menos se nota que repite
  const png = generar(TAM, semilla);
  fs.mkdirSync(path.dirname(salida), { recursive: true });
  const datos = PNG.sync.write(png);
  fs.writeFileSync(salida, datos);
  const b64 = "data:image/png;base64," + datos.toString("base64");
  fs.writeFileSync(salida.replace(/\.png$/, ".b64.txt"), b64);
  console.log("Escrito: " + salida + "  (" + TAM + "x" + TAM + ", " + (datos.length / 1024).toFixed(1) + " KB)");
  console.log("Base64 en: " + salida.replace(/\.png$/, ".b64.txt"));
}

module.exports = { generar };
