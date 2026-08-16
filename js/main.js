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
   S.score+=1500;
   // Cae el Señor y la etapa 1 esta hecha: aqui NO se acaba la run, se decide.
   // Cobrar y salir, o seguir a la etapa 2 jugandote lo ganado. Es la decision
   // de "plantarse o doblar" y es la que hace que ganar signifique algo.
   if((S.etapa||1)===1){pantallaFinEtapa();return}
   S.phase="win";
   const almas=almasGanadas();
   PROGRESO.almas+=almas;
   const f=FACCIONES[S.faccion];
   pantallaFinDeRun(true,almas,anotarRun(true),
     `<p class="hint">${S.heroName}, ${S.heroClass}${f?" de "+f.name:""}, ha cruzado las dos etapas y matado al Tirano.</p>`);
   return;
 }
 originalVictory();
}
cargarPreferenciaSonido();
newGame();
mostrarMenuPrincipal();
