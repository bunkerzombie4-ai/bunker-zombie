"use strict";
/* Bunker Zombie : version navigateur, 1 a 4 joueurs (meme ecran ou en ligne) */
const N=40,CELL=64,C=0.70711*1.36,SE=0.5196;
let VW=960,VH=540;
const EXT=0,FLOOR=1,WALL=2,WINDOW=3,DOOR=4,OBJ=5;
const cv=document.getElementById('cv'),G=cv.getContext('2d',window.ECO?{willReadFrequently:true}:undefined);   /* console : dessin sans la puce graphique */
const rand=(a,b)=>a+Math.random()*(b-a), irand=n=>Math.floor(Math.random()*n), clamp=(v,a,b)=>v<a?a:v>b?b:v;
const dist=(x1,y1,x2,y2)=>Math.hypot(x2-x1,y2-y1);
const dir8=a=>((Math.floor(a/(Math.PI/4)+.5)%8)+8)%8;
const center=c=>c*CELL+CELL/2;
const PCOL=['#ffb020','#3fa9ff','#52e06a','#e86bff'];
const HUE=['p0','p1','p2','p3'];
let telep=false; try{telep=localStorage.getItem('bz_telep2')==='1';}catch(e){}

const WP={
 0:{n:"Couteau",dm:150,cd:.55,rg:62,s:"knife"},
 1:{n:"Pistolet à eau",dm:20,cd:.16,rg:200,mag:60,res:240,s:"knife",rel:1.0,up:"Tsunami"},
 3:{n:"Revolver",dm:240,cd:.45,rg:330,mag:6,res:60,s:"revolver",rel:1.9,up:"Justicier",buy:500},
 5:{n:"Pistolet",dm:60,cd:.24,rg:300,mag:8,res:80,s:"pistol",rel:1.2,up:"Tonnerre"},
 6:{n:"Fusil à pompe",dm:190,cd:.8,rg:210,mag:8,res:48,s:"shotgun",rel:2.2,multi:4,up:"Broyeur",buy:1500},
 7:{n:"Mitraillette",dm:55,cd:.085,rg:280,mag:32,res:192,s:"smg",rel:1.7,up:"Frelon",buy:1000},
 8:{n:"Tronçonneuse",dm:240,cd:.14,rg:76,mag:100,res:200,s:"smg",rel:2.0,multi:3,melee:true,up:"Boucherie"},
 9:{n:"Fusil d'assaut",dm:110,cd:.12,rg:360,mag:30,res:180,s:"rifle",rel:2.0,up:"Faucheur",buy:1800},
 10:{n:"Sniper",dm:900,cd:1.0,rg:520,mag:5,res:40,s:"sniper",rel:2.6,pierce:true,up:"Œil du diable",buy:3000},
 11:{n:"Lance-roquettes",dm:1300,cd:1.1,rg:380,mag:3,res:18,s:"boom",rel:2.8,boom:115,up:"Apocalypse"},
 12:{n:"Pistolet à rayons",dm:600,cd:.45,rg:360,mag:16,res:80,s:"ray",rel:2.6,boom:50,up:"Rayon noir"},
 13:{n:"Mitrailleuse",dm:130,cd:.11,rg:340,mag:100,res:300,s:"rifle",rel:4.0,sheet:9,up:"Déluge"},
 14:{n:"Super fromage",gear:true,mag:0,res:0},
 15:{n:"Lance-poulets",dm:800,cd:.7,rg:340,mag:6,res:36,s:"chicken",rel:2.0,boom:85,sheet:11,up:"Poulet atomique"},
 16:{n:"Tromblon à confettis",dm:240,cd:.6,rg:220,mag:10,res:60,s:"confetti",rel:1.8,multi:6,sheet:6,up:"Fiesta mortelle"},
 17:{n:"Canon à bananes",dm:300,cd:.35,rg:390,mag:12,res:96,s:"banana",rel:2.0,pierce:true,sheet:10,up:"Banane radioactive"},
 18:{n:"Laser disco",dm:150,cd:.13,rg:330,mag:60,res:240,s:"disco",rel:2.2,sheet:12,up:"Dancefloor"},
 19:{n:"Poêle à frire",dm:450,cd:.45,rg:90,mag:60,res:300,s:"bong",rel:1.4,multi:4,melee:true,sheet:13,up:"La poêle de mamie"},
 20:{n:"AK-47",dm:150,cd:.11,rg:360,mag:30,res:210,s:"rifle",rel:2.1,sheet:9,up:"Faucheuse rouge"},
 21:{n:"M4A1",dm:120,cd:.085,rg:390,mag:30,res:240,s:"rifle",rel:1.7,sheet:9,up:"Spectre"},
 22:{n:"Desert Eagle",dm:340,cd:.32,rg:340,mag:7,res:63,s:"revolver",rel:1.6,sheet:5,up:"Cobra d'or"},
 23:{n:"SPAS-12",dm:180,cd:.45,rg:230,mag:8,res:56,s:"shotgun",rel:2.3,multi:4,sheet:6,up:"Ravageur"},
 24:{n:"Barrett .50",dm:1700,cd:1.15,rg:560,mag:6,res:36,s:"sniper",rel:2.8,pierce:true,sheet:10,up:"Foudre noire"},
 25:{n:"MP40",dm:85,cd:.095,rg:300,mag:40,res:240,s:"smg",rel:1.6,sheet:7,up:"Vieux loup"},
 26:{n:"Uzi",dm:42,cd:.07,rg:250,mag:32,res:224,s:"smg",rel:1.5,sheet:14,up:"Guêpe"},
 27:{n:"Thompson",dm:65,cd:.1,rg:290,mag:30,res:180,s:"smg",rel:1.9,sheet:15,up:"Le Parrain"},
 28:{n:"FAMAS",dm:95,cd:.1,rg:350,mag:25,res:175,s:"rifle",rel:2.0,sheet:16,up:"Le Clairon"},
 29:{n:"Winchester",dm:260,cd:.6,rg:400,mag:8,res:56,s:"sniper",rel:2.4,sheet:17,up:"Le Shérif"}};
Object.assign(WP,{30:{n:"Lance-boules de neige",dm:240,cd:.2,rg:320,mag:35,res:210,s:"snowball",rel:1.8,boom:55,glace:1,sheet:18,up:"L'Avalanche"},
 31:{n:"Lance-cadeaux",dm:950,cd:.85,rg:340,mag:6,res:36,s:"chicken",rel:2.2,boom:110,sheet:19,up:"La Hotte"},
 32:{n:"Lance-sapins",dm:1100,cd:.9,rg:340,mag:6,res:36,s:"confetti",rel:2.2,boom:70,sheet:20,up:"Le Grand Sapin"}});
/* les armes "nulles" deviennent terribles une fois forgees */
WP[1].upx={dm:9,multi:6,rg:280}; WP[5].upx={dm:2,boom:60}; WP[8].upx={dm:2.2,multi:9,rg:125}; WP[19].upx={dm:2.2,multi:9,rg:125};
WP[26].upx={dm:2.2}; WP[27].upx={dm:2.2}; WP[28].upx={dm:2.2}; WP[29].upx={dm:2.8,multi:2};
Object.assign(WP[1],{buy:250}); Object.assign(WP[5],{buy:250}); Object.assign(WP[8],{buy:2000}); Object.assign(WP[11],{buy:4500}); Object.assign(WP[13],{buy:4000});
/* mods d arme : un seul a la fois, tire au hasard a la forge */
const MODS=[{n:"Éclair",c:"#7fd8ff",d:"la foudre saute de zombie en zombie",p:.2},{n:"Feu",c:"#ff8a20",d:"les zombies brûlent",p:.35},{n:"Glace",c:"#c8f4ff",d:"les zombies sont gelés",p:.22},{n:"Allié",c:"#6cff8a",d:"un zombie combat pour vous",p:.09},{n:"Explosion",c:"#ffd23c",d:"les balles explosent parfois",p:.14}];
const CAMOS=["Or","Diamant","Galaxie","Lave","Toxique","Arc-en-ciel","Tigre","Cyber"];
const baseOf=mi=>MAPS[mi].base;
const roadOf=(a,b)=>MAPS.findIndex(m=>m.road&&((m.a===a&&m.b===b)||(m.a===b&&m.b===a)));
const other=(prev,n)=>{let v;do v=irand(n);while(v===prev);return v;};
const BOXLIST=[1,3,6,7,8,9,10,11,12,13,14,14,15,16,17,18,19,20,21,22,23,24,25,20,21,22,23,25,24,20,12,26,27,28,29,26,27,28,29];
if(window.NOEL)BOXLIST.push(30,30,30,30,31,31,31,31,32,32,32,32);
/* atouts : 3 niveaux chacun */
const mhp=p=>p.perks[2]?[250,300,375][p.perks[2]-1]:100;
const lvl=(p,k,a)=>p.perks[k]?a[p.perks[k]-1]:1;
const prixAtout=(k,lv)=>PERKS[k].p+[0,1000,2500][lv];
const PDESC=[["se relever seul","relève 3x plus vite","relève 4x plus vite, longue protection"],["tirs plus rapides et forts","encore plus de dégâts","dégâts énormes"],["vie 250","vie 300","vie 375"],["recharge 2x plus vite","recharge 2,5x plus vite","recharge éclair"],["+7% vitesse, plonge 2x plus souvent","+11% de vitesse","+15% de vitesse"]];
const PERKS=[{n:"Second Souffle",p:500,c:"#40a8ff",j:"perk0"},{n:"Double Dose",p:2000,c:"#ffa020",j:"perk1"},{n:"Cuirasse",p:2500,c:"#ff3830",j:"perk2"},{n:"Main Leste",p:3000,c:"#40e060",j:"perk3"},{n:"Énergie",p:2000,c:"#f2d21c",j:"perk4"}];
const PUS=[["MUNITIONS MAX","#6f6","v_maxammo","M"],["MORT INSTANTANÉE","#f55","v_insta","†"],["POINTS X2","#fd3","v_double","x2"],["BOMBE ATOMIQUE","#f93","v_nuke","N"],["CHARPENTIER","#6cf","v_carp","C"],["BOÎTES GRATUITES","#c8f","v_boites","B"],["JACKPOT","#fd3","v_jackpot","J"]];
/* la boîte posée en o : la vraie, ou une boîte bonus pendant « boîtes gratuites » */
function boiteDe(z,o){ const bx=z.box; if(bx.spots[bx.i]===o)return bx; const j=bx.spots.indexOf(o); if(j<0)return null; const ex=bx.ex||(bx.ex={}); if(ex[j]&&(ex[j].st>0||W.libre>0))return ex[j]; return W.libre>0?(ex[j]={st:0,t:0,w:0,owner:0}):null; }
const MDESC=["Les couloirs du début","Grange, étable et silo","Galeries et filon","La Grand-Rue sous la pluie","Tombes et crypte","5 cartes : en bus ou à pied"];
const MNAMES=MAPS.slice(0,5).map(m=>m.name).concat("GRANDE TOURNÉE");

/* ---------- images et sons ---------- */
const img={};
let loaded=0;
for(const n of IMGS.concat('title','tuto')){const i=new Image();i.onload=i.onerror=()=>loaded++;i.src=dossier(n)+n+(n==='title'||n==='tuto'?'.jpg':(HDN.includes(n)?'.webp':'.png'));img[n]=i;}
const SKIN_FEUILLES=['hero0','hero1','hero3','hero5','hero6','hero7','hero8','hero9','hero10','hero11','hero12','hero13','hero14','hero15','hero16','hero17','hero18','hero19','hero20','legs','dive'];
const SKIN_ETAT={};
function skinPret(s){
  if(!s)return true;
  if(typeof IMGD==='undefined'){ /* vrais fichiers : corps et plongeon tout de suite, les armes à la demande */
    return ['hero0','legs','dive'].map(b=>feuille(b,s)!==b).every(Boolean); }
  let e=SKIN_ETAT[s];
  if(!e){ e=SKIN_ETAT[s]={n:0};
    const go=()=>{for(const b of SKIN_FEUILLES){const n=b+'_s'+s,i=new Image();i.onload=()=>e.n++;i.src=typeof IMGD!=='undefined'?im_(n):dossier(n)+n+'.webp';img[n]=i;}};
    if(typeof IMGD!=='undefined'){const sc=document.createElement('script');sc.src='skin'+s+(window.LITE?'x':'')+'.js';sc.onload=go;sc.onerror=()=>{delete SKIN_ETAT[s];sc.remove();};document.head.appendChild(sc);} else go();
  }
  return e.n>=SKIN_FEUILLES.length;
}
/* tenues : avec de vrais fichiers, on ne charge que les planches qui servent (au lieu des 21 d'un coup) */
const feuille=(n,s)=>{ if(!s)return n; if(typeof IMGD!=='undefined')return skinPret(s)?n+'_s'+s:n;
  const k=n+'_s'+s; let i=img[k]; if(!i){i=img[k]=new Image();i.src=dossier(k)+k+'.webp';} return i.complete&&i.width?k:n; };
