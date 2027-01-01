"use strict";
/* le marais : le bus derape (rarement), labyrinthe de roseaux, cabane de Marcel, et Cocotte */
const MARAIS=(()=>{
  const g=Array(N*N).fill(0), set=(x0,y0,x1,y1,v)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)g[y*N+x]=v;};
  set(8,3,31,36,1);
  for(const [y,a,b] of [[28,9,11],[23,27,29],[18,12,14],[13,19,21]]){set(8,y,31,y,2);set(a,y,b,y,1);}
  set(18,24,18,26,2); set(24,19,24,20,2); set(22,15,22,17,2); set(14,25,14,27,2);
  set(15,4,24,4,2); set(15,10,24,10,2); set(15,4,15,10,2); set(24,4,24,10,2); set(19,10,20,10,1);
  set(11,32,16,33,5);
  const bord=g.map((v,i)=>v===0&&[-1,1,-N,N,-N-1,-N+1,N-1,N+1].some(d=>g[i+d]===1)?2:v);
  const props=[]; for(let i=0;i<46;i++){const a=i*2.399,x=Math.round(20+Math.cos(a)*(16+i%3)),y=Math.round(20+Math.sin(a)*(18+i%2)); if(x>=0&&y>=0&&x<N&&y<N&&!bord[y*N+x])props.push([i%2?'p_foret_small0':'p_foret_mid0',i%2?'small':'mid',x,y]);}
  MAPS.push({th:5,base:0,a:-1,b:-1,marais:1,road:1,name:"LE MARAIS",g:bord.join(''),rooms:[[1,1,38,38]],doors:[],wins:[],objs:[],start:[19,33],entreeA:[19,33],entreeB:[19,33],mid:[19,16],mons:[0,1],path:[[19,34],[19,33]],secret:null,props});
  return MAPS.length-1;
})();
const MARCEL=["Eh ben ! Des visiteurs ! Moi c'est Marcel. J'étais chasseur, avant tout ça.",
  "La nuit, les roseaux bougent tout seuls. Restez bien ensemble.",
  "J'ai perdu Cocotte, ma poule. Elle a mangé des champignons verts... et elle a un peu grossi."];
