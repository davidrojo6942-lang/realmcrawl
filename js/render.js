// Realmcrawl — render: tablero, panel lateral, acciones y modales.

// Todo lo que se dibuja en el tablero pasa por aqui: una capa de imagen con el
// sprite de la unidad. Si el id todavia no tiene sprite (js/sprites.js), la
// misma capa muestra el marcador provisional. Cambiar el arte no toca el render.
function spriteHTML(id,marcador,rareza){
 const sp=spriteDe(id);
 if(sp)return `<span class="sprite" style="background-image:url('${sp}')"></span>`;
 // Sin arte todavia (108 de 116): en vez de un emoji suelto sobre un disco, el
 // marcador lleva el color de rareza de su ficha y un halo. Se lee como una
 // pieza de juego a proposito y no como un hueco por rellenar, y vale para
 // todas las unidades que aun no tienen sprite.
 const color=(rareza&&RARITY_COLORS[rareza])||"#9aa5b1";
 return `<span class="sprite marcador" style="--rc:${color}">${marcador}</span>`;
}

// Retrato de heroe: el mismo dibujo que lleva en el tablero, para que reconozcas
// a tu clase en el panel y en la eleccion. Si algun dia falta el sprite, cae al
// emoji de siempre y no se rompe nada.
function retratoHTML(idHeroe,emoji){
 const sp=spriteDe(idHeroe);
 return sp?`<span class="retrato" style="background-image:url('${sp}')"></span>`:`<span>${emoji}</span>`;
}

// Arco o espada para la chapa del numero, dibujados para verse a 10 px.
//
// Aqui NO valen los emoji: probados a ese tamaño, ⚔️ colapsa en una "×" y 🏹 no
// se distingue de una mancha. Dos trazos rectos si se leen. Usan currentColor,
// asi que heredan el dorado, el azul o el rojo de la chapa sin duplicar reglas.
function iconoAlcance(dispara){
 const t='fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"';
 const dibujo=dispara
   // Arco: el arco, la cuerda y la flecha apuntando fuera.
   ? `<path d="M3.2 1.2 A5 5 0 0 1 3.2 8.8" ${t}/><path d="M3.2 1.2 L3.2 8.8" ${t} stroke-width="1"/><path d="M2.4 5 L8.6 5" ${t}/>`
   // Espada: hoja vertical y guarda cruzada.
   : `<path d="M5 1 L5 9" ${t}/><path d="M2.6 6.4 L7.4 6.4" ${t}/>`;
 return `<svg class="alcance" viewBox="0 0 10 10" aria-hidden="true">${dibujo}</svg>`;
}

// Iconos de habilidad de una ficha, con el nombre en el tooltip.
function habsHTML(ficha){
 return habsDe(ficha).map(k=>{
   const h=HABILIDADES[k];
   const valor=ficha.hab[k];
   let detalle="";
   if(typeof valor==="number")detalle=" "+valor+"%";
   else if(valor&&valor.efecto&&EFECTOS[valor.efecto])detalle=" ("+EFECTOS[valor.efecto].name+")";
   return `<span class="hab" title="${h.name}${detalle}: ${h.desc}">${h.icon}</span>`;
 }).join("");
}

// Efectos activos de una unidad concreta, para el tablero y el panel.
function efectosHTML(u){
 return efectosDe(u).map(e=>{
   const info=EFECTOS[e.tipo];
   return `<span class="efecto" title="${info.name}: ${info.desc} (${e.rondas} ronda${e.rondas>1?"s":""})">${info.icon}</span>`;
 }).join("");
}

