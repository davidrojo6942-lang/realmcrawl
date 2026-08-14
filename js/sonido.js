// Realmcrawl — sonido.
//
// Sintetizado con Web Audio, sin un solo archivo de audio. Es la unica forma
// que encaja con las reglas del proyecto: nada de dependencias, y con file://
// el navegador bloquea la carga de archivos sueltos igual que con las imagenes.
// Incrustar audio en base64 pesaria mucho mas que estas veinte lineas de sintesis.
//
// El navegador no deja crear sonido antes de que el usuario toque algo, asi que
// el contexto se crea perezosamente en el primer sonido que se pida.

// La preferencia de sonido NO es estado de partida: vive aqui y sobrevive a
// newGame(), que recrea S entero.
let silenciado=false;
let audioCtx=null;
function ctxAudio(){
 if(audioCtx)return audioCtx;
 const AC=typeof window!=="undefined"&&(window.AudioContext||window.webkitAudioContext);
 if(!AC)return null;                       // fuera del navegador (simulador)
 try{audioCtx=new AC()}catch(e){audioCtx=null}
 return audioCtx;
}

// Un tono con envolvente: sin el desvanecido final suena a chasquido.
function tono({frec=440,frecFin=null,dur=0.12,tipo="sine",vol=0.2,retraso=0}){
 const ctx=ctxAudio();
 if(!ctx||silenciado)return;
 const t0=ctx.currentTime+retraso;
 const osc=ctx.createOscillator(),gan=ctx.createGain();
 osc.type=tipo;
 osc.frequency.setValueAtTime(frec,t0);
 if(frecFin)osc.frequency.exponentialRampToValueAtTime(Math.max(1,frecFin),t0+dur);
 gan.gain.setValueAtTime(0,t0);
 gan.gain.linearRampToValueAtTime(vol,t0+0.008);
 gan.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
 osc.connect(gan);gan.connect(ctx.destination);
 osc.start(t0);osc.stop(t0+dur+0.02);
}

// Ruido corto: lo que da el "golpe" a un impacto, que un tono solo no consigue.
function ruido({dur=0.09,vol=0.16,retraso=0,paso=1200}){
 const ctx=ctxAudio();
 if(!ctx||silenciado)return;
 const t0=ctx.currentTime+retraso;
 const muestras=Math.floor(ctx.sampleRate*dur);
 const buf=ctx.createBuffer(1,muestras,ctx.sampleRate);
 const datos=buf.getChannelData(0);
 for(let i=0;i<muestras;i++)datos[i]=(Math.random()*2-1)*(1-i/muestras);
 const src=ctx.createBufferSource();src.buffer=buf;
 const filtro=ctx.createBiquadFilter();filtro.type="lowpass";filtro.frequency.value=paso;
 const gan=ctx.createGain();gan.gain.value=vol;
 src.connect(filtro);filtro.connect(gan);gan.connect(ctx.destination);
 src.start(t0);
}

// El catalogo. Cada sonido es corto a proposito: se oyen muchas veces por
// combate y uno largo cansa en dos minutos.
const SONIDOS={
 golpe:      ()=>{ruido({dur:0.10,vol:0.18,paso:900});tono({frec:160,frecFin:70,dur:0.10,tipo:"square",vol:0.10})},
 flecha:     ()=>{tono({frec:1500,frecFin:400,dur:0.13,tipo:"sawtooth",vol:0.07})},
 hechizo:    ()=>{tono({frec:420,frecFin:1250,dur:0.28,tipo:"sine",vol:0.13});
                  tono({frec:640,frecFin:1600,dur:0.28,tipo:"triangle",vol:0.07,retraso:0.04})},
 muerte:     ()=>{tono({frec:320,frecFin:60,dur:0.34,tipo:"sawtooth",vol:0.13});ruido({dur:0.22,vol:0.12,paso:600})},
 paso:       ()=>{ruido({dur:0.05,vol:0.06,paso:500})},
 compra:     ()=>{tono({frec:880,dur:0.07,vol:0.12});tono({frec:1320,dur:0.10,vol:0.12,retraso:0.07})},
 construir:  ()=>{ruido({dur:0.14,vol:0.14,paso:700});tono({frec:220,frecFin:330,dur:0.18,tipo:"square",vol:0.08,retraso:0.05})},
 botin:      ()=>{[660,880,1320].forEach((f,i)=>tono({frec:f,dur:0.13,vol:0.13,retraso:i*0.075}))},
 victoria:   ()=>{[523,659,784,1047].forEach((f,i)=>tono({frec:f,dur:0.26,vol:0.15,tipo:"triangle",retraso:i*0.13}))},
 derrota:    ()=>{[440,349,262].forEach((f,i)=>tono({frec:f,dur:0.42,vol:0.15,tipo:"triangle",retraso:i*0.19}))}
};

function sonar(nombre){
 const s=SONIDOS[nombre];
 if(!s)return;
 try{s()}catch(e){}   // el sonido no puede tumbar una partida
}

function alternarSilencio(){
 silenciado=!silenciado;
 try{localStorage.setItem("realmcrawl_silencio",silenciado?"1":"0")}catch(e){}
 if(!silenciado)sonar("compra");
 render();
}
function cargarPreferenciaSonido(){
 try{silenciado=localStorage.getItem("realmcrawl_silencio")==="1"}catch(e){silenciado=false}
}
function estaSilenciado(){return silenciado}
