// Realmcrawl — el castillo entre combates.
//
// Sustituye a la tienda de ofertas al azar: lo que puedes reclutar ya no es "lo
// que haya salido hoy", sino lo que te hayas construido. El castillo se levanta
// a lo largo de una run y se pierde con ella; lo que persiste entre partidas
// son las almas (js/progreso.js).
//
// Un solo recurso, el oro, y sin crecimiento por turnos: la gracia del GDD es
// el combate, y una ciudad de verdad se comeria la run.

function castillo(){
 // `nivel` es el escalon mas alto construido: obliga a construir en orden y
 // convierte el arbol en una sola decision clara por visita.
 S.castillo=S.castillo||{nivel:1,herreria:false};
 return S.castillo;
}
function nivelCastillo(){return castillo().nivel}
function tieneHerreria(){return !!castillo().herreria}

// El siguiente edificio del arbol, o null si ya esta todo levantado.
function siguienteEdificio(){
 return EDIFICIOS.find(e=>e.nivel===nivelCastillo()+1)||null;
}
// Precio plano por nivel, igual para todas las facciones.
//
// Probado y descartado: cobrarlo en proporcion al precio de las unidades de cada
// faccion. Suena justo pero amplifica en vez de corregir — abarata los edificios
// justo a las facciones baratas, que ya eran las fuertes, y la brecha empeoro de
// 55 a 77 puntos. Si se vuelve a intentar, medir antes de darlo por bueno.
function precioSiguiente(){
 const e=siguienteEdificio();
 if(!e)return null;
 return S.heroDiscount?Math.max(1,Math.round(e.precio*(1-S.heroDiscount/100))):e.precio;
}
function precioHerreria(){
 return S.heroDiscount?Math.max(1,Math.round(HERRERIA.precio*(1-S.heroDiscount/100))):HERRERIA.precio;
}

function construir(){
 const e=siguienteEdificio();
 if(!e){log("El castillo ya está terminado.");return false}
 const precio=precioSiguiente();
 if(S.gold<precio){log("No tienes suficiente oro para construir.");return false}
 S.gold-=precio;
 castillo().nivel=e.nivel;
 log(`🏗️ Construyes: ${e.name}. Ya puedes reclutar tropas de nivel ${e.nivel}.`);
 return true;
}
function construirHerreria(){
 if(tieneHerreria()){log("Ya tienes herrería.");return false}
 const precio=precioHerreria();
 if(S.gold<precio){log("No tienes suficiente oro para la herrería.");return false}
 S.gold-=precio;
 castillo().herreria=true;
 log("🏗️ Construyes: ⚒️ Herrería. Ya puedes mejorar tus tropas.");
 return true;
}

// Lo que el castillo deja reclutar: las tropas de la faccion hasta el nivel
// construido. Sin azar — la variedad la da lo que hayas levantado.
function reclutasDelCastillo(){
 return ofertasDeRecluta(S.faccion).filter(o=>{
   const u=UNIDADES.find(x=>x.id===o.tipo);
   return u&&u.nivel<=nivelCastillo();
 });
}