let actx=null,muted=false,music=null,mbus=null,sbus=null,vbus=null,duckT=0;
const bufs={},last={},pend={},longs=[],voulu={},dites=[];
/* console : les paroles ne sont décodées que quand elles servent */
const tard=n=>/^(n_[NPJ]\d|k_m|v_(intro|ch|maison|fuite))/.test(n)||(window.LITE&&/^([nhgck]_|rennes)/.test(n));
/* une seule voix a la fois : les repliques importantes attendent leur tour, les petites phrases des joueurs sont sautees */
let voixFin=0,petiteFin=0;
const voixOccupee=()=>!!actx&&actx.currentTime<voixFin+.15;
/* version itch.io : sur console, les planches réduites sont dans un dossier à part */
function dossier(n){ if(window.UL&&/^(zomb|hero|legs|dive|dog|mask|chap_)/.test(n))return 'imgu/'; return window.ITCH&&window.LITE&&/^(zomb|hero|legs|dive|dog|mask|chap_)/.test(n)?'imgx/':'img/'; }
/* console : les images passent en fichiers temporaires, leur texte est libéré */
function im_(n){ const d=IMGD[n]; if(!window.LITE||window.claude||!d||d[0]!=='d')return d;
  const k=d.indexOf(','),b=atob(d.slice(k+1)),u=new Uint8Array(b.length); for(let j=0;j<b.length;j++)u[j]=b.charCodeAt(j);
  return IMGD[n]=URL.createObjectURL(new Blob([u],{type:d.slice(5,d.indexOf(';'))})); }
let sLevel=.72;     /* les bruitages restent sous la musique ; encore plus bas quand quelqu'un tombe */
const isLong=n=>/^m_/.test(n);
function load(n){
  if(bufs[n]||pend[n]||!actx)return; pend[n]=1;
  fetch('snd/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>actx.decodeAudioData(b,d=>{bufs[n]=d;pend[n]=0;
    if(tard(n)){dites.push(n); while(dites.length>(window.LITE?3:6))delete bufs[dites.shift()];}   /* console : on ne garde que les dernières paroles */
    if(isLong(n)){longs.push(n); while(longs.length>(window.LITE?2:3)){const o=longs.shift(); if(o===track||o===n){longs.push(o);break;} delete bufs[o];}}
    if(n===track&&wantMusic)startMusic();
    if(voulu[n]){const t=voulu[n];delete voulu[n];if(performance.now()-t<2500)play(n);}},()=>{pend[n]=0;})).catch(()=>{pend[n]=0;});
}
function audioStart(){
  if(actx){ if(actx.state!=='running')actx.resume(); return; }
  const AC=window.AudioContext||window.webkitAudioContext;
  try{actx=window.LITE?new AC({sampleRate:24000}):new AC();}catch(e){try{actx=new AC();}catch(e2){return;}}
  mbus=actx.createGain(); sbus=actx.createGain(); sbus.gain.value=sLevel; mbus.connect(actx.destination); sbus.connect(actx.destination);
  vbus=actx.createDynamicsCompressor(); vbus.threshold.value=-8; vbus.ratio.value=8; vbus.connect(actx.destination);
  if(!window.LITE)for(const n of SNDS)if(!isLong(n)&&!tard(n))load(n);   /* console : chaque son au premier usage */
  load(track);
}
let wantMusic=false,track='m_title',mgain=null;
function startMusic(){
  wantMusic=true; if(songOn||music||muted||!actx)return; if(!bufs[track]){load(track);return;}
  const t=actx.currentTime,song=track.startsWith('s_');
  music=actx.createBufferSource(); music.buffer=bufs[track]; music.loop=!song;
  mgain=actx.createGain(); mgain.gain.setValueAtTime(.001,t); mgain.gain.linearRampToValueAtTime(song?.75:(track==='stress'?1.25:.68),t+.8);
  music.connect(mgain); mgain.connect(mbus); music.start();
}
function stopMusic(keep){ if(music){music.stop();music=null;} if(!keep)wantMusic=false; }
function setTrack(n){
  if(n===track){ if(!music)startMusic(); return; }
  if(!bufs[n]){load(n);return;}
  if(music){const t=actx.currentTime,old=music;mgain.gain.cancelScheduledValues(t);mgain.gain.setValueAtTime(mgain.gain.value,t);mgain.gain.linearRampToValueAtTime(.001,t+.9);old.stop(t+.95);music=null;}
  track=n; startMusic();
  sLevel=n==='stress'?.42:.72; if(actx.currentTime>duckT)sbus.gain.setTargetAtTime(sLevel,actx.currentTime,.2);
}
/* la musique suit l'action : un theme par carte, brume sur les chemins, stress, et la chanson des oursons */
function mood(){
  if(!actx)return;
  if(W&&(W.charge||sas))return;   /* la musique de la zone est chargée après les images, pas en même temps */
  if(W&&W.q&&W.q.f>=3){stopMusic(true);return;}
  if(!W){ juke=null; songWas=null; if(!muted)wantMusic=true; if(songTick(MENU_SONG)){stopMusic(true);return;} if(!muted)setTrack('m_title'); return; }
  const ted=W.song&&W.song.t>0?W.song.i:null;
  if(ted!==songWas){ songWas=ted; if(ted!==null){juke=null;unlock(ted);} }
  if(songTick(juke!==null?juke:(W.over?null:ted))){stopMusic(true);return;}
  if(!wantMusic||W.over)return;
  const here=W.p.filter(p=>!p.gone);
  const danger=here.some(p=>p.dead||p.down>0||p.hp<mhp(p)*.3)||W.zb.some(q=>q.boss||q.k===9);
  setTrack(danger?'stress':(MAPS[W.mi].road?'brume':'m_map'+baseOf(W.mi)));
}
/* quand Nina parle, tout le reste baisse */
function duck(d,mu,att){
  const t=actx.currentTime+(att||0); duckT=Math.max(duckT,t+d);
  for(const [b,v,base] of [[mbus,mu||.22,1],[sbus,sLevel*.4,sLevel]]){b.gain.cancelScheduledValues(att?t:actx.currentTime);b.gain.setTargetAtTime(v,t,.08);b.gain.setTargetAtTime(base,duckT,.25);}
}
let hall=null;
function salle(){ if(hall)return hall; const c=actx.createConvolver(),n=actx.sampleRate*1.8|0,ir=actx.createBuffer(2,n,actx.sampleRate);
  for(let k=0;k<2;k++){const d=ir.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);}
  c.buffer=ir; hall=actx.createGain(); hall.gain.value=.3; hall.connect(c); c.connect(vbus); return hall; }
let voixOff=false; try{voixOff=localStorage.getItem("bz_voix")==="0";}catch(e){}
function play(n,gap){
  if(window.NOEL&&(n==='howl'||n==='dogatk')){n='cerf';gap=1.5;}
  bonusFx(n);
  if(muted||!actx||(voixOff&&n.startsWith("h_"))){ if(n.startsWith("h_"))noterParole(n); return; }   /* sans le son, la bulle reste */
  if(!bufs[n]){ if(window.LITE||tard(n)){voulu[n]=performance.now();load(n);} return; }
  const t=actx.currentTime;
  if(last[n]!==undefined&&t-last[n]<(gap||.04))return; last[n]=t;
  const s=actx.createBufferSource(); s.buffer=bufs[n];
  const nina=n.startsWith('n_'),v=n.startsWith('v_'),dit=/^([gck]_|rennes)/.test(n),petite=n.startsWith('h_'),parole=nina||v||dit||petite;
  let quand=t;
  if(petite){ if(t<petiteFin)return; if(t<voixFin){ quand=voixFin+.15; if(quand-t>12)return; } }   /* si Nina parle, le personnage attend qu'elle ait fini */
  else if(parole){ if(t<voixFin)quand=voixFin+.15; if(quand-t>(v?3:9))return; }
  if(parole)voixFin=quand+s.buffer.duration;
  if(petite){ petiteFin=voixFin; if(quand>t)setTimeout(()=>noterParole(n),(quand-t)*1000); else noterParole(n); }
  const g=actx.createGain(); g.gain.value=dit?1.8:nina?2.1:(v?(DEMON[n]?1.9:1.25):(n.startsWith('h_')?1.9:(n==='pas'?.2:n==='gardien'?1.3:n==='meca'||n==='klaxon'||n==='machine'||n==='potion'?.9:n==='nuke'?1:(n.startsWith('j_')?1.15:(n.startsWith('groan')?.75:.6))))); if(W&&W.song&&W.song.t>0&&!nina&&n!=='v_teddy')g.gain.value*=.3; s.connect(g); g.connect(nina||v||n.startsWith('h_')?vbus:sbus); if(nina&&songOn)g.connect(salle());
  const att=quand-t;
  if(dit)duck(s.buffer.duration+.4,.06,att); else if(nina)duck(s.buffer.duration,.14,att); else if(petite)duck(s.buffer.duration,.55,att);
  s.start(quand);
  if(parole){ const e={s,n}; parlent.add(e); s.onended=()=>parlent.delete(e); }
}
/* couper les paroles en cours (tuto fermé, partie finie) : sinon elles se chevauchent */
const parlent=new Set();
function taire(re){
  let coupe=false;
  for(const e of parlent)if(re.test(e.n)){try{e.s.stop();}catch(_){} parlent.delete(e); coupe=true;}
  for(const n in voulu)if(re.test(n))delete voulu[n];
  if(coupe&&actx){ const t=actx.currentTime; duckT=t; voixFin=t; for(const [b,v] of [[mbus,1],[sbus,sLevel]]){b.gain.cancelScheduledValues(t);b.gain.setTargetAtTime(v,t,.15);} }
}

/* ---------- etat du monde ---------- */
let W=null;                 /* monde de la partie en cours */
let flow=null,flowT=0,later=[],heroNext=0,evq=[],evSeq=0;
const DEMON={v_nuke:3,v_insta:1,v_double:2,v_maxammo:0,v_carp:4,v_boites:5,v_jackpot:6};
function sfx(n){ play(n); if(net.host){evq.push([++evSeq,n]); if(evq.length>10)evq.shift();} }
function voice(n,d){ later.push({n,t:d||0}); }
/* chaque joueur a sa voix, avec deux facons de dire chaque phrase */
const sienne=(n,p)=>n+"_"+((p.skin|0)%4)+(Math.random()<.5?0:1);
function hero(n,ch,p){ if(heroNext>0||Math.random()>ch)return; heroNext=8; sfx(sienne(n,p)); }
function say(t,s,d){ W.msg=[t,s||"",d||2.5,(W.msg?W.msg[3]:0)+1]; }

function newGun(w){const a=WP[w];return {w,m:a.mag,res:a.res,rl:0,rlMax:1,up:false,lv:0,mod:-1,camo:-1};}
const magOf=g=>Math.floor(WP[g.w].mag*[1,1.5,2][g.lv||0]);
const resOf=g=>Math.floor(WP[g.w].res*[1,1.5,2][g.lv||0]);
const nameOf=g=>(g.up?WP[g.w].up:WP[g.w].n)+(g.lv>1?" II":"");

