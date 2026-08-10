// Realmcrawl — datos: unidades, mejoras, heroes y ofertas de tienda.
// Aqui se ajusta el balance; la logica vive en los otros modulos.

const T={
 hero:{name:"Héroe",icon:"🧙",hp:70,atk:7,def:3,mv:4},
 soldier:{name:"Soldados",icon:"⚔️",hp:18,atk:5,def:3,mv:3,rarity:"Común"},
 archer:{name:"Arqueros",icon:"🏹",hp:11,atk:6,def:1,mv:3,ranged:true,rarity:"Común"},
 wolf:{name:"Lobos",icon:"🐺",hp:10,atk:7,def:1,mv:5,rarity:"Poco Común"},
 knight:{name:"Caballeros",icon:"🐎",hp:28,atk:9,def:5,mv:4,rarity:"Poco Común"},
 mage:{name:"Magos",icon:"🔮",hp:10,atk:10,def:2,mv:3,ranged:true,rarity:"Raro"},
 veteran:{name:"Soldados Veteranos",icon:"🛡️",hp:26,atk:7,def:5,mv:3,rarity:"Raro"},
 eliteArcher:{name:"Arqueros de Élite",icon:"🎯",hp:15,atk:9,def:2,mv:3,ranged:true,rarity:"Raro"},
 alphaWolf:{name:"Lobos Alfa",icon:"🐺",hp:17,atk:11,def:2,mv:6,rarity:"Épico"},
 royalKnight:{name:"Caballeros Reales",icon:"🐎",hp:38,atk:12,def:7,mv:4,rarity:"Épico"},
 archmage:{name:"Archimagos",icon:"🔮",hp:16,atk:15,def:3,mv:3,ranged:true,rarity:"Legendario"},
 goblin:{name:"Goblins",icon:"👺",hp:12,atk:4,def:1,mv:3},
 ogre:{name:"Ogros",icon:"👹",hp:35,atk:8,def:5,mv:2},
 undead:{name:"No muertos",icon:"💀",hp:15,atk:5,def:2,mv:3}
};
const UNIT_UPGRADES={soldier:{to:"veteran",price:150},archer:{to:"eliteArcher",price:150},wolf:{to:"alphaWolf",price:220},knight:{to:"royalKnight",price:240},mage:{to:"archmage",price:300}};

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

