/* tuto des atouts, surprises des filles, rennes et Pere Noel zombie */
SNDS.push('pas','potion','machine','gardien','meca','klaxon','dogatk','cerf','g_av','g_su','c_emy','c_elena','rennes');

/* ---------- les filles : leur tete sur leur personnage ---------- */
const sansAccent=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function fille(p){const n=sansAccent(p&&p.name); return /^(emy|amy|emie)/.test(n)?'emy':(/^(elena|helena|ellena)/.test(n)?'elena':'');}
const FILLES={emy:{nom:"Émy",cheveux:'#5b3822',clair:'#8a5a34',yeux:'#4a3020',haut:'#f2ece8'},elena:{nom:"Éléna",cheveux:'#c9a066',clair:'#ecd29a',yeux:'#5b6f78',haut:'#e8748c'}};
/* (x,y) = centre du visage ; fx, fy : ou elle regarde a l'ecran */
function tete(qui,x,y,s,fx,fy){
  const F=FILLES[qui]; G.save();G.translate(x,y);G.scale(s,s);
  const ov=(cx,cy,rx,ry,c)=>{G.fillStyle=c;G.beginPath();G.ellipse(cx,cy,rx,ry,0,0,7);G.fill();};
  /* les longs cheveux derriere */
  G.fillStyle=F.cheveux;G.beginPath();G.moveTo(-17,-4);G.quadraticCurveTo(-23,14,-17,30);G.quadraticCurveTo(-11,33,-9,24);G.lineTo(9,24);G.quadraticCurveTo(11,33,17,30);G.quadraticCurveTo(23,14,17,-4);G.quadraticCurveTo(0,-26,-17,-4);G.fill();
  if(fy<-.3){ ov(0,-1,16,18,F.cheveux); G.strokeStyle=F.clair;G.lineWidth=2;for(const d of [-8,0,8]){G.beginPath();G.moveTo(d*.5,-17);G.quadraticCurveTo(d,2,d*1.2,24);G.stroke();} G.restore(); return; }
  const o=fx*5;
  ov(o*.3,2,13.5,14.5,'#f6c9a4'); ov(o*.3-8+o*.4,6,3,2,'rgba(240,120,110,.4)'); ov(o*.3+8+o*.4,6,3,2,'rgba(240,120,110,.4)');
  for(const d of [-5.5,5.5]){ov(o+d,1,3,3.4,'#fff');ov(o+d+fx*.8,1.4,2.2,2.6,F.yeux);ov(o+d+fx*.8+.8,.4,.8,.8,'#fff');}
  G.strokeStyle='#a9584c';G.lineWidth=1.6;G.beginPath();G.arc(o,7,4,.35,2.8);G.stroke();
  /* la frange */
  G.fillStyle=F.cheveux;G.beginPath();G.moveTo(-15,3);G.quadraticCurveTo(-17,-19,0,-18);G.quadraticCurveTo(17,-19,15,3);G.quadraticCurveTo(13,-5,9+o*.3,-5);G.lineTo(6+o*.3,-2.5);G.lineTo(3+o*.3,-6);G.lineTo(o*.3,-3);G.lineTo(-4+o*.3,-6.5);G.lineTo(-7+o*.3,-3);G.lineTo(-10+o*.3,-6);G.quadraticCurveTo(-14,-4,-15,3);G.fill();
  G.strokeStyle=F.clair;G.lineWidth=1.8;G.beginPath();G.moveTo(-10,-9);G.quadraticCurveTo(-4,-16,6,-14);G.stroke();
  if(qui==='elena'){G.strokeStyle='#d8517a';G.lineWidth=1.5;for(const d of [-6,6]){G.beginPath();G.arc(o+d,1.5,5.4,0,7);G.stroke();}G.beginPath();G.moveTo(o-.8,.5);G.lineTo(o+.8,.5);G.stroke();}
  G.restore();
}
/* leurs personnages sont de vrais modeles 3D (planches _s4 et _s5) */
const SKIN_FILLE={emy:4,elena:5};
const ANCRES_F={"s4":{"h":[[69.5,39.3,0.27],[73.3,45.3,0.23],[73.6,42.4,0.3],[71.7,38.9,0.33],[70.9,40.2,0.32],[73.1,44.4,0.25],[74.3,41.6,0.29],[72.8,38.4,0.34],[71.5,40.2,0.27],[69.5,39.3,0.27],[69.5,39.3,0.27],[69.5,39.3,0.27],[64.3,40.1,-0.1],[64.7,47,0.01],[64.8,44.2,0.02],[64.7,40.3,0.02],[65.5,41.6,0.03],[65.8,46.3,0.05],[65.9,43.8,0.06],[65.9,40.3,0.04],[65.2,41.6,0.03],[64.3,40.1,-0.1],[64.3,40.1,-0.1],[64.3,40.1,-0.1],[59.5,38.8,-0.37],[56.4,45.1,-0.21],[56.1,42.3,-0.28],[57.9,38.7,-0.31],[59.9,40.6,-0.29],[57.9,45,-0.18],[57,42.3,-0.23],[58.5,39.1,-0.29],[58.8,40.3,-0.24],[59.5,38.8,-0.37],[59.5,38.8,-0.37],[59.5,38.8,-0.37],[58,36.1,-0.37],[53.1,40.7,-0.28],[52.6,37.7,-0.36],[55.2,35.1,-0.39],[57.2,37.8,-0.37],[54.3,41.1,-0.28],[52.8,38,-0.33],[54.9,35.5,-0.38],[56,37,-0.32],[58,36.1,-0.37],[58,36.1,-0.37],[58,36.1,-0.37],[60.5,33.6,-0.19],[56.7,36.3,-0.19],[56.4,33.2,-0.24],[58.3,31.5,-0.26],[59.1,34.9,-0.25],[56.9,37.1,-0.21],[55.7,33.3,-0.24],[57.2,31.6,-0.26],[58.5,33.7,-0.22],[60.5,33.6,-0.19],[60.5,33.6,-0.19],[60.5,33.6,-0.19],[65.7,32.8,0.06],[65.3,34.6,-0.01],[65.2,31.4,-0.01],[65.3,30.2,-0.02],[64.5,33.5,-0.02],[64.2,35.2,-0.04],[64.1,31.1,-0.04],[64.1,29.8,-0.03],[64.8,32.3,-0.02],[65.7,32.8,0.06],[65.7,32.8,0.06],[65.7,32.8,0.06],[70.5,34.1,0.3],[73.6,36.5,0.17],[73.9,33.3,0.21],[72.1,31.8,0.23],[70.1,34.5,0.21],[72.1,36.5,0.15],[73,32.6,0.18],[71.5,31,0.22],[71.2,33.6,0.19],[70.5,34.1,0.3],[70.5,34.1,0.3],[70.5,34.1,0.3],[72,36.8,0.4],[76.9,41,0.27],[77.4,37.9,0.35],[74.8,35.4,0.38],[72.8,37.3,0.36],[75.7,40.4,0.27],[77.2,37,0.32],[75.1,34.6,0.37],[74,36.8,0.31],[72,36.8,0.4],[72,36.8,0.4],[72,36.8,0.4]],"d":[[144,83.6,1.48],[145.3,84.8,1.98],[137.1,143.8,2.56],[143.9,146.7,2.34],[136.7,83,0.86],[109.3,90.8,-2.3],[109.3,92.2,-2.99],[109.3,149.5,-3.07],[109.3,153.8,-3.06],[109.3,88.6,-0.22],[75,83.1,-1.42],[73.8,84.3,-1.88],[81.9,143.3,-2.46],[75.1,146.1,-2.23],[82.3,82.5,-0.9],[61.2,65.1,-1.11],[59.5,65.6,-1.44],[71,128.8,-2.08],[61.4,128.2,-1.78],[71.6,68.3,-0.78],[76,47.2,-0.66],[74.7,47.1,-0.93],[82.9,114.6,-1.87],[76.1,110.4,-1.35],[83.3,54.3,-0.44],[110.7,40.1,0.07],[110.7,39.7,0.1],[110.7,108.9,2.36],[110.7,103.3,0.24],[110.7,48.7,0.06],[145,47.7,0.76],[146.2,47.6,1.04],[138.1,115.1,1.9],[144.9,110.9,1.44],[137.7,54.8,0.54],[158.8,65.8,1.18],[160.5,66.3,1.5],[149,129.6,2.14],[158.6,128.9,1.84],[148.4,69,0.84]]},"s5":{"h":[[69.5,39.3,0.27],[73.3,45.3,0.23],[73.6,42.4,0.3],[71.7,38.9,0.33],[70.9,40.2,0.32],[73.1,44.4,0.25],[74.3,41.6,0.29],[72.8,38.4,0.34],[71.5,40.2,0.27],[69.5,39.3,0.27],[69.5,39.3,0.27],[69.5,39.3,0.27],[64.3,40.1,-0.1],[64.7,47,0.01],[64.8,44.2,0.02],[64.7,40.3,0.02],[65.5,41.6,0.03],[65.8,46.3,0.05],[65.9,43.8,0.06],[65.9,40.3,0.04],[65.2,41.6,0.03],[64.3,40.1,-0.1],[64.3,40.1,-0.1],[64.3,40.1,-0.1],[59.5,38.8,-0.37],[56.4,45.1,-0.21],[56.1,42.3,-0.28],[57.9,38.7,-0.31],[59.9,40.6,-0.29],[57.9,45,-0.18],[57,42.3,-0.23],[58.5,39.1,-0.29],[58.8,40.3,-0.24],[59.5,38.8,-0.37],[59.5,38.8,-0.37],[59.5,38.8,-0.37],[58,36.1,-0.37],[53.1,40.7,-0.28],[52.6,37.7,-0.36],[55.2,35.1,-0.39],[57.2,37.8,-0.37],[54.3,41.1,-0.28],[52.8,38,-0.33],[54.9,35.5,-0.38],[56,37,-0.32],[58,36.1,-0.37],[58,36.1,-0.37],[58,36.1,-0.37],[60.5,33.6,-0.19],[56.7,36.3,-0.19],[56.4,33.2,-0.24],[58.3,31.5,-0.26],[59.1,34.9,-0.25],[56.9,37.1,-0.21],[55.7,33.3,-0.24],[57.2,31.6,-0.26],[58.5,33.7,-0.22],[60.5,33.6,-0.19],[60.5,33.6,-0.19],[60.5,33.6,-0.19],[65.7,32.8,0.06],[65.3,34.6,-0.01],[65.2,31.4,-0.01],[65.3,30.2,-0.02],[64.5,33.5,-0.02],[64.2,35.2,-0.04],[64.1,31.1,-0.04],[64.1,29.8,-0.03],[64.8,32.3,-0.02],[65.7,32.8,0.06],[65.7,32.8,0.06],[65.7,32.8,0.06],[70.5,34.1,0.3],[73.6,36.5,0.17],[73.9,33.3,0.21],[72.1,31.8,0.23],[70.1,34.5,0.21],[72.1,36.5,0.15],[73,32.6,0.18],[71.5,31,0.22],[71.2,33.6,0.19],[70.5,34.1,0.3],[70.5,34.1,0.3],[70.5,34.1,0.3],[72,36.8,0.4],[76.9,41,0.27],[77.4,37.9,0.35],[74.8,35.4,0.38],[72.8,37.3,0.36],[75.7,40.4,0.27],[77.2,37,0.32],[75.1,34.6,0.37],[74,36.8,0.31],[72,36.8,0.4],[72,36.8,0.4],[72,36.8,0.4]],"d":[[144,83.6,1.48],[145.3,84.8,1.98],[137.1,143.8,2.56],[143.9,146.7,2.34],[136.7,83,0.86],[109.3,90.8,-2.3],[109.3,92.2,-2.99],[109.3,149.5,-3.07],[109.3,153.8,-3.06],[109.3,88.6,-0.22],[75,83.1,-1.42],[73.8,84.3,-1.88],[81.9,143.3,-2.46],[75.1,146.1,-2.23],[82.3,82.5,-0.9],[61.2,65.1,-1.11],[59.5,65.6,-1.44],[71,128.8,-2.08],[61.4,128.2,-1.78],[71.6,68.3,-0.78],[76,47.2,-0.66],[74.7,47.1,-0.93],[82.9,114.6,-1.87],[76.1,110.4,-1.35],[83.3,54.3,-0.44],[110.7,40.1,0.07],[110.7,39.7,0.1],[110.7,108.9,2.36],[110.7,103.3,0.24],[110.7,48.7,0.06],[145,47.7,0.76],[146.2,47.6,1.04],[138.1,115.1,1.9],[144.9,110.9,1.44],[137.7,54.8,0.54],[158.8,65.8,1.18],[160.5,66.3,1.5],[149,129.6,2.14],[158.6,128.9,1.84],[148.4,69,0.84]]}};
function fe(n,p){const s=SKIN_FILLE[fille(p)]; return s&&skinPret(s)?feuille(n,s):feuille(n,p.skin);}
function ancresDe(p){const s=SKIN_FILLE[fille(p)]; return s&&skinPret(s)?ANCRES_F['s'+s]:ANCRES;}
function portrait(q,x,y,s){
  const F=FILLES[q]; disc(x,y,34*s,34*s,'#2a2038'); G.strokeStyle='#ffd23c';G.lineWidth=2.5;G.beginPath();G.arc(x,y,34*s,0,7);G.stroke();
  G.save();G.beginPath();G.arc(x,y,33*s,0,7);G.clip(); disc(x,y+36*s,26*s,18*s,F.haut); tete(q,x,y-3*s,1.35*s,0,0); G.restore();
}

