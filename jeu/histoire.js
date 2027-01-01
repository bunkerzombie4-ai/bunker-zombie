"use strict";
/* l'histoire de Nina : les souvenirs, Marcel, la maison, le sacrifice et la dernière image */
const MAISON=(()=>{
  const g=Array(N*N).fill(0), set=(x0,y0,x1,y1,v)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)g[y*N+x]=v;};
  set(9,7,30,35,1);
  set(14,7,25,7,2); set(14,7,14,17,2); set(25,7,25,17,2); set(14,17,25,17,2); set(14,12,25,12,2);
  set(19,17,20,17,1); set(19,12,20,12,1);
  const bord=g.map((v,i)=>v===0&&[-1,1,-N,N,-N-1,-N+1,N-1,N+1].some(d=>g[i+d]===1)?2:v);
  const props=[]; for(let i=0;i<46;i++){const a=i*2.399,x=Math.round(20+Math.cos(a)*(15+i%3)),y=Math.round(21+Math.sin(a)*(17+i%2)); if(x>=0&&y>=0&&x<N&&y<N&&!bord[y*N+x])props.push([i%2?'p_foret_small0':'p_foret_mid0',i%2?'small':'mid',x,y]);}
  MAPS.push({th:4,base:0,a:-1,b:-1,maison:1,road:1,name:"LA MAISON",g:bord.join(''),rooms:[[1,1,38,38]],doors:[],wins:[],objs:[],start:[19,32],entreeA:[19,32],entreeB:[19,32],mid:[19,16],mons:[0,1],path:[[19,34],[19,18]],secret:null,props});
  return MAPS.length-1;
})();
spotC[MAISON]={radio:[0,0],mark:[0,0],brazier:[0,0],bells:[],lz:{x:17,y:23,w:5,h:4,gate:[],door:[19,27]}};

const MARCEL_HIST=["La petite Nina, à la radio ? J'ai connu son père. Un brave gars. Il la lâchait pas d'une semelle.", "La nuit où tout a commencé, il est passé ici. Il cherchait sa gamine. Il avait même pas pris son manteau.", "Sa radio en cinq morceaux ? C'est moi qui lui avais refilé la vieille antenne. Elle captait même les grenouilles.", "Les feux, faut pas les laisser crever. La mère de la petite faisait pareil, pour qu'elle retrouve son chemin.", "T'as vu la pierre, au cimetière ? Alors te v'là au courant. Lui dis rien... De toute façon, elle entend personne.", "Le grand machin qui rôde près du bunker... Regarde-le bien avant de tirer. Non. Laisse tomber. T'auras pas le choix.", "Le jour où elle rentrera chez elle, la pauvre gosse... j'aimerais pas être là pour voir sa tête."];
/* toutes les voix */
for(const k of Object.keys(NINA).concat('k_m1','k_m2','k_m3','k_m4','k_m5','k_m6','k_m7'))if(!SNDS.includes(k))SNDS.push(k);

/* une suite de répliques : rien ne la coupe */
function conte(l,d){ l.forEach((k,i)=>W.nq.push({k,d:i?.12:(d||0),h:1})); }
const conteFini=()=>!W.nq.some(n=>n.h)&&!(W.sub&&W.sub.h);
function unefois(k,l,d){ const v=W.said=W.said||{}; if(v['h_'+k])return; v['h_'+k]=1; conte(l,d); }
const J=(...n)=>n.map(i=>'n_J'+String(i).padStart(2,'0'));
const NN=(...n)=>n.map(i=>'n_N'+String(i).padStart(2,'0'));
const CHAPITRES={
  1:['v_ch2','n_parts',...NN(4),...J(6)],
  2:['n_bring'],
  3:['v_ch3','n_souls',...NN(9),...J(12)],
  4:['v_ch4','n_bells'],
  5:[...J(16,17),...NN(12),...J(18),'v_ch5','n_core'],
  6:['v_ch6','n_ready',...J(21)],
  7:['v_ch7','n_boss',...J(24)]
};
const prologue=()=>conte(['v_intro',...NN(1),...J(1,2),...NN(2),...J(3),'v_ch1','n_hello',...NN(3),...J(4,5),'n_P01'],3);
/* les souvenirs en arrivant quelque part */
function souvenir(){
  const q=W.q; if(W.mode!==5||!q||q.f)return;
  if(MAPS[W.mi].road){ if(q.s===5)unefois('route',[...NN(13),...J(19),...NN(14),...J(20)],3); return; }
  if(q.s>=1&&q.s<4){ const l={6:[...NN(5),...J(7)],7:[...NN(6),...J(8)],8:[...NN(7),...J(9,10)],9:[...NN(8),...J(11)]}[W.mi]; if(l)unefois('z'+W.mi,l,2.5); }
  if(q.s===4&&W.mi===9)unefois('dessin',[...NN(11),...J(15)],2);
}

