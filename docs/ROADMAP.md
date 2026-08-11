# ROADMAP â€” Realmcrawl

> Fase actual: **3 â€” Las facciones**
> Regla: no se abre una fase sin cerrar la anterior. Toda idea nueva va a `IDEAS.md`, no aquÃ­.

## Fase 0 â€” Rumbo âœ… CERRADA

- [x] Entrevista corta completada (prioridades, sensaciÃ³n de la run, estilo grÃ¡fico)
- [x] `docs/GDD.md` actualizado con lo decidido
- [x] Roadmap confirmado por el usuario ("aprobado el rumbo")
- [x] Decidido dÃ³nde se publica: **GitHub Pages**, repositorio pÃºblico, web y doble clic
- [x] Decidido el tema de derechos: **criaturas y facciones renombradas**, mecÃ¡nicas de HOMM3

## Fase 1 â€” Cimientos âœ… CERRADA

*La inversiÃ³n que abarata todo lo demÃ¡s. Con 112 unidades por delante, sin esto no se avanza.*

- [x] Repo git con el HTML 0.8 tal cual y primer commit
- [x] Recrear el simulador: `tests/sim.js` juega partidas completas sin errores (`node tests/sim.js`)
- [x] Trocear el HTML en mÃ³dulos: `index.html` + `styles.css` + `js/` (datos, estado, combate, IA, tienda, render) â€” sin bundler, se sigue abriendo con doble clic
- [x] El mÃ³dulo de datos separa **definiciones de unidad** de la lÃ³gica, listo para recibir 112 filas, con identificadores neutros y nombres visibles en tabla aparte
- [x] Rutas relativas y `<script>` clÃ¡sicos: el mismo `index.html` funciona en GitHub Pages y con doble clic
- [x] El mÃ³dulo de render dibuja por **sprites**, no por formas CSS (aunque de momento el sprite sea un cuadrado de color)
- [x] Simulador en verde tras el troceo y juego idÃ©ntico a ojo
- [x] Commit "0.8 modular"

**Criterio de cierre:** `node tests/sim.js` pasa y el juego se juega exactamente igual que antes.

## Fase 2 â€” El motor de HOMM3 âœ… CERRADA

*Las capas de combate que faltan, con el contenido actual todavÃ­a puesto. Primero el motor, luego las 112 unidades: al revÃ©s obligarÃ­a a revisar 112 filas cada vez que cambie una regla.*

- [x] **Habilidades de unidad**: sistema de habilidades declaradas como datos (`js/habilidades.js`). Activas: sin respuesta, doble ataque, Ã¡rea, drenaje. Declaradas y en espera: vuelo (necesita obstÃ¡culos), inmunidades (necesita magia)
- [x] **Moral y suerte**: turno extra, unidad paralizada, daÃ±o doble. De -3 a +3, 8% por punto; artefactos y mejoras de nivel que las suben; los no muertos son inmunes a la moral
- [x] **Efectos temporales**: `js/efectos.js` â€” veneno, ralentizar, debilitar y bendecir, con duraciÃ³n en rondas y caducidad al empezar cada ronda. Habilidad `alGolpear` para dejarlos al atacar. `bendice` y `debilita` estÃ¡n listos y probados, a la espera de que los hechizos los lancen
- [x] **Magia**: `js/magia.js` â€” manÃ¡ (Conocimiento Ã— 10, se rellena en cada combate), Poder mÃ¡gico, un hechizo por ronda y libro en la tienda. Tres hechizos de muestra; el catÃ¡logo va en la tarea siguiente
- [x] **Escuelas y hechizos**: Aire, Tierra, Fuego, Agua â€” 12 hechizos (daÃ±o, bendiciones, maldiciones, utilidad), efectos nuevos (acelerar, proteger, aturdir) y pergaminos en la tienda para aprender. Los niveles de dominio de escuela quedan en `IDEAS.md`
- [x] **ObstÃ¡culos** en el tablero (`js/tablero.js`): bloquean el paso, y los altos tambiÃ©n la lÃ­nea de tiro. Movimiento por bÃºsqueda en anchura, vuelo ya operativo, IA rehecha (usa todo su movimiento y rodea). ObligÃ³ a recalibrar `ENCUENTROS`
- [x] **Asedio** para el jefe (`js/asedio.js`): siete tramos de muralla con puerta, dos torres que disparan entre rondas y catapulta automÃ¡tica. La muralla corta el paso, no el tiro; el vuelo la cruza
- [x] Simulador ampliado: `tests/reglas.js` con 73 comprobaciones de reglas (habilidades, moral y suerte, efectos, magia, obstÃ¡culos, asedio) y `tests/entorno.js` como andamiaje comÃºn con `tests/sim.js`

