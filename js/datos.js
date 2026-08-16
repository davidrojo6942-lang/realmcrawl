// Realmcrawl — datos: unidades, mejoras, heroes y ofertas de tienda.
// Aqui se ajusta el balance; la logica vive en los otros modulos.

// --- Facciones --------------------------------------------------------------
// Una run se juega entera con una sola faccion: la clase del heroe la fija y
// solo se recluta de ella (GDD). Las ocho estan declaradas para fijar los ids;
// `contenido:false` marca las que todavia no tienen unidades escritas.
const FACCIONES={
 castillo:{name:"Castillo",icon:"🏰",color:"#e8bd55",contenido:true},
 // unidadReanimada: en que se levantan los caidos del enemigo. Es dato de la
 // faccion, no una constante escondida en el combate.
 necropolis:{name:"Necrópolis",icon:"💀",color:"#8a3b6b",contenido:true,unidadReanimada:"unidad_necropolis_1"},
 fortaleza:{name:"Fortaleza",icon:"🪓",color:"#d98a3d",contenido:true},
 bastion:{name:"Bastión",icon:"🌲",color:"#6fae5a",contenido:true},
 torre:{name:"Torre",icon:"🔮",color:"#9b6fd1",contenido:true},
 mazmorra:{name:"Mazmorra",icon:"🕷️",color:"#5b4b8a",contenido:true},
 inferno:{name:"Inferno",icon:"🔥",color:"#d1495b",contenido:true},
 ciudadela:{name:"Ciudadela",icon:"⚒️",color:"#7d8fa6",contenido:true},
 // No es una faccion jugable: los enemigos que no pertenecen a ninguna.
 neutral:{name:"Neutrales",icon:"🐾",color:"#7d8fa6",contenido:true,jugable:false}
};
function faccionesJugables(){return Object.keys(FACCIONES).filter(f=>FACCIONES[f].contenido&&FACCIONES[f].jugable!==false)}

