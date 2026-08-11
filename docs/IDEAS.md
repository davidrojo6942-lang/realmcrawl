# IDEAS — Realmcrawl

> Congelador. Toda idea que surja a mitad de una tarea se apunta aquí en una línea y se sigue con lo que se estaba haciendo.
> Se repasan **solo al cerrar una fase**, con sombrero de PM: valor / esfuerzo / qué rompe.

- **Niveles de dominio de escuela** (GDD): dominar Fuego o Agua abarata y potencia sus hechizos. Otra dimensión de progresión mágica, encima de aprender hechizos con pergaminos. Valorar al cerrar la Fase 2.
- **Fallo: las pilas enemigas nacen con más tropas de las que caben en su vida.** En `startCombat` (`js/combate.js`) el número es `e[1]+Math.floor(S.stage/3)` pero la vida es `e[1]*hp`, sin el refuerzo: a partir del combate 3 el enemigo tiene tropas "de más" que mueren al primer roce. Se vio al topar el drenaje contra `maxHp`. Arreglar al tocar el balance de encuentros de la Fase 2.
- ~~Fallo: la IA enemiga avanza una sola casilla por turno~~ **Arreglado** con los obstáculos (Fase 2). Al corregirlo el juego se volvió imposible (el bot del simulador pasó del 73% al 2% de victorias): el balance de encuentros dependía de que el enemigo tardase seis rondas en llegar. Se recalibró `ENCUENTROS` en `js/datos.js`.