/* ---------- les cadeaux rien que pour elles ---------- */
function poserSurprises(){
  W.surprises=[];
  const locaux=W.p.filter(p=>!p.gone&&p.seat!==undefined);
  let qui=[...new Set(locaux.map(fille).filter(Boolean))];
  if(!qui.length&&locaux.some(p=>/^romain/.test(sansAccent(p.name))))qui=['emy','elena'];
  qui.forEach((q,i)=>{const p=locaux.find(p=>fille(p)===q)||locaux[0];
    for(const [dx,dy] of [[90+i*40,30-i*90],[-90,40+i*50],[30,100+i*30],[0,-90],[60,0]]){const x=p.x+dx,y=p.y+dy;
      if(W.z.grid[(y/CELL|0)*N+(x/CELL|0)]===FLOOR){W.surprises.push({q,x,y,mi:W.mi});return;}}
    W.surprises.push({q,x:p.x+40,y:p.y+40,mi:W.mi});});
  if(W.surprises.length&&W.round>1)say("UN CADEAU SURPRISE !","Trouvez le paquet à votre nom",3);
}
function stepSurprises(){
  for(const c of (W.surprises||[])){ if(c.pris||c.mi!==W.mi)continue; const p=alive().find(p=>dist(p.x,p.y,c.x,c.y)<46); if(!p)continue;
    c.pris=1; award(p,500,p.x,p.y); p.gren=4; sfx('putake'); sfx('c_'+c.q); if(window.NOEL)sfx('grelots');
    W.booms.push({x:c.x,y:c.y,t:.4,r:70}); say("BRAVO "+FILLES[c.q].nom.toUpperCase()+" !","Ton cadeau : 500 pièces et plein de grenades",3.5); }
}
function dessinSurprises(add){
  for(const c of (W.surprises||[])){ if(c.pris||c.mi!==W.mi)continue; const [x,y]=scr(c.x,c.y);
    add(c.x+c.y,()=>{G.globalCompositeOperation='lighter';halo(x,y-10,40,30,'255,215,90',.6+.3*Math.sin(now*4));G.globalCompositeOperation='source-over';
      cadeau(x,y+4,1.25,c.q==='emy'?0:2); portrait(c.q,x,y-56+Math.sin(now*3)*4,.62); text(x,y-106,"Pour "+FILLES[c.q].nom,'#ffe45a',14);}); }
}

