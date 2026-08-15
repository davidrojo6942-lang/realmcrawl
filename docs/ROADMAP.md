# ROADMAP — Realmcrawl

> Fase actual: **6 — Salida**. Todo lo anterior cerrado; solo queda publicar, y eso lo decide el autor.
> Regla: no se abre una fase sin cerrar la anterior. Toda idea nueva va a `IDEAS.md`, no aquí.

## Fase 0 — Rumbo ✅ CERRADA

- [x] Entrevista corta completada (prioridades, sensación de la run, estilo gráfico)
- [x] `docs/GDD.md` actualizado con lo decidido
- [x] Roadmap confirmado por el usuario ("aprobado el rumbo")
- [x] Decidido dónde se publica: **GitHub Pages**, repositorio público, web y doble clic
- [x] Decidido el tema de derechos: **criaturas y facciones renombradas**, mecánicas de HOMM3

## Fase 1 — Cimientos ✅ CERRADA

*La inversión que abarata todo lo demás. Con 112 unidades por delante, sin esto no se avanza.*

- [x] Repo git con el HTML 0.8 tal cual y primer commit
- [x] Recrear el simulador: `tests/sim.js` juega partidas completas sin errores (`node tests/sim.js`)
- [x] Trocear el HTML en módulos: `index.html` + `styles.css` + `js/` (datos, estado, combate, IA, tienda, render) — sin bundler, se sigue abriendo con doble clic
- [x] El módulo de datos separa **definiciones de unidad** de la lógica, listo para recibir 112 filas, con identificadores neutros y nombres visibles en tabla aparte
- [x] Rutas relativas y `<script>` clásicos: el mismo `index.html` funciona en GitHub Pages y con doble clic
- [x] El módulo de render dibuja por **sprites**, no por formas CSS (aunque de momento el sprite sea un cuadrado de color)
- [x] Simulador en verde tras el troceo y juego idéntico a ojo
- [x] Commit "0.8 modular"

**Criterio de cierre:** `node tests/sim.js` pasa y el juego se juega exactamente igual que antes.

## Fase 2 — El motor de HOMM3 ✅ CERRADA

*Las capas de combate que faltan, con el contenido actual todavía puesto. Primero el motor, luego las 112 unidades: al revés obligaría a revisar 112 filas cada vez que cambie una regla.*

- [x] **Habilidades de unidad**: sistema de habilidades declaradas como datos (`js/habilidades.js`). Activas: sin respuesta, doble ataque, área, drenaje. Declaradas y en espera: vuelo (necesita obstáculos), inmunidades (necesita magia)
- [x] **Moral y suerte**: turno extra, unidad paralizada, daño doble. De -3 a +3, 8% por punto; artefactos y mejoras de nivel que las suben; los no muertos son inmunes a la moral
- [x] **Efectos temporales**: `js/efectos.js` — veneno, ralentizar, debilitar y bendecir, con duración en rondas y caducidad al empezar cada ronda. Habilidad `alGolpear` para dejarlos al atacar. `bendice` y `debilita` están listos y probados, a la espera de que los hechizos los lancen
- [x] **Magia**: `js/magia.js` — maná (Conocimiento × 10, se rellena en cada combate), Poder mágico, un hechizo por ronda y libro en la tienda. Tres hechizos de muestra; el catálogo va en la tarea siguiente
- [x] **Escuelas y hechizos**: Aire, Tierra, Fuego, Agua — 12 hechizos (daño, bendiciones, maldiciones, utilidad), efectos nuevos (acelerar, proteger, aturdir) y pergaminos en la tienda para aprender. Los niveles de dominio de escuela quedan en `IDEAS.md`
- [x] **Obstáculos** en el tablero (`js/tablero.js`): bloquean el paso, y los altos también la línea de tiro. Movimiento por búsqueda en anchura, vuelo ya operativo, IA rehecha (usa todo su movimiento y rodea). Obligó a recalibrar `ENCUENTROS`
- [x] **Asedio** para el jefe (`js/asedio.js`): siete tramos de muralla con puerta, dos torres que disparan entre rondas y catapulta automática. La muralla corta el paso, no el tiro; el vuelo la cruza
- [x] Simulador ampliado: `tests/reglas.js` con 73 comprobaciones de reglas (habilidades, moral y suerte, efectos, magia, obstáculos, asedio) y `tests/entorno.js` como andamiaje común con `tests/sim.js`