function pick3Heroes(){
 // Solo entran heroes de facciones desbloqueadas (js/progreso.js): "empiezas
 // solo con Castillo" del GDD.
 const pool=HEROES.map((h,i)=>i).filter(heroDesbloqueado);
 const picks=[];for(let k=0;k<3&&pool.length;k++)picks.push(pool.splice(rand(pool.length),1)[0]);
 return picks;
}
function showHeroSelection(){
 S.phase="herosel";
 if(!S.heroSelectPool)S.heroSelectPool=pick3Heroes();
 renderHeroSelection();
}
function rerollHeroSelection(){
 if((S.heroRerollsLeft||0)<=0){log("No te quedan rerolls.");return}
 S.heroRerollsLeft--;
 S.heroSelectPool=pick3Heroes();
 renderHeroSelection();
}
function renderHeroSelection(){
 sinCerrar();
 const b=document.getElementById("modalBox");
 b.className="modalbox wide";
 const cards=S.heroSelectPool.map(i=>{const h=HEROES[i];// La Errante no puede anunciar faccion: la suya se sortea al confirmarla.
const f=h.faccionAlAzar?{name:"Facción al azar",icon:"🎲",color:"#5fb0b7"}:(FACCIONES[h.faccion]||{name:"—",icon:"",color:"#55637f"});return `<button class="choice herocard" style="--hc:${h.color}" onclick="selectHero(${i})"><div class="portrait" style="--hc:${h.color}">${retratoHTML(h.id,h.ic)}</div><strong>${h.n}</strong><div class="small">${h.cls}</div><div class="faccion" style="--fc:${f.color}">${f.icon} ${f.name}</div><div class="small statsheroe"><span title="Vida del heroe: si llega a cero, la run termina">❤️ ${h.hp} vida</span> · <span title="Ataque: sube el daño de sus tropas">⚔️ ${h.atk} ataque</span> · <span title="Defensa: baja el daño que recibe">🛡️ ${h.def} defensa</span> · <span title="Velocidad: tambien decide quien actua antes">👣 ${h.mv} velocidad</span></div><div class="quote">"${h.quote}"</div><div class="small hp-passive">${h.pt}</div></button>`;}).join("");
 // En la primera partida solo hay una clase desbloqueada: prometer "elige uno
 // de estos 3" y enseñar uno, con un reroll que no puede cambiar nada, es
 // mentirle al jugador en su primera pantalla.
 const cuantos=S.heroSelectPool.length;
 const hayDondeElegir=cuantos>1;
 // El reroll solo sirve si quedan heroes fuera de la mano actual.
 const puedeCambiar=HEROES.map((h,i)=>i).filter(heroDesbloqueado).length>cuantos;
 const intro=hayDondeElegir
   ? `Elige uno de estos ${cuantos} héroes, cada uno con su propio ejército inicial.`
   : `De momento solo tienes esta clase. Gana fragmentos de alma para desbloquear más héroes y facciones.`;
 const acciones=(hayDondeElegir&&puedeCambiar)
   ? `<div class="actions"><button onclick="rerollHeroSelection()" ${(S.heroRerollsLeft||0)<=0?"disabled":""}>🔄 Volver a tirar (quedan ${S.heroRerollsLeft||0})</button></div>`
   : "";
 b.innerHTML=`<h2>🧙 ${hayDondeElegir?"Elige tu héroe":"Tu héroe"}</h2><p class="hint">${intro}</p><div class="herogrid">${cards}</div>${acciones}`;
 document.getElementById("modal").style.display="flex";
}
function selectHero(i){
 const h=HEROES[i];if(!h)return;
 // La vida del legado se suma aqui, sobre la de la clase.
 T.hero.name=h.n;T.hero.icon=h.ic;T.hero.hp=h.hp+bonoLegado("vida");T.hero.atk=h.atk;T.hero.def=h.def;T.hero.mv=h.mv;
 if(h.apply)h.apply();
 S.hero={...T.hero,id:"hero",hp:T.hero.hp,maxHp:T.hero.hp,x:S.hero.x,y:S.hero.y,alive:true};
 S.heroSprite=h.id;S.heroName=h.n;S.heroIcon=h.ic;S.heroClass=h.cls;S.passive=h.pt;S.heroColor=h.color;S.heroQuote=h.quote;
 // La clase fija la faccion de toda la run: a partir de aqui solo se recluta
 // y se mejora dentro de ella. La Errante la sortea entre las ocho, incluidas
 // las que el jugador no ha comprado: es su gracia (ver HEROES legendarios).
 S.faccion=h.faccion;
 if(h.faccionAlAzar){
   const todas=faccionesJugables();
   S.faccion=todas[rand(todas.length)];
 }
 S.botinSiempre=!!h.botinSiempre;
 if(h.oroInicial)S.gold=h.oroInicial+bonoLegado("oro");
 if(h.castilloInicial)S.castillo.nivel=h.castilloInicial;
 S.reanima=h.reanima||0;
 S.sacrificio=h.sacrificio||0;
 // Hay clases que nacen con el libro: es un dato del heroe, no un caso
 // especial de la faccion magica.
 if(h.libro){S.libro=true;aprenderHechizosIniciales(2)}
 // Ventaja de inicio "empieza con un hechizo": si la clase ya trae libro, un
 // hechizo mas; si no lo trae, se lo concede. Nunca duplica lo de la clase.
 if(PROGRESO.ventajas.hechizoInicial){
   if(!S.libro)S.libro=true;
   aprenderHechizosIniciales(1);
 }
 S.units=[];
 // El legado engorda la PRIMERA pila, no todas: asi no multiplica el ejercito
 // entero, que es lo que descuadraria el balance.
 const extra=bonoLegado("tropa");
 // La Errante no puede traer ejercito escrito: su faccion no se sabe hasta
 // aqui. Se le arma con los dos primeros niveles de la que le haya tocado.
 // Tres pilas, como casi todas las clases: con dos se medio al 30%, el suelo
 // del rango, y el numero de pilas de salida es la palanca que mas manda.
 const ejercito=h.faccionAlAzar
   ?[["unidad_"+S.faccion+"_1",10],["unidad_"+S.faccion+"_2",5],["unidad_"+S.faccion+"_3",4]]
   :(h.startArmy||[]);
 ejercito.forEach(([type,n],i)=>S.units.push(makeUnit(type,n+(i===0?extra:0),1,4)));
 document.getElementById("modalBox").className="modalbox";
 document.getElementById("modal").style.display="none";
 const f=FACCIONES[S.faccion];
 log(`🧙 Eliges a ${h.n}, ${h.cls} de ${f?f.name:"sin facción"}. ${h.pt}`);
 // El Mercenario sale sin tropas: si fuese derecho al combate lucharia solo
 // con el heroe y sus 450 oro sin gastar. Pasa por el castillo primero, que es
 // justo su fantasia. leaveShop() arranca el combate al salir.
 if(h.castilloInicial){shop(false);return}
 startCombat();
}
// --- Elegir camino ----------------------------------------------------------
// Tras cada victoria, antes de la tienda: eliges viendo el ejercito enemigo
// EXACTO y la recompensa. El orden importa — si eligieras despues de comprar,
// comprarias a ciegas, y la gracia es preparar el ejercito contra lo que viene.
function elegirCamino(){
 // Antes del jefe no hay ramas: el Señor es el final y es uno solo.
 if(S.stage>=ultimoCombateDeEtapa()){abrirTienda();return}
 S.phase="camino";
 sinCerrar();
 S.caminos=generarCaminos(S.stage+1,S.faccion);
 renderCaminos();
}
function renderCaminos(){
 const cartas=S.caminos.map((c,i)=>{
   const tropas=c.enemigos.reduce((n,[,cuantas])=>n+cuantas,0);
   const filas=c.enemigos.map(([tipo,cuantas])=>{
     const t=T[tipo];
     return `<div class="enemigo">${spriteHTML(tipo,t.icon,t.rarity)}`
      +`<span><b>${t.name}</b> ×${cuantas}<div class="small">⚔️${t.atk} 🛡️${t.def} ❤️${t.hp}${t.ranged?" 🏹":""}${habsHTML(t)}</div></span></div>`;
   }).join("");
   const premio=[`🪙 ×${c.oro.toFixed(1)} de oro`];
   if(c.botin)premio.push("💠 artefacto garantizado");
   return `<button class="choice camino" onclick="tomarCamino(${i})">`
    +`<strong>${c.name}</strong><div class="small">${c.desc}</div>`
    +`<div class="enemigos">${filas}</div>`
    +`<div class="small totaltropas">${tropas} tropas enemigas</div>`
    +`<div class="premio">${premio.join(" · ")}</div></button>`;
 }).join("");
 const b=document.getElementById("modalBox");
 b.className="modalbox wide";
 b.innerHTML=`<h2>🧭 ¿Por dónde sigues?</h2>`
  +`<p class="hint">Combate ${S.stage+1} de ${ultimoCombateDeEtapa()}${(S.etapa||1)===2?" · etapa 2":""}. Verás exactamente a quién te enfrentas: elige sabiendo lo que hay, y después pasa por el castillo a prepararte.</p>`
  +`<div class="caminos">${cartas}</div>`;
 document.getElementById("modal").style.display="flex";
}
function tomarCamino(i){
 const c=S.caminos&&S.caminos[i];
 if(!c)return;
 S.caminoElegido=c;
 log(`🧭 Tomas el ${c.name.replace(/^\S+\s/,"")}: ${c.enemigos.reduce((n,[,q])=>n+q,0)} tropas enemigas.`);
 abrirTienda();
}
function showChoices(title,sub,choices){
 sinCerrar();
 S.pending=choices;document.getElementById("modalBox").innerHTML=`<h2>${title}</h2><p class="hint">${sub}</p><div class="choices">${choices.map((c,i)=>`<button class="choice" onclick="choose(${i})"><strong>${c[0]}</strong><span>${c[1]}</span></button>`).join("")}</div>`;document.getElementById("modal").style.display="flex";
}
function choose(i){
  if(!S.pending || !S.pending[i]) return;
  const wasLevel=S.phase==="level";
  const action=S.pending[i][2];
  S.pending=null;
  if(typeof action==="function") action();
  document.getElementById("modal").style.display="none";
  // Tras subir de nivel toca elegir camino, no ir derecho a la tienda: el
  // orden es victoria -> camino -> tienda, para que compres sabiendo a que te
  // enfrentas.
  if(wasLevel) elegirCamino();
  render();
}

