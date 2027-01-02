"use strict";
/* radio, extraction en helico et histoire de la Grande Tournee */
const spotC=[];
function spots(mi){
  if(spotC[mi])return spotC[mi];
  const m=MAPS[mi],g=Array.from(m.g,Number),doorSet=new Set();
  for(const d of m.doors)for(const [x,y] of d.c)doorSet.add(y*N+x);
  const flood=open=>{const d=new Int16Array(N*N).fill(-1),st=m.start[1]*N+m.start[0],q=[st];d[st]=0;
    for(let h=0;h<q.length;h++){const c=q[h];for(const n of [c-1,c+1,c-N,c+N])if(n>0&&n<N*N&&d[n]<0&&(doorSet.has(n)?open:g[n]===FLOOR)){d[n]=d[c]+1;q.push(n);}}return d;};
  const near=flood(false),all=flood(true),X=c=>c%N,Y=c=>c/N|0,cells=[...Array(N*N).keys()];
  const around=(c,f)=>[-1,0,1].every(j=>[-1,0,1].every(i=>f(c+i+j*N)));
  const wallSpot=(c,d)=>d[c]>=0&&!doorSet.has(c)&&g[c]===FLOOR&&g[c-N]===WALL&&g[c-N-1]===WALL&&g[c-N+1]===WALL&&around(c,n=>g[n]!==OBJ&&g[n]!==WINDOW&&!doorSet.has(n));
  const taken=[], far=c=>taken.every(t=>Math.abs(X(c)-X(t))+Math.abs(Y(c)-Y(t))>4);
  const pick=(list,score)=>{let best=list[0],bv=-1e9;for(const c of list){const v=score(c);if(v>bv){bv=v;best=c;}}if(best!==undefined)taken.push(best);return best;};
  const xy=c=>c===undefined?[m.start[0],m.start[1]]:[X(c),Y(c)];
  const s={};
  s.radio=xy(pick(cells.filter(c=>wallSpot(c,near)),c=>-Math.abs(near[c]-4)));
  s.mark=xy(pick(cells.filter(c=>wallSpot(c,all)&&far(c)),c=>all[c]));
  const open=c=>all[c]>=0&&around(c,n=>g[n]===FLOOR&&!doorSet.has(n));
  s.brazier=xy(pick(cells.filter(c=>open(c)&&far(c)),c=>-Math.abs(all[c]-11)));
  s.bells=[];
  for(let k=0;k<4;k++)s.bells.push(xy(pick(cells.filter(c=>open(c)&&far(c)&&all[c]<30),c=>Math.min(...taken.map(t=>Math.abs(X(c)-X(t))+Math.abs(Y(c)-Y(t)))))));
  s.lz=findLZ(m,g,near)||findLZ(m,g,all);
  return spotC[mi]=s;
}
function findLZ(m,g,d){
  let best=null,bv=1e9;
  const props=new Set(m.props.map(p=>p[3]*N+p[2]));
  for(const [W_,H_] of [[5,4],[4,4],[4,3],[3,3]]){
    for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]])for(let y=2;y<N-2;y++)for(let x=2;x<N-2;x++){
      const c=y*N+x; if(d[c]<0||g[c]!==FLOOR)continue;
      let gate=[],k=1; while(k<=3&&g[c+(dx+dy*N)*k]===WALL){gate.push([x+dx*k,y+dy*k]);k++;}
      if(!gate.length||g[c+(dx+dy*N)*k]!==EXT)continue;
      const px=-dy,py=dx, side=gate.map(([a,b])=>[a+px,b+py]);
      if(!side.every(([a,b])=>g[b*N+a]===WALL)||d[c+px+py*N]<0)continue;
      gate=gate.concat(side);
      const ex=x+dx*k,ey=y+dy*k;
      const rx=dx?(dx>0?ex:ex-W_+1):ex-(W_>>1), ry=dy?(dy>0?ey:ey-H_+1):ey-(H_>>1);
      if(rx<1||ry<1||rx+W_>N-1||ry+H_>N-1)continue;
      let ok=true; for(let j=0;j<H_&&ok;j++)for(let i=0;i<W_&&ok;i++){const n=(ry+j)*N+rx+i; if(g[n]!==EXT||props.has(n))ok=false;}
      if(ok&&d[c]<bv){bv=d[c];best={x:rx,y:ry,w:W_,h:H_,gate,door:[x,y]};}
    }
    if(best)return best;
  }
  return null;
}
const padCenter=mi=>{const l=spots(mi).lz;return [(l.x+l.w/2)*CELL,(l.y+l.h/2)*CELL];};
function openExit(mi){
  const z=W.zones[mi],l=spots(mi).lz; if(!l||z.lz)return; z.lz=true;
  for(const [a,b] of l.gate)z.grid[b*N+a]=FLOOR;
  for(let j=0;j<l.h;j++)for(let i=0;i<l.w;i++)z.grid[(l.y+j)*N+l.x+i]=FLOOR;
  flow=null; mini.t=-9;
}

