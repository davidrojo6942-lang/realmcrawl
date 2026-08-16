# Realmcrawl — GDD

> Estado: Fases 1 a 5 cerradas. Todo lo que describe este documento está construido y medido;
> lo único que queda es publicar. Las marcas *(v0.8)* señalan lo que ya existía en el prototipo inicial.

## Concepto

Roguelike táctico de combates por turnos con el sistema de batalla de **Heroes of Might and Magic III**, no como inspiración sino como objetivo: mismas mecánicas, mismas facciones, mismas criaturas. Una partida ("run") es una cadena corta de combates con tienda entre medias hasta el jefe final. Entre partidas se desbloquea contenido permanente.

Corre en navegador: HTML + CSS + JS sin dependencias ni bundler. Se abre con doble clic.

**El gancho:** el combate de HOMM3 sin la parte lenta. Nada de mapa de aventura ni semanas de reclutamiento. Solo la batalla, una detrás de otra, con decisiones de construcción de ejército entre medias.

**Corrección posterior (Fase 5.6):** sí hay castillo, pero acotado. La frase original decía "ni gestión de ciudad" y se ha revisado con conocimiento de causa: lo que hace lenta a una ciudad de HOMM3 son los **varios recursos y el crecimiento por turnos**, no el hecho de construir. Aquí solo hay oro, no hay crecimiento semanal, y el castillo ocupa el hueco de la tienda en vez de sumarse a él. Lo que se gana a cambio son decisiones que se acumulan durante la run: subir un escalón del castillo o gastar ese oro en las tropas que ya tienes. Ver "El castillo" más abajo.

## Decisiones de la Fase 0 (fijadas)

1. **Contenido HOMM3 completo, sustituyendo al propio.** Los 40 héroes originales y sus unidades (Soldados, Lobos, Magos…) desaparecen. Entran las 8 facciones, sus 112 unidades y sus 16 clases de héroe.
2. **Combate HOMM3 completo**, incluidas las cuatro capas que faltan: habilidades de unidad, magia con libro de hechizos, moral y suerte, y obstáculos/asedio.
3. **Run corta con meta-progresión** entre partidas. **Revisado: la run tiene dos etapas.** La primera son 8 combates y el Señor del Reino, ~15 min, y al matarlo se DECIDE: cobrar y ganar, o seguir al Abismo — ocho combates más y el Tirano, hasta ~30 min. La decisión de plantarse o doblar es la que hace que ganar signifique algo, y la etapa 2 existe por un motivo medido: hasta ella ningún tramo pasaba de nivel 4, así que **83 de las 116 unidades no aparecían en doce runs**, ni en tu bando ni enfrente. Ahí es también donde el oro alcanza para levantar el castillo entero, que cuesta 2.400 cuando una run de una etapa da 1.280.
4. **Gráficos pixel art estilo Drakantos** (2D, vista oblicua, paleta oscura medieval), a partir de packs de arte con licencia libre adaptados a una paleta común.

5. **Se publica en GitHub Pages**, con dirección propia y actualización automática en cada commit. El repositorio es público.

6. **El juego se abre de las dos formas**: desde su dirección web y con doble clic en el archivo local. Esto obliga a `<script>` clásicos (nada de módulos ES, que `file://` bloquea) y a sprites incrustados en el propio proyecto.
7. **Nombres propios, mecánicas de HOMM3.** Las criaturas y facciones se renombran: mismas mecánicas, mismos roles, mismos siete niveles, nombres originales. Las mecánicas de juego no son propiedad de nadie; los nombres y criaturas de HOMM3 sí son de Ubisoft. Con esto el proyecto deja de ser un fan-game y pasa a ser un juego propio con una influencia declarada.

**Consecuencia técnica de la decisión 7:** el código usa **identificadores neutros** desde el primer día (`unidad_castillo_7`, no `angel`). Los nombres visibles viven en una tabla aparte y se pueden cambiar sin tocar nada más. En este documento las facciones aparecen con su nombre de HOMM3 **como referencia de diseño**; el nombre definitivo de cada una se decide cuando entra, en la Fase 3.

