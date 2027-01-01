"use strict";
/* les details en plus de l'application Android (window.BEAU) : rien de tout cela ne tourne sur console */
const beau={cle:'',pas:[],douilles:[],trace:new WeakMap(),souffle:new WeakMap()};
function beauRaz(){ const k=W.seed+':'+W.mi; if(beau.cle!==k){beau.cle=k;beau.pas=[];beau.douilles=[];} }
const lampes=()=>(W.z.props||MAPS[W.mi].props).filter(q=>q[1]==='lamp').map(q=>[center(q[2]),center(q[3])]);
/* --- lumiere et matiere : petites images fabriquees une seule fois, pour ne pas charger la memoire --- */
const toile=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c;};
let rayonC=null,grainP=null;
const rayon=()=>rayonC||(rayonC=toile(128,256,(g,w,h)=>{const l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'rgba(255,238,200,.55)');l.addColorStop(1,'rgba(255,238,200,0)');g.fillStyle=l;
  for(const [a,b] of [[54,0],[48,18],[40,34]]){g.globalAlpha=.4;g.beginPath();g.moveTo(a+6,0);g.lineTo(w-a-6,0);g.lineTo(w-b,h);g.lineTo(b,h);g.fill();}}));
const grain=()=>grainP||(grainP=G.createPattern(toile(160,160,(g)=>{const d=g.createImageData(160,160);for(let i=0;i<d.data.length;i+=4){const v=Math.random()<.5?0:255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=Math.random()*26;}g.putImageData(d,0,0);}),'repeat'));
const TEINTE=['#2f74c0','#e08a28','#b8622a','#3a5cc8','#1fa88a','#4a8ab0'];
/* les zombies titubent en marchant */
function beauPenche(q,x,y){G.save();const a=Math.sin(now*(q.sp>75?9:6)+q.seed*7);G.translate(x,y-Math.abs(a)*2.5);G.rotate(a*.055);G.translate(-x,-y);}
/* au sol : traces dans la neige, douilles qui restent, ombres portees par les lampadaires */
function beauSol(vw,vh){
  beauRaz();
  const chef=!pane||pane.first, gens=W.p.filter(p=>!p.gone&&!p.dead&&!p.aboard);
  if(chef){
    if(window.NOEL)for(const e of [...gens,...W.zb]){ let t=beau.trace.get(e); if(!t){beau.trace.set(e,{x:e.x,y:e.y,g:1});continue;}
      const dx=e.x-t.x,dy=e.y-t.y,d=Math.hypot(dx,dy); if(d<26)continue; if(d<120){t.g=-t.g;const a=Math.atan2(dy,dx);beau.pas.push([e.x-Math.sin(a)*6*t.g,e.y+Math.cos(a)*6*t.g,a,now]);} t.x=e.x;t.y=e.y; }
    while(beau.pas.length>220)beau.pas.shift();
    for(const p of fxp)if(p.t==='case'&&!p.pose&&p.l<.12){p.pose=1;beau.douilles.push([p.x,p.y,Math.random()*3.14,now]);}
    while(beau.douilles.length>140)beau.douilles.shift();
  }
  for(const [x,y,a,t] of beau.pas){const age=now-t;if(age>9)continue;const [sx,sy]=scr(x,y);if(sx<-20||sx>vw+20||sy<-20||sy>vh+20)continue;
    G.fillStyle='rgba(45,62,100,'+(.34*(1-age/9))+')';G.beginPath();G.ellipse(sx,sy,6,3,Math.atan2((Math.cos(a)+Math.sin(a))*SE,Math.cos(a)-Math.sin(a)),0,7);G.fill();}
  for(const [x,y,a,t] of beau.douilles){const age=now-t;if(age>25)continue;const [sx,sy]=scr(x,y);if(sx<-10||sx>vw+10||sy<-10||sy>vh+10)continue;
    G.save();G.translate(sx,sy);G.rotate(a);G.globalAlpha=Math.min(1,(25-age)/5);G.fillStyle='#8a6a1c';G.fillRect(-3,-1,7,3);G.fillStyle='#f4cf66';G.fillRect(-3,-1,7,1);G.restore();}
  if(dansMarais())for(const e of [...gens,...W.zb]){const [sx,sy]=scr(e.x,e.y);if(sx<-60||sx>vw+60||sy<-40||sy>vh+40)continue;
    G.lineWidth=1.6;for(let i=0;i<3;i++){const k=(now*.8+i/3+e.x*.01)%1;G.strokeStyle='rgba(170,230,215,'+(.5*(1-k))+')';G.beginPath();G.ellipse(sx,sy+2,12+k*40,6+k*20,0,0,7);G.stroke();}}
  if(dansMarais()){G.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const x=(((i*263+Math.sin(now*.5+i)*30-camu)%(vw+200))+vw+200)%(vw+200)-100,y=(((i*149-camv)%(vh+100))+vh+100)%(vh+100)-50;halo(x,y,44+Math.sin(now*1.7+i)*10,5,'150,220,210',.12);}G.globalCompositeOperation='source-over';}
  const L=lampes();
  for(const e of [...gens,...W.zb]){const [sx,sy]=scr(e.x,e.y);if(sx<-80||sx>vw+80||sy<-60||sy>vh+60)continue;
    let best=null,bd=300;for(const [lx,ly] of L){const d=Math.hypot(e.x-lx,e.y-ly);if(d<bd){bd=d;best=[lx,ly];}}
    if(!best||bd<8)continue; const [lx,ly]=scr(best[0],best[1]),a=Math.atan2(sy-ly,sx-lx),long=18+bd*.14;
    G.save();G.translate(sx,sy);G.rotate(a);disc(long*.8,0,long,7,'rgba(0,0,8,'+(.34*(1-bd/300))+')');G.restore();}
}
/* en l'air : buee quand il fait froid, papillons de nuit sous les lampes, chauves-souris qui passent */
function beauAir(vw,vh){
  const chef=!pane||pane.first;
  if(chef&&window.NOEL)for(const p of W.p){ if(p.gone||p.dead||p.down>0||p.aboard)continue; const t=beau.souffle.get(p)||0;
    if(now>t){beau.souffle.set(p,now+1.8+Math.random());const c=Math.cos(p.a),s=Math.sin(p.a);
      for(let i=0;i<4;i++)P({x:p.x+c*(16+i*4),y:p.y+s*(16+i*4),z:92+Math.random()*5,vx:c*18,vy:s*18,vz:6+i*2,l:.6+i*.12,s:3+i*1.3,t:'smoke',c:'225,238,255'});} }
  for(const [x,y] of lampes()){const [sx,sy]=scr(x,y);if(sx<-60||sx>vw+60||sy<0||sy>vh+220)continue;
    for(let i=0;i<4;i++){const a=now*(2.2+i*.7)+i*1.9+x,r=13+i*4+Math.sin(now*5+i)*3;disc(sx+Math.cos(a)*r,sy-188+Math.sin(a*1.4)*r*.6,1.5,1.2,'rgba(255,244,210,.85)');}}
  if(Q>1){G.globalCompositeOperation='lighter';
  for(const [x,y] of lampes()){const [sx,sy]=scr(x,y);if(sx<-120||sx>vw+120||sy<0||sy>vh+240)continue;G.globalAlpha=.2+Math.sin(now*2+x)*.03;G.drawImage(rayon(),sx-80,sy-190,160,205);}
  G.globalAlpha=1;
  /* les tirs et les explosions debordent de lumiere */
  for(const p of W.p){if(p.gone||p.dead||p.firing<=.02)continue;const g=cur(p);if(!g||WP[g.w].melee)continue;const [a,b]=scr(p.x+Math.cos(p.a)*56,p.y+Math.sin(p.a)*56);const c=g.w===12?'120,255,150':(g.up?'200,120,255':'255,180,80');halo(a,b-50,58,44,c,.4);halo(a,b-50,14,11,'255,250,225',.55);const [u,v]=scr(p.x+Math.cos(p.a)*40,p.y+Math.sin(p.a)*40);halo(u,v,70,36,c,.3);}
  for(const q of W.shots){if(q.bolt||q.k>=15)continue;const [x1,y1]=scr(q.x,q.y),[x2,y2]=scr(q.x2,q.y2),al=clamp(q.t/.07,0,1);G.strokeStyle=q.c;G.lineCap='round';G.globalAlpha=al*.16;G.lineWidth=20;G.beginPath();G.moveTo(x1+(x2-x1)*.2,y1+(y2-y1)*.2-48);G.lineTo(x2,y2-38);G.stroke();G.globalAlpha=1;halo(x2,y2-38,34,30,'255,170,70',al*.7);}
  for(const q of W.booms){const [x,y]=scr(q.x,q.y),k=clamp(1-q.t/.4,0,1),c=q.green?'120,255,60':(q.blue?'120,180,255':'255,150,50');halo(x,y-24,q.r*3*(.5+k),q.r*.5,c,(1-k)*.7);halo(x,y,q.r*2.2,q.r*1.1,c,(1-k)*.6);
    G.strokeStyle='rgba(255,230,180,'+(.7*(1-k))+')';G.lineWidth=5*(1-k)+1;G.beginPath();G.ellipse(x,y,q.r*(.3+k*1.4),q.r*(.15+k*.7),0,0,7);G.stroke();}
  G.globalCompositeOperation='source-over';
  /* nappes de brume au ras du sol */
  for(let i=0;i<9;i++){const x=(((i*311+now*(i%2?14:-11)-camu)%(vw+500))+vw+500)%(vw+500)-250,y=(((i*173+Math.sin(now*.3+i)*20-camv)%(vh+200))+vh+200)%(vh+200)-100;halo(x,y,190,54,dansMarais()?'130,190,160':'170,185,215',dansMarais()?.025:.09);} }
  const k=(now%17)/5; if(k<1){ G.strokeStyle='rgba(6,4,14,.75)';G.lineWidth=2;
    for(let i=0;i<5;i++){const x=(Math.floor(now/17)%2?k:1-k)*(vw+240)-120+i*27*(i%2?1:-1),y=vh*(.12+.06*i%.3)+Math.sin(now*3+i)*9,f=Math.sin(now*16+i*2)*6;
      G.beginPath();G.moveTo(x-9,y-f);G.quadraticCurveTo(x-4,y-3,x,y+1);G.quadraticCurveTo(x+4,y-3,x+9,y-f);G.stroke();} }
}
/* a l'ecran : les bords rougissent et battent quand la vie est basse */
function beauEcran(focus){
  /* une couleur par carte, comme au cinema, et un grain leger */
  if(Q>1){
  G.globalCompositeOperation='soft-light';G.globalAlpha=dansMarais()?.2:.55;G.fillStyle=TEINTE[dansMarais()?4:MAPS[W.mi].th]||TEINTE[0];G.fillRect(0,0,VW,VH);
  G.globalCompositeOperation='overlay';G.globalAlpha=.14;G.fillStyle='#4a4a58';G.fillRect(0,0,VW,VH);
  G.globalCompositeOperation='source-over';G.globalAlpha=.55;G.save();const dx=(Math.random()*160)|0,dy=(Math.random()*160)|0;G.translate(-dx,-dy);G.fillStyle=grain();G.fillRect(dx,dy,VW,VH);G.restore();G.globalAlpha=1; }
  const p=focus[0]; if(!p||p.dead||p.gone)return; const v=p.down>0?0:p.hp/mhp(p); if(v>=.45)return;
  const a=(1-v/.45)*(.2+.14*Math.pow(Math.max(0,Math.sin(now*5.5)),6));
  const g=G.createRadialGradient(VW/2,VH/2,VH*.3,VW/2,VH/2,VW*.62);g.addColorStop(0,'rgba(150,0,0,0)');g.addColorStop(1,'rgba(170,0,0,'+a+')');G.fillStyle=g;G.fillRect(0,0,VW,VH);
}
