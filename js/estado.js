// Realmcrawl — estado de la partida y consultas sobre el.

let S;
function log(x){S.log.unshift(x);S.log=S.log.slice(0,70);document.getElementById("log").innerHTML=S.log.map(x=>"<div>• "+x+"</div>").join("")}
function newGame(){
 S={gold:180,score:0,stage:0,xp:0,level:1,turn:0,phase:"welcome",units:[],enemy:[],items:[],pending:null,log:[],
 hero:{...T.hero,id:"hero",hp:T.hero.hp,maxHp:T.hero.hp,x:1,y:5,alive:true},
 buffs:{soldierAtk:0,archerAtk:0,allAtk:0,allDef:0,heroAtk:0,heroDef:0,heroSkill:0,fire:false,fireDmg:0,heal:0,moral:0,suerte:0,poder:0,conocimiento:0,heroMv:0},
 equipo:{},mochila:[],castillo:{nivel:1,herreria:false},tocado:null,
 nextId:1,fxAtk:[],fxHurt:[],fxDir:{},fxProj:[],heroRerollsLeft:2,
 libro:false,hechizos:[],mana:10,manaMax:10,hechizoPendiente:null,hechizoRonda:false,
 faccion:null,reanima:0,sacrificio:0,tropasEnemigas:0,botinSiempre:false,
 caminos:null,caminoElegido:null,etapa:1
 };
 // Ventajas de inicio compradas en la meta-progresion (js/progreso.js).
 if(PROGRESO.ventajas.oroExtra)S.gold+=75;
 if(PROGRESO.ventajas.rerollExtra)S.heroRerollsLeft+=1;
 // Legado: mejoras permanentes compradas con almas (js/progreso.js). La vida y
 // las tropas se aplican al elegir heroe, porque dependen de su clase.
 S.gold+=bonoLegado("oro");
 S.heroRerollsLeft+=bonoLegado("reroll");
 log("Tu aventura comienza. Elige a tu héroe.");
}
function makeUnit(type,n,x,y){return{id:"u"+(S.nextId++),type,n,x,y,hp:n*T[type].hp,maxHp:n*T[type].hp,alive:true}}
function allPlayer(){return [S.hero,...S.units.filter(u=>u.alive)]}
function unitAt(x,y){return allPlayer().find(u=>u.x===x&&u.y===y)||S.enemy.find(u=>u.alive&&u.x===x&&u.y===y)}
// --- El ejercito por ranuras, como en HOMM3 ---------------------------------
//
// El tope NO es decoracion: sin el, partir una pila de 10 en diez de 1 llenaria
// la cola de iniciativa de turnos gratis, que es el abuso clasico de HOMM3.
//
// OCHO y no siete, por diseño y no por balance: con siete el tope coincidia
// EXACTAMENTE con los 7 tipos reclutables de cada faccion, asi que un ejercito
// completo no dejaba sitio para dividir NADA —la funcion entera seria letra
// muerta— y la reanimacion de Necropolis, que es un octavo tipo, no cabia.
// Medido: pasar de 7 a 8 no movio el balance ni una decima (las ocho facciones
// dieron cifra identica), asi que la octava ranura sale gratis.
const RANURAS_EJERCITO=8;
function pilasVivas(){return S.units.filter(u=>u.alive&&u.n>0)}
function hayRanuraLibre(){return pilasVivas().length<RANURAS_EJERCITO}

// Llena la ranura del mismo tipo si existe, y si no la primera libre. Devuelve
// false si el ejercito esta lleno: quien llame decide que decirle al jugador.
function addUnit(type,n){
 const u=S.units.find(u=>u.type===type&&u.alive&&u.n>0);
 if(u){u.n+=n;u.maxHp+=n*T[type].hp;u.hp+=n*T[type].hp;return true}
 if(!hayRanuraLibre())return false;
 // Se reaprovecha una ranura muerta antes de crecer la lista: si no, las bajas
 // dejarian huecos que cuentan y el ejercito se "llenaria" sin tropas.
 const hueca=S.units.findIndex(u=>!u.alive||u.n<=0);
 const nueva=makeUnit(type,n,1,4);
 if(hueca>=0)S.units[hueca]=nueva;else S.units.push(nueva);
 return true;
}

// Divide una pila dejando `n` en una ranura nueva. La vida se reparte
// PROPORCIONAL: si no, dividir curaria gratis a la mitad herida.
function dividirPila(id,n){
 const u=S.units.find(x=>x.id===id&&x.alive);
 if(!u||n<1||n>=u.n||!hayRanuraLibre())return false;
 const vidaUnidad=T[u.type].hp;
 const quedan=u.n-n;
 const pct=u.hp/u.maxHp;
 const nueva=makeUnit(u.type,n,u.x,u.y);
 nueva.maxHp=n*vidaUnidad;nueva.hp=Math.max(1,Math.round(nueva.maxHp*pct));
 u.n=quedan;u.maxHp=quedan*vidaUnidad;u.hp=Math.max(1,Math.round(u.maxHp*pct));
 const hueca=S.units.findIndex(x=>!x.alive||x.n<=0);
 if(hueca>=0)S.units[hueca]=nueva;else S.units.push(nueva);
 return true;
}

// Junta dos pilas del MISMO tipo. La vida se suma, no se regenera.
function juntarPilas(idA,idB){
 const a=S.units.find(x=>x.id===idA&&x.alive),b=S.units.find(x=>x.id===idB&&x.alive);
 if(!a||!b||a===b||a.type!==b.type)return false;
 a.n+=b.n;a.maxHp+=b.maxHp;a.hp+=b.hp;
 b.alive=false;b.n=0;b.hp=0;
 return true;
}

// Funde las pilas repetidas del mismo tipo. Hace falta tras mejorar: si ya
// tenias Alabarderos y tus Piqueros acaban de serlo, sin esto te comerian dos
// ranuras para nada.
function fundirRepetidas(){
 const porTipo={};
 let fundidas=0;
 for(const u of S.units){
   if(!u.alive||u.n<=0)continue;
   const primera=porTipo[u.type];
   if(!primera){porTipo[u.type]=u;continue}
   primera.n+=u.n;primera.maxHp+=u.maxHp;primera.hp+=u.hp;
   u.alive=false;u.n=0;u.hp=0;fundidas++;
 }
 return fundidas;
}
function findId(id){return allPlayer().find(u=>u.id===id)||S.enemy.find(u=>u.id===id)}
function unitInfo(u){return u.id==="hero"?T.hero:T[u.type]}
function unitMove(u){
 // El movimiento que dan los artefactos vive en los buffs, no en T.hero: T es
 // la tabla compartida y lo que se escriba ahi se queda pegado entre partidas.
 const base=u.id==="hero"?T.hero.mv+(S.buffs.heroMv||0):T[u.type].mv;
 return Math.max(1,base+modMovimiento(u));
}
