"use strict";
/* menus, commandes (manettes, clavier, tactile), jeu en ligne */

/* ---------- commandes ---------- */
const keys={},kp={};
addEventListener('keydown',e=>{ if(!keys[e.code])kp[e.code]=1; keys[e.code]=1; audioStart(); if(/Arrow|Space|Enter/.test(e.code))e.preventDefault(); });
addEventListener('keyup',e=>keys[e.code]=0);
/* une touche "restee enfoncee" (la Xbox oublie de la relacher en changeant de mode) : on la libere.
   Un vrai clavier repete la touche tenue, donc le silence veut dire qu'elle est perdue. */
let keyAt=0;
addEventListener('keydown',e=>{keyAt=performance.now();});
function freeKeys(){for(const c in keys)keys[c]=0;}
for(const ev of ['blur','focus','pagehide','visibilitychange','fullscreenchange'])addEventListener(ev,()=>{freeKeys();},true);
const padPrev={},padCache={};
let frameN=0;
function pads(){ try{return Array.from(navigator.getGamepads?navigator.getGamepads():[]).filter(p=>p&&p.connected);}catch(e){return [];} }
function readPad(gp){
  const c=padCache[gp.index]; if(c&&c.f===frameN)return c.v;
  const v=readPad1(gp); padCache[gp.index]={f:frameN,v}; return v;
}
function readPad1(gp){
  const prev=padPrev[gp.index]||[], b=gp.buttons.map(x=>x.pressed||x.value>.4); padPrev[gp.index]=b;
  const down=i=>b[i]&&!prev[i], dz=v=>Math.abs(v)<.25?0:v;
  return {mx:dz(gp.axes[0]||0)+(b[15]?1:0)-(b[14]?1:0),my:dz(gp.axes[1]||0)+(b[13]?1:0)-(b[12]?1:0),ax:dz(gp.axes[2]||0),ay:dz(gp.axes[3]||0),
    fire:!!b[7],pDive:down(6)||down(10),use:!!b[0],pUse:down(0),pKnife:down(1),pReload:down(2),pSwitch:down(3),pNade:down(4)||down(5),pCheese:down(12)||down(11),pStart:down(9),pBack:down(8),any:b.some((v,i)=>v&&!prev[i]),
    left:down(14),right:down(15),up:down(12),dn:down(13)};
}
const stickPrev={};
function readKeys(){
  const k=keys,p=kp,pris=Object.values(KB);
  const h=a=>!!k[KB[a]], d=a=>!!p[KB[a]], libre=c=>!pris.includes(c);
  const fl=(a,c)=>h(a)||(libre(c)&&!!k[c]);
  return {mx:(fl('right','ArrowRight')?1:0)-(fl('left','ArrowLeft')?1:0),my:(fl('down','ArrowDown')?1:0)-(fl('up','ArrowUp')?1:0),ax:0,ay:0,
    fire:h('fire'),use:h('use'),pUse:d('use'),pKnife:d('knife'),pReload:d('reload'),pSwitch:d('switch'),pNade:d('nade'),pCheese:d('cheese'),
    pDive:d('dive')||(KB.dive==='ShiftLeft'&&((libre('ShiftRight')&&!!p.ShiftRight)||(libre('KeyC')&&!!p.KeyC))),pStart:!!(p.Escape||p.KeyP),
    any:!!(p.Space||p.Enter)||d('use'),left:!!(p.ArrowLeft||p.KeyA)||d('left'),right:!!(p.ArrowRight||p.KeyD)||d('right'),up:!!(p.ArrowUp||p.KeyW)||d('up'),dn:!!(p.ArrowDown||p.KeyS)||d('down')};
}
/* tactile */
let touchOn=false; const T={mx:0,my:0,fire:false,use:false,p:{}};
const tb=document.getElementById('touch'),stick=document.getElementById('stick'),knob=document.getElementById('knob');
const XBOX=/Xbox|PlayStation|Nintendo/i.test(navigator.userAgent); /* toutes les consoles, depuis leur navigateur */
/* Edge sur Xbox : apres le premier clic (qui debloque le son), la manette va droit au jeu, sans maintenir le bouton menu */
function modeManette(){ if(XBOX&&'gamepadInputEmulation' in navigator)try{navigator.gamepadInputEmulation='gamepad';}catch(e){} }
let padAt=-1e9;
function padWake(){
  for(const gp of pads()){ if(gp.buttons.some(b=>b.pressed||b.value>.4)||Array.from(gp.axes).slice(0,4).some(a=>Math.abs(a)>.5)){ padAt=performance.now(); MS.on=MS.fire=false; freeKeys();
    if(touchOn){touchOn=false;document.body.classList.remove('touch');T.mx=T.my=0;T.fire=T.use=false;} return; } }
}
function touchShow(){ if(!XBOX&&!touchOn&&performance.now()-padAt>4000){touchOn=true;document.body.classList.add('touch');} }
addEventListener('touchstart',()=>{touchShow();audioStart();},{passive:true});
let sid=null;
function stickMove(e){ const r=stick.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)/(r.width/2.4),dy=(e.clientY-r.top-r.height/2)/(r.height/2.4),l=Math.max(1,Math.hypot(dx,dy)); T.mx=dx/l;T.my=dy/l;knob.style.transform='translate('+(T.mx*34)+'px,'+(T.my*34)+'px)'; }
/* le stick de gauche n'a pas de place fixe : il nait sous le pouce */
const zone=document.getElementById('zone');
zone.addEventListener('pointerdown',e=>{ if(sid!==null)lacheStick(); e.preventDefault(); sid=e.pointerId; try{zone.setPointerCapture(sid);}catch(_){} audioStart();
  stick.style.left=(e.clientX-60)+'px';stick.style.top=(e.clientY-60)+'px';stick.style.bottom='auto';stick.classList.add('actif');stickMove(e);});
zone.addEventListener('pointermove',e=>{if(e.pointerId===sid)stickMove(e);});
function lacheStick(){sid=null;T.mx=T.my=0;knob.style.transform='';stick.style.left=stick.style.top=stick.style.bottom='';stick.classList.remove('actif');}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(ev,e=>{if(e.pointerId===sid)lacheStick();});
/* plus aucun doigt sur l'écran, ou page mise de côté : le joystick est remis à zéro */
for(const ev of ['touchend','touchcancel'])addEventListener(ev,e=>{if(!e.touches.length&&sid!==null)lacheStick();},{passive:true});
document.addEventListener('visibilitychange',()=>{if(sid!==null)lacheStick();});
for(const b of tb.querySelectorAll('[data-k]')){
  const k=b.dataset.k;
  b.addEventListener('pointerdown',e=>{if(edition)return;e.preventDefault();b.setPointerCapture(e.pointerId);audioStart(); if(k==='fire')T.fire=true; else {T.p[k]=1; if(k==='use')T.use=true;}});
  for(const ev of ['pointerup','pointercancel'])b.addEventListener(ev,()=>{if(k==='fire')T.fire=false; if(k==='use')T.use=false;});
}
function readTouch(){ const p=T.p; return {mx:T.mx,my:T.my,ax:0,ay:0,fire:T.fire,use:T.use,pUse:!!p.use,pKnife:!!p.knife,pReload:!!p.reload,pSwitch:!!p.switch,pNade:!!p.nade,pCheese:!!p.cheese,pDive:!!p.dive,pStart:!!p.pause}; }
function merge(a,b){ const o={}; for(const k of ['mx','my','ax','ay'])o[k]=Math.abs(a[k]||0)>Math.abs(b[k]||0)?a[k]:(b[k]||0); for(const k of ['fire','use','pUse','pKnife','pReload','pSwitch','pNade','pDive','pStart','pCheese'])o[k]=!!(a[k]||b[k]); return o; }

/* ---------- ecrans ---------- */
let state='title',sel=0,paused=false;
let seats=[];   /* joueurs de ce poste : {src:'kb'|index de manette} */
const net={room:null,available:null,host:false,guest:false,hostPeer:null,seq:0,sent:0,counts:{},seen:{}};
const click={x:0,y:0,hit:false};
cv.tabIndex=0; cv.style.outline='none';
cv.addEventListener('pointerdown',e=>{if(!XBOX)try{window.focus();cv.focus({preventScroll:true});}catch(_){}
  const r=cv.getBoundingClientRect(),s=Math.min(r.width/VW,r.height/VH);click.x=(e.clientX-r.left-(r.width-VW*s)/2)/s;click.y=(e.clientY-r.top-(r.height-VH*s)/2)/s;click.hit=true;audioStart();modeManette();});
