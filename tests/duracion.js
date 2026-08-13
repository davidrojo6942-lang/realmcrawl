#!/usr/bin/env node
'use strict';

// Estima cuanto dura una run jugada de verdad, y la compara con el objetivo
// del GDD (15-25 min).
//
// El simulador juega instantaneo: el bot no "lee" el tablero ni decide con
// calma, asi que no hay un cronometro real que consultar. Esto NO es una
// medicion, es un MODELO: coge lo que tests/sim.js ya cuenta por partida
// (ataques, movimientos, tiendas visitadas...) y lo multiplica por un tiempo
// humano razonable para cada tipo de accion. Los segundos son una primera
// estimacion a validar jugando, igual que los precios de desbloqueo de la
// tarea anterior no se midieron con el simulador.
//
//   node tests/duracion.js                 40 partidas por heroe
//   node tests/duracion.js --partidas=80   mas muestra, menos ruido

const { execSync } = require('child_process');
const path = require('path');

const SIM = path.join(__dirname, 'sim.js');
const OBJETIVO_MIN = 15, OBJETIVO_MAX = 25; // minutos, del GDD

// Segundos por accion. Un turno en un tablero de 9x7 con pocas opciones no
// es un turno de ajedrez: leer, decidir y hacer clic es rapido.
const SEGUNDOS = {
 ataque: 4,        // elegir objetivo + confirmar + ver la animacion
 movimiento: 3,     // menos que atacar: no hay que estimar dano
 defensa: 2,        // un clic sin nada que pensar
 hechizo: 5,        // abrir el libro, elegir hechizo, elegir objetivo
 // La visita entre combates se desglosa desde que la tienda es un castillo: ya
 // no es "leer y comprar", hay una decision de construccion que condiciona el
 // resto de la run. Se cuentan por separado para no tener que adivinar un
 // numero global cada vez que cambie la pantalla.
 tienda: 15,        // abrir el castillo y leer sus cinco secciones
 construccion: 12,  // subir de nivel o herreria: la decision que marca la run
 compra: 6,         // elegir y comprar una tropa, mejora o artefacto
 subidaDeNivel: 6,  // elegir 1 de 3
 // sim.js solo cuenta las DECISIONES del jugador; un combate real tambien
 // incluye ver actuar a la IA (con ~2-3 pilas enemigas por bando y varias
 // rondas, unos 15-20 turnos ajenos por combate a 2s cada uno de ver la
 // animacion) mas leer el encuentro al empezar y el resultado al acabar.
 // Sin esto la cuenta solo mide "cuanto tardas en decidir", no "cuanto dura
 // la partida en la pantalla".
 porCombate: 50,
 fijoPorRun: 30     // menu principal + eleccion de heroe + pantalla final
};

function leerArgumentos() {
 let partidas = 40;
 for (const arg of process.argv.slice(2)) {
   const m = /^--partidas=(\d+)$/.exec(arg);
   if (m) partidas = Math.max(1, parseInt(m[1], 10));
   else { console.error('Argumento no reconocido: ' + arg); process.exit(2); }
 }
 return { partidas };
}

function numeroTras(texto, etiqueta) {
 const re = new RegExp(etiqueta + '\\s*([\\d.]+)');
 const m = re.exec(texto);
 return m ? parseFloat(m[1]) : NaN;
}