/* ---------- le petit tuto des atouts au debut ---------- */
let guide=null;
function ouvrirGuide(){ guide={t:0,dit:false,histoire:W.mode===5}; }
function dessinGuide(dt){
  if(!guide)return;
  guide.t+=dt; if(!guide.dit&&guide.t>(window.LITE?1.5:.3)){guide.dit=true;play(guide.histoire?'g_av':'g_su');}
  const h=guide.histoire, X=VW/2-350, H=h?462:430, Y=(540-H)/2;
  G.fillStyle='rgba(4,3,8,.72)';G.fillRect(0,0,VW,VH);
  box(X,Y,700,H,16,'rgba(16,12,22,.97)','#ffd23c');
  const qui=[...new Set(W.p.filter(p=>!p.gone&&p.seat!==undefined).map(fille).filter(Boolean))];
  qui.forEach((q,i)=>portrait(q,i?X+650:X+50,Y+40,1));
  text(VW/2,Y+12,qui.length?"COUCOU "+qui.map(q=>FILLES[q].nom.toUpperCase()).join(" ET ")+" !":"AVANT DE PARTIR",'#ff8a78',15);
  text(VW/2,Y+34,"LES ATOUTS : TES SUPER-POUVOIRS",'#ffd23c',26);
  const L=["Te relève tout seul quand tu tombes","Tes tirs sont plus rapides et plus forts","Tu as beaucoup plus de vie","Tu recharges bien plus vite","Tu cours plus vite et tu plonges plus souvent"];
  PERKS.forEach((P,k)=>{const y=Y+74+k*46; box(X+24,y,652,42,10,'rgba(255,255,255,.06)',P.c); perkIcon(X+56,y+21,k,15);
    text(X+92,y+5,P.n,P.c,17,'left'); text(X+92,y+26,L[k],'#fff',13,'left');});
  let y=Y+310;
  text(VW/2,y,"⬆ Achète le même atout plusieurs fois pour l'améliorer (niveau 3 maximum)",'#8f8',16);
  text(VW/2,y+22,"⚡ Allume le courant pour les atouts. Le Second Souffle marche sans.",'#cfe4ff',14);
  text(VW/2,y+40,"Quand le Second Souffle te relève, tu perds tes atouts : rachète-les.",'#cfc6d6',14);
  if(h){y+=64; box(X+24,y-6,652,30,8,'rgba(159,224,255,.12)','#9fe0ff'); text(VW/2,y,"📻 Suis l'histoire de Nina : écoute-la et fais ce que dit l'objectif ◆",'#9fe0ff',15);}
  const m=menuInput();
  const pret=guide.t>.9, b=button(VW/2-130,Y+H-52,260,40,"C'EST PARTI !"+(pads().length?"  (A)":""),true);
  if(pret&&(b||m.a||kp.Enter||kp.Space)){guide=null;taire(/^g_/);kp.Enter=kp.Space=false;click.hit=false;pauseAt=performance.now();sfx('buy');}
}

