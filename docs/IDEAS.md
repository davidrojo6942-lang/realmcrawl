# IDEAS — Realmcrawl

> Congelador. Toda idea que surja a mitad de una tarea se apunta aquí en una línea y se sigue con lo que se estaba haciendo.
> Se repasan **solo al cerrar una fase**, con sombrero de PM: valor / esfuerzo / qué rompe.

- **Fallo: la IA enemiga avanza una sola casilla por turno**, ignorando su velocidad (`aiAct`). Un ogro (vel. 2) y un lobo (vel. 6) se mueven igual, y un héroe rápido puede torear al enemigo sin que le toquen. La velocidad sí se usa para el orden de turnos, así que la estadística está a medio implementar. Arreglar en la Fase 2, al rehacer el movimiento con obstáculos — hacerlo antes sería trabajo tirado. Encontrado por el simulador.
