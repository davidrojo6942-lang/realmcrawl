// Realmcrawl — meta-progresion: almas, desbloqueos y guardado.
//
// Al terminar una run (ganes o pierdas) se ganan fragmentos de alma. Se
// gastan en desbloqueos permanentes que anaden opciones, no potencia (GDD):
// facciones, la segunda clase de cada una, artefactos y hechizos marcados
// meta:true, y ventajas de inicio modestas. Todo vive en localStorage.

// Constantes de balance, mismo patron que ASEDIO en js/datos.js.
const ALMAS={porCombate:3,porJefe:25};
const PRECIOS={faccion:60,clase:25,contenido:20,ventaja:30,legendario:120};

// --- Legado: mejoras permanentes repetibles ---------------------------------
//
// Los desbloqueos son finitos: 945 almas compran facciones, clases, contenido y
// ventajas, y con ~38 almas por run eso se agota sobre la run 25. A partir de
// ahi terminar una partida dejaba de recompensar, porque la moneda ya no
// compraba nada. El legado es el sumidero: se puede comprar varias veces.
//
// CON TOPE A PROPOSITO. Sin limite, un veterano acumularia ventaja hasta romper
// el balance que costo tanto cuadrar; los topes acotan cuanto puede crecer.
// El precio sube con el nivel, asi que el ultimo escalon cuesta cinco veces el
// primero y las almas siguen valiendo algo mucho despues.
const LEGADO={
 oro:    {name:"💰 Arcas heredadas", desc:"+30 oro al empezar cada run",      max:5, base:40, efecto:30},
 vida:   {name:"❤️ Linaje robusto",   desc:"+6 vida del héroe",                max:5, base:40, efecto:6},
 tropa:  {name:"⚔️ Guardia personal", desc:"+2 tropas en tu pila inicial",     max:3, base:70, efecto:2},
 reroll: {name:"🔄 Consejo de guerra",desc:"+1 tirada al elegir héroe",        max:2, base:60, efecto:1}
};
function nivelLegado(clave){return (PROGRESO.legado&&PROGRESO.legado[clave])||0}
// El escalon N cuesta base*N: el primero vale `base` y el ultimo, mucho mas.
function precioLegado(clave){
 const l=LEGADO[clave];
 if(!l)return null;
 const nivel=nivelLegado(clave);
 return nivel>=l.max?null:l.base*(nivel+1);
}
function bonoLegado(clave){return nivelLegado(clave)*(LEGADO[clave]?LEGADO[clave].efecto:0)}
function comprarLegado(clave){
 const precio=precioLegado(clave);
 if(precio===null||PROGRESO.almas<precio)return false;
 PROGRESO.almas-=precio;
 PROGRESO.legado=PROGRESO.legado||{};
 PROGRESO.legado[clave]=nivelLegado(clave)+1;
 guardarProgreso();
 return true;
}

// Fragmentos de alma que deja esta run. Cuenta combates superados y si cayo
// el jefe (la "dificultad" del GDD, a falta de un selector). El factor de
// "faccion usada" se paga aqui abajo, en desbloquearFaccion: la primera vez
// que ganas con una faccion no suma almas extra, pero abre la puerta a las
// demas, que es su propio premio.
function almasGanadas(){
 const base=(S.stage||0)*ALMAS.porCombate;
 const bono=S.phase==="win"?ALMAS.porJefe:0;
 const total=base+bono;
 // La apuesta de la etapa 2: cerrarla paga el doble, caerse en ella se lleva la
 // mitad. Sin las dos mitades no habria apuesta — solo un premio por seguir.
 if((S.etapa||1)===2)return Math.round(total*(S.phase==="win"?2:0.5));
 return total;
}

