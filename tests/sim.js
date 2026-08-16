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
//   node tests/sim.js --tiempos          medias de acciones por partida (usa tests/duracion.js)

const entorno = require('./entorno');
const { generadorAleatorio, leerCodigo } = entorno;
const ARCHIVO_JUEGO = entorno.ARCHIVO_JUEGO;

const LIMITE_ACCIONES = 5000;   // acciones por partida antes de declarar bucle
const LIMITE_RONDAS = 300;      // rondas por combate antes de declarar tablas
const LIMITE_ATASCO = 6;        // veces que se repite el mismo turno sin avanzar

// Lo que el simulador necesita del juego para jugar una partida.
const NOMBRES_API = [
  'T','HEROES','W','H','d','unitAt','unitInfo','unitMove','currentActor',
  'isPlayerActor','cell','waitAction','defendAction','choose','selectHero',
  'HECHIZOS','hechizosDisponibles','puedeLanzar','elegirHechizo',
  'casillasAlcanzables','lineaDeTiro','pos','key','hayObstaculo','distanciasDesde',
  'casillasDeAtaque',
  'murosEnPie','torresEnPie','hayAsedio',
  'buyUpgrade','buyRecruit','buyArtifact','rerollShop','leaveShop',
  'tomarCamino','generarCaminos','CAMINOS','seguirEtapa','cobrarEtapa','FIN_ETAPA_2','curarHeroe','costeDeCurar',
  'construir','construirHerreria','precioSiguiente','precioHerreria',
  'nivelCastillo','tieneHerreria','generateShopOffers'
];

function cargarJuego(codigo, aleatorio) {
  return entorno.cargarJuego(codigo, aleatorio, NOMBRES_API);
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
    // Cuerpo a cuerpo: ademas de los pegados, valen los que estan a tiro de
    // carga (mover y atacar en el mismo turno). Sin esto el bot no ejercitaria
    // la regla y el simulador dejaria de parecerse al juego real.
    const puedeCargar = !puedeDisparar && api.casillasDeAtaque(actor, e).length > 0;
    if (dist > 1 && !puedeDisparar && !puedeCargar) continue;
    if (dist > 1 && !puedeCargar && !api.lineaDeTiro(actor, e)) continue;
    // concentrar el fuego: rematar la pila mas debil quita danno del tablero antes
    if (!mejor || e.hp < mejor.hp) mejor = e;
  }
  return mejor;
}

// Distancia de camino al enemigo mas cercano: con obstaculos, la linea recta
// engana y deja a las tropas plantadas delante de una roca.
function distanciaAlEnemigoMasCercano(api, casilla, enemigos, mapas) {
  let min = Infinity;
  for (let i = 0; i < enemigos.length; i++) {
    const mapa = mapas ? mapas[i] : null;
    const dist = mapa
      ? (mapa.has(api.key(casilla.x, casilla.y)) ? mapa.get(api.key(casilla.x, casilla.y)) : Infinity)
      : api.d(casilla, enemigos[i]);
    min = Math.min(min, dist);
  }
  return min;
}