const SONGS=TRACKS.map(k=>k.d);
/* trois oursons caches dans des recoins, differents a chaque partie */
function bearSpots(mi){
  const m=MAPS[mi],g=Array.from(m.g,Number),doors=new Set(); for(const d of m.doors)for(const [x,y] of d.c)doors.add(y*N+x);
  let s=(W.seed+mi*7919)>>>0; const rnd=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
  const d=new Set([m.start[1]*N+m.start[0]]),q=[...d];
  for(let h=0;h<q.length;h++)for(const n of [q[h]-1,q[h]+1,q[h]-N,q[h]+N])if(n>0&&n<N*N&&!d.has(n)&&(g[n]===FLOOR||doors.has(n))){d.add(n);q.push(n);}
  const busy=new Set(m.props.map(p=>p[3]*N+p[2]));
  const nook=c=>!doors.has(c)&&g[c]===FLOOR&&!busy.has(c)&&(g[c-N]===WALL||g[c-1]===WALL)&&![c-1,c+1,c-N,c+N].some(n=>g[n]===OBJ||doors.has(n));
  let list=q.filter(nook); if(list.length<3)list=q.filter(c=>g[c]===FLOOR&&!doors.has(c));
  const out=[];
  for(let min=14;out.length<3&&min>=0;min-=2)for(let t=0;t<200&&out.length<3;t++){const c=list[rnd()*list.length|0],x=c%N,y=c/N|0; if(out.every(o=>Math.abs(o.c[0]-x)+Math.abs(o.c[1]-y)>=Math.max(1,min))){const wn=g[c-N]===WALL; out.push({s:k,c:[x,y],x:center(x)-(wn?0:20),y:center(y)-(wn?20:0)});}}
  return out;
}
/* des meubles contre les murs : les oursons s'y cachent, et deux cachettes aident les joueurs */
const MEUBLES=6;
/* petites tables au milieu des salles, avec des pieces cachees sur deux d'entre elles */
function tableSpots(mi,decor){
  const m=MAPS[mi],g=Array.from(m.g,Number),doors=new Set(); for(const d of m.doors)for(const [x,y] of d.c)doors.add(y*N+x);
  let s=((W.seed+mi*32452843)^0x5bd1e995)>>>0; const rnd=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
  const reserve=[[m.start[0],m.start[1],3]];
  for(const [,x,y] of m.objs)reserve.push([x,y,2]); for(const [x,y] of m.wins)reserve.push([x,y,2]);
  for(const d of m.doors)for(const [x,y] of d.c)reserve.push([x,y,3]);
  for(const e of passages(mi))reserve.push([e.mouth[0],e.mouth[1],3]);
  const q=spots(mi); for(const c of [q.radio,q.mark,q.brazier,...q.bells])reserve.push([c[0],c[1],2]);
  if(q.lz)for(const [x,y] of [q.lz.door,...q.lz.gate])reserve.push([x,y,4]);
  const pc=pieceSpot(mi); if(pc)reserve.push([pc[0],pc[1],2]);
  for(const p of m.props)reserve.push([p[2],p[3],1]);
  for(const d of decor)reserve.push([d.cell[0],d.cell[1],1]);
  const libre=c=>g[c]===FLOOR&&!doors.has(c);
  const cand=[];
  for(let y=2;y<N-2;y++)for(let x=2;x<N-2;x++){ const c=y*N+x;
    if([-N-1,-N,-N+1,-1,0,1,N-1,N,N+1].some(d=>!libre(c+d)))continue;
    if(reserve.some(r=>Math.max(Math.abs(r[0]-x),Math.abs(r[1]-y))<=r[2]))continue;
    cand.push([x,y,rnd()]); }
  cand.sort((a,b)=>a[2]-b[2]);
  const out=[];
  for(const [x,y] of cand){ if(out.length>=3)break; if(out.some(o=>Math.abs(o.cell[0]-x)+Math.abs(o.cell[1]-y)<9))continue;
    out.push({cell:[x,y],x:center(x),y:center(y),t:out.length,h:out.length<2?out.length:-1}); }
  return out;
}
function decorSpots(mi){
  const m=MAPS[mi],g=Array.from(m.g,Number),doors=new Set(); for(const d of m.doors)for(const [x,y] of d.c)doors.add(y*N+x);
  let s=(W.seed+mi*15485863)>>>0; const rnd=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
  const busy=new Set(m.props.map(p=>p[3]*N+p[2])), st=m.start[1]*N+m.start[0];
  /* rien pres des portes, fenetres, machines, objets d'histoire, depart ni piece cachee */
  const reserve=[[m.start[0],m.start[1],3]];
  for(const [,x,y] of m.objs)reserve.push([x,y,1]); for(const [x,y] of m.wins)reserve.push([x,y,1]);
  for(const d of m.doors)for(const [x,y] of d.c)reserve.push([x,y,2]);
  for(const e of passages(mi))reserve.push([e.mouth[0],e.mouth[1],2]);
  const q=spots(mi); for(const c of [q.radio,q.mark,q.brazier,...q.bells])reserve.push([c[0],c[1],1]);
  if(q.lz)for(const [x,y] of [q.lz.door,...q.lz.gate])reserve.push([x,y,3]);
  const pc=pieceSpot(mi); if(pc)reserve.push([pc[0],pc[1],1]);
  const flood=bl=>{const d=new Set([st]),f=[st];for(let h=0;h<f.length;h++)for(const n of [f[h]-1,f[h]+1,f[h]-N,f[h]+N])if(n>0&&n<N*N&&!d.has(n)&&!bl.has(n)&&(g[n]===FLOOR||doors.has(n))){d.add(n);f.push(n);}return d;};
  const tout=flood(new Set()), F=c=>g[c]===FLOOR&&!doors.has(c);
  /* dos au mur du fond (haut ou gauche), jamais dans un coin ni au milieu, avec un passage devant */
  const bon=c=>{ if(!tout.has(c)||!F(c)||busy.has(c))return 0; const x=c%N,y=c/N|0; if(reserve.some(r=>Math.max(Math.abs(r[0]-x),Math.abs(r[1]-y))<=r[2]))return 0;
    const haut=g[c-N]===WALL, gauche=g[c-1]===WALL; if(haut===gauche)return 0;
    const [le,av]=haut?[1,N]:[N,1];
    if(![c-le,c+le].every(n=>F(n)||g[n]===WALL))return 0;
    if(!F(c+av))return 0; if([[1,0],[0,1],[1,1],[2,1],[1,2],[2,2]].some(([p,q])=>{const t=g[c+p+q*N];return t===WALL||t===WINDOW;}))return 0; return haut?1:2; };
  const cand=[]; for(let c=N+1;c<N*N-N-1;c++){const k=bon(c); if(k)cand.push([c,k,rnd()]);}
  cand.sort((a,b)=>a[2]-b[2]);
  const out=[],bloque=new Set();
  for(const [c,k] of cand){ if(out.length>=30)break; const x=c%N,y=c/N|0;
    if(out.some(o=>Math.max(Math.abs(o.c[0]-x),Math.abs(o.c[1]-y))<2))continue;
    bloque.add(c); if(flood(bloque).size!==tout.size-bloque.size){bloque.delete(c);continue;}
    out.push({c:[x,y],s:k,x:center(x)-(k===1?0:20),y:center(y)-(k===1?20:0),k:rnd()*MEUBLES|0,b:-1,c_:-1}); }
  for(const o of out){o.cell=o.c; o.c=-1; delete o.c_;}
  /* trois oursons eloignes les uns des autres, dans des meubles qu'aucun mur ne cache */
  const vu=o=>[[1,0],[0,1],[1,1],[2,1],[1,2],[2,2]].every(([a,b])=>{const t=g[(o.cell[1]+b)*N+o.cell[0]+a];return t!==WALL&&t!==WINDOW;});
  let n=0; for(const exige of [true,false])for(let min=14;n<3&&min>=0;min-=2)for(const o of out){ if(n>=3)break; if(o.b<0&&(!exige||vu(o))&&out.every(p=>p.b<0||Math.abs(p.cell[0]-o.cell[0])+Math.abs(p.cell[1]-o.cell[1])>=Math.max(1,min))){o.b=n;n++;} }
  const libres=out.filter(o=>o.b<0); for(let i=0;i<2&&libres.length;i++)libres.splice(rnd()*libres.length|0,1)[0].c=i;
  out.forEach(o=>o.h=-1); for(let i=0;i<2&&libres.length;i++)libres.splice(rnd()*libres.length|0,1)[0].h=i;
  return out;
}
/* un atout trouve dans une cachette profite a toute l'equipe */
function atoutPourTous(){
  const libre=[1,2,3,4].filter(k=>W.p.some(q=>!q.gone&&!q.perks[k])); if(!libre.length)return false;
  const k=libre[irand(libre.length)];
  for(const q of W.p)if(!q.gone&&!q.perks[k]){q.perks[k]=1; if(k===2)q.hp=mhp(q);}
  sfx(PERKS[k].j); voice("v_tous",1.5); say("ATOUT CACHÉ !","Tous les joueurs gagnent : "+PERKS[k].n,4); return true;
}
function tresor(){
  for(const q of W.p)if(!q.gone){award(q,750,q.x,q.y); for(const g of q.guns){g.m=magOf(g);g.res=resOf(g);g.rl=0;} q.gren=4;}
  rendreFromage(); voice("v_or",.6); say("TRÉSOR DORÉ !","750 points et munitions pour tout le monde",4);
}
function findCache(i,p){
  const z=W.z; if(z.dc>>i&1)return; z.dc|=1<<i; sfx("putake"); sfx("bell");
  const v=W.said=W.said||{};
  if(i===2){if(!v.atoutCache&&atoutPourTous())v.atoutCache=1;else tresor();return;}
  if(i===3){tresor();return;}
  const libre=[1,2,3,4].some(k=>W.p.some(q=>!q.gone&&!q.perks[k])), choix=["munitions","points","fromage","soin"]; if(libre&&!v.atoutCache)choix.push("atout");
  const c=choix[irand(choix.length)];
  if(c==="munitions"){for(const q of W.p){for(const g of q.guns){g.m=magOf(g);g.res=resOf(g);g.rl=0;} q.gren=4;} rendreFromage(); say("CACHETTE !","Munitions et grenades pour tout le monde",3);}
  else if(c==="points"){award(p,1500,p.x,p.y); say("CACHETTE !",p.name+" trouve un magot : 1500 points",3);}
  else if(c==="fromage"){donnerFromage(p); say("CACHETTE !",p.name+" trouve du super fromage",3);}
  else if(c==="soin"){for(const q of W.p){q.hp=mhp(q);q.safe=Math.max(q.safe,4);} say("CACHETTE !","Trousse de secours : tout le monde est soigné",3);}
  else if(atoutPourTous())v.atoutCache=1;
}
/* les joueurs d'un meme ecran trop loin du premier sont ramenes pres de lui */
function rapproche(){
  if(!telep||vue>=3)return; const loc=alive().filter(p=>p.seat!==undefined); if(loc.length<2)return; const a=loc[0];
  for(const p of loc.slice(1)){const dx=p.x-a.x,dy=p.y-a.y; if(Math.abs(dx-dy)*C>900||Math.abs(dx+dy)*C*SE>500){p.x=a.x+(p.seat%2?14:-14);p.y=a.y+10;collide(p,15,true);p.safe=Math.max(p.safe,1.5);sfx("perk0");say(p.name+" rejoint "+a.name,"",1.5);}}
}
/* le joueur 1 ouvre la marche : arrive au bout du chemin, toute l'equipe passe */
function exitsOf(){
  const m=MAPS[W.mi];
  if(m.road)return m.objs.filter(o=>o[0]===6).map(([k,x,y,par])=>({par,x:center(x),y:center(y),r:86}));
  if(W.mode!==5)return [];
  return m.objs.filter(o=>o[0]===6).map(([k,x,y,par])=>{const e=W.z.exits.find(e=>e.par===par); return e?{par,x:e.x,y:e.y,r:66}:{par,x:center(x),y:center(y),r:80};});
}
function stepExits(){
  const a=alive()[0]; if(!a||W.go||W.ask)return; const m=MAPS[W.mi], ex=exitsOf();
  if(!m.road&&W.mode===5){
    for(const e of W.z.exits){
      if(W.round>=3){ if(W.z.grid[e.cells[0]]===OBJ){for(const n of e.cells.slice(0,2))W.z.grid[n]=FLOOR; flow=null; say("LE CHEMIN DE BRUME EST OUVERT","La barrière est levée",3); sfx("door");} }
      else if(!(W.t<(W.vuBarriere||0))&&alive().some(p=>dist(p.x,p.y,(e.mouth[0]+.5+(e.dx?0:.5))*CELL,(e.mouth[1]+.5+(e.dx?.5:0))*CELL)<120)){W.vuBarriere=W.t+12; say("CHEMIN FERMÉ","La barrière s'ouvre à la manche 3",3); sfx("deny");}
    }
  }
  if(!ex.some(e=>dist(a.x,a.y,e.x,e.y)<e.r+60))a.sur=[W.mi,a.x,a.y];
  const e=ex.find(e=>dist(a.x,a.y,e.x,e.y)<e.r);
  if(!e){W.armed=true;return;} if(!W.armed)return; W.armed=false;
  if(!m.road&&W.round<3){say("LA BRUME EST TROP ÉPAISSE","Le chemin s'ouvre à la manche 3",3);sfx("deny");return;}
  const to=5+e.par;
  const go=m.road?{kind:"arrive",to,bonus:to!==W.roadFrom,other:e.par===m.a?m.b:m.a}:{kind:"foot",to};
  W.ask={go,arm:.6,x:e.x,y:e.y,r:e.r,pid:a.id,road:m.road?1:0};
}
/* le chemin de brume demande avant d'emmener : le jeu est fige pendant la question */
function repondreBrume(oui){
  const q=W.ask; if(!q||!(q.go||q.kind))return; W.ask=null;
  if(q.kind==='bus'){const p=W.p.find(p=>p.id===q.pid); if(oui&&p&&p.pts>=500){p.pts-=500;W.go={kind:"bus",to:q.to};} else sfx("deny"); return;}
  if(q.kind==='retour'){ if(oui&&W.marais)partirMarais(); else sfx("deny"); return;}
  if(oui){W.go=q.go; dying=[]; parts=[]; return;}
  sfx("deny");
  const p=W.p.find(p=>p.id===q.pid); if(!p)return;
  if(p.sur&&p.sur[0]===W.mi){p.x=p.sur[1];p.y=p.sur[2];}
  else { const dep=Math.floor(p.y/CELL)*N+Math.floor(p.x/CELL), vu=new Set([dep]), f=[dep];
    for(let h=0;h<f.length;h++){const c=f[h], x=center(c%N), y=center(c/N|0); if(W.z.grid[c]===FLOOR&&dist(x,y,q.x,q.y)>q.r+60){p.x=x;p.y=y;break;}
      for(const n of [c-1,c+1,c-N,c+N])if(!vu.has(n)&&W.z.grid[n]===FLOOR){vu.add(n);f.push(n);}} }
  p.safe=Math.max(p.safe,1.5); flow=null; flowT=0;
}
function stepAsk(inputs,dt){
  const q=W.ask; q.arm-=dt; if(q.arm>0)return;
  for(let i=0;i<W.p.length;i++){const p=W.p[i],inp=inputs[i]; if(!inp||p.seat===undefined||p.gone)continue;
    if(inp.pKnife){repondreBrume(false);return;} if(inp.pUse){repondreBrume(true);return;}}
}
/* sur la route, les abords des deux portails sont a l'abri : les monstres n'y entrent pas */
const ABRI=CELL*4.5;
const abrite=(x,y)=>{const m=MAPS[W.mi]; return !!m.road&&m.objs.some(o=>o[0]===6&&dist(x,y,center(o[1]),center(o[2]))<ABRI);};
/* la petite musique du distributeur quand on est juste a cote */
function stepJingles(){
  if(W.song&&W.song.t>0)return;
  for(const [k,x,y,par] of MAPS[W.mi].objs){ if(k!==1||(par&&!W.z.power))continue;
    if(!alive().some(p=>dist(p.x,p.y,center(x),center(y))<105))continue;
    if(W.t<(W.jn||0))return; W.jn=W.t+7; W.jl=W.jl||{}; const key=W.mi+":"+par; if(W.t<(W.jl[key]||0))return; W.jl[key]=W.t+30; sfx("j_perk"+par); return; }
}
function findBear(k){
  const z=W.z; if(z.bg>>k&1)return; z.bg|=1<<k; const n=z.bears.filter((b,i)=>z.bg>>i&1).length;
  sfx("ted"); for(const q of W.p)if(!q.gone)award(q,n<3?250:1000,q.x,q.y);
  if(n<3)say("OURSON CACHÉ "+n+" / 3","Il en reste "+(3-n)+" sur cette carte",3);
  else {const i=MAPSONG[baseOf(W.mi)]; W.song={i,t:SONGS[i]}; juke=null; unlock(i); voice("v_teddy",.8); nina("n_ted",4); say("LES 3 OURSONS !","Musique débloquée : "+TRACKS[i].t+", de "+TRACKS[i].a,6);}
}
/* Aventure : chaque carte s'ouvre sur des chemins de terre qui partent dans la brume */
const PASS={};
function passages(mi){
  if(PASS[mi])return PASS[mi];
  const m=MAPS[mi]; if(mi<5||m.road)return PASS[mi]=[];
  const g=Array.from(m.g,Number),out=[],used=new Set(),doors=new Set(); for(const d of m.doors)for(const [x,y] of d.c)doors.add(y*N+x);
  const lz=spots(mi).lz, pris=[]; if(lz){for(const c of [lz.door,...lz.gate])pris.push([c[0],c[1]]); for(let j=0;j<lz.h;j++)for(let i=0;i<lz.w;i++)pris.push([lz.x+i,lz.y+j]);}
  for(const [k,gx,gy,par] of m.objs){ if(k!==6)continue;
    const st=gy*N+gx,reg=new Set([st]),f=[st];
    for(let h=0;h<f.length;h++)for(const n of [f[h]-1,f[h]+1,f[h]-N,f[h]+N])if(n>0&&n<N*N&&!reg.has(n)&&!doors.has(n)&&(g[n]===FLOOR||g[n]===OBJ)){reg.add(n);f.push(n);}
    let best=null,bv=1e9;
    for(const L of [4,3,2]){ if(best)break; for(const c of reg){const x=c%N,y=c/N|0;
      for(const [dx,dy,pen] of [[0,-1,0],[-1,0,0],[0,1,3],[1,0,3]]){
        const px=dx?0:1,py=dx?1:0,at=(s,l)=>[x+dx*s+px*l,y+dy*s+py*l],I=(s,l)=>{const [u,v]=at(s,l);return (u<0||v<0||u>=N||v>=N)?-1:v*N+u;};
        if(![0,1].every(l=>g[I(0,l)]===FLOOR&&reg.has(I(0,l))&&g[I(1,l)]===WALL))continue;
        let ok=true; for(let s=2;s<=L&&ok;s++)for(let l=-1;l<=2;l++){const n=I(s,l),[u,v]=at(s,l); if(n<0||(l===0||l===1?g[n]!==EXT:(g[n]!==EXT&&g[n]!==WALL))||used.has(n)||pris.some(q=>Math.max(Math.abs(q[0]-u),Math.abs(q[1]-v))<=1)){ok=false;break;}}
        if(!ok||m.objs.some(o=>o[0]!==6&&[0,1].some(l=>{const [u,v]=at(0,l);return Math.abs(o[1]-u)+Math.abs(o[2]-v)<=1;})))continue;
        const cost=Math.abs(x-gx)+Math.abs(y-gy)+pen; if(cost<bv){bv=cost;
          const cells=[];for(let s=1;s<=L;s++)for(let l=0;l<2;l++)cells.push(I(s,l));
          const end=[I(L,0),I(L,1)],[u,v]=at(L,0);
          best={par,gate:st,cells,end,mouth:[x,y],x:(u+.5+px*.5)*CELL,y:(v+.5+py*.5)*CELL,dx,dy};}
      }}}
    if(best){out.push(best);for(const n of best.cells)used.add(n);}
  }
  return PASS[mi]=out;
}
function makeZone(mi){
  const m=MAPS[mi];
  const z={grid:Uint8Array.from(m.g,Number),boards:new Uint8Array(N*N),objAt:{},doorAt:{},winAt:{},doors:m.doors.map(d=>({p:d.p,room:d.room,c:d.c,open:false,axis:d.c[0][1]===d.c[1][1]?'x':'y'})),
    power:false,forge:{st:0,t:0,g:null},found:false};
  for(const [x,y] of m.wins){const i=y*N+x; z.boards[i]=6; const t=z.grid[i-1],u=z.grid[i+1]; z.winAt[i]={x,y,axis:(t===WALL||t===WINDOW||u===WALL)?'x':'y'};}
  for(const d of z.doors)for(const [x,y] of d.c){z.grid[y*N+x]=DOOR; z.doorAt[y*N+x]=d;}
  z.exits=passages(mi); z.path=new Set();
  z.props=m.props.filter(p=>!z.exits.some(e=>e.cells.some(n=>Math.abs(n%N-p[2])<=1&&Math.abs((n/N|0)-p[3])<=1)));
  const spots=[];
  for(const [k,x,y,p] of m.objs){const i=y*N+x, o={k,x,y,p,axis:(z.grid[i-N]===WALL||z.grid[i-N]===WINDOW)?'x':'y'}; z.objAt[i]=o; if(k===4)spots.push(o);}
  for(const e of z.exits){delete z.objAt[e.gate]; z.grid[e.gate]=FLOOR; for(const n of e.cells){z.grid[n]=FLOOR;z.path.add(n);}}
  if(W.round<3)for(const e of z.exits)for(const n of e.cells.slice(0,2))z.grid[n]=OBJ;
  z.box={spots,i:0,uses:0,max:4+irand(5),st:0,t:0,w:0,owner:0};
  z.decor=m.road?[]:decorSpots(mi); z.tables=m.road?[]:tableSpots(mi,z.decor); z.bg=0; z.dc=0; for(const d of z.decor.concat(z.tables))z.grid[d.cell[1]*N+d.cell[0]]=OBJ;
  z.bears=z.decor.filter(d=>d.b>=0).sort((a,b)=>a.b-b.b).map(d=>({c:d.cell,x:d.x,y:d.y}));
  return z;
}
function newPlayer(id,name){
  return {id,name,x:0,y:0,a:1.57,hp:100,hurt:0,safe:0,pts:500,guns:[newGun(5)],sel:0,cheese:0,from:false,alt:-1,cd:0,knife:0,firing:0,walk:0,moving:false,gren:2,perks:[0,0,0,0,0],revives:0,rep:0,repPts:0,kills:0,down:0,dead:false,revive:0,prompt:""};
}
function enterZone(mi,sx,sy){
  if(!W.zones[mi])W.zones[mi]=makeZone(mi);
  W.mi=mi; W.z=W.zones[mi]; W.ask=null; W.armed=false; W.zb=[]; W.items=[]; W.gr=[]; W.ground=[]; W.cheese=null; fx=[]; W.shots=[]; W.booms=[];
  const m=MAPS[mi], x0=sx===undefined?m.start[0]:sx, y0=sy===undefined?m.start[1]:sy;
  W.p.forEach((p,i)=>{ const off=[[0,0],[1,0],[0,1],[1,1]][i]; let x=x0+off[0],y=y0+off[1]; if(W.z.grid[y*N+x]!==FLOOR){x=x0;y=y0;} p.x=center(x); p.y=center(y); p.safe=Math.max(p.safe,1.5); });
  flow=null; flowT=0;
  if(typeof liberer==='function')liberer();
}
let fx=[],parts=[],dying=[];
function startGame(mode,players){
  W={mode,seed:1+irand(1e9),song:null,nk:0,ground:[],cheese:null,p:players,zones:{},mi:0,round:0,pause:4,left:0,spawn:0,zb:[],items:[],gr:[],shots:[],booms:[],insta:0,dbl:0,libre:0,groan:2,drops:0,dogRound:false,brute:0,roadT:0,pieces:0,secret:0,msg:null,travel:null,over:0,zid:1,t:0};
  parts=[];dying=[];later=[];
  const tour=mode===5;
  enterZone(tour?5:mode);
  initStory();
  say(tour?"LA GRANDE TOURNÉE":MAPS[W.mi].name, players.length>1?players.length+" joueurs : la horde sera plus forte":(tour?"Quelqu'un vous appelle à la radio...":"Survis le plus longtemps possible"),3.5);
  voice("v_start",.3); startMusic();
}
const np=()=>Math.max(1,W.p.filter(p=>!p.gone).length);
const alive=()=>W.p.filter(p=>!p.dead&&!p.gone&&!p.aboard&&p.down<=0);

