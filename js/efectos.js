// Realmcrawl — efectos temporales.
//
// Cada unidad lleva u.efectos = [{tipo,rondas,valor}]. Caducan al empezar cada
// ronda y se limpian al empezar cada combate: nada se arrastra de un encuentro
// al siguiente.
//
// Los hechizos de la Fase 2 usaran este mismo mecanismo: una bendicion no es
// mas que un efecto con duracion.
const EFECTOS={
 veneno:{icon:"🧪",name:"Envenenado",desc:"Pierde vida al empezar cada ronda."},
 ralentiza:{icon:"🐌",name:"Ralentizado",desc:"Se mueve menos y actua mas tarde."},
 debilita:{icon:"💔",name:"Debilitado",desc:"Golpea mas flojo."},
 bendice:{icon:"✨",name:"Bendecido",desc:"Golpea mas fuerte."},
 acelera:{icon:"💨",name:"Apresurado",desc:"Se mueve mas y actua antes."},
 protege:{icon:"🛡️",name:"Protegido",desc:"Aguanta mejor los golpes."},
 aturde:{icon:"💫",name:"Aturdido",desc:"Pierde el turno."}
};

function aplicarEfecto(u,tipo,rondas,valor){
 if(!u||u.alive===false||!EFECTOS[tipo])return;
 u.efectos=u.efectos||[];
 const previo=u.efectos.find(e=>e.tipo===tipo);
 // Volver a aplicar el mismo efecto renueva la duracion y se queda con el
 // valor mas fuerte, en vez de acumular capas indefinidamente.
 if(previo){previo.rondas=Math.max(previo.rondas,rondas);previo.valor=Math.max(previo.valor,valor);return}
 u.efectos.push({tipo,rondas,valor});
}
function efectosDe(u){return (u&&u.efectos)||[]}
function valorEfecto(u,tipo){return efectosDe(u).filter(e=>e.tipo===tipo).reduce((s,e)=>s+e.valor,0)}
function limpiarEfectos(u){if(u)u.efectos=[]}

// Modificador de ataque por bendiciones y maldiciones.
function modAtaque(u){return valorEfecto(u,"bendice")-valorEfecto(u,"debilita")}
// Modificador de defensa por escudos.
function modDefensa(u){return valorEfecto(u,"protege")}
// Modificador de movimiento: prisa menos ralentizacion.
function modMovimiento(u){return valorEfecto(u,"acelera")-valorEfecto(u,"ralentiza")}

// Curar una pila: rellena vida y devuelve tropas caidas, sin pasar del maximo.
// Lo usan el drenaje del combate y los hechizos de curacion.
// Devuelve {cura, recuperadas}.
function curarPila(u,cantidad){
 if(!u||u.alive===false||cantidad<=0)return{cura:0,recuperadas:0};
 const cura=Math.min(Math.round(cantidad),Math.max(0,u.maxHp-u.hp));
 if(cura<=0)return{cura:0,recuperadas:0};
 u.hp+=cura;
 if(u.id==="hero")return{cura,recuperadas:0};
 const perHp=T[u.type].hp;
 const recuperadas=Math.max(0,Math.ceil(u.hp/perHp)-u.n);
 u.n=Math.max(u.n,Math.ceil(u.hp/perHp));
 return{cura,recuperadas};
}

// Se llama al empezar cada ronda: primero el veneno, luego la caducidad.
// Devuelve true si alguien ha muerto, para que el combate lo compruebe.
function tickEfectos(){
 let huboMuertes=false;
 const todos=[S.hero,...S.units,...S.enemy].filter(u=>u&&u.alive!==false&&efectosDe(u).length);
 for(const u of todos){
   const pct=valorEfecto(u,"veneno");
   if(pct>0){
     const dano=Math.max(1,Math.round(u.maxHp*pct/100));
     applyDamage(u,dano);
     log(`🧪 ${u.id==="hero"?S.heroName:unitInfo(u).name} sufre ${dano} de veneno.`);
     if(!u.alive){huboMuertes=true;log(`💥 ${unitInfo(u).name} muere envenenada.`)}
   }
   u.efectos=u.efectos.filter(e=>--e.rondas>0);
 }
 return huboMuertes;
}
