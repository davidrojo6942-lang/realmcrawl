// Realmcrawl — combate: turnos, acciones del jugador, dano y desenlace.

function formation(list,xCol){
 const n=list.length;if(!n)return;
 list.forEach((u,i)=>{
   const page=Math.floor(i/H),y=i%H;
   const x=xCol<=1?xCol+page:xCol-page;
   u.x=Math.max(0,Math.min(W-1,x));u.y=y;
 });
}
function startCombat(){
 S.stage++;S.turn=0;S.phase="combat";S.round=0;S.asedio=null;
 // El ejercito enemigo es EL QUE TE ENSEÑARON al elegir camino, no uno nuevo:
 // si se volviera a sortear aqui, la pantalla de caminos seria una mentira.
 // El camino elegido YA trae el refuerzo por tramo sumado (ver generarCaminos):
 // si se sumara otra vez aqui, la pantalla habria prometido menos de lo que sale.
 const delCamino=S.caminoElegido&&S.caminoElegido.enemigos;
 let p=delCamino||reforzarEncuentro(generarEncuentro(S.stage,S.faccion),S.stage);
 // La vida se calcula sobre el numero final de tropas, refuerzo incluido. Antes
 // el refuerzo por tramo sumaba tropas pero no vida, asi que a partir del
 // combate 3 el enemigo traia tropas "de mentira" que caian al primer roce.
 S.enemy=p.map((e,i)=>{
   const n=e[1];
   const vida=n*T[e[0]].hp;
   return {id:"e"+S.stage+i,type:e[0],n,hp:vida,maxHp:vida,alive:true,x:7,y:1};
 });
 formation(S.enemy,7);
 formation([S.hero,...S.units.filter(u=>u.alive)],1);
 S.shots={};
 generarObstaculos();
 // El mana se rellena en cada combate: dentro de la batalla el limite es el
 // coste y el hechizo por ronda, no la contabilidad entre encuentros.
 S.manaMax=manaMaximo();S.mana=S.manaMax;S.hechizoPendiente=null;
 [S.hero,...S.units,...S.enemy].forEach(limpiarEfectos);
 [...S.units.filter(u=>u.alive),...S.enemy].forEach(u=>{if(T[u.type]&&T[u.type].ranged)S.shots[u.id]=8;});
 // Cuantas tropas trae el enemigo: al ganar, las caidas son la materia prima
 // de la reanimacion.
 S.tropasEnemigas=S.enemy.reduce((n,e)=>n+e.n,0);
 // "Ogros ×3" y no "3 Ogros": los nombres de unidad estan en plural y con una
 // sola tropa quedaba "1 Ogros". Asi no hay que inventar singulares para 112.
 log(`⚔️ Combate ${S.stage}: ${S.enemy.map(e=>`${T[e.type].name} ×${e.n}`).join(" y ")}.`);
 resetFx();startRound();processTurns();render();
}
function isPlayerActor(u){return u&&(u.id==="hero"||S.units.some(x=>x.id===u.id))}

// Los buffs por tipo de tropa miran lo que la unidad es, no una lista de ids:
// "arqueros" es toda la que dispara, y "soldados" la que pelea de cerca.
function bonoPorTipo(u){
 const ficha=unitInfo(u);
 if(!ficha||u.id==="hero")return 0;
 return ficha.ranged?(S.buffs.archerAtk||0):(S.buffs.soldierAtk||0);
}
// Bestias y no muertos: propiedades de la ficha, no unidades concretas.
function esBestia(u){const f=unitInfo(u);return !!(f&&f.bestia)}
function esNoMuerto(u){const f=unitInfo(u);return !!(f&&(f.noMuerto||f.faccion==="necropolis"))}