const HEROES=[
 {n:"Aldric",cls:"Guerrero de Castillo",startArmy:[["soldier",6],["archer",4]],ic:"⚔️",hp:84,atk:8,def:4,mv:4,pt:"Ejército: +2 ataque.",color:"#d1495b",quote:"El honor se defiende con el filo, no con palabras.",apply:()=>buffAllAtk(2)},
 {n:"Seraphiel",cls:"Paladín",startArmy:[["soldier",7],["archer",5]],ic:"✝️",hp:79,atk:7,def:6,mv:4,pt:"Ejército: +2 defensa.",color:"#f0d98c",quote:"Donde caiga la luz, ahí estaré yo.",apply:()=>buffAllDef(2)},
 {n:"Mirena",cls:"Clériga de Guerra",startArmy:[["soldier",7],["archer",5]],ic:"🕊️",hp:70,atk:6,def:4,mv:4,pt:"El grupo cura 6 HP del héroe tras cada victoria.",color:"#f0d98c",quote:"Ninguna herida es más fuerte que mi fe.",apply:()=>buffVitality(6)},
 {n:"Corwin",cls:"Jinete Grifo",startArmy:[["soldier",7],["archer",5]],ic:"🦅",hp:75,atk:8,def:3,mv:6,pt:"Vuelo veloz: gran movimiento natural.",color:"#4fb8ae",quote:"El cielo es solo otro campo de batalla.",apply:null},
 {n:"Faelan",cls:"Arquero Élite",startArmy:[["archer",6],["soldier",4]],ic:"🏹",hp:62,atk:8,def:2,mv:4,pt:"Arqueros: +2 ataque.",color:"#6fae5a",quote:"Un disparo, un silencio.",apply:()=>buffArcher(2)},
 {n:"Bran",cls:"Maestro de Armas",startArmy:[["soldier",8],["archer",5]],ic:"🗡️",hp:75,atk:9,def:3,mv:4,pt:"Héroe: +2 ataque.",color:"#d1495b",quote:"He roto más espadas que promesas.",apply:()=>buffHeroAtk(2)},
 {n:"Godric",cls:"Templario",startArmy:[["soldier",8],["archer",5]],ic:"🛡️",hp:88,atk:7,def:7,mv:3,pt:"Héroe: +3 defensa.",color:"#f0d98c",quote:"Mi escudo no conoce la fatiga.",apply:()=>buffHeroDef(3)},
 {n:"Lysandre",cls:"Trovador",startArmy:[["soldier",6],["archer",4]],ic:"🎻",hp:66,atk:6,def:3,mv:5,pt:"Soldados: +2 ataque.",color:"#4fb8ae",quote:"Canto para los vivos, lloro por los caídos.",apply:()=>buffSoldier(2)},
 {n:"Yarrow",cls:"Druida",startArmy:[["soldier",6],["archer",4]],ic:"🌿",hp:66,atk:6,def:3,mv:4,pt:"El grupo cura 5 HP del héroe tras cada victoria.",color:"#6fae5a",quote:"La tierra recuerda a quien la protege.",apply:()=>buffVitality(5)},
 {n:"Thistle",cls:"Arquero Silvano",startArmy:[["archer",6],["soldier",4]],ic:"🌲",hp:57,atk:7,def:2,mv:5,pt:"Arqueros: +3 ataque.",color:"#6fae5a",quote:"El bosque nunca falla su blanco.",apply:()=>buffArcher(3)},
 {n:"Elowen",cls:"Domadora de Unicornios",startArmy:[["soldier",6],["archer",4]],ic:"🦄",hp:70,atk:7,def:4,mv:5,pt:"Ejército: +1 defensa.",color:"#cfe3f0",quote:"La pureza también sabe morder.",apply:()=>buffAllDef(1)},
 {n:"Rowan",cls:"Guardabosques",startArmy:[["archer",7],["soldier",5]],ic:"🦉",hp:66,atk:8,def:3,mv:5,pt:"14% de probabilidad de golpe crítico.",color:"#6fae5a",quote:"Veo el golpe antes de que exista.",apply:()=>buffCrit(14)},
 {n:"Wren",cls:"Sanadora del Bosque",startArmy:[["soldier",6],["archer",4]],ic:"🍃",hp:66,atk:5,def:3,mv:4,pt:"El grupo cura 7 HP del héroe tras cada victoria.",color:"#f0d98c",quote:"Cada aliento que doy se lo regalo a otro.",apply:()=>buffVitality(7)},
 {n:"Zaltar",cls:"Mago de la Torre",startArmy:[["mage",4],["archer",5]],ic:"🔮",hp:53,atk:10,def:2,mv:4,pt:"+4 daño de fuego fijo por golpe del héroe.",color:"#9b6fd1",quote:"El fuego obedece a quien no le teme.",apply:()=>buffFire(4)},
 {n:"Ozmund",cls:"Genio del Saber",startArmy:[["mage",4],["archer",6]],ic:"🧞",hp:57,atk:8,def:2,mv:4,pt:"+28% de experiencia obtenida.",color:"#9b6fd1",quote:"Aprendo de cada batalla, incluso de las que gano.",apply:()=>buffWisdom(28)},
 {n:"Petra",cls:"Alquimista",startArmy:[["mage",3],["archer",4]],ic:"⚗️",hp:62,atk:6,def:2,mv:4,pt:"+25% de oro obtenido en victorias.",color:"#d9a53d",quote:"El oro también se destila.",apply:()=>buffGoldFind(25)},
 {n:"Tindel",cls:"Relojero Arcano",startArmy:[["mage",3],["archer",5]],ic:"⚙️",hp:62,atk:7,def:3,mv:4,pt:"Precios de la tienda 18% más baratos.",color:"#d9a53d",quote:"Cada segundo tiene un precio, y yo lo negocio.",apply:()=>buffDiscount(18)},
 {n:"Malachar",cls:"Nigromante",startArmy:[["mage",4],["archer",5]],ic:"💀",hp:57,atk:6,def:2,mv:4,pt:"Drena 22% del daño causado como vida.",color:"#8a3b6b",quote:"La muerte es solo otro recurso.",apply:()=>buffLifesteal(22)},
 {n:"Nyx",cls:"Señora de los Espectros",startArmy:[["mage",3],["archer",5]],ic:"👻",hp:53,atk:7,def:1,mv:5,pt:"14% de probabilidad de esquivar ataques.",color:"#8a3b6b",quote:"No me verás llegar, solo partir.",apply:()=>buffDodge(14)},
 {n:"Draven",cls:"Vampiro",startArmy:[["mage",4],["archer",6]],ic:"🧛",hp:66,atk:8,def:3,mv:4,pt:"Drena 28% del daño causado como vida.",color:"#8a3b6b",quote:"Tu fuerza será mi próxima comida.",apply:()=>buffLifesteal(28)},
 {n:"Voss",cls:"Liche",startArmy:[["mage",3],["archer",5]],ic:"☠️",hp:57,atk:9,def:2,mv:3,pt:"+3 daño frío fijo por golpe del héroe.",color:"#8a3b6b",quote:"He olvidado el miedo hace siglos.",apply:()=>buffFire(3)},
 {n:"Kessia",cls:"Bruja del Abismo",startArmy:[["mage",4],["archer",5]],ic:"🕯️",hp:57,atk:9,def:2,mv:4,pt:"+4 daño de fuego fijo por golpe del héroe.",color:"#9b6fd1",quote:"El abismo también sabe sonreír.",apply:()=>buffFire(4)},
 {n:"Harwin",cls:"Inquisidor",startArmy:[["mage",4],["archer",5]],ic:"⛓️",hp:70,atk:8,def:4,mv:4,pt:"+5 daño extra contra No Muertos.",color:"#d1495b",quote:"Ningún muerto vuelve a mentirme dos veces.",apply:()=>buffUndead(5)},
 {n:"Torvald",cls:"Cazador de Trolls",startArmy:[["archer",7],["soldier",5]],ic:"🔱",hp:75,atk:8,def:3,mv:4,pt:"+4 daño extra contra bestias.",color:"#6fae5a",quote:"Las bestias grandes caen más fuerte.",apply:()=>buffBeast(4)},
 {n:"Morwenna",cls:"Hechicera Oscura",startArmy:[["mage",4],["archer",6]],ic:"🌑",hp:53,atk:9,def:2,mv:4,pt:"16% de probabilidad de golpe crítico.",color:"#9b6fd1",quote:"La suerte es solo magia sin nombre.",apply:()=>buffCrit(16)},
 {n:"Kaida",cls:"Asesina",startArmy:[["archer",10],["soldier",7]],ic:"🥷",hp:57,atk:9,def:2,mv:6,pt:"17% de probabilidad de golpe crítico.",color:"#4fb8ae",quote:"Ya estás muerto, solo que aún no lo sabes.",apply:()=>buffCrit(17)},
 {n:"Brenna",cls:"Domadora de Minotauros",startArmy:[["soldier",8],["archer",5]],ic:"🐂",hp:79,atk:8,def:4,mv:3,pt:"Ejército: +2 ataque.",color:"#d98a3d",quote:"Mando a quienes nadie más se atreve a mirar.",apply:()=>buffAllAtk(2)},
 {n:"Ragnar",cls:"Bárbaro",startArmy:[["soldier",9],["archer",6]],ic:"🪓",hp:88,atk:9,def:3,mv:4,pt:"Héroe: +3 ataque.",color:"#d1495b",quote:"Grito primero, pregunto después.",apply:()=>buffHeroAtk(3)},
 {n:"Aska",cls:"Chamana del Clan",startArmy:[["mage",3],["archer",5]],ic:"🌀",hp:66,atk:6,def:3,mv:4,pt:"El grupo cura 6 HP del héroe tras cada victoria.",color:"#d98a3d",quote:"Los espíritus del clan pelean conmigo.",apply:()=>buffVitality(6)},
 {n:"Ulfric",cls:"Berserker",startArmy:[["soldier",10],["archer",7]],ic:"😡",hp:79,atk:10,def:1,mv:5,pt:"16% de probabilidad de golpe crítico.",color:"#d1495b",quote:"El dolor es solo otra forma de furia.",apply:()=>buffCrit(16)},
 {n:"Doran",cls:"Guardián Pétreo",startArmy:[["soldier",9],["archer",6]],ic:"🗿",hp:97,atk:6,def:7,mv:3,pt:"Refleja 18% del daño recibido al atacante.",color:"#7d8fa6",quote:"Ni el tiempo me ha movido de mi sitio.",apply:()=>buffThorns(18)},
 {n:"Sable",cls:"Domadora de Serpientes",startArmy:[["soldier",6],["archer",4]],ic:"🐍",hp:66,atk:7,def:4,mv:4,pt:"+3 daño extra contra bestias.",color:"#6fae5a",quote:"El veneno también puede ser leal.",apply:()=>buffBeast(3)},
 {n:"Rourke",cls:"Corsario",startArmy:[["soldier",7],["archer",5]],ic:"🏴‍☠️",hp:70,atk:7,def:3,mv:5,pt:"+22% de oro obtenido en victorias.",color:"#d98a3d",quote:"No hay tesoro que no valga un riesgo.",apply:()=>buffGoldFind(22)},
 {n:"Talia",cls:"Navegante",startArmy:[["archer",6],["soldier",4]],ic:"🧭",hp:66,atk:6,def:3,mv:6,pt:"Gran movimiento natural.",color:"#4fb8ae",quote:"Conozco caminos que ni el viento recuerda.",apply:null},
 {n:"Finch",cls:"Exploradora",startArmy:[["archer",6],["soldier",4]],ic:"🥾",hp:66,atk:6,def:3,mv:5,pt:"Precios de la tienda 14% más baratos.",color:"#4fb8ae",quote:"Cada ruina tiene una puerta trasera.",apply:()=>buffDiscount(14)},
 {n:"Jorin",cls:"Monje",startArmy:[["soldier",6],["archer",4]],ic:"🥋",hp:70,atk:7,def:4,mv:4,pt:"10% de probabilidad de esquivar ataques.",color:"#cfe3f0",quote:"La calma también golpea fuerte.",apply:()=>buffDodge(10)},
 {n:"Marcus",cls:"Gladiador",startArmy:[["soldier",9],["archer",6]],ic:"🏛️",hp:84,atk:9,def:4,mv:3,pt:"+7 oro por cada unidad enemiga eliminada.",color:"#d1495b",quote:"Vine a que me aplaudan, no a que me lloren.",apply:()=>buffPlunder(7)},
 {n:"Sylas",cls:"Cazarrecompensas",startArmy:[["archer",8],["soldier",5]],ic:"🎯",hp:62,atk:8,def:2,mv:5,pt:"+9 oro por cada unidad enemiga eliminada.",color:"#4fb8ae",quote:"Tu cabeza ya tiene precio.",apply:()=>buffPlunder(9)},
 {n:"Aldwin",cls:"Comandante de Guerra",startArmy:[["soldier",10],["archer",7]],ic:"🎖️",hp:75,atk:7,def:4,mv:4,pt:"Ejército: +1 ataque y +1 defensa.",color:"#d1495b",quote:"Un ejército sin orden es solo una multitud asustada.",apply:()=>{buffAllAtk(1);buffAllDef(1)}},
 {n:"Kordath",cls:"Señor de la Guerra",startArmy:[["soldier",12],["archer",8]],ic:"👑",hp:88,atk:9,def:5,mv:4,pt:"Héroe: +2 ataque y +1 defensa.",color:"#e8bd55",quote:"Los reinos caen, mi nombre permanece.",apply:()=>{buffHeroAtk(2);buffHeroDef(1)}}
];
const RARITY_COLORS={"Común":"#9aa5b1","Poco Común":"#6bd18b","Raro":"#4f9dde","Épico":"#b16fe0","Legendario":"#e8bd55","Ancestral":"#ff4d6d"};
const RECRUIT_POOL=[
 {name:"🏹 Refuerzos de Arqueros",desc:"+6 Arqueros",price:100,fn:()=>addUnit("archer",6)},
 {name:"⚔️ Refuerzos de Soldados",desc:"+5 Soldados",price:90,fn:()=>addUnit("soldier",5)},
 {name:"🐎 Jinetes",desc:"+3 Caballeros",price:200,fn:()=>addUnit("knight",3)},
 {name:"🐺 Manada de Lobos",desc:"+6 Lobos",price:140,fn:()=>addUnit("wolf",6)},
 {name:"🔮 Círculo de Magos",desc:"+3 Magos",price:220,fn:()=>addUnit("mage",3)}
];
const ARTIFACT_POOL=[
 {name:"💎 Estandarte de Guerra",desc:"Tus tropas +1 ataque",price:180,fn:()=>{S.buffs.allAtk+=1;S.items.push("Estandarte de Guerra")}},
 {name:"🩸 Reliquia de Sangre",desc:"El héroe recupera 3 vida tras cada combate",price:200,fn:()=>{S.buffs.heal+=3;S.items.push("Reliquia de Sangre")}},
 {name:"🔥 Núcleo Ígneo",desc:"El héroe hace +4 daño",price:230,fn:()=>{S.buffs.fire=true;S.buffs.fireDmg=(S.buffs.fireDmg||0)+4;S.items.push("Núcleo Ígneo")}},
 {name:"🛡️ Armadura Real",desc:"Héroe +3 defensa",price:190,fn:()=>{S.buffs.heroDef+=3;S.items.push("Armadura Real")}},
 {name:"👁️ Anillo del Vidente",desc:"+15% oro en victorias",price:210,fn:()=>{S.heroGoldFind=(S.heroGoldFind||0)+15;S.items.push("Anillo del Vidente")}},
 {name:"🌬️ Talismán del Viento",desc:"Héroe +1 movimiento",price:170,fn:()=>{T.hero.mv+=1;S.hero.mv=T.hero.mv;S.items.push("Talismán del Viento")}}
];
