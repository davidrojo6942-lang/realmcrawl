// Realmcrawl — equipo del heroe: ranuras, equipar y desequipar.
//
// Los artefactos no ejecutan codigo que toca el estado a mano: declaran en que
// ranura van y que suman (`efectos`). Equipar aplica esos numeros y desequipar
// los resta, asi que quitar y volver a poner deja la partida como estaba. Ese
// es el fallo clasico de un sistema de equipo y por eso hay prueba propia.

const RANURAS=[
 {id:"arma",      name:"Arma",       icon:"⚔️"},
 {id:"armadura",  name:"Armadura",   icon:"🛡️"},
 {id:"casco",     name:"Casco",      icon:"⛑️"},
 {id:"amuleto",   name:"Amuleto",    icon:"📿"},
 {id:"anillo1",   name:"Anillo",     icon:"💍"},
 {id:"anillo2",   name:"Anillo",     icon:"💍"},
 {id:"estandarte",name:"Estandarte", icon:"🎖️"}
];

// Un anillo cabe en cualquiera de las dos ranuras de anillo; lo demas tiene la
// suya y punto.
function ranurasDe(slot){return slot==="anillo"?["anillo1","anillo2"]:[slot]}
function artefactoPorId(id){return ARTIFACT_POOL.find(a=>a.id===id)||null}
function equipoDe(ranura){return (S.equipo||{})[ranura]||null}

// Donde vive cada efecto. Casi todo son buffs; los que no, aqui declarados,
// para que no haya sorpresas al restar.
function aplicarEfectos(art,signo){
 if(!art||!art.efectos)return;
 for(const clave of Object.keys(art.efectos)){
   const n=art.efectos[clave]*signo;
   if(clave==="goldFind")S.heroGoldFind=(S.heroGoldFind||0)+n;
   else S.buffs[clave]=(S.buffs[clave]||0)+n;
 }
 // `fire` es una bandera derivada: se enciende si queda algo de dano de fuego.
 S.buffs.fire=(S.buffs.fireDmg||0)>0;
}

// Primera ranura libre para ese artefacto, o null si estan todas ocupadas.
function ranuraLibrePara(art){
 if(!art)return null;
 return ranurasDe(art.slot).find(r=>!equipoDe(r))||null;
}

function equipar(id,ranura){
 const art=artefactoPorId(id);
 if(!art)return false;
 // Sin ranura pedida: la libre si la hay, y si no la primera de su tipo, que
 // entonces se cambia por lo que hubiera. Negarse en silencio seria peor.
 const destino=ranura||ranuraLibrePara(art)||ranurasDe(art.slot)[0];
 if(!destino||!ranurasDe(art.slot).includes(destino))return false;
 S.equipo=S.equipo||{};
 // Cambiar de artefacto en una ranura ocupada: sale el viejo, entra el nuevo.
 const previo=equipoDe(destino);
 if(previo)desequipar(destino);
 S.equipo[destino]=id;
 aplicarEfectos(art,+1);
 return true;
}

function desequipar(ranura){
 const id=equipoDe(ranura);
 if(!id)return false;
 aplicarEfectos(artefactoPorId(id),-1);
 S.equipo[ranura]=null;
 // Sale del equipo pero no de la partida: vuelve a la mochila.
 S.mochila=S.mochila||[];
 if(!S.mochila.includes(id))S.mochila.push(id);
 return true;
}

// Guardar en la mochila y ponerselo si hay hueco. Es lo que hace la tienda al
// comprar: si no hay ranura libre, el objeto espera a que el jugador decida.
function obtenerArtefacto(id){
 S.mochila=S.mochila||[];
 if(!S.mochila.includes(id))S.mochila.push(id);
 const art=artefactoPorId(id);
 const libre=ranuraLibrePara(art);
 if(libre){equiparDesdeMochila(id,libre);return true}
 return false;
}

function equiparDesdeMochila(id,ranura){
 if(!equipar(id,ranura))return false;
 S.mochila=(S.mochila||[]).filter(x=>x!==id);
 return true;
}

// Lo que el jugador lleva encima, para pintarlo.
function resumenEquipo(){
 return RANURAS.map(r=>({ranura:r,art:artefactoPorId(equipoDe(r.id))}));
}
