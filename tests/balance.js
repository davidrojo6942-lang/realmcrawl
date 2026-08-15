#!/usr/bin/env node
'use strict';

// Tasa de victoria por clase y por faccion.
//
// tests/sim.js dice si el juego revienta; esto dice si alguna faccion es una
// trampa. El objetivo no es que todas ganen igual, sino que ninguna quede
// fuera de rango: el bot del simulador juega peor que una persona, asi que
// estas cifras son una comparacion entre facciones, no la dificultad real.
//
//   node tests/balance.js                 30 partidas por clase
//   node tests/balance.js --partidas=60   mas muestra, menos ruido
//   node tests/balance.js --faccion=castillo

const { execSync } = require('child_process');
const path = require('path');
const entorno = require('./entorno');

const SIM = path.join(__dirname, 'sim.js');
// Con 60 partidas por clase, la misma configuracion baila unos 10 puntos de
// una semilla a otra, asi que el rango por clase es ancho a proposito: marcar
// como problema una diferencia dentro del ruido lleva a perseguir fantasmas.
// La cifra que de verdad importa es la brecha entre facciones.
const OBJETIVO_MIN = 30;   // por debajo, la clase es una trampa
const OBJETIVO_MAX = 70;   // por encima, no hay partida
const BRECHA_MAX = 15;     // puntos entre la mejor y la peor faccion

function leerArgumentos() {
  const opciones = { partidas: 30, faccion: null, semilla: 1 };
  for (const arg of process.argv.slice(2)) {
    const m = /^--([a-z]+)(?:=(.*))?$/.exec(arg);
    if (!m) { console.error('Argumento no reconocido: ' + arg); process.exit(2); }
    if (m[1] === 'partidas') opciones.partidas = Math.max(1, parseInt(m[2], 10) || 30);
    else if (m[1] === 'faccion') opciones.faccion = m[2];
    // Otra semilla juega otras partidas: sirve para distinguir un ajuste real
    // del ruido de muestreo.
    else if (m[1] === 'semilla') opciones.semilla = parseInt(m[2], 10) || 1;
    else { console.error('Opcion desconocida: --' + m[1]); process.exit(2); }
  }
  return opciones;
}

function medirClase(indice, partidas, semilla) {
  let salida = '';
  try {
    salida = execSync('node "' + SIM + '" --heroe=' + indice + ' --partidas=' + partidas +
      ' --semilla=' + semilla + ' --detalle', { encoding: 'utf8' });
  } catch (e) { salida = e.stdout || ''; }
  const victorias = parseInt((salida.match(/victorias: (\d+)/) || [])[1], 10) || 0;
  const errores = parseInt((salida.match(/errores: (\d+)/) || [])[1], 10) || 0;
  // Ojo: la cabecera "1 heroes x 30 partidas" tambien empieza por el indice.
  const fila = salida.split('\n')
    .find(l => l.startsWith(indice + ' ') && !/heroes/.test(l)) || '';
  const medio = parseFloat((fila.match(/([\d.]+)\s*$/) || [])[1]) || 0;
  return { victorias, errores, medio };
}

function main() {
  const opciones = leerArgumentos();
  const api = entorno.cargarJuego(entorno.leerCodigo(), entorno.generadorAleatorio(1),
    ['HEROES', 'FACCIONES', 'faccionesJugables']);

  const clases = api.HEROES
    .map((h, i) => ({ i, cls: h.cls, nombre: h.n, faccion: h.faccion, legendario: !!h.legendario }))
    .filter(c => c.faccion !== 'prov')                       // el contenido provisional no se mide
    .filter(c => !opciones.faccion || c.faccion === opciones.faccion);

  if (!clases.length) { console.error('Ninguna clase que medir.'); process.exit(2); }

  console.log('Realmcrawl — balance por faccion (' + opciones.partidas +
    ' partidas por clase, semilla ' + opciones.semilla + ')');
  console.log('');
  console.log('faccion'.padEnd(13) + 'clase'.padEnd(24) + 'victorias'.padEnd(11) + '  %   combate medio');
  console.log('-'.repeat(70));

  const porFaccion = new Map();
  let avisos = 0, erroresTotales = 0;

  for (const c of clases) {
    const r = medirClase(c.i, opciones.partidas, opciones.semilla);
    const pct = Math.round(100 * r.victorias / opciones.partidas);
    const fuera = pct < OBJETIVO_MIN || pct > OBJETIVO_MAX;
    if (fuera) avisos++;
    erroresTotales += r.errores;
    // Los legendarios no entran en la media de su faccion: no son clases de
    // ella (comparten facha y tropas, pero se compran aparte y rompen reglas de
    // la run). Meterlos falsearia la brecha entre facciones.
    if (!c.legendario) {
      if (!porFaccion.has(c.faccion)) porFaccion.set(c.faccion, { v: 0, n: 0 });
      const acc = porFaccion.get(c.faccion);
      acc.v += r.victorias; acc.n += opciones.partidas;
    }
    console.log(
      (c.legendario ? '★ ' + c.faccion : c.faccion).padEnd(13) + c.cls.padEnd(24) +
      (r.victorias + '/' + opciones.partidas).padEnd(11) +
      String(pct).padStart(3) + '   ' + r.medio.toFixed(1) +
      (fuera ? '   <-- fuera de rango' : '') +
      (r.errores ? '   ERRORES: ' + r.errores : '')
    );
  }

  console.log('');
  console.log('resumen por faccion:');
  const pcts = [];
  for (const [faccion, acc] of porFaccion) {
    const pct = Math.round(100 * acc.v / acc.n);
    pcts.push(pct);
    console.log('  ' + (api.FACCIONES[faccion] ? api.FACCIONES[faccion].name : faccion).padEnd(16) +
      String(pct).padStart(3) + '%   (' + acc.v + '/' + acc.n + ')');
  }
  const brecha = pcts.length > 1 ? Math.max(...pcts) - Math.min(...pcts) : 0;
  console.log('  brecha entre facciones: ' + brecha + ' puntos');
  console.log('');

  if (erroresTotales) {
    console.log('RESULTADO: HAY ERRORES DE SIMULACION (' + erroresTotales + '), el balance no es fiable');
    process.exit(1);
  }
  const problemas = [];
  if (avisos) problemas.push(avisos + ' clase(s) fuera del rango ' + OBJETIVO_MIN + '-' + OBJETIVO_MAX + '%');
  if (brecha > BRECHA_MAX) problemas.push('brecha de ' + brecha + ' puntos entre facciones (max ' + BRECHA_MAX + ')');
  if (problemas.length) {
    console.log('RESULTADO: ' + problemas.join(' y '));
    process.exit(1);
  }
  console.log('RESULTADO: OK, todas las clases dentro del rango y ' + brecha + ' puntos de brecha');
}

main();
