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
 bendice:{icon:"✨",name:"Bendecido",desc:"Golpea mas fuerte."}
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
