"use strict";
/* comptes (pseudo + code à 4 chiffres), XP, niveaux, récompenses et classement.
   En ligne via la base Firebase (itch.io). Dans Claude, le compte reste sur l'appareil. */
const CL_URL=window.BZ_CLOUD!==undefined?window.BZ_CLOUD:(window.claude?'':'https://lanterne-3d9cb-default-rtdb.europe-west1.firebasedatabase.app');
const lit=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'?v:d;}catch(e){return d;}};
const ecrit=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const comptes=lit('bz_comptes',{}), places=lit('bz_places',[null,null,null,null]);
const compteDe=i=>places[i]&&comptes[places[i]]||null;
const xpPour=L=>400*(L-1)+90*(L-1)*(L-1);
const niveau=xp=>{let L=1;while(L<99&&xp>=xpPour(L+1))L++;return L;};
const PALIERS=[[2,"Titre « Recrue »"],[3,"+100 points au départ"],[4,"Aura bleue"],[6,"+1 grenade au départ"],[8,"Pistolet camouflage Tigre"],[10,"Aura verte et +250 points au départ"],[12,"Pistolet camouflage Toxique"],[15,"Aura rouge"],[18,"Pistolet camouflage Galaxie"],[20,"Aura dorée, pistolet en Or, titre « Légende »"],[22,"Aura violette"],[25,"Pistolet camouflage Diamant"],[30,"Pistolet Arc-en-ciel"]];
/* personnages, chapeaux, accessoires : [clé, nom, niveau] */
const SKINS=["Max","Léo","Lila","Zoé"];
const CHAPS=[['',"Tête nue",1],['casque',"Casque militaire",1],['casquette',"Casquette",1],['bonnet',"Bonnet à pompon",3],['chat',"Oreilles de chat",4],['cowboy',"Chapeau de cowboy",7],['noel',"Bonnet de Noël",9],['hautforme',"Haut-de-forme",13],['sorcier',"Chapeau de sorcier",16],['couronne',"Couronne",20]];
const ACCS=[['',"Aucun",1],['lunettes',"Lunettes de soleil",2],['ecouteurs',"Casque audio",5],['masque',"Masque de ninja",11]];
const CHAP_DEPART=['casque','casquette','',''];
for(const l of [CHAPS,ACCS])for(const [k,n,lv] of l)if(k&&lv>1){const p=PALIERS.find(x=>x[0]===lv); if(p)p[1]+=" + "+n; else PALIERS.push([lv,n]);}
PALIERS.sort((a,b)=>a[0]-b[0]);
/* un joueur sans compte garde quand même son personnage, place par place */
const invites=lit('bz_invites',[{},{skin:1},{skin:2},{skin:3}]);
const profil=i=>compteDe(i)||invites[i]||(invites[i]={skin:i%4});
const AURAS=[["aucune",1,null],["bleue",4,'70,170,255'],["verte",10,'80,255,120'],["rouge",15,'255,70,50'],["dorée",20,'255,210,60'],["violette",22,'190,90,255']];
const PCAMOS=[["normal",1,-1],["Tigre",8,6],["Toxique",12,4],["Galaxie",18,2],["Or",20,0],["Diamant",25,1],["Arc-en-ciel",30,5]];
const titre=L=>L>=20?"Légende":L>=15?"Héros":L>=10?"Vétéran":L>=5?"Soldat":L>=2?"Recrue":"Nouveau";
/* le choix du joueur, sinon le dernier débloqué */
function choisi(liste,c,k){const L=niveau(c.xp);let i=c[k];if(!(i>=0&&liste[i]&&liste[i][1]<=L)){i=0;liste.forEach((a,n)=>{if(a[1]<=L)i=n;});}return i;}
/* ce que le joueur apporte en partie (compte ou non) */
function tenue(c){
  const L=niveau(c.xp||0), sk=clamp(c.skin|0,0,3), ok=(l,k)=>l.some(x=>x[0]===k&&x[2]<=L);
  return {skin:sk,chap:ok(CHAPS,c.chap)?c.chap:CHAP_DEPART[sk],acc:ok(ACCS,c.acc)?c.acc:''};
}
function atouts(c){if(!c)return null;const t=tenue(c);return c.code===undefined?Object.assign({lv:1},t):Object.assign({n:c.n,lv:niveau(c.xp),aura:choisi(AURAS,c,'aura'),camo:choisi(PCAMOS,c,'camo')},t);}
const atoutsPlace=i=>atouts(profil(i));
function equiper(p,a){
  if(!a||typeof a!=='object')return p;
  const L=clamp(+a.lv||1,1,99); p.lv=L;
  if(typeof a.n==='string'&&a.n.trim())p.name=a.n.trim().slice(0,12);
  const t=tenue({xp:xpPour(L),skin:a.skin,chap:a.chap,acc:a.acc}); p.skin=t.skin;p.chap=t.chap;p.acc=t.acc;
  if(p.skin)skinPret(p.skin);
  p.aura=AURAS[a.aura]&&AURAS[a.aura][1]<=L?+a.aura:0;
  p.pts=500+(L>=10?250:L>=3?100:0); if(L>=6)p.gren=3;
  const c=PCAMOS[a.camo]; p.camo0=c&&c[1]<=L?c[2]:-1; if(p.guns[0])p.guns[0].camo=p.camo0;
  return p;
}

/* ---------- base en ligne ---------- */
let cloudEtat='';
async function empreinte(t){const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('');}
async function appel(chemin,opt){const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);
  try{const r=await fetch(CL_URL+'/'+chemin+'.json',Object.assign({cache:'no-store',signal:c.signal},opt));if(!r.ok)throw new Error(r.status);return await r.json();}finally{clearTimeout(t);}}
