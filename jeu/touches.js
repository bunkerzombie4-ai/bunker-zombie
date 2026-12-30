"use strict";
/* touches personnalisables : clavier (au choix) et tactile (boutons deplacables) */
const ACTIONS=[['up',"Avancer"],['down',"Reculer"],['left',"Gauche"],['right',"Droite"],['fire',"Tirer (ou clic souris)"],['use',"Action"],['knife',"Couteau"],['reload',"Recharger"],['switch',"Changer d'arme"],['nade',"Grenade"],['cheese',"Super fromage"],['dive',"Plonger"]];
const KBDEF={up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD',fire:'Space',use:'KeyE',knife:'KeyF',reload:'KeyR',switch:'KeyQ',nade:'KeyG',cheese:'KeyV',dive:'ShiftLeft'};
const lire=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'?v:d;}catch(e){return d;}};
const garder=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
let KB=Object.assign({},KBDEF,lire('bz_keys',{}));
let KNOM=lire('bz_knom',{});
let LAYOUT=null; try{navigator.keyboard&&navigator.keyboard.getLayoutMap&&navigator.keyboard.getLayoutMap().then(m=>LAYOUT=m).catch(()=>{});}catch(e){}
function nomTouche(c){
  const fixe={Space:"Espace",ShiftLeft:"Maj",ShiftRight:"Maj droite",ControlLeft:"Ctrl",ControlRight:"Ctrl droite",AltLeft:"Alt",AltRight:"Alt Gr",Tab:"Tab",ArrowUp:"Flèche haut",ArrowDown:"Flèche bas",ArrowLeft:"Flèche gauche",ArrowRight:"Flèche droite",Enter:"Entrée",Backspace:"Retour arr.",CapsLock:"Verr. Maj"};
  if(fixe[c])return fixe[c]; if(KNOM[c])return KNOM[c];
  if(LAYOUT&&LAYOUT.get(c))return LAYOUT.get(c).toUpperCase();
  if(/^fr/i.test(navigator.language||'')){const az={KeyW:'Z',KeyA:'Q',KeyQ:'A',KeyZ:'W',Semicolon:'M',KeyM:','};if(az[c])return az[c];}
  return c.replace(/^Key|^Digit/,'').replace(/^Numpad/,'Pavé ');
}
let kbAttend=null, kbSel=0, kbUd=0;
addEventListener('keydown',e=>{
  if(!kbAttend)return; e.preventDefault(); e.stopImmediatePropagation();
  if(e.code==='Escape'||e.code==='KeyP'||!e.code){kbAttend=null;return;}
  const avant=KB[kbAttend]; for(const a in KB)if(KB[a]===e.code)KB[a]=avant;   /* deja prise : on echange */
  KB[kbAttend]=e.code; if(e.key&&e.key.length===1&&e.key!==' ')KNOM[e.code]=e.key.toUpperCase();
  garder('bz_keys',KB); garder('bz_knom',KNOM); kbAttend=null;
},true);
/* ecran "touches du clavier" : renvoie true quand on en sort */
function ecranClavier(m){
  G.fillStyle='rgba(6,4,10,.93)';G.fillRect(0,0,VW,VH);
  text(VW/2,26,"TOUCHES DU CLAVIER",'#fff',32);
  text(VW/2,70,kbAttend?"Appuie sur la nouvelle touche (Échap pour annuler)":"Clique sur une ligne (ou Entrée), puis appuie sur la touche voulue",kbAttend?'#ffd23c':'#b9b2c0',14);
  const n=ACTIONS.length+2, ud=m.up?-1:(m.dn?1:0);
  if(!kbAttend&&ud&&ud!==kbUd)kbSel=(kbSel+ud+n)%n; kbUd=ud;
  const go=(!kbAttend&&(kp.Enter||m.a))?kbSel:-1;
  ACTIONS.forEach(([a,nom],i)=>{const y=94+i*30,on=kbSel===i||kbAttend===a;
    const hit=button(VW/2-230,y,460,27,"",on); text(VW/2-214,y+5,nom,'#fff',15,'left'); text(VW/2+150,y+5,kbAttend===a?"…":nomTouche(KB[a]),'#ffd23c',15);
    if(hit||go===i){kbAttend=a;kbSel=i;}});
  if(button(VW/2-230,468,224,34,"Par défaut",kbSel===n-2)||go===n-2){KB=Object.assign({},KBDEF);KNOM={};garder('bz_keys',KB);garder('bz_knom',KNOM);}
  if(button(VW/2+6,468,224,34,"Retour",kbSel===n-1)||go===n-1||(!kbAttend&&m.back)){kbAttend=null;kbSel=0;return true;}
  return false;
}
/* ---------- tactile : ou sont les boutons ---------- */
let touchPos=lire('bz_touch',{});
const tEl=document.getElementById('touch');
function placer(){
  for(const b of tEl.querySelectorAll('[data-k]')){
    const p=touchPos[b.dataset.k], s=b.style;
    if(!p){s.left=s.top=s.right=s.bottom=s.margin='';continue;}
    const w=b.offsetWidth||58,h=b.offsetHeight||58;
    s.right=s.bottom='auto';s.margin='0';
    s.left=Math.max(0,Math.min(innerWidth-w,p[0]*innerWidth-w/2))+'px';
    s.top=Math.max(0,Math.min(innerHeight-h,p[1]*innerHeight-h/2))+'px';
  }
}
addEventListener('resize',placer);
let edition=false;
function editerTactile(on){ edition=on; document.body.classList.toggle('edit',on); placer(); }
for(const b of tEl.querySelectorAll('[data-k]')){
  let id=null,dx=0,dy=0;
  b.addEventListener('pointerdown',e=>{ if(!edition)return; e.preventDefault(); id=e.pointerId; try{b.setPointerCapture(id);}catch(_){}
    const r=b.getBoundingClientRect(); dx=e.clientX-r.left-r.width/2; dy=e.clientY-r.top-r.height/2; b.classList.add('tenu'); });
  b.addEventListener('pointermove',e=>{ if(!edition||e.pointerId!==id)return;
    touchPos[b.dataset.k]=[(e.clientX-dx)/innerWidth,(e.clientY-dy)/innerHeight]; placer(); });
  for(const ev of ['pointerup','pointercancel'])b.addEventListener(ev,e=>{ if(e.pointerId!==id)return; id=null; b.classList.remove('tenu'); garder('bz_touch',touchPos); });
}
document.getElementById('edok').addEventListener('click',()=>editerTactile(false));
document.getElementById('eddef').addEventListener('click',()=>{touchPos={};garder('bz_touch',touchPos);placer();});