const MARCEL_COCOTTE="Cocotte ! C'est elle ! Elle n'est pas méchante, elle est juste très grosse !";
const MARCEL_MERCI="Merci ! Elle est redevenue toute petite. Tenez, un cadeau de sa part.";
for(const k of ['k_1','k_2','k_3','k_4','k_5','n_marais'])SNDS.push(k);
const dansMarais=()=>!!MAPS[W.mi].marais;
function entrerMarais(to){
  enterZone(MARAIS); W.z.clean=true; W.spawn=8;
  W.marais={to,t:20,pret:false,parle:0,coco:null,dans:0,fini:false};
  const i=TRACKS.findIndex(k=>k.map==="MARAIS"); if(i>=0){W.song={i,t:1e6};juke=null;}
  say("EMBOURBÉS DANS LE MARAIS !","Traversez les roseaux... une cabane se cache au fond",5); nina("n_marais",1.5,true); sfx("fog");
}
function partirMarais(){
  const to=W.marais.to; W.marais=null; W.song=null; busRevive();
  W.travel=newTravel(to); W.travel.t=INTRO+FIGHT; W.travel.on=true; W.travel.done=true; sfx("bus");
}
function marOffers(p,off){
  const m=W.marais; if(!m)return;
  off(13,31,210,m.pret?"Repartir en bus vers "+MAPS[m.to].name:"Le bus est encore embourbé ("+Math.ceil(m.t)+" s)",()=>{ if(!m.pret){sfx("deny");return;} W.ask={kind:'retour',to:m.to,pid:p.id,arm:.6,road:0}; });
  off(19,6,120,"Parler à Marcel",()=>{ if(W.t<(m.bla||0))return; m.bla=W.t+2.5;
    if(!(m.coco&&!m.fini)&&marcelRaconte())return;
    if(m.fini){say("MARCEL LE CHASSEUR",MARCEL_MERCI,5);sfx("k_5");return;}
    if(m.coco){say("MARCEL LE CHASSEUR",MARCEL_COCOTTE,5);sfx("k_4");return;}
    const k=Math.min(m.parle,2); say("MARCEL LE CHASSEUR",MARCEL[k],6); sfx("k_"+(k+1)); m.parle++; if(k===2)m.dans=6; });
}
function stepMarais(dt){
  const m=W.marais; if(!m)return;
  if(!m.pret){m.t-=dt; if(m.t<=0){m.pret=true;sfx("bus");say("LE BUS EST DÉSEMBOURBÉ","Revenez-y quand vous voulez",4);}}
  W.spawn-=dt; const r=Math.max(1,W.round);
  if(W.spawn<=0&&W.zb.length<3+np()&&!m.fini){const s=freeSpot(260,520); if(s){addZ({x:s[0],y:s[1],hp:zhp(r),k:irand(2),sp:50+rand(-5,8),born:.8,cd:.8});W.spawn=3.5;} else W.spawn=.5;}
  if(m.dans>0){m.dans-=dt; if(m.dans<=0){
      addZ({x:center(28),y:center(8),hp:Math.floor((zhp(r)*6+900)*(1+.5*(np()-1))),k:3,brute:true,poule:true,sp:74,cd:1,born:1}); m.coco=W.zb[W.zb.length-1];
      W.booms.push({x:center(28),y:center(8),t:.4,r:90,green:true}); shake=.5; sfx("chicken"); sfx("k_4"); say("COCOTTE, LA POULE GÉANTE !",MARCEL_COCOTTE,5); }}
  if(m.coco&&!m.fini&&m.coco.dead){
    m.fini=true; sfx("confetti"); sfx("k_5"); shake=.4;
    const w=+Object.keys(WP).find(k=>WP[k]&&WP[k].n==="Lance-poulets");
    for(const p of alive()){ award(p,1000); if(!hasGun(p,w))giveGun(p,newGun(w)); for(const q of p.guns){q.m=magOf(q);q.res=resOf(q);} }
    const i=TRACKS.findIndex(k=>k.map==="MARAIS"); if(i>=0)unlock(i);
    say("COCOTTE EST REDEVENUE PETITE !","Lance-poulets + 1000 points + une nouvelle musique",6);
  }
}
/* ---------- dessin ---------- */
function roseaux(x,y,cx,cy,cache){
  G.globalAlpha=cache?.3:1;
  G.fillStyle='rgba(20,30,14,.85)';G.beginPath();G.moveTo(x,y-22);G.lineTo(x+43,y);G.lineTo(x,y+22);G.lineTo(x-43,y);G.fill();
  for(let i=0;i<11;i++){const h=(cx*31+cy*17+i*53)%97,px=x-34+(i*29+h)%68,py=y-12+(i*17+h)%26,H=34+h%30,v=Math.sin(now*1.3+h*.3+cx*.5)*4;
    G.strokeStyle=['#6d7a2e','#8a8a34','#4f6428','#a09448'][(h+i)%4];G.lineWidth=2.6;G.beginPath();G.moveTo(px,py);G.quadraticCurveTo(px+v*.3,py-H*.6,px+v,py-H);G.stroke();
    if(h%3===0){G.fillStyle='#5a3418';G.beginPath();G.ellipse(px+v,py-H-4,2.8,8,v*.03,0,7);G.fill();}
    if(window.NOEL&&h%4===1){disc(px+v,py-H,2.6,1.8,'#eef4ff');}}
  G.globalAlpha=1;
}
/* un pave vu de biais : dessus, face sud, face est */
function pave(x0,y0,x1,y1,h,dessus,sud,est,bas){
  const P=(x,y,z)=>{const s=scr(x,y);return [s[0],s[1]-z];}, z0=bas||0;
  const poly=(pts,c)=>{G.fillStyle=c;G.beginPath();pts.forEach((p,i)=>i?G.lineTo(p[0],p[1]):G.moveTo(p[0],p[1]));G.closePath();G.fill();G.strokeStyle='rgba(0,0,0,.45)';G.lineWidth=1.5;G.stroke();};
  poly([P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,h),P(x0,y1,h)],sud);
  poly([P(x1,y1,z0),P(x1,y0,z0),P(x1,y0,h),P(x1,y1,h)],est);
  poly([P(x0,y0,h),P(x1,y0,h),P(x1,y1,h),P(x0,y1,h)],dessus);
}
const enCabane=(cx,cy)=>cx>=15&&cx<=24&&cy>=4&&cy<=10;
function murMarais(x,y,cx,cy,cache){
  if(!enCabane(cx,cy))return roseaux(x,y,cx,cy,cache);
  const devant=cy===10||cx===24, h=devant?26:84, X=cx*CELL,Y=cy*CELL;
  G.globalAlpha=cache?.35:1; pave(X,Y,X+CELL,Y+CELL,h,'#8a6236','#6a4626','#553820');
  G.strokeStyle='rgba(30,16,6,.6)';G.lineWidth=1.5;for(let z=18;z<h;z+=18){const a=scr(X,Y+CELL),b=scr(X+CELL,Y+CELL),c=scr(X+CELL,Y);G.beginPath();G.moveTo(a[0],a[1]-z);G.lineTo(b[0],b[1]-z);G.lineTo(c[0],c[1]-z);G.stroke();}
  if(window.NOEL){G.fillStyle='#eef4ff';const a=scr(X+CELL/2,Y+CELL/2);G.beginPath();G.ellipse(a[0],a[1]-h,22,8,0,0,7);G.fill();}
  G.globalAlpha=1;
}
function marcel(x,y){
  const d=dir8(Math.PI/2),p={skin:2,chap:window.NOEL?'noel':'cowboy',acc:''};
  disc(x,y+2,18,8,'rgba(0,0,0,.4)');
  cell(A(feuille('legs',2),'hue-rotate(70deg)'),0,d,130,160,65,128,x,y);cell(A(feuille('hero3',2),'hue-rotate(70deg)'),0,d,130,160,65,128,x,y);
  coiffer(p,ANCRES.h[d*12],d,65,128,x,y,'');
}
function poule(x,y,t,k,sens,colere){
  G.save();G.translate(x,y+Math.abs(Math.sin(t*9))*-4*k);G.scale(k*sens,k);
  G.strokeStyle='#e8961e';G.lineWidth=5;for(const d of [-12,10]){const s=Math.sin(t*9+d)*6;G.beginPath();G.moveTo(d,-26);G.lineTo(d+s,0);G.lineTo(d+s+9,1);G.stroke();}
  const c=colere?'#d8f0c0':'#fff6e4';
  G.fillStyle=colere?'#8fb878':'#e0d4bc';for(let i=0;i<4;i++){G.beginPath();G.ellipse(-34,-52-i*6,18,6,-.5-i*.22,0,7);G.fill();}
  disc(0,-44,34,28,c);disc(-6,-42,19,14,colere?'#a8cc90':'#e8dcc4');
  disc(27,-74,18,18,c);
  G.fillStyle='#e8322a';for(const [a,b,r] of [[20,-94,6],[29,-97,7],[37,-91,5.5]]){disc(a,b,r,r,'#e8322a');}
  disc(38,-62,5,8,'#e8322a');G.fillStyle='#ffab20';G.beginPath();G.moveTo(42,-80);G.lineTo(60,-72);G.lineTo(42,-66);G.fill();
  disc(33,-78,5,5,colere?'#ff3018':'#fff');disc(35,-78,2.2,2.2,'#140808');
  if(colere){G.strokeStyle='#241010';G.lineWidth=3;G.beginPath();G.moveTo(26,-88);G.lineTo(41,-82);G.stroke();}
  if(window.NOEL){G.fillStyle='#d8261c';G.beginPath();G.moveTo(12,-90);G.lineTo(44,-90);G.lineTo(14,-116);G.fill();disc(14,-116,5,5,'#fff');box(11,-93,35,6,3,'#fff');}
  G.restore();
}
function drawMarais(add,label){
  if(!dansMarais())return;
  const m=W.marais;
  /* le bus plante dans la boue */
  { const x0=11*CELL,x1=17*CELL,y0=32*CELL,y1=34*CELL;
    add((x0+x1+y0+y1)/2,()=>{
      const c=scr((x0+x1)/2,(y0+y1)/2);disc(c[0],c[1]+6,200,66,'rgba(58,40,20,.85)');disc(c[0]+30,c[1]+12,120,36,'rgba(30,22,12,.8)');
      pave(x0+14,y0+22,x1-14,y1-22,96,'#d89a14','#f2b01e','#b8800c',8);
      const P=(x,z)=>{const s=scr(x,y1-22);return [s[0],s[1]-z];};
      const q=(a,b,z0,z1,col)=>{G.fillStyle=col;G.beginPath();[P(a,z0),P(b,z0),P(b,z1),P(a,z1)].forEach((p,i)=>i?G.lineTo(p[0],p[1]):G.moveTo(p[0],p[1]));G.closePath();G.fill();};
      for(let i=0;i<5;i++)q(x0+34+i*66,x0+86+i*66,50,82,'#20304a');
      q(x0+14,x1-14,34,44,'#8a1c12');q(x0+14,x1-14,8,26,'#4a3418');
      for(const wx of [x0+70,x1-80]){const s=scr(wx,y1-18);disc(s[0],s[1]-12,22,18,'#0c0c10');disc(s[0],s[1]-12,9,8,'#8a8d98');disc(s[0],s[1]+2,30,10,'#3a2812');}
      if(!m||!m.pret)for(let i=0;i<5;i++){const t=(now*.8+i*.2)%1,s=scr(x0,y1-30);disc(s[0]-t*30,s[1]-30-t*70,6+t*16,6+t*16,'rgba(170,170,185,'+(.45*(1-t))+')');}
      else {G.globalCompositeOperation='lighter';const s=scr(x1-10,(y0+y1)/2);halo(s[0],s[1]-30,50,40,'255,240,180',.9);G.globalCompositeOperation='source-over';}
      label(c[0],c[1]-190,m&&!m.pret?"BUS EMBOURBÉ":"BUS PRÊT À REPARTIR",'#ffd23c',14); }); }
  /* la cabane, sa lanterne et son chasseur */
  { const x=center(19),y=center(6),[sx,sy]=scr(x,y);
    add(x+y,()=>{ marcel(sx,sy); label(sx,sy-140,'MARCEL','#9fffb4',14); });
    const [ex,ey]=scr(center(19)+32,10*CELL+CELL);
    add(center(19)+32+11*CELL,()=>{box(ex-70,ey-112,140,26,6,'#5a3a1c','#2a1808');text(ex,ey-107,'CABANE DU CHASSEUR','#ffe9a8',11);
      G.globalCompositeOperation='lighter';halo(ex-80,ey-60,60,46,'255,170,60',.5+.1*Math.sin(now*7));G.globalCompositeOperation='source-over';disc(ex-80,ey-60,5,7,'#ffd86a');}); }
  if(m&&m.fini){const x=center(20)+20,y=center(7),[sx,sy]=scr(x,y);add(x+y,()=>poule(sx+Math.sin(now)*14,sy,now*.6,.42,Math.cos(now)>0?1:-1,false));}
}