// --- Definiciones de unidad -------------------------------------------------
// Una fila por unidad, lista para crecer hasta las 112. Identificadores
// neutros (GDD, decision 7): el id no lleva nunca el nombre visible, que vive
// aparte en NOMBRES y se cambia sin tocar el balance ni la logica.
// Esquema de id: unidad_<faccion>_<nivel>, y _mej para la version mejorada.
// Ocho facciones de catorce unidades cada una, mas las neutrales que solo
// aparecen como enemigos.
// precio y lote: cuanto cuesta reclutar y cuantas vienen de golpe. Sin precio,
// la unidad no se recluta en la tienda (las mejoradas solo se consiguen
// mejorando, y las neutrales no se compran).
const UNIDADES=[

 // --- Castillo: el reino de Arn. Equilibrada y resistente (GDD) -------------
 // Siete niveles con su version mejorada. Infanteria dura, tiradores,
 // voladores y caballeria de carga.
 {id:"unidad_castillo_1",faccion:"castillo",nivel:1,hp:11,atk:4,def:5,mv:3,rarity:"Común",precio:55,lote:8,mejora:"unidad_castillo_1_mej",precioMejora:110},
 {id:"unidad_castillo_2",faccion:"castillo",nivel:2,hp:10,atk:6,def:3,mv:3,ranged:true,rarity:"Común",precio:80,lote:6,mejora:"unidad_castillo_2_mej",precioMejora:150},
 {id:"unidad_castillo_3",faccion:"castillo",nivel:3,hp:25,atk:8,def:8,mv:6,rarity:"Poco Común",precio:140,lote:4,mejora:"unidad_castillo_3_mej",precioMejora:220,hab:{vuelo:true}},
 {id:"unidad_castillo_4",faccion:"castillo",nivel:4,hp:35,atk:10,def:9,mv:4,rarity:"Poco Común",precio:185,lote:3,mejora:"unidad_castillo_4_mej",precioMejora:260},
 {id:"unidad_castillo_5",faccion:"castillo",nivel:5,hp:30,atk:12,def:7,mv:4,ranged:true,rarity:"Raro",precio:240,lote:3,mejora:"unidad_castillo_5_mej",precioMejora:300},
 {id:"unidad_castillo_6",faccion:"castillo",nivel:6,hp:100,atk:15,def:15,mv:7,rarity:"Épico",precio:385,lote:2,mejora:"unidad_castillo_6_mej",precioMejora:420,hab:{sinRespuesta:true}},
 {id:"unidad_castillo_7",faccion:"castillo",nivel:7,hp:180,atk:20,def:20,mv:6,rarity:"Legendario",precio:660,lote:1,mejora:"unidad_castillo_7_mej",precioMejora:700,hab:{vuelo:true}},
 {id:"unidad_castillo_1_mej",faccion:"castillo",nivel:1,mejorada:true,hp:13,atk:5,def:7,mv:4,rarity:"Poco Común"},
 {id:"unidad_castillo_2_mej",faccion:"castillo",nivel:2,mejorada:true,hp:11,atk:7,def:4,mv:4,ranged:true,rarity:"Raro",hab:{dobleAtaque:true}},
 {id:"unidad_castillo_3_mej",faccion:"castillo",nivel:3,mejorada:true,hp:30,atk:10,def:10,mv:7,rarity:"Raro",hab:{vuelo:true,sinRespuesta:true}},
 {id:"unidad_castillo_4_mej",faccion:"castillo",nivel:4,mejorada:true,hp:42,atk:13,def:11,mv:5,rarity:"Épico",hab:{dobleAtaque:true}},
 {id:"unidad_castillo_5_mej",faccion:"castillo",nivel:5,mejorada:true,hp:33,atk:14,def:8,mv:5,ranged:true,rarity:"Épico",hab:{alGolpear:{efecto:"debilita",rondas:2,valor:2}}},
 {id:"unidad_castillo_6_mej",faccion:"castillo",nivel:6,mejorada:true,hp:110,atk:17,def:17,mv:9,rarity:"Legendario",hab:{sinRespuesta:true,dobleAtaque:true}},
 {id:"unidad_castillo_7_mej",faccion:"castillo",nivel:7,mejorada:true,hp:210,atk:24,def:24,mv:9,rarity:"Ancestral",hab:{vuelo:true,area:true}},


 // --- Necropolis: el Osario de Vhal. Repone sus bajas con las del enemigo ---
 // Todas llevan sinMoral: los muertos ni se animan ni se acobardan. Pierden
 // los turnos extra por moral, que es lo que paga la reanimacion.
 {id:"unidad_necropolis_1",faccion:"necropolis",nivel:1,hp:9,atk:4,def:4,mv:3,rarity:"Común",precio:85,lote:10,mejora:"unidad_necropolis_1_mej",precioMejora:100,hab:{sinMoral:true}},
 {id:"unidad_necropolis_2",faccion:"necropolis",nivel:2,hp:20,atk:6,def:5,mv:3,rarity:"Común",precio:130,lote:6,mejora:"unidad_necropolis_2_mej",precioMejora:140,hab:{sinMoral:true}},
 {id:"unidad_necropolis_3",faccion:"necropolis",nivel:3,hp:19,atk:7,def:7,mv:5,rarity:"Poco Común",precio:220,lote:4,mejora:"unidad_necropolis_3_mej",precioMejora:200,hab:{sinMoral:true,vuelo:true}},
 {id:"unidad_necropolis_4",faccion:"necropolis",nivel:4,hp:32,atk:11,def:9,mv:6,rarity:"Poco Común",precio:350,lote:3,mejora:"unidad_necropolis_4_mej",precioMejora:280,hab:{sinMoral:true,drenaje:50}},
 {id:"unidad_necropolis_5",faccion:"necropolis",nivel:5,hp:28,atk:13,def:10,mv:4,ranged:true,rarity:"Raro",precio:305,lote:4,mejora:"unidad_necropolis_5_mej",precioMejora:320,hab:{sinMoral:true}},
 {id:"unidad_necropolis_6",faccion:"necropolis",nivel:6,hp:95,atk:16,def:16,mv:7,rarity:"Épico",precio:690,lote:2,mejora:"unidad_necropolis_6_mej",precioMejora:440,hab:{sinMoral:true,sinRespuesta:true}},
 {id:"unidad_necropolis_7",faccion:"necropolis",nivel:7,hp:150,atk:19,def:17,mv:7,rarity:"Legendario",precio:1045,lote:1,mejora:"unidad_necropolis_7_mej",precioMejora:650,hab:{sinMoral:true,vuelo:true}},
 {id:"unidad_necropolis_1_mej",faccion:"necropolis",nivel:1,mejorada:true,hp:11,atk:5,def:5,mv:4,rarity:"Poco Común",hab:{sinMoral:true}},
 {id:"unidad_necropolis_2_mej",faccion:"necropolis",nivel:2,mejorada:true,hp:22,atk:6,def:6,mv:3,rarity:"Raro",hab:{sinMoral:true,alGolpear:{efecto:"veneno",rondas:2,valor:5}}},
 {id:"unidad_necropolis_3_mej",faccion:"necropolis",nivel:3,mejorada:true,hp:22,atk:9,def:8,mv:7,rarity:"Raro",hab:{sinMoral:true,vuelo:true,alGolpear:{efecto:"debilita",rondas:2,valor:2}}},
 {id:"unidad_necropolis_4_mej",faccion:"necropolis",nivel:4,mejorada:true,hp:40,atk:13,def:11,mv:7,rarity:"Épico",hab:{sinMoral:true,drenaje:100}},
 {id:"unidad_necropolis_5_mej",faccion:"necropolis",nivel:5,mejorada:true,hp:32,atk:15,def:11,mv:5,ranged:true,rarity:"Épico",hab:{sinMoral:true,area:true}},
 {id:"unidad_necropolis_6_mej",faccion:"necropolis",nivel:6,mejorada:true,hp:105,atk:18,def:18,mv:9,rarity:"Legendario",hab:{sinMoral:true,sinRespuesta:true,alGolpear:{efecto:"debilita",rondas:2,valor:3}}},
 {id:"unidad_necropolis_7_mej",faccion:"necropolis",nivel:7,mejorada:true,hp:170,atk:22,def:19,mv:9,rarity:"Ancestral",hab:{sinMoral:true,vuelo:true,area:true}},


 // --- Fortaleza: las Estepas de Gorr. Pega fuerte y aguanta poco -----------
 // Ataque alto y defensa baja frente a Castillo, y moral propia en algunas:
 // la furia son turnos extra.
 {id:"unidad_fortaleza_1",faccion:"fortaleza",nivel:1,hp:10,atk:6,def:2,mv:4,rarity:"Común",precio:95,lote:9,mejora:"unidad_fortaleza_1_mej",precioMejora:100},
 {id:"unidad_fortaleza_2",faccion:"fortaleza",nivel:2,hp:16,atk:8,def:3,mv:6,rarity:"Común",precio:180,lote:6,mejora:"unidad_fortaleza_2_mej",precioMejora:160,hab:{dobleAtaque:true}},
 {id:"unidad_fortaleza_3",faccion:"fortaleza",nivel:3,hp:18,atk:9,def:4,mv:3,ranged:true,rarity:"Poco Común",precio:270,lote:5,mejora:"unidad_fortaleza_3_mej",precioMejora:200},
 {id:"unidad_fortaleza_4",faccion:"fortaleza",nivel:4,hp:45,atk:12,def:6,mv:4,rarity:"Poco Común",precio:425,lote:3,mejora:"unidad_fortaleza_4_mej",precioMejora:260,moral:1},
 {id:"unidad_fortaleza_5",faccion:"fortaleza",nivel:5,hp:38,atk:14,def:8,mv:7,rarity:"Raro",precio:505,lote:3,mejora:"unidad_fortaleza_5_mej",precioMejora:300,hab:{vuelo:true}},
 {id:"unidad_fortaleza_6",faccion:"fortaleza",nivel:6,hp:80,atk:18,def:12,mv:6,ranged:true,rarity:"Épico",precio:755,lote:2,mejora:"unidad_fortaleza_6_mej",precioMejora:400,hab:{area:true}},
 {id:"unidad_fortaleza_7",faccion:"fortaleza",nivel:7,hp:160,atk:25,def:15,mv:6,rarity:"Legendario",precio:1300,lote:1,mejora:"unidad_fortaleza_7_mej",precioMejora:680,moral:1},
 {id:"unidad_fortaleza_1_mej",faccion:"fortaleza",nivel:1,mejorada:true,hp:12,atk:7,def:3,mv:5,rarity:"Poco Común"},
 {id:"unidad_fortaleza_2_mej",faccion:"fortaleza",nivel:2,mejorada:true,hp:18,atk:10,def:3,mv:8,rarity:"Raro",hab:{dobleAtaque:true,sinRespuesta:true}},
 {id:"unidad_fortaleza_3_mej",faccion:"fortaleza",nivel:3,mejorada:true,hp:20,atk:11,def:5,mv:4,ranged:true,rarity:"Raro"},
 {id:"unidad_fortaleza_4_mej",faccion:"fortaleza",nivel:4,mejorada:true,hp:50,atk:14,def:7,mv:5,rarity:"Épico",moral:2},
 {id:"unidad_fortaleza_5_mej",faccion:"fortaleza",nivel:5,mejorada:true,hp:42,atk:16,def:9,mv:9,rarity:"Épico",hab:{vuelo:true,alGolpear:{efecto:"aturde",rondas:1,valor:1}}},
 {id:"unidad_fortaleza_6_mej",faccion:"fortaleza",nivel:6,mejorada:true,hp:90,atk:21,def:13,mv:7,ranged:true,rarity:"Legendario",hab:{area:true}},
 {id:"unidad_fortaleza_7_mej",faccion:"fortaleza",nivel:7,mejorada:true,hp:190,atk:29,def:17,mv:7,rarity:"Ancestral",moral:2,hab:{dobleAtaque:true}},


 // --- Bastion: la Espesura de Nael. Tiradores y velocidad (GDD) ------------
 // Se mueve antes que nadie y dispara pronto; aguanta menos que Castillo.
 {id:"unidad_bastion_1",faccion:"bastion",nivel:1,hp:10,atk:5,def:3,mv:6,rarity:"Común",precio:90,lote:8,mejora:"unidad_bastion_1_mej",precioMejora:110},
 {id:"unidad_bastion_2",faccion:"bastion",nivel:2,hp:20,atk:6,def:7,mv:3,rarity:"Común",precio:140,lote:5,mejora:"unidad_bastion_2_mej",precioMejora:150},
 {id:"unidad_bastion_3",faccion:"bastion",nivel:3,hp:15,atk:9,def:5,mv:6,ranged:true,rarity:"Poco Común",precio:190,lote:6,mejora:"unidad_bastion_3_mej",precioMejora:380},
 {id:"unidad_bastion_4",faccion:"bastion",nivel:4,hp:30,atk:11,def:8,mv:8,rarity:"Poco Común",precio:330,lote:3,mejora:"unidad_bastion_4_mej",precioMejora:430,hab:{vuelo:true}},
 {id:"unidad_bastion_5",faccion:"bastion",nivel:5,hp:55,atk:12,def:12,mv:3,rarity:"Raro",precio:410,lote:2,mejora:"unidad_bastion_5_mej",precioMejora:300,hab:{alGolpear:{efecto:"ralentiza",rondas:2,valor:2}}},
 {id:"unidad_bastion_6",faccion:"bastion",nivel:6,hp:90,atk:15,def:14,mv:8,rarity:"Épico",precio:640,lote:2,mejora:"unidad_bastion_6_mej",precioMejora:700,hab:{sinRespuesta:true}},
 {id:"unidad_bastion_7",faccion:"bastion",nivel:7,hp:170,atk:21,def:19,mv:8,rarity:"Legendario",precio:1100,lote:1,mejora:"unidad_bastion_7_mej",precioMejora:1150,hab:{vuelo:true}},
 {id:"unidad_bastion_1_mej",faccion:"bastion",nivel:1,mejorada:true,hp:12,atk:6,def:4,mv:7,rarity:"Poco Común"},
 {id:"unidad_bastion_2_mej",faccion:"bastion",nivel:2,mejorada:true,hp:22,atk:7,def:9,mv:4,rarity:"Raro"},
 {id:"unidad_bastion_3_mej",faccion:"bastion",nivel:3,mejorada:true,hp:17,atk:10,def:6,mv:7,ranged:true,rarity:"Raro",hab:{dobleAtaque:true}},
 {id:"unidad_bastion_4_mej",faccion:"bastion",nivel:4,mejorada:true,hp:34,atk:13,def:9,mv:10,rarity:"Épico",hab:{vuelo:true,sinRespuesta:true}},
 {id:"unidad_bastion_5_mej",faccion:"bastion",nivel:5,mejorada:true,hp:65,atk:14,def:13,mv:4,rarity:"Épico",hab:{alGolpear:{efecto:"aturde",rondas:1,valor:1}}},
 {id:"unidad_bastion_6_mej",faccion:"bastion",nivel:6,mejorada:true,hp:100,atk:17,def:16,mv:9,rarity:"Legendario",hab:{sinRespuesta:true,dobleAtaque:true}},
 {id:"unidad_bastion_7_mej",faccion:"bastion",nivel:7,mejorada:true,hp:200,atk:25,def:22,mv:10,rarity:"Ancestral",hab:{vuelo:true,area:true}},


 // --- Torre: la Torre de Sael. Cara pero letal (GDD) -----------------------
 // Precios por encima de todas y estadisticas para pagarlos: menos tropa en el
 // tablero, pero cada pila pesa mas.
 {id:"unidad_torre_1",faccion:"torre",nivel:1,hp:8,atk:4,def:3,mv:4,rarity:"Común",precio:25,lote:7,mejora:"unidad_torre_1_mej",precioMejora:120},
 {id:"unidad_torre_2",faccion:"torre",nivel:2,hp:16,atk:6,def:8,mv:6,rarity:"Común",precio:50,lote:5,mejora:"unidad_torre_2_mej",precioMejora:170,hab:{vuelo:true}},
 {id:"unidad_torre_3",faccion:"torre",nivel:3,hp:30,atk:7,def:10,mv:3,rarity:"Poco Común",precio:75,lote:4,mejora:"unidad_torre_3_mej",precioMejora:230},
 {id:"unidad_torre_4",faccion:"torre",nivel:4,hp:22,atk:12,def:7,mv:4,ranged:true,rarity:"Poco Común",precio:105,lote:4,mejora:"unidad_torre_4_mej",precioMejora:270},
 {id:"unidad_torre_5",faccion:"torre",nivel:5,hp:40,atk:14,def:10,mv:7,rarity:"Raro",precio:135,lote:3,mejora:"unidad_torre_5_mej",precioMejora:330,hab:{vuelo:true}},
 {id:"unidad_torre_6",faccion:"torre",nivel:6,hp:85,atk:17,def:14,mv:6,rarity:"Épico",precio:200,lote:2,mejora:"unidad_torre_6_mej",precioMejora:450,hab:{sinRespuesta:true}},
 {id:"unidad_torre_7",faccion:"torre",nivel:7,hp:190,atk:23,def:21,mv:6,ranged:true,rarity:"Legendario",precio:355,lote:1,mejora:"unidad_torre_7_mej",precioMejora:760},
 {id:"unidad_torre_1_mej",faccion:"torre",nivel:1,mejorada:true,hp:10,atk:5,def:4,mv:5,rarity:"Poco Común",ranged:true},
 {id:"unidad_torre_2_mej",faccion:"torre",nivel:2,mejorada:true,hp:18,atk:7,def:9,mv:7,rarity:"Raro",hab:{vuelo:true}},
 {id:"unidad_torre_3_mej",faccion:"torre",nivel:3,mejorada:true,hp:35,atk:9,def:12,mv:4,rarity:"Raro"},
 {id:"unidad_torre_4_mej",faccion:"torre",nivel:4,mejorada:true,hp:25,atk:14,def:8,mv:5,ranged:true,rarity:"Épico",hab:{alGolpear:{efecto:"debilita",rondas:2,valor:2}}},
 {id:"unidad_torre_5_mej",faccion:"torre",nivel:5,mejorada:true,hp:45,atk:16,def:11,mv:9,rarity:"Épico",hab:{vuelo:true,alGolpear:{efecto:"ralentiza",rondas:2,valor:2}}},
 {id:"unidad_torre_6_mej",faccion:"torre",nivel:6,mejorada:true,hp:95,atk:19,def:16,mv:7,rarity:"Legendario",hab:{sinRespuesta:true,dobleAtaque:true}},
 {id:"unidad_torre_7_mej",faccion:"torre",nivel:7,mejorada:true,hp:220,atk:27,def:24,mv:7,ranged:true,rarity:"Ancestral",hab:{area:true}},


 // --- Mazmorra: las Simas de Korth. Ataque puro y control (GDD) ------------
 // Pega como Fortaleza pero ademas encadena efectos: aturde, ralentiza y
 // debilita. Su precio es la fragilidad de las pilas bajas.
 {id:"unidad_mazmorra_1",faccion:"mazmorra",nivel:1,hp:9,atk:6,def:2,mv:4,rarity:"Común",precio:80,lote:9,mejora:"unidad_mazmorra_1_mej",precioMejora:110},
 {id:"unidad_mazmorra_2",faccion:"mazmorra",nivel:2,hp:14,atk:8,def:3,mv:7,rarity:"Común",precio:140,lote:6,mejora:"unidad_mazmorra_2_mej",precioMejora:160,hab:{vuelo:true}},
 {id:"unidad_mazmorra_3",faccion:"mazmorra",nivel:3,hp:22,atk:9,def:6,mv:4,ranged:true,rarity:"Poco Común",precio:220,lote:5,mejora:"unidad_mazmorra_3_mej",precioMejora:210},
 {id:"unidad_mazmorra_4",faccion:"mazmorra",nivel:4,hp:35,atk:11,def:8,mv:5,ranged:true,rarity:"Poco Común",precio:340,lote:3,mejora:"unidad_mazmorra_4_mej",precioMejora:270,hab:{alGolpear:{efecto:"ralentiza",rondas:2,valor:2}}},
 {id:"unidad_mazmorra_5",faccion:"mazmorra",nivel:5,hp:50,atk:14,def:12,mv:6,rarity:"Raro",precio:425,lote:3,mejora:"unidad_mazmorra_5_mej",precioMejora:320,moral:1},
 {id:"unidad_mazmorra_6",faccion:"mazmorra",nivel:6,hp:80,atk:18,def:13,mv:9,rarity:"Épico",precio:625,lote:2,mejora:"unidad_mazmorra_6_mej",precioMejora:430,hab:{vuelo:true,alGolpear:{efecto:"veneno",rondas:2,valor:6}}},
 {id:"unidad_mazmorra_7",faccion:"mazmorra",nivel:7,hp:175,atk:24,def:18,mv:8,rarity:"Legendario",precio:1125,lote:1,mejora:"unidad_mazmorra_7_mej",precioMejora:720,hab:{vuelo:true}},
 {id:"unidad_mazmorra_1_mej",faccion:"mazmorra",nivel:1,mejorada:true,hp:11,atk:7,def:3,mv:5,rarity:"Poco Común"},
 {id:"unidad_mazmorra_2_mej",faccion:"mazmorra",nivel:2,mejorada:true,hp:16,atk:9,def:4,mv:9,rarity:"Raro",hab:{vuelo:true,sinRespuesta:true}},
 {id:"unidad_mazmorra_3_mej",faccion:"mazmorra",nivel:3,mejorada:true,hp:25,atk:11,def:7,mv:5,ranged:true,rarity:"Raro",hab:{alGolpear:{efecto:"debilita",rondas:2,valor:2}}},
 {id:"unidad_mazmorra_4_mej",faccion:"mazmorra",nivel:4,mejorada:true,hp:40,atk:13,def:9,mv:6,ranged:true,rarity:"Épico",hab:{alGolpear:{efecto:"aturde",rondas:1,valor:1}}},
 {id:"unidad_mazmorra_5_mej",faccion:"mazmorra",nivel:5,mejorada:true,hp:58,atk:16,def:14,mv:7,rarity:"Épico",moral:2,hab:{dobleAtaque:true}},
 {id:"unidad_mazmorra_6_mej",faccion:"mazmorra",nivel:6,mejorada:true,hp:90,atk:20,def:15,mv:11,rarity:"Legendario",hab:{vuelo:true,alGolpear:{efecto:"veneno",rondas:3,valor:8}}},
 {id:"unidad_mazmorra_7_mej",faccion:"mazmorra",nivel:7,mejorada:true,hp:205,atk:28,def:21,mv:9,rarity:"Ancestral",hab:{vuelo:true,area:true}},


 // --- Inferno: la Hoguera de Ruun. Dano y sacrificio (GDD) ----------------
 // Cada pila propia que cae enfurece al resto: es la unica faccion a la que
 // le sirve de algo perder tropas.
 {id:"unidad_inferno_1",faccion:"inferno",nivel:1,hp:8,atk:5,def:3,mv:5,rarity:"Común",precio:60,lote:9,mejora:"unidad_inferno_1_mej",precioMejora:100},
 {id:"unidad_inferno_2",faccion:"inferno",nivel:2,hp:15,atk:8,def:4,mv:4,ranged:true,rarity:"Común",precio:125,lote:5,mejora:"unidad_inferno_2_mej",precioMejora:170},
 {id:"unidad_inferno_3",faccion:"inferno",nivel:3,hp:22,atk:9,def:5,mv:8,rarity:"Poco Común",precio:180,lote:4,mejora:"unidad_inferno_3_mej",precioMejora:210,hab:{area:true}},
 {id:"unidad_inferno_4",faccion:"inferno",nivel:4,hp:38,atk:11,def:9,mv:5,rarity:"Poco Común",precio:250,lote:3,mejora:"unidad_inferno_4_mej",precioMejora:260},
 {id:"unidad_inferno_5",faccion:"inferno",nivel:5,hp:48,atk:14,def:11,mv:6,rarity:"Raro",precio:325,lote:3,mejora:"unidad_inferno_5_mej",precioMejora:310,hab:{alGolpear:{efecto:"debilita",rondas:2,valor:2}}},
 {id:"unidad_inferno_6",faccion:"inferno",nivel:6,hp:75,atk:18,def:12,mv:9,rarity:"Épico",precio:485,lote:2,mejora:"unidad_inferno_6_mej",precioMejora:420,hab:{vuelo:true}},
 {id:"unidad_inferno_7",faccion:"inferno",nivel:7,hp:165,atk:25,def:20,mv:9,rarity:"Legendario",precio:895,lote:1,mejora:"unidad_inferno_7_mej",precioMejora:730,hab:{vuelo:true,sinRespuesta:true}},
 {id:"unidad_inferno_1_mej",faccion:"inferno",nivel:1,mejorada:true,hp:10,atk:6,def:3,mv:6,rarity:"Poco Común"},
 {id:"unidad_inferno_2_mej",faccion:"inferno",nivel:2,mejorada:true,hp:17,atk:10,def:5,mv:5,ranged:true,rarity:"Raro",hab:{alGolpear:{efecto:"veneno",rondas:2,valor:5}}},
 {id:"unidad_inferno_3_mej",faccion:"inferno",nivel:3,mejorada:true,hp:25,atk:11,def:6,mv:9,rarity:"Raro",hab:{area:true,sinRespuesta:true}},
 {id:"unidad_inferno_4_mej",faccion:"inferno",nivel:4,mejorada:true,hp:44,atk:13,def:10,mv:6,rarity:"Épico",moral:1},
 {id:"unidad_inferno_5_mej",faccion:"inferno",nivel:5,mejorada:true,hp:56,atk:17,def:13,mv:7,rarity:"Épico",hab:{dobleAtaque:true}},
 {id:"unidad_inferno_6_mej",faccion:"inferno",nivel:6,mejorada:true,hp:85,atk:21,def:14,mv:11,rarity:"Legendario",hab:{vuelo:true,area:true}},
 {id:"unidad_inferno_7_mej",faccion:"inferno",nivel:7,mejorada:true,hp:195,atk:29,def:23,mv:11,rarity:"Ancestral",hab:{vuelo:true,sinRespuesta:true,dobleAtaque:true}},


 // --- Ciudadela: los Pantanos de Zurr. Defensa y venenos (GDD) ------------
 // La mas lenta y la mas dura: aguanta mientras el veneno hace el trabajo.
 {id:"unidad_ciudadela_1",faccion:"ciudadela",nivel:1,hp:12,atk:4,def:5,mv:3,rarity:"Común",precio:70,lote:8,mejora:"unidad_ciudadela_1_mej",precioMejora:110},
 {id:"unidad_ciudadela_2",faccion:"ciudadela",nivel:2,hp:14,atk:6,def:5,mv:3,ranged:true,rarity:"Común",precio:115,lote:6,mejora:"unidad_ciudadela_2_mej",precioMejora:160,hab:{alGolpear:{efecto:"veneno",rondas:2,valor:6}}},
 {id:"unidad_ciudadela_3",faccion:"ciudadela",nivel:3,hp:28,atk:8,def:9,mv:4,rarity:"Poco Común",precio:190,lote:4,mejora:"unidad_ciudadela_3_mej",precioMejora:220,hab:{alGolpear:{efecto:"ralentiza",rondas:2,valor:2}}},
 {id:"unidad_ciudadela_4",faccion:"ciudadela",nivel:4,hp:45,atk:10,def:12,mv:4,rarity:"Poco Común",precio:270,lote:3,mejora:"unidad_ciudadela_4_mej",precioMejora:260,hab:{alGolpear:{efecto:"veneno",rondas:3,valor:9}}},
 {id:"unidad_ciudadela_5",faccion:"ciudadela",nivel:5,hp:60,atk:13,def:14,mv:5,rarity:"Raro",precio:350,lote:2,mejora:"unidad_ciudadela_5_mej",precioMejora:310,hab:{alGolpear:{efecto:"debilita",rondas:2,valor:3}}},
 {id:"unidad_ciudadela_6",faccion:"ciudadela",nivel:6,hp:95,atk:16,def:17,mv:5,rarity:"Épico",precio:510,lote:2,mejora:"unidad_ciudadela_6_mej",precioMejora:410,hab:{sinRespuesta:true}},
 {id:"unidad_ciudadela_7",faccion:"ciudadela",nivel:7,hp:200,atk:20,def:22,mv:5,rarity:"Legendario",precio:895,lote:1,mejora:"unidad_ciudadela_7_mej",precioMejora:700,hab:{area:true}},
 {id:"unidad_ciudadela_1_mej",faccion:"ciudadela",nivel:1,mejorada:true,hp:14,atk:5,def:7,mv:4,rarity:"Poco Común"},
 {id:"unidad_ciudadela_2_mej",faccion:"ciudadela",nivel:2,mejorada:true,hp:16,atk:7,def:6,mv:4,ranged:true,rarity:"Raro",hab:{alGolpear:{efecto:"veneno",rondas:3,valor:9}}},
 {id:"unidad_ciudadela_3_mej",faccion:"ciudadela",nivel:3,mejorada:true,hp:32,atk:10,def:11,mv:5,rarity:"Raro",hab:{alGolpear:{efecto:"aturde",rondas:1,valor:1}}},
 {id:"unidad_ciudadela_4_mej",faccion:"ciudadela",nivel:4,mejorada:true,hp:52,atk:12,def:14,mv:5,rarity:"Épico",hab:{alGolpear:{efecto:"veneno",rondas:3,valor:14}}},
 {id:"unidad_ciudadela_5_mej",faccion:"ciudadela",nivel:5,mejorada:true,hp:70,atk:15,def:16,mv:6,rarity:"Épico",hab:{alGolpear:{efecto:"debilita",rondas:3,valor:4}}},
 {id:"unidad_ciudadela_6_mej",faccion:"ciudadela",nivel:6,mejorada:true,hp:110,atk:18,def:19,mv:6,rarity:"Legendario",hab:{sinRespuesta:true,drenaje:40}},
 {id:"unidad_ciudadela_7_mej",faccion:"ciudadela",nivel:7,mejorada:true,hp:235,atk:23,def:25,mv:6,rarity:"Ancestral",hab:{area:true,alGolpear:{efecto:"veneno",rondas:3,valor:15}}},

 {id:"unidad_neutral_1",faccion:"neutral",nivel:1,hp:12,atk:4,def:1,mv:3,hab:{alGolpear:{efecto:"veneno",rondas:3,valor:8}}},
 {id:"unidad_neutral_2",faccion:"neutral",nivel:2,hp:35,atk:8,def:5,mv:2},
 {id:"unidad_neutral_3",faccion:"neutral",nivel:3,hp:15,atk:5,def:2,mv:3,hab:{drenaje:50,sinMoral:true}},
 // Los encuentros necesitan tiro enemigo, o el jugador cruza el tablero gratis.
 {id:"unidad_neutral_4",faccion:"neutral",nivel:2,hp:11,atk:6,def:1,mv:3,ranged:true}
];

