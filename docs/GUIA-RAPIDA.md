# Guía rápida — Realmcrawl con Claude Code

## Montaje (solo una vez)
1. Crea la carpeta del proyecto. En la raíz: `CLAUDE.md`, `index.html`, `styles.css` y la carpeta `js/`. Dentro de una carpeta `docs/`: `GDD.md` y `ROADMAP.md`.
2. Inicia el repositorio: `git init` (o pídeselo a Claude en el primer mensaje).
3. Abre la terminal en esa carpeta y ejecuta `claude`.

Claude Code lee `CLAUDE.md` automáticamente al empezar cada sesión: no hace falta repetirle las reglas nunca.

## Primer mensaje (cópialo tal cual)
> Lee CLAUDE.md y empieza la Fase 0 tal y como se describe ahí. No escribas código.

## Qué modelo usar (comando `/model`)
- **Sonnet** (el que viene por defecto): para todo — la Fase 0, diseñar y programar. Sobra para este proyecto.
- **Haiku**: cámbiate a él para lo mecánico (renombrar cosas, arreglos de una línea, mover archivos, escribir el commit). Gasta bastante menos límite.
- El escalón de arriba (Opus/Fable) o no entra en Pro dentro de Claude Code o te funde el límite enseguida: para este juego no se echa de menos.

## Para que los 20 € cundan
- El límite es **compartido** entre el chat de Claude y Claude Code, por ventanas de 5 horas más un tope semanal. `/status` te dice cuánto te queda.
- Lo que más gasta no es escribir mucho: es el **contexto largo**. Haz `/clear` al cambiar de tarea y ataca una tarea del roadmap por sesión.
- La Fase 1 (trocear el archivo) es la sesión más cara de todo el proyecto: hazla en modo plan, del tirón y sin mezclarla con nada más. Es una inversión: después, Claude abre solo el módulo que toca en vez de leerse el juego entero en cada arreglo.
- Antes de una feature grande: **modo plan** (Shift+Tab dos veces). Revisas el plan antes de que escriba una sola línea.
- **Esc** interrumpe a Claude si va por mal camino. No le dejes terminar por educación: cada línea de más la pagas.
- **Commit al acabar cada tarea** (Claude lo hace si se lo pides). Si algo sale mal, se vuelve a la versión anterior sin regenerar nada.
- Si te quedas sin límite, espera al reinicio. Si te ofrece "créditos de API", di que no: eso se cobra aparte de los 20 €.