function main() {
 const { partidas } = leerArgumentos();
 console.log('Realmcrawl — duracion estimada de una run (' + partidas + ' partidas por heroe)');
 console.log('');

 let salida;
 try {
   salida = execSync('node "' + SIM + '" --partidas=' + partidas + ' --tiempos', { encoding: 'utf8' });
 } catch (e) { salida = e.stdout || ''; }

 // Regex ancladas al formato exacto del bloque "(ataques X, movimientos X,
 // defensas X, hechizos X)": una etiqueta suelta como "hechizos" tambien
 // aparece en "hechizos lanzados: N" mas arriba en la misma salida, y ahi
 // cuenta el total de la tanda, no la media por partida.
 const medias = {
   ataques: numeroTras(salida, '\\(ataques'),
   movimientos: numeroTras(salida, ', movimientos'),
   defensas: numeroTras(salida, ', defensas'),
   hechizos: numeroTras(salida, ', hechizos'),
   tiendas: numeroTras(salida, 'tiendas visitadas:'),
   subidas: numeroTras(salida, 'subidas de nivel:'),
   combates: numeroTras(salida, 'combates:'),
   construcciones: numeroTras(salida, 'construcciones:'),
   compras: numeroTras(salida, 'compras:')
 };
 if (Object.values(medias).some(Number.isNaN)) {
   console.error('No se pudo leer la salida de tests/sim.js --tiempos. Salida:');
   console.error(salida);
   process.exit(2);
 }

 const segundos = medias.ataques * SEGUNDOS.ataque
   + medias.movimientos * SEGUNDOS.movimiento
   + medias.defensas * SEGUNDOS.defensa
   + medias.hechizos * SEGUNDOS.hechizo
   + medias.tiendas * SEGUNDOS.tienda
   + medias.construcciones * SEGUNDOS.construccion
   + medias.compras * SEGUNDOS.compra
   + medias.subidas * SEGUNDOS.subidaDeNivel
   + medias.combates * SEGUNDOS.porCombate
   + SEGUNDOS.fijoPorRun;
 const minutos = segundos / 60;

 console.log('Media por partida:');
 console.log('  ' + medias.ataques.toFixed(1) + ' ataques × ' + SEGUNDOS.ataque + 's = ' + (medias.ataques * SEGUNDOS.ataque).toFixed(0) + 's');
 console.log('  ' + medias.movimientos.toFixed(1) + ' movimientos × ' + SEGUNDOS.movimiento + 's = ' + (medias.movimientos * SEGUNDOS.movimiento).toFixed(0) + 's');
 console.log('  ' + medias.defensas.toFixed(1) + ' defensas × ' + SEGUNDOS.defensa + 's = ' + (medias.defensas * SEGUNDOS.defensa).toFixed(0) + 's');
 console.log('  ' + medias.hechizos.toFixed(1) + ' hechizos × ' + SEGUNDOS.hechizo + 's = ' + (medias.hechizos * SEGUNDOS.hechizo).toFixed(0) + 's');
 console.log('  ' + medias.tiendas.toFixed(1) + ' tiendas × ' + SEGUNDOS.tienda + 's = ' + (medias.tiendas * SEGUNDOS.tienda).toFixed(0) + 's');
 console.log('  ' + medias.construcciones.toFixed(1) + ' construcciones × ' + SEGUNDOS.construccion + 's = ' + (medias.construcciones * SEGUNDOS.construccion).toFixed(0) + 's');
 console.log('  ' + medias.compras.toFixed(1) + ' compras × ' + SEGUNDOS.compra + 's = ' + (medias.compras * SEGUNDOS.compra).toFixed(0) + 's');
 console.log('  ' + medias.subidas.toFixed(1) + ' subidas de nivel × ' + SEGUNDOS.subidaDeNivel + 's = ' + (medias.subidas * SEGUNDOS.subidaDeNivel).toFixed(0) + 's');
 console.log('  ' + medias.combates.toFixed(1) + ' combates × ' + SEGUNDOS.porCombate + 's (ver a la IA, leer el encuentro) = ' + (medias.combates * SEGUNDOS.porCombate).toFixed(0) + 's');
 console.log('  + ' + SEGUNDOS.fijoPorRun + 's fijos (menú, héroe, pantalla final)');
 console.log('');
 console.log('Duración estimada: ' + minutos.toFixed(1) + ' min  (objetivo: ' + OBJETIVO_MIN + '–' + OBJETIVO_MAX + ' min)');
 console.log('');

 if (minutos < OBJETIVO_MIN) {
   console.log('RESULTADO: POR DEBAJO del objetivo (' + (OBJETIVO_MIN - minutos).toFixed(1) + ' min de menos)');
   process.exit(1);
 }
 if (minutos > OBJETIVO_MAX) {
   console.log('RESULTADO: POR ENCIMA del objetivo (' + (minutos - OBJETIVO_MAX).toFixed(1) + ' min de mas)');
   process.exit(1);
 }
 console.log('RESULTADO: OK, dentro del objetivo');
}

main();
