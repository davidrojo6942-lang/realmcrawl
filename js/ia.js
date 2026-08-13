// Realmcrawl — IA del enemigo.
//
// Tres decisiones por turno: atacar si puede, si no acercarse todo lo que le
// permita su velocidad rodeando los obstaculos, y si no puede ni eso, cubrirse.

function objetivosDeLaIA(){return allPlayer().filter(u=>u.alive!==false&&u.hp>0)}

// A quien puede pegar ya: pegado a el, o a distancia si le quedan tiros y hay
// linea despejada. Entre varios, la pila mas debil, que rematar quita dano del
// tablero. El heroe se deja para el final aunque tenga menos vida que nadie:
// ir siempre a por el es matar la partida en tres golpes, no jugar.
function objetivoAlAlcance(e,objetivos){
 const info=T[e.type]||{};
 const puedeDisparar=!!info.ranged&&(S.shots[e.id]||0)>0;
 const alcanzables=objetivos.filter(t=>{
   const dist=d(e,t);
   if(dist<=1)return true;
   return puedeDisparar&&lineaDeTiro(e,t);
 });
 if(!alcanzables.length)return null;
 const tropas=alcanzables.filter(t=>t.id!=="hero");
 const lista=tropas.length?tropas:alcanzables;
 return lista.reduce((mejor,t)=>!mejor||t.hp<mejor.hp?t:mejor,null);
}

function aiAct(e){
 const objetivos=objetivosDeLaIA();
 if(!objetivos.length)return;

 const alAlcance=objetivoAlAlcance(e,objetivos);
 if(alAlcance){performAttack(e,alAlcance);return}

 // Nadie a tiro desde aqui, pero quiza cargando si: mismas reglas que el
 // jugador. Entre los que puede alcanzar, la misma preferencia de siempre
 // (pila mas debil, y el heroe solo si no hay tropas).
 // Un tirador con flechas no carga: pegar de cerca le cuesta la mitad del dano.
 // Prefiere reposicionarse y buscar linea de tiro, que es la rama de abajo.
 const guardaFlechas=!!(T[e.type]||{}).ranged&&(S.shots[e.id]||0)>0;
 const cargables=guardaFlechas?[]:objetivos.filter(t=>casillasDeAtaque(e,t).length);
 if(cargables.length){
   const tropas=cargables.filter(t=>t.id!=="hero");
   const lista=tropas.length?tropas:cargables;
   const presa=lista.reduce((mejor,t)=>!mejor||t.hp<mejor.hp?t:mejor,null);
   const desde=casillaDeAproximacion(e,presa,null);
   if(desde){
     const camino=caminoHasta(e,desde);
     e.x=desde.x;e.y=desde.y;
     S.fxMove=S.fxMove||{};S.fxMove[e.id]={camino};
     performAttack(e,presa);
     return;
   }
 }

 // Nadie a tiro: acercarse al mas cercano usando todo el movimiento. La
 // distancia es de camino, no en linea recta: con obstaculos de por medio,
 // acercarse puede exigir alejarse primero.
 let presa=objetivos[0],mejorDist=d(e,presa);
 for(const t of objetivos){const dist=d(e,t);if(dist<mejorDist){mejorDist=dist;presa=t}}

 const mapa=distanciasDesde(presa);
 const distDe=(c)=>mapa.has(key(c.x,c.y))?mapa.get(key(c.x,c.y)):Infinity;
 let destino=null,distDestino=distDe(e);
 for(const k of casillasAlcanzables(e)){
   const c=pos(k);
   const dist=distDe(c);
   if(dist<distDestino){distDestino=dist;destino=c}
 }
 if(destino){
   const camino=caminoHasta(e,destino);
   e.x=destino.x;e.y=destino.y;
   S.fxMove=S.fxMove||{};S.fxMove[e.id]={camino};
   return;
 }

 // Ni atacar ni avanzar: al menos cubrirse.
 e.defending=true;
}
