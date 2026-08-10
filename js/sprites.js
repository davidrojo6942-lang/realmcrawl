// Realmcrawl — sprites: una imagen por id de unidad.
//
// En la Fase 5 cada entrada de SPRITES sera un PNG en base64 incrustado aqui
// ("data:image/png;base64,..."): con file:// el navegador no deja cargar
// archivos de imagen sueltos, asi que el arte viaja dentro del codigo (GDD).
//
// Mientras un id no tenga entrada, el render dibuja el marcador provisional
// (el disco de color con su emoji). Poner arte real es anadir filas aqui:
// el render no se toca.
const SPRITES={};

function spriteDe(id){return SPRITES[id]||null}
