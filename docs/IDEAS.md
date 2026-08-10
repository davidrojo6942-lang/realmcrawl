# IDEAS — Realmcrawl

> Congelador. Toda idea que surja a mitad de una tarea se apunta aquí en una línea y se sigue con lo que se estaba haciendo.
> Se repasan **solo al cerrar una fase**, con sombrero de PM: valor / esfuerzo / qué rompe.

- **Niveles de dominio de escuela** (GDD): dominar Fuego o Agua abarata y potencia sus hechizos. Otra dimensión de progresión mágica, encima de aprender hechizos con pergaminos. Valorar al cerrar la Fase 2.
- **Fallo: las pilas enemigas nacen con más tropas de las que caben en su vida.** En `startCombat` (`js/combate.js`) el número es `e[1]+Math.floor(S.stage/3)` pero la vida es `e[1]*hp`, sin el refuerzo: a partir del combate 3 el enemigo tiene tropas "de más" que mueren al primer roce. Se vio al topar el drenaje contra `maxHp`. Arreglar al tocar el balance de encuentros de la Fase 2.
- **Fallo: la IA enemiga avanza una sola casilla por turno**, ignorando su velocidad (`aiAct`). Un ogro (vel. 2) y un lobo (vel. 6) se mueven igual, y un héroe rápido puede torear al enemigo sin que le toquen. La velocidad sí se usa para el orden de turnos, así que la estadística está a medio implementar. Arreglar en la Fase 2, al rehacer el movimiento con obstáculos — hacerlo antes sería trabajo tirado. Encontrado por el simulador.