// --- Nombres visibles -------------------------------------------------------
// La unica tabla que hay que tocar para renombrar o traducir el juego.
const NOMBRES={
 hero:{name:"Héroe",icon:"🧙"},
 // Castillo: reino de Arn, con el Vado por frontera y la orden del Alba.
 unidad_castillo_1:{name:"Piqueros del Vado",icon:"🔱"},
 unidad_castillo_2:{name:"Ballesteros de Arn",icon:"🏹"},
 unidad_castillo_3:{name:"Grifos de Arn",icon:"🦅"},
 unidad_castillo_4:{name:"Espadas Juradas",icon:"⚔️"},
 unidad_castillo_5:{name:"Monjes del Silencio",icon:"📿"},
 unidad_castillo_6:{name:"Jinetes de Arn",icon:"🐎"},
 unidad_castillo_7:{name:"Serafines",icon:"👼"},
 unidad_castillo_1_mej:{name:"Alabarderos del Vado",icon:"🔱"},
 unidad_castillo_2_mej:{name:"Saeteros de Arn",icon:"🎯"},
 unidad_castillo_3_mej:{name:"Grifos de Tormenta",icon:"🦅"},
 unidad_castillo_4_mej:{name:"Cruzados del Alba",icon:"🗡️"},
 unidad_castillo_5_mej:{name:"Fanáticos del Alba",icon:"📿"},
 unidad_castillo_6_mej:{name:"Campeones de Arn",icon:"🐎"},
 unidad_castillo_7_mej:{name:"Serafines Ardientes",icon:"👼"},
 // Necropolis: el Osario de Vhal, con el Sudario y la Ceniza.
 unidad_necropolis_1:{name:"Huesos de Vhal",icon:"🦴"},
 unidad_necropolis_2:{name:"Cadáveres del Sudario",icon:"🧟"},
 unidad_necropolis_3:{name:"Sombras del Sudario",icon:"👻"},
 unidad_necropolis_4:{name:"Vampiros de Vhal",icon:"🧛"},
 unidad_necropolis_5:{name:"Liches de la Ceniza",icon:"☠️"},
 unidad_necropolis_6:{name:"Jinetes de la Ceniza",icon:"🐴"},
 unidad_necropolis_7:{name:"Dragón de Osario",icon:"🐉"},
 unidad_necropolis_1_mej:{name:"Huesos Armados",icon:"🦴"},
 unidad_necropolis_2_mej:{name:"Podridos del Sudario",icon:"🧟"},
 unidad_necropolis_3_mej:{name:"Almas en Pena",icon:"👻"},
 unidad_necropolis_4_mej:{name:"Señores de Vhal",icon:"🧛"},
 unidad_necropolis_5_mej:{name:"Archiliches de la Ceniza",icon:"☠️"},
 unidad_necropolis_6_mej:{name:"Verdugos de la Ceniza",icon:"🐴"},
 unidad_necropolis_7_mej:{name:"Dragón de Sudario",icon:"🐉"},
 // Fortaleza: las Estepas de Gorr, con el Yunque y la Sangre.
 unidad_fortaleza_1:{name:"Trasgos de Gorr",icon:"👺"},
 unidad_fortaleza_2:{name:"Jinetes de Lobo",icon:"🐺"},
 unidad_fortaleza_3:{name:"Orcos del Yunque",icon:"🏹"},
 unidad_fortaleza_4:{name:"Ogros de Gorr",icon:"👹"},
 unidad_fortaleza_5:{name:"Aves del Trueno",icon:"🦅"},
 unidad_fortaleza_6:{name:"Cíclopes del Yunque",icon:"👁️"},
 unidad_fortaleza_7:{name:"Colosos de Gorr",icon:"🦣"},
 unidad_fortaleza_1_mej:{name:"Trasgos Curtidos",icon:"👺"},
 unidad_fortaleza_2_mej:{name:"Jinetes de la Sangre",icon:"🐺"},
 unidad_fortaleza_3_mej:{name:"Orcos Veteranos",icon:"🎯"},
 unidad_fortaleza_4_mej:{name:"Ogros del Yunque",icon:"👹"},
 unidad_fortaleza_5_mej:{name:"Señores del Trueno",icon:"🦅"},
 unidad_fortaleza_6_mej:{name:"Reyes Cíclopes",icon:"👁️"},
 unidad_fortaleza_7_mej:{name:"Colosos Ancestrales",icon:"🦣"},
 // Bastion: la Espesura de Nael, con el Claro y la Savia.
 unidad_bastion_1:{name:"Centauros de Nael",icon:"🏇"},
 unidad_bastion_2:{name:"Enanos del Claro",icon:"⛏️"},
 unidad_bastion_3:{name:"Arqueros de la Espesura",icon:"🏹"},
 unidad_bastion_4:{name:"Pegasos de Nael",icon:"🦄"},
 unidad_bastion_5:{name:"Guardias de Roble",icon:"🌳"},
 unidad_bastion_6:{name:"Unicornios del Claro",icon:"🦄"},
 unidad_bastion_7:{name:"Dragón de la Savia",icon:"🐲"},
 unidad_bastion_1_mej:{name:"Capitanes Centauros",icon:"🏇"},
 unidad_bastion_2_mej:{name:"Enanos Rúnicos",icon:"⛏️"},
 unidad_bastion_3_mej:{name:"Arqueros Gemelos",icon:"🎯"},
 unidad_bastion_4_mej:{name:"Pegasos de Plata",icon:"🦄"},
 unidad_bastion_5_mej:{name:"Ancianos de Roble",icon:"🌳"},
 unidad_bastion_6_mej:{name:"Unicornios de Guerra",icon:"🦄"},
 unidad_bastion_7_mej:{name:"Dragón Dorado",icon:"🐲"},
 // Torre: la Torre de Sael, con el Prisma y la Aguja.
 unidad_torre_1:{name:"Sirvientes de Sael",icon:"🧿"},
 unidad_torre_2:{name:"Gárgolas del Prisma",icon:"🗿"},
 unidad_torre_3:{name:"Gólems de Hierro",icon:"🤖"},
 unidad_torre_4:{name:"Magos de la Aguja",icon:"🔮"},
 unidad_torre_5:{name:"Genios de Sael",icon:"🧞"},
 unidad_torre_6:{name:"Nagas del Prisma",icon:"🐍"},
 unidad_torre_7:{name:"Titanes de Sael",icon:"⚡"},
 unidad_torre_1_mej:{name:"Sirvientes Armados",icon:"🧿"},
 unidad_torre_2_mej:{name:"Gárgolas de Obsidiana",icon:"🗿"},
 unidad_torre_3_mej:{name:"Gólems de Acero",icon:"🤖"},
 unidad_torre_4_mej:{name:"Archimagos de la Aguja",icon:"🔮"},
 unidad_torre_5_mej:{name:"Genios Mayores",icon:"🧞"},
 unidad_torre_6_mej:{name:"Reinas Naga",icon:"🐍"},
 unidad_torre_7_mej:{name:"Titanes de Tormenta",icon:"⚡"},
 // Mazmorra: las Simas de Korth, con el Abismo por hogar.
 unidad_mazmorra_1:{name:"Troglos de Korth",icon:"🦎"},
 unidad_mazmorra_2:{name:"Arpías de la Sima",icon:"🦇"},
 unidad_mazmorra_3:{name:"Ojos del Abismo",icon:"👁️"},
 unidad_mazmorra_4:{name:"Medusas de Korth",icon:"🐍"},
 unidad_mazmorra_5:{name:"Minotauros de Korth",icon:"🐂"},
 unidad_mazmorra_6:{name:"Mantícoras de la Sima",icon:"🦂"},
 unidad_mazmorra_7:{name:"Dragones de Korth",icon:"🐉"},
 unidad_mazmorra_1_mej:{name:"Troglos de Sangre",icon:"🦎"},
 unidad_mazmorra_2_mej:{name:"Arpías Reinas",icon:"🦇"},
 unidad_mazmorra_3_mej:{name:"Ojos Malignos",icon:"👁️"},
 unidad_mazmorra_4_mej:{name:"Reinas Medusa",icon:"🐍"},
 unidad_mazmorra_5_mej:{name:"Señores Minotauro",icon:"🐂"},
 unidad_mazmorra_6_mej:{name:"Escorpicoras",icon:"🦂"},
 unidad_mazmorra_7_mej:{name:"Dragones de Obsidiana",icon:"🐉"},
 // Inferno: la Hoguera de Ruun, con la Pira y el Pacto.
 unidad_inferno_1:{name:"Diablillos de Ruun",icon:"👿"},
 unidad_inferno_2:{name:"Brasas de la Pira",icon:"🔥"},
 unidad_inferno_3:{name:"Canes de Ruun",icon:"🐕"},
 unidad_inferno_4:{name:"Demonios del Pacto",icon:"😈"},
 unidad_inferno_5:{name:"Verdugos del Foso",icon:"🪝"},
 unidad_inferno_6:{name:"Efrits de la Pira",icon:"🌋"},
 unidad_inferno_7:{name:"Diablos de Ruun",icon:"👹"},
 unidad_inferno_1_mej:{name:"Diablillos Mayores",icon:"👿"},
 unidad_inferno_2_mej:{name:"Brasas Ardientes",icon:"🔥"},
 unidad_inferno_3_mej:{name:"Canes de Tres Fauces",icon:"🐕"},
 unidad_inferno_4_mej:{name:"Demonios Mayores",icon:"😈"},
 unidad_inferno_5_mej:{name:"Señores del Foso",icon:"🪝"},
 unidad_inferno_6_mej:{name:"Efrits Ardientes",icon:"🌋"},
 unidad_inferno_7_mej:{name:"Archidiablos de Ruun",icon:"👹"},
 // Ciudadela: los Pantanos de Zurr, con la Ciénaga y el Fango.
 unidad_ciudadela_1:{name:"Lagartos de Zurr",icon:"🦎"},
 unidad_ciudadela_2:{name:"Lanzadardos del Fango",icon:"🎯"},
 unidad_ciudadela_3:{name:"Moscardones de la Ciénaga",icon:"🦟"},
 unidad_ciudadela_4:{name:"Basiliscos de Zurr",icon:"🐊"},
 unidad_ciudadela_5:{name:"Gorgonas del Fango",icon:"🐃"},
 unidad_ciudadela_6:{name:"Jinetes de Saurio",icon:"🦖"},
 unidad_ciudadela_7:{name:"Hidras de Zurr",icon:"🐙"},
 unidad_ciudadela_1_mej:{name:"Lagartos Coraza",icon:"🦎"},
 unidad_ciudadela_2_mej:{name:"Lanzadardos Ponzoñosos",icon:"🎯"},
 unidad_ciudadela_3_mej:{name:"Moscardones Reales",icon:"🦟"},
 unidad_ciudadela_4_mej:{name:"Basiliscos Mayores",icon:"🐊"},
 unidad_ciudadela_5_mej:{name:"Gorgonas Ancianas",icon:"🐃"},
 unidad_ciudadela_6_mej:{name:"Jinetes de Escamas",icon:"🦖"},
 unidad_ciudadela_7_mej:{name:"Hidras del Caos",icon:"🐙"},
 unidad_neutral_1:{name:"Goblins",icon:"👺"},
 unidad_neutral_2:{name:"Ogros",icon:"👹"},
 unidad_neutral_3:{name:"No muertos",icon:"💀"},
 unidad_neutral_4:{name:"Bandidos Arqueros",icon:"🏹"}
};