// --- Almacen ------------------------------------------------------------
// Fuera del navegador (tests/entorno.js) no hay localStorage: un almacen en
// memoria de una linea sirve para lo mismo sin ensuciar el resto del codigo.
// Y dentro del navegador tampoco esta garantizado: con el almacenamiento
// bloqueado, LEER la propiedad lanza SecurityError en vez de dar undefined,
// asi que hace falta try/catch. Sin el, el juego ni arrancaba: pantalla negra.
const MEMORIA=(function(){
 const d={};
 return{getItem:k=>(k in d?d[k]:null),setItem:(k,v)=>{d[k]=v},removeItem:k=>{delete d[k]}};
})();
const ALMACEN=(function(){
 try{ return (typeof localStorage!=="undefined"&&localStorage)?localStorage:MEMORIA }
 catch(e){ return MEMORIA }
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
  aprendido:{},
  // Niveles comprados de cada mejora permanente (ver LEGADO).
  legado:{},
  // Vitrina de la portada (ver anotarRun): runs jugadas, ganadas y hasta que
  // combate se ha llegado.
  runs:0,victorias:0,mejorCombate:0,
  // Las TOPE_RECORDS mejores runs, ordenadas por puntuacion. Ver anotarRun.
  records:[]
 };
}
const TOPE_RECORDS=10;
// Se anota donde se cobran las almas, en defeat() y victory(): es el unico
// punto por el que pasa el final de una run, gane o pierda.
// Devuelve true si esta run ha batido el record, para poder cantarlo.
function anotarRun(gano){
 PROGRESO.runs=(PROGRESO.runs||0)+1;
 if(gano)PROGRESO.victorias=(PROGRESO.victorias||0)+1;
 const record=(S.stage||0)>(PROGRESO.mejorCombate||0);
 PROGRESO.mejorCombate=Math.max(PROGRESO.mejorCombate||0,S.stage||0);
 // La tabla de records se apunta aqui por lo mismo que los contadores: es el
 // unico sitio por el que pasa el final de una run. Se guarda el nombre de la
 // clase y de la faccion, no sus ids, para que la tabla siga leyendose aunque
 // algun dia se renombre el contenido (GDD, decision 7).
 const fac=FACCIONES[S.faccion];
 if(!Array.isArray(PROGRESO.records))PROGRESO.records=[];
 PROGRESO.records.push({
   heroe:S.heroName||"—",clase:S.heroClass||"—",faccion:fac?fac.name:"—",icono:fac?fac.icon:"",
   sprite:S.heroSprite||"",combates:S.stage||0,puntos:S.score||0,gano:!!gano,fecha:Date.now()
 });
 PROGRESO.records.sort((a,b)=>b.puntos-a.puntos||b.combates-a.combates);
 PROGRESO.records=PROGRESO.records.slice(0,TOPE_RECORDS);
 guardarProgreso();
 return record;
}

// --- Cerrar ventanas de consulta --------------------------------------------
// Solo las que se miran y se cierran (desbloqueos, records, ayuda) llevan X y
// responden a Esc. Las que obligan a decidir —elegir heroe, subir de nivel— no:
// cerrarlas dejaria la partida bloqueada sin ventana con la que seguir.
let cerrarVentana=null;
function botonCerrar(fn){
 cerrarVentana=fn;
 return `<button class="cerrarx" title="Cerrar (Esc)" onclick="cerrarVentanaActual()">✖</button>`;
}
function cerrarVentanaActual(){
 const fn=cerrarVentana;cerrarVentana=null;
 if(fn)fn();
}
// Las ventanas que obligan a decidir la borran al abrirse, para que Esc no
// arrastre la salida de la anterior y te saque de una partida en curso.
function sinCerrar(){cerrarVentana=null}
if(typeof document!=="undefined"&&document.addEventListener){
 document.addEventListener("keydown",e=>{
   if(e.key!=="Escape"||!cerrarVentana)return;
   const modal=document.getElementById("modal");
   if(!modal||modal.style.display==="none")return;
   cerrarVentanaActual();
 });
}