const enLigne=()=>!!CL_URL&&!!(window.crypto&&crypto.subtle);
const STATS=['xp','k','m','best','wins'];
/* un pseudo n'appartient qu'à un compte : il est réservé dans la base au premier qui le prend */
const PRIS="Nom d'utilisateur déjà utilisé";
const cleDe=(n,code)=>empreinte('bunker|'+n.toLowerCase()+'|'+code);
/* loin = la sauvegarde en ligne de ce compte (vide pour un compte tout neuf) */
async function nomPris(n,cle,loin){
  const ou='saves/'+await empreinte('nom|bunker|'+n.toLowerCase()), moi=await empreinte('proprio|'+cle), res=await appel(ou);
  if(res&&res.p)return {pris:res.p!==moi,ou,moi,reserve:true};
  let pris=false;
  if(!loin){ /* les comptes créés avant la réservation sont au classement */
    const id=await empreinte('rang|'+cle), rangs=await appel('classement_bunker').catch(()=>null);
    pris=Object.entries(rangs||{}).some(([k,a])=>k!==id&&a&&String(a.n).toLowerCase()===n.toLowerCase()); }
  return {pris,ou,moi,reserve:false};
}
const reserver=(v,n)=>appel(v.ou,{method:'PUT',body:JSON.stringify({p:v.moi,n,t:Date.now()})});
function signalerPris(c){ annonce={t:7,titre:PRIS+" : "+c.n,sous:"Change-le dans le menu Compte. Ta progression est gardée."}; }
/* la connexion revient : on vérifie les comptes créés ou modifiés sans réseau */
addEventListener('online',()=>Object.values(comptes).forEach(c=>synchro(c)));
/* on lit, on garde le meilleur des deux, on réécrit */
async function synchro(c){
  if(!enLigne())return false;
  try{
    const cle=await cleDe(c.n,c.code);
    const loin=await appel('saves/'+cle);
    const v=await nomPris(c.n,cle,loin);
    if(v.pris){ const deja=c.pris; c.pris=true; ecrit('bz_comptes',comptes); cloudEtat='ok'; if(!deja)signalerPris(c); return 'pris'; }
    delete c.pris; if(!v.reserve)await reserver(v,c.n);
    if(loin){const plusRecent=(+loin.t||0)>(c.t||0);
      for(const k of STATS)c[k]=Math.max(c[k]||0,+loin[k]||0);
      if(plusRecent){if(loin.skin>=0)c.skin=+loin.skin;if(typeof loin.chap==='string')c.chap=loin.chap;if(typeof loin.acc==='string')c.acc=loin.acc;if(loin.aura>=0)c.aura=+loin.aura;if(loin.camo>=0)c.camo=+loin.camo;c.t=+loin.t;}}
    ecrit('bz_comptes',comptes);
    const d={n:c.n,t:c.t||0};for(const k of STATS)d[k]=c[k]||0;if(c.aura>=0)d.aura=c.aura;if(c.camo>=0)d.camo=c.camo;for(const k of ['skin','chap','acc'])if(c[k]!==undefined)d[k]=c[k];
    await appel('saves/'+cle,{method:'PUT',body:JSON.stringify(d)});
    cloudEtat='ok';
    try{await synchroPartie(c,cle);}catch(e){}
    if(c.xp>0){const id=await empreinte('rang|'+cle);
      try{await appel('classement_bunker/'+id,{method:'PUT',body:JSON.stringify({n:c.n,xp:c.xp,best:c.best||0,k:c.k||0}),keepalive:true});}catch(e){}}
    return loin?'retrouve':'nouveau';
  }catch(e){cloudEtat='hors';return false;}
}
/* la partie « sauvegarder et quitter » voyage avec le compte : la plus récente gagne */
async function synchroPartie(c,cle){
  const ch='saves/'+await empreinte('partie|'+cle), loin=await appel(ch), t=c.partieT||0;
  if(loin&&(+loin.t||0)>t){ let p=null,b=null; try{p=loin.d?JSON.parse(loin.d):null;}catch(e){} if(p&&p.a!==undefined){b=p.b;p=p.a;} c.partie=p;c.secours=b;c.partieT=+loin.t;ecrit('bz_comptes',comptes); }
  else if(t&&(!loin||(+loin.t||0)<t))await appel(ch,{method:'PUT',body:JSON.stringify({t,d:c.partie||c.secours?JSON.stringify({a:c.partie||null,b:c.secours||null}):''})});
}
const enAttente=new Set(); let envoiT=0;
function memoriser(c,vite){ c.t=Date.now();ecrit('bz_comptes',comptes); enAttente.add(c); clearTimeout(envoiT); if(vite)envoyer(); else envoiT=setTimeout(envoyer,4000); }
function envoyer(){const l=[...enAttente];enAttente.clear();l.forEach(synchro);}
addEventListener('pagehide',envoyer); addEventListener('visibilitychange',()=>{if(document.hidden)envoyer();});

/* ---------- XP en partie ---------- */
let annonce=null;
/* liste : [{p, place}] = les joueurs de CET appareil */
function compterXP(liste){
  if(!W)return;
  if(!W.suivi)W.suivi={};
  for(const {p,place} of liste){
    const c=compteDe(place); if(!c)continue;
    let s=W.suivi[p.id];
    if(!s){s=W.suivi[p.id]={k:p.kills||0,r:W.round,fin:false,gain:0,n:c.n};continue;}
    let g=0,vite=false;
    const dk=(p.kills||0)-s.k; if(dk>0){g+=10*dk;c.k=(c.k||0)+dk;s.k=p.kills;}
    if(W.round>s.r){ if(s.r>=1&&!p.gone){g+=100*(W.round-s.r);c.m=(c.m||0)+(W.round-s.r);vite=true;} s.r=W.round; if(!p.gone)c.best=Math.max(c.best||0,W.round); }
    if(W.over&&!s.fin){s.fin=true;vite=true;if(W.win){g+=1000;c.wins=(c.wins||0)+1;}}
    if(!g&&!vite)continue;
    const avant=niveau(c.xp||0); c.xp=(c.xp||0)+g; s.gain+=g;
    const apres=niveau(c.xp);
    if(apres>avant){const r=PALIERS.filter(x=>x[0]>avant&&x[0]<=apres).map(x=>x[1]);
      annonce={t:4.5,titre:c.n+" passe au niveau "+apres+" !",sous:r.length?"Débloqué : "+r.join(" · ")+" (dès la prochaine partie)":titre(apres)};p.lv=apres;sfx('perk0');vite=true;}
    memoriser(c,vite);
  }
}
function dessinerAnnonce(dt){
  if(!annonce)return; annonce.t-=dt; if(annonce.t<=0){annonce=null;return;}
  G.globalAlpha=Math.min(1,annonce.t);
  box(VW/2-290,118,580,56,12,'rgba(24,16,8,.93)','#ffd23c'); text(VW/2,124,annonce.titre,'#ffd23c',21); text(VW/2,152,annonce.sous,'#fff',13);
  G.globalAlpha=1;
}
function bilanXP(){
  if(!W.suivi)return;
  const l=Object.values(W.suivi).map(s=>s.n+" : +"+s.gain+" XP");
  if(l.length)text(VW/2,352,l.join("     "),'#9fe0ff',16);
}