// --- Tabla que consulta el motor: ficha + nombre, indexada por id -----------
const T={hero:{...NOMBRES.hero,hp:70,atk:7,def:3,mv:4,poder:1,conocimiento:1}};
for(const u of UNIDADES) T[u.id]={...u,...NOMBRES[u.id]};

// Arbol de mejora, derivado de las filas: no se declara dos veces lo mismo.
const UNIT_UPGRADES={};
for(const u of UNIDADES) if(u.mejora) UNIT_UPGRADES[u.id]={to:u.mejora,price:u.precioMejora};

function buffAllAtk(v){S.buffs.allAtk+=v}
function buffAllDef(v){S.buffs.allDef+=v}
function buffHeroAtk(v){S.buffs.heroAtk+=v}
function buffHeroDef(v){S.buffs.heroDef+=v}
function buffArcher(v){S.buffs.archerAtk+=v}
function buffSoldier(v){S.buffs.soldierAtk+=v}
function buffVitality(v){S.buffs.heal+=v}
function buffFire(v){S.buffs.fire=true;S.buffs.fireDmg=(S.buffs.fireDmg||0)+v}
function buffLifesteal(v){S.heroLifesteal=(S.heroLifesteal||0)+v}
function buffCrit(v){S.heroCrit=(S.heroCrit||0)+v}
function buffGoldFind(v){S.heroGoldFind=(S.heroGoldFind||0)+v}
function buffWisdom(v){S.heroWisdom=(S.heroWisdom||0)+v}
function buffDiscount(v){S.heroDiscount=(S.heroDiscount||0)+v}
function buffThorns(v){S.heroThorns=(S.heroThorns||0)+v}
function buffDodge(v){S.heroDodge=(S.heroDodge||0)+v}
function buffUndead(v){S.heroUndeadBonus=(S.heroUndeadBonus||0)+v}
function buffBeast(v){S.heroBeastBonus=(S.heroBeastBonus||0)+v}
function buffPlunder(v){S.heroPlunder=(S.heroPlunder||0)+v}
function buffMoral(v){S.buffs.moral=Math.max(-3,Math.min(3,S.buffs.moral+v))}
function buffSuerte(v){S.buffs.suerte=Math.max(-3,Math.min(3,S.buffs.suerte+v))}

