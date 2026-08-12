// Herramienta offline (no se carga en el juego): cuantiza un PNG a la paleta común de js/paleta.js.
// Uso: node paleta.js <entrada.png> <salida.png>

const fs = require("fs");
const path = require("path");
const { PNG } = require("pngjs");

function cargarPaleta() {
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "paleta.js"), "utf8");
  const m = src.match(/\[([\s\S]*?)\]/);
  return JSON.parse("[" + m[1] + "]").map(hex => {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  });
}

function masCercano(r, g, b, paleta) {
  let mejor = 0, mejorD = Infinity;
  for (let i = 0; i < paleta.length; i++) {
    const [pr, pg, pb] = paleta[i];
    const dist = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2;
    if (dist < mejorD) { mejorD = dist; mejor = i; }
  }
  return paleta[mejor];
}

function cuantizar(entrada, salida) {
  const paleta = cargarPaleta();
  const png = PNG.sync.read(fs.readFileSync(entrada));
  for (let i = 0; i < png.data.length; i += 4) {
    const alpha = png.data[i + 3];
    if (alpha === 0) continue; // transparente: no tocar
    const [r, g, b] = masCercano(png.data[i], png.data[i + 1], png.data[i + 2], paleta);
    png.data[i] = r; png.data[i + 1] = g; png.data[i + 2] = b;
  }
  fs.writeFileSync(salida, PNG.sync.write(png));
}

if (require.main === module) {
  const [entrada, salida] = process.argv.slice(2);
  if (!entrada || !salida) {
    console.error("Uso: node paleta.js <entrada.png> <salida.png>");
    process.exit(1);
  }
  cuantizar(entrada, salida);
  console.log("Escrito:", salida);
}

module.exports = { cuantizar, cargarPaleta, masCercano };
