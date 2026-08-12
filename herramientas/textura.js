// Genera una textura tileable (loseta cuadrada) a partir de la paleta comun,
// moteando un color base con manchas de otros 2-3 colores. El motelado envuelve
// en los bordes (wrap) para que la loseta repita sin costura visible.
// Uso: node textura.js <tamano> <baseHex> <manchaHex...> <salida.png> [densidad] [semilla]

const fs = require("fs");
const { PNG } = require("pngjs");

function rng(semilla) {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hexA(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function generar(tam, base, manchas, densidad, semilla) {
  const png = new PNG({ width: tam, height: tam });
  const [br, bg, bb] = hexA(base);
  for (let i = 0; i < png.data.length; i += 4) {
    png.data[i] = br; png.data[i + 1] = bg; png.data[i + 2] = bb; png.data[i + 3] = 255;
  }
  const azar = rng(semilla);
  const nManchas = Math.round(tam * tam * densidad);
  for (let i = 0; i < nManchas; i++) {
    const cx = Math.floor(azar() * tam), cy = Math.floor(azar() * tam);
    const [mr, mg, mb] = hexA(manchas[Math.floor(azar() * manchas.length)]);
    const radio = 1 + Math.floor(azar() * 2);
    for (let dy = -radio; dy <= radio; dy++) for (let dx = -radio; dx <= radio; dx++) {
      if (dx * dx + dy * dy > radio * radio) continue;
      const x = ((cx + dx) % tam + tam) % tam;
      const y = ((cy + dy) % tam + tam) % tam;
      const idx = (y * tam + x) * 4;
      png.data[idx] = mr; png.data[idx + 1] = mg; png.data[idx + 2] = mb;
    }
  }
  return png;
}

if (require.main === module) {
  const [tam, base, ...resto] = process.argv.slice(2);
  const salidaIdx = resto.findIndex(a => a.endsWith(".png"));
  const manchas = resto.slice(0, salidaIdx);
  const salida = resto[salidaIdx];
  const densidad = parseFloat(resto[salidaIdx + 1] || "0.06");
  const semilla = parseInt(resto[salidaIdx + 2] || "1", 10);
  const png = generar(parseInt(tam, 10), base, manchas, densidad, semilla);
  fs.writeFileSync(salida, PNG.sync.write(png));
  console.log("Escrito:", salida);
}

module.exports = { generar };