/* ---------- la voix ---------- */
const CHUTE=k=>(NINA_DUREE[k]||NINA[k].length*.07)+.5;
function newQuest(){return {s:0,souls:[0,0,0],ring:0,order:[0,1,2,3].sort(()=>Math.random()-.5),t:0,on:false,core:false,waitSaid:false,add:0,f:0,ft:0,mc:0,mx:0,my:0};}
/* Nina commente ce qui se passe vraiment */
function arriveTalk(){
  if(W.q&&W.q.f)return;
  souvenir();
  if(MAPS[W.mi].road){nina("n_road",2);return;}
  if(W.mode===5&&W.q.s===1){nina(W.z.found?"n_have":"n_near",2); zoneSignal();}
  if(!W.z.power)nina("n_nopower",2);
}
const CHAT=["n_chat1","n_chat2","n_chat3","n_chat4","n_chat5"];
function chatter(dt){
  if(W.chatT===undefined){W.chatT=45;W.chatN=irand(CHAT.length);}
  W.chatT-=dt; if(W.q&&(W.q.f||(W.mode===5&&W.q.s>=4)))return; if(W.chatT<=0&&!W.sub&&!W.nq.length&&W.round>=2){W.chatT=rand(75,120); let k=CHAT[W.chatN++%CHAT.length]; if(k==="n_chat2"&&W.z.bg===7)k=CHAT[W.chatN++%CHAT.length]; nina(k);}
}
/* ou chercher : la direction, vue a l'ecran, depuis le premier joueur */
function zoneSignal(){
  if(W.z.found||MAPS[W.mi].road)return; const s=pieceSpot(W.mi),p=alive()[0]; if(!p)return;
  const dx=center(s[0])-p.x,dy=center(s[1])-p.y,u=dx-dy,v=(dx+dy)*.52, d=Math.round(Math.atan2(v,u)/(Math.PI/4));
  const ou=["à droite","en bas à droite","en bas","en bas à gauche","à gauche","en haut à gauche","en haut","en haut à droite"][(d+8)%8];
  say("SIGNAL DE LA PIÈCE",Math.hypot(u,v)<200?"Tout près de vous, regardez par terre !":"Cherchez "+ou,4);
}
/* les pieces doivent se voir (jamais derriere un mur, on est en vue de biais) mais elles changent de
   cachette a chaque partie : il faut fouiller. Le tirage vient de la graine, pareil chez tous les joueurs */