// Tus mejores runs. Es local a proposito: una clasificacion global necesitaria
// un servidor (el juego se abre con doble clic y Pages es estatico) y ademas
// seria falseable desde la consola, porque aqui la partida la lleva el cliente.
function mostrarRecords(){
 const b=document.getElementById("modalBox");
 b.className="modalbox";
 const lista=Array.isArray(PROGRESO.records)?PROGRESO.records:[];
 const filas=lista.map((r,i)=>{
   const dia=new Date(r.fecha).toLocaleDateString();
   return `<tr class="${i===0?"lider":""}">
     <td class="puesto">${i+1}</td>
     <td><span class="recheroe">${retratoHTML(r.sprite,"🧙")}</span></td>
     <td><b>${r.heroe}</b><div class="small">${r.clase} · ${r.icono} ${r.faccion}</div></td>
     <td class="cifra">${r.gano?"👑":"💀"} ${r.combates}</td>
     <td class="cifra puntos">${r.puntos}</td>
     <td class="small">${dia}</td></tr>`;
 }).join("");
 b.innerHTML=botonCerrar(mostrarMenuPrincipal)+`<h2>🏆 Tus mejores runs</h2>`
  +(filas
    ? `<table class="records"><thead><tr><th></th><th></th><th>Héroe</th><th>Combates</th><th>Puntos</th><th></th></tr></thead><tbody>${filas}</tbody></table>`
    : `<p class="hint">Todavía no has terminado ninguna run. Aquí se guardarán tus ${TOPE_RECORDS} mejores.</p>`)
  +`<div class="actions"><button onclick="mostrarMenuPrincipal()">⬅️ Volver</button></div>`;
 document.getElementById("modal").style.display="flex";
}

// --- Fin de la etapa 1: plantarse o doblar ----------------------------------
//
// Cae el Señor y la run NO se acaba: se decide. Cobrar sale con la victoria y
// las almas de siempre; seguir se juega la mitad de esas almas a cambio del
// doble largo — y de ver por fin la mitad de arriba del juego, que hasta ahora
// no aparecia ni en tu bando ni enfrente (medido: 83 unidades sin ver en doce
// runs).
function pantallaFinEtapa(){
 sinCerrar();
 S.phase="finetapa";
 const almas=almasGanadas();
 document.getElementById("modalBox").className="modalbox";
 document.getElementById("modalBox").innerHTML=
   `<h1 class="win">👑 ¡El Señor del Reino ha caído!</h1>`
  +`<p>Has cerrado la primera etapa con <b>${S.stage}</b> combates a la espalda.</p>`
  +`<div class="apuesta">`
   +`<div class="opcion"><b>🏅 Cobrar y terminar</b>`
    +`<span>Ganas la run. Te llevas <b>👻 ${almas}</b> fragmentos de alma, seguros.</span>`
    +`<button class="primario" onclick="cobrarEtapa()">Terminar aquí</button></div>`
   +`<div class="opcion"><b>💀 Seguir al Abismo</b>`
    +`<span>Ocho combates más y el <b>Tirano</b>. Saqueas el castillo del Señor: <b>+${TESORO_DEL_SENOR} oro</b> y el héroe curado. Aparecen las unidades de nivel alto, en los dos bandos, y da para levantar el castillo entero.<br>`
     +`Si caes ahí, te llevas <b>la mitad</b> de lo que tienes ahora. Si lo cierras, <b>el doble</b>.</span>`
    +`<button onclick="seguirEtapa()">Seguir</button></div>`
  +`</div>`;
 document.getElementById("modal").style.display="flex";
}
function cobrarEtapa(){
 S.phase="win";
 const almas=almasGanadas();
 PROGRESO.almas+=almas;
 const f=FACCIONES[S.faccion];
 pantallaFinDeRun(true,almas,anotarRun(true),
   `<p class="hint">${S.heroName}, ${S.heroClass}${f?" de "+f.name:""}, se retira tras matar al Señor.</p>`);
}
// El tesoro del Señor. NO es un regalo: es lo que hace que seguir sea posible.
// Medido — al matar al jefe llegas con el ejercito al ~45%, y el enemigo del
// combate 9 te sacaba ventaja (ratio 0.80 a su favor). Sin nada con lo que
// rehacerte, "seguir" no era una apuesta sino un suicidio. Y de paso es el oro
// que por fin permite levantar el castillo entero, que era la queja de origen:
// una run daba 1280 y el castillo cuesta 2400.
const TESORO_DEL_SENOR=700;
function seguirEtapa(){
 S.etapa=2;
 S.gold+=TESORO_DEL_SENOR;
 S.hero.hp=S.hero.maxHp;
 log(`💀 Saqueas el castillo del Señor: +${TESORO_DEL_SENOR} oro, y tu héroe se recupera.`);
 log("💀 Sigues hacia el Abismo. Ya no hay vuelta atrás.");
 // Se entra por la eleccion de camino, como cualquier otro combate.
 elegirCamino();
}