function button(x,y,w,h,label,on,sub){
  const r=Math.min(12,h/2), titre=sub?Math.min(19,h*.34):Math.min(19,Math.max(12,h*.4));
  if(on){G.globalCompositeOperation='lighter';halo(x+w/2,y+h/2,w*.6,h*1.05,'255,60,30',.22+Math.sin(now*3)*.05);G.globalCompositeOperation='source-over';
    const g=G.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#e5402a');g.addColorStop(1,'#8c140f');box(x,y,w,h,r,g,'#ffcf6a');
    G.fillStyle='rgba(255,255,255,.14)';G.fillRect(x+r,y+2,w-2*r,2);}
  else box(x,y,w,h,r,'rgba(24,20,32,.84)','rgba(255,255,255,.15)');
  let s=titre; G.font='bold '+s+'px "Trebuchet MS",sans-serif'; while(s>10&&G.measureText(label).width>w-14)G.font='bold '+(--s)+'px "Trebuchet MS",sans-serif';
  text(x+w/2,y+(sub?h*.16:(h-s)/2-1),label,on?'#fff':'#e6e0ea',s); if(sub)text(x+w/2,y+h-22,sub,on?'#ffe3c2':'#948d9e',12);
  return click.hit&&click.x>=x&&click.x<x+w&&click.y>=y&&click.y<y+h;
}
function menuInput(){
  let m={left:false,right:false,up:false,dn:false,ok:false,back:false,start:false,src:null};
  const k=readKeys();
  for(const d of ['left','right','up','dn'])m[d]=m[d]||k[d];
  if(kp.Enter||kp.Space){m.ok=true;m.src='kb';} if(kp.Escape)m.back=true;
  for(const gp of pads()){const prevX=stickPrev[gp.index]||0,i=readPad(gp),x=gp.axes[0]||0,sx=x>.6?1:(x<-.6?-1:0); stickPrev[gp.index]=sx;
    if(sx!==0&&sx!==prevX){ if(sx<0)m.left=true; else m.right=true; }
    m.left=m.left||i.left; m.right=m.right||i.right; if(i.pUse)m.a=true; if(i.pReload)m.x=true; if(i.pBack)m.quit=true;
    m.up=m.up||i.up; m.dn=m.dn||i.dn;
    if(i.pUse||i.pStart){m.ok=true;m.src=gp.index;} if(i.pKnife)m.back=true; if(i.pStart)m.start=true;
  }
  return m;
}
/* ---------- ecran titre ---------- */
/* menu de l'accueil : sobre, le decor reste visible */
function menuTitre(x,y,w,h,label,sub,on){
  if(on){const g=G.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'rgba(222,52,30,.96)');g.addColorStop(.75,'rgba(150,22,16,.72)');g.addColorStop(1,'rgba(120,16,12,0)');box(x,y,w,h,12,g);box(x,y+6,5,h-12,2,'#ffcf4a');}
  else {box(x,y,w-60,h,12,'rgba(12,9,18,.62)','rgba(255,255,255,.08)');}
  G.textAlign='left';G.textBaseline='top';let s=20;G.font='900 '+s+'px Impact,"Arial Narrow","Trebuchet MS",sans-serif';const ly=on&&sub?y+5:y+h/2-11, lx=x+(on?24:18);
  G.fillStyle='rgba(0,0,0,.8)';G.fillText(label,lx+1,ly+1);G.fillStyle=on?'#fff':'#d8d0dc';G.fillText(label,lx,ly);
  if(sub&&on){G.font='11px "Trebuchet MS",sans-serif';G.fillStyle='#ffe2b8';G.fillText(sub,lx,y+h-14);}
  return click.hit&&click.x>=x&&click.x<x+w&&click.y>=y&&click.y<y+h;
}
/* la partie en cours : une vraie carte, a droite */
function carteReprise(g,on){
  const w=348,h=178,x=VW-w-28,y=VH-h-58;
  if(on){G.globalCompositeOperation='lighter';halo(x+w/2,y+h/2,w*.7,h*.8,'255,120,40',.3+Math.sin(now*3)*.07);G.globalCompositeOperation='source-over';}
  box(x,y,w,h,18,'rgba(13,10,19,.9)',on?'#ffcf4a':'rgba(255,255,255,.16)'); if(on){G.lineWidth=3;G.strokeStyle='#ffcf4a';G.stroke();}
  text(x+20,y+14,"PARTIE EN COURS",'#ffcf4a',12,'left');
  text(x+20,y+34,MNAMES[g.mode],'#fff',23,'left'); text(x+20,y+64,"Manche "+g.round,'#ff9a7a',17,'left');
  (g.p||[]).slice(0,4).forEach((p,i)=>{const px=x+20+(i%2)*160,py=y+94+(i/2|0)*20;disc(px+5,py+8,5,5,PCOL[i]);text(px+16,py,String(p.n).slice(0,9)+"  "+p.pts,'#cfc6d6',12,'left');});
  box(x+20,y+h-40,w-40,30,9,on?'#d93a24':'rgba(255,255,255,.08)'); text(x+w/2,y+h-33,"▶  REPRENDRE",'#fff',15);
  return click.hit&&click.x>=x&&click.x<x+w&&click.y>=y&&click.y<y+h;
}
/* une ligne de reglage : interrupteur pour oui/non, sinon la valeur a droite */
function reglage(x,y,w,h,label,val,on){
  box(x,y,w,h,10,on?'rgba(168,32,26,.92)':'rgba(255,255,255,.055)',on?'#ffd23c':undefined);
  text(x+14,y+h/2-8,label,on?'#fff':'#e4dde6',15,'left');
  if(typeof val==='boolean'){const bx=x+w-52,by=y+h/2-10;box(bx,by,40,20,10,val?'#2f9e44':'rgba(255,255,255,.16)');disc(bx+(val?30:10),y+h/2,7.5,7.5,val?'#fff':'#9a929e');}
  else if(val!==undefined)text(x+w-14,y+h/2-8,val,'#ffd23c',15,'right');
  return click.hit&&click.x>=x&&click.x<x+w&&click.y>=y&&click.y<y+h;
}
function couperSon(){muted=!muted; if(muted){stopMusic(true);songStop();} else if(state==='play')startMusic();}
function basculerVoix(){voixOff=!voixOff; try{localStorage.setItem("bz_voix",voixOff?"0":"1");}catch(e){}}
const nomBeau=()=>beauPref?"beaux":"légers";
let rsel=0,rud=0;
function reglages(){
  const m=menuInput(); bg();
  G.fillStyle='rgba(6,4,10,.45)';G.fillRect(0,0,VW,VH);
  text(VW/2,34,"RÉGLAGES",'#fff',34);
  const L=[["Bulles de dialogue",bullesOn,basculerBulles],["Voix des joueurs",!voixOff,basculerVoix],["Son",!muted,couperSon],["Graphismes",nomBeau(),basculerBeau],
    ["Plein écran",!!document.fullscreenElement,toggleFs],[touchOn?"Boutons à l'écran":"Touches du clavier","›",()=>{ if(touchOn)editerTactile(true); else {state='keys';kbSel=0;} }]];
  if(!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent))L.push(["Aide console","›",()=>ouvrirTuto(()=>{state='title';sel=0;})]);
  L.push(["Retour",undefined,()=>{state='title';sel=0;}]);
  const ud=m.up?-1:(m.dn?1:0); if(ud&&ud!==rud)rsel=(rsel+ud+L.length)%L.length; rud=ud;
  let go=m.ok?rsel:-1;
  L.forEach(([n,v],i)=>{if(reglage(VW/2-190,88+i*46,380,40,n,v,rsel===i)){go=i;rsel=i;}});
  text(VW/2,VH-56,"Graphismes « beaux » : tous les effets de l'application quand tu joues seul.",'#9a929e',12);
  if(fsMsg)text(VW/2,VH-32,fsMsg,'#ffd86a',13);
  if(m.back){click.hit=false;state='title';sel=0;return;}
  if(go>=0){click.hit=false;kp.Enter=false;kp.Space=false;L[go][2]();}
}
function menuCard(x,y,w,h,label,sub,on){
  const dx=on?12+Math.sin(now*4)*2:0; x+=dx;
  const g=G.createLinearGradient(x,0,x+w,0);
  if(on){g.addColorStop(0,'#d42c20');g.addColorStop(.7,'#8e1512');g.addColorStop(1,'rgba(110,14,12,.35)');}
  else {g.addColorStop(0,'rgba(20,16,26,.88)');g.addColorStop(1,'rgba(20,16,26,.35)');}
  if(on){G.globalCompositeOperation='lighter';halo(x+w*.35,y+h/2,w*.62,h*.95,'255,70,30',.35+Math.sin(now*3)*.08);G.globalCompositeOperation='source-over';}
  box(x,y,w,h,8,g,on?'#ffd86a':'rgba(255,255,255,.16)');
  G.fillStyle=on?'#ffd23c':'#8a2a22';G.fillRect(x+8,y+10,4,h-20);
  G.font='bold 21px "Trebuchet MS",sans-serif';G.textAlign='left';G.textBaseline='top';G.fillStyle='rgba(0,0,0,.7)';const ly=sub?y+10:y+h/2-11; G.fillText(label,x+25,ly+1);G.fillStyle='#fff';G.fillText(label,x+24,ly);
  G.font='12px "Trebuchet MS",sans-serif';G.fillStyle=on?'#ffe6c0':'#b9b2c0';G.fillText(sub,x+24,y+38);
  if(on){G.fillStyle='#ffd23c';G.beginPath();G.moveTo(x+w-30,y+h/2-9);G.lineTo(x+w-15,y+h/2);G.lineTo(x+w-30,y+h/2+9);G.fill();}
  return click.hit&&click.x>=x-dx&&click.x<x+w&&click.y>=y&&click.y<y+h;
}
/* La respiration (version normale seulement, pas en allege) */
const souffle=()=>!window.ECO&&(!window.LITE||!!window.BEAU);
/* personnages de l'image de demarrage, en pixels de l'image 1440x810 :
   [gauche, droite, haut de la tete, poitrine, pieds, amplitude, decalage] */
const BUSTES=[[215,370,355,455,640,3.4,.7],[412,548,335,450,685,3.6,2.9],[690,852,265,420,725,4.2,0],[960,1135,212,400,730,4.2,1.7],[1172,1352,245,420,730,4,3.3],[1352,1438,268,430,690,3.4,4.6],[735,1000,66,230,262,5,5.4]];
/* chaque buste monte et descend : des bandes etroites, decalees en douceur (aucune couture) */
function respireTitre(x0,y0,w,h){
  if(!souffle())return; const im=img.title,ex=w/im.width,ey=h/im.height,u=im.width/1440,v=im.height/810;
  for(const [g,d,haut,poit,pied,amp,ph] of BUSTES){
    const a=amp*(.5+.5*Math.sin(now*2.1+ph)),pas=5,n=Math.ceil((d-g)/pas),tete=haut-14;
    for(let i=0;i<n;i++){const x=g+i*pas,k=a*Math.pow(Math.sin(Math.PI*(i+.5)/n),.7); if(k<.15)continue;
      G.drawImage(im,x*u,tete*v,pas*u,(poit-tete)*v, x0+x*u*ex,y0+(tete-k)*v*ey,pas*u*ex+.6,(poit-tete)*v*ey+.6);
      G.drawImage(im,x*u,poit*v,pas*u,(pied-poit)*v, x0+x*u*ex,y0+(poit-k)*v*ey,pas*u*ex+.6,(pied-poit+k)*v*ey);
    }
  }
}
function titleBg(){
  G.fillStyle='#07060b';G.fillRect(0,0,VW,VH);
  if(img.title.width){const k=1.07+Math.sin(now*.11)*.045,w=VW*k,h=VH*k;
    const x0=(VW-w)/2+Math.sin(now*.07)*8,y0=(VH-h)/2+Math.cos(now*.09)*5; G.drawImage(img.title,x0,y0,w,h); respireTitre(x0,y0,w,h);}
  /* braises */
  for(let i=0;i<26;i++){const sp=22+(i*37%41),y=VH-((now*sp+i*71)%(VH+40)),x=(i*211%VW)+Math.sin(now*.8+i)*18,r=1+(i%3)*.7;
    halo(x,y,r*4,r*4,'255,'+(110+i%5*25)+',40',.55*(y/VH));}
  G.globalCompositeOperation='source-over';
  for(let i=0;i<5;i++){const x=((now*(12+i*5)+i*260)%(VW+500))-250;halo(x,455+(i%3)*30,230,52,'150,165,190',.11);}
  let g=G.createLinearGradient(0,0,430,0);g.addColorStop(0,'rgba(4,3,8,.88)');g.addColorStop(.6,'rgba(4,3,8,.45)');g.addColorStop(1,'rgba(4,3,8,0)');G.fillStyle=g;G.fillRect(0,0,430,VH);
  g=G.createLinearGradient(0,VH-90,0,VH);g.addColorStop(0,'rgba(4,3,8,0)');g.addColorStop(1,'rgba(4,3,8,.8)');G.fillStyle=g;G.fillRect(0,VH-90,VW,90);
  const l=(now%7.3); if(l<.28){G.fillStyle='rgba(190,205,255,'+(.16*Math.abs(Math.sin(l*34)))+')';G.fillRect(0,0,VW,VH);}
  /* logo */
  G.save();G.textAlign='left';G.textBaseline='alphabetic';G.lineJoin='round';
  const word=(t,y,sz,c1,c2,glowC,blur)=>{G.font='900 '+sz+'px Impact,"Arial Black",sans-serif';
    G.shadowColor=glowC;G.shadowBlur=blur;G.lineWidth=9;G.strokeStyle='#0b0608';G.strokeText(t,38,y);G.shadowBlur=0;
    const gr=G.createLinearGradient(0,y-sz*.8,0,y);gr.addColorStop(0,c1);gr.addColorStop(1,c2);G.fillStyle=gr;G.fillText(t,38,y);};
  word("BUNKER",92,82,'#ffffff','#b8ab98','rgba(0,0,0,.9)',24);
  word("ZOMBIE",166,82,'#ff5a3c','#8c0f0a','rgba(255,50,20,'+(.6+Math.sin(now*2.2)*.25)+')',30);
  G.fillStyle='#ffd23c';G.fillRect(40,178,250,3);
  G.restore();
  if(!window.NOEL)text(40,187,"AVENTURE  &  SURVIE",'#ffd86a',15,'left');
}
function title(){
  const m=menuInput(); titleBg();
  const opts=[["JOUER SUR CET ÉCRAN","Aventure ou Survie · 1 à 4 joueurs"],["CRÉER UNE PARTIE EN LIGNE","Chacun son appareil, avec un compte Claude"],["REJOINDRE UNE PARTIE","La partie créée par un ami"]];
  if(PEER_MODE){opts[1]=["CRÉER UNE PARTIE EN LIGNE","Tu héberges et tu donnes un code de 4 lettres"];opts[2]=["REJOINDRE AVEC UN CODE","Console, mobile ou PC : tous ensemble"];}
  else if(!window.claude)opts.length=1;
  const moi=compteDe(0); opts.push(["COMPTE & CLASSEMENT",moi?moi.n+" · niveau "+niveau(moi.xp||0):"Personnage, niveaux, récompenses",1]);
  const garde=partieAReprendre(moi); if(garde)opts.unshift(["REPRENDRE MA PARTIE",MNAMES[garde.mode]+" · manche "+garde.round+" · rien n'est perdu",2]);
  opts.push(["RÉGLAGES","Bulles, sons, graphismes, touches",3]);
  if(m.up)sel=(sel+opts.length-1)%opts.length; if(m.dn)sel=(sel+1)%opts.length;
  let go=-1; const liste=opts.length-(garde?1:0), pas=liste>4?47:52, y0=Math.min(212,VH-56-liste*pas);
  if(button(VW-150,22,126,32,document.fullscreenElement?"Quitter ⛶":"⛶ Plein écran",false)){toggleFs();click.hit=false;}
  if(fsMsg)text(VW/2,VH-48,fsMsg,'#ffd86a',13);
  opts.forEach((o,i)=>{ if(o[2]===2){if(carteReprise(garde,sel===i))go=i;return;} const n=i-(garde?1:0); if(menuTitre(38,y0+n*pas,352,pas-5,o[0],o[1],sel===i))go=i;});
  if(m.ok)go=sel;
  if(best)text(VW-26,64,"★  Record : manche "+best,'#ffd86a',13,'right');
  if(go>=0&&opts[go][2]===1){ouvrirCompte();return;}
  if(go>=0&&opts[go][2]===3){state='reglages';rsel=0;click.hit=false;kp.Enter=false;return;}
  reprise=null;
  if(go>=0&&opts[go][2]===2){demandes.clear();demandes.add(0);reprise=garde;seats=[];if(m.ok&&m.src!==null)seats.push({src:m.src});state='lobby';sel=garde.mode;lstep=3;play('buy');return;}
  if(garde&&go>0)go--;
  const aide=touchOn?"Touche une option pour commencer":(pads().length||XBOX?"Sticks : bouger et viser  ·  gâchette : tirer  ·  A : action  ·  B : couteau  ·  Y : arme  ·  LT : plonger":["up","left","down","right"].map(a=>nomTouche(KB[a])).join(" ")+" : bouger  ·  souris : tirer  ·  "+nomTouche(KB.use)+" : action  ·  "+nomTouche(KB.knife)+" : couteau  ·  "+nomTouche(KB.switch)+" : arme  ·  "+nomTouche(KB.dive)+" : plonger");
  text(VW/2,VH-30,aide,'#a9a2a8',12);
  text(VW-40,VH-16,"Version 83"+(window.UL?" · Xbox ultra-léger":window.ECO?" · mode console allégé":""),'#ffd23c',10); if(dernier&&window.LITE)text(VW-12,VH-30,"Arrêt précédent : étape "+dernier,'#8a93a0',10,'right'); text(215,VH-14,"Musiques : Scott Buckley (CC BY 4.0), Pixabay  ·  Voix : elevenlabs.io, Siwis (CC BY 4.0)",'#8a93a0',9);
  if(go===0){demandes.clear();demandes.add(0);seats=[];if(m.ok&&m.src!==null)seats.push({src:m.src});state='lobby';sel=0;lstep=0;pick=0;play('buy');}
  if(PEER_MODE&&go===1){ demandes.clear();demandes.add(0);netMsg="";net.room=peerRoom(true,Array.from({length:4},()=>LETTRES[irand(LETTRES.length)]).join(''));net.host=true;net.guest=false;seats=[{src:m.src!==null?m.src:'kb'}];state='lobby';sel=0;lstep=0;pick=0; return; }
  if(PEER_MODE&&go===2){ netMsg=""; const vers=()=>{state='code';entry.i=0;click.hit=false;}; if(compteDe(0))vers(); else demander(0,vers); return; }
  if(go===1){ if(netOk()){net.host=true;net.guest=false;seats=[{src:m.src!==null?m.src:'kb'}];state='lobby';sel=0;lstep=0;pick=0;} }
  if(go===2){ if(netOk()){net.guest=true;net.host=false;net.hostPeer=null;seats=[{src:m.src!==null?m.src:'kb'}];state='join';net.room.presence({join:1,name:"Invité",cp:atoutsPlace(0)});} }
  if(netMsg)text(VW/2,462,netMsg,'#f88',15);
  if(XBOX)padHint(VH-70);
}
let netMsg="";
function netOk(){
  if(net.room){netMsg="";return true;}
  netMsg=net.available===false?"Le jeu en ligne n'est pas disponible ici : ouvre le jeu connecté à ton compte Claude.":"Connexion en cours, réessaie dans un instant...";
  return false;
}
function braises(n){ G.globalCompositeOperation='lighter'; for(let i=0;i<n;i++){const sp=18+(i*37%41),y=VH-((now*sp+i*71)%(VH+40)),x=(i*211%VW)+Math.sin(now*.8+i)*18,r=1+(i%3)*.7;
    halo(x,y,r*4,r*4,'255,'+(110+i%5*25)+',40',.5*(y/VH));} G.globalCompositeOperation='source-over'; }