/* ---------- Marcel, au bunker ---------- */
let placeM=null;
function placeMarcel(){
  if(placeM)return placeM; const m=MAPS[5],g=m.g,R=spots(5).radio;
  const libre=(x,y)=>[-1,0,1].every(a=>[-1,0,1].every(b=>g[(y+b)*N+x+a]==='1'))&&!(m.props||[]).some(p=>Math.abs(p[2]-x)<=1&&Math.abs(p[3]-y)<=1);
  let best=m.start,bv=1e9;
  for(let y=2;y<N-2;y++)for(let x=2;x<N-2;x++){ if(!libre(x,y))continue; const d=Math.hypot(x-m.start[0],y-m.start[1]),r=Math.hypot(x-R[0],y-R[1]); const v=Math.abs(d-3)+(r<3?10:0); if(v<bv){bv=v;best=[x,y];} }
  return placeM=best;
}
const marcelPret=()=>[true,W.q.s>=1,W.q.s>=2,W.q.s>=3,W.q.s>=5,W.q.s>=6,W.q.s>=8][W.q.mc||0]===true;
function offreMarcel(off){
  if(W.mode!==5||W.mi!==5||W.q.f>1)return; const [x,y]=placeMarcel();
  off(x,y,80,"Parler à Marcel",()=>{ if(W.t<(W.blaM||0))return;
    const k=marcelPret()?(W.q.mc||0)+1:(W.q.mc||0); if(!k)return; W.q.mc=k;
    const c='k_m'+k, d=NINA_DUREE[c]||6; W.blaM=W.t+d; say("MARCEL LE CHASSEUR",MARCEL_HIST[k-1],d+1); sfx(c); });
}

/* ---------- la fin ---------- */
const OBJ_FIN=["Un chemin s'ouvre dans la brume...","Entrer dans la maison","La chambre de Nina","Tenez bon ! L'hélico ne peut pas se poser","Courez jusqu'à l'hélico !","...","..."];
function finir(){ const q=W.q; q.f=1; q.ft=0; W.vote=null; W.heli={st:0,t:0,mi:0,due:0};
  conte([...J(25,26),...NN(16),...J(27),'n_end','v_maison'],2); }