/* ---------- carte ---------- */
const tileAt=(x,y)=>(x<0||y<0||x>=N||y>=N)?WALL:W.z.grid[y*N+x];
function bfs(src){
  const fl=new Int16Array(N*N).fill(-1); if(!src)flow=fl;
  const q=[]; let h=0;
  for(const c of src||alive().map(p=>Math.floor(p.y/CELL)*N+Math.floor(p.x/CELL))){ if(fl[c]<0){fl[c]=0;q.push(c);}}
  const g=W.z.grid;
  while(h<q.length){
    const c=q[h++],x=c%N,y=c/N|0,d=fl[c]+1;
    for(const n of [x>0?c-1:-1,x<N-1?c+1:-1,y>0?c-N:-1,y<N-1?c+N:-1]){
      if(n<0||fl[n]>=0)continue; const t=g[n]; if(g[c]===EXT&&t!==EXT)continue; if(t===EXT&&W.z.path&&W.z.path.has(c))continue; if(t===FLOOR||t===WINDOW||t===EXT){fl[n]=d;q.push(n);}
    }
  }
  return fl;
}
function collide(e,r,isPlayer){
  const cx=Math.floor(e.x/CELL),cy=Math.floor(e.y/CELL);
  for(let j=cy-1;j<=cy+1;j++)for(let i=cx-1;i<=cx+1;i++){
    const t=tileAt(i,j);
    if(!(t===WALL||t===DOOR||t===OBJ||(isPlayer&&(t===WINDOW||t===EXT))))continue;
    const nx=clamp(e.x,i*CELL,i*CELL+CELL),ny=clamp(e.y,j*CELL,j*CELL+CELL),dx=e.x-nx,dy=e.y-ny,d=Math.hypot(dx,dy);
    if(d<r){ if(d>.001){e.x=nx+dx/d*r;e.y=ny+dy/d*r;} else e.y=e.y>j*CELL+32?j*CELL+CELL+r:j*CELL-r; }
  }
}
function sight(x1,y1,x2,y2){
  const n=Math.floor(dist(x1,y1,x2,y2)/20)+1;
  for(let i=1;i<n;i++){const t=tileAt(Math.floor((x1+(x2-x1)*i/n)/CELL),Math.floor((y1+(y2-y1)*i/n)/CELL)); if(t===WALL||t===DOOR)return false;}
  return true;
}