function voile(x0,y0,x1,y1,c0,c1){const g=G.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,c0);g.addColorStop(1,c1);G.fillStyle=g;G.fillRect(0,0,VW,VH);}
function panneau(x,y,w,h,accent){ box(x,y,w,h,18,'rgba(13,10,19,.86)','rgba(255,255,255,.13)'); if(accent){G.fillStyle=accent;G.fillRect(x+22,y,w-44,3);} }
function bg(){
  G.fillStyle='#0a070c';G.fillRect(0,0,VW,VH);
  if(img.title.width){const k=1.06+Math.sin(now*.09)*.03,h=VH*k,w=img.title.width*h/img.title.height,x0=(VW-w)/2+Math.sin(now*.07)*10;G.drawImage(img.title,x0,(VH-h)/2,w,h);respireTitre(x0,(VH-h)/2,w,h);}
  G.fillStyle='rgba(8,5,12,.66)';G.fillRect(0,0,VW,VH);
  voile(0,0,0,VH,'rgba(3,2,6,.55)','rgba(3,2,6,0)'); voile(0,VH,0,VH*.6,'rgba(3,2,6,.85)','rgba(3,2,6,0)');
  braises(16);
  if(!img.title.width)text(VW/2,44,"BUNKER ZOMBIE",'#e8261c',58);
}
function guests(){ return net.room?net.room.peers().filter(p=>!p.sameTab&&p.presence&&p.presence.join&&p.kind==='viewer').slice(0,3):[]; }
let lstep=0,pick=0,reprise=null,conseil=0;
function modeCard(x,y,w,h,on,kind,big){
  const adv=kind==='adv', col=adv?'#ffcf4a':'#ff6a48', rgb=adv?'255,185,40':'255,70,35'; if(on&&!big)y-=6;
  if(on){G.globalCompositeOperation='lighter';halo(x+w/2,y+h/2,w*.66,h*.72,rgb,.26+Math.sin(now*3)*.06);G.globalCompositeOperation='source-over';}
  box(x,y,w,h,20,'rgba(13,10,19,.9)',on?col:'rgba(255,255,255,.13)');
  G.save();G.clip();halo(x+w/2,y,w*.62,h*.6,rgb,on?.42:.18);G.restore();
  if(on){box(x,y,w,h,20,'rgba(0,0,0,0)',col);G.lineWidth=3;G.strokeStyle=col;G.stroke();}
  const cx=x+w/2;
  text(cx,y+20,adv?"MODE HISTOIRE":"MODE CLASSIQUE",'#c9c0d0',12);
  text(cx,y+40,adv?"AVENTURE":"SURVIE",col,46);
  text(cx,y+98,adv?"La Grande Tournée en bus":"Tiens le plus longtemps possible",'#fff',17);
  text(cx,y+124,adv?"Une histoire, un secret, et la brume":"Des manches sans fin, de plus en plus dures",'#a59daf',13);
  if(adv){const x0=cx-150; G.fillStyle='rgba(255,207,74,.35)';G.fillRect(x0,y+172,300,3); for(let i=0;i<5;i++){disc(x0+i*75,y+173,7,7,'#ffcf4a');disc(x0+i*75,y+173,3,3,'#1a1420');}
    const bx=x0+((now*55)%300);box(bx-13,y+154,26,13,4,'#f2b01e');G.fillStyle='#9fd8ff';G.fillRect(bx-8,y+157,5,4);G.fillRect(bx+1,y+157,5,4);
    text(cx,y+190,"5 lieux  ·  plusieurs heures",'#cfc6d6',13);}
  else { for(let i=0;i<5;i++)dessinCarte(cx-140+i*70,y+170,i,.62,on); text(cx,y+196,"5 cartes au choix",'#cfc6d6',13); }
  return click.hit&&click.x>=x&&click.x<x+w&&click.y>=y&&click.y<y+h;
}
/* petits dessins des cartes : bunker, ferme, mine, ville, cimetiere */
const COULMAP=['150,170,130','230,140,60','210,170,90','90,160,255','150,120,230'];
function dessinCarte(x,y,i,k,on){
  G.save();G.translate(x,y);G.scale(k,k);halo(0,0,44,40,COULMAP[i],on?.6:.35);
  const c=on?'#fff':'#cfc6d6'; G.fillStyle=c;G.strokeStyle=c;G.lineWidth=5;G.lineCap='round';G.lineJoin='round';G.beginPath();
  if(i===0){G.moveTo(-30,20);G.lineTo(-30,2);G.quadraticCurveTo(0,-34,30,2);G.lineTo(30,20);G.closePath();G.fill();G.fillStyle='#15101c';G.fillRect(-8,4,16,16);}
  else if(i===1){G.moveTo(-28,22);G.lineTo(-28,-6);G.lineTo(-14,-20);G.lineTo(0,-26);G.lineTo(14,-20);G.lineTo(28,-6);G.lineTo(28,22);G.closePath();G.fill();G.strokeStyle='#15101c';G.beginPath();G.moveTo(-11,22);G.lineTo(11,0);G.moveTo(11,22);G.lineTo(-11,0);G.stroke();}
  else if(i===2){G.moveTo(-20,22);G.lineTo(14,-14);G.stroke();G.beginPath();G.moveTo(-8,-24);G.quadraticCurveTo(22,-26,26,6);G.stroke();}
  else if(i===3){G.rect(-30,-6,18,28);G.rect(-9,-26,18,48);G.rect(12,-14,18,36);G.fill();G.fillStyle='#15101c';for(let r=0;r<3;r++){G.fillRect(-5,-19+r*12,4,5);G.fillRect(3,-19+r*12,4,5);}}
  else {G.moveTo(-18,22);G.lineTo(-18,-8);G.quadraticCurveTo(0,-34,18,-8);G.lineTo(18,22);G.closePath();G.fill();G.strokeStyle='#15101c';G.beginPath();G.moveTo(0,-14);G.lineTo(0,10);G.moveTo(-8,-6);G.lineTo(8,-6);G.stroke();}
  G.restore();
}
function carteMap(x,y,w,h,i,on){
  if(on){y-=8;G.globalCompositeOperation='lighter';halo(x+w/2,y+h/2,w*.75,h*.65,COULMAP[i],.3);G.globalCompositeOperation='source-over';}
  box(x,y,w,h,16,'rgba(13,10,19,.9)',on?'#ffcf4a':'rgba(255,255,255,.13)'); if(on){G.lineWidth=3;G.strokeStyle='#ffcf4a';G.stroke();}
  dessinCarte(x+w/2,y+70,i,1.15,on);
  text(x+w/2,y+126,MNAMES[i],on?'#fff':'#e0d9e6',18);
  const d=MDESC[i]; G.font='bold 11px "Trebuchet MS",sans-serif';
  couper(d,w-18).forEach((t,k)=>text(x+w/2,y+154+k*15,t,'#a59daf',11));
  return click.hit&&click.x>=x&&click.x<x+w&&click.y>=y&&click.y<y+h;
}
/* les quatre places : on voit d'un coup d'oeil qui joue */
function places4(y,names){
  const w=190,g=10,x0=VW/2-(w*4+g*3)/2;
  for(let i=0;i<4;i++){const x=x0+i*(w+g),n=names[i];
    box(x,y,w,38,19,n?'rgba(13,10,19,.9)':'rgba(13,10,19,.45)',n?PCOL[i]:'rgba(255,255,255,.12)');
    disc(x+20,y+19,11,11,n?PCOL[i]:'rgba(255,255,255,.12)'); text(x+20,y+12,String(i+1),n?'#15101c':'#8d8698',12);
    let s=String(n||"Libre"); G.font='bold 13px "Trebuchet MS",sans-serif'; while(s.length>3&&G.measureText(s).width>w-52)s=s.slice(0,-1);
    text(x+40,y+12,s,n?'#fff':'#7d7688',13,'left');}
}
function bigCode(y,small){
  const R=net.room; if(!PEER_MODE||!R||!(net.host||net.guest))return;
  if(small){ box(VW-137,161,130,46,9,'rgba(10,8,14,.82)','#ffd23c'); text(VW-72,164,"CODE",'#d8d2c8',11); text(VW-72,178,R.code.split('').join(' '),'#ffd23c',23); return; }
  box(VW/2-220,y,440,72,14,'rgba(10,8,14,.94)','#ffd23c'); G.lineWidth=3;G.strokeStyle='#ffd23c';G.stroke();
  if(R.error){text(VW/2,y+26,R.error,'#f88',15);return;}
  if(net.host&&!R.ready){text(VW/2,y+24,"Création du code...",'#ffd23c',20);return;}
  text(VW/2-200,y+18,"CODE DE LA",'#fff',16,'left'); text(VW/2-200,y+38,"PARTIE",'#fff',16,'left');
  R.code.split('').forEach((c,i)=>{const x=VW/2-62+i*66;box(x,y+9,56,54,8,'#ffd23c');G.font='900 42px "Arial Black",Impact,sans-serif';G.textAlign='center';G.textBaseline='middle';G.fillStyle='#1a1008';G.fillText(c,x+28,y+38);});
}
/* Xbox : Edge demarre en mode souris (curseur), la manette n'arrive au jeu qu'en mode manette */
let hintUntil=0;
function padHint(y){
  if(!XBOX&&!/PlayStation/i.test(navigator.userAgent))return false;
  if(curAt>padAt)hintUntil=performance.now()+8000;
  if(padAt>0&&performance.now()>hintUntil)return false;
  const a=1;
  box(VW/2-390,y,780,34,10,'rgba(16,110,16,.95)','#7dff7d'); G.globalAlpha=a; G.lineWidth=2.5;G.strokeStyle='#eaffea';G.stroke(); G.globalAlpha=1;
  text(VW/2,y+3,"CONSOLE : curseur sur la zone blanche à côté du jeu, maintiens ☰, choisis les commandes de jeu",'#fff',13);
  text(VW/2,y+19,"Ensuite, pour le plein écran : en jeu, menu Pause puis « Plein écran »",'#eaffea',13);
  return true;
}
function lobby(){
  const m=menuInput(); bg();
  /* qui joue sur cet ecran */
  {
    for(const gp of pads()){ if(!seats.some(s=>s.src===gp.index)&&(padPrev[gp.index]||[]).some(Boolean)){ const k=seats[0];
      if(reprise&&reprise.direct){const perdu=seats.findIndex(s=>typeof s.src==='number'&&!pads().some(q=>q.index===s.src)); if(perdu>=0){seats[perdu].src=gp.index;continue;}} if(k&&k.src==='kb'&&!kbUsed)k.src=gp.index; else if(seats.length<4)seats.push({src:gp.index}); } }
    if((kp.Space||kp.Enter)&&!seats.some(s=>s.src==='kb')&&seats.length<4){seats.push({src:'kb'});m.ok=false;}
  }
  /* chaque joueur qui s'ajoute choisit : compte ou pas */
  for(let i=1;i<seats.length;i++)if(!demandes.has(i)){demander(i,()=>{state='lobby';});return;}
  if(net.host&&!net.announced){net.announced=true;net.room.presence({h:1,s:null,join:null,in:null});}
  /* 0 : aventure ou survie ; 1 : cartes de survie ; 2 : aventure */
  let tap=false, launch=false;
  const names=()=>{const l=seats.map((s,i)=>{const c=compteDe(i),n=s.src==='kb'?(net.host?"Toi":"Clavier"):"Manette "+(i+1);return c?c.n+" · niv. "+niveau(c.xp||0):n;}).concat(net.host?guests().map((p,i)=>(p.presence.cp&&p.presence.cp.n&&String(p.presence.cp.n).slice(0,12))||"Ami "+(i+1)):[]).slice(0,4); if(!net.host&&!l.length)l.push(touchOn?"Tactile":"Appuie sur un bouton"); return l;};
  const enTete=lstep===0?"CHOISIS TON MODE":lstep===1?"CHOISIS TA CARTE":lstep===3?"REPRENDRE LA PARTIE":"L'AVENTURE";
  if(!(net.host&&PEER_MODE))text(VW/2,30,enTete,'#fff',28);
  if(lstep===0){
    if(m.left||m.up)pick=0; if(m.right||m.dn)pick=1;
    let go=-1;
    if(modeCard(62,88,410,226,pick===0,'adv'))go=0;
    if(modeCard(488,88,410,226,pick===1,'surv'))go=1;
    if(m.ok)go=pick;
    if(go===0){lstep=2;sel=5;pick=0;play('buy');m.ok=false;click.hit=false;}
    if(go===1){lstep=1;sel=0;pick=1;play('buy');m.ok=false;click.hit=false;}
  } else if(lstep===1){
    if(m.left||m.up)sel=(sel+4)%5; if(m.right||m.dn)sel=(sel+1)%5;
    const w=170,g=12,x0=VW/2-(w*5+g*4)/2;
    for(let i=0;i<5;i++)if(carteMap(x0+i*(w+g),106,w,204,i,sel===i)){ if(sel===i)tap=true; sel=i; }
    launch=true;
  } else if(lstep===3){
    sel=reprise.mode; const x=VW/2-310; panneau(x,86,620,190,'#ffcf4a');
    disc(x+80,156,50,50,'rgba(220,60,36,.22)'); text(x+80,122,"MANCHE",'#ff9a7a',11); text(x+80,138,String(reprise.round),'#fff',40);
    text(x+156,108,MNAMES[reprise.mode],'#fff',26,'left');
    reprise.p.slice(0,4).forEach((p,i)=>{const py=148+i*22;disc(x+162,py+8,5,5,PCOL[i]);text(x+176,py,p.n,'#e6e0ea',14,'left');text(x+590,py,p.pts+" pts",'#ffcf4a',14,'right');});
    launch=true;
    const der=partieAReprendre(compteDe(0)),estDer=der&&reprise.id===der.id&&reprise.round===der.round, autre=reprise.direct?null:(estDer?secoursDe(compteDe(0)):der);
    if(autre){ const dos=!estDer; if(button(VW/2-170,286,340,32,dos?"Revenir à la dernière sauvegarde":"Sauvegarde de secours (manche "+autre.round+")",false)||m.up||m.dn){click.hit=false;reprise=autre;play('buy');} }
  } else {
    sel=5; modeCard(VW/2-300,86,600,226,true,'adv',true); launch=true;
  }
  const qui=names();
  places4(338,qui);
  if(net.host)padHint(398);
  if(net.host&&PEER_MODE){ bigCode(3);
    text(VW/2,436,"Ton ami ouvre le jeu, choisit « Rejoindre avec un code » et tape ces 4 lettres.",'#ccc',13); }
  else if(net.host)text(VW/2,436,"Invite tes amis avec le bouton Partager, puis ils ouvrent le jeu et choisissent « Rejoindre ».",'#ccc',13);
  else if(!padHint(396)&&pads().length<2)text(VW/2,394,"Pour jouer à plusieurs : branche une manette et appuie sur un bouton.",'#8d8698',12);
  if(launch&&window.LITE)trace('écran départ');   /* si ça plante avant l'appui, on le saura */
  if(launch) text(VW-12,VH-14,"Version 83",'#6f6878',10,'right');
  if(launch&&lstep!==3){ const manette=pads().length||XBOX;
    if(button(VW/2+172,464,262,48,depart5?"Départ : manche 6":"Départ : manche 1",depart5)||m.x||kp.KeyR){kp.KeyR=false;m.x=false;depart5=!depart5;try{localStorage.setItem("bz_depart5",depart5?"1":"0");}catch(e){}play('buy');}
    text(VW/2+303,515,(depart5?"1500 points + mitraillette":"ou direct manche 6")+(manette?"  ·  touche X":""),'#ffd86a',12); }
  const go=launch&&(button(VW/2-160,464,320,48,lstep===3?"REPRENDRE":lstep===2?"PARTIR À L'AVENTURE":"LANCER LA SURVIE",true)||tap||m.ok);
  if(button(16,VH-52,110,38,"Retour",false)||m.back){ if(lstep&&lstep!==3){trace('');lstep=0;pick=0;click.hit=false;return;} leave();return;}
  if(go)begin();
}
let dernier='';try{dernier=localStorage.getItem('bz_trace')||'';localStorage.removeItem('bz_trace');}catch(e){}
let traceVue='';
function trace(e){ if(e===traceVue)return; traceVue=e; try{if(e)localStorage.setItem('bz_trace',e);else localStorage.removeItem('bz_trace');}catch(x){} }
addEventListener('pagehide',()=>trace(''));
/* console : un court ecran de chargement, qui prepare les images une par une */
let sas=null,vuMi=-1;
function ouvrirSas(){
  vuMi=W.mi;
  const e=[()=>ground(W.mi)];
  for(const n of ['zomb0','zomb1','zomb2','dog'])e.push(()=>A(n));
  W.p.forEach((p,i)=>{for(const b of ['legs','hero0','dive'])e.push(()=>A(fe(b,p),HUE[i])); const g=cur(p); if(g)e.push(()=>A(fe('hero'+(WP[g.w].sheet||g.w),p),HUE[i]));});
  sas={e,i:0,t:0};
}
function ecranSas(dt){
  sas.t+=dt; if(sas.i<sas.e.length&&sas.t>.25+sas.i*.14)sas.e[sas.i++]();
  barre(.15+.85*clamp(Math.min(sas.i/sas.e.length,sas.t/1.6),0,1),sas.i);
  if(sas.i>=sas.e.length&&sas.t>1.6)sas=null;
}
/* console : on affiche d'abord la barre, et seulement ensuite on fait le gros travail */
let depart=0;
function barre(k,e){
  G.fillStyle='#0c080a';G.fillRect(0,0,VW,VH);
  text(VW/2,VH/2-50,"CHARGEMENT...",'#ffd23c',28);
  box(VW/2-180,VH/2,360,18,9,'rgba(255,255,255,.08)','#ffd23c'); G.fillStyle='#ffd23c';G.fillRect(VW/2-176,VH/2+4,352*k,10);
  text(VW/2,VH/2+36,"Nina prépare le terrain",'#9fe0ff',15); text(VW/2,VH/2+62,"étape "+(e||0),'#667',12);
}
function ecranDepart(){ barre(.15,0); if(++depart>6){depart=0;begin(true);} }
let depart5=false; try{depart5=localStorage.getItem("bz_depart5")==="1";}catch(e){}
function begin(pret){
  if(window.LITE&&pret!==true){ trace('0 appui'); libererPortraits(); depart=1; return; }
  trace('1 lancement');
  if(!seats.length)seats=[{src:'kb'}];
  let players=seats.slice(0,4).map((s,i)=>{const p=newPlayer('seat'+i,"J"+(i+1));p.seat=i;return equiper(p,atoutsPlace(i));});
  if(net.host){ if(!compteDe(0))players[0].name="Hôte"; players=players.concat(guests().map((q,i)=>equiper(newPlayer(q.peer,"Ami "+(i+1)),q.presence.cp))).slice(0,4); }
  net.seen={}; net.game=(net.game||0)+1;
  startGame(sel,players); if(depart5&&!reprise){W.round=5;W.depart=6;for(const p of players){p.pts=1500; p.guns=[newGun(7),p.guns[0]].filter(Boolean); p.sel=0; if(p.camo0>=0)p.guns[0].camo=p.camo0;}} if(window.LITE){libererPortraits();purge();} guide=null; if(reprise){reprendre(reprise);reprise=null;poserSurprises();} else if(!window.BZ_NOGUIDE)ouvrirGuide(); conseil=8; if(window.LITE)ouvrirSas(); else sas=null; state='play'; paused=false; play('buy');
}
function leave(){
  trace('');
  if(net.room)net.room.presence({join:null,h:null,s:null,in:null,name:null});
  net.host=net.guest=false; net.hostPeer=null; if(PEER_MODE&&net.room){net.room.close();net.room=null;} net.announced=false; state='title'; sel=0; W=null; stopMusic(); nettoyer();
}
/* entre deux parties : on vide tout ce qui s'est accumulé ; les images reviennent depuis le cache */
function nettoyer(){
  purge(); if(grounds.c){grounds.c.width=grounds.c.height=0; grounds.c=null;}
  taire(/^([ngckhv]_|rennes)/); voixFin=0; parts=[]; dying=[]; later=[]; fx=[]; fxp=[]; seenFx.clear();
  for(const k in decoNoel)delete decoNoel[k];
  if(!window.LITE)return;
  for(const n of dites)delete bufs[n]; dites.length=0;
  for(const n of longs.slice())if(n!==track){delete bufs[n]; longs.splice(longs.indexOf(n),1);}
  for(const n in img)if(/_s\d$/.test(n)&&typeof IMGD==='undefined'){img[n].src='';delete img[n];}
  for(const s in SKIN_ETAT){ for(const b of SKIN_FEUILLES){const n=b+'_s'+s; if(img[n]){img[n].onload=null; img[n].src=''; delete img[n];}} delete SKIN_ETAT[s]; }
  for(const n in img){ if(!/^(zomb|hero|legs|dive|dog|mask)/.test(n))continue; const vieux=img[n],src=vieux.src,i=new Image(); vieux.onload=vieux.onerror=null; vieux.src=''; i.src=src; img[n]=i; }
}
/* avant de changer de zone sur console : musiques, voix et images de l'ancienne zone sont libérées */
function liberer(){
  purge(); if(grounds.c){grounds.c.width=grounds.c.height=0; grounds.c=null;}
  dying=[]; parts=[]; fx=[]; fxp=[]; seenFx.clear();
  for(const k in decoNoel)delete decoNoel[k];
  for(const n of dites)delete bufs[n]; dites.length=0;                       /* repliques deja dites */
  for(const n of longs.slice())if(n!==track){delete bufs[n]; longs.splice(longs.indexOf(n),1);}   /* musiques des autres cartes */
  /* images decodees des monstres absents de la nouvelle zone (elles reviennent toutes seules si besoin) */
  const m=MAPS[W.mi], utiles=new Set(m.road?[...m.mons,9].map(k=>'zomb'+k):['zomb0','zomb1','zomb2','zomb3','zomb10']);
  for(const n in img){ if(!/^zomb/.test(n)||utiles.has(n))continue; const vieux=img[n],src=vieux.src,i=new Image(); vieux.onload=vieux.onerror=null; vieux.src=''; i.src=src; img[n]=i; }
  warm='';
}
function alleger(){
  purge(); if(grounds.c){grounds.c.width=grounds.c.height=0; grounds.c=null;}
  dying=[]; parts=[]; fx=[]; fxp=[];
  if(music){try{music.stop();}catch(e){} music=null;}
  for(const n of longs.slice()){delete bufs[n];} longs.length=0;
  for(const n of dites)delete bufs[n]; dites.length=0;
  warm='';
}
function join(){
  const m=menuInput(); bg();
  const hosts=net.room.peers().filter(p=>!p.sameTab&&p.presence&&p.presence.h);
  if(PEER_MODE&&!hosts.length){const R=net.room;text(VW/2,260,R.error||(R.ready?"Connecté ! En attente de l'hôte...":"Connexion à la partie "+R.code+"..."),R.error?'#f88':'#fff',20);}
  else if(!hosts.length){text(VW/2,260,"Aucune partie pour l'instant.",'#fff',20);text(VW/2,292,"Demande à ton ami de choisir « Créer une partie en ligne » et de lancer.",'#ccc',15);}
  else {text(VW/2,260,"Partie trouvée !",'#6f6',20);text(VW/2,292,"Tu entres dès que l'hôte lance. S'il a déjà lancé, attends sa prochaine partie.",'#ccc',15);
    const h=hosts[0]; net.hostPeer=h.peer; if(h.presence.s&&decode(h.presence.s)){state='remote';startMusic();} }
  if(button(VW/2-60,360,120,42,"Retour",false)||m.back)leave();
}

