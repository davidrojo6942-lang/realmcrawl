// Realmcrawl — asedio: muralla, puerta, torres y catapulta.
//
// Solo existe en el combate del jefe (S.asedio). En los demas encuentros
// S.asedio es null y nada de esto interviene.
//
// La muralla bloquea el paso pero NO la linea de tiro: los tiradores disparan
// por encima, como en HOMM3. Cortar el tiro con una pared en mitad del tablero
// deja a los arqueros inutiles.

// Los numeros del asedio son balance y viven en ASEDIO (js/datos.js).
const COLUMNA_MURALLA=6;

function montarAsedio(){
 const muros=[];
 for(let y=0;y<H;y++){
   const puerta=y===Math.floor(H/2);
   const vida=puerta?ASEDIO.vidaPuerta:ASEDIO.vidaTramo;
   muros.push({x:COLUMNA_MURALLA,y,puerta,hp:vida,maxHp:vida});
 }
 S.asedio={
   muros,
   torres:[{x:8,y:1,hp:ASEDIO.vidaTorre,maxHp:ASEDIO.vidaTorre},
           {x:8,y:5,hp:ASEDIO.vidaTorre,maxHp:ASEDIO.vidaTorre}]
 };
}
function hayAsedio(){return !!S.asedio}
function murosEnPie(){return hayAsedio()?S.asedio.muros.filter(m=>m.hp>0):[]}
function muroEn(x,y){return murosEnPie().find(m=>m.x===x&&m.y===y)||null}
function torresEnPie(){return hayAsedio()?S.asedio.torres.filter(t=>t.hp>0):[]}
function torreEn(x,y){return torresEnPie().find(t=>t.x===x&&t.y===y)||null}

// Golpear un tramo. Devuelve true si lo derriba.
function danarMuro(m,dano,quien){
 m.hp=Math.max(0,m.hp-dano);
 const nombre=m.puerta?"la puerta":"la muralla";
 log(`🧱 ${quien} golpea ${nombre}: ${dano} de daño${m.hp<=0?" — ¡se derrumba!":""}.`);
 return m.hp<=0;
}
function danarTorre(t,dano,quien){
 t.hp=Math.max(0,t.hp-dano);
 log(`🗼 ${quien} golpea la torre: ${dano} de daño${t.hp<=0?" — ¡la torre cae!":""}.`);
 return t.hp<=0;
}

// La catapulta dispara sola al empezar cada ronda: primero la puerta, luego el
// tramo mas cercano a las tropas. Automatica para que la brecha se abra
// siempre; una muralla que dependa del criterio del jugador es un atasco.
function dispararCatapulta(){
 if(!hayAsedio())return;
 const enPie=murosEnPie();
 if(!enPie.length)return;
 const puerta=enPie.find(m=>m.puerta);
 let objetivo=puerta;
 if(!objetivo){
   const tropas=allPlayer();
   objetivo=enPie.reduce((mejor,m)=>{
     const dist=Math.min(...tropas.map(u=>d(u,m)));
     return !mejor||dist<mejor.dist?{m,dist}:mejor;
   },null).m;
 }
 const dano=ASEDIO.danoCatapultaMin+rand(ASEDIO.danoCatapultaVar);
 danarMuro(objetivo,dano,"🎯 La catapulta");
}

// Las torres disparan al final de cada ronda a la tropa mas cercana.
function dispararTorres(){
 for(const t of torresEnPie()){
   const objetivos=allPlayer().filter(u=>u.alive!==false);
   if(!objetivos.length)return;
   const objetivo=objetivos.reduce((mejor,u)=>!mejor||d(t,u)<d(t,mejor)?u:mejor,null);
   let dano=ASEDIO.danoTorreMin+rand(ASEDIO.danoTorreVar);
   if(objetivo.id==="hero")dano=Math.min(dano,Math.max(1,Math.ceil(objetivo.maxHp*ASEDIO.topeDanoTorreAlHeroe)));
   applyDamage(objetivo,dano);
   log(`🗼 La torre dispara a ${nombreDe(objetivo)}: ${dano} de daño.`);
   if(!objetivo.alive)log(`💥 ${unitInfo(objetivo).name} destruida.`);
 }
}
