#!/usr/bin/env node
'use strict';

// Mide cuanta ventaja da el legado comprado al maximo.
//
// El resto de mediciones (balance, sim) juegan siempre con progreso vacio, o
// sea la primera partida de alguien. Pero el legado es potencia permanente y
// acumulable: sin medir el otro extremo no se sabe si un veterano tiene el
// juego regalado. Esto juega la misma tanda dos veces, con el legado a cero y
// al maximo, y compara.
//
//   node tests/legado.js

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const SIM = path.join(__dirname, 'sim.js');
const RUTA_ESTADO = path.join(__dirname, '..', 'js', 'estado.js');

function tanda(etiqueta) {
  let salida;
  try {
    salida = execSync('node "' + SIM + '" --partidas=6', { encoding: 'utf8' });
  } catch (e) { salida = e.stdout || ''; }
  const m = /victorias:\s*(\d+)\s+derrotas:\s*(\d+)/.exec(salida);
  if (!m) { console.error('No se pudo leer la salida del simulador'); process.exit(2); }
  const v = +m[1], d = +m[2];
  const pct = Math.round(100 * v / (v + d));
  console.log('  ' + etiqueta.padEnd(22) + v + '/' + (v + d) + '   ' + pct + '%');
  return pct;
}

// El simulador arranca con progreso vacio. Para medir el otro extremo se
// inyecta el legado al maximo en newGame(), se mide, y se deja el archivo como
// estaba: no se toca el juego de verdad.
const original = fs.readFileSync(RUTA_ESTADO, 'utf8');
const ancla = ' log("Tu aventura comienza. Elige a tu héroe.");';
if (!original.includes(ancla)) { console.error('No se encontro el ancla en js/estado.js'); process.exit(2); }

console.log('Realmcrawl — cuanta ventaja da el legado (6 partidas por heroe)');
console.log('');
const sinLegado = tanda('legado a cero');

const parche = ' PROGRESO.legado={oro:5,vida:5,tropa:3,reroll:2};\n' +
  ' S.gold+=bonoLegado("oro");S.heroRerollsLeft+=bonoLegado("reroll");\n' + ancla;
fs.writeFileSync(RUTA_ESTADO, original.replace(ancla, parche));
let conLegado;
try { conLegado = tanda('legado al maximo'); }
finally { fs.writeFileSync(RUTA_ESTADO, original); }

console.log('');
const dif = conLegado - sinLegado;
console.log('Ventaja del legado completo: ' + (dif >= 0 ? '+' : '') + dif + ' puntos de victoria');
console.log('');
if (dif > 25) {
  console.log('RESULTADO: DEMASIADO. El veterano tiene el juego regalado; bajar topes o efectos.');
  process.exit(1);
}
if (dif < 0) {
  console.log('RESULTADO: RARO. El legado deberia ayudar, no estorbar. Revisar.');
  process.exit(1);
}
console.log('RESULTADO: OK, la ventaja es notable pero acotada.');