/* ---------- les rennes zombies du Pere Noel ---------- */
function renne(x,y,q,pas){
  const f=(Math.cos(q.a)-Math.sin(q.a))<0?-1:1, a=pas===undefined?now*13+q.seed:pas;
  G.save();G.translate(x,y);G.scale(f*1.08,1.08);
  const trait=(pts,w,c)=>{G.strokeStyle=c;G.lineWidth=w;G.lineCap='round';G.lineJoin='round';G.beginPath();pts.forEach(([u,v],i)=>i?G.lineTo(u,v):G.moveTo(u,v));G.stroke();};
  const patte=(u,ph,c)=>{const s=Math.sin(a+ph)*9, h=Math.max(0,Math.cos(a+ph))*6; trait([[u,-26],[u+s*.6,-13-h*.5],[u+s,-h]],5,c); disc(u+s,-h,3.2,2.4,'#1c1410');};
  patte(-15,1.6,'#4a3626'); patte(13,4.7,'#4a3626');
  disc(-2,-31,23,13,'#7a5636'); disc(-4,-27,16,7,'#9a7a56'); disc(-23,-35,5,4,'#e8ded0');
  disc(-7,-34,5,3.5,'#5f7a3c'); disc(8,-28,3,2.4,'#7a2018');   /* un peu moisi */
  patte(-11,0,'#7a5636'); patte(17,3.1,'#7a5636');
  trait([[14,-33],[25,-49]],11,'#7a5636');
  disc(29,-53,11,8.5,'#7a5636'); disc(37,-50,7,5,'#9a7a56');
  G.globalCompositeOperation='lighter';halo(43,-51,9,9,'255,40,30',.9);G.globalCompositeOperation='source-over'; disc(43,-51,3.6,3.4,'#ff2a1a');
  disc(31,-55,2.6,2.2,'#ffd23c');disc(31.6,-55,1.1,1.4,'#111');
  trait([[22,-60],[15,-64]],4,'#5a3e28');
  for(const [dx,c] of [[-6,'#8a6a42'],[3,'#c9a468']]){trait([[27+dx*.4,-60],[22+dx,-74],[24+dx,-84]],3,c);trait([[22+dx,-74],[14+dx,-78]],2.6,c);trait([[23+dx,-70],[31+dx,-76]],2.6,c);}
  trait([[18,-45],[27,-39]],4.5,'#c8201c'); disc(23,-39,3,3,'#ffd23c'); disc(17,-42,2.6,2.6,'#ffd23c');
  G.restore();
}
/* ---------- le Pere Noel zombie ---------- */
function pereNoel(x,y,q){
  const f=(Math.cos(q.a)-Math.sin(q.a))<0?-1:1, w=Math.sin(now*6+q.seed), frappe=q.atk>0?Math.sin((1-q.atk/.45)*3.14):0;
  G.save();G.translate(x,y);G.scale(f*1.55,1.55);
  halo(0,-34,56,62,'255,60,40',.35);
  disc(-17,-47,15,17,'#7a5a32'); G.fillStyle='#5c4222';G.fillRect(-22,-66,10,6); cadeau(-19,-58,.55,1);
  for(const [u,s] of [[-8,w],[8,-w]]){G.fillStyle='#b01c18';G.fillRect(u-5,-18,10,13+s*2);disc(u+1,-3+s*2,8,4.5,'#141010');}
  disc(0,-31,19,19,'#c8201c'); disc(7,-31,10,16,'#a81612');
  G.fillStyle='#f2efe6';G.fillRect(-2.5,-48,6,34); disc(0,-14,17,4,'#f2efe6');
  G.fillStyle='#181414';G.fillRect(-18,-30,36,7); G.fillStyle='#ffd23c';G.fillRect(-4,-31,9,9);G.fillStyle='#181414';G.fillRect(-1.5,-29,4,5);
  G.strokeStyle='#c8201c';G.lineWidth=8;G.lineCap='round';
  for(const [e,v] of [[-4,-2],[8,3]]){const hx=25+e*.4+frappe*7,hy=-34+v-frappe*5+w*1.5;G.beginPath();G.moveTo(e,-42);G.lineTo(hx,hy);G.stroke();disc(hx-3,hy,4,4,'#f2efe6');disc(hx+3,hy,5,4.6,'#7ea55a');}
  disc(2,-56,12,11.5,'#86ad62'); disc(9,-50,3,2,'#4f6e38');
  G.fillStyle='#eeeae0';G.beginPath();G.moveTo(-8,-55);G.quadraticCurveTo(-9,-37,4,-34);G.quadraticCurveTo(17,-37,15,-54);G.quadraticCurveTo(8,-47,4,-50);G.quadraticCurveTo(-3,-47,-8,-55);G.fill();
  G.fillStyle='#3a1210';G.beginPath();G.ellipse(7,-47,4,2.4+frappe*2,0,0,7);G.fill();
  for(const u of [3,11]){disc(u,-59,3,2.6,'#201008');G.globalCompositeOperation='lighter';halo(u,-59,6,6,'255,60,30',.9);G.globalCompositeOperation='source-over';disc(u,-59,1.5,1.5,'#ffe060');}
  G.restore();
  bonnet(x+f*3,y-103,1.75,f*.18);
}