**Criterio de cierre:** un combate se juega con hechizos, moral y habilidades, y el simulador lo valida. âœ…

## Fase 3 â€” Las facciones

*Trabajo de datos, no de motor. Una facciÃ³n por sesiÃ³n.*

- [x] Sistema de facciÃ³n: `FACCIONES` en `js/datos.js` con las ocho declaradas, `S.faccion` fijada por la clase del hÃ©roe, y la tienda generando ofertas solo de esa facciÃ³n (`ofertasDeRecluta`). Las unidades ganan `precio` y `lote`
- [x] **Castillo** â€” 14 unidades (reino de Arn), 2 clases (Caballero, ClÃ©riga). La CompaÃ±Ã­a Libre provisional se conserva como segunda facciÃ³n jugable hasta que entren NecrÃ³polis y Fortaleza
- [x] **NecrÃ³polis** â€” 14 unidades (Osario de Vhal), 2 clases (Caballero de la Muerte, Nigromante) + reanimaciÃ³n (`reanima` en el hÃ©roe, `unidadReanimada` en la facciÃ³n). Pendiente de balance: ver `IDEAS.md`
- [x] **Fortaleza** â€” 14 unidades (Estepas de Gorr), 2 clases (BÃ¡rbaro, Chamana). Ataque alto y defensa baja, y moral propia en algunas unidades: `moralDe` ahora suma la de la ficha a la del hÃ©roe
- [x] Balance con datos: `node tests/balance.js` mide la tasa de victoria por clase y por facciÃ³n. Las tres quedaron en 51â€“61% con 10 puntos de brecha
- [ ] **BastiÃ³n**, **Torre**, **Mazmorra**, **Inferno**, **Ciudadela** â€” una por sesiÃ³n
- [ ] Encuentros por facciÃ³n y por tramo de la run

**Criterio de cierre:** una run con NecrÃ³polis y otra con Fortaleza no se parecen en nada.

## Fase 4 â€” Meta-progresiÃ³n

- [ ] Fragmentos de alma al terminar una run (ganes o pierdas)
- [ ] Pantalla de desbloqueos: facciones, clases, artefactos, hechizos, ventajas de inicio
- [ ] Guardado en `localStorage` con opciÃ³n de borrar el progreso
- [ ] Ajuste de la run a 15â€“25 min con el contenido ya puesto

**Criterio de cierre:** perder una run apetece porque desbloquea algo.

## Fase 5 â€” GrÃ¡ficos

- [ ] Elegir packs de pixel art con licencia libre y registrarlos en `docs/CREDITOS.md`
- [ ] Fijar la paleta comÃºn (oscura, medieval) y adaptar todos los sprites a ella
- [ ] Sprites de las 112 unidades, retratos de hÃ©roe, tablero e interfaz
- [ ] Decidir archivo Ãºnico (base64) o carpeta `assets/`

**Criterio de cierre:** parece un juego, no un prototipo.

## Fase 6 â€” Salida

- [ ] Repositorio en GitHub y GitHub Pages activado (se puede adelantar en cuanto apetezca: son 10 min y deja el juego en lÃ­nea con cada commit)
- [ ] Jugable en mÃ³vil (tÃ¡ctil, tamaÃ±os de pantalla)
- [ ] Sonido bÃ¡sico (golpes, hechizos, compra, victoria y derrota)
- [ ] PublicaciÃ³n

**Criterio de cierre:** alguien que no es el autor lo juega sin instrucciones.

## Congelador (se evalÃºa SOLO al cerrar una fase)

- 3D
- FacciÃ³n Conflux y unidades neutrales
- Modo "Abismo infinito" tras el jefe
- Eventos entre combates y mapa de ruta con decisiones
- (todo lo demÃ¡s vive en `docs/IDEAS.md`)