const PIECES={};
function pieceSpot(mi){
  const key=W.seed+":"+mi; if(PIECES[key])return PIECES[key];
  const m=MAPS[mi], at=(x,y)=>x>=0&&y>=0&&x<40&&y<40?m.g[y*40+x]:'0';
  const free=(x,y)=>[[0,0],[1,0],[0,1],[1,1],[2,1],[1,2],[2,2]].every(([a,b])=>at(x+a,y+b)==='1')&&!(m.props||[]).some(p=>Math.abs(p[2]-x-1)<=1&&Math.abs(p[3]-y-1)<=1);
  const portes=new Set(); for(const d of m.doors)for(const [x,y] of d.c)portes.add(x+","+y);   /* la premiere (bunker) sans porte a acheter */
  const Q=[[m.start[0],m.start[1],0]],seen=new Set([m.start[0]+','+m.start[1]]),spots=[];
  for(let h=0;h<Q.length;h++){const [x,y,d]=Q[h]; if(free(x,y))spots.push([x,y,d]);
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b,k=u+','+v;if(!seen.has(k)&&(at(u,v)==='1'||at(u,v)==='4')&&!(mi===5&&portes.has(k))){seen.add(k);Q.push([u,v,d+1]);}}}
  const max=spots.reduce((n,s)=>Math.max(n,s[2]),0); let list=spots.filter(s=>s[2]>=max*.4); if(!list.length)list=spots;
  let r=(W.seed+mi*104729)>>>0; for(let i=0;i<3;i++)r=(Math.imul(r,1664525)+1013904223)>>>0;
  return PIECES[key]=list.length?list[r/4294967296*list.length|0].slice(0,2):m.secret;
}
function initStory(){ W.q=newQuest(); W.heli={st:0,t:0,mi:0,due:0}; W.vote=null; W.sub=null; W.nq=[]; W.win=0; W.radioSaid=false; W.p.forEach(p=>p.aboard=false); if(W.mode===5)prologue(); }
/* Nina ne radote pas : les petites phrases une seule fois par partie */
const UNE={n_ted:1,n_dogs:1,n_road:1,n_bus1:1,n_bus2:1,n_chat1:1,n_chat2:1,n_chat3:1,n_chat4:1,n_chat5:1,n_down:240,n_nopower:150,n_near:90,n_have:90};
function nina(k,d,now_){ const u=UNE[k]; if(u){W.said=W.said||{}; const v=W.said[k]; if(v!==undefined&&(u===1||W.t-v<u))return; W.said[k]=W.t;}
  if(now_){W.nq=W.nq.filter(n=>n.h);if(!(W.sub&&W.sub.h))W.sub=null;} W.nq.push({k,d:d||0}); }
function stepVoice(dt){
  if(W.sub){W.sub.t-=dt;if(W.sub.t<=0)W.sub=null;}
  while(W.nq[0]){const k=quiLeDit(W.nq[0].k); if(k){W.nq[0].k=k;break;} W.nq.shift();}
  const n=W.nq[0]; if(!n)return; n.d-=dt;
  if(n.d<=0&&!W.sub&&!voixOccupee()){W.nq.shift();W.sub={k:n.k,t:n.h?CHUTE(n.k)-.35:CHUTE(n.k),h:n.h,n:(W.subN=(W.subN||0)+1)};sfx(n.k);if(actx)for(const s of W.nq.slice(0,2))load(s.k);}
}

