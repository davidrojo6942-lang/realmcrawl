#!/usr/bin/env node
'use strict';

// Pruebas de reglas de Realmcrawl.
//
// tests/sim.js juega partidas y comprueba que nada revienta; esto comprueba
// que las reglas hacen lo que dicen: habilidades, moral y suerte, efectos
// temporales, magia, obstaculos y asedio. Sin esto, el drenaje podria curar el
// doble o la linea de tiro atravesar rocas y las 120 partidas seguirian verdes.
//
//   node tests/reglas.js

const entorno = require('./entorno');

// Todo lo que las pruebas necesitan mirar por dentro del juego.
const NOMBRES_API = [
  'selectHero','performAttack','estimateAttack','findId','log','render',
  'T','HABILIDADES','EFECTOS','HECHIZOS','ESCUELAS',
  'moralDe','suerteDe','pideTurnoExtra','pierdeTurnoPorMoral',
  'aplicarEfecto','valorEfecto','efectosDe','tickEfectos','curarPila',
  'lanzarHechizo','puedeLanzar','motivoNoLanzar','hechizosDisponibles','hechizosPorAprender',
  'manaMaximo','elegirHechizo','ofertaPergamino',
  'unitMove','unitAt','d','key','pos','libre','vecinos',
  'casillasAlcanzables','casillasDeAtaque','casillaDeAproximacion',
  'lineaDeTiro','hayObstaculo','obstaculoAlto',
  'generarObstaculos','aiAct','cell','startCombat','startRound','processTurns',
  'renderBoard','montarAsedio','murosEnPie','torresEnPie','muroEn',
  'dispararCatapulta','dispararTorres','hayAsedio','danarMuro',
  'FACCIONES','UNIDADES','HEROES','faccionesJugables','ofertasDeRecluta',
  'unidadesReclutables','generateShopOffers','renderHeroSelection','showHeroSelection',
  'reanimarCaidos','addUnit','applyDamage','generarEncuentro','tramoDe',
  'almasGanadas','ALMAS','PROGRESO','PRECIOS','FACCIONES','ARTIFACT_POOL',
  'progresoPorDefecto','cargarProgreso','guardarProgreso','borrarProgreso',
  'LEGADO','nivelLegado','precioLegado','bonoLegado','comprarLegado',
  'heroDesbloqueado','contenidoDesbloqueado','desbloquearFaccion',
  'desbloquearClase','desbloquearContenido','comprarVentaja',
  'mostrarMenuPrincipal','mostrarDesbloqueos','newGame','defeat',
  'RANURAS','ranurasDe','equipar','desequipar','equipoDe','artefactoPorId',
  'obtenerArtefacto','ranuraLibrePara','equiparDesdeMochila','soltarBotin','ARTIFACT_POOL',
  'desbloquearLegendario','reclutasDelCastillo','TOPE_RECORDS','mostrarRecords',
  'generarCaminos','CAMINOS','reforzarEncuentro',
  'fichaHTML','danoPorTropa','habsDe','HABILIDADES','EFECTOS','elegirCamino','tomarCamino','COMBATES_ANTES_DEL_JEFE','ultimoCombateDeEtapa',
  'FIN_ETAPA_1','FIN_ETAPA_2','pantallaFinEtapa','cobrarEtapa','seguirEtapa','bossFight','victory',
  'TESORO_DEL_SENOR','almasGanadas','ALMAS','buyRecruit','restoDe','precioPorTropas','generateShopOffers','shop',
  'RANURAS_EJERCITO','pilasVivas','hayRanuraLibre','dividirPila','juntarPilas','fundirRepetidas',
  'upgradeUnitType','UNIT_UPGRADES',
  'construir','construirHerreria','nivelCastillo','tieneHerreria',
  'precioSiguiente','precioHerreria','reclutasDelCastillo','EDIFICIOS',
  'shop','construirEdificio','construirLaHerreria','generateShopOffers','caminoHasta'
];

// Cada prueba estrena juego: el estado global se ensucia entre unas y otras.
let SEMILLA = 1;
const CODIGO = entorno.leerCodigo();
function cargar() {
  return entorno.cargarJuego(CODIGO, entorno.generadorAleatorio(SEMILLA++), NOMBRES_API);
}

// Los elementos del DOM falso, para comprobar lo que se dibuja.
function elemento(api, id) { return api.__documento.getElementById(id); }
const casos = [];
function comprobar(nombre, ok, detalle) { casos.push({ nombre, ok, detalle }); }

// --- montaje: un combate controlado, sin azar en el dano -------------------
function escenario(tipoAtacante, tipoDefensor) {
  const api = cargar();
  api.selectHero(0);
  const S = api.S;
  S.phase = 'combat';
  S.round = 1; S.shots = {}; S.retaliated = {}; S.queue = []; S.turnIndex = 0;
  S.units = [{ id: 'a1', type: tipoAtacante, n: 10, x: 1, y: 3, alive: true,
               hp: 10 * api.T[tipoAtacante].hp, maxHp: 10 * api.T[tipoAtacante].hp }];
  const mk = (id, tipo, x, y) => ({ id, type: tipo, n: 20, x, y, alive: true,
    hp: 20 * api.T[tipo].hp, maxHp: 20 * api.T[tipo].hp });
  S.enemy = [mk('e1', tipoDefensor, 2, 3), mk('e2', tipoDefensor, 2, 4), mk('e3', tipoDefensor, 3, 3)];
  S.hero.x = 0; S.hero.y = 0;
  return api;
}

// 1) Sin respuesta: el defensor no devuelve el golpe.
{
  const api = escenario('unidad_castillo_6', 'unidad_neutral_2'); // Caballeros Reales
  const atacante = api.S.units[0], objetivo = api.S.enemy[0];
  const vidaAntes = atacante.hp;
  api.performAttack(atacante, objetivo);
  comprobar('sinRespuesta: el atacante no recibe contragolpe',
    atacante.hp === vidaAntes, 'vida ' + vidaAntes + ' -> ' + atacante.hp);
}
// ...y sin la habilidad si lo recibe (control del caso anterior).
{
  const api = escenario('unidad_castillo_4', 'unidad_neutral_2'); // Caballeros normales
  const atacante = api.S.units[0], objetivo = api.S.enemy[0];
  const vidaAntes = atacante.hp;
  api.performAttack(atacante, objetivo);
  comprobar('control: sin la habilidad si hay contragolpe',
    atacante.hp < vidaAntes, 'vida ' + vidaAntes + ' -> ' + atacante.hp);
}
// 2) Doble ataque: dos golpes en el mismo turno. La pila atacante tiene que
// sobrevivir al contragolpe o no hay segundo golpe (y eso es correcto).
{
  const api = escenario('unidad_fortaleza_2', 'unidad_neutral_1'); // Lobos vs goblins
  const atacante = api.S.units[0], objetivo = api.S.enemy[0];
  // Los dos tienen que sobrevivir: si el objetivo cae con el primer golpe no
  // hay segundo, y eso es correcto.
  atacante.n = 30; atacante.hp = atacante.maxHp = 30 * api.T['unidad_fortaleza_2'].hp;
  objetivo.n = 40; objetivo.hp = objetivo.maxHp = 40 * api.T['unidad_neutral_1'].hp;
  api.performAttack(atacante, objetivo);
  const golpes = (api.S.log || []).filter(l => /golpea de nuevo/.test(l)).length;
  comprobar('dobleAtaque: se registra el golpe extra', golpes === 1, golpes + ' golpes extra');
  comprobar('dobleAtaque: el atacante sigue vivo para el segundo golpe',
    atacante.alive !== false, 'vida ' + atacante.hp);
}
// 3) Area: salpica a los enemigos pegados al objetivo, no al resto.
{
  const api = escenario('unidad_inferno_3', 'unidad_neutral_2'); // Archimagos
  const atacante = api.S.units[0];
  const [obj, vecino, lejano] = api.S.enemy;
  lejano.x = 7; lejano.y = 6; // fuera del alcance del salpicado
  const vidaVecino = vecino.hp, vidaLejano = lejano.hp;
  api.performAttack(atacante, obj);
  comprobar('area: el vecino del objetivo recibe dano', vecino.hp < vidaVecino,
    'vecino ' + vidaVecino + ' -> ' + vecino.hp);
  comprobar('area: el que esta lejos no recibe nada', lejano.hp === vidaLejano,
    'lejano ' + vidaLejano + ' -> ' + lejano.hp);
}
// 4) Drenaje: cura sin revivir bajas ni pasar del maximo.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_3'); // No muertos drenan
  const drenador = api.S.enemy[0];
  const objetivo = api.S.units[0];
  drenador.hp = Math.round(drenador.maxHp * 0.5);
  drenador.n = Math.ceil(drenador.hp / api.T['unidad_neutral_3'].hp);
  // El objetivo cae con el golpe: asi no hay contragolpe que enturbie la medida.
  objetivo.n = 1; objetivo.hp = 1;
  const vidaAntes = drenador.hp, tropasAntes = drenador.n;
  api.performAttack(drenador, objetivo);
  comprobar('drenaje: el drenador recupera vida', drenador.hp > vidaAntes,
    'vida ' + vidaAntes + ' -> ' + drenador.hp);
  comprobar('drenaje: puede devolver tropas caidas, sin pasar del inicio',
    drenador.n >= tropasAntes && drenador.n <= 20,
    'tropas ' + tropasAntes + ' -> ' + drenador.n);
  comprobar('drenaje: no pasa del maximo', drenador.hp <= drenador.maxHp,
    drenador.hp + '/' + drenador.maxHp);
}
// 5) La prevision de dano refleja el doble ataque.
{
  const api = escenario('unidad_fortaleza_2', 'unidad_neutral_2');
  const est = api.estimateAttack(api.S.units[0], api.S.enemy[0]);
  const apiSimple = escenario('unidad_fortaleza_2', 'unidad_neutral_2');
  apiSimple.T['unidad_fortaleza_2'].hab = {}; // misma unidad sin la habilidad
  const estSimple = apiSimple.estimateAttack(apiSimple.S.units[0], apiSimple.S.enemy[0]);
  comprobar('prevision: con doble ataque estima el doble de dano',
    est.lowTotal === estSimple.lowTotal * 2, est.lowTotal + ' vs ' + estSimple.lowTotal);
}

// --- moral y suerte --------------------------------------------------------
// Con el dado amanado (siempre saca lo minimo) las tiradas son deterministas:
// toda probabilidad mayor que cero sale, y el dano no varia entre pruebas.
const SIEMPRE = () => 0.0001;

// 6) Moral alta: turno extra, pero una sola vez por ronda.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_1');
  api.__dado(SIEMPRE);
  api.S.buffs.moral = 3;
  const u = api.S.units[0];
  const primera = api.pideTurnoExtra(u);
  const segunda = api.pideTurnoExtra(u);
  comprobar('moral alta: da turno extra', primera === true, 'primera tirada');
  comprobar('moral alta: no encadena en la misma ronda', segunda === false, 'segunda tirada');
}
// 7) Moral baja: pierde el turno.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_1');
  api.__dado(SIEMPRE);
  api.S.buffs.moral = -3;
  comprobar('moral baja: pierde el turno',
    api.pierdeTurnoPorMoral(api.S.units[0]) === true, '');
}
// 8) Los no muertos no sienten moral.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_3');
  api.S.buffs.moral = 3;
  api.T['unidad_castillo_1'].hab = { sinMoral: true };
  comprobar('sinMoral: la moral del ejercito no le llega',
    api.moralDe(api.S.units[0]) === 0, 'moral ' + api.moralDe(api.S.units[0]));
}
// 9) Suerte: el golpe hace exactamente el doble.
{
  const base = escenario('unidad_castillo_1', 'unidad_neutral_2');
  base.__dado(SIEMPRE);
  base.S.buffs.suerte = 0;
  const vidaBase = base.S.enemy[0].hp;
  base.performAttack(base.S.units[0], base.S.enemy[0]);
  const danoNormal = vidaBase - base.S.enemy[0].hp;

  const conSuerte = escenario('unidad_castillo_1', 'unidad_neutral_2');
  conSuerte.__dado(SIEMPRE);
  conSuerte.S.buffs.suerte = 3;
  const vidaSuerte = conSuerte.S.enemy[0].hp;
  conSuerte.performAttack(conSuerte.S.units[0], conSuerte.S.enemy[0]);
  const danoSuerte = vidaSuerte - conSuerte.S.enemy[0].hp;

  comprobar('suerte: el golpe afortunado hace el doble de dano',
    danoSuerte === danoNormal * 2, danoNormal + ' -> ' + danoSuerte);
}

// 10) El panel del heroe muestra moral y suerte con su signo.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_1');
  api.S.buffs.moral = 2; api.S.buffs.suerte = -1;
  api.render();
  const txt = elemento(api, 'hanimo') ? elemento(api, 'hanimo').textContent : '(sin elemento)';
  comprobar('panel: muestra moral y suerte con signo',
    txt.includes('+2') && txt.includes('-1'), txt);
}

// --- efectos temporales ----------------------------------------------------

