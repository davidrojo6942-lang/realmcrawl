// Realmcrawl — arranque.

const originalDefeat=defeat;
defeat=function(){sonar("derrota");originalDefeat()};
const originalVictory=victory;
victory=function(){
 // La run se gana derrotando al Señor, y punto. Antes tambien valia llegar a
 // la fase 9, que era el jefe cuando la run tenia ocho combates: al alargarla a
 // diez, los combates 9 y 10 disparaban la pantalla de victoria sin jefe. La
 // condicion no debe repetir la longitud de la run.
 if(S.enemy.some(e=>e.boss)&&S.enemy.every(e=>!e.alive)){
   S.score+=1500;S.phase="win";
   const almas=almasGanadas();
   PROGRESO.almas+=almas;guardarProgreso();
   document.getElementById("modalBox").innerHTML=`<h1 class="win">👑 ¡VICTORIA!</h1><p>Has derrotado al Señor del Reino.</p><p>Puntuación final: <b>${S.score}</b></p><p>👻 Fragmentos de alma ganados: <b>${almas}</b> (total: ${PROGRESO.almas})</p><p class="hint">Este es el núcleo del prototipo. El siguiente modo será Abismo infinito.</p><div class="actions"><button onclick="mostrarDesbloqueos()">🔓 Desbloqueos</button><button onclick="location.reload()">🔄 Nueva partida</button></div>`;document.getElementById("modal").style.display="flex";return;
 }
 originalVictory();
}
cargarPreferenciaSonido();
newGame();
mostrarMenuPrincipal();