/* ---------- ce que la radio, les cloches et l'helico proposent ---------- */
const extractOK=()=>!MAPS[W.mi].road&&!(W.q&&W.q.f)&&(W.round>=10||(W.mode===5&&W.q.s>=8));
const BELLS=[["rouge","#ff4438"],["bleue","#3fa9ff"],["verte","#52e06a"],["jaune","#ffd23c"]];
const soulNeed=()=>14+4*np();
function objective(){
  if(!W||W.mode!==5||!W.q)return "";
  const q=W.q;
  if(q.f)return OBJ_FIN[q.f-1];
  return ["Rétablir le courant du bunker","Trouver les pièces de l'émetteur : "+(W.pieces||0)+" / 5"+(MAPS[W.mi].road?"":(W.z.found?" (celle d'ici est prise)":" (il y en a une ici)")),"Apporter les pièces à la radio du bunker",
    q.souls.every(v=>v>=soulNeed())?"Survivre jusqu'à la manche 12":"Allumer les brasiers (ferme, mine, ville) : "+q.souls.filter(v=>v>=soulNeed()).length+" / 3",
    "Sonner les 4 cloches du cimetière dans le bon ordre : "+q.ring+" / 4","Rapporter le cristal au bunker, à pied",
    q.on?"Protéger la radio : "+Math.ceil(q.t)+" s":"Lancer l'émission à la radio du bunker (manche 16)","Abattre le Veilleur, au bunker","Histoire terminée : partez en hélico quand vous voulez"][q.s];
}
const OBJ_VOICE=["n_hello","n_parts","n_bring","n_souls","n_bells","n_core","n_ready","n_again","n_end"];
function questStep(n,k,d){W.q.s=n;W.nq=W.nq.filter(x=>x.h);if(!(W.sub&&W.sub.h))W.sub=null;conte(CHAPITRES[n]||[k],d);sfx("round");}
function questOffers(p,off){
  const mi=W.mi,q=W.q,tour=W.mode===5; if(MAPS[mi].marais)return marOffers(p,off);
  if(MAPS[mi].maison){const h=W.heli; if(h.st===3&&h.mi===mi){const [cx,cy]=padCenter(mi); off(cx/CELL-.5,cy/CELL-.5,150,"Monter dans l'hélico",()=>{p.aboard=true;p.down=0;p.x=cx;p.y=cy;sfx("board");});} return;}
  if(MAPS[mi].road)return;
  const S=spots(mi),h=W.heli;
  if(h.st===3&&h.mi===mi&&W.z.lz){const [cx,cy]=padCenter(mi); off(cx/CELL-.5,cy/CELL-.5,150,"Monter dans l'hélico",()=>{p.aboard=true;p.down=0;p.x=cx;p.y=cy;sfx("board");});}
  /* une pièce de l'émetteur : on la ramasse exprès */
  if(tour&&q.s===1&&!W.z.found&&MAPS[mi].secret){const [px,py]=pieceSpot(mi); off(px,py,70,"Ramasser la pièce de radio",()=>{
    if(W.z.found)return; W.z.found=true; W.pieces++; sfx("putake"); sfx("bell"); W.booms.push({x:center(px),y:center(py),t:.4,r:60,blue:true});
    say("PIÈCE "+W.pieces+" / 5","Un morceau de l'émetteur",3); if(W.pieces<5)nina("n_part",.3); });}
  const [rx,ry]=S.radio;
  if(tour&&mi===5&&q.s===2)off(rx,ry,90,"Poser les cinq pièces sur la radio",()=>questStep(3,"n_souls"));
  else if(tour&&mi===5&&q.s===5)off(rx,ry,90,"Poser le cristal",()=>{q.core=false;questStep(6,"n_ready");});
  else if(tour&&mi===5&&q.s===6&&!q.on&&W.round>=16)off(rx,ry,90,"Lancer l'émission (2 minutes à tenir)",()=>{q.on=true;q.t=120;conte(['n_defend','n_P02',...NN(15),...J(22,23)],0);sfx("power");});
  else if(extractOK()&&!h.st&&!W.vote)off(rx,ry,90,"Radio : appeler l'hélicoptère",()=>{W.vote={t:32,yes:0,mi,arm:1.5};nina("n_vote",0,true);});
  else off(rx,ry,80,tour&&q.s<8?"Écouter Nina":"Radio",()=>{ if(W.sub)return; if(tour&&q.s===1){ if(!W.z.power)nina("n_nopower"); nina(W.z.found?"n_have":"n_near"); zoneSignal(); } else if(tour)nina(OBJ_VOICE[q.s]); else if(extractOK()&&h.st)say("L'HÉLICO EST EN ROUTE","",2); else say("La radio est muette","Elle se réveillera vers la manche 10",2); });
  if(tour&&mi===9&&q.s===4)S.bells.forEach(([x,y],i)=>off(x,y,80,"Sonner la cloche "+BELLS[i][0],()=>{
    if(W.bellCd>W.t)return; W.bellCd=W.t+.8; sfx("bell");
    if(q.order[q.ring]===i){q.ring++; if(q.ring===4){q.core=true;questStep(5,"n_core",1);}}
    else {q.ring=0;nina("n_wrong",0,true);for(let n=0;n<3+np();n++){const s=freeSpot(180,360);if(s)dog(s[0],s[1],200+W.round*60);}}}));
}

