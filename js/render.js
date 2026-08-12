// Realmcrawl — render: tablero, panel lateral, acciones y modales.

// Todo lo que se dibuja en el tablero pasa por aqui: una capa de imagen con el
// sprite de la unidad. Si el id todavia no tiene sprite (js/sprites.js), la
// misma capa muestra el marcador provisional. Cambiar el arte no toca el render.
function spriteHTML(id,marcador){
 const sp=spriteDe(id);
 return sp?`<span class="sprite" style="background-image:url('${sp}')"></span>`
          :`<span class="sprite marcador">${marcador}</span>`;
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
 const b=document.getElementById("modalBox");
 b.className="modalbox wide";
 const cards=S.heroSelectPool.map(i=>{const h=HEROES[i];const f=FACCIONES[h.faccion]||{name:"—",icon:"",color:"#55637f"};return `<button class="choice herocard" style="--hc:${h.color}" onclick="selectHero(${i})"><div class="portrait" style="--hc:${h.color}"><span>${h.ic}</span></div><strong>${h.n}</strong><div class="small">${h.cls}</div><div class="faccion" style="--fc:${f.color}">${f.icon} ${f.name}</div><div class="small">❤️${h.hp} ⚔️${h.atk} 🛡️${h.def} 👣${h.mv}</div><div class="quote">"${h.quote}"</div><div class="small hp-passive">${h.pt}</div></button>`;}).join("");
 b.innerHTML=`<h2>🧙 Elige tu héroe</h2><p class="hint">Elige uno de estos 3 héroes, cada uno con su propio ejército inicial.</p><div class="herogrid">${cards}</div><div class="actions"><button onclick="rerollHeroSelection()" ${(S.heroRerollsLeft||0)<=0?"disabled":""}>🔄 Volver a tirar (quedan ${S.heroRerollsLeft||0})</button></div>`;
 document.getElementById("modal").style.display="flex";
}
function selectHero(i){
 const h=HEROES[i];if(!h)return;
 T.hero.name=h.n;T.hero.icon=h.ic;T.hero.hp=h.hp;T.hero.atk=h.atk;T.hero.def=h.def;T.hero.mv=h.mv;
 if(h.apply)h.apply();
 S.hero={...T.hero,id:"hero",hp:T.hero.hp,maxHp:T.hero.hp,x:S.hero.x,y:S.hero.y,alive:true};
 S.heroName=h.n;S.heroIcon=h.ic;S.heroClass=h.cls;S.passive=h.pt;S.heroColor=h.color;S.heroQuote=h.quote;
 // La clase fija la faccion de toda la run: a partir de aqui solo se recluta
 // y se mejora dentro de ella.
 S.faccion=h.faccion;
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
 (h.startArmy||[]).forEach(([type,n])=>S.units.push(makeUnit(type,n,1,4)));
 document.getElementById("modalBox").className="modalbox";
 document.getElementById("modal").style.display="none";
 const f=FACCIONES[h.faccion];
 log(`🧙 Eliges a ${h.n}, ${h.cls} de ${f?f.name:"sin facción"}. ${h.pt}`);
 startCombat();
}
function showChoices(title,sub,choices){
 S.pending=choices;document.getElementById("modalBox").innerHTML=`<h2>${title}</h2><p class="hint">${sub}</p><div class="choices">${choices.map((c,i)=>`<button class="choice" onclick="choose(${i})"><strong>${c[0]}</strong><span>${c[1]}</span></button>`).join("")}</div>`;document.getElementById("modal").style.display="flex";
}
function choose(i){
  if(!S.pending || !S.pending[i]) return;
  const wasLevel=S.phase==="level";
  const action=S.pending[i][2];
  S.pending=null;
  if(typeof action==="function") action();
  document.getElementById("modal").style.display="none";
  if(wasLevel) abrirTienda();
  render();
}

function abrirHechizos(){S.mostrandoHechizos=!S.mostrandoHechizos;render()}
function elegirHechizo(id){
 const motivo=motivoNoLanzar(id);
 if(motivo){log("⚠️ "+motivo);render();return}
 S.hechizoPendiente=id;S.mostrandoHechizos=false;S.pendingTarget=null;render();
}
function cancelarHechizo(){S.hechizoPendiente=null;render()}