**Criterio de cierre:** un combate se juega con hechizos, moral y habilidades, y el simulador lo valida. ✅

## Fase 3 — Las facciones ✅ CERRADA

*Trabajo de datos, no de motor. Una facción por sesión.*

- [x] Sistema de facción: `FACCIONES` en `js/datos.js` con las ocho declaradas, `S.faccion` fijada por la clase del héroe, y la tienda generando ofertas solo de esa facción (`ofertasDeRecluta`). Las unidades ganan `precio` y `lote`
- [x] **Castillo** — 14 unidades (reino de Arn), 2 clases (Caballero, Clériga). La Compañía Libre provisional se conserva como segunda facción jugable hasta que entren Necrópolis y Fortaleza
- [x] **Necrópolis** — 14 unidades (Osario de Vhal), 2 clases (Caballero de la Muerte, Nigromante) + reanimación (`reanima` en el héroe, `unidadReanimada` en la facción). Pendiente de balance: ver `IDEAS.md`
- [x] **Fortaleza** — 14 unidades (Estepas de Gorr), 2 clases (Bárbaro, Chamana). Ataque alto y defensa baja, y moral propia en algunas unidades: `moralDe` ahora suma la de la ficha a la del héroe
- [x] Balance con datos: `node tests/balance.js` mide la tasa de victoria por clase y por facción. Las tres quedaron en 51–61% con 10 puntos de brecha
- [x] **Bastión** — 14 unidades (Espesura de Nael), 2 clases (Guardabosques, Druida). Tiradores y velocidad
- [x] **Torre** — 14 unidades (Torre de Sael), 2 clases (Alquimista, Maga). Cara pero letal, y la única que nace con el libro de hechizos
- [x] **Mazmorra** — 14 unidades (Simas de Korth), 2 clases (Señor de la Guerra, Hechicera). Ataque puro y control: encadena aturdir, ralentizar, debilitar y veneno
- [x] **Inferno** — 14 unidades (Hoguera de Ruun), 2 clases (Demoníaco, Hereje) + sacrificio: cada pila propia que cae da ataque a las demás (`sacrificio` en el héroe)
- [x] **Ciudadela** — 14 unidades (Pantanos de Zurr), 2 clases (Bestiario, Bruja). Defensa y venenos: la más lenta y la más dura. **Las ocho facciones completas: 112 unidades y 16 clases**
- [x] Retirada la Compañía Libre provisional: fuera las 10 filas de unidad y los 40 héroes del prototipo. Los buffs que apuntaban a ids concretos (`soldierAtk`, `archerAtk`, bonos contra bestias y no muertos) pasan a mirar propiedades de la ficha
- [x] Encuentros por facción y por tramo de la run: `generarEncuentro` en `js/datos.js` — presupuesto en oro por tramo (`TRAMOS`), usa el `precio` real de las unidades, mezcla progresiva de neutrales y facciones rivales (nunca la propia). Balance fino entre facciones pendiente: ver `IDEAS.md`

**Criterio de cierre:** una run con Necrópolis y otra con Fortaleza no se parecen en nada. ✅

## Fase 4 — Meta-progresión ✅ CERRADA

