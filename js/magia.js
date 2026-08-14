// Realmcrawl — magia.
//
// El heroe necesita el libro (se compra en la tienda) para lanzar. Cada
// hechizo cuesta mana, y solo se lanza uno por ronda porque lanzar es la
// accion del heroe en su turno, como en HOMM3.
//
// Poder magico escala el efecto; Conocimiento fija el mana maximo (x10).
//
const ESCUELAS={
 fuego:{name:"Fuego",icon:"🔥",color:"#d1495b"},
 agua:{name:"Agua",icon:"💧",color:"#4f9dde"},
 aire:{name:"Aire",icon:"💨",color:"#cfe3f0"},
 tierra:{name:"Tierra",icon:"🪨",color:"#b08a4a"}
};

// Dano magico a una pila, con el aviso de destruccion.
function danoMagico(objetivo,dano,texto){
 applyDamage(objetivo,dano);
 log(texto);
 if(!objetivo.alive)log(`💥 ${unitInfo(objetivo).name} destruida.`);
}

// Tres hechizos por escuela: dano, y dos de bendicion, maldicion o utilidad.
// p = Poder magico del heroe.
const HECHIZOS={
 // --- Fuego: dano bruto y furia ---------------------------------------------
 hechizo_fuego_1:{
   name:"Saeta Ardiente",icon:"🔥",escuela:"fuego",coste:4,objetivo:"enemigo",
   desc:"Dano directo a una pila enemiga.",
   texto:p=>`${8+6*p} de dano`,
   lanzar:(objetivo,p)=>{danoMagico(objetivo,8+6*p,`🔥 Saeta Ardiente golpea a ${unitInfo(objetivo).name}: ${8+6*p} de dano.`);return true}
 },
 hechizo_fuego_2:{
   meta:true,
   name:"Llamarada",icon:"🌋",escuela:"fuego",coste:8,objetivo:"enemigo",
   desc:"Dano al objetivo y la mitad a los enemigos pegados a el.",
   texto:p=>`${6+4*p} de dano en area`,
   lanzar:(objetivo,p)=>{
     const dano=6+4*p;
     danoMagico(objetivo,dano,`🌋 Llamarada sobre ${unitInfo(objetivo).name}: ${dano} de dano.`);
     const salpica=Math.max(1,Math.round(dano/2));
     S.enemy.filter(e=>e.alive!==false&&e.id!==objetivo.id&&d(e,objetivo)===1)
       .forEach(e=>danoMagico(e,salpica,`🌋 Las llamas alcanzan a ${unitInfo(e).name}: ${salpica}.`));
     return true;
   }
 },
 hechizo_fuego_3:{
   name:"Furia de Batalla",icon:"😤",escuela:"fuego",coste:5,objetivo:"aliado",
   desc:"Tu tropa entra en furia y golpea mucho mas fuerte.",
   texto:p=>`+${2+p} ataque, ${2+p} rondas`,
   lanzar:(objetivo,p)=>{aplicarEfecto(objetivo,"bendice",2+p,2+p);log(`😤 ${nombreDe(objetivo)} entra en furia.`);return true}
 },

 // --- Agua: bendecir, curar, proteger ---------------------------------------
 hechizo_agua_1:{
   name:"Bendicion",icon:"✨",escuela:"agua",coste:3,objetivo:"aliado",
   desc:"Tu tropa golpea mas fuerte durante unas rondas.",
   texto:p=>`+${1+p} ataque, ${2+p} rondas`,
   lanzar:(objetivo,p)=>{aplicarEfecto(objetivo,"bendice",2+p,1+p);log(`✨ ${nombreDe(objetivo)} recibe la Bendicion.`);return true}
 },
 hechizo_agua_2:{
   meta:true,
   name:"Marea Curativa",icon:"🌊",escuela:"agua",coste:5,objetivo:"aliado",
   desc:"Cura a una tropa tuya y puede devolver bajas.",
   texto:p=>`cura ${15+10*p}`,
   lanzar:(objetivo,p)=>{
     const r=curarPila(objetivo,15+10*p);
     log(r.cura>0?`🌊 ${nombreDe(objetivo)} recupera ${r.cura} de vida${r.recuperadas>0?` y ${r.recuperadas} tropa${r.recuperadas>1?"s":""}`:""}.`
                 :`🌊 ${nombreDe(objetivo)} ya estaba al maximo.`);
     return true;
   }
 },
 hechizo_agua_3:{
   name:"Escudo de Escarcha",icon:"🧊",escuela:"agua",coste:4,objetivo:"aliado",
   desc:"Tu tropa aguanta mejor los golpes.",
   texto:p=>`+${2+p} defensa, ${2+p} rondas`,
   lanzar:(objetivo,p)=>{aplicarEfecto(objetivo,"protege",2+p,2+p);log(`🧊 ${nombreDe(objetivo)} se cubre de escarcha.`);return true}
 },

 // --- Aire: rapido y barato, prisa y aturdir --------------------------------
 hechizo_aire_1:{
   name:"Centella",icon:"⚡",escuela:"aire",coste:2,objetivo:"enemigo",
   desc:"Dano pequeno pero muy barato.",
   texto:p=>`${5+4*p} de dano`,
   lanzar:(objetivo,p)=>{danoMagico(objetivo,5+4*p,`⚡ Centella sobre ${unitInfo(objetivo).name}: ${5+4*p} de dano.`);return true}
 },
 hechizo_aire_2:{
   name:"Prisa",icon:"💨",escuela:"aire",coste:3,objetivo:"aliado",
   desc:"Tu tropa se mueve mas y actua antes.",
   texto:p=>`+${1+p} movimiento, ${2+p} rondas`,
   lanzar:(objetivo,p)=>{aplicarEfecto(objetivo,"acelera",2+p,1+p);log(`💨 ${nombreDe(objetivo)} se mueve con prisa.`);return true}
 },
 hechizo_aire_3:{
   meta:true,
   name:"Vendaval",icon:"🌀",escuela:"aire",coste:7,objetivo:"enemigo",
   desc:"La pila enemiga pierde su proximo turno.",
   texto:p=>`aturde ${p>=3?2:1} ronda${p>=3?"s":""}`,
   lanzar:(objetivo,p)=>{aplicarEfecto(objetivo,"aturde",p>=3?2:1,1);log(`🌀 ${unitInfo(objetivo).name} queda aturdida por el vendaval.`);return true}
 },

 // --- Tierra: dano medio, maldecir y frenar ---------------------------------
 hechizo_tierra_1:{
   name:"Lanza de Piedra",icon:"🪨",escuela:"tierra",coste:3,objetivo:"enemigo",
   desc:"Dano directo con buena relacion coste-efecto.",
   texto:p=>`${7+5*p} de dano`,
   lanzar:(objetivo,p)=>{danoMagico(objetivo,7+5*p,`🪨 Lanza de Piedra sobre ${unitInfo(objetivo).name}: ${7+5*p} de dano.`);return true}
 },
 hechizo_tierra_2:{
   meta:true,
   name:"Maldicion",icon:"💀",escuela:"tierra",coste:3,objetivo:"enemigo",
   desc:"La pila enemiga golpea mas flojo durante unas rondas.",
   texto:p=>`-${1+p} ataque, ${2+p} rondas`,
   lanzar:(objetivo,p)=>{aplicarEfecto(objetivo,"debilita",2+p,1+p);log(`💀 ${unitInfo(objetivo).name} queda maldita.`);return true}
 },
 hechizo_tierra_3:{
   name:"Lodo",icon:"🕸️",escuela:"tierra",coste:3,objetivo:"enemigo",
   desc:"La pila enemiga se hunde en el barro y se mueve menos.",
   texto:p=>`-${1+p} movimiento, ${2+p} rondas`,
   lanzar:(objetivo,p)=>{aplicarEfecto(objetivo,"ralentiza",2+p,1+p);log(`🕸️ ${unitInfo(objetivo).name} se hunde en el lodo.`);return true}
 }
};
// La clave del diccionario es el id, pero contenidoDesbloqueado() (js/progreso.js)
// necesita leerlo como propiedad del propio hechizo, igual que en ARTIFACT_POOL.
for(const clave of Object.keys(HECHIZOS))HECHIZOS[clave].id=clave;

