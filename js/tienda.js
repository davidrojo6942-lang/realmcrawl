// Realmcrawl — tienda entre combates.

function ownedUpgradeableTypes(){return Object.keys(UNIT_UPGRADES).filter(t=>S.units.some(u=>u.type===t&&u.alive&&u.n>0));}
// Mejora TODAS las pilas de ese tipo, no la primera que encuentre.
//
// Con una sola ranura por tipo daba igual, pero desde que el ejercito va por
// ranuras puedes tener los Piqueros repartidos en dos: pagar la mejora y que se
// te convierta una sola seria cobrarte por medio trabajo. Y si al mejorarlas
// coinciden con una pila que ya era del tipo mejorado, se funden.
function upgradeUnitType(baseType){
 const upg=UNIT_UPGRADES[baseType];if(!upg)return false;
 const pilas=S.units.filter(u=>u.type===baseType&&u.alive&&u.n>0);
 if(!pilas.length)return false;
 for(const stack of pilas){
   const pct=stack.hp/stack.maxHp;
   stack.type=upg.to;
   stack.maxHp=stack.n*T[upg.to].hp;
   stack.hp=Math.max(1,Math.round(stack.maxHp*pct));
 }
 fundirRepetidas();
 return true;
}
function generateShopOffers(isBoss){
 // Las mejoras solo existen con herreria: es lo que la hace competir por el oro
 // con subir de nivel el castillo.
 const upgTypes=tieneHerreria()?ownedUpgradeableTypes():[];
 const upgPool=[...upgTypes];S.shopUpgrades=[];for(let i=0;i<3&&upgPool.length;i++){const t=upgPool.splice(rand(upgPool.length),1)[0];S.shopUpgrades.push({type:t,price:UNIT_UPGRADES[t].price,sold:false});}
 // Ya no es un surtido al azar: se recluta lo que el castillo tenga construido,
 // de la faccion de la run (GDD). La variedad la decide como hayas construido.
 S.shopRecruits=reclutasDelCastillo().map(o=>({...o,sold:false,resto:o.cant}));
 cantidadElegida={};
 // El equipo ya no se vende: cae como botin al ganar combates (js/equipo.js).
 // Aqui solo quedan las compras que no son equipo — el libro de hechizos, los
 // pergaminos y la reliquia del jefe — porque son progresion, no objetos que
 // se lleven puestos, y no compiten con las tropas de la misma forma.
 S.shopArtifacts=[];
 // El libro es la puerta a la magia: se ofrece siempre hasta que se compra,
 // en vez de dejarlo al azar del surtido.
 // Con el libro ya comprado, la tienda ensena un hechizo nuevo cada vez.
 if(S.libro){const p=ofertaPergamino();if(p)S.shopArtifacts.unshift(p);}
 if(!S.libro)S.shopArtifacts.unshift({name:"📖 Libro de Hechizos",desc:"Abre la magia: aprendes 2 hechizos",price:250,fn:()=>{S.libro=true;aprenderHechizosIniciales(2);S.items.push("Libro de Hechizos");log("📖 Aprendes: "+S.hechizos.map(id=>HECHIZOS[id].name).join(", ")+".")},sold:false});
 if(isBoss)S.shopArtifacts.push({name:"👑 Reliquia del Señor",desc:"Todas tus tropas +3 ataque",price:500,fn:()=>{S.buffs.allAtk+=3;S.items.push("Reliquia del Señor")},sold:false});
 if(S.heroDiscount){
   S.shopUpgrades.forEach(c=>{c.price=Math.max(1,Math.round(UNIT_UPGRADES[c.type].price*(1-S.heroDiscount/100)))});
   S.shopRecruits.forEach(c=>c.price=Math.max(1,Math.round(c.price*(1-S.heroDiscount/100))));
   S.shopArtifacts.forEach(c=>c.price=Math.max(1,Math.round(c.price*(1-S.heroDiscount/100))));
 }
}
function abrirTienda(){shop(S.stage%4===0)}
function shop(isBoss=false){
 S.phase="shop";S.shopIsBoss=isBoss;S.shopRerollCost=30;
 generateShopOffers(isBoss);
 renderShop();
}
// Una linea de tienda: nombre, una descripcion que explique de verdad, y el
// precio. Si no llega el oro se dice — antes el boton solo se apagaba y no
// contaba por que.
function filaTienda(onclick,titulo,desc,precio,vendido,extra){
 const caro=!vendido&&S.gold<precio;
 const etiqueta=vendido?"Vendido":precio;
 return `<button class="shopline${caro?" caro":""}" onclick="${vendido||caro?"":onclick}" ${vendido||caro?"disabled":""}>`
  +`<span class="sl-txt"><b>${titulo}</b><span class="sl-desc">${desc}</span></span>`
  +`<span class="sl-precio">${vendido?"":"🪙 "}${etiqueta}${extra?`<span class="sl-extra">${extra}</span>`:""}</span></button>`;
}
// Que gana la tropa al mejorarla, calculado y no escrito a mano: asi no se
// queda desfasado cada vez que se toca el balance.
function saltoDeMejora(base,upg){
 const partes=[];
 const dif=(a,b,etiqueta)=>{const d=b-a;if(d)partes.push((d>0?"+":"")+d+" "+etiqueta)};
 dif(base.atk,upg.atk,"ataque");dif(base.def,upg.def,"defensa");
 dif(base.hp,upg.hp,"vida");dif(base.mv,upg.mv,"movimiento");
 if(!base.ranged&&upg.ranged)partes.push("gana tiro");
 const nuevas=Object.keys(upg.hab||{}).filter(k=>!(base.hab||{})[k]);
 nuevas.forEach(k=>partes.push("gana "+(HABILIDADES[k]?HABILIDADES[k].name.toLowerCase():k)));
 return partes.length?partes.join(", "):"mismas estadísticas";
}
// Las stats que decides mirar antes de comprar una tropa.
function statsDeTropa(t){
 return `⚔️${t.atk} 🛡️${t.def} ❤️${t.hp}${t.ranged?" 🏹 dispara":""}`;
}
// Las siete ranuras, para juntar y dividir como en HOMM3. Solo aqui, entre
// combates: dentro de la batalla el ejercito no se toca.
//
// Interaccion en dos pasos y no arrastrar: el arrastre no funciona con el dedo
// sin escribir mucho mas, y el juego tiene que valer en movil.
let ranuraElegida=null;
// El aviso NO puede ir solo al registro: el modal de la tienda lo tapa con una
// capa negra, asi que el jugador pulsaba dos pilas, se le rechazaba con razon,
// y no veia nada. Desde fuera eso es "juntar no funciona".
let mensajeEjercito="";
function tocarRanura(id){
 mensajeEjercito="";
 if(ranuraElegida===id){ranuraElegida=null;renderShop();return}
 if(ranuraElegida===null){ranuraElegida=id;renderShop();return}
 const a=S.units.find(x=>x.id===ranuraElegida),b=S.units.find(x=>x.id===id);
 if(a&&b&&a.type!==b.type){
   // Cambiar la seleccion es lo que espera el jugador al pulsar otra distinta,
   // mucho mas que perder la que tenia.
   ranuraElegida=id;
   mensajeEjercito=`⚠️ ${T[a.type].name} y ${T[b.type].name} no se juntan: son unidades distintas. Ahora tienes elegidos los ${T[b.type].name}.`;
   renderShop();return;
 }
 if(juntarPilas(ranuraElegida,id)){
   mensajeEjercito=`🛡️ Juntas tus ${a?T[a.type].name:"tropas"} en una sola pila.`;
   log(mensajeEjercito);
 }
 ranuraElegida=null;renderShop();
}
function dividirRanura(id){
 const u=S.units.find(x=>x.id===id&&x.alive);
 if(!u)return;
 mensajeEjercito="";
 if(u.n<2){mensajeEjercito="⚠️ Una pila de una sola tropa no se puede dividir.";renderShop();return}
 if(!hayRanuraLibre()){mensajeEjercito=`⚠️ No hay ranura libre: el ejército está al máximo (${RANURAS_EJERCITO} pilas).`;renderShop();return}
 if(dividirPila(id,Math.floor(u.n/2))){
   mensajeEjercito=`🛡️ Divides tus ${T[u.type].name} en dos pilas.`;
   log(mensajeEjercito);
 }
 ranuraElegida=null;renderShop();
}
function panelEjercito(){
 const pilas=pilasVivas();
 const elegida=pilas.find(u=>u.id===ranuraElegida);
 const casillas=[];
 for(let i=0;i<RANURAS_EJERCITO;i++){
   const u=pilas[i];
   if(!u){casillas.push(`<div class="pila vacia"></div>`);continue}
   const t=T[u.type];
   // Con una pila elegida se marca CUALES admiten juntarse y se apagan las que
   // no. Sin esto el jugador prueba a ciegas y, como el aviso queda tapado por
   // el modal, concluye que juntar esta roto.
   let clases="pila";
   if(elegida){
     if(u.id===elegida.id)clases+=" elegida";
     else if(u.type===elegida.type)clases+=" compatible";
     else clases+=" incompatible";
   }
   const pista=elegida&&u.id!==elegida.id
     ? (u.type===elegida.type?`Juntar con los ${T[elegida.type].name}`:`${t.name}: no se junta con ${T[elegida.type].name}`)
     : `${t.name} — pulsa dos pilas iguales para juntarlas`;
   casillas.push(`<div class="${clases}">`
    +`<button class="pbase" onclick="tocarRanura('${u.id}')" title="${pista}">`
    +`${spriteHTML(u.type,t.icon,t.rarity)}<span class="pnum">${u.n}</span></button>`
    +`<button class="pdiv" onclick="dividirRanura('${u.id}')" title="Dividir en dos pilas" ${u.n<2?"disabled":""}>÷</button>`
    +`</div>`);
 }
 const hermanas=elegida?pilas.filter(u=>u.id!==elegida.id&&u.type===elegida.type).length:0;
 let pista;
 if(mensajeEjercito)pista=mensajeEjercito;
 else if(elegida)pista=hermanas
   ? `Elegidos los <b>${T[elegida.type].name}</b>. Pulsa la pila <b>resaltada</b> para juntarlas.`
   : `Elegidos los <b>${T[elegida.type].name}</b>, pero no tienes otra pila igual con la que juntarlos.`;
 else pista=`Pulsa dos pilas de <b>la misma unidad</b> para juntarlas, o <b>÷</b> para partir una en dos.`;
 return `<div class="ejercito">${casillas.join("")}</div><p class="hint pistaej">${pista}</p>`;
}
// Curar al heroe cuesta oro, y esa es toda la gracia: convierte un problema de
// supervivencia en una DECISION. Curarte o comprar otra pila, con el mismo oro.
// La run tenia unas 13 decisiones en quince minutos y todas eran la misma
// (comprar tropas); esta es de otra clase.
//
// Curar gratis se descarto por dos motivos: quita el desgaste sin poner nada a
// cambio, y deja sin identidad a la Clerica y a la Druida, cuya pasiva ES
// curar. Pagando, su pasiva sigue valiendo — pagan menos.
const ORO_POR_VIDA=2;
function costeDeCurar(){
 const falta=Math.max(0,S.hero.maxHp-S.hero.hp);
 return {falta,precio:falta*ORO_POR_VIDA};
}
function lineaCurar(){
 const {falta,precio}=costeDeCurar();
 if(!falta)return "";
 return filaTienda("curarHeroe()","⛑️ Atender al héroe",
   `Recupera ${falta} de vida (${S.hero.hp}/${S.hero.maxHp}) · ${ORO_POR_VIDA} oro por punto`,
   precio,false);
}
function curarHeroe(){
 const {falta,precio}=costeDeCurar();
 if(!falta||S.gold<precio)return;
 S.gold-=precio;S.hero.hp=S.hero.maxHp;
 log(`⛑️ Atiendes al héroe: +${falta} de vida por ${precio} oro.`);
 renderShop();
}
function renderShop(){
 sinCerrar();
 const sinHerreria=!tieneHerreria();
 const upgSection=S.shopUpgrades.map((slot,i)=>{
   const base=T[slot.type],upg=T[UNIT_UPGRADES[slot.type].to];
   // El TOTAL de ese tipo, no el de una ranura: la mejora las convierte todas.
   const cuantas=S.units.filter(u=>u.type===slot.type&&u.alive&&u.n>0)
     .reduce((n,u)=>n+u.n,0);
   // Ya comprada, la pila ha cambiado de tipo y el recuento saldria a cero:
   // "Tus 0 Piqueros del Vado" no dice nada.
   const desc=slot.sold?`Tus ${base.name} ya son ${upg.name}.`
                       :`Tus ${cuantas} ${base.name}: ${saltoDeMejora(base,upg)}`;
   return filaTienda(`buyUpgrade(${i})`,
     `${base.icon}➜${upg.icon} ${upg.name} ${habsHTML(upg)}`,desc,slot.price,slot.sold);
 }).join("");
 // La linea de recluta lleva barra, asi que NO puede ser un <button>: no se
 // pueden anidar controles dentro de un boton.
 const recruitSection=S.shopRecruits.map((c,i)=>{
   const t=c.tipo?T[c.tipo]:null;
   const quedan=restoDe(c);
   const porTropa=c.cant?Math.round(c.price/c.cant):0;
   if(quedan<=0)return `<div class="shopline hecha"><span class="sl-txt"><b>${c.name}</b>`
     +`<span class="sl-desc">Ya has reclutado a todos los disponibles.</span></span>`
     +`<span class="sl-precio">Vendido</span></div>`;
   const elegida=Math.max(1,Math.min(cantidadElegida[i]||quedan,quedan));
   const precio=precioPorTropas(c,elegida);
   const caro=S.gold<precio;
   return `<div class="shopline recluta${caro?" caro":""}">`
    +`<span class="sl-txt"><b>${c.name} ${t?habsHTML(t):""}</b>`
     +`<span class="sl-desc">nivel ${t?t.nivel:"?"} · ${t?statsDeTropa(t):""} · quedan ${quedan}</span>`
     +`<span class="barra"><input type="range" min="1" max="${quedan}" value="${elegida}" `
      +`oninput="ajustarRecluta(${i},this.value)" aria-label="Cuántos ${c.name}">`
      +`<b class="cuantos">${elegida}</b></span></span>`
    +`<span class="sl-precio"><button class="comprar" onclick="buyRecruit(${i},${elegida})" ${caro?"disabled":""}>`
      +`🪙 ${precio}</button><span class="sl-extra">${porTropa}/tropa</span></span></div>`;
 }).join("");
 const artifactSection=S.shopArtifacts.map((c,i)=>
   filaTienda(`buyArtifact(${i})`,c.name,c.desc,c.price,c.sold)).join("");
 // El castillo va primero: es la decision que condiciona todo lo demas.
 const sig=siguienteEdificio();
 const fac=FACCIONES[S.faccion];
 let obras=[];
 if(sig){
   // "Recluta tropas de nivel 4" no dice nada; el nombre de la unidad que abre,
   // si. Se busca en la faccion de la run, que es de la que reclutas.
   const abre=UNIDADES.find(u=>u.faccion===S.faccion&&u.nivel===sig.nivel&&!u.mejorada);
   obras.push(filaTienda("construirEdificio()",sig.name,
     abre?`Abre el reclutamiento de ${NOMBRES[abre.id].icon} ${NOMBRES[abre.id].name} (nivel ${sig.nivel})`:sig.desc,
     precioSiguiente(),false));
 }else obras.push(`<div class="shopline hecha"><span class="sl-txt"><b>🏰 Castillo completo</b><span class="sl-desc">Los siete niveles levantados.</span></span><span class="sl-precio">✅</span></div>`);
 if(!tieneHerreria()){
   obras.push(filaTienda("construirLaHerreria()",HERRERIA.name,
     "Permite mejorar tus tropas a su versión superior",precioHerreria(),false));
 }else obras.push(`<div class="shopline hecha"><span class="sl-txt"><b>⚒️ Herrería</b><span class="sl-desc">Ya puedes mejorar tropas.</span></span><span class="sl-precio">✅</span></div>`);
 const b=document.getElementById("modalBox");
 b.className="modalbox tienda";
 // El oro va en la cabecera y no en la barra de arriba: el modal la tapa, asi
 // que estabas comprando sin ver cuanto te quedaba.
 b.innerHTML=`<div class="tiendacab">
    <div><h2>🏰 Castillo${S.shopIsBoss?" — visita del Señor":""}</h2>
     <span class="hint">${fac?fac.icon+" "+fac.name:""} · nivel ${nivelCastillo()} de 7</span></div>
    <div class="bolsa"><span class="oro">🪙 ${S.gold}</span><span class="hint">tu oro</span></div>
   </div>`
   +`<h3 class="shopsec">🏗️ Construcción</h3><div class="shoplist">${obras.join("")}</div>`
   // Las mejoras solo se enseñan cuando existen de verdad. En las primeras
   // visitas la seccion solo decia "sin herrería no puedes mejorar tropas", y
   // una seccion que solo sirve para decir que está vacía sobra.
   +(sinHerreria||!S.shopUpgrades.length?""
     :`<h3 class="shopsec">⭐ Mejoras de tropa</h3><div class="shoplist">${upgSection}</div>`)
   +(lineaCurar()?`<h3 class="shopsec">⛑️ El héroe</h3><div class="shoplist">${lineaCurar()}</div>`:"")
   +`<h3 class="shopsec">🛡️ Tu ejército (${pilasVivas().length}/${RANURAS_EJERCITO} pilas)</h3>${panelEjercito()}`
   +`<h3 class="shopsec">⚔️ Reclutamiento${nivelCastillo()>1?` (nivel 1–${nivelCastillo()})`:""}</h3><div class="shoplist">${recruitSection}</div>`
   +(artifactSection?`<h3 class="shopsec">💠 Objetos</h3><div class="shoplist">${artifactSection}</div>`:"")
   +`<div class="actions"><button onclick="rerollShop()">🔄 Refrescar objetos (🪙 ${S.shopRerollCost})</button><button class="primario" onclick="leaveShop()">➡️ Continuar</button></div>`;
 document.getElementById("modal").style.display="flex";
}
function buyUpgrade(i){
 const slot=S.shopUpgrades[i];if(!slot||slot.sold)return;
 const price=slot.price;
 if(S.gold<price){log("No tienes suficiente oro.");return}
 if(!upgradeUnitType(slot.type)){log("Ya no tienes esa tropa.");return}
 S.gold-=price;slot.sold=true;
 log(`⭐ Mejoraste tus ${T[slot.type]?T[slot.type].name:slot.type} a ${T[UNIT_UPGRADES[slot.type].to].name}.`);
 renderShop();
}
// Cuantas tropas quedan por vender de esa oferta. El TOPE no cambia respecto a
// antes —sigue siendo el lote— asi que esto no mueve el balance: solo deja
// elegir cuantas comprar en vez de obligar a todo-o-nada.
function restoDe(c){return c.resto===undefined?c.cant:c.resto}
// Comprar la tanda entera cuesta exactamente lo que costaba, sin redondeos que
// arañen o regalen: n===lote da c.price clavado.
function precioPorTropas(c,n){return Math.round(c.price*n/c.cant)}
// `n` por defecto es todo lo que queda, para que el simulador y cualquier
// llamada vieja se comporten igual que antes del cambio.
function buyRecruit(i,n){
 const c=S.shopRecruits[i];if(!c)return;
 const quedan=restoDe(c);
 if(quedan<=0)return;
 const cuantas=Math.max(1,Math.min(n===undefined?quedan:n,quedan));
 const precio=precioPorTropas(c,cuantas);
 if(S.gold<precio){log("No tienes suficiente oro.");return}
 // Se comprueba ANTES de cobrar: si el ejercito esta lleno y la tropa no cabe,
 // cobrar y no darla seria robar.
 const yaLaTienes=S.units.some(u=>u.type===c.tipo&&u.alive&&u.n>0);
 if(!yaLaTienes&&!hayRanuraLibre()){
   log(`⚠️ Ejército lleno (${RANURAS_EJERCITO} pilas). Junta dos pilas para hacer sitio.`);
   renderShop();return;
 }
 S.gold-=precio;
 c.resto=quedan-cuantas;
 if(c.resto<=0)c.sold=true;
 addUnit(c.tipo,cuantas);
 log(`Compras: ${cuantas} × ${c.name} por ${precio} oro.`);
 renderShop();
}
// Lo que el jugador ha marcado en la barra de cada oferta, entre dibujado y
// dibujado. No va en S: es estado de la pantalla, no de la partida.
let cantidadElegida={};
function ajustarRecluta(i,valor){
 cantidadElegida[i]=parseInt(valor,10)||1;
 renderShop();
}
function buyArtifact(i){
 const c=S.shopArtifacts[i];if(!c||c.sold)return;
 if(S.gold<c.price){log("No tienes suficiente oro.");return}
 S.gold-=c.price;c.sold=true;
 // Dos clases de compra: los artefactos de ARTIFACT_POOL van a una ranura, y
 // los especiales (libro, pergaminos, reliquia del jefe) siguen siendo efectos
 // sueltos que no se llevan puestos.
 if(c.fn){c.fn();log("Compras: "+c.name)}
 else{
   const puesto=obtenerArtefacto(c.id);
   log("Compras: "+c.name+(puesto?"":" (a la mochila: ranura ocupada)"));
 }
 renderShop();
}
// Tras construir hay que rehacer reclutas y mejoras, o el castillo sube de
// nivel y la lista sigue enseñando lo de antes. Se conserva lo ya vendido en
// esta visita y no se tocan los artefactos: regenerarlos seria un reroll gratis.
function refrescarTrasObra(){
 const vendidos={};
 (S.shopRecruits||[]).forEach(c=>{if(c.sold)vendidos[c.tipo]=true});
 S.shopRecruits=reclutasDelCastillo().map(o=>({...o,sold:!!vendidos[o.tipo]}));
 const upgVendidas={};
 (S.shopUpgrades||[]).forEach(c=>{if(c.sold)upgVendidas[c.type]=true});
 if(tieneHerreria()&&!S.shopUpgrades.length){
   const pool=ownedUpgradeableTypes();
   S.shopUpgrades=[];
   for(let i=0;i<3&&pool.length;i++){
     const t=pool.splice(rand(pool.length),1)[0];
     S.shopUpgrades.push({type:t,price:UNIT_UPGRADES[t].price,sold:!!upgVendidas[t]});
   }
 }
 if(S.heroDiscount){
   S.shopRecruits.forEach(c=>c.price=Math.max(1,Math.round(c.price*(1-S.heroDiscount/100))));
   S.shopUpgrades.forEach(c=>{c.price=Math.max(1,Math.round(UNIT_UPGRADES[c.type].price*(1-S.heroDiscount/100)))});
 }
}
function construirEdificio(){if(construir()){sonar("construir");refrescarTrasObra();renderShop()}}
function construirLaHerreria(){if(construirHerreria()){sonar("construir");refrescarTrasObra();renderShop()}}
function rerollShop(){
 const cost=S.shopRerollCost||30;
 if(S.gold<cost){log("No tienes suficiente oro para refrescar.");return}
 S.gold-=cost;S.shopRerollCost=Math.round(cost*1.6);
 generateShopOffers(S.shopIsBoss);
 renderShop();
}
// Ocho combates y el jefe.
//
// Probado y descartado: subirlo a diez para llegar al objetivo de 15-25 min. La
// run solo ganaba ~1 min estimado y la tasa de victoria se desplomo del 56% al
// 15%, porque son dos combates mas del tramo mas duro. No compensa perseguir
// menos de un minuto de una estimacion rompiendo el balance.
// Donde esta el jefe DE ESTA ETAPA. Antes era una constante suelta con un 8;
// ahora depende de la etapa, porque la run puede tener dos.
function ultimoCombateDeEtapa(){return (S.etapa||1)===2?FIN_ETAPA_2:FIN_ETAPA_1}
const COMBATES_ANTES_DEL_JEFE=FIN_ETAPA_1;   // se conserva por compatibilidad
function leaveShop(){document.getElementById("modal").style.display="none";if(S.stage>=ultimoCombateDeEtapa()){bossFight();return}startCombat()}