// --- Moral y suerte ---------------------------------------------------------
// De -3 a +3, y cada punto vale un 8% de probabilidad. Las tropas del jugador
// heredan la del heroe, y a eso se suma la moral propia de la unidad si la
// tiene: asi una faccion furiosa se distingue por datos, sin casos especiales.
function acotar(v){return Math.max(-3,Math.min(3,v||0))}
function moralDe(u){
 if(!u||tieneHab(u,"sinMoral"))return 0;
 const ficha=unitInfo(u);
 const propia=(ficha&&ficha.moral)||0;
 return acotar((isPlayerActor(u)?S.buffs.moral:0)+propia);
}
function suerteDe(u){
 if(!u)return 0;
 const ficha=unitInfo(u);
 return acotar(isPlayerActor(u)?S.buffs.suerte:(ficha&&ficha.suerte)||0);
}
function tiradaFavorable(nivel){return nivel>0&&rand(100)<nivel*8}
function nombreDe(u){return u.id==="hero"?S.heroName:unitInfo(u).name}
// Turno extra por moral alta, una vez por ronda y unidad para que no encadene.
function pideTurnoExtra(u){
 if(!u||u.alive===false)return false;
 S.moralUsada=S.moralUsada||{};
 if(S.moralUsada[u.id])return false;
 if(!tiradaFavorable(moralDe(u)))return false;
 S.moralUsada[u.id]=true;
 log(`😊 ¡Moral alta! ${nombreDe(u)} actúa otra vez.`);
 return true;
}
// Paralisis por moral baja: se tira al empezar el turno. El resultado se
// guarda porque processTurns puede volver a pasar por el mismo turno del
// jugador varias veces antes de que actue, y no debe tirar de nuevo.
function pierdeTurnoPorMoral(u){
 if(!u)return false;
 S.moralTirada=S.moralTirada||{};
 const clave=u.id+"|"+S.round+"|"+S.turnIndex;
 if(clave in S.moralTirada)return S.moralTirada[clave];
 const m=moralDe(u);
 const cae=m<0&&tiradaFavorable(-m);
 S.moralTirada[clave]=cae;
 if(cae)log(`😖 ${nombreDe(u)} se desmorona y pierde el turno.`);
 return cae;
}
function startRound(){
 // Asedio: la catapulta abre brecha y las torres cobran su peaje entre rondas.
 if(S.round>0&&hayAsedio()){
   dispararCatapulta();
   dispararTorres();
   if(S.hero.hp<=0){defeat();return}
 }
 // El veneno actua antes de repartir turnos, y puede decidir el combate.
 if(S.round>0&&tickEfectos()){
   if(S.hero.hp<=0){defeat();return}
   if(S.enemy.length&&S.enemy.every(e=>!e.alive)){victory();return}
   if(S.units.length&&S.units.every(u=>!u.alive)&&S.hero.alive===false){defeat();return}
 }
 const combatants=[S.hero,...S.units.filter(u=>u.alive),...S.enemy.filter(e=>e.alive)];
 S.queue=combatants.map(u=>u.id).sort((ida,idb)=>{
   const ua=findId(ida),ub=findId(idb);
   const sa=unitMove(ua),sb=unitMove(ub);
   if(sb!==sa)return sb-sa;
   return Math.random()-0.5;
 });
 S.turnIndex=0;S.round=(S.round||0)+1;S.retaliated={};S.waitedIds=[];S.moralUsada={};S.moralTirada={};S.hechizoRonda=false;
 if(S.round>1)log(`— Ronda ${S.round} —`);
}
function currentActor(){if(!S.queue||S.turnIndex>=S.queue.length)return null;return findId(S.queue[S.turnIndex])}
function processTurns(){
 let guard=0;
 while(guard++<500){
   if(S.phase!=="combat")return;
   while(S.turnIndex<S.queue.length){
     const u=findId(S.queue[S.turnIndex]);
     if(u&&u.alive!==false)break;
     S.turnIndex++;
   }
   if(S.turnIndex>=S.queue.length){startRound();continue}
   const actor=findId(S.queue[S.turnIndex]);
   if(!actor){S.turnIndex++;continue}
   if(actor.defending)actor.defending=false;
   if(valorEfecto(actor,"aturde")>0){log(`💫 ${nombreDe(actor)} está aturdida y pierde el turno.`);S.turnIndex++;continue}
   if(pierdeTurnoPorMoral(actor)){S.turnIndex++;continue}
   if(isPlayerActor(actor))return;
   aiAct(actor);
   if(S.phase!=="combat")return;
   if(pideTurnoExtra(actor))continue;
   S.turnIndex++;
 }
}
function advance(){
 // El objetivo armado con el primer toque no sobrevive al cambio de turno.
 S.tocado=null;
 const actor=currentActor();
 if(!pideTurnoExtra(actor))S.turnIndex++;
 processTurns();render();
}
function waitAction(){
 const actor=currentActor();if(!actor||!isPlayerActor(actor))return;
 S.waitedIds=S.waitedIds||[];
 if(S.waitedIds.includes(actor.id)){log("Ya esperaste este turno.");render();return}
 S.waitedIds.push(actor.id);
 const idx=S.queue.indexOf(actor.id);S.queue.splice(idx,1);S.queue.push(actor.id);
 log(`${unitInfo(actor).name} espera.`);
 resetFx();processTurns();render();
}
function defendAction(){
 const actor=currentActor();if(!actor||!isPlayerActor(actor))return;
 actor.defending=true;
 log(`${unitInfo(actor).name} se pone en guardia (+2 defensa hasta su próximo turno).`);
 resetFx();advance();
}
function cell(x,y){
 if(S.phase!=="combat")return;
 const actor=currentActor();
 if(!actor||!isPlayerActor(actor))return;
 const target=unitAt(x,y);
 // Con un hechizo preparado, el clic elige a quien se lo lanzas.
 if(S.hechizoPendiente){
   const id=S.hechizoPendiente;
   if(!target){log("⚠️ Elige una unidad como objetivo del hechizo.");render();return}
   if(!objetivoValido(id,target)){log("⚠️ Ese no es un objetivo valido para el hechizo.");render();return}
   S.hechizoPendiente=null;resetFx();
   if(lanzarHechizo(id,target)){
     if(S.enemy.length&&S.enemy.every(e=>!e.alive)){victory();render();return}
     advance();
   }else render();
   return;
 }
 if(target&&target.id===actor.id)return;
 // Golpear la muralla o una torre: cuenta como el ataque del turno.
 const muro=muroEn(x,y),torre=torreEn(x,y);
 if((muro||torre)&&d(actor,{x,y})<=1){
   const info=unitInfo(actor);
   const golpe=Math.max(1,Math.round(info.atk*(actor.id==="hero"?1.5:Math.max(1,actor.n)*0.35)));
   resetFx();
   if(muro)danarMuro(muro,golpe,nombreDe(actor));
   else danarTorre(torre,golpe,nombreDe(actor));
   advance();
   return;
 }
 if(muro||torre){log(muro?"La muralla queda lejos.":"La torre queda lejos.");render();return}
 if(target&&S.enemy.includes(target)){
   const dist=d(actor,target);
   const info=unitInfo(actor);
   const canRanged=actor.id!=="hero"&&info.ranged&&(S.shots[actor.id]||0)>0;
   const conLinea=dist<=1||lineaDeTiro(actor,target);
   const golpeDirecto=(dist<=1||canRanged)&&conLinea;
   // Si no alcanza desde donde esta, puede cargar: moverse a un hueco pegado al
   // enemigo y golpear en el mismo turno. `S.dirAtaque` es el flanco que pide el
   // raton; sin raton (simulador) sale la primera casilla valida.
   const desde=golpeDirecto?null:casillaDeAproximacion(actor,target,S.dirAtaque);
   // Un solo clic ataca: el dano estimado se ve antes de pulsar, al pasar el
   // raton por encima, asi que no hace falta un clic de confirmacion.
   //
   // Con el dedo no hay "pasar por encima": el primer toque enseña el dano
   // estimado y la ficha, y el segundo confirma. Sin esto, en movil se ataca a
   // ciegas.
   if((golpeDirecto||desde)&&esTactil()&&S.tocado!==target.id){
     S.tocado=target.id;
     render();
     mostrarInfoTactil(target,celdaEn(x,y));
     return;
   }
   S.tocado=null;
   if(golpeDirecto||desde){
     resetFx();
     if(desde){
       const camino=caminoHasta(actor,desde);
       actor.x=desde.x;actor.y=desde.y;
       S.fxMove={[actor.id]:{camino}};
       log(`${nombreDe(actor)} carga contra ${nombreDe(target)}.`);
     }
     aprendido("atacar");performAttack(actor,target);advance();
   }else{
     log(conLinea?"Objetivo fuera de alcance.":"No hay línea de tiro: algo se interpone.");render();
   }
   return;
 }
 if(!target){
   if(puedeIr(actor,x,y)){
     resetFx();
     const camino=caminoHasta(actor,{x,y});
     actor.x=x;actor.y=y;
     S.fxMove={[actor.id]:{camino}};
     log(`${unitInfo(actor).name} se mueve.`);aprendido("mover");advance();
   }
   else{if(hayObstaculo(x,y))log("Ahí no se puede pasar.");render()}
   return;
 }
 render();
}
function applyDamage(unit,amount){
 const vivaAntes=unit.alive!==false;
 unit.hp-=amount;
 if(unit.id!=="hero"){const perHp=T[unit.type].hp;unit.n=Math.max(0,Math.ceil(unit.hp/perHp));}
 if(unit.hp<=0||(unit.id!=="hero"&&unit.n<=0)){unit.alive=false;unit.hp=Math.max(0,unit.hp);}
 if(vivaAntes&&unit.alive===false)alCaerUnidad(unit);
}