## Decisión posterior: el juego se quiere monetizar (objetivo Steam)

Esto cambia una restricción de raíz y conviene tenerla escrita, porque condiciona todo el arte que queda por hacer.

**Todo el arte debe ser CC0 (dominio público) o propio.** Nada de CC-BY-SA. El motivo: ShareAlike obliga a que el arte derivado siga abierto y a atribuir, y con los sprites incrustados en base64 dentro de `js/sprites.js` la frontera entre "arte" y "código" queda difusa. Para un producto de pago eso es una zona gris que no interesa tener.

**Consecuencia inmediata:** los 8 sprites actuales vienen de packs CC-BY-SA (LPC y The Free Monsters) y **hay que sustituirlos**. Es barato ahora, con 8 hechos; sería carísimo con 116.

**Aviso de producto, escrito para que no se olvide:** el arte es lo que decide si un juego se vende, y los packs gratuitos —CC0 incluidos— producen un aspecto que los compradores reconocen como "hecho con assets gratis". Para vender en Steam el arte tendrá que ser **propio o encargado**; el CC0 sirve para llegar hasta ahí sin bloquearse legalmente, no para la versión final de pago.

**El argumento de venta**, que ya está construido y medido: **HOMM3 en quince minutos**. El combate táctico completo (moral, suerte, iniciativa, cuatro escuelas de magia, asedio, vuelo, contraataque) en runs de 15,6 min en vez de partidas de tres horas. Ese es el hueco.

**Orden recomendado por el equipo, no decidido aún:** terminar el arte y publicar gratis para saber si engancha, y solo después invertir en arte propio y Steam. Vender antes de que nadie lo haya jugado es apostar a ciegas.


## La tensión central y cómo se resuelve

Una run de 20 minutos no da tiempo a ver 112 unidades. Si todas están disponibles desde el principio, el jugador ve un catálogo, no un juego.

**Solución: una facción por run.** Al empezar eliges héroe entre 3 clases al azar; la clase determina la facción, y durante toda la run reclutas y mejoras únicamente unidades de esa facción (~14, los 7 niveles con sus mejoras). Una run se juega entera con Necrópolis, o entera con Fortaleza, y se siente radicalmente distinta.

Las 112 unidades dejan de ser un menú y pasan a ser **ocho juegos dentro del juego**. La meta-progresión es lo que te da acceso a ellos.

## Estructura de una run

1. **Elección de héroe:** 3 clases al azar entre las desbloqueadas, con 2 rerolls gratis. La clase fija la facción, las stats iniciales, la especialidad y el ejército de partida.
2. **Bucle:** combate → recompensa (oro y XP) → tienda → siguiente combate.
3. Cada 4 combates, **tienda especial "del Señor"** con un artefacto exclusivo.
4. Tras el combate 8, **jefe final**: el Señor del Reino, combate de asedio con murallas y torres.
5. Al terminar (victoria o muerte): pantalla de resultados y **fragmentos de alma** para el meta-progreso.

## Combate

### Las reglas base (venían del prototipo v0.8)

- Iniciativa individual: cola compartida por ronda ordenada por velocidad, no por bandos.
- Retaliación: un contraataque automático por ronda al recibir un ataque cuerpo a cuerpo.
- **Esperar** (pospone el turno al final de la ronda) y **Defender** (+2 defensa hasta el próximo turno).
- Daño con rango mín–máx modificado por Ataque vs Defensa (≈ +5% por punto de ventaja de ataque, ≈ −2,5% por punto de defensa). Es la fórmula de HOMM3.
- Unidades a distancia: 8 disparos por combate y penalización en cuerpo a cuerpo.
- Tablero de hexágonos. Formación fija: jugador a la izquierda, enemigo a la derecha.
- Techo anti one-shot: ningún golpe individual quita al héroe más del 40% de su vida máxima.