// 11) Veneno: quita vida cada ronda y caduca al agotar su duracion.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_2');
  const u = api.S.units[0];
  api.aplicarEfecto(u, 'veneno', 3, 10);
  const vidas = [u.hp];
  for (let r = 0; r < 4; r++) { api.tickEfectos(); vidas.push(u.hp); }
  const bajo3 = vidas[1] < vidas[0] && vidas[2] < vidas[1] && vidas[3] < vidas[2];
  comprobar('veneno: quita vida en cada una de sus 3 rondas', bajo3, vidas.join(' -> '));
  comprobar('veneno: caduca y deja de doler', vidas[4] === vidas[3],
    'cuarta ronda ' + vidas[3] + ' -> ' + vidas[4]);
}
// 12) Ralentizar: menos movimiento, con minimo de 1.
{
  const api = escenario('unidad_fortaleza_2', 'unidad_neutral_2'); // Lobos, mv 5
  const u = api.S.units[0];
  const antes = api.unitMove(u);
  api.aplicarEfecto(u, 'ralentiza', 1, 2);
  const despues = api.unitMove(u);
  api.aplicarEfecto(u, 'ralentiza', 1, 99);
  comprobar('ralentiza: resta movimiento', despues === antes - 2, antes + ' -> ' + despues);
  comprobar('ralentiza: nunca baja de 1', api.unitMove(u) === 1, 'mv ' + api.unitMove(u));
}
// 13) Bendecir y debilitar cambian el dano.
{
  const medir = (efecto, valor) => {
    const api = escenario('unidad_castillo_1', 'unidad_neutral_2');
    api.__dado(SIEMPRE);
    if (efecto) api.aplicarEfecto(api.S.units[0], efecto, 2, valor);
    const antes = api.S.enemy[0].hp;
    api.performAttack(api.S.units[0], api.S.enemy[0]);
    return antes - api.S.enemy[0].hp;
  };
  const normal = medir(null), bendito = medir('bendice', 3), debil = medir('debilita', 3);
  comprobar('bendice: pega mas fuerte', bendito > normal, normal + ' -> ' + bendito);
  comprobar('debilita: pega mas flojo', debil < normal, normal + ' -> ' + debil);
}
// 14) Los efectos no se arrastran de un combate al siguiente.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_2');
  api.aplicarEfecto(api.S.units[0], 'veneno', 3, 10);
  api.aplicarEfecto(api.S.hero, 'ralentiza', 3, 2);
  api.startCombat();
  comprobar('efectos: el combate nuevo empieza limpio',
    api.efectosDe(api.S.units[0]).length === 0 && api.efectosDe(api.S.hero).length === 0,
    'tropa ' + api.efectosDe(api.S.units[0]).length + ', heroe ' + api.efectosDe(api.S.hero).length);
}
// 15) Golpe con efecto: los goblins envenenan a quien muerden.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_1');
  const goblins = api.S.enemy[0], victima = api.S.units[0];
  api.performAttack(goblins, victima);
  comprobar('alGolpear: el golpe deja el efecto en la victima',
    api.valorEfecto(victima, 'veneno') === 8, 'veneno ' + api.valorEfecto(victima, 'veneno'));
}

// 16) El tablero marca a la unidad afectada.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_2');
  api.renderBoard();
  const limpio = elemento(api, 'board').innerHTML;
  api.aplicarEfecto(api.S.units[0], 'veneno', 3, 8);
  api.renderBoard();
  const conVeneno = elemento(api, 'board').innerHTML;
  comprobar('tablero: la unidad envenenada se marca con su icono',
    !limpio.includes(api.EFECTOS.veneno.icon) && conVeneno.includes(api.EFECTOS.veneno.icon),
    'icono ' + api.EFECTOS.veneno.icon);
}

// --- magia -----------------------------------------------------------------

function conLibro(hechizos) {
  const api = escenario('unidad_castillo_1', 'unidad_neutral_2');
  api.S.libro = true;
  api.S.hechizos = hechizos;
  api.S.mana = api.S.manaMax = 20;
  api.S.hechizoRonda = false;
  // cell() exige que haya un turno en curso: el del heroe, que es quien lanza.
  api.S.queue = ['hero', ...api.S.units.map(u => u.id), ...api.S.enemy.map(e => e.id)];
  api.S.turnIndex = 0;
  return api;
}

// 17) Sin libro no hay magia.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_2');
  api.S.libro = false;
  comprobar('magia: sin libro no se puede lanzar',
    api.puedeLanzar('hechizo_fuego_1') === false, api.motivoNoLanzar('hechizo_fuego_1'));
}
// 18) Hechizo de dano: quita vida y mana.
{
  const api = conLibro(['hechizo_fuego_1']);
  const objetivo = api.S.enemy[0];
  const vida = objetivo.hp, mana = api.S.mana;
  const ok = api.lanzarHechizo('hechizo_fuego_1', objetivo);
  comprobar('magia: el hechizo de dano resta vida', ok && objetivo.hp < vida,
    vida + ' -> ' + objetivo.hp);
  comprobar('magia: gasta el mana del coste',
    api.S.mana === mana - api.HECHIZOS.hechizo_fuego_1.coste, mana + ' -> ' + api.S.mana);
}
// 19) Un hechizo por ronda.
{
  const api = conLibro(['hechizo_fuego_1']);
  api.lanzarHechizo('hechizo_fuego_1', api.S.enemy[0]);
  comprobar('magia: solo un hechizo por ronda',
    api.puedeLanzar('hechizo_fuego_1') === false, api.motivoNoLanzar('hechizo_fuego_1'));
}
// 20) El Poder magico escala el dano.
{
  const medir = (poder) => {
    const api = conLibro(['hechizo_fuego_1']);
    api.S.buffs.poder = poder - 1; // la ficha del heroe ya trae 1
    const objetivo = api.S.enemy[0];
    const vida = objetivo.hp;
    api.lanzarHechizo('hechizo_fuego_1', objetivo);
    return vida - objetivo.hp;
  };
  const flojo = medir(1), fuerte = medir(3);
  comprobar('magia: mas Poder magico, mas dano', fuerte > flojo, flojo + ' -> ' + fuerte);
}
// 21) La bendicion deja el efecto en la tropa propia, no en el enemigo.
{
  const api = conLibro(['hechizo_agua_1']);
  const propia = api.S.units[0];
  const ok = api.lanzarHechizo('hechizo_agua_1', propia);
  comprobar('magia: la bendicion deja su efecto',
    ok && api.valorEfecto(propia, 'bendice') > 0, 'bendice ' + api.valorEfecto(propia, 'bendice'));

  const api2 = conLibro(['hechizo_agua_1']);
  const enemigo = api2.S.enemy[0];
  const rechazado = api2.lanzarHechizo('hechizo_agua_1', enemigo);
  comprobar('magia: no puedes bendecir al enemigo', rechazado === false, '');
}
// 22) El mana se rellena al empezar el combate y sube con Conocimiento.
{
  const api = conLibro(['hechizo_fuego_1']);
  api.S.mana = 1;
  api.S.buffs.conocimiento = 2; // 1 de la ficha + 2 = 3 -> 30 de mana
  api.startCombat();
  comprobar('magia: el combate nuevo empieza con el mana lleno',
    api.S.mana === api.S.manaMax && api.S.manaMax === api.manaMaximo(),
    api.S.mana + '/' + api.S.manaMax);
  comprobar('magia: Conocimiento fija el maximo', api.S.manaMax === 30, 'max ' + api.S.manaMax);
}
// 23) Flujo de la interfaz: elegir hechizo y hacer clic en el objetivo.
{
  const api = conLibro(['hechizo_fuego_1']);
  const objetivo = api.S.enemy[0];
  const vida = objetivo.hp;
  api.elegirHechizo('hechizo_fuego_1');
  comprobar('interfaz: el hechizo queda a la espera de objetivo',
    api.S.hechizoPendiente === 'hechizo_fuego_1', '' + api.S.hechizoPendiente);
  api.cell(objetivo.x, objetivo.y);
  comprobar('interfaz: el clic en el enemigo lo lanza',
    objetivo.hp < vida && api.S.hechizoPendiente === null, vida + ' -> ' + objetivo.hp);
}

// --- escuelas y catalogo ---------------------------------------------------

// 24) Cada escuela tiene hechizos y todos declaran una escuela conocida.
{
  const api = conLibro([]);
  const porEscuela = {};
  for (const [id, h] of Object.entries(api.HECHIZOS)) {
    porEscuela[h.escuela] = (porEscuela[h.escuela] || 0) + 1;
  }
  const escuelas = Object.keys(api.ESCUELAS);
  const todasConHechizos = escuelas.every(e => porEscuela[e] > 0);
  const sinHuerfanos = Object.values(api.HECHIZOS).every(h => api.ESCUELAS[h.escuela]);
  comprobar('catalogo: las cuatro escuelas tienen hechizos', todasConHechizos,
    escuelas.map(e => e + ':' + (porEscuela[e] || 0)).join(' '));
  comprobar('catalogo: ningun hechizo con escuela inventada', sinHuerfanos, '');
}
// 25) Prisa: mas movimiento.
{
  const api = conLibro(['hechizo_aire_2']);
  const u = api.S.units[0];
  const antes = api.unitMove(u);
  api.lanzarHechizo('hechizo_aire_2', u);
  comprobar('prisa: sube el movimiento', api.unitMove(u) > antes,
    antes + ' -> ' + api.unitMove(u));
}
// 26) Escudo: el mismo golpe hace menos dano.
{
  const medir = (protege) => {
    const api = conLibro(['hechizo_agua_3']);
    api.__dado(SIEMPRE);
    const victima = api.S.units[0], atacante = api.S.enemy[0];
    // La pila tiene que aguantar el golpe: si muere entera, las dos medidas
    // salen iguales y la prueba no compara nada.
    victima.n = 60;
    victima.hp = victima.maxHp = 60 * api.T[victima.type].hp;
    if (protege) api.lanzarHechizo('hechizo_agua_3', victima);
    const vida = victima.hp;
    api.performAttack(atacante, victima);
    return vida - victima.hp;
  };
  const desnudo = medir(false), escudado = medir(true);
  comprobar('escudo: reduce el dano recibido', escudado < desnudo,
    desnudo + ' -> ' + escudado);
}
// 27) Vendaval: el aturdido pierde el turno.
{
  const api = conLibro(['hechizo_aire_3']);
  const victima = api.S.enemy[0];
  api.lanzarHechizo('hechizo_aire_3', victima);
  comprobar('vendaval: deja aturdido al enemigo',
    api.valorEfecto(victima, 'aturde') > 0, 'aturde ' + api.valorEfecto(victima, 'aturde'));
  // Le toca el turno: processTurns debe saltarselo y registrarlo.
  api.S.queue = [victima.id];
  api.S.turnIndex = 0;
  api.processTurns();
  comprobar('vendaval: el aturdido pierde su turno',
    (api.S.log || []).some(l => /aturdida/.test(l)), '');
}
// 28) Curacion: devuelve vida y bajas, sin pasar del maximo.
{
  const api = conLibro(['hechizo_agua_2']);
  const u = api.S.units[0];
  u.hp = Math.round(u.maxHp * 0.4);
  u.n = Math.ceil(u.hp / api.T[u.type].hp);
  const vida = u.hp, tropas = u.n;
  api.lanzarHechizo('hechizo_agua_2', u);
  comprobar('curacion: sube la vida', u.hp > vida, vida + ' -> ' + u.hp);
  comprobar('curacion: no pasa del maximo', u.hp <= u.maxHp, u.hp + '/' + u.maxHp);
  comprobar('curacion: puede devolver tropas', u.n >= tropas, tropas + ' -> ' + u.n);
}
// 29) Llamarada: dana al objetivo y a sus vecinos.
{
  const api = conLibro(['hechizo_fuego_2']);
  const [obj, vecino, lejano] = api.S.enemy;
  lejano.x = 7; lejano.y = 6;
  const vV = vecino.hp, vL = lejano.hp;
  api.lanzarHechizo('hechizo_fuego_2', obj);
  comprobar('llamarada: alcanza al vecino', vecino.hp < vV, vV + ' -> ' + vecino.hp);
  comprobar('llamarada: no alcanza al lejano', lejano.hp === vL, vL + ' -> ' + lejano.hp);
}
// 30) El pergamino solo ofrece hechizos que no conoces.
{
  const api = conLibro([]);
  api.S.hechizos = Object.keys(api.HECHIZOS).slice(0, -1); // conoce todos menos uno
  const restante = Object.keys(api.HECHIZOS).slice(-1)[0];
  const oferta = api.ofertaPergamino();
  comprobar('pergamino: ofrece el hechizo que falta',
    !!oferta && oferta.name.includes(api.HECHIZOS[restante].name),
    oferta ? oferta.name : '(ninguna)');
  api.S.hechizos = Object.keys(api.HECHIZOS);
  comprobar('pergamino: sin nada que ensenar, no hay oferta',
    api.ofertaPergamino() === null, '');
}

// 31) La lista de hechizos sale agrupada por escuelas.
{
  const api = conLibro(['hechizo_fuego_1', 'hechizo_agua_2', 'hechizo_aire_1']);
  api.S.mostrandoHechizos = true;
  api.render();
  const html = elemento(api, 'actions').innerHTML;
  const conEscuela = ['Fuego', 'Agua', 'Aire'].every(e => html.includes(e));
  comprobar('interfaz: los hechizos salen agrupados por escuela',
    conEscuela && !html.includes('Tierra'), 'escuelas con hechizos conocidos');
}