/* ---------- en ligne : l'hote envoie l'image du monde, les invites leurs commandes ---------- */
const PK=['pUse','pKnife','pReload','pSwitch','pNade','pDive','pCheese'];
function remoteInput(peer){
  const p=net.room.peers().find(q=>q.peer===peer); if(!p||!p.presence.in||!Array.isArray(p.presence.in))return null;
  const a=p.presence.in.map(Number), seen=net.seen[peer]||(net.seen[peer]=a.slice(6,13));
  const o={mx:clamp(a[0]/100||0,-1,1),my:clamp(a[1]/100||0,-1,1),ax:clamp(a[2]/100||0,-1,1),ay:clamp(a[3]/100||0,-1,1),fire:!!a[4],use:!!a[5]};
  PK.forEach((k,i)=>{o[k]=a[6+i]>seen[i]; seen[i]=a[6+i]||0;});
  return o;
}
let outN=0;
function sendInput(i){
  PK.forEach((k,n)=>{ if(i[k])net.counts[k]=(net.counts[k]||0)+1; });
  net.room.presence({join:1,in:[Math.round(i.mx*100),Math.round(i.my*100),Math.round(i.ax*100),Math.round(i.ay*100),i.fire?1:0,i.use?1:0,...PK.map(k=>net.counts[k]||0)]});
}
const R=Math.round;
function encode(){
  const z=W.z,m=MAPS[W.mi];
  const s={sd:W.seed,sg:W.song?[W.song.i,R(W.song.t)]:0,nk:R(W.nk*10)/10,bg:z.bg,dc:z.dc,gg:W.ground.slice(-6).map(q=>[R(q.x),R(q.y),q.g.w,R(q.t)]),fr:W.fro&&W.fro.t>0?[W.fro.n,R(W.fro.t),W.fro.qui]:0,ch:W.cheese?[R(W.cheese.x),R(W.cheese.y),R(W.cheese.t*10)/10,R(W.cheese.sx),R(W.cheese.sy)]:0,g:net.game,m:W.mi,md:W.mode,r:W.round,ps:W.pause>0?1:0,ov:W.over?R(W.over*10)/10:0,in:R(W.insta),db:R(W.dbl),dr:W.dogRound?1:0,
    tr:W.travel?[R(W.travel.t*100)/100,W.travel.to,(W.travel.z||[]).slice(0,16).map(z=>[z.id,R(z.x),R(z.y),z.st,z.k,R(z.u*100),R(z.cd*10),z.flash>0?1:0]),(W.travel.r||[]).map(r=>[R(r.x),r.d,r.mv,r.fire>0?1:0,r.knife>0?R(r.knife*100):0,r.hurt>0?1:0,R((r.an||0)*100)]),W.travel.kills,W.travel.done?1:0,(W.travel.shot||[]).map(s=>[R(s[0]),R(s[1]),R(s[2]),R(s[3]),s[4],s[5]>0?1:0]),W.travel.boue?1:0]:0,
    msg:W.msg&&W.msg[2]>0?[W.msg[0],W.msg[1],R(W.msg[2]*10)/10]:0,
    p:W.p.map(p=>{const g=cur(p);return [p.id,R(p.x),R(p.y),R(p.a*10),R(p.hp),p.pts,g?g.w:-1,g?g.lv+10*(g.mod+1)+100*(g.camo+1):0,g?g.m:0,g?g.res:0,g&&g.rl>0?1:0,
      p.perks[0]+p.perks[1]*4+p.perks[2]*16+p.perks[3]*64+(p.perks[4]||0)*256,Math.ceil(p.down),p.dead?1:0,p.moving?1:0,p.firing>0?1:0,R(Math.max(0,p.knife)*10),p.gren,R(p.revive*10),p.hurt>3?1:0,p.safe>0?1:0,p.prompt.slice(0,44),p.gone?1:0,p.aboard?1:0,p.cheese,p.guns.length>1?p.guns[p.sel^1].w:-1,p.dive>0?R(p.dive*100):0,p.kills,p.name,p.aura||0,p.lv||0,p.skin|0,p.chap||'',p.acc||''];}),
    z:W.zb.slice(0,34).map(q=>[q.id,R(q.x),R(q.y),q.k+(q.boss?20:0)+(q.santa?40:0),dir8(q.a),(q.flash>0?1:0)+(q.atk>0?2:0)+(q.ghost?4:0)+(q.ally>0?8:0)+(q.burn>0?16:0)+(q.ice>0?32:0)+(q.poule?64:0)]),
    d:z.doors.map(d=>d.open?1:0).join(''),pw:z.power?1:0,
    bd:m.wins.map(w=>z.boards[w[1]*N+w[0]]).join(''),
    bx:[z.box.i,z.box.st,z.box.w,R(z.box.t*10)/10],lb:R(W.libre*10)/10,ex:Object.entries(z.box.ex||{}).filter(([,b])=>b.st>0).map(([j,b])=>[+j,b.st,b.w,R(b.t*10)/10]),fg:[z.forge.st,z.forge.g?z.forge.g.w:0,z.forge.g?z.forge.g.camo:-1],
    q:[W.q.s,W.pieces,...W.q.souls,W.q.ring,R(W.q.t),W.q.on?1:0,W.q.core?1:0,W.q.order.join(''),W.q.f||0,R((W.q.ft||0)*10)/10,W.q.mc||0,R(W.q.mx||0),R(W.q.my||0)],
    he:[W.heli.st,W.heli.mi,R(W.heli.t*10)/10,W.heli.due],vt:W.vote?[R(W.vote.t),W.vote.yes]:0,lz:z.lz?1:0,ak:W.ask?(W.ask.kind==='bus'?3:(W.ask.kind==='retour'?4:1+W.ask.road)):0,sb:W.sub?[W.sub.k,R(W.sub.t*10)/10]:0,wn:W.win,
    it:W.items.map(i=>[R(i.x),R(i.y),i.k]),sc:[W.secret,z.found?1:0],
    sh:W.shots.slice(-5).map(q=>[R(q.x),R(q.y),R(q.x2),R(q.y2),q.c,q.k||0]),bo:W.booms.slice(-4).map(q=>[R(q.x),R(q.y),R(q.r),q.blue?1:(q.green?2:0)]),
    ev:evq};
  let str=JSON.stringify(s);
  const big=x=>new TextEncoder().encode(JSON.stringify({h:1,s:x})).length>4000;
  while(big(str)&&s.z.length>6){s.z.length-=4;str=JSON.stringify(s);}
  return str;
}
let lastEv=0,myId=null;
function num(v,d){return Number.isFinite(+v)?+v:(d||0);}
function decode(str){
  let s; try{s=JSON.parse(str);}catch(e){return false;}
  if(!s||!MAPS[s.m]||!Array.isArray(s.p))return false;
  const run=net.hostPeer+':'+num(s.g);
  if(!W||!W.remote||W.run!==run){ W={remote:true,run,zones:{},mi:-1,p:[],zb:[],items:[],gr:[],shots:[],booms:[],t:0,msg:null,mode:0}; parts=[];dying=[];fx=[];lastEv=s.ev&&s.ev.length?s.ev[s.ev.length-1][0]:0; }
  W.seed=num(s.sd,1); W.nk=num(s.nk); W.song=s.sg&&SONGS[s.sg[0]]?{i:num(s.sg[0]),t:num(s.sg[1])}:null;
  if(W.mi!==s.m){ if(!W.zones[s.m])W.zones[s.m]=makeZone(s.m); W.mi=s.m; W.z=W.zones[s.m]; W.zb=[]; fx=[];dying=[]; }
  const z=W.z,m=MAPS[s.m]; z.bg=num(s.bg); z.dc=num(s.dc);
  W.ground=(s.gg||[]).filter(a=>WP[a[2]]).map(a=>({x:num(a[0]),y:num(a[1]),g:{w:num(a[2]),camo:-1,lv:0,up:false},t:num(a[3])}));
  W.fro=s.fr?{n:num(s.fr[0]),t:num(s.fr[1]),qui:String(s.fr[2]).slice(0,12)}:null;
  W.cheese=s.ch?{x:num(s.ch[0]),y:num(s.ch[1]),t:num(s.ch[2]),sx:num(s.ch[3]),sy:num(s.ch[4])}:null;
  W.mode=num(s.md);W.round=num(s.r);W.pause=s.ps?1:0;W.over=num(s.ov);W.insta=num(s.in);W.dbl=num(s.db);W.libre=num(s.lb);z.box.ex={};for(const a of s.ex||[])z.box.ex[num(a[0])]={st:num(a[1]),w:WP[a[2]]?num(a[2]):5,t:num(a[3]),owner:0};W.dogRound=!!s.dr;W.secret=num(s.sc&&s.sc[0]);z.found=!!(s.sc&&s.sc[1]);
  { const a=Array.isArray(s.q)?s.q:[]; W.q=newQuest(); Object.assign(W.q,{s:clamp(num(a[0]),0,8),souls:[num(a[2]),num(a[3]),num(a[4])],ring:num(a[5]),t:num(a[6]),on:!!a[7],core:!!a[8],f:clamp(num(a[10]),0,7),ft:num(a[11]),mc:clamp(num(a[12]),0,7),mx:num(a[13]),my:num(a[14])});
    if(/^[0-3]{4}$/.test(a[9]))W.q.order=Array.from(a[9],Number); W.pieces=num(a[1]); }
  { const a=Array.isArray(s.he)?s.he:[]; W.heli={st:clamp(num(a[0]),0,4),mi:MAPS[a[1]]?num(a[1]):0,t:num(a[2]),due:num(a[3])}; }
  W.vote=s.vt?{t:num(s.vt[0]),yes:num(s.vt[1])}:null; W.win=num(s.wn); W.sub=s.sb&&NINA[s.sb[0]]?{k:s.sb[0],t:num(s.sb[1])}:null;
  if(s.lz)openExit(s.m); W.ask=s.ak?{road:num(s.ak)===2?1:0,kind:s.ak===3?'bus':(s.ak===4?'retour':undefined),to:5}:null;
  W.travel=s.tr&&MAPS[s.tr[1]]?{t:num(s.tr[0]),to:num(s.tr[1]),
    z:(s.tr[2]||[]).map(a=>({id:num(a[0]),x:num(a[1]),y:num(a[2]),st:num(a[3]),k:clamp(num(a[4]),0,2),u:num(a[5])/100,cd:num(a[6])/10,flash:a[7]?.08:0})),
    r:(s.tr[3]||[]).map(a=>({x:num(a[0]),d:num(a[1])<0?-1:1,mv:num(a[2]),fire:a[3]?.08:0,knife:num(a[4])/100,hurt:a[5]?.2:0,an:clamp(num(a[6])/100,-1,1)})),
    kills:num(s.tr[4]),done:!!s.tr[5],boue:!!s.tr[7],shot:(s.tr[6]||[]).filter(a=>a[5]).map(a=>[num(a[0]),num(a[1]),num(a[2]),num(a[3]),num(a[4]),.07])}:null;
  W.msg=s.msg?[String(s.msg[0]).slice(0,60),String(s.msg[1]).slice(0,90),num(s.msg[2])]:null;
  const old=W.p;
  W.p=s.p.slice(0,4).map((a,i)=>{const o=old.find(q=>q.id===a[0]);const w=WP[a[6]]?num(a[6]):-1;
    const p={id:String(a[0]),kills:num(a[27]),name:String(a[28]||(i?"Ami "+i:"Hôte")).slice(0,12),aura:clamp(num(a[29]),0,AURAS.length-1),lv:num(a[30]),skin:clamp(num(a[31])|0,0,3),chap:CHAPS.some(c=>c[0]===a[32])?a[32]:'',acc:ACCS.some(c=>c[0]===a[33])?a[33]:'',x:o?o.x:num(a[1]),y:o?o.y:num(a[2]),tx:num(a[1]),ty:num(a[2]),a:num(a[3])/10,hp:num(a[4]),pts:num(a[5]),
      guns:w>0?[{w,up:a[7]%10>0,lv:clamp(a[7]%10,0,2),mod:clamp((a[7]/10|0)%10-1,-1,MODS.length-1),camo:clamp((a[7]/100|0)-1,-1,CAMOS.length-1),m:num(a[8]),res:num(a[9]),rl:a[10]?1:0}]:[],sel:0,perks:[0,1,2,3,4].map(k=>(a[11]>>(2*k))&3),dive:num(a[26])/100,down:num(a[12]),dead:!!a[13],moving:!!a[14],firing:a[15]?.05:0,knife:num(a[16])/10,gren:clamp(num(a[17]),0,4),revive:num(a[18])/10,hurt:a[19]?4:0,safe:a[20]?1:0,prompt:String(a[21]||""),gone:!!a[22],aboard:!!a[23],cheese:num(a[24]),from:num(a[24])>0,alt:WP[a[25]]?num(a[25]):-1,walk:o?o.walk:0};
    return p;});
  const byId=new Map(W.zb.map(q=>[q.id,q])), seen=new Set();
  W.zb=(s.z||[]).slice(0,40).map(a=>{const k=num(a[3]),o=byId.get(a[0]);seen.add(a[0]);
    const sa=k>=40,k_=sa?k-40:k; const q=o||{id:a[0],x:num(a[1]),y:num(a[2]),seed:num(a[0])%1000,born:0,sp:k===2?148:(k===4?188:70)};
    q.tx=num(a[1]);q.ty=num(a[2]);q.santa=sa;q.boss=k_>=20;q.k=clamp(k_>=20?k_-20:k_,0,10);q.brute=q.k===3||q.k>=9;q.ghost=!!(a[5]&4);q.ally=a[5]&8?1:0;q.burn=a[5]&16?1:0;q.ice=a[5]&32?1:0;q.poule=!!(a[5]&64);q.a=num(a[4])*Math.PI/4;q.flash=a[5]&1?.08:0; if(a[5]&2){if(!(q.atk>0))q.atk=.45;}return q;});
  for(const [id,q] of byId)if(!seen.has(id)){dying.push({x:q.x,y:q.y,a:q.a,k:q.k,t:0});fx.push({x:q.x,y:q.y,r:16,t:14});}
  z.doors.forEach((d,i)=>{const open=s.d&&s.d[i]==='1'; if(open&&!d.open){d.open=true;for(const [a,b] of d.c)z.grid[b*N+a]=FLOOR;}});
  z.power=!!s.pw;
  m.wins.forEach((w,i)=>z.boards[w[1]*N+w[0]]=clamp(num(s.bd&&s.bd[i],6),0,6));
  if(s.bx){z.box.i=clamp(num(s.bx[0]),0,z.box.spots.length-1||0);z.box.st=num(s.bx[1]);z.box.w=WP[s.bx[2]]?num(s.bx[2]):5;z.box.t=num(s.bx[3]);}
  if(s.fg){z.forge.st=num(s.fg[0]);z.forge.g={w:WP[s.fg[1]]?num(s.fg[1]):5,camo:clamp(num(s.fg[2],-1),-1,CAMOS.length-1)};}
  W.items=(s.it||[]).map(a=>({x:num(a[0]),y:num(a[1]),k:clamp(num(a[2]),0,6),t:20}));
  W.shots=(s.sh||[]).map(a=>({x:num(a[0]),y:num(a[1]),x2:num(a[2]),y2:num(a[3]),c:/^#[0-9a-f]{3,6}$/.test(a[4])?a[4]:'#fea',k:num(a[5]),t:a[5]>=15&&a[5]<=18||a[5]>=30?.18:.07}));
  W.booms=(s.bo||[]).map(a=>({x:num(a[0]),y:num(a[1]),r:num(a[2]),blue:a[3]===1,green:a[3]===2,t:.3}));
  for(const e of (s.ev||[]))if(e[0]>lastEv){lastEv=e[0];if(SNDS.includes(e[1]))play(e[1]);}
  return true;
}
let lastSnap="";
function remote(dt){
  const h=net.room.peers().find(p=>p.peer===net.hostPeer);
  if(!h||!h.presence.h||!h.presence.s){ state='join'; W=null; stopMusic(); return; }
  if(h.presence.s&&h.presence.s!==lastSnap){lastSnap=h.presence.s;decode(lastSnap);}
  if(!W)return;
  const i=localInput(seats[0]||{src:'kb'},true); outN-=dt; if(outN<=0||PK.some(k=>i[k])){outN=.05;sendInput(i);}
  const k=Math.min(1,dt*14);
  for(const q of W.zb){q.x+=(q.tx-q.x)*k;q.y+=(q.ty-q.y)*k;q.atk-=dt;q.born-=dt;}
  for(const p of W.p){p.x+=(p.tx-p.x)*k;p.y+=(p.ty-p.y)*k;if(p.moving)p.walk+=dt*13;}
  const me=W.p.find(p=>p.id===myPeer())||W.p[0]; if(!me)return;
  const mien=W.p.find(p=>p.id===myPeer()); if(mien)compterXP([{p:mien,place:0}]);
  now+=0; stepFx(dt);
  if(W.travel){W.travel.t+=dt;drawTravel();dessinerAnnonce(dt);return;}
  if(W.msg)W.msg[2]-=dt;
  const eye=me.dead||me.down>0?(W.p.find(p=>!p.dead&&p.down<=0&&!p.gone)||me):me; drawWorld([eye],dt); hud([me]); bigCode(0,true);
  if(!W.p.some(p=>p.id===myPeer()))text(VW/2,200,"La partie a déjà commencé : tu regardes. Tu joueras à la prochaine.",'#fd3',17);
  if(W.ask&&!W.over)fenetreBrume(true);
  dessinerAnnonce(dt);
  if(W.over>1){over();text(VW/2,430,"En attente de l'hôte...",'#ccc',16);}
  if(button(VW/2-50,6,100,28,"Quitter",false))leave();
}
function myPeer(){const me=net.room&&net.room.peers().find(p=>p.sameTab);return me?me.peer:null;}

/* ---------- partie ---------- */
/* souris (PC) : le curseur vise, clic gauche tire, clic droit couteau, molette change d'arme */
const MS={x:0,y:0,on:false,fire:false,knife:false,sw:false};
function msPos(e){const r=cv.getBoundingClientRect(),s=Math.min(r.width/VW,r.height/VH);MS.x=(e.clientX-r.left-(r.width-VW*s)/2)/s;MS.y=(e.clientY-r.top-(r.height-VH*s)/2)/s;}
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!XBOX){MS.on=true;msPos(e);}});
cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||XBOX)return;MS.on=true;msPos(e);if(e.button===0)MS.fire=true;if(e.button===2)MS.knife=true;});
addEventListener('pointerup',e=>{if(e.pointerType==='mouse'&&e.button===0)MS.fire=false;});
addEventListener('blur',()=>{MS.fire=false;});
/* on ne bloque le menu que pour un vrai clic droit de souris (couteau sur PC) : sur Xbox, maintenir le bouton
   Menu ouvre ce menu, et c'est lui qui propose de passer en mode manette */