function abrirHechizos(){S.mostrandoHechizos=!S.mostrandoHechizos;render()}
function elegirHechizo(id){
 const motivo=motivoNoLanzar(id);
 if(motivo){log("⚠️ "+motivo);render();return}
 S.hechizoPendiente=id;S.mostrandoHechizos=false;render();
}
function cancelarHechizo(){S.hechizoPendiente=null;render()}

function resetFx(){S.fxAtk=[];S.fxHurt=[];S.fxDir={};S.fxProj=[];S.fxMove={};S.fxTiro=[];S.fxEspada=[]}
function render(){
 document.getElementById("stats").innerHTML=`<span class="pill">🪙 ${S.gold}</span><span class="pill">⚔️ Combate ${S.stage}</span><span class="pill">🏆 ${S.score}</span>`;
 document.getElementById("encounter").textContent=S.stage?"Encuentro "+S.stage:"Preparación";
 document.getElementById("phase").textContent=S.phase==="combat"?"Ronda "+(S.round||1):"";
 document.getElementById("heroName").textContent=S.heroName||"Ardan";
 document.getElementById("heroIcon").innerHTML=retratoHTML(S.heroSprite,S.heroIcon||"🧙");
 document.getElementById("heroIcon").style.setProperty("--hc",S.heroColor||"#55637f");
 document.getElementById("quote").textContent=S.heroQuote?`"${S.heroQuote}"`:"";
 document.getElementById("lvl").textContent=S.level;document.getElementById("xp").textContent=S.xp;document.getElementById("xpn").textContent=S.level*20;
 document.getElementById("hhp").textContent=Math.max(0,S.hero.hp)+"/"+S.hero.maxHp;
 document.getElementById("hatk").textContent=T.hero.atk+S.buffs.heroAtk+S.buffs.allAtk;
 document.getElementById("hdef").textContent=T.hero.def+S.buffs.heroDef+S.buffs.allDef;
 document.getElementById("hmv").textContent=T.hero.mv+(S.buffs.heroMv||0);
 const signo=v=>(v>0?"+":"")+v;
 // Cada numero dice lo que HACE, no solo cuanto vale. "Moral 0" no significa
 // nada para quien empieza; "cada punto da un 8% de turno extra", si. Cada
 // punto vale un 8% (js/combate.js, tiradaFavorable).
 const moral=S.buffs.moral,suerte=S.buffs.suerte;
 const explicaMoral=moral>0?`${moral*8}% de actuar dos veces`
   :moral<0?`${-moral*8}% de perder el turno`:"sin efecto";
 const explicaSuerte=suerte>0?`${suerte*8}% de daño doble`:"sin efecto";
 const trozos=[
   `<span title="Moral: cada punto da un 8% de turno extra; en negativo, de quedarse paralizada.">😊 Moral ${signo(moral)} <i>(${explicaMoral})</i></span>`,
   `<span title="Suerte: cada punto da un 8% de que el golpe haga el doble de daño.">🍀 Suerte ${signo(suerte)} <i>(${explicaSuerte})</i></span>`
 ];
 if(S.libro)trozos.push(
   `<span title="Maná: se gasta al lanzar hechizos y se rellena entero en cada combate.">🔷 Maná ${S.mana}/${S.manaMax}</span>`,
   `<span title="Poder mágico: cuánto pega o cura cada hechizo.">🔮 Poder ${poderMagico()}</span>`,
   `<span title="Conocimiento: multiplica tu maná máximo.">📚 Conocimiento ${conocimiento()}</span>`);
 document.getElementById("hanimo").innerHTML=trozos.join(" · ");
 document.getElementById("hbar").style.width=Math.max(0,100*S.hero.hp/S.hero.maxHp)+"%";
 const fac=FACCIONES[S.faccion];
 document.getElementById("passive").innerHTML=(fac?`<b>Facción:</b> <span style="color:${fac.color}">${fac.icon} ${fac.name}</span><br>`:"")
   +(S.heroClass?`<b>Clase:</b> ${S.heroClass}<br>`:"")+"<b>Pasiva:</b> "+(S.passive||"Elige un héroe al inicio.");
 // Cual de TUS pilas es la que actua, sin tener que buscarla en el tablero.
 const enTurno=S.phase==="combat"?currentActor():null;
 document.getElementById("army").innerHTML=S.units.filter(u=>u.alive&&u.n>0).map(u=>{
   const t=T[u.type];
   const atk=t.atk+bonoPorTipo(u)+S.buffs.allAtk;
   const def=t.def+S.buffs.allDef;
   return `<div class="armyrow${enTurno&&enTurno.id===u.id?" actuando":""}"><span>${t.icon} ${t.name} ${t.rarity?`<span class="raritypill" style="--rc:${RARITY_COLORS[t.rarity]}">${t.rarity}</span>`:""}<div class="small">⚔️${atk} 🛡️${def} ❤️${t.hp}${t.ranged?" 🏹":""}${habsHTML(t)}${efectosHTML(u)}</div></span><b>${u.n}</b></div>`;
 }).join("")||"<span class='lose'>Sin tropas</span>";
 document.getElementById("items").innerHTML=equipoHTML();
 const bs=document.getElementById("btnSonido");
 if(bs)bs.textContent=estaSilenciado()?"🔇 Silencio":"🔊 Sonido";
 renderBoard();renderActions();
}
// --- Equipo del heroe ------------------------------------------------------
// Las siete ranuras siempre a la vista, ocupadas o no: se ve de un vistazo lo
// que llevas y lo que te falta. Debajo, lo que espera en la mochila.
function equipoHTML(){
 const filas=resumenEquipo().map(({ranura,art})=>{
   if(!art)return `<div class="ranura vacia"><span class="rnom">${ranura.icon} ${ranura.name}</span><span class="small">—</span></div>`;
   return `<div class="ranura"><span class="rnom" title="${art.desc}">${art.name}</span>`
     +`<button class="quitar" onclick="quitarEquipo('${ranura.id}')" title="Guardar en la mochila">✖</button></div>`;
 }).join("");
 const mochila=(S.mochila||[]).map(id=>{
   const a=artefactoPorId(id);if(!a)return "";
   const hueco=ranuraLibrePara(a);
   return `<button class="enmochila" onclick="ponerEquipo('${id}')" title="${a.desc}${hueco?"":" — la ranura está ocupada: sustituirá a lo que lleves"}">${a.name}</button>`;
 }).join("");
 // Lo que no se lleva puesto (libro, pergaminos, reliquia del jefe) sigue
 // siendo una lista: son efectos permanentes, no equipo.
 const otros=(S.items||[]).length?`<div class="otrositems"><span class="small">Además</span>${S.items.map(x=>"• "+x).join("<br>")}</div>`:"";
 return filas+(mochila?`<div class="mochila"><span class="small">Mochila</span>${mochila}</div>`:"")+otros;
}
function quitarEquipo(ranura){desequipar(ranura);render()}
function ponerEquipo(id){equiparDesdeMochila(id);render()}

