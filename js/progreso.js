// Realmcrawl — meta-progresion: almas, desbloqueos y guardado.
//
// Al terminar una run (ganes o pierdas) se ganan fragmentos de alma. Se
// gastan en desbloqueos permanentes que anaden opciones, no potencia (GDD):
// facciones, la segunda clase de cada una, artefactos y hechizos marcados
// meta:true, y ventajas de inicio modestas. Todo vive en localStorage.

// Constantes de balance, mismo patron que ASEDIO en js/datos.js.
const ALMAS={porCombate:3,porJefe:25};
const PRECIOS={faccion:60,clase:25,contenido:20,ventaja:30};

// Fragmentos de alma que deja esta run. Cuenta combates superados y si cayo
// el jefe (la "dificultad" del GDD, a falta de un selector). El factor de
// "faccion usada" se paga aqui abajo, en desbloquearFaccion: la primera vez
// que ganas con una faccion no suma almas extra, pero abre la puerta a las
// demas, que es su propio premio.
function almasGanadas(){
 const base=(S.stage||0)*ALMAS.porCombate;
 const bono=S.phase==="win"?ALMAS.porJefe:0;
 return base+bono;
}

// --- Almacen ------------------------------------------------------------
// Fuera del navegador (tests/entorno.js) no hay localStorage: un almacen en
// memoria de una linea sirve para lo mismo sin ensuciar el resto del codigo.
const ALMACEN=(typeof localStorage!=="undefined")?localStorage:(function(){
 const d={};
 return{getItem:k=>(k in d?d[k]:null),setItem:(k,v)=>{d[k]=v},removeItem:k=>{delete d[k]}};
})();
const CLAVE_PROGRESO="realmcrawl_progreso_v1";

function progresoPorDefecto(){
 return{
  version:1,almas:0,
  facciones:{castillo:true},
  clases:{},
  contenido:{},
  ventajas:{oroExtra:false,rerollExtra:false,hechizoInicial:false},
  // Que ya ha hecho el jugador alguna vez: las pistas del primer combate se
  // apagan solas y no vuelven en la segunda partida.
  aprendido:{}
 };
}
function cargarProgreso(){
 try{
   const crudo=ALMACEN.getItem(CLAVE_PROGRESO);
   if(!crudo)return progresoPorDefecto();
   const datos=JSON.parse(crudo);
   if(!datos||datos.version!==1)return progresoPorDefecto();
   const base=progresoPorDefecto();
   return{...base,...datos,facciones:{...base.facciones,...datos.facciones},
          clases:{...datos.clases},contenido:{...datos.contenido},
          ventajas:{...base.ventajas,...datos.ventajas}};
 }catch(e){return progresoPorDefecto()}
}
function guardarProgreso(){
 try{ALMACEN.setItem(CLAVE_PROGRESO,JSON.stringify(PROGRESO))}catch(e){}
}
// Vacia la clave y resetea PROGRESO mutando sus propiedades, no reasignando
// la variable: quien ya tenga una referencia (las pruebas, por ejemplo) ve
// el cambio igual.
function borrarProgreso(){
 try{ALMACEN.removeItem(CLAVE_PROGRESO)}catch(e){}
 const limpio=progresoPorDefecto();
 PROGRESO.almas=limpio.almas;
 PROGRESO.facciones=limpio.facciones;
 PROGRESO.clases=limpio.clases;
 PROGRESO.contenido=limpio.contenido;
 PROGRESO.ventajas=limpio.ventajas;
}

let PROGRESO=cargarProgreso();

// --- Consultas ------------------------------------------------------------

// item.meta:true = solo cuenta si esta en PROGRESO.contenido. Vale igual
// para artefactos (js/datos.js) y hechizos (js/magia.js): un solo id, un
// solo mapa.
function contenidoDesbloqueado(item){return !item.meta||!!PROGRESO.contenido[item.id]}

function heroDesbloqueado(i){
 const h=HEROES[i];
 if(!h||!PROGRESO.facciones[h.faccion])return false;
 return !!h.claseInicial||!!PROGRESO.clases[h.id];
}

// --- Compras ----------------------------------------------------------------
// Todas devuelven true si la compra se hizo, y guardan al momento: no hay
// "aplicar cambios" aparte.
function desbloquearFaccion(id){
 if(!FACCIONES[id]||!FACCIONES[id].contenido||PROGRESO.facciones[id])return false;
 if(PROGRESO.almas<PRECIOS.faccion)return false;
 PROGRESO.almas-=PRECIOS.faccion;PROGRESO.facciones[id]=true;guardarProgreso();return true;
}
function desbloquearClase(heroId){
 const h=HEROES.find(x=>x.id===heroId);
 if(!h||h.claseInicial||!PROGRESO.facciones[h.faccion]||PROGRESO.clases[heroId])return false;
 if(PROGRESO.almas<PRECIOS.clase)return false;
 PROGRESO.almas-=PRECIOS.clase;PROGRESO.clases[heroId]=true;guardarProgreso();return true;
}
function desbloquearContenido(id){
 if(PROGRESO.contenido[id])return false;
 if(PROGRESO.almas<PRECIOS.contenido)return false;
 PROGRESO.almas-=PRECIOS.contenido;PROGRESO.contenido[id]=true;guardarProgreso();return true;
}
function comprarVentaja(clave){
 if(!(clave in PROGRESO.ventajas)||PROGRESO.ventajas[clave])return false;
 if(PROGRESO.almas<PRECIOS.ventaja)return false;
 PROGRESO.almas-=PRECIOS.ventaja;PROGRESO.ventajas[clave]=true;guardarProgreso();return true;
}