let rmb=false;
addEventListener('pointerdown',e=>{rmb=e.pointerType==='mouse'&&e.button===2&&!XBOX;},true);
addEventListener('contextmenu',e=>{if(rmb)e.preventDefault(); rmb=false;});
addEventListener('wheel',()=>{MS.sw=true;},{passive:true});
function readMouse(i){
  if(W&&W.travel&&W.travel.r){const k=net.guest?W.p.findIndex(p=>p.id===myPeer()):0, r=W.travel.r[Math.max(0,k)], o=Object.assign({},i); if(MS.fire&&r){o.fire=true;const l=Math.hypot(MS.x-r.x,MS.y-207)||1;o.ax=(MS.x-r.x)/l;o.ay=(MS.y-207)/l;} o.pKnife=i.pKnife||MS.knife; MS.knife=MS.sw=false; return o;}
  const me=W&&W.p&&(net.guest?W.p.find(p=>p.id===myPeer()):(W.p.find(p=>p.seat===0)||W.p[0]));
  const o=Object.assign({},i); o.pKnife=i.pKnife||MS.knife; o.pSwitch=i.pSwitch||MS.sw; o.fire=i.fire||MS.fire; MS.knife=MS.sw=false;
  if(me){const c=me.cam,[u,v]=iso(me.x,me.y),k=c?c.z:zoom,dx=MS.x-((c?c.ox:0)+(u-(c?c.u:camu))*k),dy=MS.y-((c?c.oy:0)+(v-(c?c.v:camv)-40)*k),l=Math.hypot(dx,dy); if(l>12){o.ax=dx/l;o.ay=dy/l;}}
  if(!MS.fire){o.ax=o.ax*.0;o.ay=o.ay*.0;}   /* on ne tire que quand le bouton est enfonce */
  return o;
}
function localInput(seat){
  if(typeof seat.src==='number'){ const gp=pads().find(p=>p.index===seat.src); let i=gp?readPad(gp):NOIN; if(seat===seats[0]){i=merge(i,readKeys()); if(touchOn)i=merge(i,readTouch());} return i; }
  let i=readKeys();
  if(seat===seats[0]){ if(touchOn)i=merge(i,readTouch()); else if(MS.on)i=readMouse(i);
    /* toute manette libre pilote aussi ce joueur (indispensable quand on rejoint avec un code) */
    for(const gp of pads()) if(!seats.some(s=>s.src===gp.index))i=merge(i,readPad(gp)); }
  return i;
}
let kbUsed=false;
addEventListener('keydown',e=>{ if(!XBOX&&performance.now()-padAt>500&&/^(Key|Space|Shift)/.test(e.code||''))kbUsed=true; });
/* console : un joueur de plus sur le même écran. On sauvegarde, on recharge la page (toute la mémoire est vidée) et on reprend à plusieurs. */
let relance=null;
function relancerAPlusieurs(src){
  const s2=seats.map(s=>s.src).concat(src);
  try{ sauverAuto(); localStorage.setItem('bz_rejoindre',JSON.stringify({t:Date.now(),s:instantane(),seats:s2,deja:seats.map((s,i)=>i)})); if(!localStorage.getItem('bz_rejoindre'))return false; }catch(e){return false;}
  relance={t:2,n:s2.length}; stopMusic(); songStop(); return true;
}
function ecranRelance(dt){
  relance.t-=dt; G.fillStyle='#0a0c10';G.fillRect(0,0,VW,VH);
  text(VW/2,VH/2-60,"Le joueur "+relance.n+" arrive !",PCOL[relance.n-1]||'#ffd23c',30);
  text(VW/2,VH/2-8,"Partie sauvegardée. Le jeu redémarre pour vider la mémoire...",'#fff',18);
  text(VW/2,VH/2+30,"Ensuite : choisissez vos comptes, puis REPRENDRE",'#8f8',15);
  if(relance.t<=0&&!relance.parti){relance.parti=true; location.reload();}
}
/* toute nouvelle manette qui appuie sur un bouton devient un joueur */
function joinPads(){
  for(const gp of pads()){
    if(seats.some(s=>s.src===gp.index))continue;
    const i=readPad(gp); if(!(i.any||i.pStart||i.fire||Math.hypot(i.mx,i.my)>.6))continue;
    if(seats[0]&&seats[0].src==='kb'&&!kbUsed){seats[0].src=gp.index;continue;}
    /* une manette s'est eteinte (piles) : la nouvelle reprend son joueur */
    const perdu=seats.findIndex(s=>typeof s.src==='number'&&!pads().some(q=>q.index===s.src));
    if(perdu>=0){ seats[perdu].src=gp.index; const q=W.p.find(p=>p.seat===perdu); say((q?q.name:"Joueur "+(perdu+1))+" : manette retrouvée","",2); play('buy'); return; }
    if(W.p.length>=4||W.over)continue;
    if(XBOX&&!net.host&&!W.charge&&relancerAPlusieurs(gp.index))return;
    seats.push({src:gp.index});
    const p=newPlayer('seat'+(seats.length-1),"J"+(W.p.length+1)); p.seat=seats.length-1; equiper(p,atoutsPlace(p.seat));
    const q=alive()[0]||W.p[0]; p.x=q.x;p.y=q.y;p.safe=3; W.p.push(p); say(p.name+" rejoint la partie","La horde devient plus forte",2.5); play('buy');
    /* la partie attend pendant qu'il choisit son compte et son personnage */
    const i2=p.seat; demander(i2,()=>{ p.name="J"+(W.p.indexOf(p)+1); equiper(p,atoutsPlace(i2)); if(W.suivi)delete W.suivi[p.id]; state='play'; pauseAt=performance.now(); });
    demande.arrivee=true;
    return;
  }
}
let finSel=0;
function over(){
  if(W.win&&W.q&&W.q.f>=7){G.fillStyle='#000';G.fillRect(0,0,VW,VH);return;}
  G.fillStyle='rgba(20,0,0,'+clamp((W.over||1)*.5,0,.85)+')';G.fillRect(0,0,VW,VH);
  text(VW/2,120,W.win?"EXTRACTION RÉUSSIE !":"PARTIE TERMINÉE",W.win?'#ffd23c':'#e8261c',46);
  if(W.win)text(VW/2,166,W.q&&W.q.s>=8?"Vous avez gagné, et terminé l'histoire.":"Vous avez gagné !",'#6f6',20);
  text(VW/2,194,"Vous avez survécu "+W.round+(W.round>1?" manches":" manche"),'#fff',20);
  W.p.forEach((p,i)=>text(VW/2,236+i*26,p.name+" : "+p.pts+" points",PCOL[i],18));
  bilanXP();
}
function fenetreFromage(){
  const f=W.fro; if(!f||!(f.t>0))return;
  const x=VW/2-270,y=150; G.globalAlpha=clamp((f.age===undefined?1:f.age*4)+.2,0,1);
  G.fillStyle='rgba(0,0,0,.55)';G.fillRect(0,0,VW,VH);
  box(x,y,540,140,14,'rgba(14,10,8,.94)','#ffd23c');
  const ic=wicon(14); if(ic&&ic.width)G.drawImage(ic,x+10,y+26,110,50);
  const cx=x+328, comment=touchOn?"Touche le bouton FROMAGE (le petit fromage jaune)":pads().length||XBOX?"Manette : appuie sur le stick droit (ou croix HAUT)":"Clavier : appuie sur la touche "+nomTouche(KB.cheese);
  text(cx,y+10,"SUPER FROMAGE débloqué par "+f.qui+" !",'#ffd23c',18);
  text(cx,y+42,comment,'#fff',15);
  text(cx,y+68,"Tu gardes tes grenades · MUNITIONS MAX le redonne",'#bfe8a0',13);
  text(VW/2,y+106,"Jeu en pause  ·  "+(touchOn?"touche ACTION":pads().length||XBOX?"appuie sur (A)":"appuie sur "+nomTouche(KB.use))+" pour continuer",'#9fe0ff',16);
  G.globalAlpha=1;
}
let lrPrev=0, pauseAt=0, psel=0, udPrev=0, jk=false, jsel=0, kc=false;
/* le juke-box du menu pause */
function jukebox(m,ud){
  const n=TRACKS.length+2; if(ud&&ud!==udPrev)jsel=(jsel+ud+n)%n; udPrev=ud;
  const go=(kp.Enter||m.a)?jsel:-1, X=VW/2-240;
  text(VW/2,28,"MUSIQUES",'#ffd23c',34);
  text(VW/2,72,"Trouvez les 3 nounours cachés d'une carte pour débloquer sa musique.",'#fff',15);
  text(VW/2,94,"Choisir une musique coupe celle du jeu.",'#bbb',13);
  TRACKS.forEach((k,i)=>{const o=isOpen(i), label=o?(juke===i?"▶ ":"")+k.t+" — "+k.a+(k.map?" ("+k.map+")":""):(k.map==="MARAIS"?"??? — un secret bien caché":"??? — nounours à trouver : "+k.map);
    if(button(X,110+i*34,480,30,label,jsel===i)||go===i){ if(!o){sfx("deny");return;} muted=false; songStop(); juke=i; }});
  const y=110+TRACKS.length*34;
  if(button(X,y,236,32,"Musique du jeu",jsel===n-2)||go===n-2){juke=null;}
  if(button(X+244,y,236,32,"Retour",jsel===n-1)||go===n-1||m.back&&!kp.Escape){jk=false;}
  text(VW/2,y+42,"Scott Buckley : CC BY 4.0, scottbuckley.com.au  ·  autres titres : Pixabay",'#aaa',12);
  text(VW/2,y+57,"Voix : elevenlabs.io  ·  Piper : siwis (CC BY 4.0), upmc (CC BY-SA 4.0), tom (AGPLv3)",'#aaa',12);
}
function fenetreBrume(invite){
  const q=W.ask; G.fillStyle='rgba(0,0,0,.6)';G.fillRect(0,0,VW,VH);
  box(VW/2-270,150,540,214,16,'rgba(12,12,20,.96)','#9fe0ff');
  const bus=q.kind==='bus'||q.kind==='retour';
  text(VW/2,166,q.kind==='bus'?"PRENDRE LE BUS ? (500)":q.kind==='retour'?"REPARTIR EN BUS ?":q.road?"SORTIR DU CHEMIN DE BRUME ?":"PRENDRE LE CHEMIN DE BRUME ?",bus?'#ffd23c':'#9fe0ff',24);
  text(VW/2,204,"Le jeu est en pause, les zombies ne bougent plus.",'#fff',15);
  if(invite){text(VW/2,270,"L'hôte choisit...",'#ffd23c',18);return;}
  const oui=button(VW/2-230,240,220,58,"OUI",false), non=button(VW/2+10,240,220,58,"NON",false);
  if(!touchOn)text(VW/2,318,"(A) oui   ·   (B) non      clavier : E / F",'#ccc',14);
  text(VW/2,340,q.kind==='bus'&&MAPS[q.to]?"Direction "+MAPS[q.to].name+" : accrochez-vous sur le toit !":bus?"Tout le monde monte":q.road?"Oui : tu quittes la brume":"Oui : les zombies autour disparaissent",'#aaa',13);
  if(q.arm<=0){ if(oui)repondreBrume(true); else if(non)repondreBrume(false); }
}
function game(dt){ majBeau();
  if(sas){trace('2 chargement');ecranSas(dt);return;}
  if(relance){ecranRelance(dt);return;}
  if(XBOX&&W.mi!==vuMi&&!W.charge&&!W.travel){ouvrirSas(); ecranSas(0); return;}   /* nouvelle zone : on la prépare petit à petit */
  joinPads(); if(relance)return; if(state!=='play')return;
  if(net.host&&!W.over)for(const q of guests()){ if(W.p.some(p=>p.id===q.peer))continue; const old=W.p.findIndex(p=>p.gone&&p.seat===undefined); if(old<0&&W.p.length>=4)continue;
    const p=equiper(newPlayer(q.peer,"Ami "+(old<0?W.p.length:old)),q.presence.cp),a=alive()[0]||W.p[0];p.x=a.x;p.y=a.y;p.safe=3;if(old<0)W.p.push(p);else W.p[old]=p;delete net.seen[q.peer];say(p.name+" rejoint la partie","La horde devient plus forte",2.5);play('buy'); }
  const inputs=W.p.map(p=>{
    if(p.seat!==undefined)return localInput(seats[p.seat]);
    const r=remoteInput(p.id); const here=net.room.peers().some(q=>q.peer===p.id); if(!here&&!p.gone){p.gone=true;say(p.name+" a quitté la partie","",2.5);checkOver();} return r||NOIN;
  });
  const pause=W.p.some((p,i)=>p.seat!==undefined&&inputs[i].pStart);
  if(guide)paused=false;
  if(pause&&!guide&&!W.over&&performance.now()-pauseAt>1200){paused=!paused;psel=0;jk=false;kc=false;kbAttend=null;editerTactile(false);jsel=0;pauseAt=performance.now();}
  if(!paused&&!guide){stepWorld(inputs,dt); stepFx(dt); compterXP(W.p.filter(p=>p.seat!==undefined).map(p=>({p,place:p.seat})));}
  if(W.charge){ G.fillStyle='#0a0c10';G.fillRect(0,0,VW,VH); text(VW/2,VH/2-30,"Chargement de la zone...",'#9fe0ff',26); text(VW/2,VH/2+14,"Partie sauvegardée",'#8f8',14); }
  else if(guide&&window.LITE){G.fillStyle='#0c080a';G.fillRect(0,0,VW,VH);}
  else if(W.travel){drawTravel();}
  else {
    const locals=W.p.filter(p=>p.seat!==undefined&&!p.gone);
    /* la camera suit ceux qui sont debout */
    let focus=locals.filter(p=>!p.dead&&p.down<=0); if(!focus.length)focus=alive().length?alive():locals;
    /* sur un meme ecran, personne ne sort du cadre */
    const partage=vue===4&&locals.length>1; if(partage)drawSplit(locals,dt); else {for(const p of locals)p.cam=null; drawWorld(focus,dt);} hud(locals); if(!paused&&!W.over&&!W.ask)fenetreFromage(); if(!paused&&!W.over){bigCode(0,true); if((touchOn||performance.now()<hintUntil)&&innerWidth>=960)padHint(56);}
  }
  if(W.ask&&!paused&&!W.over)fenetreBrume(false);
  dessinerAnnonce(dt);
  if(autoMsg>0&&!W.over){autoMsg-=dt; G.globalAlpha=clamp(Math.min(autoMsg,((autoLong?7:3.5)-autoMsg)*3),0,1); if(autoLong){box(VW/2-250,170,500,40,10,'rgba(8,10,8,.82)','#5c5');text(VW/2,174,"✔ Partie sauvegardée à chaque manche",'#8f8',14);text(VW/2,191,"Si le jeu se ferme, rien de grave : choisis « Reprendre ma partie »",'#fff',12);}
    else text(VW/2,VH-24,"✔ Partie sauvegardée",'#8f8',14); G.globalAlpha=1;}
  if(!W.over)trace(guide?(guide.t<1.5?'3 atouts':'4 atouts et voix'):paused?'':'5 en jeu');
  if(guide){dessinGuide(dt);}
  else if(conseil>0&&!paused&&!W.over&&!W.ask&&!W.charge){conseil-=dt; G.globalAlpha=clamp(Math.min(conseil,(8-conseil)*3+.1),0,1);
    box(VW/2-300,VH-190,600,54,12,'rgba(10,8,14,.92)','#9fe0ff'); text(VW/2,VH-184,"Tactile, manette, clavier, vue, plein écran, voix...",'#fff',15); text(VW/2,VH-162,"tout se règle dans le menu PAUSE ("+(touchOn?"bouton pause":pads().length?"Start":"touche Échap")+")",'#9fe0ff',15); G.globalAlpha=1;}
  if(W.over>.5&&W.id)oublierPartie();
  if(net.host){ net.sent-=dt; if(net.sent<=0){net.sent=.07; net.room.presence({h:1,s:encode()}).catch(()=>{});} }
  if(W.over){ over(); if(W.over>(W.win&&W.q&&W.q.f>=7?6:2)){ const m=menuInput(); if(m.left)finSel=0; if(m.right)finSel=1;
      /* le couteau (B) ne quitte plus : il faut choisir MENU puis valider */
      if(button(VW/2-220,380,200,48,"REJOUER",finSel===0)||(m.ok&&finSel===0)){sel=W.mode;nettoyer();begin();} else if(button(VW/2+20,380,200,48,"MENU",finSel===1)||(m.ok&&finSel===1)||kp.Escape)leave(); } else finSel=0; }
  else if(paused){
    G.fillStyle=jk?'rgba(0,0,0,.85)':'rgba(0,0,0,.65)';G.fillRect(0,0,VW,VH);
    const m=menuInput(), ud=m.up?-1:(m.dn?1:0);
    if(jk){ jukebox(m,ud); return; }
    if(kc){ if(ecranClavier(m)){kc=false;kp.Enter=false;} return; }
    if(edition){ if(m.back)editerTactile(false); return; }
    box(VW/2-330,88,660,388,18,'rgba(12,9,16,.9)','rgba(255,255,255,.1)'); text(VW/2,97,"PAUSE",'#fff',34);bigCode(52);
    if(W.mode===5)text(VW/2,138,"Objectif : "+objective(),'#ffe9a8',14);
    /* manette : on choisit au stick ou a la croix puis A. SELECT ne quitte plus : on le maintient sur Xbox */
    if(ud&&ud!==udPrev)psel=(psel+ud+12)%12; udPrev=ud;
    const lr=m.left?-1:(m.right?1:0);
    if(lr&&lr!==lrPrev){ if(lr>0){ if(psel>=1&&psel<=5)psel=Math.min(9,psel+5); else if(psel===10)psel=11; } else { if(psel>=6&&psel<=9)psel-=5; else if(psel===11)psel=10; } } lrPrev=lr;
    const go=(kp.Enter||m.a)?psel:-1;
    const R=(i,x,y,w,l,val)=>reglage(x,y,w,34,l,val,psel===i)||go===i;
    const G1=VW/2-310, D1=VW/2+10;
    text(G1+4,210,"SON ET BULLES",'#9fe0ff',12,'left'); text(D1+4,210,"ÉCRAN ET TOUCHES",'#9fe0ff',12,'left');
    if(R(0,VW/2-150,163,300,"▶  Reprendre")||m.back&&!kp.Escape){paused=false;psel=0;}
    if(R(1,G1,228,300,"Musiques","›")){jk=true;jsel=0;kp.Enter=false;return;}
    if(R(2,G1,266,300,"Son",!muted))couperSon();
    if(R(3,G1,304,300,"Voix des joueurs",!voixOff))basculerVoix();
    if(R(4,G1,342,300,"Bulles de dialogue",bullesOn))basculerBulles();
    if(R(5,G1,380,300,"Graphismes",nomBeau()))basculerBeau();
    if(R(6,D1,228,300,"Vue",VNOMS[vue])){vue=(vue+1)%VUES.length; try{localStorage.setItem("bz_vue",vue);}catch(e){}}
    if(R(7,D1,266,300,"À deux",telep?"téléportation":"l'écran recule")){telep=!telep; try{localStorage.setItem("bz_telep2",telep?"1":"0");}catch(e){}}
    if(R(8,D1,304,300,touchOn?"Boutons à l'écran":"Touches du clavier","›")){ if(touchOn)editerTactile(true); else {kc=true;kbSel=0;kp.Enter=false;} return; }
    if(R(9,D1,342,300,"Plein écran",!!document.fullscreenElement))toggleFs();
    if(R(10,G1,430,300,"Sauvegarder et quitter")){ if(sauverPartie()){psel=0;leave();} else fsMsg="Pour sauvegarder, crée un compte (accueil : Compte & classement)."; }
    if(R(11,D1,430,300,"Quitter sans sauvegarder")){psel=0;leave();}
    if(!touchOn&&(XBOX||/PlayStation/i.test(navigator.userAgent))){
    text(VW/2,482,"Console : curseur sur la zone à côté du jeu, maintiens ☰, choisis les commandes de jeu,",'#8f8896',12);
    text(VW/2,497,"puis active « Plein écran » ici.",'#8f8896',12);
    }
    if(fsMsg)text(VW/2,520,fsMsg,'#ffd86a',13);
  }
}

