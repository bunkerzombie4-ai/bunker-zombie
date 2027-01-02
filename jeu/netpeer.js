"use strict";
/* jeu en ligne hors de Claude : partie a code, l'appareil du createur heberge (WebRTC) */
const LETTRES="BCDFGHJKLMNPQRSTVWXZ";
const PEER_MODE=!window.claude&&typeof window.Peer==='function';
function peerRoom(isHost,code){
  const R={code,error:"",ready:false,closed:false};
  const mine={},others=new Map();        /* id -> {conn, presence, vu} */
  const id=isHost?'bunkerzombie-'+code:undefined;
  const peer=new Peer(id,Object.assign({debug:0},window.BZ_PEER||{}));
  const drop=k=>{const o=others.get(k);if(!o)return;others.delete(k);try{o.conn.close();}catch(e){} if(!isHost&&!R.closed)R.error="La connexion avec l'hôte est coupée.";};
  const send=(o,d)=>{ if(!o.conn.open)return; const dc=o.conn.dataChannel;
    if(d.s&&dc&&dc.bufferedAmount>48000){d=Object.assign({},d);delete d.s;}   /* reseau lent : on saute une image */
    try{o.conn.send(d);}catch(e){} };
  const wire=conn=>{
    if(isHost&&others.size>=3){conn.on('open',()=>{conn.send({plein:1});setTimeout(()=>conn.close(),500);});return;}
    const o={conn,presence:{},vu:Date.now()};
    conn.on('open',()=>{others.set(conn.peer,o);R.ready=true;R.error="";send(o,mine);});
    conn.on('data',d=>{o.vu=Date.now(); if(!d||typeof d!=='object')return; if(d.plein){R.error="La partie est déjà complète (4 joueurs).";return;}
      for(const k in d){if(d[k]===null)delete o.presence[k];else o.presence[k]=d[k];}});
    conn.on('close',()=>drop(conn.peer)); conn.on('error',()=>drop(conn.peer));
  };
  peer.on('open',()=>{ if(isHost)R.ready=true; else wire(peer.connect('bunkerzombie-'+code,{reliable:true,serialization:'json'})); });
  if(isHost)peer.on('connection',wire);
  peer.on('error',e=>{ const t=e&&e.type;
    R.error=t==='peer-unavailable'?"Aucune partie avec le code "+code+".":t==='unavailable-id'?"Ce code est déjà pris, recrée la partie.":t==='browser-incompatible'?"Ce navigateur ne permet pas le jeu en ligne.":"Connexion impossible : vérifie internet et réessaie."; });
  peer.on('disconnected',()=>{ if(!R.closed)try{peer.reconnect();}catch(e){} });
  const beat=setInterval(()=>{ for(const [k,o] of others){ if(Date.now()-o.vu>20000)drop(k); else send(o,{t:1}); } },2000);
  R.presence=p=>{ for(const k in p){if(p[k]===null)delete mine[k];else mine[k]=p[k];} for(const o of others.values())send(o,p); return Promise.resolve(); };
  R.peers=()=>[{peer:peer.id,sameTab:true,kind:'viewer',presence:mine},...[...others].map(([k,o])=>({peer:k,sameTab:false,kind:'viewer',presence:o.presence}))];
  R.peer=peer;
  R.close=()=>{R.closed=true;clearInterval(beat);setTimeout(()=>{try{peer.destroy();}catch(e){}},150);};
  return R;
}

/* ---------- saisie du code ---------- */
const entry={c:[0,0,0,0],i:0};
addEventListener('keydown',e=>{ if(state!=='code')return; const k=(e.key||'').toUpperCase(),n=LETTRES.indexOf(k);
  if(k.length===1&&n>=0){entry.c[entry.i]=n;entry.i=Math.min(3,entry.i+1);kp[e.code]=0;} else if(e.code==='Backspace'){entry.i=Math.max(0,entry.i-1);e.preventDefault();} });
function joinCode(src){
  seats=[{src:src!==null&&src!==undefined?src:'kb'}]; net.guest=true;net.host=false;net.hostPeer=null;netMsg="";
  net.room=peerRoom(false,entry.c.map(n=>LETTRES[n]).join('')); net.room.presence({join:1,name:"Invité",cp:atoutsPlace(0)}); state='join';
}
function codeScreen(){
  const m=menuInput(); bg(); const L=LETTRES.length;
  /* au clavier, les lettres se tapent : seules les fleches et Entree servent ici */
  const kbd=m.src==='kb'||(!pads().length);
  text(VW/2,110,"ENTRE LE CODE DE TON AMI",'#ffd23c',28);
  const pad=pads().length>0&&!kp.KeyA&&!kp.KeyD&&!kp.KeyW&&!kp.KeyS&&!kp.KeyE;
  if(pad||kp.ArrowLeft||kp.ArrowRight||kp.ArrowUp||kp.ArrowDown){
    if(m.left)entry.i=(entry.i+3)%4; if(m.right)entry.i=(entry.i+1)%4;
    if(m.up)entry.c[entry.i]=(entry.c[entry.i]+1)%L; if(m.dn)entry.c[entry.i]=(entry.c[entry.i]+L-1)%L; }
  for(let k=0;k<4;k++){const x=VW/2-214+k*110;
    if(button(x,160,98,44,"▲",false)){entry.c[k]=(entry.c[k]+1)%L;entry.i=k;}
    if(button(x,210,98,90,"",entry.i===k))entry.i=k;
    text(x+49,226,LETTRES[entry.c[k]],'#fff',56);
    if(button(x,306,98,44,"▼",false)){entry.c[k]=(entry.c[k]+L-1)%L;entry.i=k;}}
  text(VW/2,366,"Manette : haut/bas change la lettre, gauche/droite la case, A valide   ·   Clavier : tape les lettres",'#ccc',13);
  const go=button(VW/2-130,394,260,52,"REJOINDRE",true);
  if(button(16,VH-52,110,38,"Retour",false)||kp.Escape||(m.back&&pad)){leave();return;}
  if(go||(m.ok&&!kp.Space))joinCode(m.src);
}