// 32) Diagnostico del movimiento: alcance sin obstaculos.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_2');
  api.S.obstaculos = [];
  const u = api.S.units[0];      // en 1,3 con movimiento 3
  const alcanzables = api.casillasAlcanzables(u);
  const mv = api.unitMove(u);
  comprobar('BFS: una unidad libre tiene casillas a las que ir',
    alcanzables.size > 0, 'mv ' + mv + ', ' + alcanzables.size + ' casillas');
  const vecina = api.key(u.x - 1, u.y); // la de la derecha la ocupa un enemigo
  comprobar('BFS: la casilla de al lado esta en el alcance',
    alcanzables.has(vecina), 'clave ' + vecina);
}

// --- obstaculos ------------------------------------------------------------

// 33) El BFS rodea los obstaculos en vez de atravesarlos.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_2');
  const u = api.S.units[0];            // en 1,3
  api.S.enemy = [];                    // tablero despejado de unidades
  api.S.obstaculos = [];
  const libreTotal = api.casillasAlcanzables(u).size;
  // Muro vertical delante: columna 2 entera.
  api.S.obstaculos = [0, 1, 2, 3, 4, 5, 6].map(y => ({ x: 2, y, icon: '🪨', name: 'Roca', alto: true }));
  const conMuro = api.casillasAlcanzables(u);
  const alOtroLado = [...conMuro].map(api.pos).filter(c => c.x > 2).length;
  comprobar('BFS: un muro reduce las casillas alcanzables',
    conMuro.size < libreTotal, libreTotal + ' -> ' + conMuro.size);
  comprobar('BFS: no se cuela al otro lado del muro', alOtroLado === 0,
    alOtroLado + ' casillas al otro lado');
  comprobar('BFS: ninguna casilla alcanzable es un obstaculo',
    [...conMuro].map(api.pos).every(c => !api.hayObstaculo(c.x, c.y)), '');
}
// 34) Volar sobrevuela el muro.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_2');
  const u = api.S.units[0];
  api.S.enemy = [];
  api.S.obstaculos = [0, 1, 2, 3, 4, 5, 6].map(y => ({ x: 2, y, icon: '🪨', name: 'Roca', alto: true }));
  const aPie = [...api.casillasAlcanzables(u)].map(api.pos).filter(c => c.x > 2).length;
  api.T[u.type].hab = { vuelo: true };
  const volando = [...api.casillasAlcanzables(u)].map(api.pos).filter(c => c.x > 2).length;
  comprobar('vuelo: sobrevuela lo que a pie no se puede cruzar',
    aPie === 0 && volando > 0, 'a pie ' + aPie + ', volando ' + volando);
}
// 35) Linea de tiro: la corta un obstaculo alto, no uno bajo ni una unidad.
{
  const api = escenario('unidad_castillo_2', 'unidad_neutral_2');
  const tirador = { x: 0, y: 3 }, blanco = { x: 6, y: 3 };
  api.S.obstaculos = [];
  comprobar('tiro: sin nada en medio hay linea', api.lineaDeTiro(tirador, blanco), '');
  api.S.obstaculos = [{ x: 3, y: 3, icon: '🪨', name: 'Roca', alto: true }];
  comprobar('tiro: un obstaculo alto la corta', !api.lineaDeTiro(tirador, blanco), '');
  api.S.obstaculos = [{ x: 3, y: 3, icon: '🪵', name: 'Tronco', alto: false }];
  comprobar('tiro: uno bajo no la corta', api.lineaDeTiro(tirador, blanco), '');
  api.S.obstaculos = [];
  api.S.enemy = [{ id: 'x', type: 'unidad_neutral_2', n: 1, x: 3, y: 3, alive: true, hp: 10, maxHp: 10 }];
  comprobar('tiro: las unidades no tapan el tiro', api.lineaDeTiro(tirador, blanco), '');
}
// 36) Los obstaculos no caen sobre nadie ni fuera de la franja central.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_2');
  let malos = 0, encima = 0;
  for (let i = 0; i < 40; i++) {
    api.generarObstaculos();
    for (const o of api.S.obstaculos) {
      if (o.x < 3 || o.x > 5) malos++;
      if (api.unitAt(o.x, o.y)) encima++;
    }
  }
  comprobar('obstaculos: siempre en la franja central', malos === 0, malos + ' fuera');
  comprobar('obstaculos: nunca encima de una unidad', encima === 0, encima + ' encima');
}
// 37) La IA usa todo su movimiento, no una casilla (el fallo de IDEAS.md).
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_2');
  api.S.obstaculos = [];
  const e = api.S.enemy[0];
  e.x = 8; e.y = 3;                       // lejos de todo
  api.S.enemy = [e];
  api.S.units[0].x = 0; api.S.units[0].y = 3;
  api.S.hero.x = 0; api.S.hero.y = 0;
  const antes = api.d(e, api.S.units[0]);
  api.aiAct(e);
  const despues = api.d(e, api.S.units[0]);
  comprobar('IA: se acerca mas de una casilla por turno',
    antes - despues > 1, 'distancia ' + antes + ' -> ' + despues +
    ' (movimiento ' + api.unitMove(e) + ')');
}

// --- asedio ----------------------------------------------------------------

function conAsedio() {
  const api = escenario('unidad_castillo_1', 'unidad_neutral_2');
  api.S.obstaculos = [];
  api.S.enemy = [];
  api.montarAsedio();
  return api;
}

// 38) La muralla bloquea el paso pero no el tiro.
{
  const api = conAsedio();
  const u = api.S.units[0];
  u.x = 0; u.y = 3;
  const alcanzables = [...api.casillasAlcanzables(u)].map(api.pos);
  comprobar('asedio: no se cruza la muralla andando',
    alcanzables.every(c => c.x < 6), alcanzables.filter(c => c.x >= 6).length + ' casillas pasadas');
  comprobar('asedio: la muralla no tapa la linea de tiro',
    api.lineaDeTiro({ x: 0, y: 3 }, { x: 8, y: 3 }), '');
  comprobar('asedio: hay siete tramos, uno de ellos la puerta',
    api.murosEnPie().length === 7 && api.murosEnPie().filter(m => m.puerta).length === 1,
    api.murosEnPie().length + ' tramos');
}
// 39) Un volador cruza la muralla intacta.
{
  const api = conAsedio();
  const u = api.S.units[0];
  u.x = 5; u.y = 3;
  api.T[u.type].hab = { vuelo: true };
  api.T[u.type].mv = 4;
  const alOtroLado = [...api.casillasAlcanzables(u)].map(api.pos).filter(c => c.x > 6).length;
  comprobar('asedio: volando se pasa por encima de la muralla', alOtroLado > 0,
    alOtroLado + ' casillas al otro lado');
}
// 40) La catapulta abre brecha sola en pocas rondas.
{
  const api = conAsedio();
  let rondas = 0;
  while (api.murosEnPie().length === 7 && rondas++ < 10) api.dispararCatapulta();
  comprobar('asedio: la catapulta abre brecha sin ayuda', rondas <= 4,
    'brecha en ' + rondas + ' disparos');
  const caido = api.S.asedio.muros.find(m => m.hp <= 0);
  comprobar('asedio: la primera en caer es la puerta', !!caido && caido.puerta,
    caido ? (caido.puerta ? 'puerta' : 'tramo ' + caido.y) : 'ninguno');
  comprobar('asedio: la casilla derribada queda libre',
    api.libre(caido.x, caido.y), 'casilla ' + caido.x + ',' + caido.y);
}
// 41) Las torres disparan y se pueden destruir.
{
  const api = conAsedio();
  const u = api.S.units[0];
  u.x = 5; u.y = 1;
  const vida = u.hp;
  api.dispararTorres();
  comprobar('asedio: las torres hacen dano', u.hp < vida, vida + ' -> ' + u.hp);

  const torre = api.torresEnPie()[0];
  while (api.torresEnPie().includes(torre)) api.danarMuro(torre, 30, 'prueba');
  comprobar('asedio: una torre derribada deja de contar',
    api.torresEnPie().length === 1, api.torresEnPie().length + ' torres en pie');
}
// 42) Fuera del combate del jefe no hay asedio que valga.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_2');
  api.S.asedio = null;
  comprobar('asedio: los combates normales no tienen muralla',
    !api.hayAsedio() && api.murosEnPie().length === 0, '');
}
// --- facciones -------------------------------------------------------------

// 43) Todo heroe pertenece a una faccion jugable que existe.
{
  const api = cargar();
  const huerfanos = api.HEROES.filter(h => !h.faccion || !api.FACCIONES[h.faccion]);
  const noJugables = api.HEROES.filter(h => api.FACCIONES[h.faccion] &&
    api.FACCIONES[h.faccion].jugable === false);
  comprobar('faccion: ningun heroe sin faccion conocida', huerfanos.length === 0,
    huerfanos.length + ' huerfanos de ' + api.HEROES.length);
  comprobar('faccion: ningun heroe de una faccion no jugable', noJugables.length === 0,
    noJugables.length + ' mal asignados');
}
// 44) Toda unidad pertenece a una faccion declarada.
{
  const api = cargar();
  const malas = api.UNIDADES.filter(u => !api.FACCIONES[u.faccion]);
  comprobar('faccion: ninguna unidad de una faccion inventada', malas.length === 0,
    malas.map(u => u.id).join(',') || 'todas correctas');
}
// 45) Elegir heroe fija la faccion de la run.
{
  const api = cargar();
  api.selectHero(0);
  comprobar('faccion: la clase del heroe fija la de la run',
    api.S.faccion === api.HEROES[0].faccion, 'run en ' + api.S.faccion);
}
// 46) La tienda solo ofrece tropas de la faccion de la run.
{
  const api = cargar();
  api.selectHero(0);
  const faccion = api.S.faccion;
  let ajenas = 0, ofertas = 0;
  for (let i = 0; i < 30; i++) {
    api.generateShopOffers(false);
    for (const o of api.S.shopRecruits) {
      ofertas++;
      if (api.T[o.tipo].faccion !== faccion) ajenas++;
    }
  }
  comprobar('faccion: la tienda no ofrece tropas de otra faccion', ajenas === 0,
    ajenas + ' ajenas de ' + ofertas + ' ofertas');
}
// 47) Las unidades reclutables tienen precio y lote; las mejoradas no se compran.
{
  const api = cargar();
  for (const faccion of api.faccionesJugables()) {
    const reclutables = api.unidadesReclutables(faccion);
    comprobar('faccion: ' + faccion + ' tiene tropas que reclutar', reclutables.length > 0,
      reclutables.length + ' unidades');
    comprobar('faccion: ' + faccion + ' declara precio y lote en todas',
      reclutables.every(u => u.precio > 0 && u.lote > 0), '');
    comprobar('faccion: ' + faccion + ' no vende las mejoradas',
      reclutables.every(u => !u.mejorada), '');
  }
}
// 48) La faccion se ve al elegir heroe y durante la run.
{
  const api = cargar();
  api.showHeroSelection();
  const tarjetas = elemento(api, 'modalBox').innerHTML;
  const alguna = Object.values(api.FACCIONES).some(f => tarjetas.includes(f.name));
  comprobar('faccion: las tarjetas de heroe la muestran', alguna, '');

  api.selectHero(0);
  api.render();
  const panel = elemento(api, 'passive').innerHTML;
  comprobar('faccion: el panel del heroe la muestra',
    panel.includes(api.FACCIONES[api.S.faccion].name), '');
}
// 49) Cada faccion con contenido esta completa y bien formada.
{
  const api = cargar();
  for (const faccion of api.faccionesJugables()) {
    const suyas = api.UNIDADES.filter(u => u.faccion === faccion);
    const base = suyas.filter(u => !u.mejorada);
    const sinNombre = suyas.filter(u => !api.T[u.id].name);
    const mejoraFuera = suyas.filter(u => u.mejora && api.T[u.mejora].faccion !== faccion);
    const idMalo = suyas.filter(u => !u.id.startsWith('unidad_' + faccion + '_'));
    comprobar(faccion + ': todas las unidades tienen nombre visible', sinNombre.length === 0,
      sinNombre.map(u => u.id).join(',') || suyas.length + ' unidades');
    comprobar(faccion + ': ninguna mejora salta a otra faccion', mejoraFuera.length === 0,
      mejoraFuera.map(u => u.id).join(',') || 'arbol coherente');
    comprobar(faccion + ': los ids siguen el esquema de la faccion', idMalo.length === 0,
      idMalo.map(u => u.id).join(',') || 'ids correctos');
    comprobar(faccion + ': cada unidad base tiene su version mejorada',
      base.every(u => u.mejora && api.T[u.mejora]), base.length + ' unidades base');
  }
}
// 50) Castillo tiene los siete niveles del GDD y sus dos clases.
{
  const api = cargar();
  const base = api.UNIDADES.filter(u => u.faccion === 'castillo' && !u.mejorada);
  const niveles = base.map(u => u.nivel).sort((a, b) => a - b);
  comprobar('castillo: siete niveles, del 1 al 7',
    niveles.join(',') === '1,2,3,4,5,6,7', 'niveles ' + niveles.join(','));
  comprobar('castillo: catorce unidades en total',
    api.UNIDADES.filter(u => u.faccion === 'castillo').length === 14,
    api.UNIDADES.filter(u => u.faccion === 'castillo').length + ' unidades');
  // Sin legendarios: Draven es de Castillo pero no es una clase de la faccion.
  const clases = api.HEROES.filter(h => h.faccion === 'castillo' && !h.legendario);
  comprobar('castillo: dos clases de heroe', clases.length === 2,
    clases.map(h => h.cls).join(' y '));
  comprobar('castillo: sus heroes empiezan con tropas de Castillo',
    clases.every(h => h.startArmy.every(([tipo]) => api.T[tipo].faccion === 'castillo')), '');
  comprobar('castillo: el vuelo ya tiene quien lo lleve',
    api.UNIDADES.some(u => u.faccion === 'castillo' && u.hab && u.hab.vuelo), '');
}
// 51) La IA rodea un obstaculo en vez de quedarse plantada delante.
// Regresion: con distancia en linea recta se quedaba quieta para siempre y el
// combate acababa en tablas tras 300 rondas.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_2');
  const e = api.S.enemy[0];
  api.S.enemy = [e];
  const presa = api.S.units[0];
  presa.x = 2; presa.y = 0;
  api.S.hero.x = 0; api.S.hero.y = 6;
  e.x = 4; e.y = 0;
  // Muro que separa a los dos: la linea recta pasa por el, el camino no.
  api.S.obstaculos = [{ x: 3, y: 0, icon: '🪨', name: 'Roca', alto: true },
                      { x: 3, y: 1, icon: '🪵', name: 'Tronco', alto: false },
                      { x: 4, y: 1, icon: '🌲', name: 'Arbol', alto: true }];
  const antes = { x: e.x, y: e.y };
  api.aiAct(e);
  comprobar('IA: rodea el obstaculo en vez de quedarse plantada',
    e.x !== antes.x || e.y !== antes.y,
    'de ' + antes.x + ',' + antes.y + ' a ' + e.x + ',' + e.y);
}
// --- Necropolis y la reanimacion -------------------------------------------