// --- Tactil -----------------------------------------------------------------
// Con raton, antes de atacar ves el dano estimado al pasar por encima y la
// ficha con Shift. Con el dedo no existe ninguna de las dos cosas, asi que un
// solo toque atacaria a ciegas. En pantalla tactil el primer toque sobre un
// enemigo ENSEÑA, y el segundo confirma; con raton se ataca de un clic, como
// estaba. La deteccion es por tipo de puntero, no por ancho de pantalla: un
// portatil tactil pequeño sigue teniendo raton.
function esTactil(){
 return typeof window!=="undefined"&&window.matchMedia
   ? window.matchMedia("(pointer: coarse)").matches : false;
}
// Enseña ficha y dano estimado anclados a la casilla, sin necesidad de raton.
function mostrarInfoTactil(objetivo,celda){
 if(!celda||!celda.getBoundingClientRect)return;
 const r=celda.getBoundingClientRect();
 const falso={clientX:r.left+r.width/2,clientY:r.top+r.height/2};
 const actor=currentActor();
 if(actor)mostrarDano(actor,objetivo,falso);
 pintarFicha(objetivo.id,celda);
}

// --- Cursor de ataque y eleccion de flanco ---------------------------------
// La espada apunta al lado por el que se entra, el arco sale cuando de verdad
// se va a disparar. Se dibujan como SVG en un data: URI en vez de siete
// imagenes sueltas: una sola forma girada al angulo que haga falta.
function cursorSVG(dibujo,ang){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">`
   +`<g transform="rotate(${Math.round(ang)} 16 16)">${dibujo}</g></svg>`;
 return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 16 16, crosshair`;
}
// El dibujo de la espada, aparte del cursor: lo usan los dos. El cursor la
// enseña apuntando al flanco por el que vas a entrar, y el golpe la deja caer
// sobre el defensor (ver .espadazo en styles.css).
const DIBUJO_ESPADA=
   `<path d="M5 16 L21 16" stroke="#000" stroke-width="7" stroke-linecap="round"/>`
  +`<path d="M5 16 L21 16" stroke="#e9ecf5" stroke-width="3.5" stroke-linecap="round"/>`
  +`<path d="M20 10 L30 16 L20 22 Z" fill="#e9ecf5" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/>`
  +`<path d="M10 9 L10 23" stroke="#000" stroke-width="6" stroke-linecap="round"/>`
  +`<path d="M10 9 L10 23" stroke="#c79b3f" stroke-width="3" stroke-linecap="round"/>`;
function cursorEspada(ang){return cursorSVG(DIBUJO_ESPADA,ang)}
// La misma espada como imagen suelta, para pintarla encima de quien recibe.
function imagenEspada(){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${DIBUJO_ESPADA}</svg>`;
 return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
function cursorArco(){
 return cursorSVG(
   `<path d="M11 3 Q24 16 11 29" fill="none" stroke="#000" stroke-width="7" stroke-linecap="round"/>`
  +`<path d="M11 3 Q24 16 11 29" fill="none" stroke="#c79b3f" stroke-width="3.5" stroke-linecap="round"/>`
  +`<path d="M11 3 L11 29" stroke="#000" stroke-width="4"/>`
  +`<path d="M11 3 L11 29" stroke="#cfd6e6" stroke-width="1.5"/>`
  +`<path d="M4 16 L29 16" stroke="#000" stroke-width="5" stroke-linecap="round"/>`
  +`<path d="M4 16 L29 16" stroke="#e9ecf5" stroke-width="2" stroke-linecap="round"/>`,0);
}
let aproxMarcada=null;
function celdaEn(x,y){
 const b=document.getElementById("board");
 return b&&b.children?b.children[y*W+x]:null;
}
function limpiarAprox(){
 if(aproxMarcada&&aproxMarcada.classList)aproxMarcada.classList.remove("aprox");
 aproxMarcada=null;
}
function marcarAprox(c){
 limpiarAprox();
 if(!c)return;
 const el=celdaEn(c.x,c.y);
 if(el&&el.classList){el.classList.add("aprox");aproxMarcada=el}
}

// Hasta donde llega un enemigo, al pasarle el raton por encima. Se pinta con la
// misma funcion que calcula tu movimiento, asi que dice la verdad: cuenta sus
// puntos de movimiento, el vuelo, los obstaculos y quien le corta el paso.
//
// Va como CONTORNO y no como relleno a proposito: en tu turno esas casillas ya
// estan pintadas de azul (tu movimiento) y de rojo (ataque), y un tercer relleno
// encima seria ilegible. El contorno se superpone sin pelearse.
let alcanceMarcado=[];
function limpiarAlcance(){
 alcanceMarcado.forEach(el=>{if(el&&el.classList)el.classList.remove("amenaza")});
 alcanceMarcado=[];
}
function marcarAlcance(u){
 limpiarAlcance();
 if(S.phase!=="combat"||!u||!u.alive)return;
 // key(x,y) es y*W+x (js/util.js), que es justo el indice de la casilla dentro
 // del tablero: no hace falta deshacer la clave para encontrar el elemento.
 const b=document.getElementById("board");
 if(!b||!b.children)return;
 casillasAlcanzables(u).forEach(k=>{
   const el=b.children[k];
   if(el&&el.classList){el.classList.add("amenaza");alcanceMarcado.push(el)}
 });
}
// Al pasear el raton por encima de un enemigo: el angulo respecto al centro de
// su casilla decide por que lado se entra. No repinta el tablero — solo cambia
// el cursor y la casilla resaltada — porque esto se dispara en cada pixel.
function flanco(id,celda,ev){
 if(S.phase!=="combat")return;
 const actor=currentActor(),objetivo=findId(id);
 if(!actor||!objetivo||!isPlayerActor(actor)||!S.enemy.includes(objetivo))return;
 const info=unitInfo(actor),dist=d(actor,objetivo);
 const tira=actor.id!=="hero"&&info.ranged&&(S.shots[actor.id]||0)>0;
 if(dist<=1||(tira&&lineaDeTiro(actor,objetivo))){
   // Golpea desde donde esta: no hay flanco que elegir.
   celda.style.cursor=dist<=1?cursorEspada(anguloEntre(actor,objetivo)):cursorArco();
   limpiarAprox();
   mostrarDano(actor,objetivo,ev);
   return;
 }
 const r=celda.getBoundingClientRect();
 if(!r.width)return;
 const ang=Math.atan2(ev.clientY-(r.top+r.height/2),ev.clientX-(r.left+r.width/2))*180/Math.PI;
 const desde=casillaDeAproximacion(actor,objetivo,ang);
 if(!desde){
   // Ni alcanza ni puede cargar: que se note que ahi no hay ataque.
   celda.style.cursor="not-allowed";limpiarAprox();ocultarDano();
   return;
 }
 S.dirAtaque=ang;
 celda.style.cursor=cursorEspada(anguloEntre(desde,objetivo));
 marcarAprox(desde);
 mostrarDano(actor,objetivo,ev);
}

// Lo minimo para decidir el golpe, pegado al cursor: cuanto dano y cuantas
// bajas. Sustituye al panel que antes exigia un primer clic de confirmacion.
function cajaDano(){
 let caja=document.getElementById("danoest");
 if(!caja){caja=document.createElement("div");caja.id="danoest";caja.className="danoest";document.body.appendChild(caja);}
 return caja;
}
function ocultarDano(){const c=document.getElementById("danoest");if(c)c.style.display="none"}
function mostrarDano(actor,objetivo,ev){
 const est=estimateAttack(actor,objetivo);
 const caja=cajaDano();
 const dmg=est.critHigh>est.lowTotal?`${est.lowTotal}–${est.critHigh}`:`${est.lowTotal}`;
 const avisos=[est.habs.includes("dobleAtaque")?"golpea dos veces":"",
               est.habs.includes("area")?"salpica a los de al lado":"",
               est.sinRespuesta?"sin contraataque":"",
               est.habs.includes("drenaje")?"drena vida":""].filter(Boolean).join(" · ");
 caja.className="danoest";
 caja.innerHTML=`<b>💥 ${dmg}</b>`
   +(objetivo.n?`<div class="small">${est.killsLow===est.killsHigh?est.killsLow:est.killsLow+"–"+est.killsHigh} de ${objetivo.n} bajas</div>`:"")
   +(est.hasCrit?`<div class="small">crítico ${est.critChance}%</div>`:"")
   +(avisos?`<div class="small">${avisos}</div>`:"");
 caja.style.display="block";
 const ancho=(typeof window!=="undefined"&&window.innerWidth)||0;
 caja.style.left=(ancho&&ev.clientX+170>ancho?ev.clientX-160:ev.clientX+18)+"px";
 caja.style.top=(ev.clientY+18)+"px";
}

// --- Ficha de stats -------------------------------------------------------
// Sale al dejar el raton encima de una unidad un momento, o al instante si
// Shift esta pulsado. Vive colgada del body y no dentro de la casilla porque
// .cell lleva clip-path hexagonal: cualquier hijo se recortaria.
let fichaSobre=null,shiftPulsado=false;
function fichaHTML(u){
 const info=unitInfo(u),esHeroe=u.id==="hero";
 const atk=(esHeroe?T.hero.atk+S.buffs.heroAtk:info.atk+bonoPorTipo(u))+S.buffs.allAtk+modAtaque(u);
 const def=(esHeroe?T.hero.def+S.buffs.heroDef:info.def)+S.buffs.allDef+(u.defending?2:0)+modDefensa(u);
 // El daño lo dice la MISMA funcion que lo reparte (js/combate.js). Aqui habia
 // una copia con atk*0.7-1.3, valores de antes del rebalanceo: la ficha
 // prometia mas del doble del daño real. Duplicar una formula es duplicar el
 // sitio donde se queda vieja.
 const dmg=danoPorTropa(info);
 const dmgMin=dmg.min,dmgMax=dmg.max;
 const fila=(k,v)=>`<div class="fila"><span>${k}</span><b>${v}</b></div>`;
 let html=`<h4>${info.icon} ${esHeroe?S.heroName:info.name}</h4>`;
 // La rareza sola es una etiqueta sin significado: dice el nivel de la unidad.
 if(!esHeroe&&info.rarity)html+=`<div class="raritypill" title="Rareza: cuanto mas alta, mejor unidad y mas cara" style="--rc:${RARITY_COLORS[info.rarity]}">${info.rarity}${info.nivel?" · nivel "+info.nivel:""}</div>`;
 if(!esHeroe)html+=fila("Tropas",u.n);
 html+=fila("⚔️ Ataque",atk)+fila("🛡️ Defensa",def)+fila("👣 Velocidad",unitMove(u));
 if(esHeroe)html+=fila("❤️ Vida",`${Math.max(0,u.hp)}/${u.maxHp}`);
 else{
   html+=fila("❤️ Vida",`${info.hp} por tropa`)+fila("❤️ Pila",`${Math.max(0,u.hp)}/${u.maxHp}`);
   // Lo que de verdad explica por que importa el numero de tropas.
   html+=fila("💥 Daño",`${dmgMin}–${dmgMax} × ${Math.max(1,u.n)}`);
   html+=fila("💥 Total",`${dmgMin*Math.max(1,u.n)}–${dmgMax*Math.max(1,u.n)}`);
 }
 if(info.ranged)html+=fila("🏹 Tiros",S.shots[u.id]===undefined?"—":S.shots[u.id]);
 // Habilidades y efectos CON NOMBRE Y EXPLICACION, no solo el emoji: en el
 // tablero el icono vale porque hay sitio para pocos, pero aqui hay que poder
 // enterarse — y con el dedo no existe el "pasar el raton por encima".
 const listaHabs=habsDe(info).map(k=>{
   const h=HABILIDADES[k];
   const valor=info.hab[k];
   let detalle="";
   if(typeof valor==="number")detalle=` (${valor}%)`;
   else if(valor&&valor.efecto&&EFECTOS[valor.efecto])detalle=` (${EFECTOS[valor.efecto].name})`;
   return `<div class="explica"><b>${h.icon} ${h.name}${detalle}</b><span>${h.desc}</span></div>`;
 }).join("");
 if(listaHabs)html+=`<div class="bloque"><span class="rotulo">Habilidades</span>${listaHabs}</div>`;
 const listaEfs=efectosDe(u).map(e=>{
   const info2=EFECTOS[e.tipo];
   return `<div class="explica"><b>${info2.icon} ${info2.name} (${e.rondas} ronda${e.rondas>1?"s":""})</b><span>${info2.desc}</span></div>`;
 }).join("");
 if(listaEfs)html+=`<div class="bloque"><span class="rotulo">Efectos activos</span>${listaEfs}</div>`;
 html+=`<div class="small pie">👣 <b>Velocidad</b> es también iniciativa: actúa antes quien más tiene.`
   +(esHeroe?"":` El daño se multiplica por el número de tropas, así que una pila grande pega mucho más.`)+`</div>`;
 return html;
}
function cajaFicha(){
 let caja=document.getElementById("ficha");
 if(!caja){caja=document.createElement("div");caja.id="ficha";caja.className="ficha";document.body.appendChild(caja);}
 return caja;
}
function pintarFicha(id,celda){
 const u=findId(id);if(!u||!celda||!celda.getBoundingClientRect)return;
 const caja=cajaFicha();
 caja.className="ficha";caja.innerHTML=fichaHTML(u);caja.style.display="block";
 const r=celda.getBoundingClientRect();
 const ancho=(typeof window!=="undefined"&&window.innerWidth)||0;
 const derecha=r.left+r.width+8;
 caja.style.left=(ancho&&derecha+250>ancho?Math.max(4,r.left-258):derecha)+"px";
 caja.style.top=Math.max(4,r.top)+"px";
}
// La ficha completa solo sale con Shift: dejarla salir sola al pasear el raton
// tapaba el tablero constantemente. Lo que hace falta para decidir el ataque
// (el dano estimado) va aparte, en la etiqueta que sigue al cursor.
function verFicha(id,celda){
 fichaSobre={id,celda};
 // Solo de los enemigos: hasta donde llegas tu ya lo pinta el tablero cuando
 // te toca, y repetirlo al pasar el raton por los tuyos solo haria ruido.
 const u=findId(id);
 if(u&&S.enemy.includes(u))marcarAlcance(u);
 if(shiftPulsado)pintarFicha(id,celda);
}
function ocultarFicha(){
 fichaSobre=null;
 limpiarAlcance();
 const caja=document.getElementById("ficha");if(caja)caja.style.display="none";
 ocultarDano();
}
document.addEventListener("keydown",e=>{
 if(e.key!=="Shift"||shiftPulsado)return;
 shiftPulsado=true;
 if(fichaSobre){pintarFicha(fichaSobre.id,fichaSobre.celda);aprendido("stats")}
});
document.addEventListener("keyup",e=>{if(e.key==="Shift")shiftPulsado=false});

function renderBoard(){
 // Al redibujar, las casillas de antes ya no existen: la ficha quedaria
 // colgada apuntando a nada.
 ocultarFicha();
 const b=document.getElementById("board");let out="";
 // El marco entero del tablero se tiñe de quien tiene el turno: se pilla por el
 // rabillo del ojo, sin tener que buscar nada dentro del tablero.
 const escena=document.getElementById("scene");
 const cw=100/(W+0.5),ch=100/(1+0.75*(H-1)),rh=ch*0.75;
 const actor=S.phase==="combat"?currentActor():null;
 const actorIsPlayer=actor&&isPlayerActor(actor);
 const fxAtk=S.fxAtk||[],fxHurt=S.fxHurt||[],fxDir=S.fxDir||{},fxMove=S.fxMove||{};
 // Se calcula una vez por dibujado, no una por casilla.
 const alcanzables=actorIsPlayer?casillasAlcanzables(actor):null;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let u=unitAt(x,y),cls="cell"+((x+y)%2?" alt":"");
  const obs=(S.obstaculos||[]).find(o=>o.x===x&&o.y===y);
  if(obs)cls+=" obstaculo";
  // De quien es el turno: la casilla se marca, y ademas se distingue si el
  // turno es tuyo o del enemigo, que antes se pintaban igual.
  if(actor&&u&&u.id===actor.id)cls+=" sel"+(actorIsPlayer?" mio":" suyo");
  // Enemigo armado por el primer toque en tactil: el siguiente toque ataca.
  if(u&&S.tocado&&u.id===S.tocado)cls+=" armado";
  if(actorIsPlayer){
    if(!u&&!obs&&alcanzables.has(key(x,y)))cls+=" move";
    if(u&&S.enemy.includes(u)){
      const info=unitInfo(actor);
      const canRanged=actor.id!=="hero"&&info.ranged&&(S.shots[actor.id]||0)>0;
      const dist=d(actor,u);
      // Ademas de los que ya alcanza, los que puede cargar: hay hueco libre
      // pegado a ellos al que llegar este turno. Se reutiliza `alcanzables`,
      // ya calculado una vez por dibujado, en vez de rehacer el BFS por casilla.
      const puedeCargar=vecinos(u.x,u.y).some(v=>libre(v.x,v.y)&&alcanzables.has(key(v.x,v.y)));
      if(dist<=1||(canRanged&&lineaDeTiro(actor,u))||puedeCargar)cls+=" attack";
    }
  }
  let content="";
  if(obs){
    // El dibujo si existe (js/props.js), y el emoji de repuesto si no.
    const dib=typeof propDe==="function"?propDe(obs.id,x,y):null;
    const cuerpo=dib?`<span class="propimg" style="background-image:url('${dib}')"></span>`:obs.icon;
    content=`<span class="obsicon" title="${obs.name}: bloquea el paso${obs.alto?" y la línea de tiro":""}">${cuerpo}</span>`;
  }
  const muro=muroEn(x,y),torre=torreEn(x,y);
  if(muro||torre){
    const pieza=muro||torre;
    const pct=Math.max(0,100*pieza.hp/pieza.maxHp);
    const icono=torre?"🗼":(muro.puerta?"🚪":"🧱");
    const nombre=torre?"Torre":(muro.puerta?"Puerta":"Muralla");
    cls+=" muralla"+(torre?" torre":"");
    content=`<span class="obsicon" title="${nombre}: ${pieza.hp}/${pieza.maxHp}">${icono}</span>`
      +`<span class="hpbar"><i style="width:${pct}%;background:${pct>50?"#c9a227":"#d1495b"}"></i></span>`;
  }
  if(u){
    // El que dispara tensa; el que pega de cerca, embiste. Antes los dos
    // llevaban la misma embestida.
    if(fxAtk.includes(u.id))cls+=(S.fxTiro||[]).includes(u.id)?" fx-tiro":" fx-atk";
    if(fxHurt.includes(u.id))cls+=" fx-hurt"+((S.fxEspada||[]).includes(u.id)?" fx-espada":"");
    const info=unitInfo(u);
    const side=u.id==="hero"?"hero":(S.units.some(x2=>x2.id===u.id)?"ally":"enemy");
    const hpPct=Math.max(0,100*u.hp/u.maxHp);
    const hpColor=hpPct>60?"#5fd88f":hpPct>30?"#e8c15a":"#e2585c";
    let medalStyle=`--dx:${(fxDir[u.id]&&fxDir[u.id].dx)||0};--dy:${(fxDir[u.id]&&fxDir[u.id].dy)||0}`;
    if(side==="hero"&&S.heroColor)medalStyle+=`;box-shadow:0 0 12px ${S.heroColor}aa,0 3px 6px #0009,inset 0 2px 3px #ffffff2e`;
    // Lo que NO actúa se apaga. Es lo que más ayuda a ver de quién es el turno,
    // porque en vez de sumar otro adorno le quita competencia a la ficha
    // activa. Solo durante el combate: fuera de él no hay actor.
    const tokenCls="token"+(actor&&actor.id!==u.id?" apagada":"");
    // El numero de tropas manda: multiplica el dano de la pila, asi que va
    // grande y debajo de la ficha. La vida solo se ve de un vistazo en el
    // heroe (no tiene pila y su muerte acaba la run); la del resto vive en la
    // ficha de stats, al pasar el raton.
    const esElDeTurno=actor&&u.id===actor.id;
    // El numero de tropas, los efectos y la barra van DENTRO del token: la
    // animacion de andar mueve el token, y si cuelgan de la casilla se quedan
    // clavados en el destino mientras la ficha cruza el tablero sin su cifra.
    content=`<div class="${tokenCls}">${esElDeTurno?`<span class="flecha ${actorIsPlayer?"mio":"suyo"}">▼</span>`:""}<div class="tokshadow"></div><div class="medal ${side}" style="${medalStyle}">${spriteHTML(u.id==="hero"?(S.heroSprite||"hero"):u.type,info.icon,info.rarity)}</div>`
      +(efectosDe(u).length?`<span class="efectos">${efectosHTML(u)}</span>`:"")
      +(u.id==="hero"?`<span class="hpbar"><i style="width:${hpPct}%;background:${hpColor}"></i></span>`
                     // Si dispara o pega de cerca, en la propia chapa del
                     // numero: es el dato que decide si te acercas o no, y
                     // hasta ahora habia que mirar la ficha con Mayus.
                     :`<span class="tropas ${side}" title="${info.ranged?"Dispara a distancia":"Pelea cuerpo a cuerpo"}">${iconoAlcance(info.ranged)}${u.n}</span>`)
      +`</div>`;
  }
  let left=x*cw+(y%2?cw/2:0),top=y*rh;
  // Profundidad: lo que esta al fondo del tablero se dibuja un poco mas
  // pequeño. Es lo que mas engaña al ojo en una vista oblicua, y sale gratis
  // porque el tablero ya sabe en que fila esta cada casilla.
  const prof=(0.88+0.20*(y/(H-1))).toFixed(3);
  let raton=u?` onmouseenter="verFicha('${u.id}',this)" onmouseleave="ocultarFicha()"`:"";
  if(u&&actorIsPlayer&&S.enemy.includes(u))raton+=` onmousemove="flanco('${u.id}',this,event)"`;
  out+=`<div class="${cls}" style="left:${left}%;top:${top}%;width:${cw}%;height:${ch}%;--prof:${prof}" onclick="cell(${x},${y})"${raton}>${content}</div>`;
 }
 (S.fxProj||[]).forEach(p=>{
   const x1=p.x1*cw+(p.y1%2?cw/2:0)+cw/2,y1=p.y1*rh+ch/2;
   const x2=p.x2*cw+(p.y2%2?cw/2:0)+cw/2,y2=p.y2*rh+ch/2;
   // La flecha apunta a donde va. El angulo se mide en pixeles del tablero, no
   // en porcentajes: una casilla no es igual de ancha que de alta y el giro
   // saldria torcido.
   const caja=b.getBoundingClientRect?b.getBoundingClientRect():{width:100,height:100};
   const giro=Math.atan2((y2-y1)/100*(caja.height||1),(x2-x1)/100*(caja.width||1))*180/Math.PI;
   out+=`<div class="projectile" style="--x1:${x1}%;--y1:${y1}%;--x2:${x2}%;--y2:${y2}%;--pc:${p.color};--giro:${giro.toFixed(1)}deg;left:${x1}%;top:${y1}%"></div>`;
 });
 b.innerHTML=out;
 if(escena)escena.className="scene"+(actor?(actorIsPlayer?" turno-mio":" turno-suyo"):"");
 // Las casillas de antes ya no existen: el resaltado lo repone el raton.
 aproxMarcada=null;
 animarCaminos(b);
 // El retardo viaja al CSS: el tajo, el empujon y la flecha lo usan para no
 // dispararse hasta que el atacante ha terminado de andar.
 if(b.style){
   b.style.setProperty("--retardo",retardoGolpe+"ms");
   // El dibujo de la espada se publica una vez por dibujado, no una por
   // casilla: es el mismo SVG para todas.
   if(!b.style.getPropertyValue("--espada"))b.style.setProperty("--espada",imagenEspada());
 }
}

