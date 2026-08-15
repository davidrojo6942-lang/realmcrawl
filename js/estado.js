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
 faccion:null,reanima:0,sacrificio:0,tropasEnemigas:0,botinSiempre:false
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
function addUnit(type,n){let u=S.units.find(u=>u.type===type&&u.alive);if(u)u.n+=n,u.maxHp+=n*T[type].hp,u.hp+=n*T[type].hp;else S.units.push(makeUnit(type,n,1,4));}
function findId(id){return allPlayer().find(u=>u.id===id)||S.enemy.find(u=>u.id===id)}
function unitInfo(u){return u.id==="hero"?T.hero:T[u.type]}
function unitMove(u){
 // El movimiento que dan los artefactos vive en los buffs, no en T.hero: T es
 // la tabla compartida y lo que se escriba ahi se queda pegado entre partidas.
 const base=u.id==="hero"?T.hero.mv+(S.buffs.heroMv||0):T[u.type].mv;
 return Math.max(1,base+modMovimiento(u));
}