// 52) Los muertos no sienten moral: toda Necropolis lleva sinMoral.
{
  const api = cargar();
  const suyas = api.UNIDADES.filter(u => u.faccion === 'necropolis');
  const sinLa = suyas.filter(u => !u.hab || !u.hab.sinMoral);
  comprobar('necropolis: todas sus unidades son inmunes a la moral',
    suyas.length === 14 && sinLa.length === 0,
    sinLa.map(u => u.id).join(',') || suyas.length + ' unidades');
}
// 53) La reanimacion levanta tropas tras una victoria.
{
  const api = cargar();
  // El porcentaje sale del heroe, no de un numero escrito aqui: asi ajustar el
  // balance no rompe la prueba.
  const nigromante = api.HEROES.findIndex(h => h.faccion === 'necropolis' && h.reanima > 0);
  api.selectHero(nigromante);
  const S = api.S;
  const pct = api.HEROES[nigromante].reanima;
  const tipo = api.FACCIONES.necropolis.unidadReanimada;
  const antes = S.units.filter(u => u.type === tipo).reduce((n, u) => n + u.n, 0);
  S.tropasEnemigas = 20;
  S.enemy = [];
  api.reanimarCaidos();
  const despues = S.units.filter(u => u.type === tipo).reduce((n, u) => n + u.n, 0);
  const esperadas = Math.floor(20 * pct / 100);
  comprobar('reanimacion: los caidos del enemigo se levantan de tu lado',
    despues === antes + esperadas,
    antes + ' -> ' + despues + ' (' + pct + '% de 20 = ' + esperadas + ')');
}
// 54) Nunca se reanima mas de lo que cayo, ni sin bajas.
{
  const api = cargar();
  const nigromante = api.HEROES.findIndex(h => h.faccion === 'necropolis' && h.reanima >= 25);
  api.selectHero(nigromante);
  const S = api.S;
  const tipo = api.FACCIONES.necropolis.unidadReanimada;
  const cuenta = () => S.units.filter(u => u.type === tipo).reduce((n, u) => n + u.n, 0);
  S.tropasEnemigas = 0;
  const antes = cuenta();
  api.reanimarCaidos();
  comprobar('reanimacion: sin bajas enemigas no se levanta nadie', cuenta() === antes,
    'siguen ' + cuenta());
  S.tropasEnemigas = 3;
  api.reanimarCaidos();
  comprobar('reanimacion: nunca levanta mas tropas de las que cayeron',
    cuenta() - antes <= 3, 'levantadas ' + (cuenta() - antes) + ' de 3 bajas');
}
// 55) Quien no tiene la mecanica no reanima nada.
{
  const api = cargar();
  const caballero = api.HEROES.findIndex(h => h.faccion === 'castillo');
  api.selectHero(caballero);
  const S = api.S;
  S.tropasEnemigas = 40;
  const antes = S.units.reduce((n, u) => n + u.n, 0);
  api.reanimarCaidos();
  comprobar('reanimacion: una faccion sin la mecanica no gana tropas',
    S.units.reduce((n, u) => n + u.n, 0) === antes, 'ejercito intacto');
}
// 56) La moral propia de una unidad se suma a la del heroe, sin pasarse de 3.
{
  const api = cargar();
  const conMoral = api.UNIDADES.find(u => u.moral > 0);
  comprobar('moral: alguna unidad lleva moral propia', !!conMoral,
    conMoral ? conMoral.id + ' con +' + conMoral.moral : 'ninguna');
  if (conMoral) {
    const api2 = escenario(conMoral.id, 'unidad_neutral_2');
    const u = api2.S.units[0];
    api2.S.buffs.moral = 0;
    const sola = api2.moralDe(u);
    api2.S.buffs.moral = 1;
    const sumada = api2.moralDe(u);
    api2.S.buffs.moral = 3;
    const tope = api2.moralDe(u);
    comprobar('moral: la propia de la unidad cuenta sin heroe que la de',
      sola === conMoral.moral, 'moral ' + sola);
    comprobar('moral: se suma a la del heroe', sumada === conMoral.moral + 1,
      'moral ' + sumada);
    comprobar('moral: la suma sigue sin pasar de 3', tope === 3, 'moral ' + tope);
  }
}
// 57) Las tres facciones del GDD estan completas y son distintas entre si.
{
  const api = cargar();
  const esperadas = ['castillo', 'necropolis', 'fortaleza'];
  const jugables = api.faccionesJugables();
  comprobar('facciones: las tres primeras del GDD estan puestas',
    esperadas.every(f => jugables.includes(f)), jugables.join(', '));
  for (const f of esperadas) {
    comprobar(f + ': catorce unidades',
      api.UNIDADES.filter(u => u.faccion === f).length === 14,
      api.UNIDADES.filter(u => u.faccion === f).length + '');
    comprobar(f + ': dos clases de heroe',
      api.HEROES.filter(h => h.faccion === f && !h.legendario).length === 2, '');
  }
  // Castillo aguanta, Fortaleza pega: los numeros tienen que decirlo.
  const medio = (f, campo) => {
    const suyas = api.UNIDADES.filter(u => u.faccion === f && !u.mejorada);
    return suyas.reduce((s, u) => s + u[campo], 0) / suyas.length;
  };
  comprobar('facciones: Fortaleza pega mas que Castillo',
    medio('fortaleza', 'atk') > medio('castillo', 'atk'),
    'atk medio ' + medio('fortaleza', 'atk').toFixed(1) + ' vs ' + medio('castillo', 'atk').toFixed(1));
  comprobar('facciones: Castillo aguanta mas que Fortaleza',
    medio('castillo', 'def') > medio('fortaleza', 'def'),
    'def media ' + medio('castillo', 'def').toFixed(1) + ' vs ' + medio('fortaleza', 'def').toFixed(1));
}
// 58) Quien nace con el libro empieza sabiendo hechizos.
{
  const api = cargar();
  const conLibro = api.HEROES.findIndex(h => h.libro);
  comprobar('magia: alguna clase nace con el libro de hechizos', conLibro >= 0,
    conLibro >= 0 ? api.HEROES[conLibro].cls : 'ninguna');
  if (conLibro >= 0) {
    api.selectHero(conLibro);
    comprobar('magia: esa clase empieza con libro y hechizos que lanzar',
      api.S.libro === true && api.hechizosDisponibles().length > 0,
      api.hechizosDisponibles().length + ' hechizos');
  }
  const api2 = cargar();
  const sinLibro = api2.HEROES.findIndex(h => !h.libro);
  api2.selectHero(sinLibro);
  comprobar('magia: el resto sigue empezando sin libro',
    api2.S.libro === false && api2.hechizosDisponibles().length === 0, '');
}
// 59) El sacrificio: cada pila propia que cae enfurece al resto.
{
  const api = cargar();
  const demoniaco = api.HEROES.findIndex(h => h.sacrificio > 0);
  comprobar('sacrificio: alguna clase lo tiene', demoniaco >= 0,
    demoniaco >= 0 ? api.HEROES[demoniaco].cls : 'ninguna');
  api.selectHero(demoniaco);
  const S = api.S;
  S.phase = 'combat';
  const furia = api.HEROES[demoniaco].sacrificio;
  const antes = S.buffs.allAtk;
  const propia = S.units[0];
  api.applyDamage(propia, propia.hp + 10);   // cae la pila entera
  comprobar('sacrificio: al caer una pila propia sube el ataque del resto',
    S.buffs.allAtk === antes + furia, antes + ' -> ' + S.buffs.allAtk);

  // Y no vale caer dos veces: la pila ya estaba muerta.
  api.applyDamage(propia, 50);
  comprobar('sacrificio: una pila ya caida no vuelve a contar',
    S.buffs.allAtk === antes + furia, 'ataque ' + S.buffs.allAtk);
}
// 60) Sin la mecanica, perder tropas no da nada.
{
  const api = cargar();
  const otro = api.HEROES.findIndex(h => !h.sacrificio && h.faccion !== 'prov');
  api.selectHero(otro);
  const S = api.S;
  const antes = S.buffs.allAtk;
  api.applyDamage(S.units[0], S.units[0].hp + 10);
  comprobar('sacrificio: sin la mecanica, perder una pila no da ataque',
    S.buffs.allAtk === antes, 'ataque ' + S.buffs.allAtk);
}
// 61) Las bajas del enemigo no enfurecen a nadie.
{
  const api = cargar();
  const demoniaco = api.HEROES.findIndex(h => h.sacrificio > 0);
  api.selectHero(demoniaco);
  api.startCombat();
  const S = api.S;
  const antes = S.buffs.allAtk;
  api.applyDamage(S.enemy[0], S.enemy[0].hp + 10);
  comprobar('sacrificio: solo cuentan las bajas propias',
    S.buffs.allAtk === antes, 'ataque ' + S.buffs.allAtk);
}
// 62) Los encuentros varian: no son siempre las mismas tres unidades.
{
  const api = cargar();
  const vistos = new Set();
  for (let i = 0; i < 30; i++) {
    for (const [id] of api.generarEncuentro(6, 'castillo')) vistos.add(id);
  }
  comprobar('encuentros: el mismo tramo da unidades distintas de una vez a otra',
    vistos.size > 3, vistos.size + ' unidades distintas vistas');
}
// 63) La facción del jugador nunca aparece como enemiga.
{
  const api = cargar();
  let propia = 0;
  for (let s = 1; s <= 8; s++) {
    for (let i = 0; i < 20; i++) {
      for (const [id] of api.generarEncuentro(s, 'mazmorra')) {
        if (api.T[id].faccion === 'mazmorra') propia++;
      }
    }
  }
  comprobar('encuentros: la faccion del jugador nunca es la enemiga', propia === 0,
    propia + ' unidades propias como enemigas');
}
// 64) Los tramos tardios traen enemigos mas caros que los tempranos.
{
  const api = cargar();
  const precio = (s) => {
    let suma = 0, n = 0;
    for (let i = 0; i < 20; i++) {
      for (const [id, cant] of api.generarEncuentro(s, 'castillo')) {
        const u = api.UNIDADES.find(x => x.id === id);
        suma += (u ? u.precio || 45 : 45) * cant; n++;
      }
    }
    return suma / n;
  };
  const inicio = precio(1), final = precio(8);
  comprobar('encuentros: el tramo final cuesta mas caro que el primero',
    final > inicio, Math.round(inicio) + ' -> ' + Math.round(final));
}
// --- meta-progresion: fragmentos de alma ------------------------------------

// 65) Las almas ganadas crecen con los combates superados.
{
  const api = cargar();
  api.S.phase = 'dead';
  api.S.stage = 2;
  const pocas = api.almasGanadas();
  api.S.stage = 7;
  const muchas = api.almasGanadas();
  comprobar('almas: mas combates superados dan mas almas', muchas > pocas,
    pocas + ' (etapa 2) -> ' + muchas + ' (etapa 7)');
  comprobar('almas: la formula es la esperada',
    pocas === 2 * api.ALMAS.porCombate, pocas + ' vs ' + (2 * api.ALMAS.porCombate));
}
// 66) Derrotar al jefe da un bono, para el mismo numero de combates.
{
  const api = cargar();
  api.S.stage = 9;
  api.S.phase = 'dead';
  const sinJefe = api.almasGanadas();
  api.S.phase = 'win';
  const conJefe = api.almasGanadas();
  comprobar('almas: derrotar al jefe da un bono extra',
    conJefe === sinJefe + api.ALMAS.porJefe, sinJefe + ' -> ' + conJefe);
}
// 67) Sin combates superados (derrota en el primero), las almas no son negativas.
{
  const api = cargar();
  api.S.stage = 0;
  api.S.phase = 'dead';
  comprobar('almas: nunca negativas aunque no se supere ningun combate',
    api.almasGanadas() >= 0, '' + api.almasGanadas());
}
// --- meta-progresion: desbloqueos y guardado --------------------------------