**Revisado en la Fase 5.4.** El ataque en dos clics desapareció: se ataca de un clic, con el daño estimado en el cursor mientras se apunta. Y una unidad **mueve y golpea en el mismo turno** (la carga de HOMM3), eligiendo **desde qué flanco** entra según por dónde se acerque el ratón: el cursor es una espada girada hacia ese lado, o un arco si la unidad dispara. En táctil hay dos toques, porque no hay puntero que enseñe la previsión. La misma regla vale para la IA.

### Las cuatro capas que faltaban (Fases 2 a 4, todas construidas)

**1. Habilidades de unidad.** Lo que hace que cada criatura se sienta distinta, y lo más barato en relación a su impacto. Cada unidad declara sus habilidades como datos:

- Vuelo (ignora obstáculos al moverse) y teletransporte.
- Doble ataque (Cruzado, Wyvern), ataque sin retaliación (Cerbero, Espectro), ataque a dos casillas (Dragón, Fénix).
- Golpe en área: alrededor (Hidra), en línea (aliento de dragón), a varios enemigos (Cerbero).
- Drenaje de vida (Vampiro), resurrección (Fénix, Liche), invocación.
- Efectos al golpear: envenenar, petrificar (Basilisco), maldecir (Gorgona), paralizar (Medusa).
- Inmunidades a hechizos por unidad (Golem, Dragón Negro, no-muertos).

**2. Moral y suerte.** Poco código, mucho sabor. Moral alta da turno extra, moral negativa hace que la unidad no actúe; suerte alta duplica el daño. Los ejércitos mixtos de varias facciones penalizan la moral — como en HOMM3, aunque aquí una run es monofacción, esto importa para unidades neutrales.

**3. Magia y libro de hechizos.** La mitad de HOMM3 y la mitad del trabajo restante.

- El héroe lanza **un hechizo por ronda**, gastando maná (Poder mágico determina el efecto, Conocimiento el maná máximo).
- Cuatro escuelas: **Aire, Tierra, Fuego, Agua**, con niveles de dominio que abaratan y potencian.
- **Decidido al implementar (v0.9):** los obstáculos bajos (tronco, matorral, osamenta) bloquean el paso; solo los altos (roca, árbol) tapan además la línea de tiro, y nunca hay más de dos por combate. Si cortasen todos, los tiradores no dispararían casi nunca: toda línea de un lado al otro cruza la franja central donde están.
- **Decidido al implementar (v0.9):** el maná se rellena por completo al empezar cada combate. En una run de 20 minutos, arrastrar maná entre 9 combates es contabilidad y no decisión; el límite interesante es el coste y el hechizo por ronda dentro de la batalla. Lanzar un hechizo consume el turno del héroe.
- Categorías: daño directo (Bola de fuego, Rayo), bendiciones (Bendición, Prisa, Escudo), maldiciones (Maldición, Lentitud, Debilidad), utilidad (Teletransporte, Portal, Resurrección).
- El libro se construye durante la run: los hechizos se compran en la tienda, no se conocen todos desde el inicio.

**4. Obstáculos y asedio.** Lo más caro, porque toca render e IA de movimiento a la vez.

- Obstáculos en el tablero que bloquean el paso y el disparo, con terreno que cambia por tramo de la run.
- Combate de asedio contra el jefe: murallas, torres que disparan solas, puerta, catapulta del atacante.

## Facciones (8) — 112 unidades, 16 clases

Cada facción son 7 niveles de criatura, cada uno con su versión mejorada, más 2 clases de héroe.

**Criterio de nombres (decidido al escribir Castillo):** nombre genérico que dice el rol + apellido del mundo. Castillo es el **reino de Arn**, con *el Vado* por frontera y la orden *del Alba* por brazo religioso: Piqueros del Vado, Ballesteros de Arn, Cruzados del Alba. Cada facción que entre trae su propia toponimia con el mismo patrón.

> Los nombres de esta tabla son los de HOMM3 y sirven **solo de referencia**: identifican el rol y la identidad que buscamos. Los nombres definitivos se inventan facción a facción en la Fase 3 (decisión 7). Las criaturas citadas indican el arquetipo del nivel 7, 6 y 5, no el nombre final.