/* ---------- points et degats ---------- */
function award(p,n,x,y){ if(W.dbl>0)n*=2; p.pts+=n; if(x!==undefined)parts.push({x,y,t:"+"+n,l:.9,c:PCOL[W.p.indexOf(p)]}); }
function blood(x,y){ for(let i=0;i<4;i++)parts.push({x,y,z:30+rand(0,20),vx:rand(-60,60),vy:rand(-60,60),vz:rand(0,90),l:.4}); }
function hitZ(z,dm,p,melee,quiet){
  if(z.dead)return;
  if(z.ghost&&!quiet&&W.insta<=0)return;
  if(W.insta>0&&!z.boss&&z.k!==10)dm=z.hp+1;
  if(z.k===10&&!quiet)dm*=.75;
  z.hp-=dm; z.flash=.08; blood(z.x,z.y);
  if(z.hp<=0){
    z.dead=true;
    if(z.santa){ hoho(); sfx('puspawn'); shake=.3; for(let n=0;n<2;n++)W.items.push({x:z.x+n*44-22,y:z.y+n*20,k:irand(PUS.length),t:30}); for(const q of W.p)if(!q.gone)award(q,500,q.x,q.y); W.booms.push({x:z.x,y:z.y,t:.4,r:110}); say("JOYEUX NOËL !","+500 pièces pour tout le monde",3); }
    if(z.k===8){W.booms.push({x:z.x,y:z.y,t:.4,r:75,green:true});sfx("boom");for(const q of alive())if(dist(q.x,q.y,z.x,z.y)<80)hurtP(q,35);}
    if(z.k===10){W.booms.push({x:z.x,y:z.y,t:.4,r:80});sfx('boom');shake=.35;W.items.push({x:z.x,y:z.y,k:irand(PUS.length),t:26});sfx('puspawn');for(const q of W.p)if(!q.gone)award(q,500,q.x,q.y);say('MÉCA DÉTRUIT','+500 pour toute l\'équipe',2.5);}
    if(z.k===9){if(MAPS[W.mi].road){W.z.clean=true;say("LA BRUME SE DISSIPE","Plus aucun monstre ne reviendra ici",3);} W.items.push({x:z.x,y:z.y,k:irand(PUS.length),t:26});sfx("puspawn");for(const q of W.p)if(!q.gone)award(q,750,q.x,q.y);}
    if(p){p.kills++; if(p.kills%15===0)hero("h_kill",1,p);}
    if(!quiet&&p)award(p,(melee?130:60)+(z.brute?150:0)+(z.k>4?40:0)+(z.k===10?150:0),z.x,z.y);
    if(!z.santa)dying.push({x:z.x,y:z.y,a:z.a,k:z.k,t:0}); fx.push({x:z.x,y:z.y,r:rand(12,20),t:rand(150,180)}); if(fx.length>60)fx.shift();
    if(z.boss)bossDown();
    else if(z.k!==4&&z.k!==9&&z.k!==10&&tileAt(z.x/CELL|0,z.y/CELL|0)===FLOOR&&!W.items.length&&W.drops<4&&Math.random()<.05){W.items.push({x:z.x,y:z.y,k:irand(PUS.length),t:26});W.drops++;sfx("puspawn");}
  } else if(!quiet&&p)award(p,10);
}
function explode(x,y,r,dm,p,selfhurt){
  W.booms.push({x,y,t:.4,r}); sfx("boom"); shake=.3;
  for(const z of W.zb){const d=dist(x,y,z.x,z.y); if(!z.dead&&d<r&&sight(x,y,z.x,z.y))hitZ(z,dm*(1-.4*d/r),p,false);}
  if(selfhurt&&p&&!p.perks[2]&&dist(x,y,p.x,p.y)<r*.6&&p.safe<=0){p.hp=Math.max(1,p.hp-40);p.hurt=4;}
}
function takeItem(it,p){
  sfx("putake"); voice(PUS[it.k][2],it.k===3?0:.25);
  if(it.k===0){for(const q of W.p){for(const g of q.guns){g.m=magOf(g);g.res=resOf(g);g.rl=0;} q.gren=4;} rendreFromage();}
  else if(it.k===5){W.libre=30;say("BOÎTES GRATUITES","Toutes les boîtes, pendant 30 secondes",3);}
  else if(it.k===6){for(const q of W.p)if(!q.gone)award(q,400,q.x,q.y);}
  else if(it.k===1)W.insta=30;
  else if(it.k===2)W.dbl=30;
  else if(it.k===3){sfx("nuke");W.nk=1.8;shake=.8;for(const z of W.zb)if(!z.dead&&!z.boss&&!z.santa&&z.k!==10){W.booms.push({x:z.x,y:z.y,t:.4,r:50});hitZ(z,z.hp+1,p,false,true);} for(const q of W.p)award(q,400);}
  else {for(const [x,y] of MAPS[W.mi].wins)W.z.boards[y*N+x]=6; sfx("board"); for(const q of W.p)award(q,200);}
}

/* ---------- armes ---------- */
const cur=p=>p.guns[p.sel];
function giveGun(p,g){
  if(p.guns.length<2){p.guns.push(g);p.sel=p.guns.length-1;}
  else { let x=p.x-Math.cos(p.a||0)*75,y=p.y-Math.sin(p.a||0)*75; if(tileAt(Math.floor(x/CELL),Math.floor(y/CELL))!==FLOOR){x=p.x;y=p.y;}
    W.ground.push({x,y,g:p.guns[p.sel],t:15}); p.guns[p.sel]=g; }   /* l'ancienne reste 15 s au sol */
  p.cd=.3; }
const hasGun=(p,w)=>p.guns.find(g=>g.w===w);
function reload(p){ const g=cur(p); if(!g||g.rl>0||g.m>=magOf(g)||g.res<=0)return; g.rl=g.rlMax=WP[g.w].rel*lvl(p,3,[.5,.38,.27]); sfx("recharge"); hero("h_reload",.25,p); }
function target(p,range,aim){
  let best=null,bs=1e9;
  for(const z of W.zb){
    if(z.dead||z.born>0||z.ally>0||z.ghost)continue; const d=dist(p.x,p.y,z.x,z.y); if(d>range)continue;
    let sc=d;
    if(aim!==null){let da=Math.abs(Math.atan2(z.y-p.y,z.x-p.x)-aim)%(Math.PI*2); if(da>Math.PI)da=Math.PI*2-da; if(da>.6&&d>50)continue; sc=d+da*300;}
    if(sc<bs&&sight(p.x,p.y,z.x,z.y)){best=z;bs=sc;}
  }
  return best;
}
function knife(p){
  if(p.knife>0)return; p.knife=.55; sfx("knife");
  const z=target(p,78,null); if(z){p.a=Math.atan2(z.y-p.y,z.x-p.x); hitZ(z,150,p,true);}
}
function fire(p,aim){
  const g=cur(p); if(!g){knife(p);return;}
  const w=WP[g.w], U=g.lv>0&&w.upx||{}, rg=U.rg||w.rg, boom=U.boom||w.boom, multi=U.multi||w.multi, z=target(p,rg,aim);
  if(z)p.a=Math.atan2(z.y-p.y,z.x-p.x); else if(aim!==null)p.a=aim;
  if(p.cd>0||g.rl>0)return;
  if(!z&&aim===null)return;
  if(g.m<=0){ if(g.res>0)reload(p); else {sfx("empty");hero("h_empty",.5,p);p.cd=.3; if(p.guns.length>1&&p.guns[p.sel^1].res+p.guns[p.sel^1].m>0)p.sel^=1;} return; }
  p.cd=w.cd*lvl(p,1,[.75,.68,.6]); g.m--; p.firing=.09; sfx(w.s);
  let dm=w.dm*(U.dm||1)*[1,2.5,4.5][g.lv||0]*lvl(p,1,[1.35,1.6,1.9]);
  const tx=z?z.x:p.x+Math.cos(p.a)*rg*.8, ty=z?z.y:p.y+Math.sin(p.a)*rg*.8;
  if(!w.melee)W.shots.push({k:g.w,x:p.x,y:p.y,x2:tx,y2:ty,t:g.w>=15&&g.w<=18||g.w>=30?.18:.07,c:g.mod>=0?MODS[g.mod].c:(g.w===12?'#78ff8c':(g.up?'#dc82ff':(g.w===1?'#6cf':'#ffeea0')))});
  if(boom){ if(z||g.w===32){explode(tx,ty,boom,dm,p,g.w===11); if(w.glace)for(const q of W.zb)if(!q.dead&&!q.boss&&dist(tx,ty,q.x,q.y)<boom+12)q.ice=g.lv>0?2.4:1.3; if(g.w===31&&window.NOEL)hoho();} }
  else if(multi){let n=0; for(const q of W.zb){if(n>=multi)break; if(!q.dead&&dist(tx,ty,q.x,q.y)<(U.rg?110:70)&&dist(p.x,p.y,q.x,q.y)<rg+20){hitZ(q,dm,p,false);n++;
      if(g.w===19&&!q.boss){const a=Math.atan2(q.y-p.y,q.x-p.x);q.x+=Math.cos(a)*34;q.y+=Math.sin(a)*34;collide(q,11,false);}}}}
  else if(w.pierce){const ax=tx-p.x,ay=ty-p.y,al=Math.hypot(ax,ay)||1; for(const q of W.zb){const bx=q.x-p.x,by=q.y-p.y; if(!q.dead&&bx*ax+by*ay>0&&Math.abs(bx*ay-by*ax)/al<28&&Math.hypot(bx,by)<rg&&sight(p.x,p.y,q.x,q.y))hitZ(q,dm,p,false);}}
  else if(z){hitZ(z,dm,p,false); if(g.w===18&&!z.boss)z.ice=g.lv>0?1.2:.5;}
  if(g.mod>=0&&z)proc(p,g,z,dm);
  if(g.m===0)reload(p);
}
function proc(p,g,z,dm){
  const M=g.mod,rate=WP[g.w].cd; if(p.proc>W.t||Math.random()>MODS[M].p*clamp(rate*3,.5,2.2))return; p.proc=W.t+.5;
  if(M===0){let a=z,done=new Set([z]);for(let i=0;i<4;i++){let b=null,bd=190;for(const q of W.zb){const d=dist(a.x,a.y,q.x,q.y);if(!q.dead&&!q.ally&&!done.has(q)&&d<bd){bd=d;b=q;}} if(!b)break; done.add(b);W.shots.push({x:a.x,y:a.y,x2:b.x,y2:b.y,t:.16,c:'#7fd8ff',bolt:true});hitZ(b,dm*.8+120,p,false);a=b;} sfx("ray");}
  else if(M===1){for(const q of W.zb)if(!q.dead&&!q.ally&&dist(q.x,q.y,z.x,z.y)<80){q.burn=3;q.burnDm=dm*.5+60;q.burnBy=W.p.indexOf(p);}}
  else if(M===2){for(const q of W.zb)if(!q.dead&&!q.ally&&dist(q.x,q.y,z.x,z.y)<80){q.ice=q.boss||q.k>=9?.6:2.6;}}
  else if(M===3){if(!z.dead&&!z.boss&&z.k<9&&!W.zb.some(q=>q.ally>0&&!q.dead)){z.ally=9;z.ghost=false;z.burn=0;z.ice=0;z.cd=.3;W.booms.push({x:z.x,y:z.y,t:.4,r:45,green:true});sfx("perk3");}}
  else explode(z.x,z.y,95,dm*.7+150,p,false);
}
function grenade(p){
  if(p.gren<=0){sfx("deny");return;}
  const z=target(p,330,null); let tx=z?z.x:p.x+Math.cos(p.a)*190, ty=z?z.y:p.y+Math.sin(p.a)*190;
  if(!sight(p.x,p.y,tx,ty)){tx=p.x;ty=p.y;}
  p.gren--; W.gr.push({sx:p.x,sy:p.y,tx,ty,t:0,p:W.p.indexOf(p)}); sfx("knife");
}
/* le super fromage : en plus des grenades ; une fois trouve, MUNITIONS MAX le rend */
function donnerFromage(p){ if(!p.from)W.fro={t:10,age:0,n:(W.fro?W.fro.n:0)+1,qui:p.name}; p.from=true; p.cheese=Math.min(3,p.cheese+2); }
function rendreFromage(){ for(const q of W.p)if(!q.gone&&q.from)q.cheese=Math.max(q.cheese,2); }
function lancerFromage(p){
  if(p.cheese>0&&!W.cheese){
    let tx=p.x+Math.cos(p.a)*230, ty=p.y+Math.sin(p.a)*230; if(!sight(p.x,p.y,tx,ty)||tileAt(tx/CELL|0,ty/CELL|0)!==FLOOR){tx=p.x;ty=p.y;}
    p.cheese--; W.cheese={sx:p.x,sy:p.y,x:tx,y:ty,t:0,p:W.p.indexOf(p),flow:null}; sfx("knife"); return; }
  if(p.from)sfx("deny");
}
function crawlify(z){ z.k=5; z.brute=false; z.sp=30+rand(0,12); z.hp=Math.max(1,Math.min(z.hp,zhp(Math.max(1,W.round))*.5)); z.flash=.1; z.cd=.8; blood(z.x,z.y); blood(z.x,z.y); }
/* la grenade tue au centre et laisse des rampants autour : gardez-en un pour visiter la carte */
let hohoT=0;
function hoho(){const t=performance.now(); if(t-hohoT<1700)return; hohoT=t; sfx('hoho');}
function grenadeBoom(x,y,dm,p){
  W.booms.push({x,y,t:.4,r:135}); sfx("boom"); if(window.NOEL)hoho(); shake=.3; let n=0;
  for(const z of W.zb){const d=dist(x,y,z.x,z.y); if(z.dead||d>150||!sight(x,y,z.x,z.y))continue;
    if(!z.boss&&z.k<3&&W.insta<=0&&d>26&&(n===0||Math.random()<.6)){crawlify(z);n++;if(p)award(p,50,z.x,z.y);}
    else hitZ(z,dm*(1-.4*Math.min(d,135)/135),p,false);}
  if(n)sfx("crawl");
  if(p&&!p.perks[2]&&dist(x,y,p.x,p.y)<80&&p.safe<=0){p.hp=Math.max(1,p.hp-40);p.hurt=4;}
}
function stepCheese(dt){
  const c=W.cheese; if(!c)return; const was=c.t; c.t+=dt; if(c.t<.6)return;
  if(was<.6){sfx("cheese");voice("v_cheese",.4);say("SUPER FROMAGE","Ça pue... et ils adorent ça !",2.5);}
  if(!c.flow||(c.ft-=dt)<=0){c.flow=bfs([Math.floor(c.y/CELL)*N+Math.floor(c.x/CELL)]);c.ft=.5;}
  if(c.t>9.6){ const p=W.p[c.p]; W.cheese=null; shake=.6; W.booms.push({x:c.x,y:c.y,t:.4,r:240,green:true}); for(let i=0;i<8;i++)W.booms.push({x:c.x+rand(-150,150),y:c.y+rand(-150,150),t:.4,r:70});
    sfx("boom"); sfx("nuke"); for(const z of W.zb)if(!z.dead&&dist(z.x,z.y,c.x,c.y)<260)hitZ(z,z.boss?4000:z.hp+1,p,false); }
}
function souffler(p){ W.booms.push({x:p.x,y:p.y,t:.4,r:150,blue:true}); for(const z of W.zb){ if(z.dead)continue; const d=dist(z.x,z.y,p.x,p.y); if(z.boss||z.santa){ z.cd=Math.max(z.cd,4); } else if(d<420){hitZ(z,z.hp+1,null,false,true);W.left++;} } W.spawn=Math.max(W.spawn,6); }
function hurtP(p,dm){
  if(p.aboard||abrite(p.x,p.y))return;
  if(p.safe>0||p.down>0||p.dead)return;
  p.hp-=dm; p.hurt=4; sfx("hurt"); shake=.25; if(p.hp>0&&p.hp<60)hero("h_hurt",.6,p);
  if(p.hp>0)return;
  p.hp=0;
  if(p.perks[0]){ p.selfRev=p.perks[0]; p.perks=[0,0,0,0,0]; p.down=2.4; p.revive=0; p.dive=0; sfx("perk0"); say("SECOND SOUFFLE !",p.name+" se relève tout seul...",2.4); souffler(p); return; }
  if(np()>1&&alive().some(q=>q!==p)){ p.down=30; p.revive=0; p.perks=[0,0,0,0,0]; say(p.name+" est à terre","Un coéquipier doit le relever",3); nina("n_down",.8,true); }
  else { p.dead=true; checkOver(); }
}
function checkOver(){
  if(W.over||alive().length||W.p.some(p=>(p.aboard||p.selfRev)&&!p.gone))return;
  W.over=.01; W.ask=null; stopMusic(); W.sub=null; W.nq=[]; W.msg=null; taire(/^([ngckhv]_|rennes)/); voixFin=0; sfx("over"); voice("v_over",.8);
  if(W.round>best){best=W.round; try{localStorage.setItem('bz_best',best);}catch(e){}}
}