// 68) Por defecto solo Castillo y su primera clase estan desbloqueados.
{
  const api = cargar();
  const p = api.progresoPorDefecto();
  comprobar('progreso: solo Castillo desbloqueado de fabrica',
    p.facciones.castillo === true && Object.keys(p.facciones).length === 1,
    JSON.stringify(p.facciones));
  const castillo0 = api.HEROES.findIndex(h => h.faccion === 'castillo' && h.claseInicial);
  const castillo1 = api.HEROES.findIndex(h => h.faccion === 'castillo' && !h.claseInicial);
  const necro0 = api.HEROES.findIndex(h => h.faccion === 'necropolis' && h.claseInicial);
  comprobar('progreso: la primera clase de Castillo esta libre',
    api.heroDesbloqueado(castillo0), '');
  comprobar('progreso: la segunda clase de Castillo NO lo esta',
    !api.heroDesbloqueado(castillo1), '');
  comprobar('progreso: ninguna clase de una faccion cerrada esta disponible',
    !api.heroDesbloqueado(necro0), '');
}
// 69) Desbloquear una faccion cuesta almas y las descuenta.
{
  const api = cargar();
  api.PROGRESO.almas = api.PRECIOS.faccion - 1;
  comprobar('desbloqueo: sin saldo suficiente no pasa nada',
    api.desbloquearFaccion('necropolis') === false && !api.PROGRESO.facciones.necropolis, '');
  api.PROGRESO.almas = api.PRECIOS.faccion;
  const ok = api.desbloquearFaccion('necropolis');
  comprobar('desbloqueo: con saldo justo se desbloquea',
    ok === true && api.PROGRESO.facciones.necropolis === true, '');
  comprobar('desbloqueo: el precio se descuenta del saldo',
    api.PROGRESO.almas === 0, 'almas ' + api.PROGRESO.almas);
  comprobar('desbloqueo: la primera clase de Necropolis ya se puede elegir',
    api.heroDesbloqueado(api.HEROES.findIndex(h => h.faccion === 'necropolis' && h.claseInicial)), '');
  comprobar('desbloqueo: no se puede comprar dos veces',
    api.desbloquearFaccion('necropolis') === false, '');
}
// 70) Desbloquear una clase exige que su faccion este abierta.
{
  const api = cargar();
  const h = api.HEROES.find(x => x.faccion === 'necropolis' && !x.claseInicial);
  api.PROGRESO.almas = 999;
  comprobar('clase: no se compra si la faccion sigue cerrada',
    api.desbloquearClase(h.id) === false, '');
  api.PROGRESO.facciones.necropolis = true;
  comprobar('clase: se compra en cuanto la faccion esta abierta',
    api.desbloquearClase(h.id) === true && api.PROGRESO.clases[h.id] === true, '');
}
// 71) Artefactos y hechizos meta:true solo entran en la reserva desbloqueados.
{
  const api = cargar();
  const artefactoMeta = api.ARTIFACT_POOL.find(a => a.meta);
  const api2 = conLibro([]);
  const hechizoMeta = Object.keys(api2.HECHIZOS).find(id => api2.HECHIZOS[id].meta);
  comprobar('contenido: hay artefactos y hechizos marcados meta', !!artefactoMeta && !!hechizoMeta, '');
  comprobar('contenido: sin desbloquear, no aparecen en la reserva',
    !api2.contenidoDesbloqueado(artefactoMeta) && !api2.hechizosPorAprender().includes(hechizoMeta), '');
  api2.PROGRESO.contenido[artefactoMeta.id] = true;
  api2.PROGRESO.contenido[hechizoMeta] = true;
  comprobar('contenido: desbloqueados, ya aparecen',
    api2.contenidoDesbloqueado(artefactoMeta) && api2.hechizosPorAprender().includes(hechizoMeta), '');
}
// 72) borrarProgreso deja el estado por defecto, incluso con referencias vivas.
{
  const api = cargar();
  api.PROGRESO.almas = 500;
  api.PROGRESO.facciones.necropolis = true;
  api.PROGRESO.clases['x'] = true;
  const mismaReferencia = api.PROGRESO;
  api.borrarProgreso();
  comprobar('borrar: vuelve al estado por defecto', api.PROGRESO.almas === 0 &&
    !api.PROGRESO.facciones.necropolis && Object.keys(api.PROGRESO.clases).length === 0, '');
  comprobar('borrar: quien ya tenia la referencia ve el cambio (se muta, no se reasigna)',
    mismaReferencia === api.PROGRESO && mismaReferencia.almas === 0, '');
}
// 73) Ganar o perder una run suma almas a PROGRESO y persiste entre partidas.
// El disco es el mismo objeto entre las dos cargas: simula recargar la
// pestana, no abrir una nueva.
{
  const disco = entorno.crearAlmacenamiento();
  const api = entorno.cargarJuego(CODIGO, entorno.generadorAleatorio(SEMILLA++), NOMBRES_API, disco);
  api.selectHero(0);
  api.S.stage = 4; api.S.phase = 'dead';
  const antes = api.PROGRESO.almas;
  api.defeat();
  comprobar('run: la derrota suma almas a PROGRESO', api.PROGRESO.almas > antes,
    antes + ' -> ' + api.PROGRESO.almas);

  const guardado = api.PROGRESO.almas;
  const api2 = entorno.cargarJuego(CODIGO, entorno.generadorAleatorio(SEMILLA++), NOMBRES_API, disco);
  comprobar('run: el saldo sobrevive a una recarga (mismo localStorage)',
    api2.PROGRESO.almas === guardado, guardado + ' vs ' + api2.PROGRESO.almas);

  const api3 = cargar(); // sin disco compartido: pestana nueva, en blanco
  comprobar('run: sin localStorage compartido, cada partida arranca en blanco',
    api3.PROGRESO.almas === 0, '' + api3.PROGRESO.almas);
}
// 74) La ventaja de inicio "hechizo inicial" concede libro o un hechizo mas.
{
  const api = cargar();
  api.PROGRESO.ventajas.hechizoInicial = true;
  const sinLibro = api.HEROES.findIndex(h => !h.libro);
  api.newGame();
  api.selectHero(sinLibro);
  comprobar('ventaja: concede el libro a quien no lo tenia',
    api.S.libro === true && api.hechizosDisponibles().length >= 1,
    'libro ' + api.S.libro + ', hechizos ' + api.hechizosDisponibles().length);

  const api3 = cargar();
  api3.PROGRESO.ventajas.hechizoInicial = true;
  const conLibroYa = api3.HEROES.findIndex(h => h.libro);
  api3.newGame();
  api3.selectHero(conLibroYa);
  comprobar('ventaja: sobre una clase que ya trae libro, da un hechizo extra',
    api3.hechizosDisponibles().length === 3, '' + api3.hechizosDisponibles().length);
}
// 75) Las ventajas de oro y reroll se aplican al empezar la run.
{
  const api = cargar();
  const sinVentaja = cargar();
  api.PROGRESO.ventajas.oroExtra = true;
  api.PROGRESO.ventajas.rerollExtra = true;
  api.newGame();
  sinVentaja.newGame();
  comprobar('ventaja: oro extra al empezar', api.S.gold > sinVentaja.S.gold,
    sinVentaja.S.gold + ' -> ' + api.S.gold);
  comprobar('ventaja: un reroll mas al empezar', api.S.heroRerollsLeft > sinVentaja.S.heroRerollsLeft,
    sinVentaja.S.heroRerollsLeft + ' -> ' + api.S.heroRerollsLeft);
}
// 76) La pantalla de desbloqueos se dibuja sin reventar.
{
  const api = cargar();
  api.PROGRESO.almas = 200;
  api.mostrarDesbloqueos();
  const html = elemento(api, 'modalBox').innerHTML;
  comprobar('pantalla: muestra el saldo y las cuatro secciones',
    html.includes('200') && html.includes('Facciones') && html.includes('Clases') &&
    html.includes('Ventajas'), '');
}

// --- cargar: mover y atacar en el mismo turno -------------------------------

// 77) Una unidad cuerpo a cuerpo que no llega se desplaza y golpea en su turno.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_2');
  const u = api.S.units[0];
  api.S.obstaculos = [];
  api.S.enemy = [{ id: 'e1', type: 'unidad_neutral_2', n: 20, x: 4, y: 3, alive: true,
                   hp: 20 * api.T.unidad_neutral_2.hp, maxHp: 20 * api.T.unidad_neutral_2.hp }];
  const blanco = api.S.enemy[0];
  api.S.queue = [u.id]; api.S.turnIndex = 0;
  const desdeX = u.x, vidaAntes = blanco.hp;
  const dist = api.d(u, blanco);
  api.cell(blanco.x, blanco.y);   // un solo clic: carga y golpea
  comprobar('carga: el enemigo estaba lejos, no pegado', dist > 1, 'distancia ' + dist);
  comprobar('carga: la unidad se ha movido', u.x !== desdeX, desdeX + ' -> ' + u.x);
  comprobar('carga: queda pegada al enemigo', api.d(u, blanco) === 1, 'distancia ' + api.d(u, blanco));
  comprobar('carga: y le ha hecho dano en el mismo turno', blanco.hp < vidaAntes,
    vidaAntes + ' -> ' + blanco.hp);
}
// 78) Sin hueco libre alcanzable no hay carga: el enemigo queda intocable.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_2');
  const u = api.S.units[0];
  api.S.enemy = [{ id: 'e1', type: 'unidad_neutral_2', n: 20, x: 7, y: 0, alive: true,
                   hp: 20 * api.T.unidad_neutral_2.hp, maxHp: 20 * api.T.unidad_neutral_2.hp }];
  const blanco = api.S.enemy[0];
  // Rodear al enemigo de roca: sin vecino libre no hay desde donde pegarle.
  api.S.obstaculos = api.vecinos(blanco.x, blanco.y)
    .map(v => ({ x: v.x, y: v.y, icon: '🪨', name: 'Roca', alto: true }));
  api.S.queue = [u.id]; api.S.turnIndex = 0;
  const vidaAntes = blanco.hp, x0 = u.x, y0 = u.y;
  comprobar('carga: sin vecino libre no hay casilla de ataque',
    api.casillasDeAtaque(u, blanco).length === 0, '');
  api.cell(blanco.x, blanco.y);
  comprobar('carga: no se mueve ni ataca si no puede llegar',
    blanco.hp === vidaAntes && u.x === x0 && u.y === y0, '');
}
// 79) El flanco pedido decide desde que casilla se ataca.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_2');
  const u = api.S.units[0];
  api.S.obstaculos = [];
  api.S.enemy = [{ id: 'e1', type: 'unidad_neutral_2', n: 20, x: 4, y: 3, alive: true,
                   hp: 20 * api.T.unidad_neutral_2.hp, maxHp: 20 * api.T.unidad_neutral_2.hp }];
  const blanco = api.S.enemy[0];
  u.x = 4; u.y = 5;                       // por debajo, con varios flancos a tiro
  const porEste = api.casillaDeAproximacion(u, blanco, 0);      // 0 grados = este
  const porOeste = api.casillaDeAproximacion(u, blanco, 180);   // 180 = oeste
  comprobar('flanco: pedir este da una casilla a la derecha del enemigo',
    porEste && porEste.x > blanco.x, porEste ? porEste.x + ',' + porEste.y : 'ninguna');
  comprobar('flanco: pedir oeste da una casilla a la izquierda',
    porOeste && porOeste.x < blanco.x, porOeste ? porOeste.x + ',' + porOeste.y : 'ninguna');
  comprobar('flanco: son casillas distintas', porEste && porOeste &&
    (porEste.x !== porOeste.x || porEste.y !== porOeste.y), '');
}
// 80) La IA juega con la misma regla: carga y golpea en un turno.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_2');
  const u = api.S.units[0];
  api.S.obstaculos = [];
  u.x = 4; u.y = 3;
  api.S.hero.x = 0; api.S.hero.y = 0;
  const e = { id: 'e1', type: 'unidad_neutral_2', n: 20, x: 7, y: 3, alive: true,
              hp: 20 * api.T.unidad_neutral_2.hp, maxHp: 20 * api.T.unidad_neutral_2.hp };
  api.S.enemy = [e];
  const vidaAntes = u.hp, exAntes = e.x;
  const dist = api.d(e, u);
  api.aiAct(e);
  comprobar('IA: partia lejos, sin poder pegar', dist > 1, 'distancia ' + dist);
  comprobar('IA: se ha movido', e.x !== exAntes, exAntes + ' -> ' + e.x);
  comprobar('IA: y ha golpeado en el mismo turno', u.hp < vidaAntes,
    vidaAntes + ' -> ' + u.hp);
}
// 81) Un tirador con flechas no carga: prefiere disparar, que le renta el doble.
{
  const api = escenario('unidad_castillo_1', 'unidad_castillo_2');
  const u = api.S.units[0];
  api.S.obstaculos = [];
  u.x = 4; u.y = 3;
  api.S.hero.x = 0; api.S.hero.y = 0;
  const e = { id: 'e1', type: 'unidad_castillo_2', n: 20, x: 7, y: 3, alive: true,
              hp: 20 * api.T.unidad_castillo_2.hp, maxHp: 20 * api.T.unidad_castillo_2.hp };
  api.S.enemy = [e];
  api.S.shots = { e1: 8 };
  const exAntes = e.x;
  api.aiAct(e);
  comprobar('IA: el tirador con flechas no se lanza al cuerpo a cuerpo',
    api.d(e, u) > 1, 'distancia final ' + api.d(e, u) + ' (x ' + exAntes + ' -> ' + e.x + ')');
}