/* ---------- écrans : compte, saisie, classement ---------- */
let cpPlace=0,cpSel=0,cpMsg="";
const saisie={etape:0,nom:"",code:"",k:0};
const TOUCHES="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-";
function ouvrirCompte(){state='compte';cpPlace=0;cpSel=0;cpMsg="";click.hit=false;const c=compteDe(0);if(c)synchro(c);}
/* « se connecter ou continuer sans compte » : au lancement et pour chaque joueur qui arrive */
const demande={i:0,sel:0,fin:null};
const demandes=new Set();
function demander(i,fin){demandes.add(i);Object.assign(demande,{i,sel:0,fin,arrivee:false});state='demande';cpMsg="";click.hit=false;kp.Enter=kp.Space=false;const c=compteDe(i);if(c)synchro(c);}
function ecranDemande(){
  const m=menuInput(); titleBg(); const i=demande.i, c=compteDe(i);
  const acts=c?[["ok","CONTINUER : "+c.n+" (niv. "+niveau(c.xp||0)+")"],["autre","Changer de compte"],["sans","Continuer sans compte"]]:[["autre","SE CONNECTER / CRÉER UN COMPTE"],["sans","Continuer sans compte"]];
  if(c&&c.pris)acts.unshift(["renom","CHANGER MON PSEUDO (déjà pris)"]);
  /* une manette qui arrive en cours de partie peut reprendre un joueur deja la */
  if(demande.arrivee&&W&&i===seats.length-1) W.p.forEach(p=>{ if(p.seat!==undefined&&p.seat!==i&&!p.gone)acts.push(["prendre"+p.seat,"REPRENDRE "+p.name.toUpperCase()+" (ma manette)"]); });
  acts.push(["fs",document.fullscreenElement?"Quitter le plein écran":"⛶  Plein écran"]);
  /* un panneau sous le logo : qui tu es, puis ce que tu veux faire */
  const x=38,w=392,sec=acts.length-1, hs=sec>3?28:34, tete=c?84:60, haut=tete+52+sec*(hs+6)+10, y=Math.max(206,VH-haut-10);
  panneau(x,y,w,haut,PCOL[i]);
  if(c){const L=niveau(c.xp||0); disc(x+54,y+46,32,32,'rgba(255,255,255,.08)');
    G.save();G.beginPath();G.arc(x+54,y+46,32,0,7);G.clip();apercu(x+54,y+98,1,tenue(c),0,i,c.n);G.restore(); G.lineWidth=2.5;G.strokeStyle=PCOL[i];G.beginPath();G.arc(x+54,y+46,32,0,7);G.stroke();
    text(x+100,y+14,c.pris?PRIS+" : "+c.n:c.n,c.pris?'#f99':'#fff',c.pris?13:22,'left'); text(x+100,y+42,"Niveau "+L+"  ·  "+titre(L),'#ffcf4a',13,'left');
    const a0=xpPour(L),a1=xpPour(L+1),f=clamp(((c.xp||0)-a0)/(a1-a0),0,1); box(x+100,y+64,w-124,8,4,'rgba(255,255,255,.12)'); if(f>.02)box(x+100,y+64,(w-124)*f,8,4,'#ffcf4a');}
  else { text(x+24,y+12,"BIENVENUE",PCOL[i],22,'left'); text(x+24,y+38,"Un compte garde ton XP et ta partie.",'#a59daf',12,'left'); }
  if(c)text(x+w-16,y+14,"J"+(i+1),PCOL[i],13,'right');
  if(m.up)demande.sel=(demande.sel+acts.length-1)%acts.length; if(m.dn)demande.sel=(demande.sel+1)%acts.length;
  const ok=(kp.Enter||m.a||kp.Space)?demande.sel:-1;
  let fait=null; acts.forEach((a,n)=>{const by=n?y+tete+52+(n-1)*(hs+6):y+tete; const lb=n===0&&a[0]==='ok'?"▶  CONTINUER":a[1]; if(button(x+18,by,w-36,n?hs:44,lb,demande.sel===n)||ok===n)fait=a[0];});
  if(fsMsg)text(VW/2,VH-52,fsMsg,'#ffd86a',13);
  if((XBOX||window.LITE)&&button(16,VH-50,170,34,"Aide console",false)){click.hit=false;ouvrirTuto(()=>demander(i,demande.fin));return;}
  if(fait===null)return;
  click.hit=false; kp.Enter=kp.Space=false;
  if(fait.startsWith('prendre')){ const s=+fait.slice(7), k=W.p.findIndex(p=>p.seat===i); seats[s].src=seats[i].src; seats.splice(i,1); if(k>=0)W.p.splice(k,1); demandes.delete(i); demande.arrivee=false; W.msg=null; state='play'; pauseAt=performance.now(); return; }
  if(fait==='fs')toggleFs();
  else if(fait==='renom')ouvrirRenom(i,()=>demander(i,demande.fin));
  else if(fait==='ok')ouvrirPerso(i,demande.fin);
  else if(fait==='sans'){places[i]=null;ecrit('bz_places',places);ouvrirPerso(i,demande.fin);}
  else ouvrirSaisie(i,()=>{ if(compteDe(i))ouvrirPerso(i,demande.fin); else demander(i,demande.fin); });
}
function ouvrirSaisie(i,retour){cpPlace=i;state='saisie';cpMsg="";Object.assign(saisie,{etape:0,nom:"",code:"",k:0,retour,renom:null,attente:false,essai:(saisie.essai||0)+1});click.hit=false;}
function ouvrirRenom(i,retour){ouvrirSaisie(i,retour);saisie.renom=places[i];}
/* choisir son personnage */
const perso={i:0,ligne:3,fin:null};
function ouvrirPerso(i,fin){Object.assign(perso,{i,ligne:3,fin});state='perso';click.hit=false;kp.Enter=kp.Space=false;for(let s=1;s<4;s++)skinPret(s);}
function ecranPerso(){
  const m=menuInput(); bg(); const i=perso.i, c=profil(i), L=niveau(c.xp||0), t=tenue(c);
  text(VW/2,24,"JOUEUR "+(i+1)+" : TON PERSONNAGE",PCOL[i],28);
  box(60,82,330,372,16,'rgba(10,8,14,.9)',PCOL[i]);
  apercu(225,388,2.6,t,(now*1.3|0)%8,i,c.nom);
  text(225,418,fille({name:c.nom})?FILLES[fille({name:c.nom})].nom:SKINS[t.skin],'#fff',22);
  const lignes=[["Personnage",SKINS,'skin'],["Chapeau",CHAPS,'chap'],["Accessoire",ACCS,'acc']];
  if(m.up)perso.ligne=(perso.ligne+3)%4; if(m.dn)perso.ligne=(perso.ligne+1)%4;
  let dir=0, qui=perso.ligne; if(m.left)dir=-1; if(m.right)dir=1;
  lignes.forEach(([titreL,liste,k],n)=>{const y=100+n*86, on=perso.ligne===n;
    const nom=k==='skin'?(fille({name:c.nom})?FILLES[fille({name:c.nom})].nom:SKINS[t.skin]):liste.find(x=>x[0]===t[k])[1];
    text(660,y,titreL,on?'#ffd23c':'#cfc6d6',15);
    if(button(430,y+22,54,44,"‹",false)){dir=-1;qui=n;perso.ligne=n;}
    box(492,y+22,336,44,8,on?'rgba(168,32,26,.9)':'rgba(20,16,20,.88)',on?'#ffd23c':'#554'); text(660,y+34,nom,'#fff',18);
    if(button(836,y+22,54,44,"›",false)){dir=1;qui=n;perso.ligne=n;}});
  const suite=[...CHAPS,...ACCS].filter(x=>x[2]>L).sort((a,b)=>a[2]-b[2])[0];
  if(suite)text(660,366,"Prochain : "+suite[1]+" au niveau "+suite[2]+(c.code===undefined?" (avec un compte)":""),'#9fe0ff',13);
  if(dir&&qui<3){const [,liste,k]=lignes[qui];
    if(k==='skin'){c.skin=(t.skin+dir+4)%4; c.chap=CHAP_DEPART[c.skin];}
    else {const l=liste.filter(x=>x[2]<=L); const n=l.findIndex(x=>x[0]===t[k]); c[k]=l[(n+dir+l.length)%l.length][0];}
    sfx('buy');}
  const touche=button(510,392,300,54,"C'EST PARTI !",perso.ligne===3);
  if(touche||kp.Enter||kp.Space||m.a||m.start||m.back){click.hit=false;kp.Enter=kp.Space=false; if(c.code===undefined)ecrit('bz_invites',invites); else memoriser(c,true); perso.fin();}
}
function barreXP(x,y,w,c){const L=niveau(c.xp||0),a=xpPour(L),b=xpPour(L+1),f=clamp(((c.xp||0)-a)/(b-a),0,1);
  box(x,y,w,16,8,'rgba(255,255,255,.14)','rgba(255,255,255,.3)');if(f>0.02)box(x+2,y+2,(w-4)*f,12,6,'#ffd23c','#ffd23c');
  text(x+w/2,y+20,(c.xp||0)+" / "+b+" XP",'#cfc6d6',12);}
