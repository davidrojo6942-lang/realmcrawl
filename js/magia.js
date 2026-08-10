// Realmcrawl — magia.
//
// El heroe necesita el libro (se compra en la tienda) para lanzar. Cada
// hechizo cuesta mana, y solo se lanza uno por ronda porque lanzar es la
// accion del heroe en su turno, como en HOMM3.
//
// Poder magico escala el efecto; Conocimiento fija el mana maximo (x10).
//
// Estos tres son la muestra que prueba la tuberia. El catalogo por escuelas
// (Aire, Tierra, Fuego, Agua) es la tarea siguiente del roadmap.
const HECHIZOS={
 hechizo_dano_1:{
   name:"Saeta Ardiente",icon:"🔥",escuela:"fuego",coste:4,objetivo:"enemigo",
   desc:"Dano directo a una pila enemiga.",
   texto:p=>`${8+6*p} de dano`,
   lanzar:(objetivo,p)=>{
     const dano=8+6*p;
     applyDamage(objetivo,dano);
     log(`🔥 Saeta Ardiente golpea a ${unitInfo(objetivo).name}: ${dano} de dano.`);
     return true;
   }
 },
 hechizo_bendicion_1:{
   name:"Bendicion",icon:"✨",escuela:"agua",coste:3,objetivo:"aliado",
   desc:"Tu tropa golpea mas fuerte durante unas rondas.",
   texto:p=>`+${1+p} ataque, ${2+p} rondas`,
   lanzar:(objetivo,p)=>{
     aplicarEfecto(objetivo,"bendice",2+p,1+p);
     log(`✨ ${nombreDe(objetivo)} recibe la Bendicion.`);
     return true;
   }
 },
 hechizo_maldicion_1:{
   name:"Maldicion",icon:"💀",escuela:"tierra",coste:3,objetivo:"enemigo",
   desc:"La pila enemiga golpea mas flojo durante unas rondas.",
   texto:p=>`-${1+p} ataque, ${2+p} rondas`,
   lanzar:(objetivo,p)=>{
     aplicarEfecto(objetivo,"debilita",2+p,1+p);
     log(`💀 ${unitInfo(objetivo).name} queda maldita.`);
     return true;
   }
 }
};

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
 const bolsa=Object.keys(HECHIZOS).filter(id=>!(S.hechizos||[]).includes(id));
 S.hechizos=S.hechizos||[];
 for(let i=0;i<cuantos&&bolsa.length;i++)S.hechizos.push(bolsa.splice(rand(bolsa.length),1)[0]);
}