| Facción | Clases de héroe | Identidad de juego |
|---|---|---|
| **Castillo** | Caballero, Clérigo | Equilibrada y resistente. Ángeles, Cruzados, Ballesteros. La facción de entrada. |
| **Bastión** | Guardabosques, Druida | Tiradores y velocidad. Grandes Elfos, Unicornios, Dragones Dorados. |
| **Torre** | Alquimista, Mago | La facción mágica. Titanes, Archimagos, Genios. Cara pero letal. |
| **Inferno** | Demoníaco, Hereje | Daño y sacrificio. Diablos, Efreetis, Cerberos. |
| **Necrópolis** | Caballero de la Muerte, Nigromante | Reanima a los caídos: el ejército crece combate a combate. Liches, Vampiros, Dragones de Hueso. |
| **Mazmorra** | Señor de la Guerra, Hechicero | Ataque puro y control. Dragones Negros, Minotauros, Medusas. |
| **Fortaleza** | Bárbaro, Chamán | Números y fuerza bruta, poca magia. Behemoths, Cíclopes, Ogros. |
| **Ciudadela** | Bestiario, Brujo | Defensa y venenos. Hidras del Caos, Gorgonas, Basiliscos. |

Cada unidad es una fila de datos: nivel, coste, ataque, defensa, daño mín–máx, vida, velocidad, tiros, habilidades y sprite. **Son datos, no lógica** — viven en el módulo de datos y el balance se ajusta ahí sin tocar el motor.

**Orden de entrada:** Castillo, Necrópolis y Fortaleza primero (las tres más distintas entre sí: equilibrada, reanimadora y bruta). Las otras cinco después, una a una, cuando el motor ya esté probado con esas tres.

## Meta-progresión

Al acabar cada run, ganes o pierdas, obtienes **fragmentos de alma** según combates superados, facción usada y dificultad. Se gastan en desbloqueos permanentes:

- **Facciones** (empiezas solo con Castillo; cada facción nueva es un desbloqueo grande).
- **Clases de héroe** dentro de las facciones ya abiertas.
- **Artefactos y hechizos** que entran en la reserva de la tienda.
- **Ventajas de inicio** modestas: oro extra, un reroll más, empezar con un hechizo.
- **Legado permanente** (añadido después): mejoras **repetibles y con tope** que sí dan potencia — oro inicial, vida del héroe, tropas de salida y tiradas de héroe. Matiza la regla de "los desbloqueos añaden opciones, no potencia", y se hizo con motivo: los desbloqueos son finitos (945 almas en total) y se agotan sobre la run 25, así que a partir de ahí terminar una partida dejaba de recompensar. Los topes son deliberados: sin ellos un veterano rompería el balance. **Medido con `node tests/legado.js`: el legado completo da +14 puntos de victoria** (45% → 59%), notable pero acotado.

- **Héroes legendarios** (120 almas cada uno), el desbloqueo caro. Tres, y ninguno es una tercera clase: cada uno rompe una regla de la run. **No exigen su facción**, y ahí está el motivo para ahorrar — comprarlos es la única forma de jugar una facción que aún no tienes.
  - **Draven, Mercenario** (Castillo): sin tropas, 700 oro, el castillo **al máximo** desde el minuto uno y todo un 15% más barato. Pasas por el castillo antes del primer combate y te compras el ejército que quieras, de cualquier nivel.
  - **Rhea la Cuerva, Saqueadora** (Fortaleza): banda propia más grande, +30% de oro por victoria y **botín en todas las victorias**, no en la mitad.
  - **Nym, Errante** (Mazmorra): su **facción se sortea entre las ocho** al empezar la run, tengas la que tengas. De paso enseña lo que aún no has comprado.
  - **El castillo de Draven está al máximo por medición, no por generosidad.** Con el castillo a medias se medía al **8% de victorias**: su oro se iba en subirlo y llegaba al primer combate con dos pilas. Sin nada que construir, todo el oro es tropa, que es la única moneda que compone en una run. 8% → 28% → 52% al añadirle el descuento.