const HEROES=[
 // --- Castillo: las dos clases del GDD -------------------------------------
 {id:"heroe_castillo_1",claseInicial:true,faccion:"castillo",n:"Sir Aldemar",cls:"Caballero",startArmy:[["unidad_castillo_1",10],["unidad_castillo_2",6]],ic:"🏰",hp:88,atk:9,def:6,mv:4,pt:"Ejército: +2 ataque y +1 defensa.",color:"#e8bd55",quote:"Arn no cayó ayer. Tampoco caerá hoy.",apply:()=>{buffAllAtk(2);buffAllDef(1)}},
 {id:"heroe_castillo_2",faccion:"castillo",n:"Hermana Veyla",cls:"Clériga",startArmy:[["unidad_castillo_1",9],["unidad_castillo_2",6]],ic:"📿",hp:75,atk:6,def:5,mv:4,pt:"+1 moral y el héroe cura 8 HP tras cada victoria.",color:"#f0d98c",quote:"El Alba no llega para todos, pero llega.",apply:()=>{buffMoral(1);buffVitality(8)}},

 // --- Necropolis: reanima parte de las bajas del enemigo tras cada victoria --
 {id:"heroe_necropolis_1",claseInicial:true,faccion:"necropolis",n:"Lord Karv",cls:"Caballero de la Muerte",startArmy:[["unidad_necropolis_1",15],["unidad_necropolis_2",5],["unidad_necropolis_5",2]],ic:"🐴",hp:84,atk:9,def:6,mv:4,reanima:15,pt:"Reanima el 15% de las bajas enemigas y el ejército gana +1 ataque.",color:"#8a3b6b",quote:"Los míos no descansan. Yo tampoco.",apply:()=>buffAllAtk(1)},
 {id:"heroe_necropolis_2",faccion:"necropolis",n:"Nerath",cls:"Nigromante",startArmy:[["unidad_necropolis_1",13],["unidad_necropolis_2",4],["unidad_necropolis_5",2]],ic:"💀",hp:66,atk:7,def:4,mv:4,reanima:30,pt:"Reanima el 30% de las bajas enemigas.",color:"#8a3b6b",quote:"Cada batalla me deja más ejército del que traía.",apply:null},

 // --- Ciudadela: aguantar mientras el veneno trabaja ------------------------
 {id:"heroe_ciudadela_1",claseInicial:true,faccion:"ciudadela",n:"Zoltak",cls:"Bestiario",startArmy:[["unidad_ciudadela_1",10],["unidad_ciudadela_2",5]],ic:"⚒️",hp:90,atk:8,def:8,mv:4,pt:"Ejército: +2 defensa. El héroe refleja 15% del daño recibido.",color:"#7d8fa6",quote:"El pantano no corre. El pantano espera.",apply:()=>{buffAllDef(2);buffThorns(15)}},
 {id:"heroe_ciudadela_2",faccion:"ciudadela",n:"Mura",cls:"Bruja",startArmy:[["unidad_ciudadela_1",9],["unidad_ciudadela_2",5]],ic:"🧪",hp:72,atk:7,def:6,mv:4,libro:true,pt:"Empiezas con el libro y el ejército gana +1 defensa.",color:"#7d8fa6",quote:"Todo lo que respira admite una dosis.",apply:()=>buffAllDef(1)},

 // --- Inferno: la unica faccion a la que le sirve perder tropas -------------
 {id:"heroe_inferno_1",claseInicial:true,faccion:"inferno",n:"Grahl",cls:"Demoníaco",startArmy:[["unidad_inferno_1",10],["unidad_inferno_2",4]],ic:"😈",hp:82,atk:11,def:5,mv:5,sacrificio:2,pt:"Cada pila tuya que cae da +2 ataque a las demás.",color:"#d1495b",quote:"Arded todos. Yo iré el último.",apply:null},
 {id:"heroe_inferno_2",faccion:"inferno",n:"Sarque",cls:"Hereje",startArmy:[["unidad_inferno_1",9],["unidad_inferno_2",4]],ic:"🕯️",hp:70,atk:8,def:5,mv:4,sacrificio:1,libro:true,pt:"Empiezas con el libro. Cada pila caída da +1 ataque a las demás.",color:"#d1495b",quote:"El Pacto se firma con lo que más duele.",apply:null},

 // --- Mazmorra: ataque puro y control ---------------------------------------
 {id:"heroe_mazmorra_1",claseInicial:true,faccion:"mazmorra",n:"Vharn",cls:"Señor de la Guerra",startArmy:[["unidad_mazmorra_1",10],["unidad_mazmorra_3",4]],ic:"🕷️",hp:86,atk:11,def:4,mv:4,pt:"Ejército: +2 ataque. 12% de crítico.",color:"#5b4b8a",quote:"Bajo la piedra no hay piedad, solo turnos.",apply:()=>{buffAllAtk(2);buffCrit(12)}},
 {id:"heroe_mazmorra_2",faccion:"mazmorra",n:"Isha de Korth",cls:"Hechicera",startArmy:[["unidad_mazmorra_1",9],["unidad_mazmorra_3",4]],ic:"🔯",hp:68,atk:8,def:4,mv:4,libro:true,pt:"Empiezas con el libro de hechizos y +1 Poder mágico.",color:"#5b4b8a",quote:"La Sima susurra, y yo repito.",apply:()=>{S.buffs.poder++}},

 // --- Torre: la unica faccion que empieza con el libro de hechizos ----------
 {id:"heroe_torre_1",claseInicial:true,faccion:"torre",n:"Maestre Orin",cls:"Alquimista",startArmy:[["unidad_torre_1",9],["unidad_torre_4",2]],ic:"⚗️",hp:70,atk:7,def:5,mv:4,libro:true,pt:"Empiezas con el libro de hechizos y +1 Conocimiento.",color:"#9b6fd1",quote:"Todo se transmuta. Incluso una derrota.",apply:()=>{S.buffs.conocimiento++}},
 {id:"heroe_torre_2",faccion:"torre",n:"Vessa",cls:"Maga",startArmy:[["unidad_torre_1",8],["unidad_torre_4",2]],ic:"🔮",hp:62,atk:6,def:4,mv:4,libro:true,pt:"Empiezas con el libro de hechizos y +2 Poder mágico.",color:"#9b6fd1",quote:"La Aguja escribe lo que el mundo obedece.",apply:()=>{S.buffs.poder+=2}},

 // --- Bastion: tiradores y velocidad ----------------------------------------
 // Medida al 23% frente al 43% de la Druida, y la diferencia era otra vez el
 // numero de pilas de salida: dos contra tres. Es la tercera clase con este
 // mismo fallo (Barbaro/Chamana en Fortaleza fue la anterior). Los Enanos le
 // dan la linea de contencion que le faltaba delante de los arqueros.
 {id:"heroe_bastion_1",claseInicial:true,faccion:"bastion",n:"Ilya",cls:"Guardabosques",startArmy:[["unidad_bastion_1",10],["unidad_bastion_2",4],["unidad_bastion_3",6]],ic:"🏹",hp:75,atk:9,def:4,mv:5,pt:"Arqueros: +2 ataque y 12% de crítico.",color:"#6fae5a",quote:"La Espesura ve antes de que llegues.",apply:()=>{buffArcher(2);buffCrit(12)}},
 {id:"heroe_bastion_2",faccion:"bastion",n:"Sylvaine",cls:"Druida",startArmy:[["unidad_bastion_1",9],["unidad_bastion_2",5],["unidad_bastion_3",5]],ic:"🌿",hp:70,atk:7,def:5,mv:5,pt:"+1 Poder mágico y el héroe cura 6 HP tras cada victoria.",color:"#6fae5a",quote:"La savia recuerda cada herida del bosque.",apply:()=>{S.buffs.poder++;buffVitality(6)}},

 // --- Fortaleza: la furia como pasiva ---------------------------------------
 {id:"heroe_fortaleza_1",claseInicial:true,faccion:"fortaleza",n:"Gorak",cls:"Bárbaro",startArmy:[["unidad_fortaleza_1",10],["unidad_fortaleza_2",4],["unidad_fortaleza_3",4]],ic:"🪓",hp:92,atk:11,def:3,mv:5,pt:"+2 moral: tus tropas repiten turno a menudo.",color:"#d98a3d",quote:"Gorr no reza. Gorr golpea.",apply:()=>buffMoral(2)},
 // Medida al 17% de victorias frente al 67% de su hermano Barbaro, con las
 // mismas unidades. Dos motivos: le faltaba una pila de salida (dos frente a
 // tres) y su compensacion era "+1 Poder magico", que no hace NADA hasta gastar
 // 250 de oro en el libro, porque Fortaleza no nace con el. La suerte, en
 // cambio, funciona desde el primer golpe y le pega igual de bien a una chamana.
 {id:"heroe_fortaleza_2",faccion:"fortaleza",n:"Ysha",cls:"Chamana",startArmy:[["unidad_fortaleza_1",10],["unidad_fortaleza_2",4],["unidad_fortaleza_3",4]],ic:"🌀",hp:75,atk:8,def:4,mv:4,pt:"+1 moral y +1 suerte: los espíritus guían tus golpes.",color:"#d98a3d",quote:"Los espíritus de la estepa gritan conmigo.",apply:()=>{buffMoral(1);buffSuerte(1)}},

 // --- Legendarios: se compran con almas y NO piden su faccion ---------------
 // Es el unico sitio donde ahorrar almas da algo que el desbloqueo normal no
 // vende, y por eso son el sumidero caro del meta-progreso (PRECIOS.legendario
 // en js/progreso.js). Ninguno es una tercera clase: cada uno rompe una regla
 // de la run, y por eso llevan campos propios en vez de un `apply` mas.
 //   oroInicial      — sustituye a los 180 de salida
 //   castilloInicial — nivel de castillo ya construido. En Draven es 7 a
 //     proposito y no por generosidad: con el castillo a medias, su oro se iba
 //     en subirlo y llegaba al primer combate con dos pilas, medido al 8% de
 //     victorias. Al maximo no hay nada que construir y todo el oro es tropa,
 //     que es la unica moneda que compone en una run.
 //   botinSiempre    — cae equipo en todas las victorias, no en una de cada dos
 //   faccionAlAzar   — la faccion se sortea al empezar, entre las ocho
 {id:"heroe_legendario_1",legendario:true,faccion:"castillo",n:"Draven",cls:"Mercenario",startArmy:[],oroInicial:700,castilloInicial:7,ic:"💼",hp:80,atk:8,def:6,mv:5,pt:"Sin tropas, con 700 oro, el castillo al máximo y todo un 15% más barato.",color:"#c9a227",quote:"El acero no tiene bandera. Tiene precio.",apply:()=>buffDiscount(15)},
 {id:"heroe_legendario_2",legendario:true,faccion:"fortaleza",n:"Rhea la Cuerva",cls:"Saqueadora",startArmy:[["unidad_fortaleza_1",13],["unidad_fortaleza_2",6],["unidad_fortaleza_3",6]],botinSiempre:true,ic:"🪶",hp:78,atk:8,def:5,mv:5,pt:"Llegas con banda propia y +30% de oro, y cae un artefacto en TODAS las victorias.",color:"#8a93a8",quote:"Lo que el muerto ya no usa, alguien tendrá que usarlo.",apply:()=>buffGoldFind(30)},
 {id:"heroe_legendario_3",legendario:true,faccion:"mazmorra",n:"Nym",cls:"Errante",startArmy:[],faccionAlAzar:true,ic:"🧭",hp:78,atk:8,def:5,mv:5,pt:"Tu facción se sortea entre las ocho, tengas la que tengas. +1 moral: nadie discute al que ha visto de todo.",color:"#5fb0b7",quote:"Mañana pelearé por otros. Hoy peleo aquí.",apply:()=>buffMoral(1)},

];
const RARITY_COLORS={"Común":"#9aa5b1","Poco Común":"#6bd18b","Raro":"#4f9dde","Épico":"#b16fe0","Legendario":"#e8bd55","Ancestral":"#ff4d6d"};
// --- Asedio del jefe --------------------------------------------------------
// Numeros de la muralla, la puerta, las torres y la catapulta. Estaban en
// js/asedio.js, pero son balance: viven aqui con el resto.
//
// Ojo al tocarlos: las torres castigan sobre todo a los ejercitos lentos y sin
// tiro, que tardan mas en cruzar. Subir su dano hunde a esas facciones antes
// que a ninguna otra.
const ASEDIO={
 vidaTramo:60, vidaPuerta:40, vidaTorre:70,
 danoTorreMin:9, danoTorreVar:7,      // dano de torre: min + azar(var)
 topeDanoTorreAlHeroe:0.10,           // fraccion de su vida maxima por disparo
 danoCatapultaMin:18, danoCatapultaVar:13
};