/* le bouton ACTION montre ce qu'il va faire */
const PICTOS={"main":"<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path fill=\"#f6c9a4\" stroke=\"#fff\" stroke-width=\"2.5\" d=\"M14 26V14a3 3 0 016 0v9-13a3 3 0 016 0v13-11a3 3 0 016 0v12-7a3 3 0 016 0v15c0 8-5 12-12 12-8 0-10-5-16-14-1-3 3-5 5-2z\"/></svg>","boite":"<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path fill=\"#b9793a\" d=\"M7 21h34v20H7z\"/><path fill=\"#d8953f\" d=\"M7 21c0-18 34-18 34 0z\"/><path stroke=\"#ffd23c\" d=\"M7 21h34M14 11v30M34 11v30\"/><path fill=\"#ffd23c\" stroke=\"#ffd23c\" d=\"M21 22h6v8h-6z\"/></svg>","porte":"<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path fill=\"#8a5a30\" d=\"M11 6h26v38H11z\"/><path d=\"M5 44h38\"/><circle cx=\"30\" cy=\"26\" r=\"2.5\" fill=\"#ffd23c\"/></svg>","courant":"<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path fill=\"#ffd23c\" d=\"M27 3L9 27h13l-3 18 20-27H26z\"/></svg>","forge":"<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path fill=\"#aab4c0\" d=\"M6 18h36c-2 8-8 9-13 10v7l8 7H13l8-7v-7c-7-1-12-4-15-10z\"/><path stroke=\"#ffa020\" d=\"M16 6l3 5M25 4v7M34 6l-3 5\"/></svg>","reparer":"<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path fill=\"#b9793a\" d=\"M5 28h38v7H5zM5 38h38v6H5z\"/><path fill=\"#aab4c0\" d=\"M18 4h18v10H18z\"/><path stroke=\"#c98a4a\" stroke-width=\"5\" d=\"M25 15L14 27\"/></svg>","relever":"<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path fill=\"#ff4a4a\" d=\"M24 42C8 31 6 24 6 17c0-11 14-13 18-3 4-10 18-8 18 3 0 7-2 14-18 25z\"/><path d=\"M24 18v14M17 25h14\"/></svg>","balles":"<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path fill=\"#ffd23c\" stroke-width=\"2\" d=\"M7 22c0-10 3-14 5-16 2 2 5 6 5 16v20H7zM19 22c0-10 3-14 5-16 2 2 5 6 5 16v20H19zM31 22c0-10 3-14 5-16 2 2 5 6 5 16v20H31z\"/></svg>","arme":"<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path fill=\"#dfe6ee\" stroke-width=\"2\" d=\"M4 14h40v10H24l-5 17H9l5-17H4z\"/><path d=\"M26 25c0 8-4 8-7 7\"/></svg>","bus":"<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path fill=\"#e8b020\" d=\"M5 12h36c3 4 3 12 3 22H5z\"/><path fill=\"#9fe0ff\" d=\"M10 17h8v8h-8zM22 17h8v8h-8zM34 17h6v8h-6z\"/><circle cx=\"14\" cy=\"36\" r=\"5\" fill=\"#222\"/><circle cx=\"35\" cy=\"36\" r=\"5\" fill=\"#222\"/></svg>","atout0":"<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"7\" y=\"7\" width=\"34\" height=\"34\" rx=\"8\" fill=\"#40a8ff\" stroke=\"#fff\"/><g transform=\"translate(9.6 9.6) scale(.6)\" stroke-width=\"3\"><path d=\"M24 13v22M13 24h22\" stroke-width=\"7\"/></g></svg>","atout1":"<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"7\" y=\"7\" width=\"34\" height=\"34\" rx=\"8\" fill=\"#ffa020\" stroke=\"#fff\"/><g transform=\"translate(9.6 9.6) scale(.6)\" stroke-width=\"3\"><path fill=\"#fff\" d=\"M13 40V20c0-7 4-12 5-12s5 5 5 12v20zM27 40V20c0-7 4-12 5-12s5 5 5 12v20z\"/></g></svg>","atout2":"<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"7\" y=\"7\" width=\"34\" height=\"34\" rx=\"8\" fill=\"#ff3830\" stroke=\"#fff\"/><g transform=\"translate(9.6 9.6) scale(.6)\" stroke-width=\"3\"><path fill=\"#fff\" d=\"M24 6l15 6c0 16-5 25-15 30C14 37 9 28 9 12z\"/></g></svg>","atout3":"<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"7\" y=\"7\" width=\"34\" height=\"34\" rx=\"8\" fill=\"#40e060\" stroke=\"#fff\"/><g transform=\"translate(9.6 9.6) scale(.6)\" stroke-width=\"3\"><path fill=\"#fff\" d=\"M28 4L11 27h11l-3 17 18-25H27z\"/></g></svg>","atout4":"<svg viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"7\" y=\"7\" width=\"34\" height=\"34\" rx=\"8\" fill=\"#d9b800\" stroke=\"#fff\"/><path fill=\"#fff\" d=\"M17 14h7l1 11c8 1 11 4 11 9H17z\"/><path d=\"M10 20h4M10 26h3M10 32h4\"/></svg>"};
function pictoDe(t){
  if(!t)return 'main'; const k=PERKS.findIndex(P=>t.startsWith(P.n)); if(k>=0)return 'atout'+k;
  if(/^Il faut d'abord|^Allumer|il faut le courant/.test(t))return 'courant';
  if(/^Boîte|^Prendre : /.test(t))return 'boite'; if(/porte/.test(t))return 'porte';
  if(/^(Forger|Surforger|Mod |Changer le mod|Reprendre|Forge)/.test(t))return 'forge';
  if(/^Réparer/.test(t))return 'reparer'; if(/^Relever/.test(t))return 'relever'; if(/^Balles/.test(t))return 'balles';
  if(/bus/i.test(t))return 'bus'; if(/^Ramasser (?!l)|^[^:]+ : \d+$/.test(t))return 'arme';
  return 'main';
}
let pictoVu='main';
const bulles={};
function bulle(p,x,y){
  const k=pictoDe(p.prompt); let i=bulles[k];
  if(!i){ let s=PICTOS[k]; if(!s.includes('xmlns'))s=s.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'); i=bulles[k]=new Image(); i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.replace('<svg','<svg width="96" height="96"')); }
  const manette=pads().length||XBOX, b=Math.sin(now*5)*2; y+=b;
  box(x-34,y-24,68,44,12,'rgba(10,8,14,.92)','#9fe0ff');
  G.fillStyle='rgba(10,8,14,.92)';G.beginPath();G.moveTo(x-7,y+19);G.lineTo(x+7,y+19);G.lineTo(x,y+28);G.closePath();G.fill();
  if(i.complete&&i.width)G.drawImage(i,x-31,y-19,34,34);
  disc(x+17,y-2,11,11,manette?'#2e9e3a':'#3a4658'); text(x+17,y-10,manette?"A":nomTouche(KB.use),'#fff',14);
}
setInterval(()=>{
  document.body.classList.toggle('guide',!!guide&&state==='play');
  if(!document.body.classList.contains('touch')||!W||state!=='play')return;
  const p=W.p.find(p=>p.seat!==undefined&&seats[p.seat]&&seats[p.seat].src==='touch')||W.p.find(p=>p.seat!==undefined);
  document.body.classList.toggle('fromage',!!(p&&(p.from||p.cheese)));
  const bf=document.querySelector('#touch [data-k=cheese]'); if(bf){bf.classList.toggle('vide',!(p&&p.cheese)); document.getElementById('nbf').textContent=p&&p.cheese||'';}
  const k=pictoDe(p&&p.prompt);
  if(k!==pictoVu){pictoVu=k; document.querySelector('#touch [data-k=use]').innerHTML=PICTOS[k];}
},150);