function ecranCompte(){
  const m=menuInput(); bg(); const c=compteDe(cpPlace);
  text(VW/2,16,"COMPTE",'#ffd23c',30);
  for(let i=0;i<4;i++){const x=VW/2-262+i*132, n=compteDe(i);
    if(button(x,58,128,34,"J"+(i+1)+(n?" · "+n.n.slice(0,8):""),cpPlace===i)){cpPlace=i;cpSel=0;cpMsg="";}}
  if(m.left){cpPlace=(cpPlace+3)%4;cpSel=0;cpMsg="";} if(m.right){cpPlace=(cpPlace+1)%4;cpSel=0;cpMsg="";}
  const acts=c?[["aura","Aura : "+AURAS[choisi(AURAS,c,'aura')][0]],["camo","Pistolet : "+PCAMOS[choisi(PCAMOS,c,'camo')][0]],["perso","Personnage"],["rang","Classement"],["autre","Changer de compte"],["sortir","Jouer sans compte"],["retour","Retour"]]
    :[["autre","Se connecter / créer"],["perso","Personnage"],["rang","Classement"],["retour","Retour"]];
  if(c&&c.pris)acts.unshift(["renom","Changer mon pseudo"]);
  cpSel=Math.min(cpSel,acts.length-1);
  if(m.up)cpSel=(cpSel+acts.length-1)%acts.length; if(m.dn)cpSel=(cpSel+1)%acts.length;
  const ok=(kp.Enter||m.a||kp.Space)?cpSel:-1;
  let fait=null; acts.forEach((a,i)=>{if(button(40,108+i*43,300,38,a[1],cpSel===i)||ok===i)fait=a[0];});
  if(c){const L=niveau(c.xp||0);
    text(390,104,c.n,'#fff',28,'left'); text(390,138,"Niveau "+L+"  ·  "+titre(L),'#ffd23c',17,'left'); barreXP(390,164,520,c);
    text(390,202,"Zombies : "+(c.k||0)+"   ·   Meilleure manche : "+(c.best||0)+"   ·   Évasions : "+(c.wins||0),'#e8e0d4',13,'left');
    const d=clamp(PALIERS.findIndex(p=>p[0]>L)-3,0,PALIERS.length-10);
    PALIERS.slice(d,d+10).forEach((p,i)=>{const on=L>=p[0];text(390,230+i*23,(on?"✔ ":"🔒 ")+"Niv. "+p[0]+"  ·  "+p[1],on?'#9f9':'#8f8790',13,'left');});
  } else {
    text(640,150,cpPlace?"Le joueur "+(cpPlace+1)+" joue sans compte.":"Tu joues sans compte.",'#fff',18);
    ["Un pseudo et un code à 4 chiffres suffisent.","Chaque zombie et chaque manche donnent de l'XP.","Monte de niveau pour débloquer des récompenses","et grimpe dans le classement."].forEach((t,i)=>text(640,190+i*26,t,'#cfc6d6',14));
  }
  const info=(c&&c.pris?PRIS+" : choisis-en un autre.":cpMsg)||(!CL_URL?"Ici, le compte reste sur cet appareil. Partout et classement : sur itch.io.":cloudEtat==='hors'?"Pas de réseau : ta progression sera envoyée plus tard.":"Même pseudo et même code : tu retrouves ton compte sur tous tes appareils.");
  text(VW/2,VH-30,info,'#ffe9a8',13);
  if(fait===null){if(m.back){state='title';sel=0;click.hit=false;}return;}
  click.hit=false; kp.Enter=kp.Space=false;
  if(fait==='retour'){state='title';sel=0;}
  else if(fait==='renom'){const i=cpPlace;ouvrirRenom(i,()=>{state='compte';cpPlace=i;cpSel=0;});}
  else if(fait==='autre'){const i=cpPlace;ouvrirSaisie(i,()=>{state='compte';cpSel=0;});}
  else if(fait==='perso'){const i=cpPlace;ouvrirPerso(i,()=>{state='compte';cpPlace=i;cpSel=0;});}
  else if(fait==='sortir'){places[cpPlace]=null;ecrit('bz_places',places);cpSel=0;}
  else if(fait==='rang')ouvrirClassement();
  else { const liste=fait==='aura'?AURAS:PCAMOS, L=niveau(c.xp||0); let i=choisi(liste,c,fait), n=(i+1)%liste.length; if(liste[n][1]>L)n=0;
    if(n===i)cpMsg="Se débloque au niveau "+liste[1][1]+"."; else {c[fait]=n;memoriser(c);cpMsg="";} }
}
function taper(ch){
  if(ch==='<'){ if(saisie.etape)saisie.code=saisie.code.slice(0,-1); else saisie.nom=saisie.nom.slice(0,-1); return; }
  if(saisie.etape){ if(/^[0-9]$/.test(ch)&&saisie.code.length<4)saisie.code+=ch; }
  else if(saisie.nom.length<12&&TOUCHES.includes(ch))saisie.nom+=ch;
}
const nomSaisi=()=>saisie.nom.charAt(0)+saisie.nom.slice(1).toLowerCase();
const prisIci=(nom,sauf)=>Object.entries(comptes).some(([k,c])=>k!==sauf&&!c.pris&&c.n.toLowerCase()===nom.toLowerCase());
function refuser(){ saisie.attente=false; saisie.etape=0; saisie.code=""; saisie.k=0; cpMsg=PRIS+(saisie.renom?".":". Si c'est le tien, vérifie ton code."); sfx('deny'); }
/* vrai = refusé ; sans réseau on laisse passer, la vérification se fera plus tard */
async function prisEnLigne(nom,code){
  if(!enLigne())return false;
  try{ const cle=await cleDe(nom,code), loin=await appel('saves/'+cle); return (await nomPris(nom,cle,loin)).pris; }catch(e){return false;}
}
function valider(){
  if(saisie.attente)return;
  if(!saisie.etape){ if(saisie.nom.length<2){cpMsg="Au moins 2 lettres.";sfx('deny');return;}
    if(saisie.renom){renommer();return;}
    saisie.etape=1;saisie.k=0;cpMsg="";return; }
  if(saisie.code.length<4){cpMsg="Il faut 4 chiffres.";sfx('deny');return;}
  const nom=nomSaisi(), cle=nom.toLowerCase()+'|'+saisie.code;
  if(comptes[cle]){connecter(nom,cle);return;}
  if(prisIci(nom)){refuser();return;}
  if(!enLigne()){connecter(nom,cle);return;}
  const essai=saisie.essai; saisie.attente=true; cpMsg="Je vérifie le nom...";
  prisEnLigne(nom,saisie.code).then(pris=>{ if(state!=='saisie'||saisie.essai!==essai)return; saisie.attente=false; if(pris)refuser(); else connecter(nom,cle); });
}
/* nouveau pseudo, même code, toute la progression suit */
function renommer(){
  const vieux=saisie.renom, c=comptes[vieux]; if(!c){saisie.retour();return;}
  const nom=nomSaisi(), cle=nom.toLowerCase()+'|'+c.code;
  if(cle===vieux||comptes[cle]||prisIci(nom,vieux)){refuser();return;}
  const essai=saisie.essai; saisie.attente=true; cpMsg="Je vérifie le nom...";
  prisEnLigne(nom,c.code).then(async pris=>{
    if(state!=='saisie'||saisie.essai!==essai)return; saisie.attente=false; if(pris){refuser();return;}
    const ancien=c.n; delete comptes[vieux]; comptes[cle]=c; c.n=nom; delete c.pris; if(c.partie||c.secours)c.partieT=Date.now();
    for(let i=0;i<4;i++)if(places[i]===vieux)places[i]=cle; ecrit('bz_places',places); memoriser(c,true); annonce=null;
    cpMsg="Ton pseudo est maintenant "+nom+"."; sfx('buy'); saisie.retour();
    if(enLigne())try{await appel('classement_bunker/'+await empreinte('rang|'+await cleDe(ancien,c.code)),{method:'DELETE'});}catch(e){}
  });
}
function connecter(nom,cle){
  const ici=!!comptes[cle]; if(!ici)comptes[cle]={n:nom,code:saisie.code,xp:0,k:0,m:0,best:0,wins:0,t:0};
  for(let i=0;i<4;i++)if(places[i]===cle)places[i]=null;
  places[cpPlace]=cle;ecrit('bz_comptes',comptes);ecrit('bz_places',places);
  cpSel=0;click.hit=false;sfx('buy');
  cpMsg=ici?"Te revoilà, "+nom+" !":enLigne()?"Je cherche ton compte en ligne...":"Compte créé, "+nom+" !";
  if(enLigne())synchro(comptes[cle]).then(r=>{cpMsg=r==='pris'?PRIS+" : change ton pseudo.":r==='retrouve'?"Compte retrouvé, "+nom+" !":r==='nouveau'?"Nouveau compte créé, "+nom+". (Si tu en avais déjà un, le code n'est pas le bon.)":"Pas de réseau : compte gardé sur cet appareil.";});
  saisie.retour();
}
addEventListener('keydown',e=>{ if(state!=='saisie')return;
  const k=e.key||''; if(k==='Backspace'){taper('<');e.preventDefault();}
  else if(k.length===1){const u=k.toUpperCase(); if(TOUCHES.includes(u))taper(u); else if(/^Digit[0-9]$/.test(e.code))taper(e.code[5]); } });