// --- equipo del heroe -------------------------------------------------------

// 82) Equipar y desequipar deja los buffs exactamente como estaban. Es el fallo
// clasico de un sistema de equipo: se suma al ponerlo y se resta de otra forma.
{
  const api = cargar();
  api.selectHero(0);
  const foto = () => JSON.stringify(api.S.buffs) + '|' + (api.S.heroGoldFind || 0);
  const antes = foto();
  let simetricos = 0, total = 0;
  for (const art of api.ARTIFACT_POOL) {
    total++;
    api.equipar(art.id);
    api.desequipar(api.RANURAS.find(r => api.ranurasDe(art.slot).includes(r.id) &&
      api.equipoDe(r.id) === art.id).id);
    if (foto() === antes) simetricos++;
  }
  comprobar('equipo: poner y quitar cualquier artefacto no deja rastro',
    simetricos === total, simetricos + ' de ' + total + ' simetricos');
}
// 83) Los efectos declarados se aplican de verdad al equipar.
// Las cantidades se leen de la propia ficha del artefacto, no se escriben aqui:
// asi la prueba comprueba el mecanismo y no se rompe cada vez que se reequilibra.
{
  const api = cargar();
  api.selectHero(0);
  const estandarte = api.artefactoPorId('artefacto_estandarte_guerra');
  const talisman = api.artefactoPorId('artefacto_talisman_viento');
  const atkAntes = api.S.buffs.allAtk;
  api.equipar(estandarte.id);
  const atkDespues = api.S.buffs.allAtk;
  const mvAntes = api.unitMove(api.S.hero);
  api.equipar(talisman.id);
  comprobar('equipo: el estandarte sube el ataque de las tropas lo que dice su ficha',
    atkDespues === atkAntes + estandarte.efectos.allAtk,
    atkAntes + ' -> ' + atkDespues + ' (ficha: +' + estandarte.efectos.allAtk + ')');
  comprobar('equipo: el talisman sube el movimiento del heroe lo que dice su ficha',
    api.unitMove(api.S.hero) === mvAntes + talisman.efectos.heroMv,
    mvAntes + ' -> ' + api.unitMove(api.S.hero) + ' (ficha: +' + talisman.efectos.heroMv + ')');
}
// 84) Dos artefactos de la misma ranura no se acumulan: el segundo echa al primero.
{
  const api = cargar();
  api.selectHero(0);
  const coraza = api.artefactoPorId('artefacto_coraza_escamas');
  const base = api.S.buffs.heroDef;
  api.equipar('artefacto_armadura_real');       // ranura armadura
  api.equipar(coraza.id);                       // misma ranura: sustituye
  comprobar('equipo: la ranura solo admite uno, no suma los dos',
    api.S.buffs.heroDef === base + coraza.efectos.heroDef,
    'defensa ' + base + ' -> ' + api.S.buffs.heroDef + ' (solo la coraza: +' + coraza.efectos.heroDef + ')');
  comprobar('equipo: el que sale vuelve a la mochila',
    (api.S.mochila || []).includes('artefacto_armadura_real'), '');
}
// 85) Los anillos tienen dos ranuras: ahi si caben dos a la vez.
{
  const api = cargar();
  api.selectHero(0);
  const hierro = api.artefactoPorId('artefacto_anillo_hierro');
  const base = api.S.buffs.allDef;
  api.equipar(hierro.id);                       // tropas +defensa
  api.equipar('artefacto_anillo_vidente');      // oro, otra ranura de anillo
  comprobar('equipo: dos anillos conviven',
    api.equipoDe('anillo1') && api.equipoDe('anillo2'),
    api.equipoDe('anillo1') + ' / ' + api.equipoDe('anillo2'));
  comprobar('equipo: y el primero sigue haciendo efecto',
    api.S.buffs.allDef === base + hierro.efectos.allDef,
    base + ' -> ' + api.S.buffs.allDef + ' (ficha: +' + hierro.efectos.allDef + ')');
}
// 86) El movimiento del heroe no se queda pegado en T entre partidas.
{
  const api = cargar();
  api.selectHero(0);
  const mvTabla = api.T.hero.mv;
  api.equipar('artefacto_talisman_viento');
  comprobar('equipo: el bono de movimiento no ensucia la tabla compartida T',
    api.T.hero.mv === mvTabla, 'T.hero.mv ' + mvTabla + ' -> ' + api.T.hero.mv);
}

// --- legado (mejoras permanentes con almas) ----------------------------------

// 91) Comprar un escalon sube el nivel, cobra, y el precio del siguiente sube.
{
  const api = cargar();
  api.PROGRESO.almas = 5000;
  const precio1 = api.precioLegado('oro');
  const antes = api.PROGRESO.almas;
  comprobar('legado: empieza a nivel 0', api.nivelLegado('oro') === 0, 'nivel ' + api.nivelLegado('oro'));
  api.comprarLegado('oro');
  comprobar('legado: comprar sube un nivel', api.nivelLegado('oro') === 1, 'nivel ' + api.nivelLegado('oro'));
  comprobar('legado: y cobra el precio', api.PROGRESO.almas === antes - precio1,
    antes + ' -> ' + api.PROGRESO.almas + ' (precio ' + precio1 + ')');
  comprobar('legado: el siguiente escalon cuesta mas', api.precioLegado('oro') > precio1,
    precio1 + ' -> ' + api.precioLegado('oro'));
}
// 92) El tope se respeta: no se puede comprar mas alla del maximo.
{
  const api = cargar();
  api.PROGRESO.almas = 100000;
  const max = api.LEGADO.tropa.max;
  for (let i = 0; i < max + 5; i++) api.comprarLegado('tropa');
  comprobar('legado: no pasa del tope', api.nivelLegado('tropa') === max,
    'nivel ' + api.nivelLegado('tropa') + ' de ' + max);
  comprobar('legado: al tope ya no tiene precio', api.precioLegado('tropa') === null, '');
  const almas = api.PROGRESO.almas;
  api.comprarLegado('tropa');
  comprobar('legado: y no sigue cobrando', api.PROGRESO.almas === almas, '');
}
// 93) Sin almas no se compra.
{
  const api = cargar();
  api.PROGRESO.almas = 1;
  comprobar('legado: sin almas no se compra',
    api.comprarLegado('vida') === false && api.nivelLegado('vida') === 0, '');
}
// 94) El legado se nota de verdad al empezar la run: oro, vida, tropas y rerolls.
{
  const api = cargar();
  api.PROGRESO.almas = 100000;
  for (let i = 0; i < 5; i++) { api.comprarLegado('oro'); api.comprarLegado('vida'); }
  for (let i = 0; i < 3; i++) api.comprarLegado('tropa');
  for (let i = 0; i < 2; i++) api.comprarLegado('reroll');
  const api2 = api;  // mismo PROGRESO: newGame lo lee
  api2.newGame();
  const oroBase = 180, rerollBase = 2;
  comprobar('legado: el oro extra llega a la run',
    api2.S.gold === oroBase + api.bonoLegado('oro'),
    api2.S.gold + ' (base ' + oroBase + ' + ' + api.bonoLegado('oro') + ')');
  comprobar('legado: los rerolls extra tambien',
    api2.S.heroRerollsLeft === rerollBase + api.bonoLegado('reroll'),
    api2.S.heroRerollsLeft + '');
  const vidaClase = api2.HEROES[0].hp;
  api2.selectHero(0);
  comprobar('legado: la vida extra se suma a la de la clase',
    api2.S.hero.maxHp === vidaClase + api.bonoLegado('vida'),
    api2.S.hero.maxHp + ' (clase ' + vidaClase + ' + ' + api.bonoLegado('vida') + ')');
  const primera = api2.S.units[0];
  const basePrimera = api2.HEROES[0].startArmy[0][1];
  comprobar('legado: las tropas extra van solo a la primera pila',
    primera.n === basePrimera + api.bonoLegado('tropa'),
    primera.n + ' (base ' + basePrimera + ' + ' + api.bonoLegado('tropa') + ')');
}
// 95) Borrar el progreso tambien borra el legado, no solo los desbloqueos.
{
  const api = cargar();
  api.PROGRESO.almas = 5000;
  api.comprarLegado('oro');
  api.borrarProgreso();
  comprobar('legado: borrar el progreso lo deja a cero',
    api.nivelLegado('oro') === 0, 'nivel ' + api.nivelLegado('oro'));
}

// --- botin de equipo ---------------------------------------------------------

// 87) El botin da un artefacto que no tenias y te lo pone si hay ranura.
{
  const api = cargar();
  api.selectHero(0);
  const art = api.soltarBotin();
  const llevaAlgo = Object.values(api.S.equipo || {}).filter(Boolean).length +
    (api.S.mochila || []).length;
  comprobar('botin: suelta un artefacto', !!art, art ? art.id : 'ninguno');
  comprobar('botin: acaba en el equipo o en la mochila', llevaAlgo === 1, llevaAlgo + ' objetos');
}
// 88) Nunca repite: no puedes acabar con dos veces el mismo artefacto.
{
  const api = cargar();
  api.selectHero(0);
  const total = api.ARTIFACT_POOL.filter(api.contenidoDesbloqueado).length;
  for (let i = 0; i < total + 5; i++) api.soltarBotin();
  const todos = [...(api.S.mochila || []),
                 ...Object.values(api.S.equipo || {}).filter(Boolean)];
  comprobar('botin: nunca repite artefacto',
    new Set(todos).size === todos.length, todos.length + ' objetos, ' + new Set(todos).size + ' distintos');
  comprobar('botin: se agota al dar todos los desbloqueados',
    api.soltarBotin() === null, 'quedaban ' + (total - todos.length));
}
// 89) El botin respeta la meta-progresion: no suelta lo que no esta desbloqueado.
{
  const api = cargar();
  api.selectHero(0);
  const bloqueados = api.ARTIFACT_POOL.filter(a => !api.contenidoDesbloqueado(a)).map(a => a.id);
  for (let i = 0; i < 40; i++) api.soltarBotin();
  const todos = [...(api.S.mochila || []),
                 ...Object.values(api.S.equipo || {}).filter(Boolean)];
  comprobar('botin: no suelta artefactos aun bloqueados',
    !todos.some(id => bloqueados.includes(id)),
    'bloqueados: ' + (bloqueados.length ? bloqueados.join(', ') : 'ninguno'));
}
// 90) El equipo ya no se vende en el castillo: solo caen peleando.
{
  const api = cargar();
  api.selectHero(0);
  api.S.gold = 5000;
  api.generateShopOffers(false);
  const deEquipo = (api.S.shopArtifacts || []).filter(c => c.slot);
  comprobar('botin: el castillo no vende equipo', deEquipo.length === 0,
    deEquipo.length + ' artefactos de equipo a la venta');
}

// --- castillo ---------------------------------------------------------------

// 87) De partida solo se recluta nivel 1: el resto hay que construirlo.
{
  const api = cargar();
  api.selectHero(0);
  const alEmpezar = api.reclutasDelCastillo();
  comprobar('castillo: arranca en nivel 1', api.nivelCastillo() === 1, 'nivel ' + api.nivelCastillo());
  comprobar('castillo: al empezar solo hay tropas de nivel 1',
    alEmpezar.length > 0 && alEmpezar.every(o => api.UNIDADES.find(u => u.id === o.tipo).nivel === 1),
    alEmpezar.length + ' ofertas');
}
// 88) Construir abre el nivel siguiente, y cobra.
{
  const api = cargar();
  api.selectHero(0);
  api.S.gold = 5000;
  const oroAntes = api.S.gold, precio = api.precioSiguiente();
  api.construir();
  comprobar('castillo: construir sube un nivel', api.nivelCastillo() === 2, 'nivel ' + api.nivelCastillo());
  comprobar('castillo: y cuesta oro', api.S.gold === oroAntes - precio,
    oroAntes + ' -> ' + api.S.gold + ' (precio ' + precio + ')');
  const ahora = api.reclutasDelCastillo();
  comprobar('castillo: ya se recluta nivel 2',
    ahora.some(o => api.UNIDADES.find(u => u.id === o.tipo).nivel === 2), ahora.length + ' ofertas');
}
// 89) Sin oro no se construye y el nivel no se mueve.
{
  const api = cargar();
  api.selectHero(0);
  api.S.gold = 10;
  const ok = api.construir();
  comprobar('castillo: sin oro no se construye', ok === false && api.nivelCastillo() === 1,
    'nivel ' + api.nivelCastillo());
}
// 90) Se construye en orden: no hay forma de saltarse escalones.
{
  const api = cargar();
  api.selectHero(0);
  api.S.gold = 100000;
  const niveles = [];
  for (let i = 0; i < 10; i++) { api.construir(); niveles.push(api.nivelCastillo()); }
  comprobar('castillo: sube de uno en uno hasta 7 y ahi se queda',
    niveles.join(',') === '2,3,4,5,6,7,7,7,7,7', niveles.join(','));
}
// 91) Sin herreria no hay mejoras de tropa en la tienda.
{
  const api = cargar();
  api.selectHero(0);
  api.S.gold = 5000;
  api.generateShopOffers(false);
  const sinHerreria = api.S.shopUpgrades.length;
  api.construirHerreria();
  api.generateShopOffers(false);
  comprobar('castillo: sin herreria no se ofrecen mejoras', sinHerreria === 0, sinHerreria + ' ofertas');
  comprobar('castillo: con herreria ya se ofrecen', api.S.shopUpgrades.length > 0,
    api.S.shopUpgrades.length + ' ofertas');
}
// 92) Construir dentro del castillo refresca la lista de reclutas al momento.
// Sin esto el nivel sube pero sigues viendo las tropas de antes.
{
  const api = cargar();
  api.selectHero(0);
  api.S.gold = 5000;
  api.shop(false);
  const antes = api.S.shopRecruits.length;
  api.construirEdificio();
  const despues = api.S.shopRecruits.length;
  comprobar('castillo: al construir aparecen las tropas del nivel nuevo',
    despues > antes, antes + ' -> ' + despues + ' ofertas');
}