// Anda el camino casilla a casilla en vez de aparecer en el destino.
//
// Se anima el `.token`, que mide exactamente una casilla: en `transform:
// translate()` los porcentajes se resuelven contra el propio elemento, asi que
// sobre `.medal` (58% de la casilla) el paso salia diez veces mas corto de lo
// debido y el movimiento parecia un tic. Una casilla a lo ancho es 100%; una
// fila a lo alto es 75%, porque los hexagonos se solapan (rh = ch * 0.75).
// Cuanto tiene que esperar el golpe a que el atacante llegue andando. Lo fija
// animarCaminos y lo lee el CSS como retardo de sus animaciones.
let retardoGolpe=0;
function animarCaminos(tablero){
 retardoGolpe=0;
 // Fuera del navegador (simulador) no hay nodos que animar: se sale sin ruido.
 if(!tablero||!tablero.children)return;
 const fxMove=S.fxMove||{};
 for(const id of Object.keys(fxMove)){
   const camino=fxMove[id].camino;
   if(!camino||camino.length<2)continue;
   const u=findId(id);
   if(!u||u.alive===false)continue;
   const celda=tablero.children[u.y*W+u.x];
   const token=celda&&celda.querySelector?celda.querySelector(".token"):null;
   if(!token||!token.animate)continue;
   const fin=camino[camino.length-1];
   const desplazamiento=(c)=>{
     const dx=(c.x-fin.x)+((c.y&1)-(fin.y&1))*0.5;
     const dy=(c.y-fin.y)*0.75;
     return `translate(${dx*100}%, ${dy*100}%)`;
   };
   const fotogramas=camino.map((c,i)=>({
     transform:desplazamiento(c),
     offset:i/(camino.length-1)
   }));
   // Ritmo de paso: ni instantaneo ni eterno aunque cruce el tablero.
   const dur=Math.min(800,150*(camino.length-1));
   // SIN ESTO NO SE VE ANDAR A NADIE. Las casillas llevan clip-path hexagonal,
   // que recorta tambien a sus hijos: la ficha se desplaza de verdad, pero fuera
   // de su hexagono de destino esta cortada, asi que solo aparece al llegar y
   // parece un teletransporte. Medido: a mitad de camino el token estaba a 94 px
   // de su casilla, que mide 79. Mientras camina, la casilla suelta el recorte y
   // sube por encima de las demas.
   celda.classList.add("andando");
   try{
     const anim=token.animate(fotogramas,{duration:dur,easing:"linear"});
     const soltar=()=>celda.classList.remove("andando");
     anim.onfinish=soltar;anim.oncancel=soltar;
   }catch(e){celda.classList.remove("andando")}
   // Si el que anda es ademas el que ataca, el golpe tiene que esperar a que
   // llegue. Antes salian a la vez: el defensor encajaba el golpe mientras el
   // atacante todavia estaba cruzando el tablero, y eso se veia como un
   // fogonazo en vez de como un ataque.
   if((S.fxAtk||[]).includes(id))retardoGolpe=Math.max(retardoGolpe,dur);
 }
}
function renderActions(){
 const el=document.getElementById("actions");
 if(S.phase!=="combat"){el.innerHTML="";return}
 const actor=currentActor();
 if(!actor||!isPlayerActor(actor)){
   const info2=actor?unitInfo(actor):null;
   el.innerHTML=`<div class="phase suyo"><span class="quien">⏳ Turno enemigo</span>${info2?`<span class="quienunidad">${info2.icon} ${info2.name}</span>`:""}</div>`;
   return;
 }
 const info=unitInfo(actor);
 const waited=(S.waitedIds||[]).includes(actor.id);
 let html=`<div class="phase mio"><span class="quien">▶ TE TOCA</span>`
  +`<span class="quienunidad">${info.icon} <b>${actor.id==="hero"?S.heroName:info.name}</b>${actor.n?` ×${actor.n}`:""}</span>`
  +`<span class="quienronda">Ronda ${S.round}</span></div>`;
 const pista=pistaActual();
 if(pista)html+=`<div class="pista">💡 ${pista}</div>`;
 if(S.hechizoPendiente){
   const h=HECHIZOS[S.hechizoPendiente];
   html+=`<div class="preview"><b>${h.icon} ${h.name}</b><div class="small">${h.texto(poderMagico())} · Haz clic en ${h.objetivo==="enemigo"?"un enemigo":"una tropa tuya"}.</div></div>`;
 }
 html+=`<div class="actions">`;
 html+=`<button onclick="defendAction()">🛡️ Defender</button>`;
 html+=`<button onclick="waitAction()" ${waited?"disabled":""}>⏳ Esperar</button>`;
 if(actor.id==="hero"&&S.libro){
   html+=`<button onclick="abrirHechizos()">📖 Hechizos (🔷 ${S.mana}/${S.manaMax})</button>`;
 }
 if(S.hechizoPendiente)html+=`<button onclick="cancelarHechizo()">✖️ Cancelar hechizo</button>`;
 html+="</div>";
 if(S.mostrandoHechizos&&actor.id==="hero"&&S.libro){
   const conocidos=hechizosDisponibles();
   html+=Object.keys(ESCUELAS).map(esc=>{
     const dela=conocidos.filter(id=>HECHIZOS[id].escuela===esc);
     if(!dela.length)return "";
     const e=ESCUELAS[esc];
     return `<div class="escuela" style="--ec:${e.color}"><span class="escnom">${e.icon} ${e.name}</span><div class="spellbar">`+dela.map(id=>{
       const h=HECHIZOS[id],motivo=motivoNoLanzar(id);
       return `<button class="shop spell" onclick="elegirHechizo('${id}')" ${motivo?"disabled":""} title="${motivo||h.desc}"><b>${h.icon} ${h.name}</b><span>${h.texto(poderMagico())}</span><div class="price">🔷 ${h.coste}</div></button>`;
     }).join("")+`</div></div>`;
   }).join("");
 }
 const order=S.queue.slice(S.turnIndex,S.turnIndex+8).map((id,idx)=>{
   const u=findId(id);if(!u)return "";
   const info2=unitInfo(u);
   const side=u.id==="hero"?"hero":(S.units.some(x2=>x2.id===u.id)?"ally":"enemy");
   const nombre=u.id==="hero"?S.heroName:info2.name;
   // El sprite de verdad, no el emoji: es lo unico que quedaba en el juego
   // enseñando el icono de la ficha en vez de su dibujo, y no casaba con el
   // tablero de al lado. El heroe usa el suyo, como en el panel.
   const arte=u.id==="hero"?retratoHTML(S.heroSprite||"hero",info2.icon)
                           :spriteHTML(u.type,info2.icon,info2.rarity);
   return `<span class="turnicon ${side} ${idx===0?"now":idx===1?"luego":""}" title="${idx===0?"Ahora: ":idx===1?"Después: ":""}${nombre}">${arte}</span>`;
 }).join("");
 html+=`<div class="queue"><span class="small">Orden de turnos:</span>${order}</div>`;
 el.innerHTML=html;
}