function horde(dt,max){
  W.spawn-=dt; if(W.spawn>0||W.zb.length>=max)return; const s=freeSpot(240,560); if(!s){W.spawn=.3;return;}
  addZ({x:s[0],y:s[1],hp:Math.min(600,zhp(Math.max(1,W.round))),k:irand(2),sp:60+rand(-8,14),born:.6,cd:.8}); W.spawn=.35;
}
function phase(n){ W.q.f=n; W.q.ft=0; }
function stepFin(dt){
  const q=W.q; if(!q||!q.f)return; q.ft=(q.ft||0)+dt;
  const ici=!!MAPS[W.mi].maison;
  if(q.f===1){ if(q.ft>6&&conteFini()&&!W.travel){
      W.go=null; W.ask=null; W.santa=0; W.meca=0; enterZone(MAISON); W.z.clean=true; W.spawn=5;
      for(const p of W.p){ if(p.gone)continue; p.dead=false; p.down=0; p.hp=Math.max(p.hp,150); p.aboard=false; }
      phase(2); sfx("fog"); say("LA MAISON","Au bout de la brume...",4); conte(NN(17),2); } return; }
  if(!ici)return;
  /* personne ne meurt pendant la fin */
  for(const p of W.p){ if(p.gone)continue; p.dead=false; p.down=0; if(p.hp<80)p.safe=Math.max(p.safe,1); }
  if(q.f===2){ if(alive().some(p=>p.y<center(12))){ phase(3); conte([...NN(18,19),...J(28),'n_P03',...NN(20,21),...J(29,30)],1); } }
  else if(q.f===3){ if(q.ft>3&&conteFini()){ phase(4); W.spawn=0; shake=.6; sfx("gardien"); say("LA BRUME SE REFERME","Ils arrivent de partout !",3);
      for(const p of alive())for(const g of p.guns){g.m=magOf(g);g.res=resOf(g);}
      conte(['v_fuite',...J(31,32),...NN(22,23),...J(33),...NN(24),...J(34),...NN(25)],.4); } }
  else if(q.f===4){ horde(dt,26); if(q.ft>8&&conteFini()){ phase(5); sfx("power"); conte([...NN(26),...J(35),...NN(27)],.3); } }
  else if(q.f>=5){
    /* la lumière blanche : les morts se tournent vers la maison et s'y éteignent */
    const hx=center(19),hy=center(14);
    for(const z of W.zb){ z.sp=0; z.cd=9; const dx=hx-z.x,dy=hy-z.y,d=Math.hypot(dx,dy)||1; z.x+=dx/d*95*dt; z.y+=dy/d*95*dt; z.a=Math.atan2(dy,dx);
      if(d<110||Math.random()<dt*.12){z.dead=true; parts.push({x:z.x,y:z.y,t:"✦",l:.9,c:'#ffffff'});} }
    W.zb=W.zb.filter(z=>!z.dead);
    const h=W.heli;
    if(q.f===5){
      if(!h.st&&q.ft>3){W.heli={st:2,t:0,mi:MAISON,due:0};W.z.lz=true;}
      else if(h.st===2){h.t+=dt;if(h.t>=5){h.st=3;h.t=40;say("L'HÉLICO EST POSÉ","Montez !",4);}}
      else if(h.st===3){h.t-=dt; const restants=W.p.filter(p=>!p.gone&&!p.aboard);
        if(h.t<=0){const [cx,cy]=padCenter(MAISON);for(const p of restants){p.aboard=true;p.x=cx;p.y=cy;}}
        if(h.t<=0||!restants.length){h.st=4;h.t=0;phase(6);W.zb=[];conte(J(36,37),.2);} }
    } else if(q.f===6){ h.t=Math.min(h.t+dt*.5,2.6); if(q.ft>2&&conteFini()){ phase(7); sfx("n_N28"); } }
    else { h.t=Math.min(h.t+dt,4); if(q.ft>4.2&&!W.over){ W.win=1; W.over=.01; stopMusic(); if(W.round>best){best=W.round;try{localStorage.setItem('bz_best',best);}catch(e){}} } }
  }
}
const noirFinal=()=>!!(W&&W.q&&W.q.f===7&&(W.q.ft>1.5||W.over));