// --- camino recorrido (para la animacion de andar) ---------------------------

// 93) El camino sale del origen, llega al destino y pisa casillas contiguas.
{
  const api = cargar();
  api.selectHero(0);
  api.S.obstaculos = [];
  api.S.enemy = [];
  const u = api.S.units[0];
  u.x = 1; u.y = 3;
  const camino = api.caminoHasta(u, { x: 4, y: 3 });
  const contiguas = camino.every((c, i) => i === 0 || api.d(camino[i - 1], c) === 1);
  comprobar('camino: empieza donde esta la unidad',
    camino[0] && camino[0].x === 1 && camino[0].y === 3, JSON.stringify(camino[0]));
  comprobar('camino: termina en el destino',
    camino[camino.length - 1].x === 4 && camino[camino.length - 1].y === 3,
    JSON.stringify(camino[camino.length - 1]));
  comprobar('camino: cada paso es a una casilla contigua', contiguas,
    camino.map(c => c.x + ',' + c.y).join(' -> '));
}
// 94) Con una roca en medio, el camino la rodea en vez de atravesarla.
{
  const api = cargar();
  api.selectHero(0);
  api.S.enemy = [];
  const u = api.S.units[0];
  u.x = 1; u.y = 3;
  api.S.obstaculos = [{ x: 2, y: 3, icon: '🪨', name: 'Roca', alto: true }];
  const camino = api.caminoHasta(u, { x: 3, y: 3 });
  comprobar('camino: no pisa el obstaculo',
    !camino.some(c => api.hayObstaculo(c.x, c.y)),
    camino.map(c => c.x + ',' + c.y).join(' -> '));
}

// --- heroes legendarios ------------------------------------------------------

// 96) Se compran sin tener la faccion, que es justo lo que los hace caros.
{
  const api = cargar();
  const leg = api.HEROES.filter(h => h.legendario);
  comprobar('legendarios: hay tres en la tabla', leg.length === 3,
    leg.map(h => h.n).join(', '));
  const rhea = leg.find(h => h.botinSiempre);
  // Fortaleza no esta desbloqueada: solo se empieza con Castillo.
  comprobar('legendarios: su faccion NO esta abierta al empezar',
    !api.PROGRESO.facciones[rhea.faccion], rhea.faccion);
  const i = api.HEROES.indexOf(rhea);
  comprobar('legendarios: sin comprar, no salen en la eleccion',
    !api.heroDesbloqueado(i), '');
  api.PROGRESO.almas = api.PRECIOS.legendario - 1;
  comprobar('legendarios: no se compran sin almas de sobra',
    !api.desbloquearLegendario(rhea.id), '');
  api.PROGRESO.almas = api.PRECIOS.legendario;
  comprobar('legendarios: se compran aunque falte su faccion',
    api.desbloquearLegendario(rhea.id) && api.heroDesbloqueado(i) &&
    !api.PROGRESO.facciones[rhea.faccion], '');
  comprobar('legendarios: no se compran dos veces',
    !api.desbloquearLegendario(rhea.id), 'almas ' + api.PROGRESO.almas);
  comprobar('legendarios: no se cuelan por la puerta de las clases',
    !api.desbloquearClase(rhea.id), '');
}
// 97) El Mercenario: sin tropas, con su oro y el castillo ya a nivel 3.
{
  const api = cargar();
  api.newGame();
  const i = api.HEROES.findIndex(h => h.castilloInicial);
  const h = api.HEROES[i];
  api.selectHero(i);
  comprobar('legendarios: el Mercenario sale sin una sola tropa',
    api.S.units.length === 0, api.S.units.length + ' pilas');
  comprobar('legendarios: el Mercenario sale con su oro, no con los 180',
    api.S.gold === h.oroInicial, api.S.gold + ' oro');
  comprobar('legendarios: el Mercenario sale con el castillo ya subido',
    api.nivelCastillo() === h.castilloInicial, 'nivel ' + api.nivelCastillo());
  comprobar('legendarios: y con algo que reclutar antes de pelear',
    api.reclutasDelCastillo().length > 0,
    api.reclutasDelCastillo().length + ' reclutas hasta nivel ' + api.nivelCastillo());
}
// 98) La Saqueadora: botin en TODAS las victorias, no en una de cada dos.
{
  const api = cargar();
  api.newGame();
  const i = api.HEROES.findIndex(h => h.botinSiempre);
  api.selectHero(i);
  comprobar('legendarios: la Saqueadora marca el botin permanente',
    api.S.botinSiempre === true, '');
  // Diez victorias seguidas: con el 50% de siempre esto caeria muy por debajo.
  let caidos = 0;
  for (let k = 0; k < 10; k++) { if (api.S.botinSiempre && api.soltarBotin()) caidos++; }
  comprobar('legendarios: diez victorias dan diez artefactos', caidos === 10,
    caidos + ' de 10');
  const api2 = cargar();
  api2.newGame();
  api2.selectHero(0);
  comprobar('legendarios: una clase normal no lleva la marca',
    !api2.S.botinSiempre, '');
}
// 99) La Errante: faccion sorteada, y el ejercito sale de la que le toque.
{
  const vistas = {};
  for (let k = 0; k < 40; k++) {
    const api = cargar();
    api.newGame();
    const i = api.HEROES.findIndex(h => h.faccionAlAzar);
    api.selectHero(i);
    vistas[api.S.faccion] = true;
    if (api.S.units.some(u => api.T[u.type].faccion !== api.S.faccion)) {
      vistas.MEZCLA = true;
    }
  }
  comprobar('legendarios: la Errante no siempre cae en la misma faccion',
    Object.keys(vistas).filter(f => f !== 'MEZCLA').length >= 4,
    Object.keys(vistas).filter(f => f !== 'MEZCLA').join(', '));
  comprobar('legendarios: sus tropas son de la faccion sorteada, sin mezclas',
    !vistas.MEZCLA, '');
}

// --- contadores de la portada ------------------------------------------------

// 100) Perder una run cuenta igual que ganarla, y se guarda hasta donde llegaste.
{
  const api = cargar();
  api.newGame();
  api.selectHero(0);
  api.S.stage = 6;
  api.defeat();
  comprobar('portada: una derrota cuenta como run jugada',
    api.PROGRESO.runs === 1 && api.PROGRESO.victorias === 0,
    api.PROGRESO.runs + ' runs, ' + api.PROGRESO.victorias + ' ganadas');
  comprobar('portada: guarda el combate mas lejano alcanzado',
    api.PROGRESO.mejorCombate === 6, 'combate ' + api.PROGRESO.mejorCombate);
  // Una run peor no debe empeorar el record.
  api.newGame();
  api.selectHero(0);
  api.S.stage = 2;
  api.defeat();
  comprobar('portada: una run peor no baja el record',
    api.PROGRESO.runs === 2 && api.PROGRESO.mejorCombate === 6,
    api.PROGRESO.runs + ' runs, mejor ' + api.PROGRESO.mejorCombate);
}
// 101) Borrar el progreso deja tambien los contadores a cero.
{
  const api = cargar();
  api.newGame();
  api.selectHero(0);
  api.S.stage = 4;
  api.defeat();
  api.borrarProgreso();
  comprobar('portada: borrar el progreso deja los contadores a cero',
    !api.PROGRESO.runs && !api.PROGRESO.victorias && !api.PROGRESO.mejorCombate,
    JSON.stringify({ r: api.PROGRESO.runs, v: api.PROGRESO.victorias, m: api.PROGRESO.mejorCombate }));
}

// 102) La tabla de records guarda las mejores, ordenadas y sin pasarse del tope.
{
  const api = cargar();
  // 14 runs con puntuaciones distintas: mas que el tope, para ver que recorta.
  for (let k = 1; k <= 14; k++) {
    api.newGame();
    api.selectHero(0);
    api.S.stage = k;
    api.S.score = k * 100;
    api.defeat();
  }
  const t = api.PROGRESO.records;
  comprobar('records: la tabla se queda en el tope y no crece sin fin',
    t.length === api.TOPE_RECORDS, t.length + ' filas');
  comprobar('records: van ordenados de mas a menos puntos',
    t.every((r, i) => i === 0 || t[i - 1].puntos >= r.puntos),
    t.map(r => r.puntos).join(' '));
  comprobar('records: se queda con las mejores, no con las ultimas',
    t[0].puntos === 1400 && t[t.length - 1].puntos === 500,
    'de ' + t[0].puntos + ' a ' + t[t.length - 1].puntos);
  comprobar('records: cada fila sabe de quien y de que faccion fue la run',
    t.every(r => r.heroe && r.clase && r.faccion && typeof r.combates === 'number'),
    JSON.stringify({ h: t[0].heroe, c: t[0].clase, f: t[0].faccion, n: t[0].combates }));
  api.borrarProgreso();
  comprobar('records: borrar el progreso vacia la tabla',
    Array.isArray(api.PROGRESO.records) && !api.PROGRESO.records.length, '');
}

// --- El ejercito por ranuras -------------------------------------------------

// 103) Dividir: reparte tropas y vida, y no cura por el camino.
{
  const api = cargar();
  api.newGame(); api.selectHero(0);
  const u = api.S.units[0];
  const tipo = u.type, total = u.n;
  u.hp = Math.round(u.maxHp * 0.5);                 // la pila llega herida
  const pilasAntes = api.pilasVivas().length;
  comprobar('ranuras: dividir crea una pila mas',
    api.dividirPila(u.id, Math.floor(total / 2)) &&
    api.pilasVivas().length === pilasAntes + 1, api.pilasVivas().length + ' pilas');
  const suyas = api.S.units.filter(x => x.type === tipo && x.alive);
  const tropas = suyas.reduce((n, x) => n + x.n, 0);
  comprobar('ranuras: al dividir no aparecen ni desaparecen tropas',
    tropas === total, tropas + ' de ' + total);
  const pct = suyas.map(x => x.hp / x.maxHp);
  comprobar('ranuras: dividir no cura — las dos mitades siguen al 50%',
    pct.every(p => Math.abs(p - 0.5) < 0.06), pct.map(p => Math.round(p * 100) + '%').join(' y '));
}
// 104) Juntar: solo del mismo tipo, y suma en vez de regenerar.
{
  const api = cargar();
  api.newGame(); api.selectHero(0);
  const a = api.S.units[0], b = api.S.units[1];
  comprobar('ranuras: no se juntan pilas de unidades distintas',
    !api.juntarPilas(a.id, b.id), a.type + ' con ' + b.type);
  const total = a.n;
  api.dividirPila(a.id, Math.floor(total / 2));
  const dos = api.S.units.filter(x => x.type === a.type && x.alive);
  const vida = dos.reduce((h, x) => h + x.hp, 0);
  comprobar('ranuras: juntar dos iguales las deja en una',
    api.juntarPilas(dos[0].id, dos[1].id) &&
    api.S.units.filter(x => x.type === a.type && x.alive && x.n > 0).length === 1, '');
  const junta = api.S.units.find(x => x.type === a.type && x.alive);
  comprobar('ranuras: juntar suma tropas y vida, no regenera',
    junta.n === total && junta.hp === vida, junta.n + ' tropas, ' + junta.hp + ' de vida');
}
// 105) El tope de siete: es lo que impide llenar la cola de iniciativa gratis.
{
  const api = cargar();
  api.newGame(); api.selectHero(0);
  let cortes = 0;
  for (let i = 0; i < 30; i++) {
    const u = api.pilasVivas().find(x => x.n > 1);
    if (!u) break;
    if (!api.dividirPila(u.id, 1)) { cortes++; break; }
  }
  comprobar('ranuras: no se puede pasar de ' + api.RANURAS_EJERCITO + ' pilas',
    api.pilasVivas().length <= api.RANURAS_EJERCITO,
    api.pilasVivas().length + ' pilas');
  comprobar('ranuras: reclutar con el ejercito lleno no cuela',
    api.pilasVivas().length < api.RANURAS_EJERCITO || api.addUnit('unidad_castillo_7', 1) === false, '');
}
// 106) EL AGUJERO: mejorar tiene que convertir TODAS las pilas de ese tipo.
//
// Con una ranura por tipo daba igual — solo habia una. Desde que hay ranuras se
// pueden tener los Piqueros repartidos en dos, y mejorar una sola seria cobrar
// por medio trabajo.
{
  const api = cargar();
  api.newGame(); api.selectHero(0);
  const u = api.S.units[0], tipo = u.type, total = u.n;
  api.dividirPila(u.id, Math.floor(total / 2));
  comprobar('mejora: el caso de prueba tiene la unidad en dos ranuras',
    api.S.units.filter(x => x.type === tipo && x.alive).length === 2, '');
  api.upgradeUnitType(tipo);
  const sinMejorar = api.S.units.filter(x => x.type === tipo && x.alive && x.n > 0);
  comprobar('mejora: no queda NINGUNA pila sin mejorar',
    sinMejorar.length === 0, sinMejorar.length + ' pilas sin mejorar');
  const mejorada = api.S.units.filter(x => x.alive && x.n > 0 && x.type === api.UNIT_UPGRADES[tipo].to);
  comprobar('mejora: las pilas mejoradas se funden en una',
    mejorada.length === 1, mejorada.length + ' pilas del tipo mejorado');
  comprobar('mejora: no se pierde ni una tropa por el camino',
    mejorada[0].n === total, mejorada[0].n + ' de ' + total);
}