// Pantalla de fin de run, la misma gane o pierda: cambia el titulo y poco mas.
// Antes eran dos bloques de HTML duplicados, y el de victoria terminaba con una
// nota de desarrollo ("el siguiente modo sera Abismo infinito") justo en el
// momento de mas subidon del juego.
function pantallaFinDeRun(gano,almas,record,extra){
 sinCerrar();
 const titulo=gano
   ? `<h1 class="win">👑 ¡VICTORIA!</h1><p>Has derrotado al Señor del Reino.</p>`
   : `<h1 class="lose">💀 Derrota</h1><p>Tu héroe ha caído en el combate ${S.stage}.</p>`;
 const marca=record?` <b class="win">¡récord!</b>`:"";
 document.getElementById("modalBox").innerHTML=titulo
  +(extra||"")
  +`<p>Puntuación: <b>${S.score}</b> · Combates superados: <b>${S.stage}</b>${marca}</p>`
  +`<p>👻 Fragmentos de alma ganados: <b>${almas}</b> — tienes <b>${PROGRESO.almas}</b></p>`
  +`<p class="hint">${PROGRESO.runs} runs jugadas · ${PROGRESO.victorias||0} ganadas · mejor: combate ${PROGRESO.mejorCombate||0}</p>`
  +`<div class="actions">
     <button class="primario" onclick="newGame();showHeroSelection()">⚔️ Otra run</button>
     <button onclick="mostrarDesbloqueos()">🔓 Desbloqueos (${PROGRESO.almas})</button>
     <button onclick="mostrarRecords()">🏆 Récords</button>
     <button onclick="newGame();mostrarMenuPrincipal()">🏠 Menú</button>
    </div>`;
 document.getElementById("modal").style.display="flex";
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
 // Se copian TODAS las claves del progreso por defecto, no una lista escrita a
 // mano: esa lista ya se quedo corta dos veces (el legado y las pistas del
 // tutorial primero, los contadores de la portada despues) y "borrar progreso"
 // dejaba cosas puestas. Se muta el objeto en vez de reasignarlo porque
 // PROGRESO es la referencia que tiene todo el juego.
 const limpio=progresoPorDefecto();
 for(const clave of Object.keys(limpio))PROGRESO[clave]=limpio[clave];
}

let PROGRESO=cargarProgreso();

// --- Consultas ------------------------------------------------------------

// item.meta:true = solo cuenta si esta en PROGRESO.contenido. Vale igual
// para artefactos (js/datos.js) y hechizos (js/magia.js): un solo id, un
// solo mapa.
function contenidoDesbloqueado(item){return !item.meta||!!PROGRESO.contenido[item.id]}

