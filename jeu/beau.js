"use strict";
/* les details en plus de l'application Android (window.BEAU) : rien de tout cela ne tourne sur console */
const beau={cle:'',pas:[],douilles:[],trace:new WeakMap(),souffle:new WeakMap()};
function beauRaz(){ const k=W.seed+':'+W.mi; if(beau.cle!==k){beau.cle=k;beau.pas=[];beau.douilles=[];} }
const lampes=()=>(W.z.props||MAPS[W.mi].props).filter(q=>q[1]==='lamp').map(q=>[center(q[2]),center(q[3])]);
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
  const k=(now%17)/5; if(k<1){ G.strokeStyle='rgba(6,4,14,.75)';G.lineWidth=2;
    for(let i=0;i<5;i++){const x=(Math.floor(now/17)%2?k:1-k)*(vw+240)-120+i*27*(i%2?1:-1),y=vh*(.12+.06*i%.3)+Math.sin(now*3+i)*9,f=Math.sin(now*16+i*2)*6;
      G.beginPath();G.moveTo(x-9,y-f);G.quadraticCurveTo(x-4,y-3,x,y+1);G.quadraticCurveTo(x+4,y-3,x+9,y-f);G.stroke();} }
}
/* a l'ecran : les bords rougissent et battent quand la vie est basse */
function beauEcran(focus){
  const p=focus[0]; if(!p||p.dead||p.gone)return; const v=p.down>0?0:p.hp/mhp(p); if(v>=.45)return;
  const a=(1-v/.45)*(.2+.14*Math.pow(Math.max(0,Math.sin(now*5.5)),6));
  const g=G.createRadialGradient(VW/2,VH/2,VH*.3,VW/2,VH/2,VW*.62);g.addColorStop(0,'rgba(150,0,0,0)');g.addColorStop(1,'rgba(170,0,0,'+a+')');G.fillStyle=g;G.fillRect(0,0,VW,VH);
}