// --- Pantallas --------------------------------------------------------------

function mostrarMenuPrincipal(){
 const b=document.getElementById("modalBox");
 b.className="modalbox";
 b.innerHTML=`<h2>⚔️ Realmcrawl</h2><p class="hint">👻 Fragmentos de alma: <b>${PROGRESO.almas}</b></p>
  <div class="actions">
   <button onclick="newGame();showHeroSelection()">⚔️ Empezar run</button>
   <button onclick="mostrarDesbloqueos()">🔓 Desbloqueos (${PROGRESO.almas})</button>
   <button onclick="mostrarAyuda(true)">❓ Cómo se juega</button>
  </div>`;
 document.getElementById("modal").style.display="flex";
}

const NOMBRE_VENTAJA={
 oroExtra:{name:"🪙 Bolsa llena",desc:"+75 oro al empezar cada run."},
 rerollExtra:{name:"🔄 Segunda opinion",desc:"Un reroll mas al elegir heroe."},
 hechizoInicial:{name:"📖 Chispa arcana",desc:"Empiezas con un hechizo mas (o el libro, si tu clase no lo trae)."}
};

// disponible=false bloquea la compra por una razon ajena al saldo (p.ej. la
// facción de la que depende esa clase aun no esta abierta).
function tarjetaDesbloqueo(titulo,desc,precio,comprado,onclick,disponible=true){
 const bloqueada=comprado||!disponible||PROGRESO.almas<precio;
 return `<button class="shop" ${bloqueada?"disabled":""} onclick="${comprado?"":onclick}"><b>${titulo}</b><span>${desc}</span><div class="price">${comprado?"✅ Desbloqueado":"👻 "+precio}</div></button>`;
}

function mostrarDesbloqueos(){
 const b=document.getElementById("modalBox");
 b.className="modalbox wide";

 const facciones=Object.keys(FACCIONES).filter(f=>FACCIONES[f].contenido&&FACCIONES[f].jugable!==false&&f!=="castillo")
   .map(f=>{const fac=FACCIONES[f],hecho=!!PROGRESO.facciones[f];
     return tarjetaDesbloqueo(`${fac.icon} ${fac.name}`,"Facción jugable completa: 14 unidades y 2 clases.",PRECIOS.faccion,hecho,`desbloquearYRedibujar('faccion','${f}')`);}).join("");

 const clases=HEROES.filter(h=>!h.claseInicial).map(h=>{
     const fac=FACCIONES[h.faccion],facAbierta=!!PROGRESO.facciones[h.faccion],hecho=!!PROGRESO.clases[h.id];
     const desc=facAbierta?`${fac.icon} ${fac.name} · ${h.pt}`:`Requiere ${fac.icon} ${fac.name}`;
     return tarjetaDesbloqueo(`${h.ic} ${h.cls}`,desc,PRECIOS.clase,hecho,`desbloquearYRedibujar('clase','${h.id}')`,facAbierta);
   }).join("");

 const contenido=[...ARTIFACT_POOL.filter(a=>a.meta),...Object.keys(HECHIZOS).filter(id=>HECHIZOS[id].meta).map(id=>({...HECHIZOS[id],id,esHechizo:true}))]
   .map(c=>{const hecho=!!PROGRESO.contenido[c.id];
     const nombre=c.esHechizo?`${c.icon} ${c.name}`:c.name;
     const desc=c.esHechizo?`${ESCUELAS[c.escuela].name} · ${c.desc}`:c.desc;
     return tarjetaDesbloqueo(nombre,desc,PRECIOS.contenido,hecho,`desbloquearYRedibujar('contenido','${c.id}')`);}).join("");

 const ventajas=Object.keys(PROGRESO.ventajas).map(clave=>{
     const v=NOMBRE_VENTAJA[clave],hecho=PROGRESO.ventajas[clave];
     return tarjetaDesbloqueo(v.name,v.desc,PRECIOS.ventaja,hecho,`desbloquearYRedibujar('ventaja','${clave}')`);}).join("");

 b.innerHTML=`<h2>🔓 Desbloqueos</h2><p class="hint">👻 Fragmentos de alma: <b>${PROGRESO.almas}</b> · los desbloqueos añaden opciones, no potencia.</p>
  <h3 class="shopsec">Facciones</h3><div class="shopgrid">${facciones||"<p class='hint'>Nada que desbloquear.</p>"}</div>
  <h3 class="shopsec">Clases</h3><div class="shopgrid">${clases}</div>
  <h3 class="shopsec">Artefactos y hechizos</h3><div class="shopgrid">${contenido||"<p class='hint'>Nada que desbloquear.</p>"}</div>
  <h3 class="shopsec">Ventajas de inicio</h3><div class="shopgrid">${ventajas}</div>
  <div class="actions"><button onclick="if(confirm('¿Borrar todo el progreso? No se puede deshacer.')){borrarProgreso();mostrarDesbloqueos();}">🗑️ Borrar progreso</button><button onclick="mostrarMenuPrincipal()">⬅️ Volver</button></div>`;
 document.getElementById("modal").style.display="flex";
}
function desbloquearYRedibujar(tipo,id){
 if(tipo==="faccion")desbloquearFaccion(id);
 else if(tipo==="clase")desbloquearClase(id);
 else if(tipo==="contenido")desbloquearContenido(id);
 else if(tipo==="ventaja")comprarVentaja(id);
 mostrarDesbloqueos();
}
