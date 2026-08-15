// Realmcrawl — ayuda y primeros pasos.
//
// El criterio de cierre de la Fase 6 es que alguien que no es el autor lo juegue
// SIN instrucciones. Jugando una run entera quedo claro que eso no se cumplia:
// un jugador nuevo ve un tablero hexagonal y dos botones, y no hay forma de
// adivinar que Shift enseña las stats ni que el castillo abre tropas nuevas.
//
// Dos piezas: una pantalla de reglas que se puede consultar siempre, y una
// pista corta en la barra de acciones durante el primer combate, que se apaga
// sola en cuanto se ha hecho cada cosa una vez.

function mostrarAyuda(volverAlMenu){
 const b=document.getElementById("modalBox");
 b.className="modalbox wide";
 // La salida estaba solo al final de una pantalla larga: ahora tambien arriba,
 // y con Esc. La accion es la misma que el boton del pie.
 b.innerHTML=botonCerrar(volverAlMenu?mostrarMenuPrincipal:cerrarAyuda)
  +`<h2>❓ Cómo se juega</h2>
  <p class="hint">Un roguelike de batallas por turnos. Ocho combates y el Señor del Reino.</p>

  <h3 class="shopsec">⚔️ En el combate</h3>
  <div class="ayuda">
   <p><b>Mover:</b> pulsa una casilla <span class="pista-azul">azul</span>. Son las que tu unidad alcanza este turno.</p>
   <p><b>Atacar:</b> pulsa un enemigo <span class="pista-roja">resaltado en rojo</span>. Si no lo tienes pegado pero llegas, tu unidad <b>carga</b>: se acerca y golpea en el mismo turno.</p>
   <p><b>Elegir por dónde entras:</b> con el ratón encima del enemigo, muévelo un poco alrededor. La casilla dorada es desde dónde atacarás.</p>
   <p><b>Ver los datos de una unidad:</b> mantén <b>Mayús</b> con el ratón encima. En móvil, el primer toque enseña y el segundo confirma.</p>
   <p><b>Turno:</b> la flecha ▼ y el aro marcan a quién le toca. Abajo tienes el orden de los siguientes.</p>
  </div>

  <h3 class="shopsec">🏰 Entre combates</h3>
  <div class="ayuda">
   <p><b>Construir</b> en el castillo abre el reclutamiento de ese nivel <b>para el resto de la partida</b>. Es la decisión que marca la run: subir un escalón, o gastar el oro en las tropas que ya tienes.</p>
   <p>La <b>herrería</b> es lo que permite mejorar tropas, y compite por el mismo oro.</p>
   <p>El <b>equipo no se compra</b>: cae como botín al ganar combates. Tienes siete ranuras y lo que no cabe espera en la mochila.</p>
  </div>

  <h3 class="shopsec">🎲 Lo que decide un combate</h3>
  <div class="ayuda">
   <p><b>El número de tropas de la pila multiplica el daño.</b> Diez piqueros pegan diez veces más que uno: por eso el número grande bajo cada ficha es el dato importante.</p>
   <p><b>Moral</b> da turnos extra; en negativo, tu tropa puede quedarse paralizada. <b>Suerte</b> da golpes de daño doble.</p>
   <p><b>Iniciativa:</b> actúa antes quien más se mueve.</p>
  </div>

  <div class="actions">
   <button onclick="${volverAlMenu?"mostrarMenuPrincipal()":"cerrarAyuda()"}">${volverAlMenu?"⬅️ Volver":"✖️ Cerrar"}</button>
  </div>`;
 document.getElementById("modal").style.display="flex";
}
function cerrarAyuda(){
 document.getElementById("modalBox").className="modalbox";
 document.getElementById("modal").style.display="none";
 render();
}

// --- Pistas del primer combate ----------------------------------------------
// Una sola linea, la que toca ahora mismo, y desaparece en cuanto el jugador ya
// ha hecho esa accion. No es un tutorial que interrumpe: es un rotulo.
function pistaActual(){
 if(S.stage>1||S.phase!=="combat")return "";          // solo el primer combate
 const hechas=PROGRESO.aprendido||{};
 const actor=currentActor();
 if(!actor||!isPlayerActor(actor))return "";
 if(!hechas.atacar&&document.querySelector&&
    typeof document.querySelectorAll==="function"&&
    document.querySelectorAll(".cell.attack").length){
   return "Pulsa un enemigo en rojo para atacarle.";
 }
 if(!hechas.mover)return "Pulsa una casilla azul para mover a tu unidad.";
 if(!hechas.stats)return "Mantén Mayús con el ratón sobre una unidad para ver sus datos.";
 return "";
}
function aprendido(que){
 PROGRESO.aprendido=PROGRESO.aprendido||{};
 if(PROGRESO.aprendido[que])return;
 PROGRESO.aprendido[que]=true;
 guardarProgreso();
}