// --- Encuentros -------------------------------------------------------------
// El enemigo se genera por tramo de la run, no de una lista fija: al principio
// bandidos y alimanas neutrales, y segun avanza, ejercitos de las otras
// facciones. Asi nueve combates no son siempre los mismos tres bichos.
//
// La fuerza se mide en oro, usando el `precio` que ya tiene cada unidad: cada
// tramo trae un presupuesto y se gasta en pilas. Subir o bajar la dificultad es
// mover ese presupuesto, y la comparacion entre unidades ya esta hecha.
//
// Ojo: la curva es muy sensible. Con el presupuesto al doble el simulador
// pasaba del 55% al 2%. Medir con tests/balance.js antes de tocarlo.
// Medido con el simulador: al principio el presupuesto "de precio de tienda"
// resultaba muchisimo mas duro de lo esperado (10% de victorias con el precio
// entero) y hubo que bajarlo a la quinta parte para volver al rango de antes.
// Segunda vuelta: las unidades de faccion pegan mucho mas fuerte por cuerpo que
// las neutrales genericas (llevan habilidades), asi que meterlas de golpe al
// 100% en el tramo 3 doblaba el ataque total del encuentro de un tramo a otro.
// La entrada de faccion ahora es progresiva (30% -> 55% -> 85%) y con niveles
// mas bajos al principio, para que la curva no dé un salto.
const TRAMOS=[
 // Presupuesto original. Se probo subirlo un 35% al abaratar el castillo y no
 // sirvio: el redondeo de `presupuesto/precio` a enteros pequeños se lo tragaba
 // casi entero. Lo que si movio la dificultad fue arreglar la vida de las pilas
 // enemigas en `startCombat` (js/combate.js).
 // Presupuesto x5 sobre el original.
//
// Jugando una run entera salio que los combates duraban 1-2 rondas y 3-6 clics:
// el presupuesto viejo (70-210) repartido entre 2-3 pilas compraba 1-3 unidades
// por pila, mientras el jugador recluta de 8 en 8. El enemigo nunca era un
// ejercito. La escala estaba mal por un factor de cinco, no por un 35%.
 // La base de los primeros tramos tiene que dar para un GRUPO por pila, no para
 // un bicho: con 175 no llegaba a tres unidades de nada y el combate 1 era "1
 // Ogros" contra dieciseis tropas. De ahi en adelante manda ESCALA_JUGADOR.
 {hasta:2, presupuesto:400, pilas:2, niveles:[1,2], neutral:1.0},
 {hasta:4, presupuesto:500, pilas:2, niveles:[1,2], neutral:0.7},
 {hasta:6, presupuesto:375, pilas:3, niveles:[1,3], neutral:0.45},
 {hasta:8, presupuesto:525, pilas:3, niveles:[2,4], neutral:0.15},
 // --- Etapa 2 -------------------------------------------------------------
 // Aqui es donde aparecen por fin los niveles altos, y no por capricho: hasta
 // el tramo de arriba el enemigo nunca pasaba de nivel 4, asi que la mitad
 // superior del juego —dragones incluidos— no existia en la partida ni en tu
 // bando ni enfrente. Medido: 116 unidades en el juego, 19,4 distintas por run
 // y 83 sin ver en doce runs.
 //
 // El presupuesto sube pero ESCALA_JUGADOR sigue mandando: en la etapa 2 llegas
 // con un ejercito grande, y es esa escala la que mantiene la tension.
 // `escala` propia y TRES pilas, no cuatro. Las dos cosas salieron de medir:
 // con la escala global de 0.26 el tramo alto daba ratio 0.68 a favor del
 // enemigo aun con presupuesto CERO, y con 4 pilas el suelo lo ponia el minimo
 // de una unidad por pila — cuatro bichos de nivel 7 ya son enormes cueste lo
 // que cueste. Ratios medidos con esta tabla: 2.53 / 1.91 / 1.13, frente al
 // ~2.7 en el que esta calibrada la etapa 1. Es tension creciente, no un muro.
 {hasta:11,presupuesto:90,  pilas:3, niveles:[3,5], neutral:0.10, escala:0.20},
 {hasta:14,presupuesto:110, pilas:3, niveles:[4,6], neutral:0.05, escala:0.15},
 {hasta:16,presupuesto:130, pilas:3, niveles:[4,7], neutral:0.0,  escala:0.11}
];
// Donde termina cada etapa. La 1 acaba en el Señor del Reino; quien quiera mas
// sigue a la 2 y se juega lo ganado.
const FIN_ETAPA_1=8;
const FIN_ETAPA_2=16;
// Las neutrales no tienen precio (no se compran), asi que se les pone uno solo
// para poder medirlas con la misma vara que al resto.
const PRECIO_NEUTRAL={unidad_neutral_1:45,unidad_neutral_2:110,unidad_neutral_3:70,unidad_neutral_4:75};
// Oro de presupuesto enemigo por cada punto de vida del ejercito del jugador.
// Se calibra con
// `node tests/sim.js --tiempos` mirando "tropas al empezar (yo vs enemigo)".
const ESCALA_JUGADOR=0.26;