/* ---------- avancement ---------- */
function stepVote(inputs,dt){
  const v=W.vote; if(!v)return inputs;
  v.t-=dt; v.arm-=dt; let cancel=v.mi!==W.mi||v.t<=0;
  const out=W.p.map((p,i)=>{const inp=inputs[i]||NOIN; if(p.gone||p.dead)return inp;
    if(v.arm<=0){ if(inp.pKnife)cancel=true; else if(inp.pUse)v.yes|=1<<i; }
    return Object.assign({},inp,{pUse:false,pKnife:false,use:false});});
  if(cancel){W.vote=null;nina("n_no",0,true);sfx("deny");}
  else if(W.p.every((p,i)=>p.gone||p.dead||(v.yes&(1<<i)))){
    W.vote=null;W.heli={st:1,t:0,mi:v.mi,due:W.round+2};openExit(v.mi);sfx("door");shake=.3;nina("n_yes",0,true);say("HÉLICO DEMANDÉ","Il arrive dans 2 manches",4);}
  return out;
}
function stepStory(dt){
  stepVoice(dt);
  const q=W.q,h=W.heli,tour=W.mode===5;
  if(!W.radioSaid&&W.round>=10&&!MAPS[W.mi].road){W.radioSaid=true;sfx("power");nina("n_radio",4);say("LA RADIO GRÉSILLE","L'extraction est possible",4);}
  if(tour){
    if(q.s===0&&W.zones[5]&&W.zones[5].power)questStep(1,"n_parts",3);
    else if(q.s===1&&W.pieces>=5)questStep(2,"n_bring",1);
    else if(q.s===3){
      const k=W.mi-6;
      if(k>=0&&k<3&&q.souls[k]<soulNeed()){const [bx,by]=spots(W.mi).brazier;
        for(const z of W.zb)if(z.dead&&!z.counted){z.counted=true;if(dist(z.x,z.y,center(bx),center(by))<260&&q.souls[k]<soulNeed()){q.souls[k]++;parts.push({x:center(bx),y:center(by),t:"+1 âme",l:.9,c:'#7fe8ff'});if(q.souls[k]===soulNeed()){sfx("power");nina("n_soul",0,true);unefois('flamme',[...NN(10),...J(13,14)],1);}}}}
      if(q.souls.every(v=>v>=soulNeed())){ if(W.round>=12)questStep(4,"n_bells",4); else if(!q.waitSaid){q.waitSaid=true;nina("n_wait",4);} }
    }
    else if(q.s===6&&q.on&&W.mi===5){
      const [x,y]=spots(5).radio;
      if(alive().some(p=>dist(p.x,p.y,center(x),center(y))<430)){
        q.t-=dt; q.add-=dt; if(q.add<=0&&W.zb.length<26+3*np()){q.add=2.2/(1+.3*(np()-1));spawnZ();}
        if(q.t<=0){q.on=false;questStep(7,"n_boss");spawnBoss();}
      }
    }
    else if(q.s===7&&W.mi===5&&!W.zb.some(z=>z.boss&&!z.dead)){spawnBoss();nina("n_again",0,true);}
  }
  stepFin(dt);
  /* l'helico */
  const here=W.heli.mi===W.mi;
  if(q.f){ if(W.heli.st>=2&&here){W.chop=(W.chop||0)-dt;if(W.chop<=0){W.chop=1.9;sfx("heli");}} return; }
  if(h.st===1&&W.round>=h.due){h.st=2;h.t=0;nina("n_heli",0,true);say("L'HÉLICO ARRIVE","Montez tous à bord !",4);}
  else if(h.st===2){h.t+=dt;if(h.t>=5){h.st=3;h.t=150;}}
  else if(h.st===3){h.t-=dt;
    const in_=W.p.filter(p=>p.aboard&&!p.gone);
    if(in_.length&&(h.t<=0||W.p.every(p=>p.gone||p.dead||p.aboard))){h.st=4;h.t=0;nina("n_win",0,true);}
    else if(h.t<=0){h.st=0;nina("n_gone",0,true);}
  }
  else if(h.st===4){h.t+=dt;if(h.t>=4.2&&!W.over){W.win=1;W.over=.01;stopMusic();sfx("roundend");
    if(W.round>best){best=W.round;try{localStorage.setItem('bz_best',best);}catch(e){}}}}
  if(h.st>=2&&here){W.chop=(W.chop||0)-dt;if(W.chop<=0){W.chop=1.9;sfx("heli");}}
}