function poderMagico(){return T.hero.poder+(S.buffs.poder||0)}
function conocimiento(){return T.hero.conocimiento+(S.buffs.conocimiento||0)}
function manaMaximo(){return conocimiento()*10}

// Hechizos que el heroe conoce, en orden de catalogo.
function hechizosDisponibles(){
 if(!S.libro)return [];
 return (S.hechizos||[]).filter(id=>HECHIZOS[id]);
}
// Devuelve "" si se puede lanzar, o el motivo por el que no.
function motivoNoLanzar(id){
 const h=HECHIZOS[id];
 if(!h)return "Ese hechizo no existe.";
 if(!S.libro)return "Necesitas el libro de hechizos.";
 if(!(S.hechizos||[]).includes(id))return "No conoces ese hechizo.";
 if(S.hechizoRonda)return "Ya has lanzado un hechizo esta ronda.";
 if(S.mana<h.coste)return "No te queda mana suficiente.";
 return "";
}
function puedeLanzar(id){return motivoNoLanzar(id)===""}

// El objetivo tiene que ser del bando que pida el hechizo.
function objetivoValido(id,u){
 const h=HECHIZOS[id];
 if(!h||!u||u.alive===false)return false;
 return h.objetivo==="enemigo"?S.enemy.includes(u):isPlayerActor(u);
}