- [x] Fragmentos de alma al terminar una run (ganes o pierdas): `js/progreso.js`, `almasGanadas()` — combates superados y bono por derrotar al jefe. El factor de facción usada queda para la tarea de desbloqueos, cuando haya algo real que premiar. Sin `localStorage` todavía: se calculan y se muestran, no se acumulan entre partidas
- [x] Pantalla de desbloqueos: facciones, clases, artefactos, hechizos, ventajas de inicio (`js/progreso.js`, `mostrarDesbloqueos()`). Empiezas solo con Castillo y su primera clase; el resto se compra con almas
- [x] Guardado en `localStorage` con opción de borrar el progreso: `cargarProgreso()`/`guardarProgreso()`/`borrarProgreso()`, con almacén en memoria de repuesto fuera del navegador. Botón "🗑️ Borrar progreso" con confirmación
- [x] Ajuste de la run a 15–25 min: `tests/duracion.js` estima el tiempo humano a partir de lo que ya cuenta `tests/sim.js --tiempos` (ataques, movimientos, tiendas...). Estimación actual: **14.8 min**, en el borde inferior del objetivo y dentro del margen de incertidumbre del propio modelo — no se ha tocado contenido de combate para no deshacer el balance ya calibrado por 0.2 min de una estimación, no una medición real

**Criterio de cierre:** perder una run apetece porque desbloquea algo. ✅

## Fase 5 — Gráficos ✅ CERRADA

- [x] Elegir pack de arte y registrarlo en `docs/CREDITOS.md`. **Se cambió de fuente al decidir monetizar:** los tres packs iniciales (LPC, The Free Monsters, 84 Beings) son CC-BY-SA y quedaron descartados por el ShareAlike; todo el arte pasa a **Tiny Creatures (CC0)**, que además resuelve el problema de mezclar estilos porque son 180 criaturas de un solo autor
- [x] Fijar la paleta común: `js/paleta.js` (24 colores, oscura medieval) y herramienta `herramientas/paleta.js` (cuantiza un PNG a esa paleta respetando transparencia). Probada sobre 3 sprites de muestra (oso, calabaza-rey, fantasma) y validada a ojo
- [x] **Las 112 unidades, las 4 neutrales y el héroe tienen sprite: 117 en total.** Resuelto cambiando de fuente: el pack **Tiny Creatures** (Clint Bellanger, **CC0**) trae 180 criaturas en un solo estilo e incluye justo los huecos que daba por imposibles con los packs anteriores — esqueletos, vampiros, grifos, ángeles, dragones, demonios, harpías, gólems y nagas. Generado con `herramientas/tiny.js`, sin pasar por la paleta común: viniendo todas del mismo pack ya son coherentes y cuantizarlas solo las emborronaría
- [x] **Retratos de héroe**: las 16 clases tienen sprite propio, elegido para que se distingan entre sí de un vistazo. El mismo dibujo hace de ficha en el tablero y de retrato en el panel y en la elección. **Y el héroe se marca aparte de las tropas**: medallón más grande, doble aro dorado y corona, porque es una sola figura y su muerte acaba la run
- [x] **Decidido: base64 incrustado, no carpeta `assets/`.** No es preferencia, es la única opción compatible con abrir el juego por doble clic: con `file://` el navegador bloquea la carga de imágenes sueltas. Medido para saber si el coste es asumible: 4,1 KB por sprite, o sea **~0,5 MB** para las 112 unidades y los 16 retratos. Es un peso perfectamente normal para un juego web, así que la decisión del GDD se sostiene con números

**Criterio de cierre:** parece un juego, no un prototipo. ✅ 132 sprites, tablero en vista oblicua con profundidad, y ni un marcador provisional.

## Fase 5.5 — Que el combate se sienta bien ✅ CERRADA

*Abierta fuera de orden: la duda de fondo del autor no era gráfica ("no veo que sea divertido"), y ningún sprite la contesta. Es motor de combate, no Fase 5, por eso va aparte y no colada dentro de Gráficos.*