function tramoDe(stage){return TRAMOS.find(t=>stage<=t.hasta)||TRAMOS[TRAMOS.length-1]}
function precioDeCombate(u){return u.precio||PRECIO_NEUTRAL[u.id]||100}

// Ejercito enemigo del combate `stage`. La faccion del jugador nunca sale
// enfrente: pelear contra tu propio espejo quita la gracia de haber elegido.
// Vida total del ejercito que lleva el jugador ahora mismo.
//
// Hace falta porque el jugador ACUMULA tropas toda la run (compra lotes de 8 o
// 10 cada visita) mientras el enemigo se rehacia cada combate desde una cifra
// fija de tabla. Resultado medido: el jugador llegaba a superarle 5 veces en
// numero y los combates se resolvian en 1,9 rondas.
//
// Se mide en VIDA y no en oro a proposito. Con el valor en oro, una faccion
// encarecida para balancearla recibia enemigos mas grandes justo por estar
// encarecida: el precio es una perilla de balance y acabaria realimentandose
// sola. Medido: por ese camino Bastion se hundio al 3% de victorias. La vida es
// una estadistica del juego, no una perilla, y no tiene ese problema.
function fuerzaEjercitoJugador(){
 return (S.units||[]).filter(u=>u.alive&&u.n>0).reduce((suma,u)=>suma+Math.max(0,u.hp),0);
}
// --- Los tres caminos -------------------------------------------------------
//
// Tras cada victoria eliges por donde sigues, viendo QUE enemigo te espera y
// QUE recompensa da. Es lo que le faltaba a la run: hasta ahora tenia unas 13
// decisiones en quince minutos y todas eran la misma (comprar mas tropas).
//
// El riesgo se paga, y ese es todo el diseño: el duro trae mas enemigo pero mas
// oro y artefacto seguro. `dureza` multiplica el presupuesto del tramo, que es
// la perilla que ya existia, asi que no hay una segunda escala que cuadrar.
// La MEDIA de `oro` tiene que salir 1: los tres caminos reparten la recompensa,
// no la inflan. Primer intento fallido y medido: con 1.0/1.2/1.6 la media era
// 1.27, o sea un juego un 27% mas rico sin ser mas dificil (la dureza media es
// 1.03). La brecha de balance se disparo de 16 a 34 puntos y Torre —la faccion
// cara, la que mas rinde por cada moneda extra— se fue al 65%. El oro no es
// decoracion: es la perilla que decide cuantos cuerpos pones en el tablero.
// El abanico es ESTRECHO a proposito. Con 0.65/1.0/1.45 una sola mala eleccion
// en un combate temprano te dejaba sin ejercito y la run entera se caia: el
// coste de equivocarse no era perder algo, era perderlo todo. Con 0.8/1.0/1.25
// la decision sigue valiendo (25 puntos de diferencia entre extremos) pero
// elegir mal se paga, no se castiga.
const CAMINOS=[
 {id:"sendero",    name:"🌾 Sendero",     desc:"El rodeo tranquilo",      dureza:0.80,oro:0.85,botin:false},
 {id:"camino",     name:"🛤️ Camino",      desc:"La ruta principal",       dureza:1.00,oro:1.00,botin:false},
 {id:"desfiladero",name:"⛰️ Desfiladero", desc:"Atajo por terreno hostil",dureza:1.25,oro:1.20,botin:true}
];

// Tres opciones para el combate `stage`, cada una con su ejercito ya sorteado:
// lo que ves en la pantalla es exactamente contra lo que vas a pelear.
// El refuerzo por tramo se suma AQUI, no en startCombat, o la pantalla mentiria:
// prometia 8 Goblins y en el tablero salian 9. Lo que se enseña tiene que ser
// el numero final.
function reforzarEncuentro(pares,stage){
 const extra=Math.floor(stage/3);
 return pares.map(([tipo,n])=>[tipo,n+extra]);
}
function generarCaminos(stage,faccionJugador){
 return CAMINOS.map(c=>({
   ...c,
   enemigos:reforzarEncuentro(generarEncuentro(stage,faccionJugador,c.dureza),stage)
 }));
}