// direccion: -1 acercarse (tropas cuerpo a cuerpo), +1 alejarse (heroe y arqueros sin flechas)
// Solo entre las casillas a las que el juego dejaria ir: con obstaculos de por
// medio, proponer un destino inalcanzable deja el turno sin avanzar.
function mejorCasilla(api, actor, direccion) {
  const enemigos = enemigosVivos(api);
  if (!enemigos.length) return null;
  const mapas = enemigos.map(e => api.distanciasDesde(e));
  const actual = distanciaAlEnemigoMasCercano(api, actor, enemigos, mapas);
  let mejor = null;
  let mejorDist = actual;
  for (const k of api.casillasAlcanzables(actor)) {
    const c = api.pos(k);
    const dist = distanciaAlEnemigoMasCercano(api, c, enemigos, mapas);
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
    api.cell(objetivo.x, objetivo.y);            // un solo clic ataca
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

  // El castillo primero: sin construir solo se recluta nivel 1 y la run se
  // queda sin ejercito. Se levanta lo que se pueda pagar, guardando algo de oro
  // para tropas, y la herreria en cuanto el arbol va por el nivel 3.
  // Construye en cuanto puede, guardando un pellizco para tropas.
  //
  // Probado y descartado: reservar la mitad del oro antes de construir. Suena
  // mas sensato y mide peor (brecha 62 frente a 55), asi que el descuadre del
  // castillo no viene de como construye el bot.
  for (let intento = 0; intento < 7; intento++) {
    const precio = api.precioSiguiente();
    if (precio === null || S.gold < precio + 120) break;
    if (!api.construir()) break;
    informe.construcciones = (informe.construcciones || 0) + 1;
  }
  if (!api.tieneHerreria() && api.nivelCastillo() >= 3 && S.gold >= api.precioHerreria() + 120) {
    api.construirHerreria();
    informe.construcciones = (informe.construcciones || 0) + 1;
  }
  // Curarse antes de comprar: un heroe muerto acaba la run, y las tropas no.
  if (typeof api.curarHeroe === "function" && api.costeDeCurar) {
    const c = api.costeDeCurar();
    if (c.falta > S.hero.maxHp * 0.3 && S.gold >= c.precio) api.curarHeroe();
  }
  api.generateShopOffers(S.shopIsBoss);

  if (aleatorio() < 0.2 && S.gold >= (S.shopRerollCost || 30)) api.rerollShop();

  // Tropas y mejoras antes que artefactos, que es lo que hace un jugador
  // sensato: las tropas ganan el combate de hoy.
  //
  // Probado y descartado: comprar artefactos primero. El bot pasaba de 0,8 a
  // 2,5 artefactos por run pero la victoria se hundia del 38% al 4%. No era el
  // orden: los artefactos estaban sencillamente mal de precio.
  for (let i = 0; i < (S.shopUpgrades || []).length; i++) {
    const slot = S.shopUpgrades[i];
    if (!slot.sold && S.gold >= slot.price && aleatorio() < 0.7) { api.buyUpgrade(i); informe.compras = (informe.compras || 0) + 1; }
  }
  for (let i = 0; i < (S.shopRecruits || []).length; i++) {
    const slot = S.shopRecruits[i];
    if (!slot.sold && S.gold >= slot.price && aleatorio() < 0.6) { api.buyRecruit(i); informe.compras = (informe.compras || 0) + 1; }
  }
  for (let i = 0; i < (S.shopArtifacts || []).length; i++) {
    const slot = S.shopArtifacts[i];
    if (!slot.sold && S.gold >= slot.price && aleatorio() < 0.5) { api.buyArtifact(i); informe.compras = (informe.compras || 0) + 1; informe.artefactos = (informe.artefactos || 0) + 1; }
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

// Foto del tablero para depurar: quien esta donde y que le corta el paso.
function fotoDelTablero(api) {
  const S = api.S;
  const lineas = [];
  const dibuja = (u) => u.id + '@' + u.x + ',' + u.y + ' hp' + u.hp +
    (u.n ? ' n' + u.n : '') + ' mv' + api.unitMove(u) +
    ' alcanza:' + api.casillasAlcanzables(u).size;
  lineas.push('jugador: ' + [S.hero, ...S.units.filter(u => u.alive)].map(dibuja).join(' | '));
  lineas.push('enemigo: ' + S.enemy.filter(e => e.alive).map(dibuja).join(' | '));
  lineas.push('obstaculos: ' + (S.obstaculos || []).map(o => o.icon + '(' + o.x + ',' + o.y + ')').join(' '));
  lineas.push('tiros restantes: ' + JSON.stringify(S.shots || {}));
  return lineas;
}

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
        // Cuantas rondas dura cada combate y con cuantas tropas se llega a el.
        // Es la medida de si hay batalla o solo tramite: jugando una run entera
        // salieron 1-2 rondas por combate con el jugador 5-10 veces por encima
        // en numero, y eso no se ve en la tasa de victoria.
        informe.rondasPorCombate = informe.rondasPorCombate || {};
        informe.rondasPorCombate[S.stage] = S.round || 1;
        if (!informe.fuerzas) informe.fuerzas = {};
        if (!informe.fuerzas[S.stage]) {
          informe.fuerzas[S.stage] = {
            mias: S.units.reduce((s, u) => s + (u.alive ? u.n : 0), 0),
            suyas: S.enemy.reduce((s, e) => s + (e.alive ? e.n : 0), 0)
          };
        }
        turnoDeCombate(api, informe);
      } else if (S.phase === 'level') {
        informe.subidasDeNivel.push(S.stage);
        api.choose(Math.floor(aleatorio() * 3));
      } else if (S.phase === 'finetapa') {
        // Siempre sigue a la etapa 2: es lo unico que mide la etapa 2. Un bot que
        // se plantara la dejaria sin datos, que es justo lo que hace falta.
        informe.llegoAEtapa2 = true;
        api.seguirEtapa();
      } else if (S.phase === 'camino') {
        // Al azar, y a proposito. Se probo un bot 'con criterio' que cogia el
        // camino mas duro que su ejercito aguantase, midiendo la fuerza por
        // VIDA TOTAL, y midio mucho PEOR (brecha 38): esa medida discrimina
        // contra las facciones de poca vida y mucho daño —Fortaleza al 21%,
        // Bastion al 19%—, que nunca pasaban el umbral, siempre cogian el
        // suave y entraban en espiral. Mismo error que atar el presupuesto
        // enemigo al valor en oro del ejercito. Al azar no es realista, pero
        // al menos no favorece a un tipo de faccion sobre otro.
        informe.caminos = informe.caminos || {};
        const k = Math.floor(aleatorio() * api.S.caminos.length);
        informe.caminos[api.S.caminos[k].id] = (informe.caminos[api.S.caminos[k].id] || 0) + 1;
        api.tomarCamino(k);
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
    // Equipo que el jugador acaba llevando: es la medida de si el sistema de
    // ranuras se usa o es decorado.
    informe.artefactos = (api.S.mochila || []).length +
      Object.values(api.S.equipo || {}).filter(Boolean).length;
    informe.puntuacion = api.S.score;
    informe.registro = (api.S.log || []).slice(0, 60);
  } catch (e) {
    informe.error = e;
    // El registro y la foto del tablero son justo lo que hace falta al fallar.
    try {
      informe.resultado = api.S.phase;
      informe.registro = (api.S.log || []).slice(0, 60);
      informe.tablero = fotoDelTablero(api);
    } catch (_) { informe.resultado = 'desconocida'; }
  }

  return informe;
}

// -------------------------------------------------------------------- informe

function leerArgumentos() {
  const opciones = { partidas: 3, heroe: null, semilla: 1, detalle: false, registro: false, tiempos: false };
  for (const arg of process.argv.slice(2)) {
    const m = /^--([a-z]+)(?:=(.*))?$/.exec(arg);
    if (!m) { console.error('Argumento no reconocido: ' + arg); process.exit(2); }
    const [, clave, valor] = m;
    if (clave === 'partidas') opciones.partidas = Math.max(1, parseInt(valor, 10) || 1);
    else if (clave === 'heroe') opciones.heroe = parseInt(valor, 10);
    else if (clave === 'semilla') opciones.semilla = parseInt(valor, 10) || 1;
    else if (clave === 'detalle') opciones.detalle = true;
    else if (clave === 'registro') opciones.registro = true;
    else if (clave === 'tiempos') opciones.tiempos = true;
    else { console.error('Opcion desconocida: --' + clave); process.exit(2); }
  }
  return opciones;
}

function main() {
  const opciones = leerArgumentos();
  const codigo = leerCodigo();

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
    if (i0.tablero) {
      console.log('  TABLERO al terminar:');
      for (const l of i0.tablero) console.log('    ' + l);
    }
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

  // --tiempos: medias por partida, para estimar cuanto dura una run jugada de
  // verdad (tests/duracion.js hace la cuenta; aqui solo se cuenta que ya se
  // sabe de sobra pero no se imprimia en ningun sitio).
  if (opciones.tiempos) {
    const buenas = informes.filter(i => !i.error);
    const n = buenas.length || 1;
    const media = (campo) => (buenas.reduce((s, i) => s + (i[campo] || 0), 0) / n);
    console.log('  --- tiempos (media por partida) ---');
    console.log('  acciones: ' + media('acciones').toFixed(1) +
      '  (ataques ' + media('ataques').toFixed(1) +
      ', movimientos ' + media('movimientos').toFixed(1) +
      ', defensas ' + media('defensas').toFixed(1) +
      ', hechizos ' + media('hechizos').toFixed(1) + ')');
    console.log('  tiendas visitadas: ' + (buenas.reduce((s, i) => s + i.tiendasPorCombate.size, 0) / n).toFixed(1) +
      '  subidas de nivel: ' + (buenas.reduce((s, i) => s + i.subidasDeNivel.length, 0) / n).toFixed(1) +
      '  combates: ' + media('combates').toFixed(1));
    console.log('  construcciones: ' + media('construcciones').toFixed(1) +
      '  compras: ' + media('compras').toFixed(1) + '  artefactos: ' + media('artefactos').toFixed(1));
    // Rondas por combate y desequilibrio de fuerzas: la medida de si hay
    // batalla o solo tramite. La tasa de victoria no lo ve.
    let rondas = 0, cuantos = 0, mias = 0, suyas = 0;
    for (const i of buenas) {
      for (const k of Object.keys(i.rondasPorCombate || {})) { rondas += i.rondasPorCombate[k]; cuantos++; }
      for (const k of Object.keys(i.fuerzas || {})) { mias += i.fuerzas[k].mias; suyas += i.fuerzas[k].suyas; }
    }
    if (cuantos) {
      console.log('  rondas por combate: ' + (rondas / cuantos).toFixed(1) +
        '   tropas al empezar (yo vs enemigo): ' + (mias / cuantos).toFixed(0) + ' vs ' + (suyas / cuantos).toFixed(0) +
        '   (x' + (mias / Math.max(1, suyas)).toFixed(1) + ')');
    }
    console.log('');
  }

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
      // La semilla efectiva incluye el indice del heroe; al repetir hay que dar
      // la base, o el comando sugerido juega otra partida distinta.
      const base = casos[0].semilla - casos[0].heroe * 1000;
      console.log('    node tests/sim.js --heroe=' + casos[0].heroe + ' --partidas=1 --semilla=' + base);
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