- [x] **Mover y atacar en el mismo turno** (como HOMM3): una unidad cuerpo a cuerpo que no llega se desplaza a un hueco pegado al enemigo y golpea, todo en su turno. `casillasDeAtaque`/`casillaDeAproximacion` en `js/tablero.js`, rama de ataque de `cell()` en `js/combate.js`, y la IA con la misma regla en `js/ia.js` (salvo tiradores con flechas, que perderían la mitad del daño). 13 comprobaciones nuevas en `tests/reglas.js`
- [x] **Elegir el flanco con el ratón**: el ángulo dentro de la casilla enemiga decide desde qué lado se entra, con la casilla de aproximación resaltada y cursor de espada girado o de arco al disparar (`js/render.js`, `styles.css`)
- [x] **Rebalanceado tras la carga**, sin tocar la fórmula de daño de HOMM3 (+5% por punto de ataque, −2,5% por punto de defensa): solo `precio` y `precioMejora` en `js/datos.js`. Brecha entre facciones **67 → 13 puntos** (tolerancia 15) y clases fuera de rango **9 → 1**, en cuatro tandas medidas con `balance.js`. Queda mejor que antes de meter la carga (brecha 33). La causa real era la defensa, no la velocidad: ver `docs/IDEAS.md`
- [x] ~~La run se ha quedado corta (13.9 min)~~ **Resuelto** al arreglar la escala de los encuentros, más abajo: al durar más cada combate la run subió sola a 15.6 min, dentro del objetivo
- [x] **Jugada una run entera y anotado dónde aburre.** El hallazgo contesta la pregunta de fondo: **los combates duran 1–2 rondas y 3–6 clics**, con el jugador superando al enemigo entre 5 y 10 veces en número toda la run (27 tropas contra 2 en el combate 2; 89 contra 10 en el 7). No hay arco táctico. Causa: el presupuesto de encuentro compra 1–3 unidades por pila mientras el jugador recluta de 8 en 8. Detalle y camino a probar en `docs/IDEAS.md`
- [x] **Arreglada la escala de los encuentros.** **Rondas por combate 1,9 → 3,6** y ataques por run 23 → 50. Tres cambios: bajar el daño por tropa (la palanca real: más tropas no alarga el combate, porque el daño escala igual que la vida), atar el presupuesto enemigo a la **vida** del ejército del jugador en vez de a una cifra fija, y exigir que una pila sean al menos tres unidades. De paso la run entra por fin en el objetivo: **15,8 min**. `tests/sim.js --tiempos` ahora mide rondas por combate y desequilibrio de fuerzas, que es lo que la tasa de victoria no veía
- [x] **Rebalanceado tras el cambio de escala.** `node tests/balance.js` da **RESULTADO: OK por primera vez en el proyecto**: 15 puntos de brecha (tolerancia 15) y **las 16 clases dentro del rango 30–70%**. Por el camino se arregló la Chamana de Fortaleza, que estaba al 17% frente al 67% de su hermano con las mismas unidades: le faltaba una pila de salida y su pasiva era "+1 Poder mágico", inútil sin libro de hechizos
- [x] **Revisadas las 16 clases.** La medición corrigió la sospecha: la Druida estaba bien (43%) y la floja era la **Guardabosques (23%)**, otra vez por tener dos pilas de salida contra tres. Arreglada: 43%, igualada con su hermana. Comprobado además que ya **ninguna facción tiene desajuste de pilas entre sus dos clases**
- [x] **El equipo se lootea peleando en vez de comprarse.** Idea del autor, y resultó ser la solución correcta a un problema que ni el precio ni la potencia arreglaban: mientras el equipo compitiera con las tropas por el mismo oro, no comprarlo nunca era la jugada óptima, porque las tropas componen y un artefacto no. Ahora cae en una de cada dos victorias y siempre tras el jefe: **de 0,8 a 3,4 artefactos por run**, brecha de balance en 15 y la victoria incluso sube. Los efectos se reforzaron de paso (eran flojos) y 6 comprobaciones nuevas en `tests/reglas.js`
- [x] **Arreglos de primera impresión**: con una sola clase desbloqueada la pantalla ya no promete "elige uno de estos 3" ni ofrece un reroll inútil; el castillo oculta las secciones sin contenido; el registro dice "Goblins ×5" en vez de "1 Ogros"

**Criterio de cierre:** el autor juega una run y le apetece la siguiente. **Sin verificar: lo tiene que decir el autor jugando.** Lo medible sí está: 3,4 rondas por combate frente a 1,9, y 50 ataques por run frente a 23.

