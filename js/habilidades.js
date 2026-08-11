// Realmcrawl — habilidades de unidad.
//
// Cada habilidad se declara como dato en la ficha de la unidad (campo hab de
// js/datos.js) y el motor la consulta con tieneHab(). Anadir una habilidad a
// una unidad es escribir una clave mas en su fila, no tocar el combate.
//
// El nombre visible y la descripcion viven aqui, fuera de la logica, igual que
// NOMBRES en js/datos.js.
const HABILIDADES={
 sinRespuesta:{icon:"🚫",name:"Sin respuesta",desc:"Su victima no contraataca."},
 dobleAtaque:{icon:"⚡",name:"Doble ataque",desc:"Golpea dos veces en el mismo turno."},
 area:{icon:"💥",name:"Golpe en area",desc:"Salpica la mitad del dano a los enemigos pegados al objetivo."},
 drenaje:{icon:"🩸",name:"Drenaje",desc:"Recupera vida con el dano que causa y devuelve tropas caidas."},
 sinMoral:{icon:"🪦",name:"Sin animo",desc:"No siente moral: ni turnos extra ni panico."},
 alGolpear:{icon:"☠️",name:"Golpe con efecto",desc:"Deja un efecto temporal en su victima."},
 // El vuelo ya funciona: cruza los obstaculos en linea recta. Todavia no lo
 // lleva ninguna unidad; las voladoras llegan con las facciones de la Fase 3.
 vuelo:{icon:"🪽",name:"Vuelo",desc:"Cruza los obstaculos del tablero en linea recta."},
 // Declarada para fijar el vocabulario, sin efecto hasta que haya a que ser inmune.
 inmune:{icon:"🔰",name:"Inmunidad",desc:"No le afectan ciertas escuelas de magia.",inerte:"necesita la magia de la Fase 2"}
};

// Devuelve el valor de la habilidad (true o un numero) o false si no la tiene.
function tieneHab(u,clave){
 if(!u)return false;
 const ficha=unitInfo(u);
 return (ficha&&ficha.hab&&ficha.hab[clave])||false;
}

// Habilidades activas de una ficha, en orden de catalogo.
function habsDe(ficha){
 if(!ficha||!ficha.hab)return [];
 return Object.keys(HABILIDADES).filter(k=>ficha.hab[k]);
}