function heroDesbloqueado(i){
 const h=HEROES[i];
 if(!h)return false;
 // Los legendarios se saltan el requisito de faccion a proposito: comprarlo es
 // la unica forma de jugar una faccion que aun no tienes. Ver HEROES.
 if(h.legendario)return !!PROGRESO.clases[h.id];
 if(!PROGRESO.facciones[h.faccion])return false;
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
 if(!h||h.claseInicial||h.legendario||!PROGRESO.facciones[h.faccion]||PROGRESO.clases[heroId])return false;
 if(PROGRESO.almas<PRECIOS.clase)return false;
 PROGRESO.almas-=PRECIOS.clase;PROGRESO.clases[heroId]=true;guardarProgreso();return true;
}
// Mismo mapa que las clases (son heroes), pero sin pedir la faccion y a su
// precio. Se separa para que la pantalla de desbloqueos no mezcle las dos.
function desbloquearLegendario(heroId){
 const h=HEROES.find(x=>x.id===heroId);
 if(!h||!h.legendario||PROGRESO.clases[heroId])return false;
 if(PROGRESO.almas<PRECIOS.legendario)return false;
 PROGRESO.almas-=PRECIOS.legendario;PROGRESO.clases[heroId]=true;guardarProgreso();return true;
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

// La portada. Es lo primero que ve alguien que abre el juego, asi que tiene que
// decir de que va antes que nada — de ahi el gancho bajo el titulo — y enseñar
// que hay detras: el desfile pinta los 19 heroes, los que no tienes en sombra.
// No usa una sola imagen nueva: son los sprites que ya viven en js/sprites.js.
function mostrarMenuPrincipal(){
 sinCerrar();
 const b=document.getElementById("modalBox");
 b.className="modalbox portada";
 const desfile=HEROES.map((h,i)=>{
   const abierto=heroDesbloqueado(i);
   return `<span class="retratillo${abierto?"":" cerrado"}${h.legendario?" legendario":""}" title="${abierto?h.n+" — "+h.cls:"Por desbloquear"}" style="--hc:${h.color}">${retratoHTML(h.id,h.ic)}</span>`;
 }).join("");
 const abiertas=Object.keys(PROGRESO.facciones).filter(f=>PROGRESO.facciones[f]).length;
 const estado=[`👻 <b>${PROGRESO.almas}</b> almas`,`🏰 <b>${abiertas}/8</b> facciones`]
   .concat(PROGRESO.runs?[`⚔️ <b>${PROGRESO.runs}</b> runs · <b>${PROGRESO.victorias||0}</b> ganadas`,
                          `🏆 mejor: combate <b>${PROGRESO.mejorCombate||0}</b>`]:[]).join(" · ");
 // Primera visita: lo que urge no es empezar, es entender el tablero.
 const novato=!Object.keys(PROGRESO.aprendido||{}).length&&!PROGRESO.runs;
 b.innerHTML=`<div class="portada-marca">
   <h1>Realmcrawl</h1>
   <p class="gancho">El combate de <i>Heroes III</i> en quince minutos</p>
  </div>
  <div class="desfile">${desfile}</div>
  <p class="hint estado">${estado}</p>
  <div class="actions portada-botones">
   <button class="${novato?"":"primario"}" onclick="newGame();showHeroSelection()">⚔️ Empezar run</button>
   <button onclick="mostrarDesbloqueos()">🔓 Desbloqueos (${PROGRESO.almas})</button>
   ${(PROGRESO.records||[]).length?`<button onclick="mostrarRecords()">🏆 Récords</button>`:""}
   <button class="${novato?"primario":""}" onclick="mostrarAyuda(true)">❓ Cómo se juega</button>
   <button onclick="alternarSilencio();mostrarMenuPrincipal()">${estaSilenciado()?"🔇":"🔊"} Sonido</button>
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
 const falta=Math.max(0,precio-PROGRESO.almas);
 // "No te llega" y "no lo tienes disponible todavia" no son lo mismo, y antes
 // los dos apagaban el boton sin decir cual de los dos era.
 const caro=!comprado&&disponible&&falta>0;
 const bloqueada=comprado||!disponible||caro;
 const pie=comprado?`<span class="hecho">✅ Desbloqueado</span>`
   :!disponible?`<span class="nodisp">🔒 Bloqueado</span>`
   :`<span class="coste">👻 ${precio}</span>${caro?`<span class="falta">te faltan ${falta}</span>`:""}`;
 return `<button class="unlock${caro?" caro":""}${comprado?" hecho":""}" ${bloqueada?"disabled":""} onclick="${comprado?"":onclick}">`
  +`<b>${titulo}</b><span class="udesc">${desc}</span><div class="uprecio">${pie}</div></button>`;
}
// Lo que de verdad quieres saber de una clase antes de gastarte las almas: con
// que empieza. Antes solo salia su pasiva, que no dice si es fragil o un tanque.
function fichaDeHeroe(h){
 const ejercito=h.faccionAlAzar
   ? "Tres pilas de la facción que le toque"
   : (h.startArmy||[]).map(([tipo,n])=>`${n} ${NOMBRES[tipo]?NOMBRES[tipo].name:tipo}`).join(", ");
 return `<span class="ustats">❤️${h.hp} ⚔️${h.atk} 🛡️${h.def} 👣${h.mv}</span>`
   +`<span class="uejercito">${ejercito||"Sin tropas: empieza comprando"}</span>`
   +`<span class="upasiva">${h.pt}</span>`;
}

function mostrarDesbloqueos(){
 const b=document.getElementById("modalBox");
 b.className="modalbox wide";

 const facciones=Object.keys(FACCIONES).filter(f=>FACCIONES[f].contenido&&FACCIONES[f].jugable!==false&&f!=="castillo")
   .map(f=>{const fac=FACCIONES[f],hecho=!!PROGRESO.facciones[f];
     // Con qué clases vienes, por su nombre: "2 clases" no dice a qué juegas.
     const suyas=HEROES.filter(h=>h.faccion===f&&!h.legendario).map(h=>h.cls).join(" y ");
     return tarjetaDesbloqueo(`${fac.icon} ${fac.name}`,
       `<span class="udesc2">14 unidades, los 7 niveles con sus mejoras.</span><span class="uejercito">Clases: ${suyas}</span>`,
       PRECIOS.faccion,hecho,`desbloquearYRedibujar('faccion','${f}')`);}).join("");

 const clases=HEROES.filter(h=>!h.claseInicial&&!h.legendario).map(h=>{
     const fac=FACCIONES[h.faccion],facAbierta=!!PROGRESO.facciones[h.faccion],hecho=!!PROGRESO.clases[h.id];
     const desc=facAbierta
       ? `<span class="udesc2">${h.n} · ${fac.icon} ${fac.name}</span>${fichaDeHeroe(h)}`
       : `<span class="udesc2">Requiere ${fac.icon} ${fac.name}</span>`;
     return tarjetaDesbloqueo(`${h.ic} ${h.cls}`,desc,PRECIOS.clase,hecho,`desbloquearYRedibujar('clase','${h.id}')`,facAbierta);
   }).join("");

 // Los legendarios van en su propia seccion y sin "Requiere tal faccion": lo
 // que los hace caros es justo que no la piden.
 const legendarios=HEROES.filter(h=>h.legendario).map(h=>{
     const fac=FACCIONES[h.faccion],hecho=!!PROGRESO.clases[h.id];
     const donde=h.faccionAlAzar?"Facción al azar":`${fac.icon} ${fac.name}`;
     return tarjetaDesbloqueo(`${h.ic} ${h.n} <span class="raritypill" style="--rc:#e8bd55">Legendario</span>`,
       `<span class="udesc2">${h.cls} · ${donde}</span>${fichaDeHeroe(h)}`,
       PRECIOS.legendario,hecho,`desbloquearYRedibujar('legendario','${h.id}')`);
   }).join("");

 const contenido=[...ARTIFACT_POOL.filter(a=>a.meta),...Object.keys(HECHIZOS).filter(id=>HECHIZOS[id].meta).map(id=>({...HECHIZOS[id],id,esHechizo:true}))]
   .map(c=>{const hecho=!!PROGRESO.contenido[c.id];
     const nombre=c.esHechizo?`${c.icon} ${c.name}`:c.name;
     const desc=c.esHechizo?`${ESCUELAS[c.escuela].name} · ${c.desc}`:c.desc;
     return tarjetaDesbloqueo(nombre,desc,PRECIOS.contenido,hecho,`desbloquearYRedibujar('contenido','${c.id}')`);}).join("");

 const ventajas=Object.keys(PROGRESO.ventajas).map(clave=>{
     const v=NOMBRE_VENTAJA[clave],hecho=PROGRESO.ventajas[clave];
     return tarjetaDesbloqueo(v.name,v.desc,PRECIOS.ventaja,hecho,`desbloquearYRedibujar('ventaja','${clave}')`);}).join("");

 // El legado se puede comprar varias veces, asi que su tarjeta enseña el nivel
 // y el precio del siguiente escalon, no un "comprado" a secas.
 const legado=Object.keys(LEGADO).map(clave=>{
   const l=LEGADO[clave],nivel=nivelLegado(clave),precio=precioLegado(clave),alTope=precio===null;
   const titulo=`${l.name} <span class="raritypill" style="--rc:#e8bd55">${nivel}/${l.max}</span>`;
   const desc=alTope?`${l.desc} · al máximo`:`${l.desc} · acumulado: +${bonoLegado(clave)}`;
   return tarjetaDesbloqueo(titulo,desc,alTope?0:precio,alTope,`comprarLegadoYRedibujar('${clave}')`);
 }).join("");

 // La chapa de almas se queda pegada arriba: la pantalla es larga y con el
 // saldo solo en la cabecera dejabas de verlo en cuanto bajabas.
 b.innerHTML=`<div class="descab">
    <div><h2>🔓 Desbloqueos</h2>
     <span class="hint">Los desbloqueos añaden opciones; el legado, potencia acotada.</span></div>
    <div class="bolsa almas"><span class="oro">👻 ${PROGRESO.almas}</span><span class="hint">tus almas</span></div>
    ${botonCerrar(mostrarMenuPrincipal)}
   </div>
  <h3 class="shopsec">Legado permanente</h3><div class="shopgrid">${legado}</div>
  <h3 class="shopsec">Facciones</h3><div class="shopgrid">${facciones||"<p class='hint'>Nada que desbloquear.</p>"}</div>
  <h3 class="shopsec">Clases</h3><div class="shopgrid">${clases}</div>
  <h3 class="shopsec">Héroes legendarios</h3><p class="hint">No necesitan su facción: comprarlos es la única forma de jugar una que aún no tienes.</p><div class="shopgrid">${legendarios}</div>
  <h3 class="shopsec">Artefactos y hechizos</h3><div class="shopgrid">${contenido||"<p class='hint'>Nada que desbloquear.</p>"}</div>
  <h3 class="shopsec">Ventajas de inicio</h3><div class="shopgrid">${ventajas}</div>
  <div class="actions"><button onclick="if(confirm('¿Borrar todo el progreso? No se puede deshacer.')){borrarProgreso();mostrarDesbloqueos();}">🗑️ Borrar progreso</button><button onclick="mostrarMenuPrincipal()">⬅️ Volver</button></div>`;
 document.getElementById("modal").style.display="flex";
}
function desbloquearYRedibujar(tipo,id){
 if(tipo==="faccion")desbloquearFaccion(id);
 else if(tipo==="clase")desbloquearClase(id);
 else if(tipo==="legendario")desbloquearLegendario(id);
 else if(tipo==="contenido")desbloquearContenido(id);
 else if(tipo==="ventaja")comprarVentaja(id);
 mostrarDesbloqueos();
}
function comprarLegadoYRedibujar(clave){
 if(comprarLegado(clave))sonar("compra");
 mostrarDesbloqueos();
}