// El sacrificio: cada pila propia que cae enfurece al resto durante el combate.
// Como la reanimacion, es un dato del heroe (`sacrificio`), asi que el motor no
// sabe de que faccion viene y cualquier artefacto podria concederlo.
function alCaerUnidad(u){
 const furia=S.sacrificio||0;
 if(furia<=0||u.id==="hero"||!S.units.some(x=>x.id===u.id))return;
 S.buffs.allAtk+=furia;
 log(`🔥 La caída de ${unitInfo(u).name} enfurece al ejército: +${furia} ataque.`);
}
// Dano por tropa a partir del ataque de la ficha.
//
// Estaba escrito igual en dos sitios (la estimacion que ve el jugador y el
// golpe de verdad). Vive aqui para que no puedan separarse: si divergen, el
// juego miente en la ficha de dano.
//
// El coeficiente decide cuantas rondas dura un combate. Con 0,7-1,3 una pila
// borraba a otra en dos golpes y los combates se resolvian en 1,9 rondas de
// media: mas tramite que batalla. Bajarlo alarga el combate sin tocar cuantas
// tropas hay, que es lo unico que de verdad da tiempo a maniobrar. Ademas se
// parece mas a HOMM3, donde el dano es una estadistica aparte del ataque y
// bastante menor en proporcion a la vida.
function danoPorTropa(ficha){
 const min=Math.max(1,Math.round(ficha.atk*0.28));
 return {min,max:Math.max(min,Math.round(ficha.atk*0.52))};
}
function estimateAttack(attacker,defender){
 const isHeroAtk=attacker.id==="hero";
 const aInfo=unitInfo(attacker);
 const dist=d(attacker,defender);
 const ranged=!isHeroAtk&&aInfo.ranged;
 const hasShot=ranged&&(S.shots[attacker.id]||0)>0;
 const atkSkill=(isHeroAtk?T.hero.atk+S.buffs.heroAtk:aInfo.atk+bonoPorTipo(attacker))+S.buffs.allAtk+modAtaque(attacker);
 const dInfo2=unitInfo(defender);
 const defSkill=(defender.id==="hero"?T.hero.def+S.buffs.heroDef:dInfo2.def)+S.buffs.allDef+(defender.defending?2:0)+modDefensa(defender);
 const {min:dmgMin,max:dmgMax}=danoPorTropa(aInfo);
 const count=isHeroAtk?1:Math.max(1,attacker.n);
 let mult=atkSkill>=defSkill?Math.min(3,1+0.05*(atkSkill-defSkill)):Math.max(0.3,1+0.025*(atkSkill-defSkill));
 let lowTotal=Math.max(1,Math.round(dmgMin*count*mult)),highTotal=Math.max(1,Math.round(dmgMax*count*mult));
 if(ranged&&hasShot&&dist<=1){lowTotal=Math.round(lowTotal*0.5);highTotal=Math.round(highTotal*0.5);}
 let bonus=0;
 if(isHeroAtk){
   if(S.buffs.fire&&S.buffs.fireDmg)bonus+=S.buffs.fireDmg;
   if(S.heroUndeadBonus&&esNoMuerto(defender))bonus+=S.heroUndeadBonus;
   if(S.heroBeastBonus&&esBestia(defender))bonus+=S.heroBeastBonus;
 }
 lowTotal=Math.max(1,lowTotal+bonus);highTotal=Math.max(1,highTotal+bonus);
 let critHigh=(isHeroAtk&&S.heroCrit)?highTotal*2:highTotal;
 if(defender.id==="hero")critHigh=Math.min(critHigh,Math.max(1,Math.ceil(defender.maxHp*0.4))),highTotal=Math.min(highTotal,Math.max(1,Math.ceil(defender.maxHp*0.4))),lowTotal=Math.min(lowTotal,Math.max(1,Math.ceil(defender.maxHp*0.4)));
 // Dos golpes: el tope por golpe contra el heroe ya esta aplicado arriba.
 if(tieneHab(attacker,"dobleAtaque")){lowTotal*=2;highTotal*=2;critHigh*=2}
 let killsLow=0,killsHigh=0;
 if(defender.id!=="hero"){
   const perHp=T[defender.type].hp;
   const nLowRemain=Math.max(0,Math.ceil(Math.max(0,defender.hp-lowTotal)/perHp));
   const nHighRemain=Math.max(0,Math.ceil(Math.max(0,defender.hp-critHigh)/perHp));
   killsLow=Math.max(0,defender.n-nLowRemain);killsHigh=Math.max(0,defender.n-nHighRemain);
 }
 return{lowTotal,highTotal,critHigh,killsLow,killsHigh,hasCrit:isHeroAtk&&!!S.heroCrit,critChance:S.heroCrit||0,
        habs:habsDe(aInfo),sinRespuesta:!!tieneHab(attacker,"sinRespuesta")};
}
// esSegundoGolpe: marca el golpe extra de dobleAtaque, para que no encadene.
function performAttack(attacker,defender,isRetaliation,esSegundoGolpe){
 if(!attacker||!defender||attacker.alive===false||defender.alive===false)return;
 const isHeroAtk=attacker.id==="hero",isHeroDef=defender.id==="hero";
 const aInfo=unitInfo(attacker),dInfo=unitInfo(defender);
 const dist=d(attacker,defender);
 const ranged=!isHeroAtk&&aInfo.ranged;
 let usedShot=false;
 if(ranged&&(S.shots[attacker.id]||0)>0)usedShot=true;
 if(isHeroDef&&S.heroDodge&&rand(100)<S.heroDodge){log(`${aInfo.icon} ataca pero el héroe esquiva.`);return}
 const atkSkill=(isHeroAtk?T.hero.atk+S.buffs.heroAtk:aInfo.atk+bonoPorTipo(attacker))+S.buffs.allAtk+modAtaque(attacker);
 const defSkill=(isHeroDef?T.hero.def+S.buffs.heroDef:dInfo.def)+S.buffs.allDef+(defender.defending?2:0)+modDefensa(defender);
 const {min:dmgMin,max:dmgMax}=danoPorTropa(aInfo);
 let perUnit=dmgMin+rand(dmgMax-dmgMin+1);
 let crit=false;
 if(isHeroAtk&&S.heroCrit&&rand(100)<S.heroCrit){perUnit*=2;crit=true}
 const suerte=suerteDe(attacker);
 let golpeSuerte=0;
 if(tiradaFavorable(suerte)){perUnit*=2;golpeSuerte=1}
 else if(suerte<0&&tiradaFavorable(-suerte)){perUnit=Math.max(1,Math.round(perUnit*0.5));golpeSuerte=-1}
 const count=isHeroAtk?1:Math.max(1,attacker.n);
 let mult=atkSkill>=defSkill?Math.min(3,1+0.05*(atkSkill-defSkill)):Math.max(0.3,1+0.025*(atkSkill-defSkill));
 let totalDamage=Math.max(1,Math.round(perUnit*count*mult));
 if(ranged&&usedShot&&dist<=1)totalDamage=Math.round(totalDamage*0.5);
 if(isHeroAtk){
   if(S.buffs.fire&&S.buffs.fireDmg)totalDamage+=S.buffs.fireDmg;
   if(S.heroUndeadBonus&&esNoMuerto(defender))totalDamage+=S.heroUndeadBonus;
   if(S.heroBeastBonus&&esBestia(defender))totalDamage+=S.heroBeastBonus;
 }
 totalDamage=Math.max(1,totalDamage);
 if(isHeroDef)totalDamage=Math.min(totalDamage,Math.max(1,Math.ceil(defender.maxHp*0.4)));
 if(ranged&&usedShot)S.shots[attacker.id]=(S.shots[attacker.id]||0)-1;
 applyDamage(defender,totalDamage);
 S.score+=10;
 S.fxAtk=S.fxAtk||[];S.fxHurt=S.fxHurt||[];S.fxDir=S.fxDir||{};S.fxProj=S.fxProj||[];S.fxTiro=S.fxTiro||[];S.fxEspada=S.fxEspada||[];
 if(!S.fxAtk.includes(attacker.id))S.fxAtk.push(attacker.id);
 if(!S.fxHurt.includes(defender.id))S.fxHurt.push(defender.id);
 // Mismo vector (atacante -> defensor) para los dos: el atacante lo usa para
 // embestir hacia el objetivo, el defensor para recular en esa misma direccion
 // (alejandose del golpe).
 const dirGolpe={dx:Math.sign(defender.x-attacker.x),dy:Math.sign(defender.y-attacker.y)};
 S.fxDir[attacker.id]=dirGolpe;
 S.fxDir[defender.id]=dirGolpe;
 sonar(ranged&&usedShot?"flecha":"golpe");
 // Quien dispara no embiste: tensa y suelta. Antes se le ponia el mismo efecto
 // que a un espadachin y un ballestero se lanzaba hacia delante para tirar
 // desde el otro lado del tablero.
 // A quien le cae una espada encima: solo al que recibe de cerca. Al que le
 // llega una flecha no le va a caer una espada.
 if(!(ranged&&usedShot)){
   S.fxEspada=S.fxEspada||[];
   if(!S.fxEspada.includes(defender.id))S.fxEspada.push(defender.id);
 }
 if(ranged&&usedShot){
   S.fxTiro=S.fxTiro||[];
   if(!S.fxTiro.includes(attacker.id))S.fxTiro.push(attacker.id);
   S.fxProj.push({x1:attacker.x,y1:attacker.y,x2:defender.x,y2:defender.y,color:isHeroAtk?(S.heroColor||"#e8bd55"):(S.enemy.includes(attacker)?"#d1495b":"#4f9dde")});
 }
 log(`${aInfo.icon} ${isHeroAtk?S.heroName:aInfo.name} ataca a ${dInfo.icon} ${isHeroDef?S.heroName:dInfo.name}${crit?" (¡CRÍTICO!)":""}${golpeSuerte>0?" 🍀 (¡suerte!)":golpeSuerte<0?" 💢 (mala suerte)":""}${ranged&&usedShot?" 🏹":""}.`);
 let danoCausado=totalDamage;
 if(tieneHab(attacker,"area")){
   const salpica=Math.max(1,Math.round(totalDamage*0.5));
   const bando=S.enemy.includes(defender)?S.enemy:allPlayer();
   bando.filter(v=>v.alive!==false&&v.id!==defender.id&&v.id!==attacker.id&&d(v,defender)===1).forEach(v=>{
     const vInfo=unitInfo(v);
     const dmg=v.id==="hero"?Math.min(salpica,Math.max(1,Math.ceil(v.maxHp*0.4))):salpica;
     applyDamage(v,dmg);danoCausado+=dmg;
     if(!S.fxHurt.includes(v.id))S.fxHurt.push(v.id);
     log(`💥 Salpicadura: ${dmg} a ${vInfo.icon} ${v.id==="hero"?S.heroName:vInfo.name}.`);
     if(!v.alive)log(`💥 ${vInfo.icon} ${vInfo.name} destruida.`);
   });
 }
 const golpeCon=tieneHab(attacker,"alGolpear");
 if(golpeCon&&defender.alive!==false){
   aplicarEfecto(defender,golpeCon.efecto,golpeCon.rondas,golpeCon.valor);
   const e=EFECTOS[golpeCon.efecto];
   if(e)log(`${e.icon} ${dInfo.icon} ${isHeroDef?S.heroName:dInfo.name}: ${e.name} (${golpeCon.rondas} ronda${golpeCon.rondas>1?"s":""}).`);
 }
 const drena=tieneHab(attacker,"drenaje");
 if(drena&&attacker.id!=="hero"&&attacker.alive!==false){
   // Como en HOMM3: la vida drenada rellena la pila y puede devolver tropas.
   const r=curarPila(attacker,danoCausado*drena/100);
   if(r.cura>0)log(`🩸 ${aInfo.name} drena ${r.cura} de vida${r.recuperadas>0?` y recupera ${r.recuperadas} tropa${r.recuperadas>1?"s":""}`:""}.`);
 }
 if(isHeroAtk&&S.heroLifesteal){const heal=Math.round(totalDamage*S.heroLifesteal/100);if(heal>0){S.hero.hp=Math.min(S.hero.maxHp,S.hero.hp+heal);log(`🩸 El héroe drena ${heal} HP.`)}}
 if(!defender.alive){
   log(`💥 ${dInfo.icon} ${isHeroDef?S.heroName:dInfo.name} destruida.`);
   if(isHeroAtk&&S.heroPlunder){S.gold+=S.heroPlunder;log(`🪙 Saqueo: +${S.heroPlunder} oro.`)}
 }
 if(isHeroDef&&S.heroThorns&&attacker.alive!==false){
   const refl=Math.max(1,Math.round(totalDamage*S.heroThorns/100));
   applyDamage(attacker,refl);
   if(!S.fxHurt.includes(attacker.id))S.fxHurt.push(attacker.id);
   log(`🗿 Contragolpe: ${refl} daño de espinas.`);
   if(!attacker.alive)log(`💥 ${aInfo.icon} unidad destruida por las espinas.`);
 }
 if(S.hero.hp<=0){defeat();return}
 if(S.enemy.length&&S.enemy.every(e=>!e.alive)){victory();return}
 if(!isRetaliation&&defender.alive!==false&&dist<=1&&attacker.alive!==false&&!tieneHab(attacker,"sinRespuesta")){
   S.retaliated=S.retaliated||{};
   if(!S.retaliated[defender.id]){
     S.retaliated[defender.id]=true;
     performAttack(defender,attacker,true);
   }
 }
 // El golpe extra llega tras la respuesta, y S.retaliated impide que el
 // defensor conteste dos veces.
 if(!isRetaliation&&!esSegundoGolpe&&tieneHab(attacker,"dobleAtaque")&&S.phase==="combat"&&attacker.alive!==false&&defender.alive!==false){
   log(`⚡ ${aInfo.name} golpea de nuevo.`);
   performAttack(attacker,defender,false,true);
 }
}
// Parte de las tropas enemigas caidas se levanta de tu lado. El porcentaje es
// un dato del heroe (`reanima`) y la unidad que se levanta, uno de la faccion:
// asi cualquier facción o artefacto futuro puede conceder reanimacion sin que
// el combate sepa nada de Necropolis.
function reanimarCaidos(){
 const pct=S.reanima||0;
 if(pct<=0)return;
 const faccion=FACCIONES[S.faccion];
 const tipo=faccion&&faccion.unidadReanimada;
 if(!tipo||!T[tipo])return;
 const caidas=S.tropasEnemigas||0;
 const cuantas=Math.floor(caidas*pct/100);
 if(cuantas<=0)return;
 // Si el ejercito esta lleno no caben, y antes se perdian en silencio mientras
 // el registro decia que se habian levantado. Que lo diga cuando es verdad.
 if(!addUnit(tipo,cuantas)){
   log(`💀 ${cuantas} ${T[tipo].name} se levantan, pero no tienes ranura libre y se pierden.`);
   return;
 }
 log(`💀 Se levantan ${cuantas} ${T[tipo].name} de entre los caídos.`);
}
function victory(){
 S.phase="reward";sonar("victoria");
 // La experiencia crece con el combate: pelear arriba enseña mas que pelear
 // abajo. Antes era plana (12 siempre), y por eso el heroe se quedaba en nivel
 // 3 al acabar la run — medido: 1,9 subidas por partida. El heroe tiene que
 // acabar siendo lo mejor de tu ejercito, no un acompañante.
 let goldGain=70+S.stage*15,xpGain=10+S.stage;
 // El camino que elegiste paga lo que prometia: el duro trae mas oro, y su
 // botin es seguro en vez de una tirada al 50%.
 const camino=S.caminoElegido;
 if(camino&&camino.oro){goldGain=Math.round(goldGain*camino.oro);xpGain=Math.round(xpGain*camino.oro);}
 if(S.heroGoldFind)goldGain=Math.round(goldGain*(1+S.heroGoldFind/100));
 if(S.heroWisdom)xpGain=Math.round(xpGain*(1+S.heroWisdom/100));
 S.gold+=goldGain;S.xp+=xpGain;S.score+=100;
 if(S.buffs.heal){S.hero.hp=Math.min(S.hero.maxHp,S.hero.hp+S.buffs.heal);log(`💚 El héroe recupera ${S.buffs.heal} HP.`)}
 log(`🏆 Victoria. Obtienes ${goldGain} oro y ${xpGain} XP.`);
 // El equipo cae peleando. Una de cada dos victorias, y siempre tras el Señor:
 // con ocho combates y el jefe salen unos cuatro o cinco por run, que llenan
 // buena parte de las siete ranuras sin regalarlas todas.
 if(S.enemy.some(e=>e.boss)||S.botinSiempre||(camino&&camino.botin)||rand(100)<50){if(soltarBotin())sonar("botin")}
 reanimarCaidos();
 // El camino ya esta cobrado: fuera, para que la siguiente eleccion sea limpia.
 S.caminoElegido=null;
 if(checkLevel())return;
 elegirCamino();
}
function checkLevel(){
 // Curva mas plana (nivel*15 en vez de *20) y +14 de vida por nivel: con la
 // vieja, dos etapas enteras se quedaban en nivel 4 largo.
 if(S.xp>=S.level*15){S.xp-=S.level*15;S.level++;S.hero.maxHp+=14;S.hero.hp=S.hero.maxHp;
 // Cinco mejoras posibles, se ofrecen tres al azar: dos subidas de nivel
 // seguidas no proponen lo mismo.
 const todas=[
 ["⚔️ Comandante","+2 ataque de todas tus tropas",()=>S.buffs.allAtk+=2],
 ["🛡️ Estratega","+1 defensa de todas tus tropas",()=>S.buffs.allDef+=1],
 ["🔥 Guerrero arcano","+1 ataque del héroe y desbloquea fuego",()=>{S.buffs.heroAtk+=1;S.buffs.fire=true}],
 ["🎖️ Portaestandarte","+1 moral: turnos extra más a menudo",()=>buffMoral(1)],
 ["🍀 Afortunado","+1 suerte: más golpes de daño doble",()=>buffSuerte(1)],
 ["🔮 Poder mágico","+1 Poder mágico: tus hechizos golpean más fuerte",()=>S.buffs.poder++],
 ["📚 Conocimiento","+1 Conocimiento: +10 de maná máximo",()=>{S.buffs.conocimiento++;S.manaMax=manaMaximo();S.mana=Math.min(S.manaMax,S.mana+10)}]
 ];
 const choices=[];const bolsa=[...todas];
 for(let k=0;k<3&&bolsa.length;k++)choices.push(bolsa.splice(rand(bolsa.length),1)[0]);
 S.phase="level";showChoices("⭐ Nivel "+S.level,"Elige una mejora de comandante.",choices);return true;}
 return false;
}
// Dos jefes: el Señor del Reino cierra la etapa 1 y el Tirano la 2. La guardia
// del segundo sale de la faccion rival, no de las neutrales, porque a esas
// alturas ya has visto de sobra a los goblins.
function bossFight(){
 const segundo=S.etapa===2;
 S.phase="combat";S.stage++;S.round=0;
 if(segundo){
   const rivales=faccionesJugables().filter(f=>f!==S.faccion);
   const rival=rivales[rand(rivales.length)];
   const deNivel=n=>{
     const u=UNIDADES.find(x=>x.faccion===rival&&x.nivel===n&&!x.mejorada);
     return u?u.id:"unidad_neutral_2";
   };
   const g1=deNivel(6),g2=deNivel(5);
   S.enemy=[
    {id:"boss",type:"unidad_neutral_2",n:1,hp:420,maxHp:420,alive:true,x:7,y:3},
    {id:"bg1",type:g1,n:8, hp:8*T[g1].hp, maxHp:8*T[g1].hp, alive:true,x:7,y:1},
    {id:"bg2",type:g2,n:10,hp:10*T[g2].hp,maxHp:10*T[g2].hp,alive:true,x:7,y:5}
   ];
 }else S.enemy=[
  {id:"boss",type:"unidad_neutral_2",n:1,hp:190,maxHp:190,alive:true,x:7,y:3},
  {id:"bg1",type:"unidad_neutral_3",n:12,hp:180,maxHp:180,alive:true,x:7,y:1},
  {id:"bg2",type:"unidad_neutral_4",n:10,hp:110,maxHp:110,alive:true,x:7,y:5}
 ];
 S.enemy[0].boss=true;
 montarAsedio();
 formation(S.enemy,7);
 formation([S.hero,...S.units.filter(u=>u.alive)],1);
 S.shots={};
 generarObstaculos();
 // El mana se rellena en cada combate: dentro de la batalla el limite es el
 // coste y el hechizo por ronda, no la contabilidad entre encuentros.
 S.manaMax=manaMaximo();S.mana=S.manaMax;S.hechizoPendiente=null;
 [S.hero,...S.units,...S.enemy].forEach(limpiarEfectos);
 [...S.units.filter(u=>u.alive),...S.enemy].forEach(u=>{if(T[u.type]&&T[u.type].ranged)S.shots[u.id]=8;});
 log(segundo?"💀 EL TIRANO DEL ABISMO entra en combate.":"👑 EL SEÑOR DEL REINO entra en combate.");
 resetFx();startRound();processTurns();render();
}
function defeat(){
 S.phase="dead";
 const almas=almasGanadas();
 PROGRESO.almas+=almas;
 pantallaFinDeRun(false,almas,anotarRun(false));
}
