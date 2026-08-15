// Realmcrawl — geometria del tablero: vecindad, rutas, linea de tiro y
// obstaculos.
//
// El tablero es hexagonal "odd-r": las filas impares van medio hexagono a la
// derecha, como se ve en el render y en offsetToCube (js/util.js).

const DIRS_PAR=[[1,0],[0,-1],[-1,-1],[-1,0],[-1,1],[0,1]];
const DIRS_IMPAR=[[1,0],[1,-1],[0,-1],[-1,0],[0,1],[1,1]];

function dentro(x,y){return x>=0&&x<W&&y>=0&&y<H}
function vecinos(x,y){
 const dirs=(y&1)?DIRS_IMPAR:DIRS_PAR;
 const out=[];
 for(const [dx,dy] of dirs){const nx=x+dx,ny=y+dy;if(dentro(nx,ny))out.push({x:nx,y:ny})}
 return out;
}
function hayObstaculo(x,y){return (S.obstaculos||[]).some(o=>o.x===x&&o.y===y)}
// Los tramos de muralla y las torres en pie ocupan casilla como un obstaculo.
function bloqueado(x,y){return hayObstaculo(x,y)||!!muroEn(x,y)||!!torreEn(x,y)}
function libre(x,y){return dentro(x,y)&&!bloqueado(x,y)&&!unitAt(x,y)}

// Casillas a las que la unidad puede ir este turno, como claves de key().
// A pie es una busqueda en anchura por casillas libres; volando basta con que
// el destino este libre y a distancia de vuelo.
function casillasAlcanzables(u){
 const alcance=unitMove(u);
 const out=new Set();
 if(tieneHab(u,"vuelo")){
   for(let y=0;y<H;y++)for(let x=0;x<W;x++)
     if(libre(x,y)&&d(u,{x,y})<=alcance)out.add(key(x,y));
   return out;
 }
 let frontera=[{x:u.x,y:u.y}];
 const vistas=new Set([key(u.x,u.y)]);
 for(let paso=0;paso<alcance;paso++){
   const siguiente=[];
   for(const c of frontera)for(const v of vecinos(c.x,c.y)){
     const k=key(v.x,v.y);
     if(vistas.has(k)||!libre(v.x,v.y))continue;
     vistas.add(k);out.add(k);siguiente.push(v);
   }
   frontera=siguiente;
   if(!frontera.length)break;
 }
 return out;
}
function puedeIr(u,x,y){return casillasAlcanzables(u).has(key(x,y))}

// Camino real que recorreria la unidad, casilla a casilla, para poder animarlo.
// Es la misma busqueda en anchura de casillasAlcanzables, pero guardando de
// donde se llego a cada casilla para poder rehacer la ruta hacia atras.
// Volando no hay ruta que seguir: se va en linea recta.
function caminoHasta(u,destino){
 if(!u||!destino)return [];
 const fin=key(destino.x,destino.y);
 if(fin===key(u.x,u.y))return [];
 if(tieneHab(u,"vuelo"))return [{x:u.x,y:u.y},{x:destino.x,y:destino.y}];
 const padre=new Map([[key(u.x,u.y),null]]);
 let frontera=[{x:u.x,y:u.y}];
 const alcance=unitMove(u);
 for(let paso=0;paso<alcance&&frontera.length;paso++){
   const siguiente=[];
   for(const c of frontera)for(const v of vecinos(c.x,c.y)){
     const k=key(v.x,v.y);
     if(padre.has(k)||!libre(v.x,v.y))continue;
     padre.set(k,{x:c.x,y:c.y});
     siguiente.push(v);
   }
   frontera=siguiente;
 }
 if(!padre.has(fin))return [{x:u.x,y:u.y},{x:destino.x,y:destino.y}];
 const ruta=[];
 let actual={x:destino.x,y:destino.y};
 while(actual){
   ruta.unshift(actual);
   actual=padre.get(key(actual.x,actual.y));
 }
 return ruta; // incluye la casilla de origen: la animacion sale de ahi
}

// --- Mover y atacar en el mismo turno --------------------------------------
// Como en HOMM3: una unidad cuerpo a cuerpo que no llega pegada al enemigo se
// desplaza a un hueco contiguo a el y golpea, todo en su turno. Aqui solo va la
// geometria: que casillas valen para eso.

// Casillas libres pegadas al objetivo a las que u puede llegar este turno.
// Si ya esta pegada, la suya propia cuenta: no hace falta moverse.
function casillasDeAtaque(u,objetivo){
 if(!u||!objetivo)return [];
 const out=[];
 if(d(u,objetivo)<=1)out.push({x:u.x,y:u.y});
 const alcanzables=casillasAlcanzables(u);
 for(const v of vecinos(objetivo.x,objetivo.y))
   if(libre(v.x,v.y)&&alcanzables.has(key(v.x,v.y)))out.push(v);
 return out;
}

// Angulo en grados de la casilla b vista desde a, en coordenadas de pantalla
// (0 = este, crece en sentido horario). Las filas impares van medio hexagono a
// la derecha y las filas miden 3/4 de alto: sin eso los angulos salen torcidos.
function anguloEntre(a,b){
 const ax=a.x+(a.y&1?0.5:0), bx=b.x+(b.y&1?0.5:0);
 return Math.atan2((b.y-a.y)*0.75,bx-ax)*180/Math.PI;
}