function ecranSaisie(){
  const m=menuInput(); bg();
  const chiffres=!!saisie.etape, keys=(chiffres?"1234567890":TOUCHES).split('').concat(['<','OK']), col=chiffres?4:10, n=keys.length;
  text(VW/2,40,chiffres?"TON CODE À 4 CHIFFRES":saisie.renom?"TON NOUVEAU PSEUDO":"TON PSEUDO",'#ffd23c',30);
  text(VW/2,80,chiffres?"Retiens-le bien. N'utilise pas un code important (carte bancaire, téléphone).":"Un surnom, pas ton nom de famille : il s'affiche dans le classement.",'#cfc6d6',14);
  box(VW/2-190,108,380,58,10,'rgba(10,8,14,.92)','#ffd23c');
  text(VW/2,122,chiffres?[0,1,2,3].map(i=>saisie.code[i]||'–').join('   '):saisie.nom+(saisie.nom.length<12&&now%1<.5?'_':' '),'#fff',28);
  const pas=chiffres?92:68, x0=VW/2-col*pas/2;
  saisie.k=Math.min(saisie.k,n-1);
  /* au clavier, les lettres se tapent : seules les flèches et Entrée servent ici */
  let dl=0,dh=0; if(kp.ArrowLeft)dl=-1; if(kp.ArrowRight)dl=1; if(kp.ArrowUp)dh=-1; if(kp.ArrowDown)dh=1;
  for(const gp of pads()){const i=readPad(gp); if(i.left)dl=-1; if(i.right)dl=1; if(i.up)dh=-1; if(i.dn)dh=1;}
  const manette=pads().length&&m.a;
  if(dl)saisie.k=(saisie.k+dl+n)%n; if(dh){let v=saisie.k+dh*col; if(v<0)v=Math.min(n-1,v+Math.ceil(n/col)*col); if(v>=n)v=saisie.k%col; saisie.k=clamp(v,0,n-1);}
  let ch=null;
  keys.forEach((t,i)=>{if(button(x0+(i%col)*pas,188+(i/col|0)*54,pas-6,46,t==='<'?"⌫":t,saisie.k===i)){ch=t;saisie.k=i;}});
  if(manette)ch=keys[saisie.k];
  if(cpMsg)text(VW/2,VH-78,cpMsg,'#f99',15);
  text(VW/2,VH-24,"Manette : A écrit, B efface   ·   Clavier : tape puis Entrée",'#999',12);
  const retour=button(16,VH-52,110,38,"Retour",false)||kp.Escape||(m.back&&!(chiffres?saisie.code:saisie.nom).length);
  if(retour){ if(saisie.etape){saisie.etape=0;saisie.code="";saisie.k=0;}else {saisie.nom=saisie.code=""; cpMsg=""; saisie.retour(true);} click.hit=false;return; }
  if(m.back&&pads().length)taper('<');
  if(ch==='OK'||kp.Enter||(pads().length&&m.start)){kp.Enter=false;click.hit=false;valider();return;}
  if(ch!==null){taper(ch);cpMsg="";}
}
const rang={liste:null,etat:'',tri:0,essai:0,t:0};
/* lecture directe, avec un second moyen si le premier échoue (certains téléphones) */
function lireClassement(){
  return appel('classement_bunker').catch(()=>new Promise((ok,ko)=>{const x=new XMLHttpRequest(); x.open('GET',CL_URL+'/classement_bunker.json'); x.timeout=8000;
    x.onload=()=>{if(x.status!==200)return ko(new Error(x.status)); try{ok(JSON.parse(x.responseText));}catch(e){ko(e);}}; x.onerror=x.ontimeout=()=>ko(new Error('net')); x.send();}));
}
function chargerClassement(){
  const n=++rang.essai; rang.etat='...'; rang.t=performance.now();
  lireClassement().then(v=>{ if(n!==rang.essai)return;
    rang.liste=Object.values(v||{}).filter(a=>a&&typeof a.n==='string').map(a=>({n:a.n.slice(0,12),xp:+a.xp||0,best:+a.best||0,k:+a.k||0})); rang.etat=''; ecrit('bz_rang',rang.liste);
  }).catch(e=>{ if(n===rang.essai)rang.etat=/40[13]/.test(e.message)?'regles':'hors'; });
}
const TRIS=[["XP",'xp'],["MEILLEURE MANCHE",'best'],["ZOMBIES",'k']];
function ouvrirClassement(){
  state='rang';rang.tri=0;click.hit=false;
  const garde=lit('bz_rang',null); rang.liste=Array.isArray(garde)?garde:null;
  if(!CL_URL){rang.etat='claude';return;}
  chargerClassement();   /* tout de suite, sans attendre l'envoi du compte */
  const c=compteDe(cpPlace); if(c)synchro(c).then(()=>{if(state==='rang')chargerClassement();},()=>{});
}
function ecranClassement(){
  const m=menuInput(); bg();
  text(VW/2,22,"CLASSEMENT",'#ffd23c',34);
  if(m.left)rang.tri=(rang.tri+2)%3; if(m.right)rang.tri=(rang.tri+1)%3;
  TRIS.forEach((t,i)=>{if(button(VW/2-318+i*214,74,208,34,t[0],rang.tri===i))rang.tri=i;});
  const msg={'claude':"Le classement marche sur la version itch.io.",'...':"Chargement...",'regles':"Le classement n'est pas encore activé dans la base.",'hors':"Pas de réseau pour l'instant."}[rang.etat];
  if(rang.etat==='...'&&performance.now()-rang.t>18000){rang.essai++;rang.etat='hors';}
  if(rang.etat==='hors'&&(button(VW/2-130,VH-52,260,38,"Réessayer",true)||m.ok)){click.hit=false;chargerClassement();}
  if(msg&&!(rang.liste&&rang.liste.length))text(VW/2,260,msg,'#fff',18);
  else if(rang.liste){
    if(msg)text(VW/2,108,rang.etat==='...'?"Mise à jour...":msg+" Voici le dernier classement reçu.",'#ffd86a',12);
    const k=TRIS[rang.tri][1], l=[...rang.liste].sort((a,b)=>b[k]-a[k]||b.xp-a.xp), moi=compteDe(cpPlace);
    if(!l.length)text(VW/2,260,"Personne pour l'instant : à toi la première place !",'#fff',18);
    l.slice(0,10).forEach((a,i)=>{const y=124+i*32, je=moi&&a.n===moi.n&&a.xp===moi.xp;
      box(VW/2-320,y,640,28,7,je?'rgba(255,210,60,.3)':'rgba(10,8,14,.78)',i<3?['#ffd23c','#cfd6de','#d08a50'][i]:'rgba(255,255,255,.12)');
      text(VW/2-300,y+6,(i+1)+".",'#ffd23c',15,'left'); text(VW/2-250,y+6,a.n,'#fff',15,'left');
      text(VW/2+40,y+7,"Niv. "+niveau(a.xp)+" · "+titre(niveau(a.xp)),'#cfc6d6',12);
      text(VW/2+300,y+6,k==='best'?"manche "+a[k]:a[k]+(k==='xp'?" XP":""),'#9fe0ff',15,'right');});
  }
  if(button(16,VH-52,110,38,"Retour",false)||m.back){state='compte';cpSel=0;click.hit=false;}
}