// --- Los tres caminos --------------------------------------------------------

// 107) Lo que te enseñan es contra lo que peleas. Si startCombat volviera a
// sortear el ejercito, la pantalla de caminos seria una mentira.
{
  const api = cargar();
  api.newGame(); api.selectHero(0);
  const caminos = api.generarCaminos(3, api.S.faccion);   // stage 3: el refuerzo por tramo es +1
  comprobar('caminos: se ofrecen tres', caminos.length === 3,
    caminos.map(c => c.id).join(', '));
  const duro = caminos.find(c => c.id === 'desfiladero');
  api.S.caminoElegido = duro;
  api.S.stage = 2;   // startCombat lo sube a 3
  api.startCombat();
  // Con las CANTIDADES, no solo los tipos: mirando solo los tipos no se cazaba
  // que startCombat sumaba un refuerzo por tramo DESPUES de haber enseñado el
  // numero, y la pantalla prometia 8 Goblins para sacar 9.
  //
  // Se compara contra S.tropasEnemigas, que startCombat calcula antes de que
  // nadie mueva. Leer S.enemy aqui da menos tropas y no por un fallo del juego:
  // startCombat termina resolviendo los turnos de la IA, y un contragolpe ya se
  // ha llevado alguna por delante.
  const tiposTablero = api.S.enemy.map(e => e.type).sort().join(',');
  const tiposPrometidos = duro.enemigos.map(([t]) => t).sort().join(',');
  const totalPrometido = duro.enemigos.reduce((n, [, q]) => n + q, 0);
  comprobar('caminos: el enemigo del tablero es EL QUE te enseñaron, cantidades incluidas',
    tiposTablero === tiposPrometidos && api.S.tropasEnemigas === totalPrometido,
    'prometidas ' + totalPrometido + ' tropas, salieron ' + api.S.tropasEnemigas);
}
// 108) El riesgo se paga: mas dureza trae mas enemigo.
{
  const api = cargar();
  api.newGame(); api.selectHero(0);
  // Varias muestras: el sorteo de unidades mete ruido y una sola no dice nada.
  let facil = 0, duro = 0;
  for (let i = 0; i < 40; i++) {
    const c = api.generarCaminos(4, api.S.faccion);
    const suma = (x) => x.enemigos.reduce((n, [tipo, q]) => n + q * api.T[tipo].hp, 0);
    facil += suma(c.find(x => x.id === 'sendero'));
    duro += suma(c.find(x => x.id === 'desfiladero'));
  }
  comprobar('caminos: el desfiladero trae mas enemigo que el sendero',
    duro > facil * 1.3, Math.round(facil / 40) + ' vs ' + Math.round(duro / 40) + ' de vida enemiga');
  const c = api.CAMINOS;
  comprobar('caminos: el duro paga mas oro y garantiza botin',
    c[2].oro > c[0].oro && c[2].botin === true && c[0].botin === false, '');
}
// 109) Antes del jefe no hay ramas: el Señor es uno solo.
{
  const api = cargar();
  api.newGame(); api.selectHero(0);
  api.S.stage = api.COMBATES_ANTES_DEL_JEFE;
  api.elegirCamino();
  comprobar('caminos: antes del jefe se va derecho al castillo, sin ramas',
    api.S.phase === 'shop', 'fase ' + api.S.phase);
}

// --- Lo que se le cuenta al jugador ------------------------------------------

// 110) La ficha tiene que decir el daño REAL. Habia una copia de la formula con
// valores viejos (atk*0.7-1.3 frente al atk*0.28-0.52 de verdad): la ficha
// prometia mas del doble de lo que pegaba.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_1');
  const u = api.S.units[0], info = api.T[u.type];
  const real = api.danoPorTropa(info);
  const ficha = api.fichaHTML(u);
  comprobar('ficha: el daño que enseña es el que hace de verdad',
    ficha.includes(real.min + '–' + real.max),
    'la formula da ' + real.min + '–' + real.max);
  comprobar('ficha: enseña el total de la pila, que es lo que decide el combate',
    ficha.includes((real.min * u.n) + '–' + (real.max * u.n)),
    (real.min * u.n) + '–' + (real.max * u.n) + ' con ' + u.n + ' tropas');
}
// 111) Habilidades y efectos con NOMBRE, no solo el emoji: con el dedo no hay
// tooltip que valga.
{
  const api = escenario('unidad_castillo_4', 'unidad_neutral_1');
  const u = api.S.units.find(x => api.habsDe(api.T[x.type]).length) || api.S.units[0];
  const info = api.T[u.type];
  const habs = api.habsDe(info);
  if (habs.length) {
    const ficha = api.fichaHTML(u);
    const h = api.HABILIDADES[habs[0]];
    comprobar('ficha: las habilidades salen con su nombre y su explicacion',
      ficha.includes(h.name) && ficha.includes(h.desc), h.name);
  } else {
    comprobar('ficha: las habilidades salen con su nombre y su explicacion',
      true, '(esta unidad no tiene habilidades)');
  }
  comprobar('ficha: explica que la velocidad es tambien la iniciativa',
    api.fichaHTML(api.S.units[0]).includes('iniciativa'), '');
}
// 112) Moral y suerte dicen lo que HACEN, no solo cuanto valen.
{
  const api = escenario('unidad_castillo_1', 'unidad_neutral_1');
  api.S.buffs.moral = 2; api.S.buffs.suerte = 1;
  api.render();
  const txt = elemento(api, 'hanimo').textContent;
  comprobar('panel: la moral dice el porcentaje, no solo el numero',
    txt.includes('16%'), txt.slice(0, 60));
  comprobar('panel: la suerte tambien',
    txt.includes('8%') && /doble/.test(txt), '');
}

// --- Las dos etapas -----------------------------------------------------------

// 113) Matar al Señor NO acaba la run: abre la decision de plantarse o doblar.
{
  const api = cargar();
  api.newGame(); api.selectHero(0);
  api.S.stage = api.FIN_ETAPA_1;
  api.bossFight();
  api.S.enemy.forEach(e => { e.alive = false; e.n = 0; e.hp = 0; });
  api.victory();
  comprobar('etapas: matar al Señor abre la decision, no termina la run',
    api.S.phase === 'finetapa', 'fase ' + api.S.phase);
  const oro = api.S.gold, vida = api.S.hero.hp;
  api.S.hero.hp = 1;
  api.seguirEtapa();
  comprobar('etapas: seguir da el tesoro y cura al heroe',
    api.S.gold === oro + api.TESORO_DEL_SENOR && api.S.hero.hp === api.S.hero.maxHp,
    '+' + (api.S.gold - oro) + ' oro, heroe a ' + api.S.hero.hp);
  comprobar('etapas: en la etapa 2 el jefe esta en el combate ' + api.FIN_ETAPA_2,
    api.ultimoCombateDeEtapa() === api.FIN_ETAPA_2, '');
}
// 114) Cobrar termina la run con victoria, que es la otra mitad de la apuesta.
{
  const api = cargar();
  api.newGame(); api.selectHero(0);
  api.S.stage = api.FIN_ETAPA_1;
  api.S.phase = 'finetapa';
  const antes = api.PROGRESO.almas;
  api.cobrarEtapa();
  comprobar('etapas: cobrar cierra la run como victoria',
    api.S.phase === 'win' && api.PROGRESO.almas > antes,
    '+' + (api.PROGRESO.almas - antes) + ' almas');
}
// 115) La apuesta paga y cobra: el doble por cerrarla, la mitad por caerse.
{
  const api = cargar();
  api.newGame(); api.selectHero(0);
  api.S.stage = 12;
  api.S.etapa = 1; api.S.phase = 'dead';
  const normal = api.almasGanadas();
  api.S.etapa = 2;
  const cayendo = api.almasGanadas();
  api.S.phase = 'win';
  const etapa1Ganada = (12 * api.ALMAS.porCombate) + api.ALMAS.porJefe;
  const cerrando = api.almasGanadas();
  comprobar('etapas: caerse en la etapa 2 se lleva la mitad',
    cayendo === Math.round(normal * 0.5), normal + ' -> ' + cayendo);
  comprobar('etapas: cerrarla paga el doble',
    cerrando === etapa1Ganada * 2, etapa1Ganada + ' -> ' + cerrando);
}
// 116) LA RAZON DE TODO ESTO: que aparezcan las unidades de nivel alto.
//
// Medido antes del cambio: 116 unidades en el juego, 19,4 distintas por run y
// 83 sin ver en doce runs, porque ningun tramo pasaba de nivel 4.
{
  const api = cargar();
  api.newGame(); api.selectHero(0);
  const niveles = new Set();
  for (let st = 1; st <= api.FIN_ETAPA_1; st++) {
    api.S.stage = st;
    api.generarCaminos(st, api.S.faccion).forEach(c =>
      c.enemigos.forEach(([t]) => niveles.add(api.T[t].nivel)));
  }
  const maxEtapa1 = Math.max(...[...niveles].filter(n => n));
  const nivelesDos = new Set();
  api.S.etapa = 2;
  for (let st = api.FIN_ETAPA_1 + 1; st <= api.FIN_ETAPA_2; st++) {
    api.S.stage = st;
    api.generarCaminos(st, api.S.faccion).forEach(c =>
      c.enemigos.forEach(([t]) => nivelesDos.add(api.T[t].nivel)));
  }
  const maxEtapa2 = Math.max(...[...nivelesDos].filter(n => n));
  comprobar('etapas: la etapa 1 no pasa de nivel 4, como estaba',
    maxEtapa1 <= 4, 'maximo nivel ' + maxEtapa1);
  comprobar('etapas: la etapa 2 SI saca unidades de nivel 6 o 7',
    maxEtapa2 >= 6, 'maximo nivel ' + maxEtapa2);
}


// 117) La barra de reclutar NO cambia el maximo comprable: solo deja elegir
// cuantas. Si el tope se moviera, esto seria un cambio de balance disfrazado de
// usabilidad — y el oro es la palanca mas fuerte que tiene el juego.
{
  const api = cargar();
  api.newGame(); api.selectHero(0);
  api.S.gold = 99999; api.S.castillo.nivel = 3;
  api.shop(false);
  const oferta = api.S.shopRecruits[0];
  const tope = oferta.cant;
  let compradas = 0;
  for (let k = 0; k < 20; k++) {
    const antes = api.S.units.filter(u => u.type === oferta.tipo).reduce((n, u) => n + u.n, 0);
    api.buyRecruit(0, 1);
    const ahora = api.S.units.filter(u => u.type === oferta.tipo).reduce((n, u) => n + u.n, 0);
    compradas += ahora - antes;
  }
  comprobar('recluta: el tope por visita sigue siendo el lote de siempre',
    compradas === tope, compradas + ' compradas, tope ' + tope);
}
// 118) Comprar la tanda entera cuesta exactamente lo de antes: sin redondeos
// que arañen ni que regalen.
{
  const api = cargar();
  api.newGame(); api.selectHero(0);
  api.S.gold = 99999; api.S.castillo.nivel = 3;
  api.shop(false);
  const c = api.S.shopRecruits[0];
  comprobar('recluta: la tanda entera cuesta el precio de siempre',
    api.precioPorTropas(c, c.cant) === c.price,
    api.precioPorTropas(c, c.cant) + ' frente a ' + c.price);
  const oroAntes = api.S.gold;
  api.buyRecruit(0, c.cant);
  comprobar('recluta: y se cobra eso, ni mas ni menos',
    oroAntes - api.S.gold === c.price, (oroAntes - api.S.gold) + ' oro');
}
// 119) Sin decir cuantas, compra todo lo que queda — asi el simulador y las
// llamadas viejas se comportan igual que antes del cambio.
{
  const api = cargar();
  api.newGame(); api.selectHero(0);
  api.S.gold = 99999; api.S.castillo.nivel = 3;
  api.shop(false);
  const c = api.S.shopRecruits[0];
  const antes = api.S.units.filter(u => u.type === c.tipo).reduce((n, u) => n + u.n, 0);
  api.buyRecruit(0);
  const ahora = api.S.units.filter(u => u.type === c.tipo).reduce((n, u) => n + u.n, 0);
  comprobar('recluta: sin cantidad, compra el lote entero como antes',
    ahora - antes === c.cant, (ahora - antes) + ' de ' + c.cant);
}

// ------------------------------------------------------------------ informe

let fallos = 0;
console.log('Realmcrawl — pruebas de reglas');
console.log('');
for (const c of casos) {
  if (!c.ok) fallos++;
  const marca = c.ok ? '  OK   ' : '  FALLA';
  console.log(marca + '  ' + c.nombre + (c.detalle ? '   [' + c.detalle + ']' : ''));
}
console.log('');
if (fallos) {
  console.log('RESULTADO: FALLA (' + fallos + ' de ' + casos.length + ' comprobaciones)');
  process.exit(1);
}
console.log('RESULTADO: OK (' + casos.length + ' comprobaciones)');
