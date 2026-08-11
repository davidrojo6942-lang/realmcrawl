#!/usr/bin/env node
'use strict';

// Simulador de Realmcrawl.
// Carga el JavaScript del juego en un DOM falso y juega partidas completas
// sin navegador. No comprueba que el juego sea divertido: comprueba que no revienta.
//
//   node tests/sim.js                    3 partidas por heroe (120 en total)
//   node tests/sim.js --partidas=10      10 partidas por heroe
//   node tests/sim.js --heroe=17         solo el heroe 17
//   node tests/sim.js --semilla=42       repite exactamente una tanda anterior
//   node tests/sim.js --detalle          imprime la tabla por heroe

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RAIZ = path.join(__dirname, '..');
const ARCHIVO_JUEGO = path.join(RAIZ, 'index.html');

const LIMITE_ACCIONES = 5000;   // acciones por partida antes de declarar bucle
const LIMITE_RONDAS = 300;      // rondas por combate antes de declarar tablas
const LIMITE_ATASCO = 6;        // veces que se repite el mismo turno sin avanzar

// ---------------------------------------------------------------- aleatoriedad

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
  return {
    id, innerHTML: '', textContent: '', className: '', value: '',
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
}

function crearDocumento() {
  const cache = new Map();
  return {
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

const EXPORTADOR = `
globalThis.__api = {
  get S() { return S; },
  T: T, HEROES: HEROES, W: W, H: H,
  d: d, unitAt: unitAt, unitInfo: unitInfo, unitMove: unitMove,
  currentActor: currentActor, isPlayerActor: isPlayerActor,
  cell: cell, waitAction: waitAction, defendAction: defendAction,
  choose: choose, selectHero: selectHero,
  HECHIZOS: HECHIZOS, hechizosDisponibles: hechizosDisponibles,
  puedeLanzar: puedeLanzar, elegirHechizo: elegirHechizo,
  casillasAlcanzables: casillasAlcanzables, lineaDeTiro: lineaDeTiro,
  pos: pos, hayObstaculo: hayObstaculo,
  murosEnPie: murosEnPie, torresEnPie: torresEnPie, hayAsedio: hayAsedio,
  buyUpgrade: buyUpgrade, buyRecruit: buyRecruit, buyArtifact: buyArtifact,
  rerollShop: rerollShop, leaveShop: leaveShop
};
`;

// El juego muta objetos globales (T.hero, por ejemplo) que en el navegador se
// reinician al recargar la pagina. Aqui cada partida necesita un contexto nuevo.
function cargarJuego(codigo, aleatorio) {
  const documento = crearDocumento();
  const contexto = vm.createContext({
    document: documento,
    console,
    location: { reload() {}, href: 'file:///realmcrawl' },
    setTimeout: (fn) => { if (typeof fn === 'function') fn(); return 0; },
    clearTimeout() {},
    requestAnimationFrame: (fn) => { if (typeof fn === 'function') fn(0); return 0; },
    __random: aleatorio
  });
  contexto.window = contexto;
  contexto.globalThis = contexto;

  vm.runInContext('Math.random = globalThis.__random;', contexto, { filename: 'prelude.js' });
  vm.runInContext(codigo + EXPORTADOR, contexto, { filename: 'juego.js' });

  return contexto.__api;
}

// ------------------------------------------------------------------ decisiones

function enemigosVivos(api) {
  return api.S.enemy.filter(e => e.alive);
}

// El heroe es una sola figura con techo de dano del 40% de su vida: dos rondas
// rodeado y esta muerto. Un jugador competente lo mantiene detras de las tropas,
// asi que el simulador hace lo mismo. Sin esto, el 99% de las partidas mueren en
// el primer combate y no se prueba nada del resto del juego.
function objetivoAtacable(api, actor) {
  const S = api.S;
  const info = api.unitInfo(actor);
  const puedeDisparar = actor.id !== 'hero' && !!info.ranged && (S.shots[actor.id] || 0) > 0;
  let mejor = null;
  for (const e of enemigosVivos(api)) {
    const dist = api.d(actor, e);
    if (dist > 1 && !puedeDisparar) continue;
    if (dist > 1 && !api.lineaDeTiro(actor, e)) continue;
    // concentrar el fuego: rematar la pila mas debil quita danno del tablero antes
    if (!mejor || e.hp < mejor.hp) mejor = e;
  }
  return mejor;
}

function distanciaAlEnemigoMasCercano(api, casilla, enemigos) {
  let min = Infinity;
  for (const e of enemigos) min = Math.min(min, api.d(casilla, e));
  return min;
}

// direccion: -1 acercarse (tropas cuerpo a cuerpo), +1 alejarse (heroe y arqueros sin flechas)
// Solo entre las casillas a las que el juego dejaria ir: con obstaculos de por
// medio, proponer un destino inalcanzable deja el turno sin avanzar.
function mejorCasilla(api, actor, direccion) {
  const enemigos = enemigosVivos(api);
  if (!enemigos.length) return null;
  const actual = distanciaAlEnemigoMasCercano(api, actor, enemigos);
  let mejor = null;
  let mejorDist = actual;
  for (const k of api.casillasAlcanzables(actor)) {
    const c = api.pos(k);
    const dist = distanciaAlEnemigoMasCercano(api, c, enemigos);
    if (direccion < 0 ? dist < mejorDist : dist > mejorDist) { mejorDist = dist; mejor = c; }
  }
  return mejor;
}

// Elige el primer hechizo lanzable y le busca objetivo: los de enemigo van a
// la pila mas debil, los de aliado a la tropa propia mas numerosa.
function lanzarSiPuede(api, informe) {
  const S = api.S;
  if (!S.libro) return false;
  for (const id of api.hechizosDisponibles()) {
    if (!api.puedeLanzar(id)) continue;
    const h = api.HECHIZOS[id];
    let objetivo = null;
    if (h.objetivo === 'enemigo') {
      for (const e of enemigosVivos(api)) if (!objetivo || e.hp < objetivo.hp) objetivo = e;
    } else {
      for (const u of S.units) if (u.alive && u.n > 0 && (!objetivo || u.n > objetivo.n)) objetivo = u;
    }
    if (!objetivo) continue;
    api.elegirHechizo(id);
    api.cell(objetivo.x, objetivo.y);
    informe.hechizos = (informe.hechizos || 0) + 1;
    return true;
  }
  return false;
}

function turnoDeCombate(api, informe) {
  const S = api.S;
  const actor = api.currentActor();
  if (!actor) throw new Error('fase de combate sin actor activo (cola de turnos rota)');
  if (!api.isPlayerActor(actor)) throw new Error('el turno se devolvio a un actor enemigo: ' + actor.id);
  if (!enemigosVivos(api).length) throw new Error('fase de combate sin enemigos vivos');

  // Con libro y mana, el heroe lanza antes de nada: es su mejor accion y
  // ademas asi el simulador ejercita la magia. Lanzar consume su turno.
  if (actor.id === 'hero' && lanzarSiPuede(api, informe)) return;

  const objetivo = objetivoAtacable(api, actor);
  if (objetivo) {
    api.cell(objetivo.x, objetivo.y);            // primer clic: previsualiza
    if (api.S.phase !== 'combat') return;
    api.cell(objetivo.x, objetivo.y);            // segundo clic: confirma
    informe.ataques++;
    return;
  }

  const info = api.unitInfo(actor);
  const esHeroe = actor.id === 'hero';
  const tirador = !esHeroe && !!info.ranged;
  const sinFlechas = tirador && (S.shots[actor.id] || 0) <= 0;
  const quedanTropas = S.units.some(u => u.alive && u.n > 0);
  // La IA enemiga solo avanza una casilla por turno, asi que un heroe rapido
  // puede torearla indefinidamente. Pasado un numero de rondas, o si el heroe
  // se ha quedado solo, todo el mundo va a por el enemigo y el combate se cierra.
  const agresivo = (S.round || 0) > 20 || !quedanTropas;
  const direccion = (!agresivo && (esHeroe || sinFlechas)) ? 1 : -1;

  const destino = mejorCasilla(api, actor, direccion);
  if (destino) { api.cell(destino.x, destino.y); informe.movimientos++; return; }

  // En el asedio, si lo que corta el paso es la muralla, picar piedra.
  if (api.hayAsedio() && !esHeroe) {
    const pieza = [...api.murosEnPie(), ...api.torresEnPie()].find(m => api.d(actor, m) <= 1);
    if (pieza) {
      api.cell(pieza.x, pieza.y);
      informe.golpesAMuralla = (informe.golpesAMuralla || 0) + 1;
      return;
    }
  }
  api.defendAction();
  informe.defensas++;
}

function turnoDeTienda(api, aleatorio, informe) {
  const S = api.S;
  informe.tiendasPorCombate.add(S.stage);

  if (aleatorio() < 0.2 && S.gold >= (S.shopRerollCost || 30)) api.rerollShop();

  for (let i = 0; i < (S.shopUpgrades || []).length; i++) {
    const slot = S.shopUpgrades[i];
    if (!slot.sold && S.gold >= slot.price && aleatorio() < 0.7) api.buyUpgrade(i);
  }
  for (let i = 0; i < (S.shopRecruits || []).length; i++) {
    const slot = S.shopRecruits[i];
    if (!slot.sold && S.gold >= slot.price && aleatorio() < 0.6) api.buyRecruit(i);
  }
  for (let i = 0; i < (S.shopArtifacts || []).length; i++) {
    const slot = S.shopArtifacts[i];
    if (!slot.sold && S.gold >= slot.price && aleatorio() < 0.5) api.buyArtifact(i);
  }
  api.leaveShop();
}

// ----------------------------------------------------------------- invariantes

function comprobarInvariantes(api) {
  const S = api.S;
  const todos = [S.hero, ...S.units, ...S.enemy];
  for (const u of todos) {
    const quien = u.id + (u.type ? ' (' + u.type + ')' : '');
    if (!Number.isFinite(u.hp)) throw new Error('vida no numerica en ' + quien + ': ' + u.hp);
    if (!Number.isFinite(u.maxHp)) throw new Error('vida maxima no numerica en ' + quien);
    if (u.hp > u.maxHp) throw new Error('vida por encima del maximo en ' + quien + ': ' + u.hp + '/' + u.maxHp);
    if (u.id !== 'hero') {
      if (!Number.isFinite(u.n)) throw new Error('numero de tropas no numerico en ' + quien + ': ' + u.n);
      if (u.n < 0) throw new Error('numero de tropas negativo en ' + quien + ': ' + u.n);
    }
    if (u.alive && u.hp <= 0) throw new Error('unidad viva con vida <= 0: ' + quien);
  }
  if (!Number.isFinite(S.gold)) throw new Error('oro no numerico: ' + S.gold);
  if (S.gold < 0) throw new Error('oro negativo: ' + S.gold);
  if (!Number.isFinite(S.score)) throw new Error('puntuacion no numerica: ' + S.score);
  if (!Number.isFinite(S.xp) || S.xp < 0) throw new Error('experiencia invalida: ' + S.xp);
  if (!Number.isFinite(S.level) || S.level < 1) throw new Error('nivel invalido: ' + S.level);
  if (S.phase === 'combat' && (S.round || 0) > LIMITE_RONDAS) {
    throw new Error('combate ' + S.stage + ' sin resolverse tras ' + S.round + ' rondas (tablas)');
  }
}

// -------------------------------------------------------------------- partida

function jugarPartida(codigo, indiceHeroe, semilla) {
  const aleatorio = generadorAleatorio(semilla);
  const api = cargarJuego(codigo, aleatorio);

  const informe = {
    heroe: indiceHeroe,
    nombre: api.HEROES[indiceHeroe].n,
    semilla,
    ataques: 0, movimientos: 0, defensas: 0, hechizos: 0,
    acciones: 0,
    combates: 0,
    subidasDeNivel: [],
    tiendasPorCombate: new Set(),
    resultado: null,
    puntuacion: 0,
    peleoConJefe: false,
    error: null
  };

  try {
    api.selectHero(indiceHeroe);

    let ultimaFirma = '';
    let repeticiones = 0;

    while (informe.acciones < LIMITE_ACCIONES) {
      const S = api.S;
      if (S.phase === 'dead' || S.phase === 'win') break;

      const firma = S.phase + '|' + S.stage + '|' + (S.round || 0) + '|' + (S.turnIndex || 0);
      repeticiones = firma === ultimaFirma ? repeticiones + 1 : 0;
      ultimaFirma = firma;
      if (repeticiones > LIMITE_ATASCO) {
        throw new Error('partida atascada en ' + firma + ' (la accion no hace avanzar el turno)');
      }

      if (S.phase === 'combat') {
        if (S.enemy.some(e => e.boss)) informe.peleoConJefe = true;
        informe.combates = Math.max(informe.combates, S.stage);
        turnoDeCombate(api, informe);
      } else if (S.phase === 'level') {
        informe.subidasDeNivel.push(S.stage);
        api.choose(Math.floor(aleatorio() * 3));
      } else if (S.phase === 'shop') {
        turnoDeTienda(api, aleatorio, informe);
      } else {
        throw new Error('fase inesperada tras una accion: "' + S.phase + '"');
      }

      comprobarInvariantes(api);
      informe.acciones++;
    }

    if (informe.acciones >= LIMITE_ACCIONES) {
      throw new Error('la partida no termino en ' + LIMITE_ACCIONES + ' acciones');
    }

    informe.resultado = api.S.phase;
    informe.puntuacion = api.S.score;
    informe.registro = (api.S.log || []).slice(0, 60);
  } catch (e) {
    informe.error = e;
    try { informe.resultado = api.S.phase; } catch (_) { informe.resultado = 'desconocida'; }
  }

  return informe;
}

// -------------------------------------------------------------------- informe

function leerArgumentos() {
  const opciones = { partidas: 3, heroe: null, semilla: 1, detalle: false, registro: false };
  for (const arg of process.argv.slice(2)) {
    const m = /^--([a-z]+)(?:=(.*))?$/.exec(arg);
    if (!m) { console.error('Argumento no reconocido: ' + arg); process.exit(2); }
    const [, clave, valor] = m;
    if (clave === 'partidas') opciones.partidas = Math.max(1, parseInt(valor, 10) || 1);
    else if (clave === 'heroe') opciones.heroe = parseInt(valor, 10);
    else if (clave === 'semilla') opciones.semilla = parseInt(valor, 10) || 1;
    else if (clave === 'detalle') opciones.detalle = true;
    else if (clave === 'registro') opciones.registro = true;
    else { console.error('Opcion desconocida: --' + clave); process.exit(2); }
  }
  return opciones;
}

function main() {
  const opciones = leerArgumentos();
  const html = fs.readFileSync(ARCHIVO_JUEGO, 'utf8');
  const codigo = extraerScript(html);

  // Un contexto de sondeo solo para saber cuantos heroes hay.
  const total = cargarJuego(codigo, generadorAleatorio(1)).HEROES.length;
  const heroes = opciones.heroe === null
    ? Array.from({ length: total }, (_, i) => i)
    : [opciones.heroe];

  if (heroes.some(i => !Number.isInteger(i) || i < 0 || i >= total)) {
    console.error('Indice de heroe fuera de rango (0-' + (total - 1) + ')');
    process.exit(2);
  }

  const partidas = heroes.length * opciones.partidas;
  console.log('Realmcrawl — simulador');
  console.log(heroes.length + ' heroes × ' + opciones.partidas + ' partidas = ' + partidas + ' partidas (semilla base ' + opciones.semilla + ')');
  console.log('');

  const informes = [];
  const inicio = Date.now();
  let n = 0;
  for (const indice of heroes) {
    for (let k = 0; k < opciones.partidas; k++) {
      const semilla = opciones.semilla + indice * 1000 + k;
      informes.push(jugarPartida(codigo, indice, semilla));
      n++;
      if (!opciones.detalle && n % 20 === 0) process.stdout.write('.');
    }
  }
  if (!opciones.detalle) console.log('');
  const segundos = ((Date.now() - inicio) / 1000).toFixed(1);

  // --registro: el diario de la primera partida, para depurar sin adivinar.
  if (opciones.registro && informes[0]) {
    const i0 = informes[0];
    console.log('\nREGISTRO de la primera partida (' + i0.nombre + ', semilla ' + i0.semilla +
                ', ' + i0.resultado + ', combates ' + i0.combates + ')');
    console.log((i0.registro || []).map(l => '  ' + l).join('\n'));
    console.log('');
  }

  const errores = informes.filter(i => i.error);
  const victorias = informes.filter(i => !i.error && i.resultado === 'win');
  const derrotas = informes.filter(i => !i.error && i.resultado === 'dead');

  if (opciones.detalle) {
    console.log('heroe                        vict  derr  err   combate medio');
    console.log('-'.repeat(62));
    for (const indice of heroes) {
      const suyas = informes.filter(i => i.heroe === indice);
      const v = suyas.filter(i => !i.error && i.resultado === 'win').length;
      const d = suyas.filter(i => !i.error && i.resultado === 'dead').length;
      const e = suyas.filter(i => i.error).length;
      const medio = (suyas.reduce((a, i) => a + i.combates, 0) / suyas.length).toFixed(1);
      const etiqueta = (indice + ' ' + suyas[0].nombre).padEnd(28);
      console.log(etiqueta + String(v).padEnd(6) + String(d).padEnd(6) + String(e).padEnd(6) + medio);
    }
    console.log('');
  }

  // Hallazgos de juego: no son fallos tecnicos, son reglas que se comportan raro.
  const tiendasSaltadas = informes.filter(i =>
    i.subidasDeNivel.some(stage => !i.tiendasPorCombate.has(stage)));
  const victoriasSinJefe = informes.filter(i => i.resultado === 'win' && !i.peleoConJefe);

  console.log('Partidas: ' + partidas + ' en ' + segundos + ' s');
  console.log('  victorias: ' + victorias.length + '   derrotas: ' + derrotas.length + '   errores: ' + errores.length);
  const hechizos = informes.reduce((s, i) => s + (i.hechizos || 0), 0);
  const conLibro = informes.filter(i => i.hechizos > 0).length;
  console.log('  hechizos lanzados: ' + hechizos + ' en ' + conLibro + ' partidas');
  console.log('');

  if (tiendasSaltadas.length || victoriasSinJefe.length) {
    console.log('Hallazgos de juego (no son crashes, son reglas que se portan raro):');
    if (tiendasSaltadas.length) {
      console.log('  · tienda saltada al subir de nivel: ' + tiendasSaltadas.length + '/' + partidas + ' partidas');
    }
    if (victoriasSinJefe.length) {
      console.log('  · victoria sin llegar a luchar contra el jefe: ' + victoriasSinJefe.length + '/' + partidas + ' partidas');
    }
    console.log('');
  }

  if (errores.length) {
    console.log('ERRORES');
    const porMensaje = new Map();
    for (const i of errores) {
      const clave = i.error.message;
      if (!porMensaje.has(clave)) porMensaje.set(clave, []);
      porMensaje.get(clave).push(i);
    }
    for (const [mensaje, casos] of porMensaje) {
      console.log('');
      console.log('  ' + mensaje);
      console.log('    ' + casos.length + ' partidas. Repetir la primera:');
      console.log('    node tests/sim.js --heroe=' + casos[0].heroe + ' --partidas=1 --semilla=' + casos[0].semilla);
      if (casos[0].error.stack) {
        const linea = casos[0].error.stack.split('\n').find(l => l.includes('juego.js'));
        if (linea) console.log('    en el juego:' + linea.trim().replace(/^at\s*/, ' '));
      }
    }
    console.log('');
    console.log('RESULTADO: FALLA (' + errores.length + ' de ' + partidas + ' partidas)');
    process.exit(1);
  }

  console.log('RESULTADO: OK');
}

main();
