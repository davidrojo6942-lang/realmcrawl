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
   PROGRESO.almas+=almas;
   const f=FACCIONES[S.faccion];
   pantallaFinDeRun(true,almas,anotarRun(true),
     `<p class="hint">${S.heroName}, ${S.heroClass}${f?" de "+f.name:""}, cierra la campaña.</p>`);
   return;
 }
 originalVictory();
}
cargarPreferenciaSonido();
newGame();
mostrarMenuPrincipal();