/* ---------- sauvegarder et quitter ---------- */
function instantane(){
  const fini=W.left<=0&&!W.zb.length&&W.round>0;
  let mi=W.travel?W.travel.to:W.mi; if(MAPS[mi].marais&&W.marais)mi=W.marais.to; else if(MAPS[mi].road)mi=W.roadFrom===undefined?5:W.roadFrom;
  const zones={};
  for(const k in W.zones){const z=W.zones[k]; if(MAPS[k].road)continue;
    zones[k]={pw:z.power,d:z.doors.map(d=>d.open?1:0),b:MAPS[k].wins.map(w=>z.boards[w[1]*N+w[0]]),bx:[z.box.i,z.box.uses,z.box.max],f:z.found,lz:!!z.lz,bg:z.bg,dc:z.dc};}
  /* une arme restée dans la Forge est rendue à son propriétaire dans la sauvegarde */
  const forge=(p,i)=>{const g=Object.values(W.zones).map(z=>z.forge).filter(f=>f.st>0&&f.g&&f.owner===i).map(f=>f.g); return p.guns.concat(g).slice(-2);};
  return {v:1,id:W.id||(W.id=W.seed+'-'+Date.now()),mode:W.mode,mi,round:Math.max(1,fini?W.round+1:W.round),pieces:W.pieces,secret:W.secret,q:W.q,said:W.said||{},zones,
    p:W.p.map((p,i)=>[p,i]).filter(([p])=>!p.gone).map(([p,i])=>({n:p.name,seat:p.seat,pts:p.pts,guns:forge(p,i),sel:Math.min(p.sel,Math.max(0,forge(p,i).length-1)),perks:p.down>0||p.dead?[0,0,0,0,0]:p.perks,gren:p.gren,cheese:p.cheese,from:p.from,kills:p.kills,revives:p.revives}))};
}
function sauverPartie(){
  const s=JSON.stringify(instantane()), qui=W.p.filter(p=>p.seat!==undefined).map(p=>compteDe(p.seat)).filter(Boolean);
  for(const c of qui){if(c.partie)c.secours=c.partie;c.partie=JSON.parse(s);c.partieT=Date.now();memoriser(c,true);}
  return qui.length;
}
/* à chaque manche, sans rien demander : sur l'appareil, et dans les comptes connectés */
let autoMsg=0,autoVu=false,autoLong=false;
function sauverAuto(){
  try{ const av=lireAuto(); localStorage.setItem('bz_auto',JSON.stringify({t:Date.now(),s:instantane(),b:av&&av.s||null})); sauverPartie(); autoLong=!autoVu; autoVu=true; autoMsg=autoLong?7:3.5; }catch(e){}
}
function lireAuto(){ try{return JSON.parse(localStorage.getItem('bz_auto'))||null;}catch(e){return null;} }
/* la plus récente des deux : celle du compte ou celle de l'appareil */
function partieAReprendre(c){ const a=lireAuto(),x=c&&bonne(c.partie)?c.partie:null,y=a&&bonne(a.s)?a.s:null; if(x&&y)return (c.partieT||0)>=a.t?x:y; return x||y||(c&&bonne(c.secours)&&c.secours)||(a&&bonne(a.b)&&a.b)||null; }
/* la sauvegarde de secours : la précédente */
const bonne=s=>!!(s&&s.zones&&s.p&&MAPS[s.mi]&&s.round>0);
function secoursDe(c){ const a=lireAuto(), m=partieAReprendre(c); return [c&&c.secours,a&&a.b,c&&c.partie,a&&a.s].find(s=>bonne(s)&&(!m||s.id!==m.id||s.round!==m.round))||null; }
/* partie finie : la sauvegarde qui lui correspond est effacée */
function oublierPartie(){
  if(!W.id)return;
  const a=lireAuto(); if(a&&a.s.id===W.id)try{localStorage.removeItem('bz_auto');}catch(e){}
  for(const c of Object.values(comptes))if(c.secours&&c.secours.id===W.id){c.secours=null;c.partieT=Date.now();memoriser(c,true);}
  for(const c of Object.values(comptes))if(c.partie&&c.partie.id===W.id){c.partie=null;c.partieT=Date.now();memoriser(c,true);}
  W.id=null;
}
function reprendre(s){
  W.id=s.id; W.zones={};
  for(const k in s.zones){ if(!MAPS[k])continue; const d=s.zones[k], z=W.zones[k]=makeZone(+k);
    z.power=!!d.pw; d.d.forEach((o,i)=>{const q=z.doors[i]; if(o&&q){q.open=true;for(const [a,b] of q.c)z.grid[b*N+a]=FLOOR;}});
    MAPS[k].wins.forEach((w,i)=>z.boards[w[1]*N+w[0]]=d.b[i]===undefined?6:d.b[i]); [z.box.i,z.box.uses,z.box.max]=d.bx; z.found=d.f; z.bg=d.bg; z.dc=d.dc; if(d.lz)openExit(+k); }
  W.p.forEach(p=>{ const a=s.p.find(q=>q.n===p.name)||s.p.find(q=>q.seat===p.seat); if(!a)return;
    Object.assign(p,{pts:a.pts,guns:JSON.parse(JSON.stringify(a.guns)),sel:a.sel,perks:[0,1,2,3,4].map(k=>a.perks[k]||0),gren:a.gren,cheese:a.cheese,from:!!(a.from||a.cheese),kills:a.kills,revives:a.revives}); });
  W.q=Object.assign(newQuest(),s.q); if(W.q.f){W.q.f=1;W.q.ft=0;} W.pieces=s.pieces; W.secret=s.secret; W.said=Object.assign({},s.said); W.nq=[]; W.sub=null;
  enterZone(s.mi); W.round=Math.max(0,s.round-1); W.pause=4;
  /* pas d'XP deux fois pour la même manche */
  W.suivi={}; for(const p of W.p){const c=p.seat!==undefined&&compteDe(p.seat); if(c)W.suivi[p.id]={k:p.kills||0,r:s.round,fin:false,gain:0,n:c.n};}
  say("PARTIE REPRISE","Manche "+romain(s.round)+" · "+MAPS[s.mi].name,4);
}