// De que casilla ataca: la del flanco pedido si se puede, y si no la mas
// parecida en angulo. `dir` es el angulo en grados desde el objetivo hacia el
// lado por el que el jugador quiere entrar (el raton), o null para la mas comoda.
function casillaDeAproximacion(u,objetivo,dir){
 const opciones=casillasDeAtaque(u,objetivo);
 if(!opciones.length)return null;
 // Quedarse quieta si ya esta pegada y no se pide flanco.
 if(dir===null||dir===undefined)
   return opciones.find(c=>c.x===u.x&&c.y===u.y)||opciones[0];
 let mejor=opciones[0],mejorDif=Infinity;
 for(const c of opciones){
   // Diferencia angular con signo llevada a [0,180]: 0 es el mismo lado.
   const dif=Math.abs(((anguloEntre(objetivo,c)-dir+540)%360)-180);
   if(dif<mejorDif){mejorDif=dif;mejor=c}
 }
 return mejor;
}

// Distancia real de camino desde una casilla a todas las demas, rodeando lo que
// bloquea. Las unidades no cuentan como muro: se apartan con el tiempo, y si
// contaran, un objetivo rodeado de tropas seria inalcanzable.
//
// Hace falta porque la distancia en linea recta miente con obstaculos de por
// medio: rodear obliga a alejarse primero, y quien solo mire la linea recta se
// queda plantado delante de la roca para siempre.
function distanciasDesde(origen){
 const dist=new Map([[key(origen.x,origen.y),0]]);
 let frontera=[{x:origen.x,y:origen.y}];
 let paso=0;
 while(frontera.length&&paso++<W*H){
   const siguiente=[];
   for(const c of frontera)for(const v of vecinos(c.x,c.y)){
     const k=key(v.x,v.y);
     if(dist.has(k)||bloqueado(v.x,v.y))continue;
     dist.set(k,paso);siguiente.push(v);
   }
   frontera=siguiente;
 }
 return dist;
}

function obstaculoAlto(x,y){return (S.obstaculos||[]).some(o=>o.x===x&&o.y===y&&o.alto)}

// Linea de tiro entre dos casillas: solo la cortan los obstaculos altos, no las
// unidades. Si cortara cualquier obstaculo, los tiradores no dispararian casi
// nunca: toda linea del lado izquierdo al derecho cruza la franja central.
function lineaDeTiro(a,b){
 const A=offsetToCube(a.x,a.y),B=offsetToCube(b.x,b.y);
 const pasos=d(a,b);
 if(pasos<=1)return true;
 for(let i=1;i<pasos;i++){
   const t=i/pasos;
   const cx=A.x+(B.x-A.x)*t, cy=A.y+(B.y-A.y)*t, cz=A.z+(B.z-A.z)*t;
   // Redondeo cubico: se corrige la coordenada que mas se ha desviado.
   let rx=Math.round(cx),ry=Math.round(cy),rz=Math.round(cz);
   const dx=Math.abs(rx-cx),dy=Math.abs(ry-cy),dz=Math.abs(rz-cz);
   if(dx>dy&&dx>dz)rx=-ry-rz; else if(dy>dz)ry=-rx-rz; else rz=-rx-ry;
   const y=rz, x=rx+(rz-(rz&1))/2;
   if(dentro(x,y)&&obstaculoAlto(x,y))return false;
 }
 return true;
}

// Todos bloquean el paso; solo los altos tapan ademas la linea de tiro.
// El `id` engancha con el dibujo de js/props.js; el `icon` se queda de repuesto
// por si algun dia falta la imagen.
const TIPOS_OBSTACULO=[
 {id:"roca",     icon:"🪨",name:"Roca",     alto:true},
 {id:"arbol",    icon:"🌲",name:"Arbol",    alto:true},
 {id:"tocon",    icon:"🪵",name:"Tocón",    alto:false},
 {id:"matorral", icon:"🌿",name:"Matorral", alto:false},
 {id:"osamenta", icon:"💀",name:"Osamenta", alto:false}
];

// Solo en las columnas centrales: las formaciones salen en los extremos, asi
// que nadie nace bloqueado y siempre queda paso por arriba o por abajo.
function generarObstaculos(){
 S.obstaculos=[];
 const cuantos=3+rand(3);
 const porColumna={};
 let intentos=0;
 while(S.obstaculos.length<cuantos&&intentos++<80){
   const x=3+rand(3), y=rand(H);
   if((porColumna[x]||0)>=2)continue;
   if(hayObstaculo(x,y)||unitAt(x,y))continue;
   // Como mucho dos altos por combate: son los que tapan el tiro.
   const tipo=pick(TIPOS_OBSTACULO);
   if(tipo.alto&&S.obstaculos.filter(o=>o.alto).length>=2)continue;
   porColumna[x]=(porColumna[x]||0)+1;
   S.obstaculos.push({...tipo,x,y});
 }
}