function generarEncuentro(stage,faccionJugador,dureza){
 const tramo=tramoDe(stage);
 const neutrales=UNIDADES.filter(u=>u.faccion==="neutral");
 const rivales=faccionesJugables().filter(f=>f!==faccionJugador);
 const faccionRival=rivales.length?rivales[rand(rivales.length)]:null;

 const usaNeutrales=Math.random()<tramo.neutral||!faccionRival;
 const bolsa=usaNeutrales?neutrales:UNIDADES.filter(u=>
   u.faccion===faccionRival&&!u.mejorada&&u.nivel>=tramo.niveles[0]&&u.nivel<=tramo.niveles[1]);
 if(!bolsa.length)return [["unidad_neutral_1",5]];

 // El presupuesto se reparte entre las pilas; cada una compra lo que puede al
 // precio real de la unidad, sin más multiplicadores — o el gasto efectivo se
 // dispara segun el lote de cada una y deja de significar lo que dice.
 // Base de tabla (marca el arranque) mas una parte de lo que vale tu ejercito
 // (mantiene la tension segun creces). ESCALA_JUGADOR por debajo de 1 deja que
 // el jugador siga sintiendose mas fuerte segun avanza, que es la gracia.
 // `dureza` es el multiplicador del camino elegido (ver CAMINOS). Sin camino
 // —el jefe, o cualquier llamada vieja— vale 1 y todo sigue como estaba.
 // La escala es PROPIA DE CADA TRAMO, no global. Motivo medido: el presupuesto
 // esta en oro, y el oro deja de medir la fuerza en los niveles altos — la misma
 // moneda compra mucha mas vida en un dragon que en un piquero. Con la escala
 // global de 0.26, el tramo de nivel 5-7 daba ratio 0.64 a favor del ENEMIGO
 // incluso con el presupuesto base a cero: no habia numero que arreglase eso
 // porque el fallo no estaba en el numero.
 const escala=tramo.escala!==undefined?tramo.escala:ESCALA_JUGADOR;
 const presupuesto=(tramo.presupuesto+escala*fuerzaEjercitoJugador())*(dureza||1);
 const porPila=presupuesto/tramo.pilas;
 // Una pila tiene que parecer un grupo, no un bicho suelto. Antes se elegia la
 // unidad al azar y se compraba lo que diera: con presupuesto corto y una
 // unidad cara salia "1 Ogros" contra tus dieciseis tropas. Ahora se prefieren
 // las que el presupuesto permite en cantidad, y solo se cae en las caras si no
 // hay otra cosa.
 const MINIMO_POR_PILA=3;
 const asequibles=bolsa.filter(u=>porPila/precioDeCombate(u)>=MINIMO_POR_PILA);
 // Probado y descartado: cuando ninguna llega al minimo, coger siempre la mas
 // barata. Parece razonable (pone mas cuerpos) pero abarata los tramos finales
 // por debajo de los iniciales — rompio la regla de que el ultimo tramo cuesta
 // mas que el primero — y empeoro la brecha de balance de 15 a 32 puntos, sin
 // mejorar las rondas por combate. Se deja el reparto al azar de la bolsa.
 const eligeDe=asequibles.length?asequibles:bolsa;
 const salida=[];
 for(let i=0;i<tramo.pilas;i++){
   const u=eligeDe[rand(eligeDe.length)];
   const cuantas=Math.max(1,Math.round(porPila/precioDeCombate(u)));
   salida.push([u.id,cuantas]);
 }
 return salida;
}

// Las ofertas de recluta se generan a partir de las unidades de la faccion de
// la run: con 112 unidades no se escriben a mano, y asi nadie puede comprar
// tropas de una faccion que no es la suya.
function unidadesReclutables(faccion){
 return UNIDADES.filter(u=>u.faccion===faccion&&u.precio&&u.lote);
}
function ofertasDeRecluta(faccion){
 return unidadesReclutables(faccion).map(u=>({
   name:`${NOMBRES[u.id].icon} ${NOMBRES[u.id].name}`,
   desc:`+${u.lote} · nivel ${u.nivel}`,
   price:u.precio,tipo:u.id,cant:u.lote,
   fn:()=>addUnit(u.id,u.lote)
 }));
}
// Edificios del castillo (js/castillo.js). Uno por nivel de tropa: levantarlo
// abre el recluta de ese nivel para el resto de la run. Se construyen en orden,
// asi que el dilema es siempre el mismo y siempre interesante: subir un escalon
// mas o gastar ese oro en tropas de lo que ya tienes.
//
// El nivel 1 viene puesto: sin el no habria a quien reclutar en el primer
// combate y la run se atascaria.
const EDIFICIOS=[
 {id:"edificio_1",nivel:1,name:"🏕️ Campamento",   desc:"Recluta tropas de nivel 1",precio:0},
 {id:"edificio_2",nivel:2,name:"🏛️ Barracones",   desc:"Recluta tropas de nivel 2",precio:75},
 {id:"edificio_3",nivel:3,name:"🐎 Establos",     desc:"Recluta tropas de nivel 3",precio:150},
 {id:"edificio_4",nivel:4,name:"🏰 Fortín",       desc:"Recluta tropas de nivel 4",precio:250},
 {id:"edificio_5",nivel:5,name:"⛩️ Santuario",    desc:"Recluta tropas de nivel 5",precio:375},
 {id:"edificio_6",nivel:6,name:"🏟️ Coliseo",      desc:"Recluta tropas de nivel 6",precio:550},
 {id:"edificio_7",nivel:7,name:"🐉 Nido del Dragón",desc:"Recluta tropas de nivel 7",precio:800}
];
// La herreria va aparte del arbol de niveles: sin ella no hay mejoras de tropa,
// asi que compite por el oro con subir de nivel.
const HERRERIA={id:"edificio_herreria",name:"⚒️ Herrería",desc:"Permite mejorar tus tropas",precio:200};

// meta:true = solo entra en la reserva si esta desbloqueado en PROGRESO
// (js/progreso.js). El resto esta disponible desde la primera partida.
// Cada artefacto declara en que ranura va (js/equipo.js) y que suma. No ejecuta
// codigo: asi desequipar puede restar exactamente lo mismo que equipar sumo.
// Con siete ranuras y dieciseis artefactos no caben todos: ahi esta la decision.
const ARTIFACT_POOL=[
 {id:"artefacto_estandarte_guerra",name:"💎 Estandarte de Guerra",desc:"Tus tropas +3 ataque",price:180,slot:"estandarte",efectos:{allAtk:3}},
 {id:"artefacto_reliquia_sangre",name:"🩸 Reliquia de Sangre",desc:"El héroe recupera 8 vida tras cada combate",price:200,slot:"amuleto",efectos:{heal:8}},
 {id:"artefacto_nucleo_igneo",name:"🔥 Núcleo Ígneo",desc:"El héroe hace +10 daño",price:225,meta:true,slot:"arma",efectos:{fireDmg:10}},
 {id:"artefacto_armadura_real",name:"🛡️ Armadura Real",desc:"Héroe +7 defensa",price:190,slot:"armadura",efectos:{heroDef:7}},
 {id:"artefacto_anillo_vidente",name:"👁️ Anillo del Vidente",desc:"+35% oro en victorias",price:210,slot:"anillo",efectos:{goldFind:35}},
 {id:"artefacto_talisman_viento",name:"🌬️ Talismán del Viento",desc:"Héroe +2 movimiento",price:175,slot:"amuleto",efectos:{heroMv:2}},
 {id:"artefacto_estandarte_victoria",name:"🎖️ Estandarte de Victoria",desc:"+3 moral: tus tropas repiten turno mucho más a menudo",price:220,slot:"estandarte",efectos:{moral:3}},
 {id:"artefacto_amuleto_trebol",name:"🍀 Amuleto del Trébol",desc:"+3 suerte: muchos más golpes de daño doble",price:220,meta:true,slot:"amuleto",efectos:{suerte:3}},
 // Con la llegada de las ranuras hacen falta rivales por ranura, o elegir no
 // seria elegir nada.
 {id:"artefacto_espada_alba",name:"🗡️ Espada del Alba",desc:"Héroe +7 ataque",price:200,slot:"arma",efectos:{heroAtk:7}},
 {id:"artefacto_maza_runica",name:"🔨 Maza Rúnica",desc:"Héroe +5 ataque y tus tropas +2",price:265,slot:"arma",efectos:{heroAtk:5,allAtk:2}},
 {id:"artefacto_coraza_escamas",name:"🐉 Coraza de Escamas",desc:"Héroe +5 defensa y recupera 5 vida tras cada combate",price:235,slot:"armadura",efectos:{heroDef:5,heal:5}},
 {id:"artefacto_yelmo_comandante",name:"👑 Yelmo del Comandante",desc:"+2 moral y tus tropas +2 defensa",price:210,slot:"casco",efectos:{moral:2,allDef:2}},
 {id:"artefacto_diadema_sabio",name:"🧠 Diadema del Sabio",desc:"+4 Poder mágico",price:225,slot:"casco",efectos:{poder:4}},
 {id:"artefacto_anillo_hierro",name:"💍 Anillo de Hierro",desc:"Tus tropas +4 defensa",price:200,slot:"anillo",efectos:{allDef:4}},
 {id:"artefacto_anillo_arcano",name:"🔮 Anillo Arcano",desc:"+4 Conocimiento: más maná",price:220,slot:"anillo",efectos:{conocimiento:4}},
 {id:"artefacto_estandarte_manada",name:"🐺 Estandarte de la Manada",desc:"Tus tropas +5 ataque, pero −1 moral",price:235,slot:"estandarte",efectos:{allAtk:5,moral:-1}}
];
