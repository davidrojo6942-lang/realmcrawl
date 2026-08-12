// Para ilustraciones pintadas de alta resolucion sobre fondo plano (ej. "The
// Free Monsters"): quita el fondo por color, reduce con promediado de caja
// (no vecino mas proximo, para no pixelar de mala manera un dibujo que no es
// pixel art) y deja el resultado listo para pasar por paleta.js.
// Uso: node retrato.js <entrada.png> <salida.png> [tamano=64] [tolerancia=28]

const fs = require("fs");
const { PNG } = require("pngjs");

function quitarFondo(p, tol) {
  const bg = [p.data[0], p.data[1], p.data[2]];
  for (let i = 0; i < p.data.length; i += 4) {
    const dr = p.data[i] - bg[0], dg = p.data[i + 1] - bg[1], db = p.data[i + 2] - bg[2];
    if (Math.sqrt(dr * dr + dg * dg + db * db) < tol) p.data[i + 3] = 0;
  }
}

function boxDownscale(p, size) {
  const out = new PNG({ width: size, height: size });
  const sx = p.width / size, sy = p.height / size;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let r = 0, g = 0, b = 0, a = 0, n = 0;
    const x0 = Math.floor(x * sx), x1 = Math.floor((x + 1) * sx), y0 = Math.floor(y * sy), y1 = Math.floor((y + 1) * sy);
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
      const si = (yy * p.width + xx) << 2;
      const alpha = p.data[si + 3];
      if (alpha > 0) { r += p.data[si] * alpha; g += p.data[si + 1] * alpha; b += p.data[si + 2] * alpha; a += alpha; n++; }
    }
    const di = (y * size + x) << 2;
    if (a > 0) { out.data[di] = r / a; out.data[di + 1] = g / a; out.data[di + 2] = b / a; out.data[di + 3] = Math.round(a / Math.max(1, (x1 - x0) * (y1 - y0))); }
  }
  return out;
}

function procesar(entrada, salida, size, tol) {
  const p = PNG.sync.read(fs.readFileSync(entrada));
  quitarFondo(p, tol);
  const out = boxDownscale(p, size);
  fs.writeFileSync(salida, PNG.sync.write(out));
}

if (require.main === module) {
  const [entrada, salida, size, tol] = process.argv.slice(2);
  if (!entrada || !salida) { console.error("Uso: node retrato.js <entrada.png> <salida.png> [tamano=64] [tolerancia=28]"); process.exit(1); }
  procesar(entrada, salida, parseInt(size || "64", 10), parseInt(tol || "28", 10));
  console.log("Escrito:", salida);
}

module.exports = { procesar, quitarFondo, boxDownscale };