function resetFx(){S.fxAtk=[];S.fxHurt=[];S.fxDir={};S.fxProj=[];S.fxMove={};S.pendingTarget=null}
function render(){
 document.getElementById("stats").innerHTML=`<span class="pill">🪙 ${S.gold}</span><span class="pill">⚔️ Combate ${S.stage}</span><span class="pill">🏆 ${S.score}</span>`;
 document.getElementById("encounter").textContent=S.stage?"Encuentro "+S.stage:"Preparación";
 document.getElementById("phase").textContent=S.phase==="combat"?"Ronda "+(S.round||1):"";
 document.getElementById("heroName").textContent=S.heroName||"Ardan";
 document.getElementById("heroIcon").textContent=S.heroIcon||"🧙";
 document.getElementById("heroIcon").style.setProperty("--hc",S.heroColor||"#55637f");
 document.getElementById("quote").textContent=S.heroQuote?`"${S.heroQuote}"`:"";
 document.getElementById("lvl").textContent=S.level;document.getElementById("xp").textContent=S.xp;document.getElementById("xpn").textContent=S.level*20;
 document.getElementById("hhp").textContent=Math.max(0,S.hero.hp)+"/"+S.hero.maxHp;
 document.getElementById("hatk").textContent=T.hero.atk+S.buffs.heroAtk+S.buffs.allAtk;
 document.getElementById("hdef").textContent=T.hero.def+S.buffs.heroDef+S.buffs.allDef;
 document.getElementById("hmv").textContent=T.hero.mv;
 const signo=v=>(v>0?"+":"")+v;
 document.getElementById("hanimo").textContent=`😊 Moral ${signo(S.buffs.moral)} · 🍀 Suerte ${signo(S.buffs.suerte)}`
   +(S.libro?` · 🔷 ${S.mana}/${S.manaMax} · 🔮 ${poderMagico()} · 📚 ${conocimiento()}`:"");
 document.getElementById("hbar").style.width=Math.max(0,100*S.hero.hp/S.hero.maxHp)+"%";
 const fac=FACCIONES[S.faccion];
 document.getElementById("passive").innerHTML=(fac?`<b>Facción:</b> <span style="color:${fac.color}">${fac.icon} ${fac.name}</span><br>`:"")
   +(S.heroClass?`<b>Clase:</b> ${S.heroClass}<br>`:"")+"<b>Pasiva:</b> "+(S.passive||"Elige un héroe al inicio.");
 document.getElementById("army").innerHTML=S.units.filter(u=>u.alive&&u.n>0).map(u=>{
   const t=T[u.type];
   const atk=t.atk+bonoPorTipo(u)+S.buffs.allAtk;
   const def=t.def+S.buffs.allDef;
   return `<div class="armyrow"><span>${t.icon} ${t.name} ${t.rarity?`<span class="raritypill" style="--rc:${RARITY_COLORS[t.rarity]}">${t.rarity}</span>`:""}<div class="small">⚔️${atk} 🛡️${def} ❤️${t.hp}${t.ranged?" 🏹":""}${habsHTML(t)}${efectosHTML(u)}</div></span><b>${u.n}</b></div>`;
 }).join("")||"<span class='lose'>Sin tropas</span>";
 document.getElementById("items").innerHTML=S.items.length?S.items.map(x=>"• "+x).join("<br>"):"Ninguno";
 renderBoard();renderActions();
}
// --- Ficha de stats -------------------------------------------------------
// Sale al dejar el raton encima de una unidad un momento, o al instante si
// Shift esta pulsado. Vive colgada del body y no dentro de la casilla porque
// .cell lleva clip-path hexagonal: cualquier hijo se recortaria.
let fichaTemporizador=null,fichaSobre=null,shiftPulsado=false;
function fichaHTML(u){
 const info=unitInfo(u),esHeroe=u.id==="hero";
 const atk=(esHeroe?T.hero.atk+S.buffs.heroAtk:info.atk+bonoPorTipo(u))+S.buffs.allAtk+modAtaque(u);
 const def=(esHeroe?T.hero.def+S.buffs.heroDef:info.def)+S.buffs.allDef+(u.defending?2:0)+modDefensa(u);
 const dmgMin=Math.max(1,Math.round(info.atk*0.7)),dmgMax=Math.max(dmgMin,Math.round(info.atk*1.3));
 const fila=(k,v)=>`<div class="fila"><span>${k}</span><b>${v}</b></div>`;
 let html=`<h4>${info.icon} ${esHeroe?S.heroName:info.name}</h4>`;
 if(!esHeroe&&info.rarity)html+=`<div class="raritypill" style="--rc:${RARITY_COLORS[info.rarity]}">${info.rarity}</div>`;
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
 const habs=habsHTML(info);if(habs)html+=`<div class="fila"><span>Habilidades</span><b>${habs}</b></div>`;
 const efs=efectosHTML(u);if(efs)html+=`<div class="fila"><span>Efectos</span><b>${efs}</b></div>`;
 if(!esHeroe)html+=`<div class="small">El daño se multiplica por el número de tropas.</div>`;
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
function verFicha(id,celda){
 fichaSobre={id,celda};
 clearTimeout(fichaTemporizador);
 fichaTemporizador=setTimeout(()=>pintarFicha(id,celda),shiftPulsado?0:400);
}
function ocultarFicha(){
 fichaSobre=null;clearTimeout(fichaTemporizador);
 const caja=document.getElementById("ficha");if(caja)caja.style.display="none";
}
document.addEventListener("keydown",e=>{
 if(e.key!=="Shift"||shiftPulsado)return;
 shiftPulsado=true;
 if(fichaSobre)pintarFicha(fichaSobre.id,fichaSobre.celda);
});
document.addEventListener("keyup",e=>{if(e.key==="Shift")shiftPulsado=false});

function renderBoard(){
 // Al redibujar, las casillas de antes ya no existen: la ficha quedaria
 // colgada apuntando a nada.
 ocultarFicha();
 const b=document.getElementById("board");let out="";
 const cw=100/(W+0.5),ch=100/(1+0.75*(H-1)),rh=ch*0.75;
 const actor=S.phase==="combat"?currentActor():null;
 const actorIsPlayer=actor&&isPlayerActor(actor);
 const fxAtk=S.fxAtk||[],fxHurt=S.fxHurt||[],fxDir=S.fxDir||{},fxMove=S.fxMove||{};
 const posOf=(cx,cy)=>({left:cx*cw+(cy%2?cw/2:0),top:cy*rh});
 // Se calcula una vez por dibujado, no una por casilla.
 const alcanzables=actorIsPlayer?casillasAlcanzables(actor):null;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let u=unitAt(x,y),cls="cell"+((x+y)%2?" alt":"");
  const obs=(S.obstaculos||[]).find(o=>o.x===x&&o.y===y);
  if(obs)cls+=" obstaculo";
  if(actor&&u&&u.id===actor.id)cls+=" sel";
  if(u&&S.pendingTarget&&u.id===S.pendingTarget)cls+=" pending";
  if(actorIsPlayer){
    if(!u&&!obs&&alcanzables.has(key(x,y)))cls+=" move";
    if(u&&S.enemy.includes(u)){
      const info=unitInfo(actor);
      const canRanged=actor.id!=="hero"&&info.ranged&&(S.shots[actor.id]||0)>0;
      const dist=d(actor,u);
      if(dist<=1||(canRanged&&lineaDeTiro(actor,u)))cls+=" attack";
    }
  }
  let content="";
  if(obs)content=`<span class="obsicon" title="${obs.name}: bloquea el paso${obs.alto?" y la línea de tiro":""}">${obs.icon}</span>`;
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
    if(fxAtk.includes(u.id))cls+=" fx-atk";
    if(fxHurt.includes(u.id))cls+=" fx-hurt";
    const info=unitInfo(u);
    const side=u.id==="hero"?"hero":(S.units.some(x2=>x2.id===u.id)?"ally":"enemy");
    const hpPct=Math.max(0,100*u.hp/u.maxHp);
    const hpColor=hpPct>60?"#5fd88f":hpPct>30?"#e8c15a":"#e2585c";
    let medalStyle=`--dx:${(fxDir[u.id]&&fxDir[u.id].dx)||0};--dy:${(fxDir[u.id]&&fxDir[u.id].dy)||0}`;
    if(side==="hero"&&S.heroColor)medalStyle+=`;box-shadow:0 0 12px ${S.heroColor}aa,0 3px 6px #0009,inset 0 2px 3px #ffffff2e`;
    let tokenCls="token";
    if(fxMove[u.id]){
      const desde=posOf(fxMove[u.id].fromX,fxMove[u.id].fromY),hasta=posOf(x,y);
      medalStyle+=`;--mdx:${desde.left-hasta.left}%;--mdy:${desde.top-hasta.top}%`;
      tokenCls+=" fx-move";
    }
    // El numero de tropas manda: multiplica el dano de la pila, asi que va
    // grande y debajo de la ficha. La vida solo se ve de un vistazo en el
    // heroe (no tiene pila y su muerte acaba la run); la del resto vive en la
    // ficha de stats, al pasar el raton.
    content=`<div class="${tokenCls}"><div class="tokshadow"></div><div class="medal ${side}" style="${medalStyle}">${spriteHTML(u.id==="hero"?"hero":u.type,info.icon)}</div></div>${efectosDe(u).length?`<span class="efectos">${efectosHTML(u)}</span>`:""}`
      +(u.id==="hero"?`<span class="hpbar"><i style="width:${hpPct}%;background:${hpColor}"></i></span>`
                     :`<span class="tropas ${side}">${u.n}</span>`);
  }
  let left=x*cw+(y%2?cw/2:0),top=y*rh;
  const raton=u?` onmouseenter="verFicha('${u.id}',this)" onmouseleave="ocultarFicha()"`:"";
  out+=`<div class="${cls}" style="left:${left}%;top:${top}%;width:${cw}%;height:${ch}%" onclick="cell(${x},${y})"${raton}>${content}</div>`;
 }
 (S.fxProj||[]).forEach(p=>{
   const x1=p.x1*cw+(p.y1%2?cw/2:0)+cw/2,y1=p.y1*rh+ch/2;
   const x2=p.x2*cw+(p.y2%2?cw/2:0)+cw/2,y2=p.y2*rh+ch/2;
   out+=`<div class="projectile" style="--x1:${x1}%;--y1:${y1}%;--x2:${x2}%;--y2:${y2}%;--pc:${p.color};left:${x1}%;top:${y1}%"></div>`;
 });
 b.innerHTML=out;
}
function renderActions(){
 const el=document.getElementById("actions");
 if(S.phase!=="combat"){el.innerHTML="";return}
 const actor=currentActor();
 if(!actor||!isPlayerActor(actor)){el.innerHTML=`<div class="phase">Turno enemigo…</div>`;return}
 const info=unitInfo(actor);
 const waited=(S.waitedIds||[]).includes(actor.id);
 let html=`<div class="phase">Ronda ${S.round} — turno de ${info.icon} ${actor.id==="hero"?S.heroName:info.name}</div>`;
 if(S.pendingTarget){
   const tgt=S.enemy.find(e=>e.id===S.pendingTarget&&e.alive);
   if(tgt){
     const est=estimateAttack(actor,tgt);
     const tInfo=unitInfo(tgt);
     const dmgTxt=est.critHigh>est.lowTotal?`${est.lowTotal}–${est.critHigh}`:`${est.lowTotal}`;
     const habTxt=[est.habs.includes("dobleAtaque")?"golpea dos veces":"",est.habs.includes("area")?"salpica a los de al lado":"",est.sinRespuesta?"no habrá contraataque":"",est.habs.includes("drenaje")?"drena vida":""].filter(Boolean).join(" · ");
     html+=`<div class="preview"><b>${tInfo.icon} ${tgt.id==="hero"?"":tInfo.name} ${habsHTML(tInfo)}</b><div class="small">Daño estimado: <b>${dmgTxt}</b>${est.hasCrit?` (crítico ${est.critChance}%)`:""}</div>${habTxt?`<div class="small">Tu ataque: ${habTxt}.</div>`:""}${tgt.n?`<div class="small">Bajas estimadas: <b>${est.killsLow===est.killsHigh?est.killsLow:est.killsLow+"–"+est.killsHigh}</b> de ${tgt.n}</div>`:""}<div class="small">Vuelve a hacer clic sobre el objetivo para confirmar el ataque.</div></div>`;
   }else{S.pendingTarget=null;}
 }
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
   return `<span class="turnicon ${side} ${idx===0?"now":""}">${info2.icon}</span>`;
 }).join("");
 html+=`<div class="queue"><span class="small">Orden:</span>${order}</div>`;
 el.innerHTML=html;
}