/* ---------- ce qui est a portee ---------- */
function offers(p){
  let best=null,bd=1e9;
  const off=(cx,cy,r,label,fn,hold)=>{const d=dist(center(cx),center(cy),p.x,p.y); if(d<r&&d<bd){bd=d;best={label,fn,hold};}};
  const z=W.z, m=MAPS[W.mi], deny=t=>()=>{sfx("deny"); if(t)say(t,"",1.4);};
  const pay=n=>{ if(p.pts<n){sfx("deny"); if(W.t>=(p.pauvre||0)){p.pauvre=W.t+5; sfx(sienne("h_poor",p));} return false;} p.pts-=n; return true; };
  for(const q of W.p)if(q!==p&&q.down>0&&!q.dead&&dist(p.x,p.y,q.x,q.y)<90)return {label:"Relever "+q.name+" (maintenir)",hold:true,revive:q};
  for(const d of z.doors)if(!d.open)for(const [x,y] of d.c)off(x,y,88,"Ouvrir la porte : "+d.p,()=>{ if(!pay(d.p))return; d.open=true; for(const [a,b] of d.c)z.grid[b*N+a]=FLOOR; sfx("door"); shake=.25; flow=null; say(m.rooms[d.room]?"Nouvelle zone ouverte":"Porte ouverte","",2); });
  for(const [k,x,y,par] of m.objs){
    const o=z.objAt[y*N+x];
    if(k===0){const g=hasGun(p,par),w=WP[par];
      if(g){const c=g.lv>1?7000:(g.up?4500:w.buy/2); off(x,y,86,"Balles "+nameOf(g)+" : "+c,()=>{ if(g.m>=magOf(g)&&g.res>=resOf(g))return deny("Munitions pleines")(); if(pay(c)){g.m=magOf(g);g.res=resOf(g);g.rl=0;sfx("buy");} });}
      else off(x,y,86,w.n+" : "+w.buy,()=>{ if(pay(w.buy)){giveGun(p,newGun(par));sfx("buy");} });}
    else if(k===1){const P=PERKS[par],lv=p.perks[par];
      if(lv>=3)off(x,y,86,P.n+" : niveau 3, au maximum",deny());
      else if(par&&!z.power)off(x,y,86,"Il faut d'abord le courant",deny());
      else { const cout=prixAtout(par,lv); off(x,y,86,P.n+(lv?" niveau "+(lv+1):"")+" : "+cout+" ("+PDESC[par][lv]+")",()=>{ if(par===0&&!lv&&p.revives>=3)return deny("Plus de Second Souffle")(); if(pay(cout)){p.perks[par]=lv+1;sfx(P.j);sfx('machine');voice('potion',.8);voice("v_perk"+par,1.3); if(par===0&&!lv)p.revives++; if(par===2)p.hp=mhp(p);} }); }}
    else if(k===2){ if(!z.power&&W.mode===5&&W.mi===5&&!conteFini())off(x,y,86,"Écoute d'abord Nina",deny());
      else if(!z.power)off(x,y,86,"Allumer le courant",()=>{z.power=true;sfx("power");voice("v_power",1.2);say("LE COURANT REVIENT","Atouts et Forge activés",3);}); }
    else if(k===3){const f=z.forge, me=W.p.indexOf(p);
      if(!z.power)off(x,y,92,"Forge : il faut le courant",deny());
      else if(f.st===2&&f.owner===me)off(x,y,92,"Reprendre "+nameOf(f.g),()=>{const g=f.g;g.m=magOf(g);g.res=resOf(g);g.rl=0;giveGun(p,g);f.st=0;sfx("buy");
          if(f.job==="mod")say("MOD "+MODS[g.mod].n.toUpperCase(),MODS[g.mod].d,3); else say(nameOf(g),"Camouflage "+CAMOS[g.camo],3);});
      else if(f.st===0){const g=cur(p), cost=!g?5000:[5000,10000,2500][g.lv];
        off(x,y,92,!g||g.lv===0?"Forger ton arme : 5000":(g.lv===1?"Surforger : 10000":(g.mod<0?"Mod d'arme au hasard : 2500":"Changer le mod "+MODS[g.mod].n+" : 2500")),()=>{ if(!g)return deny("Aucune arme")(); if(!pay(cost))return;
          if(g.lv<2){g.lv++;g.up=true;g.camo=other(g.camo,CAMOS.length);f.job="up";} else {g.mod=other(g.mod,MODS.length);f.job="mod";}
          f.g=g;f.st=1;f.t=3.2;f.owner=me;p.guns.splice(p.sel,1);p.sel=0;sfx("forge");});}}
    else if(k===4){const bx=boiteDe(z,o), me=W.p.indexOf(p); if(!bx)continue;
      if(bx.st===0)off(x,y,92,W.libre>0?"Boîte GRATUITE !":"Boîte mystère : 950",()=>{ const cadeau=W.libre>0; if(cadeau||pay(950)){bx.st=1;bx.t=3.6;if(!cadeau)bx.uses++;bx.gratis=cadeau;bx.owner=me;sfx("box");hero("h_box",.4,p);} });
      else if(bx.st===2&&bx.owner===me)off(x,y,92,"Prendre : "+WP[bx.w].n,()=>{ if(bx.w===14){donnerFromage(p);bx.st=0;sfx("buy");return;} const g=hasGun(p,bx.w); if(g){g.m=magOf(g);g.res=resOf(g);} else giveGun(p,newGun(bx.w)); bx.st=0;sfx("buy");hero("h_weapon",.8,p);});}
    else if(k===5){
      if(W.mode!==5)off(x,y,90,"Le bus ne passe qu'en Grande Tournée",deny());
      else if(W.round<3)off(x,y,90,"Le bus partira à la manche 3",deny());
      else if(W.q.core)off(x,y,90,"Le bus refuse le cristal",()=>{nina("n_bus",0,true);sfx("deny");});
      else {const nx=5+(baseOf(W.mi)+1)%5; off(x,y,90,"Prendre le bus vers "+MAPS[nx].name+" : 500",()=>{ if(p.pts<500){pay(500);return;} W.ask={kind:'bus',to:nx,pid:p.id,arm:.6,road:0}; });}}
    else if(k===6){}
  }
  if(!best)for(const [x,y] of m.wins){const i=y*N+x; if(z.boards[i]<6)off(x,y,90,"Réparer (maintenir)",()=>{ if(p.rep>0)return; p.rep=.5; z.boards[i]++; sfx("board"); if(p.repPts<200){const g=Math.min(10,200-p.repPts);p.repPts+=g;award(p,W.dbl>0?g/2:g);} },true);}
  z.bears.forEach((b,k)=>{ if(!(z.bg>>k&1))off(b.x/CELL-.5,b.y/CELL-.5,98,"Ramasser l'ourson caché",()=>findBear(k)); });
  const devantBoite=best&&/^(Boîte|Prendre : )/.test(best.label);
  for(const q of W.ground)if(!devantBoite)off(q.x/CELL-.5,q.y/CELL-.5,54,"Ramasser "+nameOf(q.g),()=>{ const i=W.ground.indexOf(q); if(i<0)return; const h=hasGun(p,q.g.w); if(h){h.res=Math.min(resOf(h),h.res+q.g.res+q.g.m);W.ground.splice(i,1);} else {W.ground.splice(i,1);giveGun(p,q.g);} sfx("buy"); });
  questOffers(p,off);
  return best;
}

