// Mete el CSS y los 19 modulos dentro del propio HTML y escupe UN solo archivo.
//
// Para que sirve: el juego dejo de ser un archivo suelto al modularizarse, asi
// que ya no se puede mandar "el HTML" a alguien y ya esta. Esto reconstruye esa
// comodidad sin renunciar a trabajar con modulos separados.
//
// No toca nada del juego: lee, pega y escribe en salida/. El orden de los
// <script> del index manda, porque no hay modulos ES ni imports: si se pegan
// desordenados, el juego revienta.
//
//   node empaquetar.js            genera salida/realmcrawl.html
//   node empaquetar.js --sin-cdn  ademas quita las fuentes de Google
//
// --sin-cdn hace falta para publicar donde una CSP bloquea peticiones externas
// (los enlaces privados de Claude, por ejemplo): el <link> a Cinzel fallaria y
// no pinta nada, pero deja un error en consola. Sin el, la tipografia cae al
// serif del sistema, que es exactamente lo que ya hace cuando no hay internet.

const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const SALIDA = path.join(__dirname, 'salida', 'realmcrawl.html');
const sinCdn = process.argv.includes('--sin-cdn');

const leer = (rel) => fs.readFileSync(path.join(RAIZ, rel), 'utf8');

let html = leer('index.html');

// 1) El CSS. Se sustituye el <link> por un <style> en el mismo sitio, para no
//    cambiar el orden en que cascadean las reglas.
const css = leer('styles.css');
html = html.replace(/<link rel="stylesheet" href="styles\.css">/,
  '<style>\n' + css + '\n</style>');

// 2) Los modulos, en el orden exacto en que los carga el index.
const guiones = [...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)];
if (!guiones.length) { console.error('No se encontro ningun <script src="js/...">'); process.exit(2); }
for (const [etiqueta, ruta] of guiones) {
  // El codigo del juego no contiene "</script>", pero si algun dia lo contiene
  // (dentro de una cadena) romperia el HTML en silencio. Mejor enterarse.
  const codigo = leer(ruta);
  if (/<\/script/i.test(codigo)) { console.error('¡' + ruta + ' contiene </script>! No se puede incrustar tal cual.'); process.exit(2); }
  html = html.replace(etiqueta, '<script>\n' + codigo + '\n</script>');
}

// 3) Las fuentes de Google, solo si se pide.
if (sinCdn) {
  html = html.replace(/^.*fonts\.(googleapis|gstatic)\.com.*$\n?/gm, '');
}

fs.mkdirSync(path.dirname(SALIDA), { recursive: true });
fs.writeFileSync(SALIDA, html);

const kb = (fs.statSync(SALIDA).size / 1024).toFixed(0);
console.log('Escrito: ' + SALIDA);
console.log('  ' + guiones.length + ' modulos + el CSS incrustados, ' + kb + ' KB');
console.log('  fuentes de Google: ' + (sinCdn ? 'quitadas' : 'se dejan'));
console.log('  se abre con doble clic; no necesita servidor ni internet');
