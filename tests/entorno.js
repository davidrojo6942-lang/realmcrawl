'use strict';

// Andamiaje comun de las pruebas: carga el juego en un DOM falso, sin
// navegador. Lo usan tests/sim.js (juega partidas) y tests/reglas.js
// (comprueba reglas sueltas).
//
// Cuando el juego empiece a usar algo del navegador que aqui no exista, se
// anade en este archivo y las dos pruebas lo heredan.

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RAIZ = path.join(__dirname, '..');
const ARCHIVO_JUEGO = path.join(RAIZ, 'index.html');

// ---------------------------------------------------------------- aleatoriedad

// Generador con semilla: la misma semilla repite exactamente la misma partida.
function generadorAleatorio(semilla) {
  let a = semilla >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------------------------ DOM falso

function crearElemento(id) {
  const estilo = {
    display: '', width: '',
    setProperty(prop, valor) { estilo[prop] = valor; },
    removeProperty(prop) { delete estilo[prop]; },
    getPropertyValue(prop) { return estilo[prop] || ''; }
  };
  // innerHTML y textContent van ATADOS, como en un navegador: escribir HTML
  // deja el texto sin etiquetas, y escribir texto vacia el HTML. Sin esto, una
  // comprobacion que lea `textContent` falla en cuanto el juego pasa de
  // `textContent=` a `innerHTML=` aunque el juego este bien — paso exactamente
  // eso con el panel de moral y suerte.
  let html = '', texto = '';
  const nodo = {
    id, className: '', value: '',
    get innerHTML() { return html; },
    set innerHTML(v) { html = String(v); texto = html.replace(/<[^>]*>/g, ''); },
    get textContent() { return texto; },
    set textContent(v) { texto = String(v); html = texto; },
    style: estilo,
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    appendChild(hijo) { return hijo; },
    removeChild(hijo) { return hijo; },
    remove() {},
    setAttribute() {}, getAttribute() { return null; },
    addEventListener() {}, removeEventListener() {},
    querySelector() { return null; }, querySelectorAll() { return []; },
    focus() {}, blur() {}, scrollTo() {},
    getBoundingClientRect() { return { top: 0, left: 0, width: 0, height: 0 }; }
  };
  return nodo;
}

function crearDocumento() {
  const cache = new Map();
  return {
    elementos: cache,
    getElementById(id) {
      if (!cache.has(id)) cache.set(id, crearElemento(id));
      return cache.get(id);
    },
    createElement(etiqueta) { return crearElemento('creado:' + etiqueta); },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {},
    body: crearElemento('body'),
    documentElement: crearElemento('html')
  };
}

// -------------------------------------------------------------- carga del juego

// Junta los modulos en el mismo orden en que los carga el navegador. Tambien
// admite bloques <script> escritos dentro del HTML, por si vuelve a haberlos.
function extraerScript(html) {
  const bloques = [];
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const src = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(m[1]);
    if (src) bloques.push(fs.readFileSync(path.join(RAIZ, src[1]), 'utf8'));
    else bloques.push(m[2]);
  }
  if (!bloques.length) throw new Error('No se encontro ningun <script> en ' + ARCHIVO_JUEGO);
  return bloques.join('\n');
}

function leerCodigo() {
  return extraerScript(fs.readFileSync(ARCHIVO_JUEGO, 'utf8'));
}

// El juego muta objetos globales (T.hero, por ejemplo) que en el navegador se
// reinician al recargar la pagina. Aqui cada partida necesita un contexto nuevo.
//
// Almacen tipo localStorage para probar que algo persiste ENTRE partidas: dos
// llamadas a cargarJuego con el mismo objeto comparten "disco", como dos
// recargas de la misma pestana. Sin pasarlo, cada partida arranca en blanco
// (una pestana nueva).
function crearAlmacenamiento() {
  const datos = new Map();
  return {
    getItem: (k) => (datos.has(k) ? datos.get(k) : null),
    setItem: (k, v) => { datos.set(k, String(v)); },
    removeItem: (k) => { datos.delete(k); }
  };
}

// nombres: lo que la prueba quiere sacar del juego. Las funciones y constantes
// del juego son globales, pero declaradas con const/function, asi que no se
// pueden leer desde fuera sin este puente.
function cargarJuego(codigo, aleatorio, nombres, almacenamiento) {
  const documento = crearDocumento();
  const contexto = vm.createContext({
    document: documento,
    console,
    location: { reload() {}, href: 'file:///realmcrawl' },
    setTimeout: (fn) => { if (typeof fn === 'function') fn(); return 0; },
    clearTimeout() {},
    requestAnimationFrame: (fn) => { if (typeof fn === 'function') fn(0); return 0; },
    __random: aleatorio,
    ...(almacenamiento ? { localStorage: almacenamiento } : {})
  });
  contexto.window = contexto;
  contexto.globalThis = contexto;

  // S se reasigna al empezar partida, asi que va por getter y no por copia.
  const puente = 'globalThis.__api = { get S() { return S; }, set S(v) { S = v; }, '
    + nombres.filter(n => n !== 'S').map(n => n + ': ' + n).join(', ')
    + ', __dado(f) { Math.random = f; } };';

  vm.runInContext('Math.random = globalThis.__random;', contexto, { filename: 'prelude.js' });
  vm.runInContext(codigo + '\n' + puente, contexto, { filename: 'juego.js' });

  const api = contexto.__api;
  api.__documento = documento;
  return api;
}

module.exports = { RAIZ, ARCHIVO_JUEGO, generadorAleatorio, crearDocumento, leerCodigo, cargarJuego, crearAlmacenamiento };
