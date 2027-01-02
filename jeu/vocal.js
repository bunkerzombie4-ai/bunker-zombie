"use strict";
/* Vocal des parties en ligne (APK, Android, iPhone, ordinateur). Jamais sur console.
   Coupe par defaut : rien n'est capte tant qu'on n'a pas touche le bouton.
   Seuls ceux qui ont active le micro s'entendent, directement d'appareil a appareil (WebRTC). */
(()=>{
  if(/Xbox|PlayStation|Nintendo/i.test(navigator.userAgent)||window.BZ_XBOX)return;
  const B=document.createElement('button'); B.id='vocal';
  B.style.cssText='position:fixed;left:6px;top:34%;z-index:5;display:none;padding:9px 11px;border-radius:12px;border:2px solid rgba(255,255,255,.3);background:rgba(24,20,32,.82);color:#fff;font:bold 13px "Trebuchet MS",sans-serif;cursor:pointer;touch-action:manipulation';
  document.body.appendChild(B);
  let flux=null, room=null, attente=false, message="", jusque=0;
  const appels=new Map();   /* id -> {call, audio, t} */
  const raccrocher=k=>{const a=appels.get(k); if(!a)return; appels.delete(k); try{a.call.close();}catch(e){} a.audio.srcObject=null; a.audio.remove();};
  function couper(){ for(const k of [...appels.keys()])raccrocher(k); if(flux){flux.getTracks().forEach(t=>t.stop()); flux=null;} if(room&&!room.closed)room.presence({voc:null,vl:null}); }
  function brancher(call){
    const k=call.peer; raccrocher(k);
    const audio=document.createElement('audio'); audio.autoplay=true; audio.setAttribute('playsinline',''); document.body.appendChild(audio);
    const a={call,audio,t:Date.now(),ok:false}; appels.set(k,a);
    call.on('stream',s=>{a.ok=true; audio.srcObject=s; const p=audio.play(); if(p)p.catch(()=>{});});
    const fin=()=>{if(appels.get(k)===a)raccrocher(k);}; call.on('close',fin); call.on('error',fin);
  }
  const ecouter=R=>{ R.peer.on('call',call=>{ if(!flux||room!==R){try{call.close();}catch(e){} return;} call.answer(flux); brancher(call); }); };
  async function activer(){
    if(attente)return; attente=true;
    try{
      if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw 0;
      const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
      if(!room||room.closed)s.getTracks().forEach(t=>t.stop()); else flux=s;
    }catch(e){ message=window.APK?"Micro refusé : autorise-le, ou réinstalle l'appli":"Micro refusé : autorise-le dans le navigateur"; jusque=Date.now()+5000; }
    attente=false; maj();
  }
  B.addEventListener('click',e=>{e.preventDefault(); if(flux)couper(); else activer(); maj(); B.blur();});
  function maj(){
    const R=(typeof net!=='undefined'&&net.room&&net.room.peer&&(net.host||net.guest))?net.room:null;
    if(R!==room){ couper(); room=R; if(R)ecouter(R); }
    if(!R){B.style.display='none'; return;}
    const moi=R.peer.id, autres=R.peers().filter(p=>!p.sameTab);
    if(flux&&moi){
      R.presence({voc:moi});
      /* l'hote tient la liste de ceux qui ont le micro : les invites ne se voient pas entre eux */
      let liste;
      if(net.host){ liste=[moi,...autres.map(p=>p.presence.voc).filter(v=>typeof v==='string')]; R.presence({vl:liste}); }
      else { const h=autres.find(p=>Array.isArray(p.presence.vl)); liste=h?h.presence.vl:[]; }
      for(const [k,a] of appels)if(!liste.includes(k)||(!a.ok&&Date.now()-a.t>12000))raccrocher(k);
      /* un seul des deux appelle : celui dont l'identifiant est le plus grand */
      for(const k of liste)if(typeof k==='string'&&k!==moi&&!appels.has(k)&&moi>k){ const c=R.peer.call(k,flux); if(c)brancher(c); }
    }
    const n=[...appels.values()].filter(a=>a.ok).length;
    const txt=Date.now()<jusque?message:flux?"🎤 Micro ouvert"+(n?" · "+n:""):"🔇 Vocal coupé";
    if(B.textContent!==txt)B.textContent=txt;
    B.style.borderColor=flux?'#5ee06a':'rgba(255,255,255,.3)';
    B.style.top=(state==='play'||state==='remote')?'34%':'6px';
    B.style.display=document.body.classList.contains('edit')?'none':'block';
  }
  document.addEventListener('visibilitychange',()=>{ if(flux)flux.getAudioTracks().forEach(t=>t.enabled=!document.hidden); });
  setInterval(maj,700);
})();
