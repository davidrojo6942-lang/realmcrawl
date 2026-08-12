// Realmcrawl — meta-progresion.
//
// Primer archivo de la Fase 4. Hoy solo calcula las almas ganadas al terminar
// una run; las tareas siguientes anaden la pantalla de desbloqueos (que gasta
// almas) y el guardado en localStorage (que las hace persistir entre runs).

// Constantes de balance, mismo patron que ASEDIO en js/datos.js.
const ALMAS={porCombate:3,porJefe:25};

// Fragmentos de alma que deja esta run. Cuenta combates superados y si cayo
// el jefe (la "dificultad" del GDD, a falta de un selector). El factor de
// "faccion usada" del GDD llega con la tarea de desbloqueos: hoy no hay nada
// honesto que premiar sin saber que facciones estan ya abiertas.
function almasGanadas(){
 const base=(S.stage||0)*ALMAS.porCombate;
 const bono=S.phase==="win"?ALMAS.porJefe:0;
 return base+bono;
}