/* ---------- dessin ---------- */
function drawPad(){
  if(!W.z.lz||(MAPS[W.mi].road&&!MAPS[W.mi].maison))return; const l=spots(W.mi).lz;
  G.save();G.transform(C,C*SE,-C,C*SE,-camu,-camv);
  G.fillStyle='#4a4d52';G.fillRect(l.x*CELL,l.y*CELL,l.w*CELL,l.h*CELL);
  for(const [a,b] of l.gate){G.fillStyle='#57544c';G.fillRect(a*CELL,b*CELL,CELL,CELL);}
  G.strokeStyle='#e8c030';G.lineWidth=7;G.setLineDash([26,18]);G.strokeRect(l.x*CELL+10,l.y*CELL+10,l.w*CELL-20,l.h*CELL-20);G.setLineDash([]);
  const [cx,cy]=padCenter(W.mi),r=Math.min(l.w,l.h)*CELL*.34;G.strokeStyle='#eee';G.lineWidth=9;G.beginPath();G.arc(cx,cy,r,0,7);G.stroke();
  G.beginPath();G.moveTo(cx-r*.4,cy-r*.55);G.lineTo(cx-r*.4,cy+r*.55);G.moveTo(cx+r*.4,cy-r*.55);G.lineTo(cx+r*.4,cy+r*.55);G.moveTo(cx-r*.4,cy);G.lineTo(cx+r*.4,cy);G.stroke();
  G.restore();
  const on=(now*2|0)%2;
  for(const [i,j] of [[0,0],[1,0],[0,1],[1,1],[.5,0],[.5,1],[0,.5],[1,.5]]){const [x,y]=scr((l.x+i*l.w)*CELL,(l.y+j*l.h)*CELL);G.globalCompositeOperation='lighter';halo(x,y,22,13,on?'90,255,110':'255,200,60',.8);G.globalCompositeOperation='source-over';disc(x,y,3,2,'#fff');}
}
function drawStory(add,label){
  const mi=W.mi,m=MAPS[mi],tour=W.mode===5,q=W.q; if(m.road||!q)return;
  const S=spots(mi);
  const wall=c=>{const [x,y]=scr(center(c[0]),c[1]*CELL+2);return [x,y-36];};
  { const [x,y]=wall(S.radio),live=extractOK()||(tour&&q.s<8&&mi===5);
    add(center(S.radio[0])+S.radio[1]*CELL+8,()=>{
      if(live){G.globalCompositeOperation='lighter';halo(x,y,46,34,'90,255,160',.4+.2*Math.sin(now*5));G.globalCompositeOperation='source-over';}
      box(x-22,y-12,44,28,4,'#3c4a2e','#141a0e');disc(x-10,y+2,8,8,'#15180f');for(let i=-2;i<3;i++){G.fillStyle='#5d6b47';G.fillRect(x-16,y+2+i*3,12,1);}
      G.fillStyle=live?'#a8f0b0':'#333';G.fillRect(x+2,y-6,16,9);disc(x+6,y+10,3,3,'#c9c2a8');disc(x+15,y+10,3,3,'#c9c2a8');
      G.strokeStyle='#bbb';G.lineWidth=2;G.beginPath();G.moveTo(x+18,y-12);G.lineTo(x+30,y-38);G.stroke();disc(x+30,y-38,2.5,2.5,live&&(now*3|0)%2?'#ff4030':'#777');
      if(live){label(x,y-58,'RADIO','#9fffb4',14);G.strokeStyle='rgba(160,255,190,.7)';for(let k=0;k<2;k++){const r=6+((now*18+k*9)%18);G.globalAlpha=1-r/26;G.beginPath();G.arc(x+30,y-38,r,-2.2,.3);G.stroke();}G.globalAlpha=1;}
    });}
  if(!tour)return;
  if(q.s===1&&!W.z.found&&m.secret&&!m.road){const sp=pieceSpot(mi),[x,y]=scr(center(sp[0]),center(sp[1]));
    add(center(sp[0])+center(sp[1])+6,()=>{       /* le morceau de radio : visible, sans être un phare */
      const b=Math.sin(now*3)*2.5, Y=y-12+b, p=.5+.25*Math.sin(now*3);
      disc(x,y+2,14,6,'rgba(0,0,0,.4)');
      G.globalCompositeOperation='lighter';halo(x,Y,30,24,'120,220,255',p*.7);G.globalCompositeOperation='source-over';
      box(x-13,Y-9,26,17,4,'#4f6a66','#a8e8ff');disc(x-5,Y,4.5,4.5,'#16201e');disc(x-5,Y,2,2,'#9fe8ff');G.fillStyle='#e8c85a';G.fillRect(x+2,Y-4,7,3);G.fillRect(x+2,Y+2,7,2);
      G.strokeStyle='#cfe8f0';G.lineWidth=2;G.beginPath();G.moveTo(x+8,Y-9);G.lineTo(x+15,Y-22);G.stroke();disc(x+15,Y-22,2.4,2.4,(now*2|0)%2?'#ff5040':'#803028');
      const me=W.p.find(p=>!p.dead&&!p.gone); if(me&&dist(me.x,me.y,center(sp[0]),center(sp[1]))<210)label(x,Y-34,'PIÈCE DE RADIO','#bfefff',13);});}
  if(q.s>=4&&mi>=5&&mi<=8){const bell=q.order[mi-5],[x,y]=wall(S.mark);
    add(center(S.mark[0])+S.mark[1]*CELL+8,()=>{box(x-19,y-24,38,42,3,'#d9d0b8','#5a5040');disc(x,y-7,12,12,BELLS[bell][1]);text(x,y+4,["I","II","III","IV"][mi-5],'#222',14);});}
  if(q.s>=3&&mi>=6&&mi<=8){const [bx,by]=S.brazier,[x,y]=scr(center(bx),center(by)),n=q.souls[mi-6],full=n>=soulNeed();
    add(center(bx)+center(by),()=>{disc(x,y+2,22,11,'rgba(0,0,0,.4)');G.strokeStyle='#222';G.lineWidth=4;for(const d of [-13,0,13]){G.beginPath();G.moveTo(x+d*.5,y-22);G.lineTo(x+d,y);G.stroke();}
      disc(x,y-24,20,10,'#3a3028');disc(x,y-27,15,7,full?'#1a4a60':'#181410');
      if(full){G.globalCompositeOperation='lighter';for(let k=0;k<5;k++){const t=(now*1.8+k*.2)%1;halo(x+Math.sin(k*2+now*5)*9,y-30-t*60,14*(1-t)+4,20*(1-t)+5,'80,220,255',1-t);}G.globalCompositeOperation='source-over';}
      else {G.strokeStyle='rgba(120,230,255,.35)';G.setLineDash([6,8]);G.lineWidth=2;G.beginPath();G.ellipse(x,y,260*C*1.41,260*C*SE*1.41,0,0,7);G.stroke();G.setLineDash([]);label(x,y-76,n+' / '+soulNeed(),'#9fe8ff',14);}});}
  if(q.s>=4&&mi===9)S.bells.forEach(([bx,by],i)=>{const [x,y]=scr(center(bx),center(by)),c=BELLS[i][1];
    add(center(bx)+center(by),()=>{disc(x,y+2,24,12,'rgba(0,0,0,.4)');G.strokeStyle='#4a3622';G.lineWidth=6;G.beginPath();G.moveTo(x-20,y);G.lineTo(x-20,y-64);G.lineTo(x+20,y-64);G.lineTo(x+20,y);G.stroke();
      const sw=W.t<(W.bellCd||0)?Math.sin(now*22)*3:0;G.fillStyle=c;G.beginPath();G.moveTo(x-6+sw,y-58);G.quadraticCurveTo(x-10+sw,y-34,x-17+sw,y-28);G.lineTo(x+17+sw,y-28);G.quadraticCurveTo(x+10+sw,y-34,x+6+sw,y-58);G.closePath();G.fill();disc(x+sw*2,y-26,4,4,'#222');
      G.globalCompositeOperation='lighter';halo(x,y-44,30,30,i===0?'255,70,60':i===1?'70,170,255':i===2?'80,255,110':'255,215,60',.35);G.globalCompositeOperation='source-over';});});
}
function drawHeli(add){
  const h=W.heli; if(!h||h.st<2||h.mi!==W.mi)return;
  const [cx,cy]=padCenter(W.mi),[x,y]=scr(cx,cy);
  const up=h.st===2?Math.pow(1-Math.min(1,h.t/5),2)*430:(h.st===4?Math.pow(h.t/4,2)*520:0);
  add(cx+cy+40,()=>{
    disc(x,y+6,110*(1-up/900),46*(1-up/900),'rgba(0,0,0,.4)');
    const Y=y-up+(h.st===3?0:Math.sin(now*9)*3),k=1.25,i=img.heli;
    if(i&&i.width)G.drawImage(i,x-240*k,Y-270*k+10,480*k,380*k);
    const rot=(hx,hy,rx,ry,a)=>{G.strokeStyle='rgba(20,22,26,.85)';G.lineWidth=5;for(let n=0;n<4;n++){const t=a+n*1.5708;G.beginPath();G.moveTo(hx,hy);G.lineTo(hx+Math.cos(t)*rx,hy+Math.sin(t)*ry);G.stroke();}G.strokeStyle='rgba(200,215,230,.22)';G.lineWidth=2;G.beginPath();G.ellipse(hx,hy,rx,ry,0,0,7);G.stroke();};
    const spd=h.st===3?9:24;
    rot(x+3*k,Y-118*k+10,170,62,now*spd);
    rot(x+129*k,Y-113*k+10,17,44,now*spd*1.7);
    G.globalCompositeOperation='lighter';halo(x-30,y+4,130,56,'255,240,190',.35);G.globalCompositeOperation='source-over';
    const n=W.p.filter(p=>p.aboard).length,tot=W.p.filter(p=>!p.gone&&!p.dead).length;
    if(h.st===3)text(x,Y-200,'À BORD '+n+' / '+tot,'#ffe070',18);
  });
}
const COULEUR={'LE PÈRE':'#ffc98a','LE NARRATEUR':'#ff8a7a','MAX':'#8fc8ff','LÉO':'#ffe27a','LILA':'#e3a6ff','ZOÉ':'#ff9ac4'};
function hudStory(){
  const q=W.q,h=W.heli; if(!q)return; if(noirFinal())return;
  let y=W.insta>0||W.dbl>0||W.libre>0?66:8;
  const chip=(t,c)=>{G.font='bold 13px "Trebuchet MS",sans-serif';const w=G.measureText(t).width+24;box(VW/2-w/2,y,w,22,11,'rgba(8,8,14,.72)');text(VW/2,y+3,t,c,13);y+=26;};
  if(W.mode===5)chip("◆ "+objective(),'#ffe9a8');
  if(h.st===1)chip("Hélico dans "+Math.max(1,h.due-W.round)+" manche"+(h.due-W.round>1?"s":""),'#8fe8ff');
  else if(h.st===2)chip("Hélico en approche !",'#8fe8ff');
  else if(h.st===3)chip("Hélico posé : "+Math.ceil(h.t)+" s"+(h.mi!==W.mi?" ("+MAPS[h.mi].name+")":""),'#8fe8ff');
  /* le narrateur ne sort d'aucune bouche : une ligne discrete, sans cadre */
  if(W.sub&&NINA[W.sub.k]&&QUI[W.sub.k]==='LE NARRATEUR'){
    G.font='italic 14px Georgia,"Times New Roman",serif';const L=couper(NINA[W.sub.k],520),top=VH-36-L.length*18-26;
    const lg=Math.max(110,...L.map(t=>G.measureText(t).width))+34; box(VW/2-lg/2,top,lg,L.length*18+26,14,'rgba(6,4,10,.55)');
    text(VW/2,top+6,"—  Narrateur  —",'#b9afc4',10);
    G.font='italic 14px Georgia,"Times New Roman",serif';G.textAlign='center';G.textBaseline='top';G.fillStyle='#efe8f4';L.forEach((t,k)=>G.fillText(t,VW/2,top+21+k*18));
  } else
  if(W.sub&&NINA[W.sub.k]&&W.sub.k!=='n_N28'&&bulleSub!==W.sub.k){
    G.font='bold 15px "Trebuchet MS",sans-serif';const lines=[""];
    for(const w of NINA[W.sub.k].split(" ")){const t=lines[lines.length-1];if(G.measureText(t+" "+w).width>540&&t)lines.push(w);else lines[lines.length-1]=t?t+" "+w:w;}
    const top=W.vote?330:y+4,hh=lines.length*19+28;box(VW/2-290,top,580,hh,12,'rgba(4,18,12,.82)','#3f8f62');const qui=QUI[W.sub.k]||"NINA";text(VW/2-278,top+5,"◉ "+qui,COULEUR[qui]||'#7dffaa',12,'left');
    lines.forEach((l,i)=>text(VW/2,top+21+i*19,l,'#eafff0',15));
  }
  const v=W.vote;
  if(v){box(VW/2-230,150,460,168,14,'rgba(10,8,14,.92)','#ffd23c');text(VW/2,162,"APPELER L'HÉLICOPTÈRE ?",'#ffd23c',24);
    text(VW/2,196,touchOn?"ACTION : oui   ·   COUTEAU : non":"(A) oui   ·   (B) non      clavier : E / F",'#fff',16);
    const vs=W.p.map((p,i)=>[p,i]).filter(([p])=>!p.gone&&!p.dead);
    vs.forEach(([p,i],k)=>{const ok=v.yes&(1<<i);text(VW/2+(k-(vs.length-1)/2)*110,228,p.name,PCOL[i],16);text(VW/2+(k-(vs.length-1)/2)*110,250,ok?"✔ OUI":"...",ok?'#6f6':'#999',18);});
    text(VW/2,290,"Tout le monde doit accepter — "+Math.ceil(v.t)+" s",'#ccc',13);}
}
