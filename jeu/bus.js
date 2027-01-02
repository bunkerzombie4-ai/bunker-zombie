"use strict";
/* le trajet en bus : depart, defense sur le toit, arrivee */
const INTRO=3, FIGHT=24, TRAVEL=INTRO+FIGHT+2.6;
const BUS_X=280, ROOF=259, GROUND=452;
const fighting=t=>t>=INTRO&&t<INTRO+FIGHT;
const riders=()=>W.p.map((p,i)=>[p,i]).filter(([p])=>!p.gone&&!p.dead);
function newTravel(to){ return {t:0,to,z:[],r:W.p.map((p,i)=>({x:340+i*85,d:1,cd:0,knife:0,fire:0,mv:0,hurt:0})),spawn:.4,kills:0,hit:0,id:1}; }
/* on peut tomber du bus : on revient a l'arrivee ; si tout le monde tombe, c'est perdu */
function busDeath(p){
  if(p.perks[0]){say("SECOND SOUFFLE !",p.name+" reste accroché au bus",2.5);p.perks=[0,0,0,0,0];p.hp=100;sfx("perk0");voice(sienne("h_revive",p),.4);return;}
  p.hp=0;p.dead=true;p.selfRev=0;sfx("boom");
  if(riders().length)say(p.name+" est tombé du bus","Retour à l'arrivée",3);
}
function busRevive(){
  for(const p of W.p){ if(p.gone)continue; if(p.dead||p.down>0){p.dead=false;p.down=0;p.hp=100;p.safe=3;p.perks=[0,0,0,0,0];p.guns=[newGun(W.round>=5?7:5)];p.sel=0; if(W.round>=5)p.pts=Math.max(p.pts,2000);} }
}
function stepBus(inputs,dt){
  const T=W.travel; if(!T.r)return;
  while(T.r.length<W.p.length)T.r.push({x:340+T.r.length*85,d:1,cd:0,knife:0,fire:0,mv:0,hurt:0});   /* un joueur arrive pendant le trajet : il lui faut sa place sur le toit */
  if(T.t<INTRO)return;
  if(!T.on){T.on=true;nina("n_bus1",0,true);for(const [p] of riders()){p.down=0;p.selfRev=0;if(p.hp<60)p.hp=60;}}
  if(T.t>=INTRO+FIGHT){
    if(!T.done){T.done=true;T.z=[];if(!T.hit){for(const [p] of riders())award(p,500);say("SANS UNE ÉGRATIGNURE","+500",3);}nina("n_bus2",0,true);sfx("roundend");}
    return; }
  const R_=Math.max(1,W.round), el=T.t-INTRO;
  T.spawn-=dt;
  if(T.spawn<=0&&el<FIGHT-3&&T.z.length<14+2*np()){
    T.spawn=Math.max(.45,1.25-R_*.042-el*.022)/(1+.3*(np()-1));
    const jump=el>4.5&&Math.random()<.45, hp=140+Math.min(R_,16)*30;
    if(jump){const tx=BUS_X+60+Math.random()*290;T.z.push({id:T.id++,st:2,x:BUS_X+640,y:60,sx:BUS_X+640,tx,k:irand(3),hp,u:0,cd:1,flash:0});sfx("groan6");}
    else T.z.push({id:T.id++,st:0,x:-40,y:GROUND+irand(3)*10,k:irand(3),hp,u:0,cd:1,flash:0,sp:140+irand(70)+R_*3});
  }
  for(const z of T.z){
    z.flash-=dt; z.cd-=dt;
    if(z.st===0){z.x+=z.sp*dt; if(z.x>=BUS_X-6){z.st=1;z.u=0;z.x=BUS_X-4;sfx("tear");}}
    else if(z.st===1){z.u+=dt/1.2; z.y=GROUND+(ROOF-GROUND)*Math.min(1,z.u); if(z.u>=1){z.st=3;z.x=BUS_X+14;z.y=ROOF;sfx("attack");}}
    else if(z.st===2){z.u+=dt/1.6; z.x=z.sx+(z.tx-z.sx)*z.u; z.y=60+(ROOF-60)*z.u-Math.sin(z.u*Math.PI)*70; if(z.u>=1){z.st=3;z.y=ROOF;sfx("board");shake=.2;}}
    else { let best=null,bd=1e9; for(const [p,i] of riders()){const d=Math.abs(T.r[i].x-z.x);if(d<bd){bd=d;best=[p,i];}}
      if(!best||best[0].dead)continue; const r=T.r[best[1]];
      if(bd>34)z.x+=Math.sign(r.x-z.x)*62*dt;
      else if(z.cd<=0){z.cd=.9;const p=best[0];p.hp-=p.perks[2]?18:28;p.hurt=4;if(p.hp<=0)busDeath(p);r.hurt=.35;r.x=clamp(r.x+Math.sign(r.x-z.x||1)*26,BUS_X+20,BUS_X+380);T.hit++;sfx("hurt");} }
  }
  if(!riders().length){W.travel=null;checkOver();return;}
  for(const [p,i] of riders()){
    const r=T.r[i],inp=inputs[i]||NOIN,g=cur(p);
    r.cd-=dt;r.knife-=dt;r.fire-=dt;r.hurt-=dt; p.safe=1; p.prompt="";
    r.mv=Math.abs(inp.mx)>.25?1:0; if(r.mv){r.x=clamp(r.x+inp.mx*190*dt,BUS_X+20,BUS_X+380);r.d=Math.sign(inp.mx);}
    const aim=Math.hypot(inp.ax,inp.ay)>.35; if(Math.abs(inp.ax)>.3)r.d=Math.sign(inp.ax);
    /* l'arme suit le tir : angle de visee, positif vers le bas */
    const leve=aim?Math.atan2(inp.ay,Math.abs(inp.ax)):(Math.abs(inp.my)>.45?inp.my*.8:null);
    r.vise=(r.vise||0)-dt; let an=leve!==null?clamp(leve,-AN,AN):(r.vise>0?r.an||0:0);
    if(inp.pSwitch&&p.guns.length>1){p.sel^=1;sfx("reload");}
    const hit=(z,dm)=>{z.hp-=dm;z.flash=.09;if(z.hp<=0&&!z.dead){z.dead=true;T.kills++;p.kills++;award(p,80);if(z.st===3||z.st===1)sfx("groan"+(1+irand(3)));}};
    if(inp.pKnife&&r.knife<=0){r.knife=.45;sfx("knife");for(const z of T.z)if(z.st!==0&&!z.dead&&Math.abs(z.x-r.x)<75&&Math.abs(z.y-ROOF)<110){hit(z,9999);break;}}
    if((inp.fire||aim)&&r.cd<=0){
      /* la cible : d'abord du cote ou l'on regarde */
      let best=null,bs=1e9;for(const z of T.z){if(z.dead||z.x<-20||z.x>VW)continue;const dx=z.x-r.x;const s=Math.abs(dx)+Math.abs(z.y-ROOF)*.4+(dx*r.d<-20?600:0)-(z.st===3?120:0)+(aim?Math.abs(angle(Math.atan2(z.y-55-(ROOF-52),dx)-Math.atan2(inp.ay,inp.ax)))*300:0);if(s<bs){bs=s;best=z;}}
      const w=g?WP[g.w]:null, up=g&&g.lv>0&&w.upx||{};
      r.cd=w?clamp(w.cd,.1,.55):.45; r.fire=.1;
      const dm=w?Math.max(110,w.dm*(up.dm||1)*[1,2.5,4.5][g.lv||0]):150;
      if(w)sfx(w.s); else sfx("knife");
      if(best){r.d=Math.sign(best.x-r.x)||r.d; hit(best,dm); const area=w&&(up.boom||w.boom||up.multi||w.multi||w.pierce); if(area)for(const z of T.z)if(z!==best&&!z.dead&&Math.abs(z.x-best.x)<90&&Math.abs(z.y-best.y)<90)hit(z,dm);
        an=clamp(Math.atan2(best.y-55-(ROOF-52),Math.abs(best.x-r.x)),-AN,AN); r.vise=Math.max(.35,r.cd+.1);
        T.shot=(T.shot||[]).concat([[r.x+r.d*30*Math.cos(an),ROOF-52+30*Math.sin(an),best.x,best.y-55,g?g.w:0,.12]]).slice(-6);}
    }
    r.an=an;
  }
  T.z=T.z.filter(z=>!z.dead||!(T.boom=(T.boom||[]).concat([[z.x,z.y-50,.35]]).slice(-8)));
}
const AN=1;   /* inclinaison maximale de l'arme, en radians */
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const dRight=()=>dir8(-Math.PI/4), dLeft=()=>dir8(3*Math.PI/4);
function busZombie(z){
  const sh=A('zomb'+z.k); if(!sh||!sh.width)return;
  const walk=Math.floor(now*(z.st===0?13:8)+z.id*3)%8;
  G.save();G.translate(z.x,z.y);
  if(z.st===0){disc(0,2,18,7,'rgba(0,0,0,.45)');zcell(sh,walk,dRight(),120,150,60,122,0,0,1.05);}
  else if(z.st===1){G.rotate(-.12);zcell(sh,8+(Math.floor(now*6)%3),dRight(),120,150,60,100,-8,0);}
  else if(z.st===2){G.translate(0,-45);G.rotate(-z.u*5.5);zcell(sh,9,dLeft(),120,150,60,80,0,0);}
  else {const d=W.travel.r&&riders().length?(riders().some(([p,i])=>W.travel.r[i].x>z.x)?dRight():dLeft()):dRight();zcell(sh,z.cd>.75?8+Math.min(2,(1.1-z.cd)*9|0):walk,d,120,150,60,122,0,0);}
  G.restore();
  if(z.flash>0){G.globalCompositeOperation='lighter';halo(z.x,z.y-55,30,46,'255,60,30',.8);G.globalCompositeOperation='source-over';}
}
function busFight(t,dt){
  const T=W.travel; if(!T.r)return;
  if(T.done)return;
  for(const z of T.z)busZombie(z);
  for(const [p,i] of riders()){
    const r=T.r[i]; if(!r)continue;
    const g=cur(p), w=g?(WP[g.w].sheet||g.w):0, col=r.knife>.2?(r.knife>.32?10:11):(r.fire>0?9:(r.mv?1+Math.floor(now*11)%8:0)), d=r.d<0?dLeft():dRight();
    const tint=HUE[i];
    disc(r.x,ROOF,20,6,'rgba(0,0,0,.4)'); G.strokeStyle=PCOL[i];G.lineWidth=2.5;G.beginPath();G.ellipse(r.x,ROOF,24,7,0,0,7);G.stroke();
    if(r.hurt>0&&(now*20|0)%2)G.globalAlpha=.4;
    cell(A(feuille('legs',p.skin),tint),r.mv?1+Math.floor(now*11)%8:0,d,130,160,65,128,r.x,ROOF);/* le haut du corps bascule autour des epaules, les jambes restent droites */
    const an=(r.knife>.2?0:r.an||0), ep=ROOF-55;
    G.save();G.translate(r.x,ep);G.rotate(an*r.d);G.translate(-r.x,-ep);
    cell(A(feuille('hero'+w,p.skin),tint),col,d,130,160,65,128,r.x,ROOF);coiffer(p,ANCRES.h[d*12+col],d,65,128,r.x,ROOF,tint);
    G.restore(); G.globalAlpha=1;
    if(r.fire>.04&&g&&!WP[g.w].melee){G.globalCompositeOperation='lighter';flashStar(r.x+r.d*(46*Math.cos(an)-3*Math.sin(an)),ep+46*Math.sin(an)+3*Math.cos(an),r.d>0?an:Math.PI-an,g.up?'210,130,255':'255,190,80');G.globalCompositeOperation='source-over';}
    box(r.x-27,ROOF-128,54,7,3,'#1a0c0c');const k=clamp(p.hp/(mhp(p)),0,1);box(r.x-27,ROOF-128,54*Math.max(.06,k),7,3,k<.4?'#ff5040':'#4fd860');
    text(r.x,ROOF-147,p.name,PCOL[i],13);
  }
  for(const s of T.shot||[]){const [x1,y1,x2,y2,wp]=s;s[5]-=dt;if(s[5]<=0)continue;
    if(wp>=15&&wp<=18){const u=1-s[5]/.12;G.save();G.translate(x1+(x2-x1)*u,y1+(y2-y1)*u);G.scale(1.3,1.3);funShape(G,wp,now);G.restore();}
    else {G.strokeStyle='rgba(255,235,160,.9)';G.lineWidth=3;G.beginPath();G.moveTo(x1,y1);G.lineTo(x2,y2);G.stroke();}
    G.globalCompositeOperation='lighter';halo(x2,y2,22,22,'255,220,150',.9);G.globalCompositeOperation='source-over';}
  T.shot=(T.shot||[]).filter(s=>s[5]>0);
  for(const b of T.boom||[]){b[2]-=dt;const k=1-b[2]/.35;G.globalCompositeOperation='lighter';halo(b[0],b[1],30+k*50,30+k*50,'120,255,90',1-k);G.globalCompositeOperation='source-over';}
  T.boom=(T.boom||[]).filter(b=>b[2]>0);
  /* infos */
  const left=Math.max(0,INTRO+FIGHT-t), k=clamp((t-INTRO)/FIGHT,0,1);
  box(VW/2-190,12,380,48,12,'rgba(8,8,14,.8)','#ffd23c'); text(VW/2,17,"DÉFENDEZ LE BUS !   "+Math.ceil(left)+" s   ·   "+T.kills+" abattus",'#ffd23c',16);
  box(VW/2-170,42,340,9,4,'#2a2430');box(VW/2-170,42,Math.max(8,340*k),9,4,'#6fe07a');
  if(t<INTRO+6)text(VW/2,VH-34,"Bouger : stick ou Q/D   ·   Tirer : gâchette, stick droit, clic ou Espace   ·   Couteau : B ou F",'#fff',14);
}
let busT=0;
/* finitions du bus : phares de toit, pare-buffle, rivets, passages de roue, echelle, guirlande */
function busDeco(x,y,t){
  G.lineCap='round';
  box(x+8,y+100,384,7,3,'#e9edf5'); box(x+8,y+110,384,3,1,'rgba(0,0,0,.35)');
  for(let i=0;i<20;i++){disc(x+22+i*19,y+122,2.4,2.4,'#7a5208');disc(x+21+i*19,y+121,1,1,'#ffe9a0');}
  for(const wx of [78,312]){G.strokeStyle='#2a1c04';G.lineWidth=9;G.beginPath();G.arc(x+wx,y+142,44,Math.PI,0);G.stroke();G.strokeStyle='#e9edf5';G.lineWidth=2;G.beginPath();G.arc(x+wx,y+142,49,Math.PI,0);G.stroke();}
  G.strokeStyle='#b9bcc6';G.lineWidth=5;G.beginPath();G.moveTo(x+398,y+92);G.lineTo(x+424,y+104);G.lineTo(x+424,y+146);G.lineTo(x+398,y+146);G.moveTo(x+411,y+98);G.lineTo(x+411,y+146);G.moveTo(x+400,y+124);G.lineTo(x+424,y+124);G.stroke();
  G.fillStyle='#dfe2ea';for(const h of [106,126,144]){G.beginPath();G.moveTo(x+424,y+h-4);G.lineTo(x+438,y+h);G.lineTo(x+424,y+h+4);G.fill();}
  G.strokeStyle='#4a4a54';G.lineWidth=4;G.beginPath();for(const a of [2,16]){G.moveTo(x+a,y+12);G.lineTo(x+a,y+96);}for(let h=22;h<96;h+=14){G.moveTo(x+2,y+h);G.lineTo(x+16,y+h);}G.stroke();
  box(x+290,y-30,86,22,6,'#14100a','#ffd23c'); text(x+333,y-26,MAPS[W.travel.to].name,'#ffd23c',11);
  G.globalCompositeOperation='lighter';for(let i=0;i<3;i++)halo(x+346+i*17,y-4,20,15,'255,244,200',.65);G.globalCompositeOperation='source-over';
  for(let i=0;i<3;i++)disc(x+346+i*17,y-4,5,5,'#fffbe0');
  if(window.NOEL){G.strokeStyle='#1f5a2a';G.lineWidth=5;G.beginPath();for(let i=0;i<=10;i++){const a=x+12+i*37.4,b=y+9+(i%2)*8;i?G.lineTo(a,b):G.moveTo(a,b);}G.stroke();
    for(let i=0;i<=20;i++){const a=x+12+i*18.7,b=y+9+(i%4===2?8:(i%2?4:0));disc(a,b+2,3.2,3.2,['#ff3b30','#ffd23c','#3fd0ff','#52e06a'][(i+(t*3|0))%4]);}
    disc(x+404,y+84,15,15,'#1f6a2c');disc(x+404,y+84,7,7,'#e8a616');disc(x+404,y+71,5,4,'#ff3b30');
    box(x+14,y-13,322,7,3,'#f2f6ff');}
}
function drawTravel(){
  const t=W.travel.t, to=W.travel.to, run=t*430;
  const c=t<INTRO?t:(t<INTRO+FIGHT?INTRO:INTRO+(t-INTRO-FIGHT)), END=INTRO+2.6, fight=fighting(t);
  const dtv=Math.min(.05,Math.max(0,now-busT)); busT=now;
  const ease=k=>k*k*(3-2*k), wrap=(v,m)=>((v%m)+m)%m;
  const sky=G.createLinearGradient(0,0,0,400);sky.addColorStop(0,'#04061a');sky.addColorStop(.55,'#1b1a48');sky.addColorStop(1,'#6a3560');G.fillStyle=sky;G.fillRect(0,0,VW,VH);
  for(let i=0;i<110;i++){G.fillStyle='rgba(225,232,255,'+(.25+.7*Math.abs(Math.sin(t*2.2+i*1.7)))+')';const s=i%11?1.6:2.8;G.fillRect(wrap(Math.abs(Math.sin(i*91.7)*43758.5)%1*VW-run*.01,VW),Math.abs(Math.sin(i*47.3)*9631.7)%1*260,s,s);}
  if(t>1.1&&t<2){const k=(t-1.1)/.9,x=760-k*300,y=30+k*100;G.strokeStyle='rgba(255,255,255,'+(1-k)+')';G.lineWidth=2;G.beginPath();G.moveTo(x,y);G.lineTo(x+60,y-20);G.stroke();}
  G.globalCompositeOperation='lighter';halo(742,108,190,190,'150,160,255',.55);halo(742,108,90,90,'255,240,220',.7);G.globalCompositeOperation='source-over';
  disc(742,108,46,46,'#f4f0ff');for(const [dx,dy,r] of [[-14,-10,10],[12,8,13],[-8,19,6],[20,-18,5]])disc(742+dx,108+dy,r,r,'rgba(150,150,200,.35)');
  for(let i=0;i<5;i++){const k=t*1.6+i*1.3,x=wrap(i*260-t*40,VW+80)-40,y=80+i*23+Math.sin(k)*9,f=Math.sin(t*14+i)*6;G.strokeStyle='#05040c';G.lineWidth=2.5;G.beginPath();G.moveTo(x-10,y-f);G.quadraticCurveTo(x-4,y-3,x,y+1);G.quadraticCurveTo(x+4,y-3,x+10,y-f);G.stroke();}
  for(const [sp,h,base,col] of [[.04,150,360,'#251f4a'],[.11,95,380,'#181536']]){G.fillStyle=col;G.beginPath();G.moveTo(0,420);for(let x=0;x<=VW+30;x+=30){const u=x+run*sp;G.lineTo(x,base-h*(.55+.45*Math.sin(u*.0093)*Math.sin(u*.021+1)));}G.lineTo(VW,420);G.fill();}
  /* la destination se rapproche */
  const dk=ease(clamp(t/TRAVEL,0,1)),dx=860-dk*130;
  G.fillStyle='#0d0b22';for(let i=0;i<7;i++){const w=22+i%3*9,h=(36+(i*29)%52)*(1+dk*.45);G.fillRect(dx+i*24-80,372-h,w,h);G.beginPath();G.moveTo(dx+i*24-80,372-h);G.lineTo(dx+i*24-80+w/2,372-h-14);G.lineTo(dx+i*24-80+w,372-h);G.fill();
    if(i%2===0){G.fillStyle=(now*3+i|0)%7?'#ffcf5a':'#4a3a20';G.fillRect(dx+i*24-72,372-h+14,6,8);G.fillStyle='#0d0b22';}}
  if(!fight)text(dx,372-130-dk*30,MAPS[to].name,'rgba(255,230,160,'+clamp(t-.4,0,.8)+')',16);
  for(const [sp,step_,h,base,col] of [[.3,46,70,400,'#100f28'],[.62,70,125,424,'#07070f']]){G.fillStyle=col;const off=wrap(run*sp,step_);for(let i=-1;i<VW/step_+2;i++){const x=i*step_-off,n=Math.floor((i*step_+run*sp-off)/step_+.5),hh=h*(.6+.4*Math.abs(Math.sin(n*12.9)));
    for(let k=0;k<3;k++){G.beginPath();G.moveTo(x,base-hh+k*hh*.2);G.lineTo(x-step_*(.3+k*.12),base-hh*.55+k*hh*.24);G.lineTo(x+step_*(.3+k*.12),base-hh*.55+k*hh*.24);G.fill();}
    G.fillRect(x-3,base-14,6,20);}}
  const road=G.createLinearGradient(0,400,0,VH);road.addColorStop(0,'#34313e');road.addColorStop(1,'#121118');G.fillStyle=road;G.fillRect(0,400,VW,140);
  G.fillStyle='#5a5668';G.fillRect(0,400,VW,3);
  G.fillStyle='#d8bc50';for(let i=0;i<9;i++){const x=wrap(i*150-run*1.7,1350)-180;G.beginPath();G.moveTo(x,478);G.lineTo(x+78,478);G.lineTo(x+70,488);G.lineTo(x-10,488);G.fill();}
  /* le bus : arrive, roule, puis file */
  let bx=c<1.3?-520+ease(c/1.3)*800:BUS_X+(fight?0:Math.sin(t*1.3)*6); const derape=W.travel.boue&&c>INTRO+.2?clamp((c-INTRO-.2)/1.4,0,1):0;
  if(!W.travel.boue&&c>4.5)bx+=Math.pow(c-4.5,2)*620; bx+=derape*170;
  let by=268+(fight?0:Math.sin(t*21)*1.6+Math.sin(t*7.3)*1.4); by+=derape*34;
  /* la horde court derriere */
  const d=dir8(-Math.PI/4);
  if(!fight&&!W.travel.done)for(let i=0;i<6;i++){const zx=bx-60-i*58-ease(clamp((t-2)/3,0,1))*(120+i*25)+Math.sin(t*3+i*2)*10,zy=448+(i%3)*14;if(zx<-60)continue;disc(zx,zy,18,7,'rgba(0,0,0,.45)');zcell(A('zomb'+(i%3)),Math.floor(t*13+i*3)%8,d,120,150,60,122,zx,zy,1.05);}
  G.save(); if(derape){G.translate(bx+200,by+145);G.rotate(Math.sin(derape*7)*.09*(1-derape)+derape*.13);G.translate(-bx-200,-by-145);}
  disc(bx+200,by+168,230,16,'rgba(0,0,0,.55)');
  G.globalCompositeOperation='lighter';
  const beam=G.createLinearGradient(bx+392,0,bx+780,0);beam.addColorStop(0,'rgba(255,236,170,.55)');beam.addColorStop(1,'rgba(255,236,170,0)');G.fillStyle=beam;G.beginPath();G.moveTo(bx+394,by+104);G.lineTo(bx+790,by+66);G.lineTo(bx+790,by+182);G.lineTo(bx+394,by+122);G.fill();
  G.globalCompositeOperation='source-over';
  for(let i=0;i<12;i++){const k=(t*1.8+i/12)%1;halo(bx-6-k*170,by+134-k*40-(i%3)*4,9+k*38,8+k*30,'160,160,185',.55*(1-k));}
  const paint=G.createLinearGradient(0,by,0,by+145);paint.addColorStop(0,'#ffd23c');paint.addColorStop(.5,'#e8a616');paint.addColorStop(1,'#8a5a08');
  box(bx,by,398,140,22,paint,'#3a2604'); box(bx+10,by-9,330,14,7,'#c58c10','#3a2604');
  for(let i=0;i<4;i++){box(bx+30+i*66,by-24,46,17,4,['#5a3a1c','#3a4a2a','#6a2a22','#2a3450'][i],'#14100a');}
  for(let i=0;i<5;i++){const wx=bx+16+i*63;box(wx,by+18,55,52,8,'#1c2436','#3a2604');
    const gl=G.createLinearGradient(wx,by+18,wx+55,by+70);gl.addColorStop(0,'rgba(150,200,255,.55)');gl.addColorStop(1,'rgba(255,190,110,.35)');G.fillStyle=gl;G.fillRect(wx+3,by+21,49,46);
    const p=c<INTRO-.4||W.travel.done?W.p.filter(q=>!q.gone)[i]:null;
    if(p){const s=A(feuille('hero0',p.skin),W.p.indexOf(p)?HUE[W.p.indexOf(p)]:''),bob=Math.sin(t*9+i)*1.5;if(s&&s.width){G.save();G.beginPath();G.rect(wx+3,by+21,49,46);G.clip();G.drawImage(s,0,d*160*HD,130*HD,80*HD,wx-37,by+4+bob,130,80);G.restore();}}
    G.strokeStyle='rgba(255,255,255,.35)';G.lineWidth=4;G.beginPath();G.moveTo(wx+8,by+60);G.lineTo(wx+28,by+24);G.stroke();}
  box(bx+336,by+18,54,108,8,'#22304a','#3a2604');G.fillStyle='rgba(160,205,255,.45)';G.fillRect(bx+341,by+23,44,50);
  box(bx+4,by+78,328,16,4,'#8a1c12','#3a2604');text(bx+168,by+78,"LA GRANDE TOURNÉE",'#ffe9a8',12);
  box(bx+382,by+98,18,24,5,'#fff6cc','#3a2604');box(bx-4,by+100,12,20,4,'#ff3a2c','#3a2604');box(bx-6,by+128,412,14,6,'#4a4a54','#17171c');
  G.globalCompositeOperation='lighter';halo(bx+396,by+110,46,40,'255,245,200',.9);halo(bx,by+110,28,24,'255,50,30',.8);G.globalCompositeOperation='source-over';
  for(const wx of [78,312]){const x=bx+wx,y=by+142;disc(x,y,37,37,'#3a2604');disc(x,y,33,33,'#0b0b0e');disc(x,y,19,19,'#b9bcc6');disc(x,y,13,13,'#5a5d68');
    G.strokeStyle='#d8dbe4';G.lineWidth=3;for(let i=0;i<5;i++){const a=t*17+i*1.2566;G.beginPath();G.moveTo(x,y);G.lineTo(x+Math.cos(a)*17,y+Math.sin(a)*17);G.stroke();}disc(x,y,5,5,'#2a2c34');
    for(let i=0;i<3;i++){const k=(t*5+i/3)%1;halo(x-24-k*70,y+30-k*16,6+k*22,5+k*14,'190,170,150',.45*(1-k));}}
  busDeco(bx,by,t); G.restore();
  if(derape)for(let i=0;i<26;i++){const k=(t*2.2+i/26)%1;disc(bx+40+(i*41)%340-k*120,452-Math.sin(k*3.14)*(30+(i*17)%70)*derape,3+(i%4),3+(i%3),'rgba(78,54,28,'+(.95*derape)+')');}
  if(derape>.5){disc(bx+200,458,260*derape,22,'rgba(52,36,18,.95)');}
  /* brume au premier plan, herbes et lignes de vitesse */
  for(let i=0;i<9;i++){const x=wrap(i*170-run*.9,VW+320)-160;halo(x,505+Math.sin(i*2+t)*10,170,55,'170,160,210',.3);}
  G.fillStyle='#030305';for(let i=0;i<26;i++){const x=wrap(i*47-run*2.4,VW+80)-40,h=16+(i*13)%22;G.beginPath();G.moveTo(x,VH);G.lineTo(x+4,VH-h);G.lineTo(x+9,VH);G.lineTo(x+14,VH-h*.7);G.lineTo(x+19,VH);G.fill();}
  G.fillStyle='rgba(235,240,255,.22)';for(let i=0;i<14;i++)G.fillRect(wrap(i*211-run*3.2,VW+200)-100,210+(i*67)%290,60+(i%4)*24,1.5);
  if(fight)busFight(t,paused?0:dtv);
  G.drawImage(vignette(false),0,0,VW,VH);
  /* bandes de cinema et titre */
  const bar=fight?0:ease(clamp(Math.min(c/.5,(END-c)/.4),0,1))*52;G.fillStyle='#000';G.fillRect(0,0,VW,bar);G.fillRect(0,VH-bar,VW,bar);
  G.globalAlpha=fight?0:clamp(Math.min(c-.35,(END-.4-c)*3),0,1);G.save();G.shadowColor='#ff8a20';G.shadowBlur=18;text(VW/2,66,derape?"LE BUS DÉRAPE !":"En route vers "+MAPS[to].name,'#ffd23c',38);G.restore();text(VW/2,112,derape?"Vous voilà embourbés...":(t<INTRO?"Accrochez-vous !":"Terminus !"),'#fff',16);G.globalAlpha=1;
  const fade=clamp(Math.max(1-t/.35,(c-END+.45)/.4),0,1);if(fade){G.fillStyle='rgba(0,0,0,'+fade+')';G.fillRect(0,0,VW,VH);}
}
