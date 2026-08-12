// Realmcrawl — datos: unidades, mejoras, heroes y ofertas de tienda.
// Aqui se ajusta el balance; la logica vive en los otros modulos.

// --- Facciones --------------------------------------------------------------
// Una run se juega entera con una sola faccion: la clase del heroe la fija y
// solo se recluta de ella (GDD). Las ocho estan declaradas para fijar los ids;
// `contenido:false` marca las que todavia no tienen unidades escritas.
const FACCIONES={
 prov:{name:"Compañía Libre",icon:"🏳️",color:"#9aa5b1",contenido:true},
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
// Las filas "prov" son el contenido provisional del prototipo y se sustituyen
// enteras cuando entren las facciones reales (Fase 3).
// precio y lote: cuanto cuesta reclutar y cuantas vienen de golpe. Sin precio,
// la unidad no se recluta en la tienda (las mejoradas solo se consiguen
// mejorando, y las neutrales no se compran).
const UNIDADES=[
 {id:"unidad_prov_1",faccion:"prov",nivel:1,hp:18,atk:5,def:3,mv:3,rarity:"Común",precio:90,lote:5,mejora:"unidad_prov_1_mej",precioMejora:150},
 {id:"unidad_prov_2",faccion:"prov",nivel:2,hp:11,atk:6,def:1,mv:3,ranged:true,rarity:"Común",precio:100,lote:6,mejora:"unidad_prov_2_mej",precioMejora:150},
 {id:"unidad_prov_3",faccion:"prov",nivel:3,hp:10,atk:7,def:1,mv:5,rarity:"Poco Común",precio:140,lote:6,mejora:"unidad_prov_3_mej",precioMejora:220,hab:{dobleAtaque:true,alGolpear:{efecto:"ralentiza",rondas:1,valor:2}}},
 {id:"unidad_prov_4",faccion:"prov",nivel:4,hp:28,atk:9,def:5,mv:4,rarity:"Poco Común",precio:200,lote:3,mejora:"unidad_prov_4_mej",precioMejora:240},
 {id:"unidad_prov_5",faccion:"prov",nivel:5,hp:10,atk:10,def:2,mv:3,ranged:true,rarity:"Raro",precio:220,lote:3,mejora:"unidad_prov_5_mej",precioMejora:300},
 {id:"unidad_prov_1_mej",faccion:"prov",nivel:1,mejorada:true,hp:26,atk:7,def:5,mv:3,rarity:"Raro"},
 {id:"unidad_prov_2_mej",faccion:"prov",nivel:2,mejorada:true,hp:15,atk:9,def:2,mv:3,ranged:true,rarity:"Raro"},
 {id:"unidad_prov_3_mej",faccion:"prov",nivel:3,mejorada:true,hp:17,atk:11,def:2,mv:6,rarity:"Épico",hab:{dobleAtaque:true,alGolpear:{efecto:"ralentiza",rondas:1,valor:2}}},
 {id:"unidad_prov_4_mej",faccion:"prov",nivel:4,mejorada:true,hp:38,atk:12,def:7,mv:4,rarity:"Épico",hab:{sinRespuesta:true}},
 {id:"unidad_prov_5_mej",faccion:"prov",nivel:5,mejorada:true,hp:16,atk:15,def:3,mv:3,ranged:true,rarity:"Legendario",hab:{area:true}},

 // --- Castillo: el reino de Arn. Equilibrada y resistente (GDD) -------------
 // Siete niveles con su version mejorada. Infanteria dura, tiradores,
 // voladores y caballeria de carga.
 {id:"unidad_castillo_1",faccion:"castillo",nivel:1,hp:11,atk:4,def:5,mv:3,rarity:"Común",precio:70,lote:8,mejora:"unidad_castillo_1_mej",precioMejora:110},
 {id:"unidad_castillo_2",faccion:"castillo",nivel:2,hp:10,atk:6,def:3,mv:3,ranged:true,rarity:"Común",precio:110,lote:6,mejora:"unidad_castillo_2_mej",precioMejora:150},
 {id:"unidad_castillo_3",faccion:"castillo",nivel:3,hp:25,atk:8,def:8,mv:6,rarity:"Poco Común",precio:190,lote:4,mejora:"unidad_castillo_3_mej",precioMejora:220,hab:{vuelo:true}},
 {id:"unidad_castillo_4",faccion:"castillo",nivel:4,hp:35,atk:10,def:9,mv:4,rarity:"Poco Común",precio:250,lote:3,mejora:"unidad_castillo_4_mej",precioMejora:260},
 {id:"unidad_castillo_5",faccion:"castillo",nivel:5,hp:30,atk:12,def:7,mv:4,ranged:true,rarity:"Raro",precio:320,lote:3,mejora:"unidad_castillo_5_mej",precioMejora:300},
 {id:"unidad_castillo_6",faccion:"castillo",nivel:6,hp:100,atk:15,def:15,mv:7,rarity:"Épico",precio:520,lote:2,mejora:"unidad_castillo_6_mej",precioMejora:420,hab:{sinRespuesta:true}},
 {id:"unidad_castillo_7",faccion:"castillo",nivel:7,hp:180,atk:20,def:20,mv:6,rarity:"Legendario",precio:900,lote:1,mejora:"unidad_castillo_7_mej",precioMejora:700,hab:{vuelo:true}},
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
 {id:"unidad_necropolis_1",faccion:"necropolis",nivel:1,hp:9,atk:4,def:4,mv:3,rarity:"Común",precio:60,lote:10,mejora:"unidad_necropolis_1_mej",precioMejora:100,hab:{sinMoral:true}},
 {id:"unidad_necropolis_2",faccion:"necropolis",nivel:2,hp:20,atk:6,def:5,mv:3,rarity:"Común",precio:100,lote:6,mejora:"unidad_necropolis_2_mej",precioMejora:140,hab:{sinMoral:true}},
 {id:"unidad_necropolis_3",faccion:"necropolis",nivel:3,hp:19,atk:7,def:7,mv:5,rarity:"Poco Común",precio:170,lote:4,mejora:"unidad_necropolis_3_mej",precioMejora:200,hab:{sinMoral:true,vuelo:true}},
 {id:"unidad_necropolis_4",faccion:"necropolis",nivel:4,hp:32,atk:11,def:9,mv:6,rarity:"Poco Común",precio:270,lote:3,mejora:"unidad_necropolis_4_mej",precioMejora:280,hab:{sinMoral:true,drenaje:50}},
 {id:"unidad_necropolis_5",faccion:"necropolis",nivel:5,hp:28,atk:13,def:10,mv:4,ranged:true,rarity:"Raro",precio:240,lote:4,mejora:"unidad_necropolis_5_mej",precioMejora:320,hab:{sinMoral:true}},
 {id:"unidad_necropolis_6",faccion:"necropolis",nivel:6,hp:95,atk:16,def:16,mv:7,rarity:"Épico",precio:540,lote:2,mejora:"unidad_necropolis_6_mej",precioMejora:440,hab:{sinMoral:true,sinRespuesta:true}},
 {id:"unidad_necropolis_7",faccion:"necropolis",nivel:7,hp:150,atk:19,def:17,mv:7,rarity:"Legendario",precio:820,lote:1,mejora:"unidad_necropolis_7_mej",precioMejora:650,hab:{sinMoral:true,vuelo:true}},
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
 {id:"unidad_fortaleza_1",faccion:"fortaleza",nivel:1,hp:10,atk:6,def:2,mv:4,rarity:"Común",precio:65,lote:9,mejora:"unidad_fortaleza_1_mej",precioMejora:100},
 {id:"unidad_fortaleza_2",faccion:"fortaleza",nivel:2,hp:16,atk:8,def:3,mv:6,rarity:"Común",precio:120,lote:6,mejora:"unidad_fortaleza_2_mej",precioMejora:160,hab:{dobleAtaque:true}},
 {id:"unidad_fortaleza_3",faccion:"fortaleza",nivel:3,hp:18,atk:9,def:4,mv:3,ranged:true,rarity:"Poco Común",precio:180,lote:5,mejora:"unidad_fortaleza_3_mej",precioMejora:200},
 {id:"unidad_fortaleza_4",faccion:"fortaleza",nivel:4,hp:45,atk:12,def:6,mv:4,rarity:"Poco Común",precio:280,lote:3,mejora:"unidad_fortaleza_4_mej",precioMejora:260,moral:1},
 {id:"unidad_fortaleza_5",faccion:"fortaleza",nivel:5,hp:38,atk:14,def:8,mv:7,rarity:"Raro",precio:330,lote:3,mejora:"unidad_fortaleza_5_mej",precioMejora:300,hab:{vuelo:true}},
 {id:"unidad_fortaleza_6",faccion:"fortaleza",nivel:6,hp:80,atk:18,def:12,mv:6,ranged:true,rarity:"Épico",precio:500,lote:2,mejora:"unidad_fortaleza_6_mej",precioMejora:400,hab:{area:true}},
 {id:"unidad_fortaleza_7",faccion:"fortaleza",nivel:7,hp:160,atk:25,def:15,mv:6,rarity:"Legendario",precio:850,lote:1,mejora:"unidad_fortaleza_7_mej",precioMejora:680,moral:1},
 {id:"unidad_fortaleza_1_mej",faccion:"fortaleza",nivel:1,mejorada:true,hp:12,atk:7,def:3,mv:5,rarity:"Poco Común"},
 {id:"unidad_fortaleza_2_mej",faccion:"fortaleza",nivel:2,mejorada:true,hp:18,atk:10,def:3,mv:8,rarity:"Raro",hab:{dobleAtaque:true,sinRespuesta:true}},
 {id:"unidad_fortaleza_3_mej",faccion:"fortaleza",nivel:3,mejorada:true,hp:20,atk:11,def:5,mv:4,ranged:true,rarity:"Raro"},
 {id:"unidad_fortaleza_4_mej",faccion:"fortaleza",nivel:4,mejorada:true,hp:50,atk:14,def:7,mv:5,rarity:"Épico",moral:2},
 {id:"unidad_fortaleza_5_mej",faccion:"fortaleza",nivel:5,mejorada:true,hp:42,atk:16,def:9,mv:9,rarity:"Épico",hab:{vuelo:true,alGolpear:{efecto:"aturde",rondas:1,valor:1}}},
 {id:"unidad_fortaleza_6_mej",faccion:"fortaleza",nivel:6,mejorada:true,hp:90,atk:21,def:13,mv:7,ranged:true,rarity:"Legendario",hab:{area:true}},
 {id:"unidad_fortaleza_7_mej",faccion:"fortaleza",nivel:7,mejorada:true,hp:190,atk:29,def:17,mv:7,rarity:"Ancestral",moral:2,hab:{dobleAtaque:true}},


 // --- Bastion: la Espesura de Nael. Tiradores y velocidad (GDD) ------------
 // Se mueve antes que nadie y dispara pronto; aguanta menos que Castillo.
 {id:"unidad_bastion_1",faccion:"bastion",nivel:1,hp:10,atk:5,def:3,mv:6,rarity:"Común",precio:70,lote:8,mejora:"unidad_bastion_1_mej",precioMejora:110},
 {id:"unidad_bastion_2",faccion:"bastion",nivel:2,hp:20,atk:6,def:7,mv:3,rarity:"Común",precio:110,lote:5,mejora:"unidad_bastion_2_mej",precioMejora:150},
 {id:"unidad_bastion_3",faccion:"bastion",nivel:3,hp:15,atk:9,def:5,mv:6,ranged:true,rarity:"Poco Común",precio:150,lote:6,mejora:"unidad_bastion_3_mej",precioMejora:210},
 {id:"unidad_bastion_4",faccion:"bastion",nivel:4,hp:30,atk:11,def:8,mv:8,rarity:"Poco Común",precio:260,lote:3,mejora:"unidad_bastion_4_mej",precioMejora:250,hab:{vuelo:true}},
 {id:"unidad_bastion_5",faccion:"bastion",nivel:5,hp:55,atk:12,def:12,mv:3,rarity:"Raro",precio:330,lote:2,mejora:"unidad_bastion_5_mej",precioMejora:300,hab:{alGolpear:{efecto:"ralentiza",rondas:2,valor:2}}},
 {id:"unidad_bastion_6",faccion:"bastion",nivel:6,hp:90,atk:15,def:14,mv:8,rarity:"Épico",precio:510,lote:2,mejora:"unidad_bastion_6_mej",precioMejora:410,hab:{sinRespuesta:true}},
 {id:"unidad_bastion_7",faccion:"bastion",nivel:7,hp:170,atk:21,def:19,mv:8,rarity:"Legendario",precio:880,lote:1,mejora:"unidad_bastion_7_mej",precioMejora:690,hab:{vuelo:true}},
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
 {id:"unidad_torre_1",faccion:"torre",nivel:1,hp:8,atk:4,def:3,mv:4,rarity:"Común",precio:80,lote:7,mejora:"unidad_torre_1_mej",precioMejora:120},
 {id:"unidad_torre_2",faccion:"torre",nivel:2,hp:16,atk:6,def:8,mv:6,rarity:"Común",precio:130,lote:5,mejora:"unidad_torre_2_mej",precioMejora:170,hab:{vuelo:true}},
 {id:"unidad_torre_3",faccion:"torre",nivel:3,hp:30,atk:7,def:10,mv:3,rarity:"Poco Común",precio:210,lote:4,mejora:"unidad_torre_3_mej",precioMejora:230},
 {id:"unidad_torre_4",faccion:"torre",nivel:4,hp:22,atk:12,def:7,mv:4,ranged:true,rarity:"Poco Común",precio:290,lote:4,mejora:"unidad_torre_4_mej",precioMejora:270},
 {id:"unidad_torre_5",faccion:"torre",nivel:5,hp:40,atk:14,def:10,mv:7,rarity:"Raro",precio:380,lote:3,mejora:"unidad_torre_5_mej",precioMejora:330,hab:{vuelo:true}},
 {id:"unidad_torre_6",faccion:"torre",nivel:6,hp:85,atk:17,def:14,mv:6,rarity:"Épico",precio:560,lote:2,mejora:"unidad_torre_6_mej",precioMejora:450,hab:{sinRespuesta:true}},
 {id:"unidad_torre_7",faccion:"torre",nivel:7,hp:190,atk:23,def:21,mv:6,ranged:true,rarity:"Legendario",precio:1000,lote:1,mejora:"unidad_torre_7_mej",precioMejora:760},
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
 {id:"unidad_mazmorra_1",faccion:"mazmorra",nivel:1,hp:9,atk:6,def:2,mv:4,rarity:"Común",precio:70,lote:9,mejora:"unidad_mazmorra_1_mej",precioMejora:110},
 {id:"unidad_mazmorra_2",faccion:"mazmorra",nivel:2,hp:14,atk:8,def:3,mv:7,rarity:"Común",precio:120,lote:6,mejora:"unidad_mazmorra_2_mej",precioMejora:160,hab:{vuelo:true}},
 {id:"unidad_mazmorra_3",faccion:"mazmorra",nivel:3,hp:22,atk:9,def:6,mv:4,ranged:true,rarity:"Poco Común",precio:180,lote:5,mejora:"unidad_mazmorra_3_mej",precioMejora:210},
 {id:"unidad_mazmorra_4",faccion:"mazmorra",nivel:4,hp:35,atk:11,def:8,mv:5,ranged:true,rarity:"Poco Común",precio:280,lote:3,mejora:"unidad_mazmorra_4_mej",precioMejora:270,hab:{alGolpear:{efecto:"ralentiza",rondas:2,valor:2}}},
 {id:"unidad_mazmorra_5",faccion:"mazmorra",nivel:5,hp:50,atk:14,def:12,mv:6,rarity:"Raro",precio:360,lote:3,mejora:"unidad_mazmorra_5_mej",precioMejora:320,moral:1},
 {id:"unidad_mazmorra_6",faccion:"mazmorra",nivel:6,hp:80,atk:18,def:13,mv:9,rarity:"Épico",precio:530,lote:2,mejora:"unidad_mazmorra_6_mej",precioMejora:430,hab:{vuelo:true,alGolpear:{efecto:"veneno",rondas:2,valor:6}}},
 {id:"unidad_mazmorra_7",faccion:"mazmorra",nivel:7,hp:175,atk:24,def:18,mv:8,rarity:"Legendario",precio:950,lote:1,mejora:"unidad_mazmorra_7_mej",precioMejora:720,hab:{vuelo:true}},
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
 {id:"unidad_inferno_1",faccion:"inferno",nivel:1,hp:8,atk:5,def:3,mv:5,rarity:"Común",precio:65,lote:9,mejora:"unidad_inferno_1_mej",precioMejora:100},
 {id:"unidad_inferno_2",faccion:"inferno",nivel:2,hp:15,atk:8,def:4,mv:4,ranged:true,rarity:"Común",precio:130,lote:5,mejora:"unidad_inferno_2_mej",precioMejora:170},
 {id:"unidad_inferno_3",faccion:"inferno",nivel:3,hp:22,atk:9,def:5,mv:8,rarity:"Poco Común",precio:190,lote:4,mejora:"unidad_inferno_3_mej",precioMejora:210,hab:{area:true}},
 {id:"unidad_inferno_4",faccion:"inferno",nivel:4,hp:38,atk:11,def:9,mv:5,rarity:"Poco Común",precio:270,lote:3,mejora:"unidad_inferno_4_mej",precioMejora:260},
 {id:"unidad_inferno_5",faccion:"inferno",nivel:5,hp:48,atk:14,def:11,mv:6,rarity:"Raro",precio:350,lote:3,mejora:"unidad_inferno_5_mej",precioMejora:310,hab:{alGolpear:{efecto:"debilita",rondas:2,valor:2}}},
 {id:"unidad_inferno_6",faccion:"inferno",nivel:6,hp:75,atk:18,def:12,mv:9,rarity:"Épico",precio:520,lote:2,mejora:"unidad_inferno_6_mej",precioMejora:420,hab:{vuelo:true}},
 {id:"unidad_inferno_7",faccion:"inferno",nivel:7,hp:165,atk:25,def:20,mv:9,rarity:"Legendario",precio:960,lote:1,mejora:"unidad_inferno_7_mej",precioMejora:730,hab:{vuelo:true,sinRespuesta:true}},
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
 {id:"unidad_ciudadela_2",faccion:"ciudadela",nivel:2,hp:14,atk:6,def:5,mv:3,ranged:true,rarity:"Común",precio:120,lote:6,mejora:"unidad_ciudadela_2_mej",precioMejora:160,hab:{alGolpear:{efecto:"veneno",rondas:2,valor:4}}},
 {id:"unidad_ciudadela_3",faccion:"ciudadela",nivel:3,hp:28,atk:8,def:9,mv:4,rarity:"Poco Común",precio:190,lote:4,mejora:"unidad_ciudadela_3_mej",precioMejora:220,hab:{alGolpear:{efecto:"ralentiza",rondas:2,valor:2}}},
 {id:"unidad_ciudadela_4",faccion:"ciudadela",nivel:4,hp:45,atk:10,def:12,mv:4,rarity:"Poco Común",precio:270,lote:3,mejora:"unidad_ciudadela_4_mej",precioMejora:260,hab:{alGolpear:{efecto:"veneno",rondas:3,valor:6}}},
 {id:"unidad_ciudadela_5",faccion:"ciudadela",nivel:5,hp:60,atk:13,def:14,mv:5,rarity:"Raro",precio:350,lote:2,mejora:"unidad_ciudadela_5_mej",precioMejora:310,hab:{alGolpear:{efecto:"debilita",rondas:2,valor:3}}},
 {id:"unidad_ciudadela_6",faccion:"ciudadela",nivel:6,hp:95,atk:16,def:17,mv:5,rarity:"Épico",precio:510,lote:2,mejora:"unidad_ciudadela_6_mej",precioMejora:410,hab:{sinRespuesta:true}},
 {id:"unidad_ciudadela_7",faccion:"ciudadela",nivel:7,hp:200,atk:20,def:22,mv:5,rarity:"Legendario",precio:900,lote:1,mejora:"unidad_ciudadela_7_mej",precioMejora:700,hab:{area:true}},
 {id:"unidad_ciudadela_1_mej",faccion:"ciudadela",nivel:1,mejorada:true,hp:14,atk:5,def:7,mv:4,rarity:"Poco Común"},
 {id:"unidad_ciudadela_2_mej",faccion:"ciudadela",nivel:2,mejorada:true,hp:16,atk:7,def:6,mv:4,ranged:true,rarity:"Raro",hab:{alGolpear:{efecto:"veneno",rondas:3,valor:6}}},
 {id:"unidad_ciudadela_3_mej",faccion:"ciudadela",nivel:3,mejorada:true,hp:32,atk:10,def:11,mv:5,rarity:"Raro",hab:{alGolpear:{efecto:"aturde",rondas:1,valor:1}}},
 {id:"unidad_ciudadela_4_mej",faccion:"ciudadela",nivel:4,mejorada:true,hp:52,atk:12,def:14,mv:5,rarity:"Épico",hab:{alGolpear:{efecto:"veneno",rondas:3,valor:9}}},
 {id:"unidad_ciudadela_5_mej",faccion:"ciudadela",nivel:5,mejorada:true,hp:70,atk:15,def:16,mv:6,rarity:"Épico",hab:{alGolpear:{efecto:"debilita",rondas:3,valor:4}}},
 {id:"unidad_ciudadela_6_mej",faccion:"ciudadela",nivel:6,mejorada:true,hp:110,atk:18,def:19,mv:6,rarity:"Legendario",hab:{sinRespuesta:true,drenaje:40}},
 {id:"unidad_ciudadela_7_mej",faccion:"ciudadela",nivel:7,mejorada:true,hp:235,atk:23,def:25,mv:6,rarity:"Ancestral",hab:{area:true,alGolpear:{efecto:"veneno",rondas:3,valor:10}}},

 {id:"unidad_neutral_1",faccion:"neutral",nivel:1,hp:12,atk:4,def:1,mv:3,hab:{alGolpear:{efecto:"veneno",rondas:3,valor:8}}},
 {id:"unidad_neutral_2",faccion:"neutral",nivel:2,hp:35,atk:8,def:5,mv:2},
 {id:"unidad_neutral_3",faccion:"neutral",nivel:3,hp:15,atk:5,def:2,mv:3,hab:{drenaje:50,sinMoral:true}}
];

// --- Nombres visibles -------------------------------------------------------
// La unica tabla que hay que tocar para renombrar o traducir el juego.
const NOMBRES={
 hero:{name:"Héroe",icon:"🧙"},
 unidad_prov_1:{name:"Soldados",icon:"⚔️"},
 unidad_prov_2:{name:"Arqueros",icon:"🏹"},
 unidad_prov_3:{name:"Lobos",icon:"🐺"},
 unidad_prov_4:{name:"Caballeros",icon:"🐎"},
 unidad_prov_5:{name:"Magos",icon:"🔮"},
 unidad_prov_1_mej:{name:"Soldados Veteranos",icon:"🛡️"},
 unidad_prov_2_mej:{name:"Arqueros de Élite",icon:"🎯"},
 unidad_prov_3_mej:{name:"Lobos Alfa",icon:"🐺"},
 unidad_prov_4_mej:{name:"Caballeros Reales",icon:"🐎"},
 unidad_prov_5_mej:{name:"Archimagos",icon:"🔮"},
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
 unidad_neutral_3:{name:"No muertos",icon:"💀"}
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
 {faccion:"castillo",n:"Sir Aldemar",cls:"Caballero",startArmy:[["unidad_castillo_1",10],["unidad_castillo_2",6]],ic:"🏰",hp:88,atk:9,def:6,mv:4,pt:"Ejército: +2 ataque y +1 defensa.",color:"#e8bd55",quote:"Arn no cayó ayer. Tampoco caerá hoy.",apply:()=>{buffAllAtk(2);buffAllDef(1)}},
 {faccion:"castillo",n:"Hermana Veyla",cls:"Clériga",startArmy:[["unidad_castillo_1",9],["unidad_castillo_2",6]],ic:"📿",hp:75,atk:6,def:5,mv:4,pt:"+1 moral y el héroe cura 8 HP tras cada victoria.",color:"#f0d98c",quote:"El Alba no llega para todos, pero llega.",apply:()=>{buffMoral(1);buffVitality(8)}},

 // --- Necropolis: reanima parte de las bajas del enemigo tras cada victoria --
 {faccion:"necropolis",n:"Lord Karv",cls:"Caballero de la Muerte",startArmy:[["unidad_necropolis_1",15],["unidad_necropolis_2",5],["unidad_necropolis_5",2]],ic:"🐴",hp:84,atk:9,def:6,mv:4,reanima:15,pt:"Reanima el 15% de las bajas enemigas y el ejército gana +1 ataque.",color:"#8a3b6b",quote:"Los míos no descansan. Yo tampoco.",apply:()=>buffAllAtk(1)},
 {faccion:"necropolis",n:"Nerath",cls:"Nigromante",startArmy:[["unidad_necropolis_1",13],["unidad_necropolis_2",4],["unidad_necropolis_5",2]],ic:"💀",hp:66,atk:7,def:4,mv:4,reanima:30,pt:"Reanima el 30% de las bajas enemigas.",color:"#8a3b6b",quote:"Cada batalla me deja más ejército del que traía.",apply:null},

 // --- Ciudadela: aguantar mientras el veneno trabaja ------------------------
 {faccion:"ciudadela",n:"Zoltak",cls:"Bestiario",startArmy:[["unidad_ciudadela_1",10],["unidad_ciudadela_2",5]],ic:"⚒️",hp:90,atk:8,def:8,mv:4,pt:"Ejército: +2 defensa. El héroe refleja 15% del daño recibido.",color:"#7d8fa6",quote:"El pantano no corre. El pantano espera.",apply:()=>{buffAllDef(2);buffThorns(15)}},
 {faccion:"ciudadela",n:"Mura",cls:"Bruja",startArmy:[["unidad_ciudadela_1",9],["unidad_ciudadela_2",5]],ic:"🧪",hp:72,atk:7,def:6,mv:4,libro:true,pt:"Empiezas con el libro y el ejército gana +1 defensa.",color:"#7d8fa6",quote:"Todo lo que respira admite una dosis.",apply:()=>buffAllDef(1)},

 // --- Inferno: la unica faccion a la que le sirve perder tropas -------------
 {faccion:"inferno",n:"Grahl",cls:"Demoníaco",startArmy:[["unidad_inferno_1",10],["unidad_inferno_2",4]],ic:"😈",hp:82,atk:11,def:5,mv:5,sacrificio:2,pt:"Cada pila tuya que cae da +2 ataque a las demás.",color:"#d1495b",quote:"Arded todos. Yo iré el último.",apply:null},
 {faccion:"inferno",n:"Sarque",cls:"Hereje",startArmy:[["unidad_inferno_1",9],["unidad_inferno_2",4]],ic:"🕯️",hp:70,atk:8,def:5,mv:4,sacrificio:1,libro:true,pt:"Empiezas con el libro. Cada pila caída da +1 ataque a las demás.",color:"#d1495b",quote:"El Pacto se firma con lo que más duele.",apply:null},

 // --- Mazmorra: ataque puro y control ---------------------------------------
 {faccion:"mazmorra",n:"Vharn",cls:"Señor de la Guerra",startArmy:[["unidad_mazmorra_1",10],["unidad_mazmorra_3",4]],ic:"🕷️",hp:86,atk:11,def:4,mv:4,pt:"Ejército: +2 ataque. 12% de crítico.",color:"#5b4b8a",quote:"Bajo la piedra no hay piedad, solo turnos.",apply:()=>{buffAllAtk(2);buffCrit(12)}},
 {faccion:"mazmorra",n:"Isha de Korth",cls:"Hechicera",startArmy:[["unidad_mazmorra_1",9],["unidad_mazmorra_3",4]],ic:"🔯",hp:68,atk:8,def:4,mv:4,libro:true,pt:"Empiezas con el libro de hechizos y +1 Poder mágico.",color:"#5b4b8a",quote:"La Sima susurra, y yo repito.",apply:()=>{S.buffs.poder++}},

 // --- Torre: la unica faccion que empieza con el libro de hechizos ----------
 {faccion:"torre",n:"Maestre Orin",cls:"Alquimista",startArmy:[["unidad_torre_1",9],["unidad_torre_4",2]],ic:"⚗️",hp:70,atk:7,def:5,mv:4,libro:true,pt:"Empiezas con el libro de hechizos y +1 Conocimiento.",color:"#9b6fd1",quote:"Todo se transmuta. Incluso una derrota.",apply:()=>{S.buffs.conocimiento++}},
 {faccion:"torre",n:"Vessa",cls:"Maga",startArmy:[["unidad_torre_1",8],["unidad_torre_4",2]],ic:"🔮",hp:62,atk:6,def:4,mv:4,libro:true,pt:"Empiezas con el libro de hechizos y +2 Poder mágico.",color:"#9b6fd1",quote:"La Aguja escribe lo que el mundo obedece.",apply:()=>{S.buffs.poder+=2}},

 // --- Bastion: tiradores y velocidad ----------------------------------------
 {faccion:"bastion",n:"Ilya",cls:"Guardabosques",startArmy:[["unidad_bastion_1",10],["unidad_bastion_3",6]],ic:"🏹",hp:75,atk:9,def:4,mv:5,pt:"Arqueros: +2 ataque y 12% de crítico.",color:"#6fae5a",quote:"La Espesura ve antes de que llegues.",apply:()=>{buffArcher(2);buffCrit(12)}},
 {faccion:"bastion",n:"Sylvaine",cls:"Druida",startArmy:[["unidad_bastion_1",9],["unidad_bastion_2",5],["unidad_bastion_3",5]],ic:"🌿",hp:70,atk:7,def:5,mv:5,pt:"+1 Poder mágico y el héroe cura 6 HP tras cada victoria.",color:"#6fae5a",quote:"La savia recuerda cada herida del bosque.",apply:()=>{S.buffs.poder++;buffVitality(6)}},

 // --- Fortaleza: la furia como pasiva ---------------------------------------
 {faccion:"fortaleza",n:"Gorak",cls:"Bárbaro",startArmy:[["unidad_fortaleza_1",10],["unidad_fortaleza_2",4],["unidad_fortaleza_3",4]],ic:"🪓",hp:92,atk:11,def:3,mv:5,pt:"+2 moral: tus tropas repiten turno a menudo.",color:"#d98a3d",quote:"Gorr no reza. Gorr golpea.",apply:()=>buffMoral(2)},
 {faccion:"fortaleza",n:"Ysha",cls:"Chamana",startArmy:[["unidad_fortaleza_1",10],["unidad_fortaleza_3",4]],ic:"🌀",hp:75,atk:8,def:4,mv:4,pt:"+1 moral y +1 Poder mágico.",color:"#d98a3d",quote:"Los espíritus de la estepa gritan conmigo.",apply:()=>{buffMoral(1);S.buffs.poder++}},

 {faccion:"prov",n:"Aldric",cls:"Guerrero de Castillo",startArmy:[["unidad_prov_1",6],["unidad_prov_2",4]],ic:"⚔️",hp:84,atk:8,def:4,mv:4,pt:"Ejército: +2 ataque.",color:"#d1495b",quote:"El honor se defiende con el filo, no con palabras.",apply:()=>buffAllAtk(2)},
 {faccion:"prov",n:"Seraphiel",cls:"Paladín",startArmy:[["unidad_prov_1",7],["unidad_prov_2",5]],ic:"✝️",hp:79,atk:7,def:6,mv:4,pt:"Ejército: +2 defensa.",color:"#f0d98c",quote:"Donde caiga la luz, ahí estaré yo.",apply:()=>buffAllDef(2)},
 {faccion:"prov",n:"Mirena",cls:"Clériga de Guerra",startArmy:[["unidad_prov_1",7],["unidad_prov_2",5]],ic:"🕊️",hp:70,atk:6,def:4,mv:4,pt:"El grupo cura 6 HP del héroe tras cada victoria.",color:"#f0d98c",quote:"Ninguna herida es más fuerte que mi fe.",apply:()=>buffVitality(6)},
 {faccion:"prov",n:"Corwin",cls:"Jinete Grifo",startArmy:[["unidad_prov_1",7],["unidad_prov_2",5]],ic:"🦅",hp:75,atk:8,def:3,mv:6,pt:"Vuelo veloz: gran movimiento natural.",color:"#4fb8ae",quote:"El cielo es solo otro campo de batalla.",apply:null},
 {faccion:"prov",n:"Faelan",cls:"Arquero Élite",startArmy:[["unidad_prov_2",6],["unidad_prov_1",4]],ic:"🏹",hp:62,atk:8,def:2,mv:4,pt:"Arqueros: +2 ataque.",color:"#6fae5a",quote:"Un disparo, un silencio.",apply:()=>buffArcher(2)},
 {faccion:"prov",n:"Bran",cls:"Maestro de Armas",startArmy:[["unidad_prov_1",8],["unidad_prov_2",5]],ic:"🗡️",hp:75,atk:9,def:3,mv:4,pt:"Héroe: +2 ataque.",color:"#d1495b",quote:"He roto más espadas que promesas.",apply:()=>buffHeroAtk(2)},
 {faccion:"prov",n:"Godric",cls:"Templario",startArmy:[["unidad_prov_1",8],["unidad_prov_2",5]],ic:"🛡️",hp:88,atk:7,def:7,mv:3,pt:"Héroe: +3 defensa.",color:"#f0d98c",quote:"Mi escudo no conoce la fatiga.",apply:()=>buffHeroDef(3)},
 {faccion:"prov",n:"Lysandre",cls:"Trovador",startArmy:[["unidad_prov_1",6],["unidad_prov_2",4]],ic:"🎻",hp:66,atk:6,def:3,mv:5,pt:"Soldados: +2 ataque.",color:"#4fb8ae",quote:"Canto para los vivos, lloro por los caídos.",apply:()=>buffSoldier(2)},
 {faccion:"prov",n:"Yarrow",cls:"Druida",startArmy:[["unidad_prov_1",6],["unidad_prov_2",4]],ic:"🌿",hp:66,atk:6,def:3,mv:4,pt:"El grupo cura 5 HP del héroe tras cada victoria.",color:"#6fae5a",quote:"La tierra recuerda a quien la protege.",apply:()=>buffVitality(5)},
 {faccion:"prov",n:"Thistle",cls:"Arquero Silvano",startArmy:[["unidad_prov_2",6],["unidad_prov_1",4]],ic:"🌲",hp:57,atk:7,def:2,mv:5,pt:"Arqueros: +3 ataque.",color:"#6fae5a",quote:"El bosque nunca falla su blanco.",apply:()=>buffArcher(3)},
 {faccion:"prov",n:"Elowen",cls:"Domadora de Unicornios",startArmy:[["unidad_prov_1",6],["unidad_prov_2",4]],ic:"🦄",hp:70,atk:7,def:4,mv:5,pt:"Ejército: +1 defensa.",color:"#cfe3f0",quote:"La pureza también sabe morder.",apply:()=>buffAllDef(1)},
 {faccion:"prov",n:"Rowan",cls:"Guardabosques",startArmy:[["unidad_prov_2",7],["unidad_prov_1",5]],ic:"🦉",hp:66,atk:8,def:3,mv:5,pt:"14% de probabilidad de golpe crítico.",color:"#6fae5a",quote:"Veo el golpe antes de que exista.",apply:()=>buffCrit(14)},
 {faccion:"prov",n:"Wren",cls:"Sanadora del Bosque",startArmy:[["unidad_prov_1",6],["unidad_prov_2",4]],ic:"🍃",hp:66,atk:5,def:3,mv:4,pt:"El grupo cura 7 HP del héroe tras cada victoria.",color:"#f0d98c",quote:"Cada aliento que doy se lo regalo a otro.",apply:()=>buffVitality(7)},
 {faccion:"prov",n:"Zaltar",cls:"Mago de la Torre",startArmy:[["unidad_prov_5",4],["unidad_prov_2",5]],ic:"🔮",hp:53,atk:10,def:2,mv:4,pt:"+4 daño de fuego fijo por golpe del héroe.",color:"#9b6fd1",quote:"El fuego obedece a quien no le teme.",apply:()=>buffFire(4)},
 {faccion:"prov",n:"Ozmund",cls:"Genio del Saber",startArmy:[["unidad_prov_5",4],["unidad_prov_2",6]],ic:"🧞",hp:57,atk:8,def:2,mv:4,pt:"+28% de experiencia obtenida.",color:"#9b6fd1",quote:"Aprendo de cada batalla, incluso de las que gano.",apply:()=>buffWisdom(28)},
 {faccion:"prov",n:"Petra",cls:"Alquimista",startArmy:[["unidad_prov_5",3],["unidad_prov_2",4]],ic:"⚗️",hp:62,atk:6,def:2,mv:4,pt:"+25% de oro obtenido en victorias.",color:"#d9a53d",quote:"El oro también se destila.",apply:()=>buffGoldFind(25)},
 {faccion:"prov",n:"Tindel",cls:"Relojero Arcano",startArmy:[["unidad_prov_5",3],["unidad_prov_2",5]],ic:"⚙️",hp:62,atk:7,def:3,mv:4,pt:"Precios de la tienda 18% más baratos.",color:"#d9a53d",quote:"Cada segundo tiene un precio, y yo lo negocio.",apply:()=>buffDiscount(18)},
 {faccion:"prov",n:"Malachar",cls:"Nigromante",startArmy:[["unidad_prov_5",4],["unidad_prov_2",5]],ic:"💀",hp:57,atk:6,def:2,mv:4,pt:"Drena 22% del daño causado como vida.",color:"#8a3b6b",quote:"La muerte es solo otro recurso.",apply:()=>buffLifesteal(22)},
 {faccion:"prov",n:"Nyx",cls:"Señora de los Espectros",startArmy:[["unidad_prov_5",3],["unidad_prov_2",5]],ic:"👻",hp:53,atk:7,def:1,mv:5,pt:"14% de probabilidad de esquivar ataques.",color:"#8a3b6b",quote:"No me verás llegar, solo partir.",apply:()=>buffDodge(14)},
 {faccion:"prov",n:"Draven",cls:"Vampiro",startArmy:[["unidad_prov_5",4],["unidad_prov_2",6]],ic:"🧛",hp:66,atk:8,def:3,mv:4,pt:"Drena 28% del daño causado como vida.",color:"#8a3b6b",quote:"Tu fuerza será mi próxima comida.",apply:()=>buffLifesteal(28)},
 {faccion:"prov",n:"Voss",cls:"Liche",startArmy:[["unidad_prov_5",3],["unidad_prov_2",5]],ic:"☠️",hp:57,atk:9,def:2,mv:3,pt:"+3 daño frío fijo por golpe del héroe.",color:"#8a3b6b",quote:"He olvidado el miedo hace siglos.",apply:()=>buffFire(3)},
 {faccion:"prov",n:"Kessia",cls:"Bruja del Abismo",startArmy:[["unidad_prov_5",4],["unidad_prov_2",5]],ic:"🕯️",hp:57,atk:9,def:2,mv:4,pt:"+4 daño de fuego fijo por golpe del héroe.",color:"#9b6fd1",quote:"El abismo también sabe sonreír.",apply:()=>buffFire(4)},
 {faccion:"prov",n:"Harwin",cls:"Inquisidor",startArmy:[["unidad_prov_5",4],["unidad_prov_2",5]],ic:"⛓️",hp:70,atk:8,def:4,mv:4,pt:"+5 daño extra contra No Muertos.",color:"#d1495b",quote:"Ningún muerto vuelve a mentirme dos veces.",apply:()=>buffUndead(5)},
 {faccion:"prov",n:"Torvald",cls:"Cazador de Trolls",startArmy:[["unidad_prov_2",7],["unidad_prov_1",5]],ic:"🔱",hp:75,atk:8,def:3,mv:4,pt:"+4 daño extra contra bestias.",color:"#6fae5a",quote:"Las bestias grandes caen más fuerte.",apply:()=>buffBeast(4)},
 {faccion:"prov",n:"Morwenna",cls:"Hechicera Oscura",startArmy:[["unidad_prov_5",4],["unidad_prov_2",6]],ic:"🌑",hp:53,atk:9,def:2,mv:4,pt:"16% de probabilidad de golpe crítico.",color:"#9b6fd1",quote:"La suerte es solo magia sin nombre.",apply:()=>buffCrit(16)},
 {faccion:"prov",n:"Kaida",cls:"Asesina",startArmy:[["unidad_prov_2",10],["unidad_prov_1",7]],ic:"🥷",hp:57,atk:9,def:2,mv:6,pt:"17% de probabilidad de golpe crítico.",color:"#4fb8ae",quote:"Ya estás muerto, solo que aún no lo sabes.",apply:()=>buffCrit(17)},
 {faccion:"prov",n:"Brenna",cls:"Domadora de Minotauros",startArmy:[["unidad_prov_1",8],["unidad_prov_2",5]],ic:"🐂",hp:79,atk:8,def:4,mv:3,pt:"Ejército: +2 ataque.",color:"#d98a3d",quote:"Mando a quienes nadie más se atreve a mirar.",apply:()=>buffAllAtk(2)},
 {faccion:"prov",n:"Ragnar",cls:"Bárbaro",startArmy:[["unidad_prov_1",9],["unidad_prov_2",6]],ic:"🪓",hp:88,atk:9,def:3,mv:4,pt:"Héroe: +3 ataque.",color:"#d1495b",quote:"Grito primero, pregunto después.",apply:()=>buffHeroAtk(3)},
 {faccion:"prov",n:"Aska",cls:"Chamana del Clan",startArmy:[["unidad_prov_5",3],["unidad_prov_2",5]],ic:"🌀",hp:66,atk:6,def:3,mv:4,pt:"El grupo cura 6 HP del héroe tras cada victoria.",color:"#d98a3d",quote:"Los espíritus del clan pelean conmigo.",apply:()=>buffVitality(6)},
 {faccion:"prov",n:"Ulfric",cls:"Berserker",startArmy:[["unidad_prov_1",10],["unidad_prov_2",7]],ic:"😡",hp:79,atk:10,def:1,mv:5,pt:"16% de probabilidad de golpe crítico.",color:"#d1495b",quote:"El dolor es solo otra forma de furia.",apply:()=>buffCrit(16)},
 {faccion:"prov",n:"Doran",cls:"Guardián Pétreo",startArmy:[["unidad_prov_1",9],["unidad_prov_2",6]],ic:"🗿",hp:97,atk:6,def:7,mv:3,pt:"Refleja 18% del daño recibido al atacante.",color:"#7d8fa6",quote:"Ni el tiempo me ha movido de mi sitio.",apply:()=>buffThorns(18)},
 {faccion:"prov",n:"Sable",cls:"Domadora de Serpientes",startArmy:[["unidad_prov_1",6],["unidad_prov_2",4]],ic:"🐍",hp:66,atk:7,def:4,mv:4,pt:"+3 daño extra contra bestias.",color:"#6fae5a",quote:"El veneno también puede ser leal.",apply:()=>buffBeast(3)},
 {faccion:"prov",n:"Rourke",cls:"Corsario",startArmy:[["unidad_prov_1",7],["unidad_prov_2",5]],ic:"🏴‍☠️",hp:70,atk:7,def:3,mv:5,pt:"+22% de oro obtenido en victorias.",color:"#d98a3d",quote:"No hay tesoro que no valga un riesgo.",apply:()=>buffGoldFind(22)},
 {faccion:"prov",n:"Talia",cls:"Navegante",startArmy:[["unidad_prov_2",6],["unidad_prov_1",4]],ic:"🧭",hp:66,atk:6,def:3,mv:6,pt:"Gran movimiento natural.",color:"#4fb8ae",quote:"Conozco caminos que ni el viento recuerda.",apply:null},
 {faccion:"prov",n:"Finch",cls:"Exploradora",startArmy:[["unidad_prov_2",6],["unidad_prov_1",4]],ic:"🥾",hp:66,atk:6,def:3,mv:5,pt:"Precios de la tienda 14% más baratos.",color:"#4fb8ae",quote:"Cada ruina tiene una puerta trasera.",apply:()=>buffDiscount(14)},
 {faccion:"prov",n:"Jorin",cls:"Monje",startArmy:[["unidad_prov_1",6],["unidad_prov_2",4]],ic:"🥋",hp:70,atk:7,def:4,mv:4,pt:"10% de probabilidad de esquivar ataques.",color:"#cfe3f0",quote:"La calma también golpea fuerte.",apply:()=>buffDodge(10)},
 {faccion:"prov",n:"Marcus",cls:"Gladiador",startArmy:[["unidad_prov_1",9],["unidad_prov_2",6]],ic:"🏛️",hp:84,atk:9,def:4,mv:3,pt:"+7 oro por cada unidad enemiga eliminada.",color:"#d1495b",quote:"Vine a que me aplaudan, no a que me lloren.",apply:()=>buffPlunder(7)},
 {faccion:"prov",n:"Sylas",cls:"Cazarrecompensas",startArmy:[["unidad_prov_2",8],["unidad_prov_1",5]],ic:"🎯",hp:62,atk:8,def:2,mv:5,pt:"+9 oro por cada unidad enemiga eliminada.",color:"#4fb8ae",quote:"Tu cabeza ya tiene precio.",apply:()=>buffPlunder(9)},
 {faccion:"prov",n:"Aldwin",cls:"Comandante de Guerra",startArmy:[["unidad_prov_1",10],["unidad_prov_2",7]],ic:"🎖️",hp:75,atk:7,def:4,mv:4,pt:"Ejército: +1 ataque y +1 defensa.",color:"#d1495b",quote:"Un ejército sin orden es solo una multitud asustada.",apply:()=>{buffAllAtk(1);buffAllDef(1)}},
 {faccion:"prov",n:"Kordath",cls:"Señor de la Guerra",startArmy:[["unidad_prov_1",12],["unidad_prov_2",8]],ic:"👑",hp:88,atk:9,def:5,mv:4,pt:"Héroe: +2 ataque y +1 defensa.",color:"#e8bd55",quote:"Los reinos caen, mi nombre permanece.",apply:()=>{buffHeroAtk(2);buffHeroDef(1)}}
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
// Un preset por combate: pilas enemigas con su tipo y numero. Aqui se ajusta la
// curva de dificultad sin tocar el motor.
//
// Calibrado contra el simulador DESPUES de arreglar la IA (que antes avanzaba
// una casilla por turno y regalaba al jugador cuatro rondas de disparo). Con la
// IA moviendose de verdad, los numeros de antes hacian el juego imposible.
// Medido con el simulador: con estas cifras gana el 58% de sus partidas. Con
// las de antes (casi el doble de enemigos) ganaba el 2%, y bajandolas otro 15%
// se sube al 73%: la curva es muy sensible, medir antes de tocar.
const ENCUENTROS=[
 [["unidad_neutral_1",5],["unidad_neutral_1",3]],
 [["unidad_neutral_1",6],["unidad_prov_2",3]],
 [["unidad_neutral_3",5],["unidad_neutral_3",3]],
 [["unidad_neutral_2",2],["unidad_neutral_1",4]],
 [["unidad_neutral_3",7],["unidad_prov_2",3]]
];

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
const ARTIFACT_POOL=[
 {name:"💎 Estandarte de Guerra",desc:"Tus tropas +1 ataque",price:180,fn:()=>{S.buffs.allAtk+=1;S.items.push("Estandarte de Guerra")}},
 {name:"🩸 Reliquia de Sangre",desc:"El héroe recupera 3 vida tras cada combate",price:200,fn:()=>{S.buffs.heal+=3;S.items.push("Reliquia de Sangre")}},
 {name:"🔥 Núcleo Ígneo",desc:"El héroe hace +4 daño",price:230,fn:()=>{S.buffs.fire=true;S.buffs.fireDmg=(S.buffs.fireDmg||0)+4;S.items.push("Núcleo Ígneo")}},
 {name:"🛡️ Armadura Real",desc:"Héroe +3 defensa",price:190,fn:()=>{S.buffs.heroDef+=3;S.items.push("Armadura Real")}},
 {name:"👁️ Anillo del Vidente",desc:"+15% oro en victorias",price:210,fn:()=>{S.heroGoldFind=(S.heroGoldFind||0)+15;S.items.push("Anillo del Vidente")}},
 {name:"🌬️ Talismán del Viento",desc:"Héroe +1 movimiento",price:170,fn:()=>{T.hero.mv+=1;S.hero.mv=T.hero.mv;S.items.push("Talismán del Viento")}},
 {name:"🎖️ Estandarte de Victoria",desc:"+2 moral: tus tropas repiten turno más a menudo",price:220,fn:()=>{buffMoral(2);S.items.push("Estandarte de Victoria")}},
 {name:"🍀 Amuleto del Trébol",desc:"+2 suerte: más golpes de daño doble",price:220,fn:()=>{buffSuerte(2);S.items.push("Amuleto del Trébol")}}
];