Regla de diseño: los desbloqueos **añaden opciones, no potencia**. Un jugador con todo abierto tiene más variedad, no una run más fácil. La dificultad se mantiene; lo que cambia es cuántos juegos distintos tienes disponibles.

Se guarda en `localStorage`. Debe haber forma de borrar el progreso.

## Sistemas fuera del combate

### El castillo

Entre combate y combate se entra al castillo, que **sustituye a la tienda de ofertas al azar**. Un solo recurso, el oro, y sin crecimiento por turnos.

- **Siete niveles** que se construyen en orden (Campamento → … → Nido del Dragón). Levantar el nivel N abre el reclutamiento de las tropas de nivel N de tu facción **para el resto de la run**. El nivel 1 viene puesto, o no habría a quién reclutar en el primer combate.
- **Herrería** aparte del árbol: sin ella no hay mejoras de tropa. Compite por el mismo oro que subir de nivel, y ahí está la decisión.
- Lo construido **se pierde al acabar la run**. Lo que persiste entre partidas son los fragmentos de alma.
- Ya no hay surtido aleatorio de tropas: reclutas lo que te hayas construido. La variedad la decide tu orden de construcción, no el azar. El reroll de pago se queda solo para los artefactos.

### Equipo del héroe

- **Siete ranuras**: arma, armadura, casco, amuleto, dos anillos y estandarte. Lo que no cabe espera en la mochila y se puede intercambiar en cualquier momento.
- Los artefactos **declaran** su ranura y sus efectos como datos, no como código: equipar suma y desequipar resta exactamente lo mismo.
- Hay **más artefactos que ranuras** (16 frente a 7) a propósito: sin escasez, elegir no sería elegir nada. Alguno lleva contrapartida (Estandarte de la Manada: +5 ataque, −1 moral).
- **El equipo no se compra: se lootea.** Cae en una de cada dos victorias, y siempre al derrotar al Señor. La razón es de diseño y está medida: mientras el equipo compitiera con las tropas por el mismo oro, la jugada óptima era no comprarlo nunca, porque las tropas componen (ganan combates → oro → más tropas) y un artefacto no. Con el botín, el oro es del ejército y el equipo es la recompensa de pelear. El castillo sigue vendiendo el libro de hechizos y los pergaminos, que son progresión y no equipo.

### Resto

- **Mejora de unidades** al nivel superior conservando el % de vida *(v0.8)*, siguiendo el árbol de mejora real de cada facción. Requiere herrería.
- **Subida de nivel del héroe** (XP = nivel × 20): elegir 1 de 3 mejoras, cura completa *(v0.8)*. Las mejoras ahora incluyen Poder mágico y Conocimiento.
- **Encuentros**: composiciones que escalan con el número de combate *(5 presets en v0.8)*.

## Gráficos

Estilo objetivo: **Drakantos** — pixel art 2D, vista oblicua, paleta oscura medieval, siluetas legibles a tamaño pequeño.

- **Resuelto en la Fase 5.7 con un solo pack CC0**: *Tiny Creatures* cubre las 117 unidades y los 16 héroes. La búsqueda había sido el problema durante toda la fase, y lo que la desatascó fue **cambiar el filtro de licencia**, no insistir más: al exigir CC0 (ver monetización, arriba) apareció un pack con exactamente los huecos que parecían imposibles.
- **La unificación de paleta no se hizo, a propósito.** El plan era cuadricular todo a una paleta común porque se esperaban fuentes distintas; con un único pack ya hay coherencia de serie, y forzar la paleta solo habría ensuciado sprites que ya casan. `js/paleta.js` sigue ahí para las texturas del tablero.
- **Los héroes se distinguen de las tropas a simple vista**: retrato con marco dorado y silueta propia, uno distinto por cada una de las 16 clases.
- Las licencias se registran en `docs/CREDITOS.md`, que lleva además una sección "Retirado" con los packs CC-BY-SA que se descartaron al decidir monetizar. No se usa arte extraído de HOMM3.
- Consecuencia técnica que condiciona la Fase 1: **el módulo de render se construye desde el principio pensando en sprites**, no en formas CSS.
- Los sprites van **incrustados en base64** dentro de un archivo de datos, no en una carpeta `assets/`. Es la única forma de que el juego siga abriéndose con doble clic (decisión 6): `file://` bloquea la carga de archivos externos por `fetch`. Coste: el proyecto pesará más y los sprites no se pueden editar sin reconvertirlos.