/* ---------- console : le tuto « son, manette, plein écran » ---------- */
const tuto={son:false,sel:0,fin:null};
function ouvrirTuto(fin){Object.assign(tuto,{son:false,sel:0,fin});state='tuto';click.hit=false;}
function fleche(x,y,k){G.save();G.translate(x,y);G.scale(k,k);G.beginPath();G.moveTo(0,0);G.lineTo(0,26);G.lineTo(7,20);G.lineTo(12,31);G.lineTo(17,29);G.lineTo(12,18);G.lineTo(21,18);G.closePath();G.fillStyle='#fff';G.fill();G.lineWidth=2;G.strokeStyle='#111';G.stroke();G.restore();}
function ecranTuto(){
  const m=menuInput(); bg(); G.fillStyle='rgba(6,4,10,.6)';G.fillRect(0,0,VW,VH);
  if(click.hit&&!tuto.son){tuto.son=true;click.hit=false;sfx('buy');}
  const manette=padAt>0&&padAt>curAt;
  if(manette&&pads().length)tuto.son=true;
  const plein=!!document.fullscreenElement;
  const etape=!tuto.son?0:!manette?1:2, blink=.5+Math.sin(now*5)*.5;
  text(VW/2,22,"NAVIGATEUR SUR CONSOLE : 3 ÉTAPES",'#ffd23c',30);
  const T3=[["1 · LE SON","Curseur sur le jeu,","appuie sur  A"],["2 · LA MANETTE"],["3 · PLEIN ÉCRAN","Avec la manette,","choisis le bouton et A"]];
  T3.forEach((t,i)=>{const x=36+i*303,y=76,w=282,fait=i===0?tuto.son:i===1?manette:plein,on=i===etape&&!fait;
    box(x,y,w,318,14,'rgba(16,12,22,.96)',fait?'#5f6':on?'#ffd23c':'#554'); if(on){G.lineWidth=4;G.strokeStyle='rgba(255,210,60,'+(.4+blink*.6)+')';G.stroke();}
    text(x+w/2,y+14,t[0],fait?'#8f8':on?'#ffd23c':'#cfc6d6',20); if(i!==1){text(x+w/2,y+48,t[1],'#fff',15); text(x+w/2,y+70,t[2],'#fff',17);}
    else ["Appuie sur un bouton. Curseur","encore là ? Zone blanche à côté,","maintiens  ☰ , « Utiliser les","contrôles de jeu », puis  A"].forEach((l,k)=>text(x+w/2,y+40+k*18,l,'#fff',14));
    const sx=x+26,sy=y+108;
    if(i===0){ box(sx,sy,230,140,6,'#eceaf0','#999'); if(img.tuto.width)G.drawImage(img.tuto,sx+22,sy+8,186,105);
      fleche(sx+128+blink*6,sy+66+blink*6,1.3); disc(sx+190,sy+118,15,15,'#2fa33a'); text(sx+190,sy+109,"A",'#fff',17);}
    if(i===1){ const h=sy+6; box(sx,h,230,140,6,'#eceaf0','#999'); if(img.tuto.width)G.drawImage(img.tuto,sx+8,h+8,138,78);
      text(sx+188,h+10,"zone",'#444',11); text(sx+188,h+23,"blanche",'#444',11); fleche(sx+180+blink*4,h+42+blink*4,1.15);
      box(sx+44,h+90,180,44,6,'#2a2634','#888'); box(sx+48,h+94,172,21,4,'#4a4658','#ffd23c'); text(sx+128,h+99,"Utiliser les contrôles de jeu",'#fff',10); text(sx+134,h+119,"Actualiser",'#999',10);
      disc(sx+20,h+112,15,15,'#222'); text(sx+20,h+103,"☰",'#fff',17);
      G.strokeStyle='#ffd23c';G.lineWidth=3;G.beginPath();G.arc(sx+20,h+112,19,-1.57,-1.57+(now*.7%1)*6.283);G.stroke();
      disc(sx+222,h+104,12,12,'#2fa33a'); text(sx+222,h+97,"A",'#fff',14);}
    if(i===2){ if(img.tuto.width)G.drawImage(img.tuto,sx,sy+5,230,129); box(sx+35,sy+64,160,38,6,'#a8201a','#ffd23c'); text(sx+115,sy+74,"⛶  Plein écran",'#fff',15); }
    if(fait){disc(x+w/2,y+284,17,17,'#2fa33a');text(x+w/2,y+273,"✔",'#fff',22);}
    else if(on)text(x+w/2,y+(i===1?292:276),i===1?"Valide avec A, pas en cliquant !":"C'est à toi !",'#ffd23c',14);
  });
  text(20,VH-30,"Version 77",'#cfc6d6',13,'left');
  let fait=null;
  if(etape===2){
    const acts=plein?[["suite","CONTINUER"]]:[["fs","⛶  PLEIN ÉCRAN"],["suite","Continuer en petit"]];
    if(m.left||m.up)tuto.sel=0; if(m.right||m.dn)tuto.sel=acts.length-1; tuto.sel=Math.min(tuto.sel,acts.length-1);
    acts.forEach((a,i)=>{if(button(VW/2-(acts.length*140)+i*280+10,420,260,52,a[1],tuto.sel===i)||((m.a||kp.Enter)&&tuto.sel===i))fait=a[0];});
  } else if(button(VW-150,VH-50,130,34,"Passer ▶",false))fait='suite';
  if(fsMsg)text(VW/2,490,fsMsg,'#ffd86a',13);
  if(fait===null)return;
  click.hit=false;kp.Enter=kp.Space=false;
  if(fait==='fs')toggleFs(); else {sfx('buy');tuto.fin();}
}