/* ---------- plein ecran ---------- */
let fsMsg="";
function toggleFs(){
  if(IPHONE&&!window.APK){tutoIphone();return;}
  const on=document.fullscreenElement||document.webkitFullscreenElement, el=document.documentElement;
  const fn=on?(document.exitFullscreen||document.webkitExitFullscreen):(el.requestFullscreen||el.webkitRequestFullscreen);
  const no=()=>{fsMsg="Le navigateur refuse : clique « Plein écran » avec le curseur.";}; fsMsg="";
  if(!fn){no();return;}
  try{const r=fn.call(on?document:el); if(r&&r.catch)r.catch(no);}catch(e){no();}
}
let curAt=-1e9;
for(const ev of ['pointermove','pointerdown'])addEventListener(ev,()=>{curAt=performance.now();},{passive:true});
const fsb=document.getElementById('fs'),root=document.documentElement;
fsb.addEventListener('click',()=>{
  fsb.blur(); if(!XBOX)try{cv.focus({preventScroll:true});}catch(e){}
  audioStart();
  if(IPHONE&&!window.APK){tutoIphone();return;}
  const on=document.fullscreenElement||document.webkitFullscreenElement;
  const fn=on?(document.exitFullscreen||document.webkitExitFullscreen):(root.requestFullscreen||root.webkitRequestFullscreen);
  const no=()=>{fsb.textContent="Plein écran refusé ici";};
  if(!fn){no();return;}
  try{const r=fn.call(on?document:root); if(r&&r.catch)r.catch(no);}catch(e){no();}
});
document.addEventListener('fullscreenchange',()=>{fsb.textContent=document.fullscreenElement?"Quitter le plein écran":"Plein écran";fit();});
/* une manette utilisee : on cache les boutons tactiles */
addEventListener('gamepadconnected',()=>{touchOn=false;document.body.classList.remove('touch');});