/* ---------- dessin ---------- */
const dansLogis=(cx,cy)=>cx>=14&&cx<=25&&cy>=7&&cy<=17;
function murMaison(x,y,cx,cy,cache){
  G.globalAlpha=cache?.35:1; const X=cx*CELL,Y=cy*CELL;
  if(dansLogis(cx,cy)){ const h=cy===7||(cx===14&&cy<17)?84:24;
    pave(X,Y,X+CELL,Y+CELL,h,'#7c6a58','#5c4c40','#473a31');
    if(cy===7&&(cx===17||cx===18||cx===22)){const a=scr(X+CELL/2,Y+CELL);G.fillStyle='#e9e2d0';G.fillRect(a[0]-11,a[1]-58,22,26);
      for(const [i,c] of ['#d03a30','#2f7fd8','#38a850','#e8c030'].entries()){disc(a[0]-6+i*4,a[1]-46+(i%2)*5,3,3,c);}}
  } else { disc(x,y+4,34,16,'rgba(8,12,18,.75)'); for(let i=0;i<5;i++){const h=(cx*31+cy*17+i*53)%29;disc(x-22+i*11,y-8-h*.6,13,11,['#1c2a30','#24343a','#182429'][(h+i)%3]);disc(x-22+i*11,y-16-h*.6,6,3,'rgba(220,232,255,.5)');} }
  G.globalAlpha=1;
}
function pierre(x,y,nom,label){
  disc(x,y+3,26,11,'rgba(0,0,0,.45)');G.fillStyle='#8d949c';G.beginPath();G.moveTo(x-20,y);G.lineTo(x-20,y-34);G.quadraticCurveTo(x,y-56,x+20,y-34);G.lineTo(x+20,y);G.closePath();G.fill();
  G.strokeStyle='#3a3f46';G.lineWidth=2;G.stroke();disc(x,y-44,9,4,'#eef4ff');
  if(nom){G.beginPath();G.moveTo(x+4,y-46);G.lineTo(x-3,y-30);G.lineTo(x+5,y-22);G.lineTo(x-1,y-6);G.stroke();label(x,y-72,"NINA · 7 ans",'#eaf2ff',15);}
}
function moufle(x,y){disc(x,y,7,8,'#c8201a');disc(x+7,y-2,3,4,'#c8201a');G.fillStyle='#f0ece4';G.fillRect(x-6,y+5,12,4);}
function silhouette(x,y,a){
  G.save();G.translate(x,y);G.scale(1.6,1.6);G.translate(-x,-y);G.globalAlpha=a;G.globalCompositeOperation='lighter';halo(x,y-24,30,40,'190,225,255',.6);G.globalCompositeOperation='source-over';
  G.fillStyle='#dfeaff';G.beginPath();G.moveTo(x-11,y);G.lineTo(x-6,y-26);G.lineTo(x+6,y-26);G.lineTo(x+11,y);G.closePath();G.fill();disc(x,y-34,8,9,'#eef4ff');
  G.fillStyle='#c8201a';G.fillRect(x-8,y-28,16,5);G.fillRect(x+3,y-26,5,13);G.restore();
}
function drawHistoire(add,label){
  const q=W.q,mi=W.mi,m=MAPS[mi]; if(W.mode!==5||!q)return;
  const au=(cx,cy,f)=>{const [x,y]=scr(cx*CELL,cy*CELL);add((cx+cy)*CELL,()=>f(x,y));};
  if(mi===5){ const [cx,cy]=placeMarcel(),[x,y]=scr(center(cx),center(cy));
    if(q.f<=1)add(center(cx)+center(cy),()=>{marcel(x,y);label(x,y-92,'MARCEL','#ffd9a0',13);if(marcelPret())label(x,y-110,'!','#ffd23c',22);});
    const b=W.zb.find(z=>z.boss&&!z.dead);
    if(b){const [bx,by]=scr(b.x,b.y);q.mx=b.x;q.my=b.y;add(b.x+b.y+90,()=>moufle(bx+30,by-40));}
    else if(q.s>=8&&q.mx){const [bx,by]=scr(q.mx,q.my);add(q.mx+q.my,()=>moufle(bx,by));}
  }
  if(mi===9&&q.s>=4){const [cx,cy]=spots(9).brazier,[x,y]=scr(center(cx),center(cy));add(center(cx)+center(cy),()=>pierre(x,y,q.s>=5,label));}
  if(!m.maison)return;
  au(16.4,9.6,(x,y)=>{pave(15.2*CELL,8.4*CELL,17.6*CELL,10.2*CELL,16,'#e8e4da','#8a5a48','#704636');pave(15.3*CELL,8.6*CELL,15.9*CELL,10*CELL,24,'#ffffff','#c8c4ba','#b0aca2');});
  au(22.6,10,(x,y)=>{disc(x,y+2,26,11,'rgba(0,0,0,.3)');G.fillStyle='#6a4626';G.fillRect(x-20,y-18,40,6);G.fillRect(x-18,y-12,4,12);G.fillRect(x+14,y-12,4,12);G.fillStyle='#b43a34';G.fillRect(x-10,y-24,16,6);});
  for(let i=0;i<24;i++){const cx=15+(i*37%100)/10,cy=8.4+(i*53%34)/10;au(cx,cy,(x,y)=>disc(x,y-14-((now*5+i*9)%30),1.4,1.4,'rgba(220,215,200,.45)'));}
  if(q.f===2||q.f===3)au(20.5,10.5,(x,y)=>silhouette(x,y,.28+.14*Math.sin(now*2)));
  if(q.f>=5)au(19.9,14,(x,y)=>{G.globalCompositeOperation='lighter';const k=Math.min(1,q.f>5?1:q.ft/3);for(let i=0;i<7;i++)halo(x,y-i*70,150*k,90*k,'235,245,255',.5);halo(x,y,420*k,240*k,'210,232,255',.35);G.globalCompositeOperation='source-over';});
}
/* la brume qui enferme, par-dessus le décor */
function brumeFin(){
  if(!W.q||!MAPS[W.mi].maison||W.q.f<4)return;
  const k=W.q.f===4?Math.min(1,W.q.ft/4):Math.max(0,.6-(W.q.ft||0)*.1);
  if(k<=0)return; G.fillStyle='rgba(170,185,200,'+(.2*k)+')';G.fillRect(0,0,VW,VH);
  for(let i=0;i<12;i++){const x=((i*277+now*(i%2?30:-24))%(VW+400)+VW+400)%(VW+400)-200,y=(i*131)%VH;halo(x,y,220,80,'190,200,214',.14*k);}
}
