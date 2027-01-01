"use strict";
/* les grandes musiques : Scott Buckley, licence CC BY 4.0 (www.scottbuckley.com.au) */
const SB="Scott Buckley";
const TRACKS=[{t:"Phoenix",a:SB,map:"",d:413},{t:"Fate and Fortune",a:SB,map:"",d:83},{t:"Clarion",a:SB,map:"MINE",d:196},
  {t:"Song of the Forge",a:SB,map:"",d:206},{t:"And Then We Rest",a:SB,map:"CIMETIÈRE",d:282},{t:"Hyperion",a:SB,map:"VILLE",d:252},
  {t:"Apocalypse",a:"grand_project",map:"BUNKER",d:181},{t:"Post Apocalypse",a:"SoulProdMusic",map:"FERME",d:85},{t:"We Must Rebuild",a:"Kaazoom",map:"MENU",d:222},{t:"La Valse de Cocotte",a:"Bunker Zombie",map:"MARAIS",d:48}];
/* la chanson des oursons de chaque carte ; les anciennes restent au menu pause */
const MAPSONG=[6,7,2,5,4];
const MENU_SONG=8, SONGD=window.SONGD=window.SONGD||[];
let songTry=0, juke=null, songCur=null, songEl=null, songSrc=null, songOn=false, songWas=null;
let unlocked=[]; try{unlocked=JSON.parse(localStorage.getItem("bz_mus")||"[]");}catch(e){}
const isOpen=i=>!TRACKS[i].map||i===MENU_SONG||unlocked.includes(i);
function unlock(i){ if(isOpen(i))return; unlocked.push(i); try{localStorage.setItem("bz_mus",JSON.stringify(unlocked));}catch(e){} }
const songAsked={};
function songData(i){ if(window.ITCH)return 'songs/song'+i+'.mp3';   /* lue au fil de l'eau : rien à garder en mémoire */
  if(SONGD[i])return SONGD[i]; if(!songAsked[i]){songAsked[i]=1;const s=document.createElement('script');s.src='song'+i+'.js';s.onload=()=>s.remove();s.onerror=()=>{songAsked[i]=0;s.remove();};document.head.appendChild(s);} return null; }
function songStop(){ if(songEl){const u=songEl.src;songEl.pause();songEl.removeAttribute('src');songEl.load();URL.revokeObjectURL(u);songEl=null;} if(songSrc){try{songSrc.stop();}catch(e){}songSrc=null;} songCur=null; }
function songStart(i,b64){
  songCur=i; const bytes=()=>Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
  const fichier=b64.startsWith('songs/');
  const el=songEl=new Audio(fichier?b64:URL.createObjectURL(new Blob([bytes()],{type:'audio/mpeg'})));
  el.onended=()=>{ if(juke===i)juke=null; };
  /* si le navigateur refuse la lecture, on passe par le meme circuit que les bruitages */
  el.play().catch(()=>{ if(songEl!==el||!actx||fichier)return; songEl=null; actx.decodeAudioData(bytes().buffer,d=>{ if(songCur!==i)return; const s=songSrc=actx.createBufferSource(); s.buffer=d; s.loop=i===MENU_SONG; s.connect(mbus); s.onended=()=>{ if(juke===i&&songSrc===s)juke=null; }; s.start(); }); });
  el.loop=(i===MENU_SONG||TRACKS[i].map==="MARAIS")&&juke===null;
}
/* rend vrai tant qu'une de ces musiques doit jouer a la place de celle du jeu */
function songTick(i){
  songOn=i!==null&&!muted&&!!actx;
  if(!songOn){ if(songCur!==null)songStop(); return false; }
  if(songCur!==i){ songStop(); const d=songData(i); if(d){songStart(i,d); delete SONGD[i]; songAsked[i]=0;} }
  if(actx.state!=='running')actx.resume();
  if(songEl&&songEl.paused&&!songEl.ended&&performance.now()-songTry>900){songTry=performance.now();songEl.play().catch(()=>{});}
  if(songEl)songEl.volume=actx.currentTime<duckT?.12:.85;
  return true;
}