/* ---------- boucle ---------- */
function fit(){VW=Math.max(960,Math.min(1300,Math.round(540*innerWidth/Math.max(1,innerHeight))));const s=Math.min(innerWidth/VW,innerHeight/VH),d=Math.min(window.BEAU?2:1.5,devicePixelRatio||1,window.UL?640/(VW*s):window.ECO?768/(VW*s):9,((window.LITE&&!window.BEAU)||(typeof Q==='number'&&Q<2)?960:(window.BEAU?1700:1280))/(VW*s));cv.width=Math.round(VW*s*d);cv.height=Math.round(VH*s*d);cv.style.width=VW*s+'px';cv.style.height=VH*s+'px';}
addEventListener('resize',fit);fit();
let prevT=0;
function frame(t){
  requestAnimationFrame(frame);
  if(window.ECO&&t-prevT<30)return;   /* console : 30 images par seconde */
  try{frame1(t);}catch(e){console.error(e);G.filter='none';G.globalAlpha=1;G.globalCompositeOperation='source-over';for(const k in kp)delete kp[k]; T.p={}; click.hit=false;}
}
function frame1(t){
  frameN++;
  if(performance.now()-keyAt>1600)freeKeys();
  padWake();
  const dt=Math.min(.05,(t-prevT)/1000||.016); prevT=t; now+=dt;
  G.setTransform(cv.width/VW,0,0,cv.height/VH,0,0);
  if(loaded<IMGS.length+1){G.fillStyle='#0c080a';G.fillRect(0,0,VW,VH);text(VW/2,250,"Chargement... "+Math.round(loaded/(IMGS.length+1)*100)+" %",'#fff',22);}
  else if(depart)ecranDepart();
  else if(state==='tuto')ecranTuto();
  else if(state==='demande')ecranDemande();
  else if(state==='perso')ecranPerso();
  else if(state==='compte')ecranCompte();
  else if(state==='saisie')ecranSaisie();
  else if(state==='rang')ecranClassement();
  else if(state==='keys'){ if(ecranClavier(menuInput())){state='reglages';kp.Enter=false;} }
  else if(state==='title'){ if(edition){ bg(); } else title(); }
  else if(state==='reglages'){ if(edition){ bg(); } else reglages(); }
  else if(state==='lobby')lobby();
  else if(state==='join')join();
  else if(state==='code')codeScreen();
  else if(state==='remote')remote(dt);
  else if(state==='play')game(dt);
  if(window.NOEL&&loaded>=IMGS.length+1){ if(state==='title'&&!edition)titreNoel(); else if(state!=='reglages'&&!(state==='play'&&paused)){ G.globalAlpha=state==='play'||state==='remote'?1:.3; neige(); G.globalAlpha=1; } }
  mood();
  document.body.classList.toggle('playing',state==='play'||state==='remote');
  document.body.classList.toggle('nofs',state==='title'||state==='reglages'||state==='demande'||state==='tuto'||state==='perso');
  document.body.classList.toggle('paused',state==='play'&&(paused||!!(W&&W.ask)));
  /* le bouton plein ecran revient en pause, ou des que le curseur bouge */
  document.body.classList.toggle('fsok',(state==='play'&&paused)||(state!=='title'&&state!=='reglages'&&state!=='demande'&&state!=='tuto'&&state!=='perso'&&performance.now()-curAt<5000));
  for(const k in kp)delete kp[k]; T.p={}; click.hit=false;
}
requestAnimationFrame(frame);
const accueil=()=>demander(0,()=>{state='title';sel=0;});
/* redémarrage demandé par l'arrivée d'un joueur : on va droit à la reprise, une seule fois */
let suite=null; try{suite=JSON.parse(localStorage.getItem('bz_rejoindre'));localStorage.removeItem('bz_rejoindre');}catch(e){}
if(suite&&suite.s&&Date.now()-suite.t<300000){ reprise=Object.assign({direct:1},suite.s); seats=suite.seats.map(src=>({src})); demandes.clear(); for(const i of suite.deja)demandes.add(i); state='lobby'; lstep=3; sel=reprise.mode; pick=0; }
else if(!window.BZ_NOTUTO&&(window.LITE||!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)))ouvrirTuto(accueil); else accueil();