function lanzarHechizo(id,objetivo){
 sonar("hechizo");
 const motivo=motivoNoLanzar(id);
 if(motivo){log("⚠️ "+motivo);return false}
 if(!objetivoValido(id,objetivo)){log("⚠️ Ese no es un objetivo valido para el hechizo.");return false}
 const h=HECHIZOS[id];
 S.mana-=h.coste;
 S.hechizoRonda=true;
 h.lanzar(objetivo,poderMagico());
 S.fxHurt=S.fxHurt||[];
 if(!S.fxHurt.includes(objetivo.id))S.fxHurt.push(objetivo.id);
 if(!objetivo.alive)log(`💥 ${unitInfo(objetivo).name} destruida.`);
 return true;
}

// Dos hechizos al azar al comprar el libro.
function aprenderHechizosIniciales(cuantos){
 const bolsa=hechizosPorAprender();
 S.hechizos=S.hechizos||[];
 for(let i=0;i<cuantos&&bolsa.length;i++)S.hechizos.push(bolsa.splice(rand(bolsa.length),1)[0]);
}
// Excluye lo ya conocido y lo marcado meta:true que aun no esta desbloqueado
// en PROGRESO (js/progreso.js): un solo punto, asi que pergaminos y libro
// inicial quedan cubiertos con el mismo filtro.
function hechizosPorAprender(){
 return Object.keys(HECHIZOS).filter(id=>!(S.hechizos||[]).includes(id)&&contenidoDesbloqueado(HECHIZOS[id]));
}
function aprenderHechizo(id){
 if(!HECHIZOS[id]||(S.hechizos||[]).includes(id))return false;
 S.hechizos.push(id);
 return true;
}
// Un pergamino de la tienda: hechizo al azar de los que aun no conoces.
function ofertaPergamino(){
 if(!S.libro)return null;
 const bolsa=hechizosPorAprender();
 if(!bolsa.length)return null;
 const id=bolsa[rand(bolsa.length)];
 const h=HECHIZOS[id];
 return{
   name:`📜 Pergamino: ${h.icon} ${h.name}`,
   desc:`${ESCUELAS[h.escuela].name} · ${h.desc}`,
   price:60+h.coste*20,
   fn:()=>{aprenderHechizo(id);S.items.push("Pergamino: "+h.name);log(`📜 Aprendes ${h.name}.`)},
   sold:false
 };
}
