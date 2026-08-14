// Realmcrawl — tienda entre combates.

function ownedUpgradeableTypes(){return Object.keys(UNIT_UPGRADES).filter(t=>S.units.some(u=>u.type===t&&u.alive&&u.n>0));}
function upgradeUnitType(baseType){
 const upg=UNIT_UPGRADES[baseType];if(!upg)return false;
 const stack=S.units.find(u=>u.type===baseType&&u.alive);if(!stack)return false;
 const pct=stack.hp/stack.maxHp;
 stack.type=upg.to;
 stack.maxHp=stack.n*T[upg.to].hp;
 stack.hp=Math.max(1,Math.round(stack.maxHp*pct));
 return true;
}
function generateShopOffers(isBoss){
 // Las mejoras solo existen con herreria: es lo que la hace competir por el oro
 // con subir de nivel el castillo.
 const upgTypes=tieneHerreria()?ownedUpgradeableTypes():[];
 const upgPool=[...upgTypes];S.shopUpgrades=[];for(let i=0;i<3&&upgPool.length;i++){const t=upgPool.splice(rand(upgPool.length),1)[0];S.shopUpgrades.push({type:t,price:UNIT_UPGRADES[t].price,sold:false});}
 // Ya no es un surtido al azar: se recluta lo que el castillo tenga construido,
 // de la faccion de la run (GDD). La variedad la decide como hayas construido.
 S.shopRecruits=reclutasDelCastillo().map(o=>({...o,sold:false}));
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
function renderShop(){
 const sinHerreria=!tieneHerreria();
 const upgSection=sinHerreria?`<p class="hint">Sin herrería no puedes mejorar tropas.</p>`
   :S.shopUpgrades.length?S.shopUpgrades.map((slot,i)=>{
   const base=T[slot.type],upg=T[UNIT_UPGRADES[slot.type].to];
   const price=slot.price;
   return `<button class="shop" onclick="buyUpgrade(${i})" ${slot.sold?"disabled":""}><b>${base.icon}➜${upg.icon} ${upg.name} ${habsHTML(upg)}</b><span>Mejora tus ${base.name} <span class="raritypill" style="--rc:${RARITY_COLORS[upg.rarity]}">${upg.rarity}</span></span><div class="price">🪙 ${slot.sold?"Vendido":price}</div></button>`;
 }).join(""):`<p class="hint">No tienes tropas mejorables ahora mismo.</p>`;
 const recruitSection=S.shopRecruits.map((c,i)=>`<button class="shop" onclick="buyRecruit(${i})" ${c.sold?"disabled":""}><b>${c.name} ${c.tipo?habsHTML(T[c.tipo]):""}</b><span>${c.desc}</span><div class="price">🪙 ${c.sold?"Vendido":c.price}</div></button>`).join("");
 const artifactSection=S.shopArtifacts.map((c,i)=>`<button class="shop" onclick="buyArtifact(${i})" ${c.sold?"disabled":""}><b>${c.name}</b><span>${c.desc}</span><div class="price">🪙 ${c.sold?"Vendido":c.price}</div></button>`).join("");
 // El castillo va primero: es la decision que condiciona todo lo demas.
 const sig=siguienteEdificio();
 const fac=FACCIONES[S.faccion];
 let obras=[];
 if(sig){
   const precio=precioSiguiente();
   obras.push(`<button class="shop obra" onclick="construirEdificio()" ${S.gold<precio?"disabled":""}><b>${sig.name}</b><span>${sig.desc}</span><div class="price">🪙 ${precio}</div></button>`);
 }else obras.push(`<div class="shop obra hecha"><b>🏰 Castillo completo</b><span>No queda nada por levantar.</span></div>`);
 if(!tieneHerreria()){
   const ph=precioHerreria();
   obras.push(`<button class="shop obra" onclick="construirLaHerreria()" ${S.gold<ph?"disabled":""}><b>${HERRERIA.name}</b><span>${HERRERIA.desc}</span><div class="price">🪙 ${ph}</div></button>`);
 }else obras.push(`<div class="shop obra hecha"><b>⚒️ Herrería</b><span>Ya construida.</span></div>`);
 const b=document.getElementById("modalBox");
 b.className="modalbox wide";
 b.innerHTML=`<h2>🏰 Castillo ${S.shopIsBoss?"— visita del Señor":""}</h2>`
   +`<p class="hint">${fac?fac.icon+" "+fac.name:""} · nivel ${nivelCastillo()} de 7. Construye para abrir tropas nuevas, o gasta el oro en las que ya tienes.</p>`
   +`<h3 class="shopsec">🏗️ Construcción</h3><div class="shopgrid">${obras.join("")}</div>`
   // Las mejoras solo se enseñan cuando existen de verdad. En las primeras
   // visitas la seccion solo decia "sin herrería no puedes mejorar tropas", y
   // una seccion que solo sirve para decir que está vacía sobra.
   +(sinHerreria||!S.shopUpgrades.length?""
     :`<h3 class="shopsec">⭐ Mejoras de Unidades</h3><div class="shopgrid">${upgSection}</div>`)
   +`<h3 class="shopsec">⚔️ Reclutamiento${nivelCastillo()>1?` (nivel 1–${nivelCastillo()})`:""}</h3><div class="shopgrid">${recruitSection}</div>`
   +`<h3 class="shopsec">💠 Objetos y Artefactos</h3><div class="shopgrid">${artifactSection}</div>`
   +`<div class="actions"><button onclick="rerollShop()">🔄 Refrescar objetos (🪙 ${S.shopRerollCost})</button><button onclick="leaveShop()">➡️ Continuar</button></div>`;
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
function buyRecruit(i){
 const c=S.shopRecruits[i];if(!c||c.sold)return;
 if(S.gold<c.price){log("No tienes suficiente oro.");return}
 S.gold-=c.price;c.sold=true;c.fn();log("Compras: "+c.name);renderShop();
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
const COMBATES_ANTES_DEL_JEFE=8;
function leaveShop(){document.getElementById("modal").style.display="none";if(S.stage>=COMBATES_ANTES_DEL_JEFE){bossFight();return}startCombat()}