/* iPhone : Safari ne laisse pas un jeu passer seul en plein écran. La seule vraie solution est l'icône « Sur l'écran d'accueil ».
   Depuis Snapchat, Google ou Instagram les boutons de Safari n'existent pas : on le dit avant tout. */
const IPHONE=/iPhone|iPod/.test(navigator.userAgent);
const APPLI_TIERCE=/Snapchat|Instagram|FBAN|FBAV|GSA\/|TikTok|musical_ly|BytedanceWebview|CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
function tutoIphone(){
  if(document.getElementById('tutoip'))return;
  const d=document.createElement('div'); d.id='tutoip';
  const partage='<svg width="17" height="20" viewBox="0 0 17 20" style="vertical-align:-4px" fill="none" stroke="#7fd0ff" stroke-width="2"><path d="M5 7H2v12h13V7h-3M8.5 13V2M4.5 5.5l4-4 4 4"/></svg>';
  const etape=(n,t)=>'<li><b>'+n+'</b><span>'+t+'</span></li>';
  const corps=navigator.standalone
    ?'<h2>Tu es déjà en plein écran</h2><p>Tourne ton téléphone pour voir le jeu en grand.</p>'
    :APPLI_TIERCE
    ?'<h2>Ouvre d’abord le jeu dans Safari</h2><p>Ici tu es dans une autre application (Snapchat, Google…) : le plein écran y est impossible.</p>'
      +'<ol>'+etape(1,'Ouvre <em>Safari</em> (la boussole bleue)')+etape(2,'Tape l’adresse :<br><em class="url">bunkzom.itch.io/bunker-zombie</em>')+'</ol>'
      +'<a class="safari" href="x-safari-https://bunkzom.itch.io/bunker-zombie" target="_top">🧭 OUVRIR DANS SAFARI</a><p>Rien ne se passe ? Suis les 2 étapes ci-dessus.</p>'
    :'<h2>Le vrai plein écran : une icône du jeu (à faire une seule fois)</h2><ol>'
      +etape(1,'En bas de Safari, touche <em>•••</em> puis <em>Partager</em> (ou directement '+partage+')')
      +etape(2,'Fais défiler et touche <em>Sur l’écran d’accueil</em><small>Absent ? « En voir plus » ou « Modifier les actions »</small>')
      +etape(3,'Laisse <em>Ouvrir comme app web</em> activé, puis <em>Ajouter</em>')
      +etape(4,'Lance la <em>nouvelle icône</em>, touche <em>Run game</em> et tourne le téléphone')+'</ol>'
      +'<p class="alt">Sans icône : le bouton à gauche de l’adresse (ou •••) puis « Masquer la barre d’outils ». Il reste une petite barre.</p>'
      +'<p>Ces boutons sont ceux de Safari, tout en bas : pas ceux dessinés ici.</p>';
  d.innerHTML='<style>#tutoip{position:fixed;inset:0;z-index:99;background:radial-gradient(circle at 50% 20%,#3a1016,#0a070c 75%);color:#fff;font:bold 14px "Trebuchet MS",sans-serif;display:flex;overflow:auto;text-align:center;touch-action:pan-y}'
   +'#tutoip .c{margin:auto;padding:8px 12px;max-width:760px;box-sizing:border-box;width:100%}'
   +'#tutoip h1{margin:0;font-size:min(9vw,9vh,40px);line-height:1.1;color:#ff4a3a;text-shadow:0 3px 0 #000,0 0 18px rgba(255,80,40,.7)}'
   +'#tutoip h2{margin:4px 0 8px;font-size:min(4.6vw,5.6vh,19px);color:#ffd23c}'
   +'#tutoip ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:6px}'
   +'#tutoip li{display:flex;gap:8px;align-items:center;text-align:left;background:rgba(16,12,22,.94);border:2px solid #ffd23c;border-radius:12px;padding:7px 9px}'
   +'#tutoip li b{flex:none;width:24px;height:24px;line-height:24px;text-align:center;border-radius:12px;background:#a8201a}'
   +'#tutoip em{font-style:normal;color:#7fd0ff}#tutoip em.url{user-select:text;-webkit-user-select:text;font-size:15px}'
   +'#tutoip small{display:block;font-size:11px;color:#cfc6d6;font-weight:normal}'
   +'#tutoip p{margin:6px 0;font:12px sans-serif;color:#cfc6d6}#tutoip p.alt{color:#fff}'
   +'#tutoip a.safari{display:inline-block;margin:10px 0 0;padding:12px 26px;border-radius:12px;background:#1d6fe0;border:3px solid #7fd0ff;color:#fff;font-size:19px;text-decoration:none}'
   +'#tutoip button{margin-top:4px;font:bold 18px "Trebuchet MS",sans-serif;color:#fff;background:#a8201a;border:3px solid #ffd23c;border-radius:12px;padding:8px 34px}</style>'
   +'<div class="c"><h1>iPhone</h1>'+corps+'<button>'+(navigator.standalone?'OK':'JOUER ▶')+'</button></div>';
  document.body.appendChild(d);
  for(const ev of ['pointerdown','pointerup','touchstart','touchend','click'])d.addEventListener(ev,e=>e.stopPropagation(),{passive:true});
  const ouvert=performance.now();
  d.querySelector('button').addEventListener('click',()=>{ if(performance.now()-ouvert<400)return; audioStart(); d.remove(); });
}
/* au chargement : seulement dans un vrai Safari ou une appli tierce. Lancé depuis l'icône, l'iPhone n'annonce plus « Safari/ ». */
if(!suite&&IPHONE&&!window.APK&&!window.LITE&&!window.BZ_NOTUTO&&!navigator.standalone&&(APPLI_TIERCE||/Safari\//.test(navigator.userAgent)))tutoIphone();

/* Android : ouvert depuis TikTok, Snapchat, etc. Le jeu y marche mal : on propose d'aller dans le vrai navigateur. */
const ANDROID_APPLI=/Android/.test(navigator.userAgent)&&/Snapchat|Instagram|FBAN|FBAV|TikTok|musical_ly|BytedanceWebview|trill_|GSA\//.test(navigator.userAgent);
function tutoAndroid(){
  if(document.getElementById('tutoand'))return;
  const d=document.createElement('div'); d.id='tutoand';
  d.innerHTML='<style>#tutoand{position:fixed;inset:0;z-index:99;background:radial-gradient(circle at 50% 20%,#3a1016,#0a070c 75%);color:#fff;font:bold 14px sans-serif;display:flex;overflow:auto;text-align:center;touch-action:pan-y}'
   +'#tutoand .c{margin:auto;padding:10px 14px;max-width:560px}#tutoand h2{margin:0 0 6px;font-size:20px;color:#ffd23c}#tutoand p{margin:6px 0;font-weight:normal;color:#e4dce8}'
   +'#tutoand em{font-style:normal;color:#7fd0ff;user-select:text;-webkit-user-select:text}'
   +'#tutoand a{display:inline-block;margin:6px 0;padding:12px 26px;border-radius:12px;background:#1d6fe0;border:3px solid #7fd0ff;color:#fff;font-size:19px;text-decoration:none}'
   +'#tutoand button{display:block;margin:6px auto 0;font:bold 15px sans-serif;color:#fff;background:#a8201a;border:3px solid #ffd23c;border-radius:12px;padding:7px 24px}</style>'
   +'<div class="c"><h2>Joue dans ton navigateur</h2><p>Ici tu es dans une autre application (TikTok, Snapchat…) : le jeu y marche moins bien.</p>'
   +'<a href="intent://bunkzom.itch.io/bunker-zombie#Intent;scheme=https;package=com.android.chrome;end" target="_top">OUVRIR DANS CHROME</a>'
   +'<p>Rien ne se passe ? Touche <em>⋮</em> ou <em>•••</em> en haut, puis <em>Ouvrir dans le navigateur</em>, ou tape :<br><em>bunkzom.itch.io/bunker-zombie</em></p>'
   +'<button>JOUER ICI QUAND MÊME</button></div>';
  document.body.appendChild(d);
  for(const ev of ['pointerdown','pointerup','touchstart','touchend','click'])d.addEventListener(ev,e=>e.stopPropagation(),{passive:true});
  const ouvert=performance.now();
  d.querySelector('button').addEventListener('click',()=>{ if(performance.now()-ouvert<400)return; audioStart(); d.remove(); });
}
if(!suite&&ANDROID_APPLI&&!window.APK&&!window.LITE&&!window.BZ_NOTUTO)tutoAndroid();

(async()=>{
  try{
    const room=window.claude&&window.claude.use?await window.claude.use('room'):null;
    net.room=room; net.available=!!room;
  }catch(e){net.available=false;}
})();
if(window.claude&&window.claude.hot&&window.claude.hot.snapshot)window.claude.hot.snapshot(()=>null);