/* ---------- joueurs ---------- */
function degager(p){
  const cx=Math.floor(p.x/CELL),cy=Math.floor(p.y/CELL),t=tileAt(cx,cy);
  if(!(t===WALL||t===DOOR||t===OBJ||t===WINDOW))return;
  for(let r=1;r<6;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(tileAt(cx+i,cy+j)===FLOOR){p.x=center(cx+i);p.y=center(cy+j);return;}
}
function stepPlayer(p,inp,dt){
  p.prompt="";
  if(p.dead||p.gone)return;
  if(p.aboard){const h=W.heli; if(h.st===3){p.prompt="Descendre de l'hélico"; if(inp.pUse||inp.pKnife){p.aboard=false;p.y+=60;p.safe=2;}} return;}
  if(p.selfRev&&p.down<=0)p.selfRev=0;
  if(p.selfRev){ p.down-=dt; p.revive=Math.min(3,3*(1-p.down/2.4)); if(p.down<=0){ const lv=p.selfRev; p.selfRev=0; p.down=0; p.revive=0; p.hp=100; p.safe=[8,9,11][lv-1]; sfx("perk0"); voice(sienne("h_revive",p),.3); souffler(p); say(p.name+" est de retour !","Tes atouts sont perdus : rachète-les",3); } return; }
  if(p.down>0){ p.down-=dt; if(p.down<=0){p.dead=true;say(p.name+" est mort","Il reviendra à la prochaine manche",3);checkOver();} else checkOver(); return; }
  degager(p);
  let mx=inp.mx,my=inp.my,ml=Math.hypot(mx,my);
  p.moving=ml>.25;
  p.dive=(p.dive||0)-dt; p.dcd=(p.dcd||0)-dt;
  if(inp.pDive&&p.dcd<=0){ if(p.moving)p.a=Math.atan2(my/SE-mx/1,mx+my/SE); p.dive=.6; p.dva=p.a; p.dcd=p.perks[4]?.65:1.3; p.safe=Math.max(p.safe,.45); sfx("plonge"); }
  if(p.dive>0){ const v=(p.dive>.18?520:90)*dt; p.x+=Math.cos(p.a)*v; collide(p,15,true); p.y+=Math.sin(p.a)*v; collide(p,15,true); p.moving=false; }
  else if(p.moving){
    if(ml>1){mx/=ml;my/=ml;}
    let wx=(mx+my/SE),wy=(my/SE-mx); const l=Math.hypot(wx,wy)||1, sp=(window.APK?256:205)*lvl(p,4,[1.07,1.11,1.15])*Math.min(1,ml)*(MAPS[W.mi].road?1.45:1); wx=wx/l*sp; wy=wy/l*sp;
    p.walk+=dt*13; if(!MAPS[W.mi].road&&Math.floor(p.walk/Math.PI)!==Math.floor((p.walk-dt*13)/Math.PI))play('pas',.22); p.a=Math.atan2(wy,wx);
    p.x+=wx*dt; collide(p,15,true); p.y+=wy*dt; collide(p,15,true);
  }
  let aim=null;
  if(Math.hypot(inp.ax,inp.ay)>.35)aim=Math.atan2(inp.ay/SE-inp.ax,inp.ax+inp.ay/SE);
  p.cd-=dt; p.knife-=dt; p.firing-=dt; p.rep-=dt; p.safe-=dt;
  if(p.hurt>0)p.hurt-=dt; else {const mh=mhp(p); if(p.hp<mh)p.hp=Math.min(mh,p.hp+(p.perks[2]?150:60)*dt);}
  const g=cur(p); if(g&&g.rl>0){g.rl-=dt; if(g.rl<=0){const n=Math.min(magOf(g)-g.m,g.res);g.m+=n;g.res-=n;g.rl=0;}}
  const o=offers(p);
  if(o){ p.prompt=o.label;
    if(o.revive){ if(inp.use){o.revive.revive+=dt*(p.perks[0]?p.perks[0]+1:1); if(o.revive.revive>=3){const q=o.revive;q.down=0;q.hp=100;q.safe=3;award(p,100);sfx("perk0");say(q.name+" est relevé","",2);}} else o.revive.revive=0; }
    else if(o.hold){ if(inp.use)o.fn(); }
    else if(inp.pUse)o.fn();
  }
  if(inp.pKnife)knife(p);
  if(inp.pNade)grenade(p);
    if(inp.pCheese)lancerFromage(p);
  if(inp.pReload)reload(p);
  if(inp.pSwitch&&p.guns.length>1){cur(p).rl=0;p.sel^=1;p.cd=.3;sfx("reload");}
  if(inp.fire||aim!==null)fire(p,aim);
  for(let i=W.items.length-1;i>=0;i--){const it=W.items[i]; if(dist(p.x,p.y,it.x,it.y)<34){W.items.splice(i,1);takeItem(it,p);}}
}
function bossDown(){
  W.q.s=8; sfx("nuke"); finir();
  for(const p of W.p){ if(p.gone)continue; award(p,10000); p.dead=false; p.down=0; p.perks=[1,1,1,1,1]; p.hp=250; p.revives=0; const g=newGun(12); g.up=true; g.lv=1; g.camo=2; g.m=magOf(g); g.res=resOf(g); const h=hasGun(p,12); if(h)Object.assign(h,g); else giveGun(p,g); }
  say("HISTOIRE TERMINÉE !","Tous les atouts + Rayon noir + 10000",6);
}

/* ---------- zombies ---------- */
/* k : 0,1,2 zombie ; 3 brute ; 4 chien */
const zhp=r=>(r<10?110*r+55:Math.floor(1045*Math.pow(1.11,r-9)))*(1+.15*(np()-1));
function addZ(o){ W.zb.push(Object.assign({id:W.zid++,a:0,flash:0,born:0,cd:.5,seed:irand(1000),dead:false,brute:false,boss:false,atk:0},o)); }
function startRound(){
  W.round++; W.dogRound=W.round%5===0;
  const r=W.round, base=[6,8,13,18,24,27,28,28,29,33], n=W.dogRound?6+r:(r<=10?base[r-1]:33+(r-10)*3);
  W.left=Math.round(n*(W.dogRound?1:1.2)*(1+.7*(np()-1))); W.meca=r%7===0?(np()>2?2:1):0; W.mecaT=6; W.spawn=2.5; W.drops=0;
  W.p.forEach(p=>{ p.repPts=0; if(p.gone)return; if(p.dead||(p.down>0&&!p.selfRev)){ p.dead=false;p.down=0;p.hp=100;p.safe=3;p.guns=[newGun(r>5?7:5)]; if(r>5)p.pts=Math.max(p.pts,2000);   /* après la manche 5 : mitraillette et 2000 points */
 if(p.camo0>=0)p.guns[0].camo=p.camo0;p.sel=0; const q=alive().find(a=>a!==p); if(q){p.x=q.x;p.y=q.y;} } if(r>1)p.gren=Math.min(4,p.gren+2); });
  W.santa=window.NOEL&&!MAPS[W.mi].road&&(r===3||W.dogRound)?5:0;
  if(r===1||r===W.depart||r%4===0)poserSurprises();
  if(r>1)sauverAuto();   /* chaque manche : si la console ferme le navigateur, on ne perd presque rien */
  if(r>1)voice("v_round",1.6);
  if(W.dogRound){sfx("howl");if(window.NOEL){sfx("grelots");voice("rennes",.9);}else{voice("v_dogs",.9);nina("n_dogs",3.5);}say("MANCHE "+romain(r),window.NOEL?"Les rennes du Père Noël arrivent...":"Les chiens arrivent...",3.5);} else {sfx("round");if(window.NOEL)sfx("grelots");say("MANCHE "+romain(r),"",3);}
}
function nearPlayer(x,y){let b=null,bd=1e9; for(const p of alive()){ if(abrite(p.x,p.y))continue;const d=dist(x,y,p.x,p.y); if(d<bd){bd=d;b=p;}} return [b,bd];}
function freeSpot(min,max){
  const a=alive(); if(!a.length)return null; const p=a[irand(a.length)];
  for(let t=0;t<60;t++){const an=rand(0,6.283),d=rand(min,max),x=p.x+Math.cos(an)*d,y=p.y+Math.sin(an)*d,k=Math.floor(y/CELL)*N+Math.floor(x/CELL);
    if(x>0&&y>0&&x<N*CELL&&y<N*CELL&&W.z.grid[k]===FLOOR&&flow[k]>=0&&!abrite(x,y)&&nearPlayer(x,y)[1]>=min*.9)return [x,y];}
  return null;
}
function dog(x,y,hp){ addZ({x,y,hp,k:4,sp:188+rand(-10,14),born:.6,cd:.8}); W.booms.push({x,y,t:.4,r:45,blue:true}); sfx("howl"); }
function brute(x,y,hp,sp){ addZ({x,y,hp,k:3,brute:true,sp}); sfx("brute"); }
function spawnZ(){
  const r=W.round;
  if(W.dogRound){ const s=freeSpot(200,420); if(!s)return false; dog(s[0],s[1],(160+r*55)*(1+.15*(np()-1))); return true; }
  const list=MAPS[W.mi].wins.map(w=>[flow[w[1]*N+w[0]],w]).filter(a=>a[0]>=0).sort((a,b)=>a[0]-b[0]);
  if(!list.length)return false;
  const w=list[irand(Math.min(list.length,3+2*np()))%list.length][1], cells=[];
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const a=w[0]+i,b=w[1]+j; if(a>=0&&b>=0&&a<N&&b<N&&W.z.grid[b*N+a]===EXT&&flow[b*N+a]>=0)cells.push([a,b]);}
  if(!cells.length)return false;
  const c=cells[irand(cells.length)], x=center(c[0])+rand(-20,20), y=center(c[1])+rand(-20,20), q=irand(100);
  let sp=52; if(r>=5&&q<Math.min(68,(r-4)*13))sp=152; else if(r>=2&&q<Math.min(88,(r-1)*20))sp=96;
  if(r>=Math.max(3,7-np())&&Math.random()<.04+.01*(np()-1)){brute(x,y,zhp(r)*3,78);voice("v_brute",.6);return true;}
  addZ({x,y,hp:zhp(r),k:sp>120?2:irand(2),sp:sp+rand(-6,9),cd:.5});
  return true;
}
/* monstres des chemins : 5 rampant, 6 epouvantail, 7 spectre, 8 toxique, 9 gardien */
const MON={5:{hp:.6,sp:150,dm:30,reach:34,cd:.8},6:{hp:2.3,sp:68,dm:60,reach:40,cd:1.3},7:{hp:1.1,sp:104,dm:40,reach:38,cd:1},8:{hp:1.5,sp:78,dm:40,reach:40,cd:1.1},9:{hp:9,sp:86,dm:75,reach:54,cd:1.3},10:{hp:7,sp:72,dm:65,reach:52,cd:1.4}};
function monster(k,x,y){const r=Math.max(1,W.round),o=MON[k]; addZ({x,y,k,hp:Math.floor(zhp(r)*o.hp)+(k===9?900:(k===10?800:60)),sp:o.sp+rand(-5,8),born:k===10?1.2:.7,cd:.8,brute:k>=9}); W.booms.push({x,y,t:.4,r:45,blue:true});}
function spawnRoad(){
  const r=Math.max(1,W.round), s=freeSpot(250,480); if(!s)return;
  const mons=MAPS[W.mi].mons, q=Math.random();
  if(q<.46)monster(mons[0],s[0],s[1]); else if(q<.86)monster(mons[1],s[0],s[1]); else dog(s[0],s[1],220+r*65);
}
function guardian(){
  const m=MAPS[W.mi]; if(!m.road||W.guard||W.z.clean)return; const mx=center(m.mid[0]),my=center(m.mid[1]);
  if(!alive().some(p=>dist(p.x,p.y,mx,my)<300))return;
  W.guard=1; monster(9,mx,my); voice("v_mon4",.2); sfx("gardien"); shake=.4; say("LE GARDIEN DE LA BRUME","Abattez-le pour une récompense",3);
}
/* toutes les 7 manches : zombie mecanique, entre par une fenetre */
function stepMeca(dt){
  if(!W.meca||MAPS[W.mi].road)return; W.mecaT-=dt; if(W.mecaT>0)return;
  const s=freeSpot(220,460); if(!s)return; monster(10,s[0],s[1]); W.meca--; W.mecaT=12; sfx('meca'); voice('v_meca',.3); shake=.4; say('ZOMBIE MÉCANIQUE !','Blindé : visez longtemps, ou grenades',3);
}
function spawnBoss(){
  const s=MAPS[W.mi].start;
  addZ({x:center(s[0]),y:center(s[1]),hp:Math.floor(14000*Math.pow(1.09,Math.max(0,W.round-6))*(1+.6*(np()-1))),k:3,brute:true,boss:true,sp:96,cd:1,born:1});
  W.booms.push({x:center(s[0]),y:center(s[1]),t:.4,r:90,blue:true}); shake=.45;
}
function stepZombies(dt){
  const g=W.z.grid,bd_=W.z.boards, caseDe=z=>(z.y/CELL|0)*N+(z.x/CELL|0);
  /* ou etait chaque zombie : dehors, les barrieres des chemins l'empechent de couper vers l'interieur */
  for(const z of W.zb)if(g[caseDe(z)]===EXT){z.ex=z.x;z.ey=z.y;z.dehors=true;}else z.dehors=false;
  for(const z of W.zb){
    if(z.dead)continue;
    z.flash-=dt; z.cd-=dt; z.atk-=dt;
    if(z.born>0){z.born-=dt;continue;}
    z.ghost=z.k===7&&!(z.ally>0)&&(W.t+z.seed*.01)%3.4<1;
    if(z.burn>0){z.burn-=dt; z.bt=(z.bt||0)-dt; if(z.bt<=0){z.bt=.5; const by=W.p[z.burnBy]; hitZ(z,z.burnDm*.5,by,false,true); if(z.dead){if(by){by.kills++;award(by,60,z.x,z.y);}continue;}}}
    if(z.ice>0){z.ice-=dt;continue;}
    if(z.ally>0){ z.ally-=dt; if(z.ally<=0){z.dead=true;blood(z.x,z.y);dying.push({x:z.x,y:z.y,a:z.a,k:z.k,t:0});continue;}
      let t=null,bd=420; for(const q of W.zb){const d=dist(z.x,z.y,q.x,q.y);if(q!==z&&!q.dead&&!(q.ally>0)&&!(q.born>0)&&d<bd&&sight(z.x,z.y,q.x,q.y)){bd=d;t=q;}}
      if(t){z.a=Math.atan2(t.y-z.y,t.x-z.x); if(bd<46){if(z.cd<=0){z.cd=.45;z.atk=.45;hitZ(t,zhp(Math.max(1,W.round))*.6+100,null,false,true);sfx("attack");}} else {const v=Math.max(120,z.sp)*dt;z.x+=Math.cos(z.a)*v;z.y+=Math.sin(z.a)*v;collide(z,11,false);}}
      continue; }
    const lure=!z.boss&&z.k<9&&W.cheese&&W.cheese.flow&&W.cheese.flow[(z.y/CELL|0)*N+(z.x/CELL|0)]>=0?W.cheese:null, F=lure?lure.flow:flow;
    const [p,d]=lure?[lure,dist(z.x,z.y,lure.x,lure.y)]:nearPlayer(z.x,z.y); if(!p)continue;
    const cx=z.x/CELL|0,cy=z.y/CELL|0,k=cy*N+cx;
    let tx,ty,move=true;
    if(d<170&&g[k]===FLOOR&&g[((z.y+p.y)/2/CELL|0)*N+((z.x+p.x)/2/CELL|0)]===FLOOR&&sight(z.x,z.y,p.x,p.y)){tx=p.x;ty=p.y;}
    else {
      let best=F[k]<0?999:F[k],bk=-1;
      for(const n of [cx>0?k-1:-1,cx<N-1?k+1:-1,cy>0?k-N:-1,cy<N-1?k+N:-1])if(n>=0&&F[n]>=0&&F[n]<best&&!(g[k]===EXT&&g[n]===FLOOR)){best=F[n];bk=n;}
      if(bk<0){tx=p.x;ty=p.y;}
      else {
        tx=center(bk%N);ty=center(bk/N|0);
        if(g[bk]===WINDOW&&bd_[bk]>0){
          const px=center(cx),py=center(cy),ex=(px+tx)/2+(px-tx)/8,ey=(py+ty)/2+(py-ty)/8;
          if(dist(z.x,z.y,ex,ey)<28){
            z.a=Math.atan2(ty-z.y,tx-z.x); move=false;
            if(z.cd<=0){z.cd=1.5;z.atk=.45;bd_[bk]=Math.max(0,bd_[bk]-(z.brute?2:1));sfx("tear");}
            if(!lure&&d<70&&z.cd<.9&&Math.random()<dt*.8){z.atk=.45;hurtP(p,30);sfx("attack");}
          } else {tx=ex;ty=ey;}
        }
      }
    }
    if(lure&&d<52){ z.a=Math.atan2(p.y-z.y,p.x-z.x); if(z.cd<=0){z.cd=.8;z.atk=.45;} }
    else if(!lure&&d<(z.k>4?MON[z.k].reach:(z.k===4?40:(z.brute?46:36)))){
      z.a=Math.atan2(p.y-z.y,p.x-z.x);
      if(z.cd<=0){z.cd=z.k>4?MON[z.k].cd:(z.k===4?.9:1.0); z.atk=.45; sfx(z.k===4?"dogatk":"attack"); hurtP(p,z.santa?50:z.k>4?MON[z.k].dm:(z.k===4?40:(z.brute?75:52)));}
    } else if(move){
      const dx=tx-z.x,dy=ty-z.y,l=Math.hypot(dx,dy)||1;
      let sp=z.sp*dt; if(g[k]===WINDOW)sp*=.45; sp=Math.min(sp,l);
      z.x+=dx/l*sp; z.y+=dy/l*sp; z.a=Math.atan2(dy,dx);
      if(g[k]!==WINDOW)collide(z,z.brute?16:11,false);
    }
  }
  const a=W.zb;
  for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){
    const dx=a[i].x-a[j].x,dy=a[i].y-a[j].y;
    if(dx<22&&dx>-22&&dy<22&&dy>-22&&!a[i].dead&&!a[j].dead){const px=(dx>0||(!dx&&!dy)?1.5:(dx<0?-1.5:0)),py=(dy>0?1.5:(dy<0?-1.5:0));a[i].x+=px;a[i].y+=py;a[j].x-=px;a[j].y-=py;}
  }
  for(const z of W.zb)if(z.dehors&&g[caseDe(z)]===FLOOR){z.x=z.ex;z.y=z.ey;}
  if(W.q&&W.q.s===3)stepStory(0);
  W.zb=W.zb.filter(z=>!z.dead);
}