## Estado técnico

Sin bundler, sin dependencias y con `<script>` clásicos: el mismo `index.html` se abre con doble clic y funciona en GitHub Pages. Nació como un único archivo de ~700 líneas.

**Los 20 módulos de `js/`**, por orden de carga:

| Módulo | De qué va |
|---|---|
| `util` | Geometría hexagonal y azar |
| `tablero` | Vecindad, rutas, línea de tiro, obstáculos, casillas de carga y camino recorrido |
| `asedio` | Murallas, puerta, torres y catapulta del jefe |
| `datos` | `UNIDADES`, `NOMBRES`, `HEROES`, `FACCIONES`, `ARTIFACT_POOL`, `EDIFICIOS`, `TRAMOS` y `generarEncuentro` |
| `estado` | `S`, `newGame()` y consultas sobre el estado |
| `progreso` | Almas, desbloqueos, **legado** y guardado en `localStorage` |
| `sonido` | Síntesis con Web Audio, sin archivos de audio |
| `ayuda` | Pantalla "Cómo se juega" y pistas del primer combate |
| `equipo` | Siete ranuras, mochila y **botín** al ganar |
| `castillo` | Los siete niveles, la herrería y qué se puede reclutar |
| `habilidades`, `efectos`, `magia` | Habilidades declaradas como datos, efectos temporales y las cuatro escuelas |
| `combate` | Turnos, carga, daño, moral, suerte y desenlace |
| `ia` | Decisiones del enemigo, con las mismas reglas que el jugador |
| `sprites` | 132 imágenes en base64, generadas por `herramientas/tiny.js` |
| `paleta` | Paleta común, hoy solo usada por las texturas |
| `render` | Tablero, panel, acciones y modales |
| `tienda` | La pantalla del castillo |
| `main` | Arranque y los dos casos especiales de victoria y derrota |

**Datos y lógica separados**, como pedía la Fase 1: los identificadores son neutros (`unidad_<faccion>_<nivel>[_mej]`) y los nombres visibles viven aparte, así que el balance se ajusta sin rozar el motor. Quedan las cuatro filas `unidad_neutral_*`, que **no son provisionales**: son los enemigos de los primeros tramos.

**La red de seguridad**, en `tests/`:

- `sim.js` — juega partidas completas en un DOM falso. Con `--tiempos` informa además de rondas por combate y desequilibrio de fuerzas, que es lo que la tasa de victoria no ve.
- `reglas.js` — 253 comprobaciones de que las reglas hacen lo que dicen.
- `balance.js` — tasa de victoria por clase y facción. No es una prueba, es la herramienta de medir.
- `duracion.js` — modelo (no cronómetro) del tiempo humano de una run.
- `legado.js` — cuánta ventaja da la meta-progresión al máximo, porque todo lo demás se mide con progreso vacío.
- `entorno.js` — el andamiaje común: DOM falso y carga del juego sin navegador.

**Herramientas de arte** en `herramientas/` (fuera del juego, con su propio `package.json`): `tiny.js` genera los sprites, `textura.js` las texturas del tablero, `hoja.js` hojas de contactos para identificar tiles, y `servidor.js` sirve el juego en local para probarlo.

Nació como prototipo roto de ChatGPT; se corrigió (funciones inexistentes, crash del héroe, retaliación, scroll de la tienda, orden de animaciones) y se amplió hasta aquí.