## Fase 5.6 — El castillo y el equipo ✅ CERRADA

*Decisión del autor fuera del roadmap original: entre combates ya no hay una tienda de ofertas al azar, sino un castillo que se construye. Contradice el "nada de gestión de ciudad" del GDD, así que se acotó a **un solo recurso (oro) y sin crecimiento por turnos**: ocupa el hueco de la tienda, no se suma a él. El GDD queda pendiente de actualizar con esta decisión.*

- [x] **Inventario del héroe** (`js/equipo.js`): siete ranuras (arma, armadura, casco, amuleto, dos anillos, estandarte), mochila para lo que no cabe, y los 8 artefactos convertidos a declarativos (`slot` + `efectos`) más 8 nuevos para que las ranuras obliguen a elegir. Poner y quitar es simétrico y hay prueba que lo verifica
- [x] **Castillo** (`js/castillo.js`): siete niveles que se construyen en orden y abren el recluta de ese nivel, más la herrería que habilita las mejoras. Sustituye al surtido aleatorio de tropas
- [x] **Rebalanceado tras el castillo** — brecha **55 → 18 puntos** y, por primera vez en el proyecto, **las 16 clases dentro del rango 30–70%** (media 51%). Tres palancas: abaratar los edificios a la mitad (eran un sumidero que ahogaba a las facciones caras), arreglar el fallo de la vida de las pilas enemigas, y ajustar precios por facción. Descartada por medición la sospecha de que la culpa fuera del bot. Detalle en `docs/IDEAS.md`
- [x] **GDD actualizado** con el castillo y el equipo del héroe, incluida la revisión honesta del "ni gestión de ciudad" original
- [x] **Modelo de duración al día con el castillo**: `tests/duracion.js` contaba "tienda: 20s" a ojo; ahora `tests/sim.js` cuenta construcciones y compras de verdad y el modelo las suma por separado. La estimación pasa de 13.4 a **14.1 min**
- [x] **Arreglado un fallo latente**: la victoria de la run se declaraba con `S.stage>=9`, repitiendo la longitud de la run. Al probar a alargarla, 27 de 48 partidas se "ganaban" sin pelear con el Señor. Ahora se gana solo matando al jefe
- [x] ~~La run se queda en 14.1 min~~ **Resuelto, y por la vía que se había anotado**: alargar cada combate en vez de añadir combates. Al arreglar la escala de los encuentros la duración subió a **15.6 min**, dentro del objetivo. Queda el registro de lo descartado: subirla a diez combates ganaba ~1 min y hundía la victoria del 56% al 15%

## Fase 5.7 — Vista oblicua ✅ CERRADA

- [x] **El tablero se inclina** como el campo de batalla de HOMM3 (`--inclina` y `--contra` en `styles.css`): perspectiva real, y los sprites, números e iconos se contra-escalan para seguir leyéndose de frente. Sin librerías, sin bundler, sigue abriéndose con doble clic. Comprobado que los clics siguen acertando bajo la transformación (30 de 30 casillas)
- [x] **Profundidad en las unidades** sin 3D: escala por fila (0,88 al fondo, 1,08 delante), sombra elíptica apoyada en el suelo inclinado y respiración en reposo
- [x] **Descartado el 3D real** (Three.js), tanto para el tablero como para las unidades: implicaría 116 modelos en vez de sprites. Se decidió cuando el cuello de botella era el contenido (8 de 116 dibujos); ahora hay 132 sprites, así que el argumento se sostiene aún más: rehacerlo en 3D sería tirar el arte que ya está. Sigue en el Congelador

## Fase 6 — Salida