/* ---------- monde ---------- */
let shake=0,travelT=0;
function doTravel(){
  const go=W.go; W.go=null; if(W.over)return;
  /* console : on sauvegarde, on vide la mémoire, et on ne charge la suite qu'une seconde plus tard */
  if(window.LITE&&!go.pret){ W.charge={go,t:1.2}; if(W.round>1)sauverAuto(); alleger(); return; }
  /* par la brume, les zombies presents sont supprimes pour de bon (le jeu s'allege) ; en bus ils reviendront */
  if(go.kind==="bus")W.left+=W.zb.filter(z=>!z.dead&&!z.boss).length;
  if(go.kind==="bus"){W.travel=newTravel(go.to);
    /* une chance sur huit de s'embourber ; au troisieme trajet c'est sur, si ce n'est jamais arrive */
    const v=W.said=W.said||{}; v.busN=(v.busN||0)+1; if((!v.marais&&v.busN>=3)||Math.random()<1/8){v.marais=1;W.travel.boue=1;}sfx("bus");sfx("klaxon");voice("v_bus",.9);}
  else if(go.kind==="foot"){const from=W.mi,ri=roadOf(baseOf(from),baseOf(go.to)),m=MAPS[ri],s=baseOf(from)===m.a?m.entreeA:m.entreeB;
    W.roadFrom=from;W.roadTo=go.to;enterZone(ri,s[0],s[1]);W.spawn=1.5;W.guard=0;W.entry=[center(s[0]),center(s[1])];sfx("fog");voice("v_road",.5);voice("v_mon"+(m.mons[0]-5),3.2);say("LA ROUTE DE BRUME","Restez groupés... vers "+MAPS[go.to].name,3.5);}
  else {let ax,ay; if(!W.zones[go.to])W.zones[go.to]=makeZone(go.to);
      /* on ressort par le chemin qu'on a emprunte, si la piece est deja ouverte */
      const zz=W.zones[go.to],ex=zz.exits.find(e=>e.par===go.other),st=MAPS[go.to].start;
      if(ex){const c=ex.mouth[1]*N+ex.mouth[0],seen=new Set([st[1]*N+st[0]]),f=[...seen];
        for(let h=0;h<f.length;h++)for(const n of [f[h]-1,f[h]+1,f[h]-N,f[h]+N])if(!seen.has(n)&&zz.grid[n]===FLOOR){seen.add(n);f.push(n);}
        if(seen.has(c)){ax=ex.mouth[0];ay=ex.mouth[1];}}
      enterZone(go.to,ax,ay);W.spawn=3; if(go.bonus){for(const p of W.p)award(p,500);sfx("round");} say(MAPS[go.to].name,go.bonus?"Traversée réussie : +500":"",3);arriveTalk();}
}
function stepWorld(inputs,dt){
  if(W.charge){ W.charge.t-=dt; if(W.charge.t<=0){const g=W.charge.go; W.charge=null; g.pret=1; W.go=g; doTravel();} return; }
  if(W.ask){stepAsk(inputs,dt); if(W.go)doTravel(); return;}
  W.t+=dt;
  for(const v of later){v.t-=dt; if(v.t<=0)sfx(v.n);} later=later.filter(v=>v.t>0);
  heroNext-=dt; 
  if(W.msg&&W.msg[2]>0)W.msg[2]-=dt;
  if(W.over){W.over+=dt;return;}
  /* fenetre du super fromage : tout s'arrete jusqu'a (A), avec un court delai pour ne pas la fermer en mitraillant */
  if(W.fro&&W.fro.t>0){ W.fro.age=(W.fro.age||0)+dt; if(W.fro.age>.8&&inputs.some(i=>i&&i.pUse))W.fro.t=0; return; }
  if(W.travel){ stepVoice(dt); W.travel.t+=dt; stepBus(inputs,dt); if(W.travel&&W.travel.t>TRAVEL){const to=W.travel.to,boue=W.travel.boue;W.travel=null;busRevive(); if(boue)entrerMarais(to); else {enterZone(to);W.spawn=3;say(MAPS[to].name,"Terminus !",3);arriveTalk();} } return; }
  flowT-=dt; if(!flow||flowT<=0){bfs();flowT=.2;}
  inputs=stepVote(inputs,dt);
  W.p.forEach((p,i)=>stepPlayer(p,inputs[i]||NOIN,dt));
  rapproche(); stepExits(); stepJingles();
  (W.z.decor||[]).forEach(d=>{if(d.c>=0&&!(W.z.dc>>d.c&1)){const p=alive().find(q=>dist(q.x,q.y,d.x,d.y)<66); if(p)findCache(d.c,p);} if(d.h>=0&&!(W.z.dc>>(2+d.h)&1)){const p=alive().find(q=>dist(q.x,q.y,d.x,d.y)<62); if(p)findCache(2+d.h,p);}});
  (W.z.tables||[]).forEach(t=>{if(t.h>=0&&!(W.z.dc>>(4+t.h)&1)){const p=alive().find(q=>dist(q.x,q.y,t.x,t.y)<80); if(p){W.z.dc|=1<<(4+t.h); sfx("putake"); sfx("bell"); award(p,200,p.x,p.y); say("PIÈCES CACHÉES !",p.name+" trouve 200 pièces sur la table",2.5);}}});
  stepSurprises();
  if(W.go){doTravel();return;}
  if(!flow)bfs();
  W.insta-=dt; W.dbl-=dt; W.libre-=dt;
  if(W.song){W.song.t-=dt; if(W.song.t<=0)W.song=null;}
  for(const q of W.ground)q.t-=dt; W.ground=W.ground.filter(q=>q.t>0);
  stepCheese(dt);
  const road=MAPS[W.mi].road, bx=W.z.box, f=W.z.forge;
  if(bx.st===1){bx.t-=dt; if(bx.t<=0){
    if(!bx.gratis&&bx.uses>=bx.max&&bx.spots.length>1){bx.st=3;bx.t=2.6;sfx("boxmove");voice("v_box",1.2);if(W.p[bx.owner])award(W.p[bx.owner],950);say("LA BOÎTE S'ENVOLE !","Trouvez-la ailleurs",3);}
    else {const p=W.p[bx.owner]; let w; do w=BOXLIST[irand(BOXLIST.length)]; while(p&&hasGun(p,w)); bx.w=w;bx.st=2;bx.t=9;}}}
  else if(bx.st===2){bx.t-=dt;if(bx.t<=0)bx.st=0;}
  else if(bx.st===3){bx.t-=dt;if(bx.t<=0){let i;do i=irand(bx.spots.length);while(i===bx.i);bx.i=i;bx.uses=0;bx.max=4+irand(5);bx.st=0;}}
  for(const b of Object.values(bx.ex||{})){ if(b.st===1){b.t-=dt;if(b.t<=0){const p=W.p[b.owner];let w;do w=BOXLIST[irand(BOXLIST.length)];while(p&&hasGun(p,w));b.w=w;b.st=2;b.t=9;}} else if(b.st===2){b.t-=dt;if(b.t<=0)b.st=0;} }
  if(f.st===1){f.t-=dt;if(f.t<=0){f.st=2;f.t=15;sfx("buy");}} else if(f.st===2){f.t-=dt;if(f.t<=0)f.st=0;}
  for(const q of W.gr){q.t+=dt; if(q.t>=1.1)grenadeBoom(q.tx,q.ty,250+W.round*90,W.p[q.p]);} W.gr=W.gr.filter(q=>q.t<1.1);
  for(const it of W.items)it.t-=dt; W.items=W.items.filter(it=>it.t>0);
  if(MAPS[W.mi].marais)stepMarais(dt);
  else if(MAPS[W.mi].maison){}
  else if(road){
    guardian(); W.roadT-=dt; if(W.roadT<=0){W.roadT=8;sfx("fog");}
    W.spawn-=dt; if(W.entry&&alive().some(p=>dist(p.x,p.y,W.entry[0],W.entry[1])>CELL*3.5))W.entry=null;
    if(!W.entry&&!W.z.clean&&W.spawn<=0&&W.zb.length<Math.min(30,6+(W.round>>1)+4*(np()-1))){spawnRoad();W.spawn=Math.max(.45,(1.7-W.round*.07)/(1+.35*(np()-1)));}
  } else if(W.pause>0){W.pause-=dt; if(W.pause<=0)startRound();}
  else {
    stepMeca(dt);
    W.spawn-=dt;
    const cap=W.dogRound?Math.min(8,3+(W.round/5|0))+2*(np()-1):Math.min(32,24+4*(np()-1));
    if(W.left>0&&W.spawn<=0&&W.zb.length<cap){ if(spawnZ()){W.left--;W.spawn=Math.max(.2,2*Math.pow(.92,W.round-1)/(1+.3*(np()-1)));} else W.spawn=.5; }
    if(W.santa>0){ W.santa-=dt; if(W.santa<=0){const s=freeSpot(220,460); if(!s)W.santa=1; else { addZ({x:s[0],y:s[1],hp:Math.floor(zhp(W.round)*7*(1+.6*(np()-1))),k:3,brute:true,santa:true,sp:66,cd:1,born:1}); W.booms.push({x:s[0],y:s[1],t:.4,r:90,blue:true}); shake=.45; hoho(); say("LE PÈRE NOËL ZOMBIE !","Abattez-le : il lâche ses cadeaux",3); }}}
    if(W.left<=0&&!W.zb.length&&!(W.santa>0)){ if(W.dogRound&&alive()[0]){const p=alive()[0];W.items.push({x:p.x,y:p.y+50,k:0,t:26});sfx("puspawn");} W.pause=9; sfx("roundend"); }
  }
  W.groan-=dt; if(W.groan<=0){W.groan=rand(.7,2.2); const z=W.zb[irand(W.zb.length||1)]; if(z&&z.k!==4&&nearPlayer(z.x,z.y)[1]<560)sfx(z.brute?"brute":(z.k===5?"crawl":"groan"+(1+irand(6))));}
  chatter(dt);
  stepStory(dt);
  stepZombies(dt);
  if(MAPS[W.mi].road)for(const q of W.zb)for(const o of MAPS[W.mi].objs)if(o[0]===6){const ox=center(o[1]),oy=center(o[2]),d=dist(q.x,q.y,ox,oy); if(d<ABRI&&d>1){q.x=ox+(q.x-ox)*ABRI/d;q.y=oy+(q.y-oy)*ABRI/d;}}
}
const NOIN={mx:0,my:0,ax:0,ay:0};

let best=0; try{best=+localStorage.getItem('bz_best')||0;}catch(e){}
