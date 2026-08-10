// Realmcrawl — utilidades: geometria del tablero hexagonal y azar.

const W=9,H=7;

function key(x,y){return y*W+x}
function pos(i){return{x:i%W,y:Math.floor(i/W)}}
function offsetToCube(x,y){const q=x-(y-(y&1))/2,r=y;return{x:q,y:-q-r,z:r}}
function d(a,b){const A=offsetToCube(a.x,a.y),B=offsetToCube(b.x,b.y);return Math.max(Math.abs(A.x-B.x),Math.abs(A.y-B.y),Math.abs(A.z-B.z))}
function rand(n){return Math.floor(Math.random()*n)} function pick(a){return a[rand(a.length)]}