- [ ] Repositorio en GitHub y GitHub Pages activado (se puede adelantar en cuanto apetezca: son 10 min y deja el juego en línea con cada commit)
- [x] **Jugable en móvil.** El layout ya se apilaba bien; lo que faltaba era lo táctil. Con el dedo no hay hover ni Shift, así que un toque atacaba a ciegas: ahora el **primer toque enseña** (ficha, daño estimado y objetivo resaltado) y el **segundo confirma**, mientras que con ratón se sigue atacando de un clic. Detección por `pointer: coarse`, no por ancho de pantalla. Las casillas pasan de 34×31 px a 35×45 bajando la inclinación del tablero a 26° en pantallas pequeñas
- [x] **Sonido básico** (`js/sonido.js`): golpe, flecha, hechizo, muerte, compra, construcción, botín, victoria y derrota. **Sintetizado con Web Audio, sin un solo archivo de audio** — es lo único que encaja con las reglas del proyecto, porque `file://` bloquea la carga de archivos sueltos igual que con las imágenes, e incrustar audio en base64 pesaría mucho más que la síntesis. Botón de silencio que persiste en `localStorage`
- [x] **Onboarding** (`js/ayuda.js`), que era el bloqueante real del criterio de cierre: sin él, un jugador nuevo veía un tablero hexagonal y dos botones. Dos piezas: una **pantalla "Cómo se juega"** siempre accesible (menú principal y botón ❓ durante la partida) con combate, castillo y lo que decide una batalla; y **pistas contextuales en el primer combate** que se encadenan solas (mover → atacar → Mayús para ver datos) y se apagan para siempre en cuanto haces cada cosa una vez, guardadas en el progreso
- [x] **Animación de ataque: caminar y golpear, no destellar.** La causa real no era que faltara animación, sino que **el paseo y el golpe salían a la vez**: en una carga se lanzaban el andar (hasta 800 ms) y el destello del defensor (450 ms) en el mismo instante, así que el enemigo encajaba el golpe mientras el atacante seguía cruzando el tablero — y eso se leía como un fogonazo. Ahora `renderBoard` publica un `--retardo` con lo que dura el paseo y todo lo que es golpe espera a que el atacante llegue. Fuera el destello de brillo: el defensor sale **empujado** y recibe **un espadazo**: cae sobre él el mismo dibujo SVG que usa el cursor de ataque, entrando desde el lado por el que le atacan y girando al golpear, así que el arma con la que apuntas es la que ves caer. Solo en cuerpo a cuerpo — a quien le llega una flecha no le cae una espada encima. **El que dispara ya no embiste** (llevaba el mismo efecto que un espadachín, y un ballestero se lanzaba hacia delante para tirar desde el otro extremo): tensa y suelta, y la bolita es ahora una flecha alargada, girada hacia donde vuela y con arco. Como casi todo golpe cuerpo a cuerpo recibe contragolpe, el atacante lleva las dos clases a la vez y antes la de recibir le borraba la embestida: ahora van **encadenadas** —entra, golpea, y el contragolpe le echa atrás—. Sin arte nuevo: la animación por fotogramas de cada unidad sigue descartada en `IDEAS.md`. **Y el andar no se veía en absoluto**, aunque la animación existía y corría: las casillas llevan `clip-path` hexagonal, que recorta también a sus hijos, así que la ficha en tránsito quedaba cortada fuera de su hexágono de destino y solo aparecía al llegar — un teletransporte. Medido congelando el paseo a mitad: el token estaba a 94 px de su casilla, que mide 79. Mientras camina, la casilla suelta el recorte y sube por encima. De paso, el número de tropas colgaba de la casilla y se quedaba clavado en el destino mientras la ficha cruzaba sin su cifra: ahora va dentro del token y viaja con ella
- [x] **El tablero, que se veía feo.** Cuatro causas concretas, diagnosticadas antes de tocar nada: (1) **la textura era confeti** — el generador sembraba manchas de 1–2 píxeles de color *plano*, y el problema no era la densidad sino la forma; reescrito `herramientas/textura.js` con tres capas que **mezclan** en vez de pisar (variación amplia, matas de hierba en grupos, y detalle disperso y escaso), loseta de 64 a 128 px para que no se note el repetido, verificado con un mosaico 3×3 sin costura. (2) **La rejilla no se leía**: cada hexágono lleva ahora luz arriba y sombra abajo, así que se ve aunque esté vacío, sin competir con el azul de movimiento ni el rojo de ataque. (3) **El tablero flotaba**: viñeta en los bordes y un suelo oscuro propio para la escena — por encima y por los lados del trapecio **asomaba la textura de puntos del panel de fondo**. (4) **Los obstáculos parecían agujeros**: base de tierra con sombra debajo en vez de hexágono casi negro. Coste: el CSS pasa de 40 a 61 KB y el archivo empaquetado de 313 a 359 KB
- [x] **La barra de orden de turnos enseña el sprite**, no el emoji de la ficha. Era lo último del juego que seguía con icono en vez de dibujo, y quedaba justo debajo del tablero, que sí los usa. Hubo que anular la contra-escala y el "respirar" que traen los sprites del tablero: fuera de la vista inclinada estiraban el dibujo a lo alto
- [x] **X de cerrar y tecla Esc**, en las tres ventanas que se consultan: desbloqueos, récords y "Cómo se juega". En las tres la única salida estaba al final del scroll — en desbloqueos, a 31 tarjetas de distancia. **No la llevan** las que obligan a decidir (elegir héroe, subir de nivel, el castillo, el fin de run): cerrarlas dejaría la partida bloqueada sin ventana con la que seguir, así que esas borran la salida al abrirse para que Esc no arrastre la de la anterior
- [x] **Pantalla de desbloqueos, con el mismo lenguaje que la tienda.** El precio era una línea pequeña al pie de una tarjeta grande, y de un héroe solo se veía su pasiva — nada de si es frágil o un tanque. Ahora: **chapa de almas fija arriba** (la pantalla es larga y el saldo se iba de la vista al bajar), **precio grande con su moneda**, y **en rojo con "te faltan N"** cuando no llega — que antes se confundía con "aún no lo tienes disponible", porque los dos casos apagaban el botón sin decir cuál era. Las clases y los legendarios enseñan **stats (❤️⚔️🛡️👣) y con qué ejército empiezan**; las facciones dicen los **nombres de sus dos clases** en vez de "2 clases"
- [x] **Tienda rehecha: más pequeña, y que explique.** Era `wide` (920 px) con tarjetas de 120 px en rejilla de tres, y **no enseñaba el oro por ningún lado** — el modal tapa la barra de arriba, así que se compraba a ciegas. Ahora: 680 px y filas compactas; el oro en la cabecera, actualizado en cada compra; lo que no puedes pagar con el precio en rojo en vez de un botón apagado sin explicación; y descripciones de verdad — los reclutas dicen cuántas tropas y sus stats más el **precio por tropa** (lo que deja comparar un lote de 8 baratas con uno de 2 caras), las mejoras dicen **qué gana** la tropa (`+1 ataque, +2 defensa, gana doble ataque`) calculado de los datos y no escrito a mano, y los edificios dicen **qué unidad** desbloquean en vez de "tropas de nivel 4"
- [x] **Hasta dónde llega un enemigo, al pasarle el ratón por encima.** Usa `casillasAlcanzables`, la misma función que calcula tu movimiento, así que dice la verdad: cuenta sus puntos de movimiento, el vuelo, los obstáculos y quién le corta el paso. Se pinta como **trama diagonal y no como relleno**, porque en tu turno esas casillas ya llevan el azul de tu movimiento o el rojo del ataque: al tocar solo `background-image` y no el color, la trama se superpone sin borrar lo que había (comprobado con 9 casillas que eran las dos cosas a la vez). Solo movimiento, no alcance de ataque
- [x] **De quién es el turno, dicho en cuatro sitios a la vez.** Antes solo lo decían un anillo que late en la casilla y una línea de texto pequeña bajo el tablero, y en un tablero inclinado y con textura eso se pierde. Ahora: el **marco entero del tablero** se tiñe de dorado o rojo (se pilla por el rabillo del ojo), **todo lo que no actúa se apaga** —que es lo que más ayuda, porque le quita competencia a la ficha activa en vez de sumarle otro adorno—, la línea de estado pasa a **banner** (`TE TOCA` / `TURNO ENEMIGO`) con la unidad y la ronda, y **la pila que actúa se resalta en el panel de Ejército**. La flecha sobre la unidad ya existía; solo se agrandó. La casilla de quien actúa ya no lleva anillo: se **rellena entera** del color de su bando, aprovechando que el `clip-path` del hexágono recorta el fondo con su misma forma. El borde se subió de 3 a 4 px y el halo al doble tras comprobar en captura que el marco dorado y el rojo se leían igual
- [x] **Empaquetado en un solo archivo** (`herramientas/empaquetar.js`): mete el CSS y los 19 módulos dentro del HTML y escupe un `realmcrawl.html` de 313 KB, sin una sola petición externa, que se abre con doble clic. El juego había dejado de ser un archivo suelto al modularizarse, así que ya no se podía mandar "el HTML" a nadie. `--sin-cdn` quita además las fuentes de Google, que hacen falta fuera pero fallan donde una CSP bloquea peticiones externas
- [x] **Tabla de récords (local).** Tus 10 mejores runs, con héroe, clase, facción, combates, puntuación y fecha, guardadas en `localStorage`. Se llega desde la portada y desde el final de cada run. **Local a propósito, no por vaguería:** una clasificación global necesita un servidor —y el juego se abre con doble clic, donde `file://` no habla con ningún backend, y Pages es alojamiento estático— y además sería falseable en cinco segundos desde la consola, porque la partida entera la lleva el cliente. La global, si se hace, se cuelga del modo infinito, que es el que no tiene techo, y va después de publicar
- [x] **Fuera las marcas de prototipo, y una pantalla de fin de run que no es una nota de desarrollo.** La pestaña del navegador ponía "Prototipo 0.8" y la cabecera "selección de héroe + combate", descripción que además ya era falsa; ahora llevan el gancho del juego, con `description` y favicon para cuando se comparta el enlace. La pantalla de victoria terminaba con *"Este es el núcleo del prototipo. El siguiente modo será Abismo infinito."* — una nota interna, prometiendo un modo que no existe, en el momento de más subidón del juego. Victoria y derrota comparten ahora una sola función (`pantallaFinDeRun`), cantan **récord** cuando lo hay, enseñan los contadores, y sus botones (Otra run / Desbloqueos / Menú) ya no recargan la página
- [x] **Portada.** El menú era una caja gris con tres botones que no decía de qué iba el juego. Ahora manda el título, el gancho de una línea (*el combate de Heroes III en quince minutos*) y un **desfile de los 19 héroes con los que aún no tienes en sombra**, que enseña lo que hay detrás sin gastar un byte de arte nuevo. Debajo, una línea de estado con almas, facciones abiertas, runs jugadas y ganadas, y el combate más lejano alcanzado — tres contadores nuevos en el progreso. En la primera visita el botón que destaca es *Cómo se juega*, no *Empezar run*. De paso cayó un fallo viejo: los rombos dorados del marco desbordaban **1 píxel** y sacaban barra horizontal en todos los modales del juego
- [x] **Héroes legendarios**, el sumidero caro de almas (120 cada uno): Draven el Mercenario, Rhea la Saqueadora y Nym la Errante. No exigen su facción, y ninguno es una tercera clase: sin tropas con el castillo al máximo, botín en todas las victorias, y facción sorteada. Los tres nacieron fuera de rango (8%, 22% y 30%) y se cuadraron midiendo: **52 / 35 / 42%**, con las 19 clases en rango y la brecha entre facciones bajando de 15 a 13 puntos. `balance.js` ya no mete a los legendarios en la media de su facción, porque no son clases de ella
- [x] **Arte completo:** 132 sprites (112 unidades + 4 neutrales + 16 héroes), todo CC0, y los créditos al día
- [ ] Publicación

**Criterio de cierre:** alguien que no es el autor lo juega sin instrucciones.

## Congelador (se evalúa SOLO al cerrar una fase)

- 3D
- Facción Conflux y unidades neutrales
- Modo "Abismo infinito" tras el jefe
- Eventos entre combates y mapa de ruta con decisiones
- (todo lo demás vive en `docs/IDEAS.md`)
