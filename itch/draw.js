"use strict";
/* ---------- sol detaille (64 px par case) ---------- */
const FIXE=window.LITE?{willReadFrequently:true}:undefined;
/* sur console : tout est redessine au debut de chaque manche et au retour sur le jeu */
let solManche=-1;
function purge(){ grounds.mi=-1; for(const e of bmp.values())if(e.b&&e.b.close)e.b.close(); bmp.clear(); for(const o of [glows,puC,vigs,gunC,funC,camoIco,craieC,camoPat])for(const k in o)delete o[k]; redC=null; mini.t=-9; mini.mi=-1; }
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&window.LITE)purge();});
cv.addEventListener('contextrestored',()=>purge());
let grounds={mi:-1,c:null,puddles:[],tufts:[]};
function ground(mi){
  if(grounds.mi===mi)return grounds;
  const th=MAPS[mi].th;
  if(grounds.c)grounds.c.width=grounds.c.height=0;
  const S=32,D=window.UL?.5:window.ECO?.75:(window.LITE?1:1.5),c=document.createElement('canvas');c.width=c.height=N*S*D;const g=c.getContext('2d',FIXE),m=MAPS[mi];g.scale(D,D);
  const TH=[{out:'#20261c',grass:['#3c5230','#2c3c22','#4a6238'],r:[['slab','#74726a'],['wood','#76502f'],['metal','#5e666e'],['tile','#687678'],['slab','#66625c']]},
    {out:'#33421c',grass:['#5f7a2c','#7a8c34','#465c20'],r:[['straw','#80682e'],['wood','#865a30'],['wood','#70492a'],['straw','#766030'],['slab','#7e7764']]},
    {out:'#2a2018',grass:['#4a3a2a','#5a4630','#33281c'],r:[['dirt','#72563c'],['dirt','#5e4834'],['wood','#64442a'],['slab','#605a54'],['dirt','#543f30']]},
    {out:'#242630',grass:['#3c4a3a','#50525c','#2c3028'],r:[['asphalt','#50505a'],['tile','#827062'],['wood','#70503e'],['tile','#626c78'],['slab','#686662']]},
    {out:'#14251f',grass:['#27442f','#355a3a','#1c3022'],r:[['slab','#5c6772'],['dirt','#444038'],['dirt','#4a4640'],['slab','#505462'],['tile','#565e68']]},
    {out:'#1c2420',grass:['#34463c','#46584c','#222e28'],r:[['dirt','#5c5044']]}][th];
  let seed=mi*977+5; const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const shade=(hex,d)=>{const n=parseInt(hex.slice(1),16);return 'rgb('+[n>>16,(n>>8)&255,n&255].map(v=>clamp(v+d,0,255)|0).join(',')+')';};
  const speck=(x,y,w,h,col,n,sz)=>{for(let i=0;i<n;i++){g.fillStyle=shade(col,R()*50-25);g.fillRect(x+R()*w,y+R()*h,.5+R()*(sz||2),.5+R()*(sz||2));}};
  const line=(pts,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();pts.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.stroke();};
  const crack=(x,y,l,col)=>{let a=R()*6.3;const pts=[[x,y]];for(let i=0;i<5;i++){a+=R()*1.4-.7;x+=Math.cos(a)*l/5;y+=Math.sin(a)*l/5;pts.push([x,y]);}line(pts,col,.8);if(R()<.5)line([pts[2],[pts[2][0]+R()*10-5,pts[2][1]+R()*10-5]],col,.6);};
  const blob=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();for(let i=0;i<10;i++){const a=i/10*6.283,k=r*(.6+R()*.7);g[i?'lineTo':'moveTo'](x+Math.cos(a)*k,y+Math.sin(a)*k);}g.closePath();g.fill();};
  const rect=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  /* dehors : terre, herbe, cailloux */
  rect(TH.out,0,0,N*S,N*S);
  for(let i=0;i<260;i++)blob(R()*N*S,R()*N*S,12+R()*40,'rgba('+(R()<.5?'0,0,0,':'120,110,80,')+(.06+R()*.1)+')');
  speck(0,0,N*S,N*S,TH.out,26000,2.5);
  for(let i=0;i<2600;i++){const x=R()*N*S,y=R()*N*S,col=TH.grass[i%3];for(let k=0;k<4;k++)line([[x+k*2,y],[x+k*2+R()*4-2,y-3-R()*6]],col,1);}
  for(let i=0;i<700;i++){const x=R()*N*S,y=R()*N*S,r=1+R()*3;rect('rgba(0,0,0,.4)',x,y+1,r*1.6,r);rect(shade('#6a6a62',R()*40-20),x,y,r*1.4,r);}
  const cellTex=(x,y,style,base)=>{
    const X=x*S,Y=y*S; rect(shade(base,R()*10-5),X,Y,S,S);
    if(style==='wood'){for(let i=0;i<4;i++){const py=Y+i*8;rect(shade(base,R()*28-14),X,py,S,8);rect(shade(base,-42),X,py,S,.8);rect(shade(base,22),X,py+.8,S,.6);const j=X+R()*S;rect(shade(base,-42),j,py,.8,8);
        for(let k=0;k<3;k++){const gx=X+R()*S*.6,gy=py+2+R()*5;line([[gx,gy],[gx+6+R()*10,gy+R()*1.6-.8]],shade(base,-18),.5);}
        rect(shade(base,-50),j+2,py+2,1,1);rect(shade(base,-50),j+2,py+5,1,1);if(R()<.04){g.fillStyle=shade(base,-36);g.beginPath();g.ellipse(X+R()*S,py+4,3,1.8,0,0,7);g.fill();}}}
    else if(style==='tile'){for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]){const tx=X+a*16,ty=Y+b*16;rect(shade(base,((a+b+x+y)&1?14:-12)+R()*10-5),tx,ty,16,16);rect(shade(base,30),tx+1,ty+1,14,.7);rect(shade(base,-48),tx,ty,16,.8);rect(shade(base,-48),tx,ty,.8,16);}if(R()<.14)crack(X+R()*S,Y+R()*S,18,shade(base,-55));}
    else if(style==='slab'){const o=(y&1)?S/2:0;rect(shade(base,-40),X,Y,S,1);rect(shade(base,24),X,Y+1,S,.8);rect(shade(base,-40),X+o,Y,1,S);rect(shade(base,24),X+o+1,Y,.8,S);if(R()<.2)crack(X+R()*S,Y+R()*S,22,shade(base,-55));}
    else if(style==='metal'){rect(shade(base,-42),X,Y,S,S);rect(shade(base,R()*8),X+1,Y+1,S-2,S-2);rect(shade(base,30),X+2,Y+2,S-4,1);for(const [a,b] of [[4,4],[S-6,4],[4,S-6],[S-6,S-6]]){rect(shade(base,-40),X+a+.6,Y+b+.6,2.4,2.4);rect(shade(base,48),X+a,Y+b,2,2);}
        if((x+y)%3===0)for(let i=0;i<4;i++)for(let k=0;k<3;k++)line([[X+7+i*5,Y+10+k*5],[X+10+i*5,Y+8+k*5]],shade(base,26),1);if(R()<.2)blob(X+R()*S,Y+R()*S,3+R()*7,'rgba(140,66,20,.35)');}
    else if(style==='straw'){speck(X,Y,S,S,base,10,2);for(let i=0;i<9;i++){const a=X+R()*S,b=Y+R()*S,an=R()*3.14,l=3+R()*8;line([[a,b],[a+Math.cos(an)*l,b+Math.sin(an)*l]],shade(base,R()*70-24),.8);}}
    else if(style==='dirt'){for(let i=0;i<3;i++)blob(X+R()*S,Y+R()*S,3+R()*8,'rgba('+(R()<.5?'0,0,0,':'200,170,130,')+(.07+R()*.1)+')');for(let i=0;i<4;i++){const a=X+R()*S,b=Y+R()*S;rect('rgba(0,0,0,.35)',a,b+1,3,1.6);rect(shade(base,28),a,b,2.6,1.6);}}
    else if(style==='asphalt'){speck(X,Y,S,S,base,22,1.6);if(R()<.07)crack(X+R()*S,Y+R()*S,36,shade(base,-40));}
    speck(X,Y,S,S,base,10,1.4);
  };
  const roomOf=(x,y)=>{let i=m.rooms.findIndex(r=>x>=r[0]&&y>=r[1]&&x<=r[2]&&y<=r[3]);if(i<0)i=m.rooms.findIndex(r=>x>=r[0]-1&&y>=r[1]-1&&x<=r[2]+1&&y<=r[3]+1);return i<0?0:i;};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const t=+m.g[y*N+x]; if(t===EXT)continue;
    if(m.road){if(m.maison&&dansLogis(x,y))cellTex(x,y,'slab','#6e5238');else cellTex(x,y,'dirt',m.marais?'#46542e':(m.maison?'#6b7482':'#5c5044'));continue;}
    const st=TH.r[roomOf(x,y)%TH.r.length]; cellTex(x,y,st[0],st[1]);
  }
  if(m.road){const P=m.path.map(([a,b])=>[a*S+16,b*S+16]);g.lineJoin='round';line(P,'rgba(30,22,16,.5)',34);line(P,'rgba(150,130,100,.22)',20);g.setLineDash([6,20]);line(P,'rgba(160,230,255,.55)',4);g.setLineDash([]);}
  if(m.marais)for(let i=0;i<110;i++){const x=(8+R()*24)*S,y=(11+R()*25)*S;blob(x,y,8+R()*22,'rgba(26,52,46,.55)');}
  /* details : taches, papiers, douilles, sang seche */
  const floors=[];for(let i=0;i<N*N;i++)if(+m.g[i]===FLOOR)floors.push(i);
  const spot=()=>{const i=floors[R()*floors.length|0];return [(i%N+R())*S,((i/N|0)+R())*S];};
  for(let i=0;i<150;i++){const [x,y]=spot();blob(x,y,4+R()*14,'rgba(0,0,0,'+(.06+R()*.12)+')');}
  for(let i=0;i<110;i++){const [x,y]=spot();g.save();g.translate(x,y);g.rotate(R()*6.3);
    const k=R(); if(k<.35){rect('rgba(0,0,0,.3)',.6,.8,7,5);rect(shade('#b8b0a0',R()*30-15),0,0,7,5);rect('#8a8478',1,1.5,5,.6);rect('#8a8478',1,3,4,.6);}
    else if(k<.7){for(let j=0;j<4;j++){rect('#c89a34',R()*10,R()*8,3.4,1.2);}}
    else {line([[0,0],[5+R()*6,2],[9+R()*6,-1]],'#5a4a34',1.4);rect('#7a7a72',3,4,3,2.4);}
    g.restore();}
  if(th===1)for(let i=0;i<320;i++){const [x,y]=spot();line([[x,y],[x+R()*10-5,y+R()*6-3]],R()<.5?'#c8a850':'#a88a3a',.8);}
  if(th===4)for(let i=0;i<260;i++){const [x,y]=spot();blob(x,y,1+R()*2.4,['#7a5a24','#8a4a1e','#5a5a2a'][i%3]);}
  /* poussiere accumulee le long des sols */
  for(let i=0;i<190;i++){const [x,y]=spot();blob(x,y,3+R()*11,'rgba(190,170,135,'+(.05+R()*.08)+')');}
  if(th===1)for(let i=0;i<60;i++){const [x,y]=spot();for(let k=0;k<14;k++){const a=R()*3.14,l=4+R()*7,u=x+R()*22-11,v=y+R()*14-7;line([[u,v],[u+Math.cos(a)*l,v+Math.sin(a)*l]],R()<.5?'#d6b254':'#9c7c30',.9);}}
  /* lumiere douce et motif au centre de chaque salle */
  if(!m.road)m.rooms.forEach((r,k)=>{const cx=(r[0]+r[2]+1)/2*S,cy=(r[1]+r[3]+1)/2*S,rr_=Math.min(r[2]-r[0],r[3]-r[1])*S*.34;
    const lg=g.createRadialGradient(cx,cy,4,cx,cy,rr_*2.2);lg.addColorStop(0,'rgba(255,220,170,.13)');lg.addColorStop(1,'rgba(255,220,170,0)');g.fillStyle=lg;g.fillRect(cx-rr_*2.2,cy-rr_*2.2,rr_*4.4,rr_*4.4);
    g.save();g.translate(cx,cy);g.globalAlpha=.34;
    const col=['#c8a020','#a84a20','#d08a30','#d8d0c0','#50b890'][th]||'#888';g.strokeStyle=col;g.lineWidth=5;
    if(k===0){g.beginPath();g.arc(0,0,rr_,0,7);g.stroke();g.lineWidth=2;g.beginPath();g.arc(0,0,rr_*.8,0,7);g.stroke();for(let i=0;i<3;i++){g.rotate(2.094);g.fillStyle=col;g.beginPath();g.moveTo(0,0);g.arc(0,0,rr_*.66,-.5,.5);g.closePath();g.fill();}}
    else {g.rotate(Math.PI/4);g.strokeRect(-rr_*.7,-rr_*.7,rr_*1.4,rr_*1.4);g.lineWidth=2;g.strokeRect(-rr_*.54,-rr_*.54,rr_*1.08,rr_*1.08);}
    g.restore();});
  /* ombre au pied des murs */
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=+m.g[y*N+x]; if(t!==WALL&&t!==WINDOW)continue;for(let k=1;k<=4;k++)rect('rgba(4,4,8,.11)',x*S-k*2.4,y*S-k*2.4,S+k*4.8,S+k*4.8);}
  if(window.NOEL)neigeSol(g,m,S);
  const puddles=[];
  if(th===3||th===5)for(let i=0;i<34;i++){const [x,y]=spot(),r=7+R()*16;blob(x,y,r,'rgba(30,40,66,.5)');blob(x-2,y-2,r*.6,'rgba(110,140,190,.22)');puddles.push([x*2,y*2,r*2]);}
  return grounds={mi,c,puddles,k:S*D/CELL};
}

/* ---------- images decodees : seulement celles qui servent, pour la memoire de la console ---------- */
const bmp=new Map();let lastSweep=0;
function A(n,tint){
  const k=tint?n+'#'+tint:n; let e=bmp.get(k);
  if(!e){ const i=img[n]; if(!i||!i.width)return i; e={b:null,t:now}; bmp.set(k,e);
    let src=i; if(tint){if(/^p\d$/.test(tint))src=equipe(i,+tint[1]);else{src=document.createElement('canvas');src.width=i.width;src.height=i.height;const g=src.getContext('2d',FIXE);g.filter=tint;g.drawImage(i,0,0);}e.b=src;}
    if(window.createImageBitmap)createImageBitmap(src).then(b=>{if(bmp.get(k)===e){e.b=b;if(tint)src.width=src.height=0;}else b.close();},()=>{});
  }
  e.t=now; return e.b||img[n];
}
function sweep(){ if(now-lastSweep<4)return; lastSweep=now; for(const [k,e] of bmp)if(now-e.t>(window.LITE?8:25)){if(e.b&&e.b.close)e.b.close();bmp.delete(k);} }
/* les pastilles magenta des heros prennent la couleur du joueur */
function equipe(i,n){
  const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);
  const h=PCOL[n],col=[1,3,5].map(k=>parseInt(h.substr(k,2),16));
  for(let y=0;y<c.height;y+=128){ const d=g.getImageData(0,y,c.width,Math.min(128,c.height-y)),a=d.data;
  for(let k=0;k<a.length;k+=4){const r=a[k],v=a[k+1],b=a[k+2]; if(a[k+3]&&r>v*1.5+12&&b>v*1.5+12&&r<b*1.7&&b<r*1.7){const l=Math.min(1.15,(r+b)/360);a[k]=col[0]*l;a[k+1]=col[1]*l;a[k+2]=col[2]*l;}}
  g.putImageData(d,0,y); }
  return c;
}
/* les pas suivent la distance reellement parcourue : les pieds ne patinent plus.
   Une foulee complete (8 images) = FOULEE unites de sol. */
const FOULEE=150;
function demarche(p){
  let a=p.an; if(!a)a=p.an={x:p.x,y:p.y,ph:0,md:p.a,t:now,idle:1};
  if(a.t!==now){ const dt=now-a.t,dx=p.x-a.x,dy=p.y-a.y,d=Math.hypot(dx,dy); a.t=now;a.x=p.x;a.y=p.y;
    if(d>.4&&d<90&&!(p.dive>0)){a.ph=(a.ph+d/FOULEE)%1;a.md=Math.atan2(dy,dx);a.idle=0;} else a.idle+=dt; }
  const va=a.idle<.1; let ld=p.a, col=0;
  if(va){ let e=Math.atan2(Math.sin(a.md-p.a),Math.cos(a.md-p.a)), ph=a.ph;
    if(Math.abs(e)>1.75){e=Math.atan2(Math.sin(e+Math.PI),Math.cos(e+Math.PI));ph=1-ph;}   /* a reculons */
    ld=p.a+clamp(e,-1.57,1.57); col=1+Math.floor(ph*8)%8; }
  return {col,ld};
}
/* tout ce qui peut apparaitre est prepare a l'avance */
let warm='';
function prepare(){
  const key=W.mi+':'+W.p.map(p=>p.g?p.g.map(g=>g.w).join('.'):(cur(p)||{}).w).join(',');
  if(key===warm)return;
  if(window.LITE){ if(guide)return; warm=key; const file=['zomb0','zomb1','zomb2','dog']; file.forEach((n,k)=>setTimeout(()=>{ if(W&&state==='play')A(n); },600+k*500)); return; }
  warm=key;
  for(const n of ['zomb0','zomb1','zomb2','dog','zomb3','zomb10','chest0x','chest1x','chest0y','chest1y'])A(n);
  if(MAPS[W.mi].road)for(const k of [...MAPS[W.mi].mons,9])A('zomb'+k);
  W.p.forEach((p,i)=>{const g=cur(p);A(fe('hero0',p),HUE[i]);A(fe('legs',p),HUE[i]);A(fe('dive',p),HUE[i]);if(g)A(fe('hero'+(WP[g.w].sheet||g.w),p),HUE[i]);});
}

/* ---------- qualite automatique selon la fluidite ---------- */
let Q=window.ECO?0:(window.LITE&&!window.BEAU?1:2),slow=0,fast=0,perfT=0;
function perf(){const t=performance.now(),d=t-perfT;perfT=t;if(d>200||d<=0)return;
  if(d>(window.ECO?48:24)){slow+=d;fast=0;}else{fast+=d;slow=Math.max(0,slow-d);}
  if(slow>(window.ECO?4000:1500)&&Q>0){Q--;slow=0;if(window.ECO&&!Q)lent=true;fit();}}

/* ---------- lumieres ---------- */
const glows={};
function glow(rgb){
  if(glows[rgb])return glows[rgb];
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d',FIXE),r=g.createRadialGradient(64,64,0,64,64,64);
  r.addColorStop(0,'rgba('+rgb+',1)');r.addColorStop(.35,'rgba('+rgb+',.62)');r.addColorStop(.7,'rgba('+rgb+',.2)');r.addColorStop(1,'rgba('+rgb+',0)');g.fillStyle=r;g.fillRect(0,0,128,128);return glows[rgb]=c;
}
const LW=320,LH=180,lm=document.createElement('canvas');lm.width=LW;lm.height=LH;const LG=lm.getContext('2d');
const AMB=['#85858f','#968e82','#857a72','#7a809a','#6e8288','#6a7480'];
const THC=['255,190,110','255,200,120','255,170,80','255,215,140','150,230,190','170,215,255'];

/* ---------- dessin du monde ---------- */
const VUES=[1,.82,.66,.66,.82], VNOMS=["proche","large","très large","toute la carte","écran partagé"]; let vue=1; try{const v=localStorage.getItem("bz_vue"); if(v!==null&&VUES[+v])vue=+v;}catch(e){}
let camu=0,camv=0,zoom=1,now=0,camLast=null,camSm=null;
const iso=(x,y)=>[(x-y)*C,(x+y)*C*SE];
function scr(x,y){return [(x-y)*C-camu,(x+y)*C*SE-camv];}
function spr(n,x,y,w,h,ax,ay,alpha,tint){const i=A(n,tint); if(!i||!i.width)return; if(alpha)G.globalAlpha=alpha; G.drawImage(i,x-ax,y-ay,w,h); G.globalAlpha=1;}
/* planches en haute definition : 1,5 pixel par point */
const HD=window.UL?.3:window.LITE?(window.ITCH?.6:.9):1.2;   /* sur console : planches réduites, moins de mémoire */
/* chapeau et accessoire poses sur la tete : anc = [x,y,inclinaison] dans la case (ax,ay = les pieds) */
function coiffer(p,anc,dir,ax,ay,x,y,tint,grand){
  if(!anc)return;
  for(const n of [p.acc,p.chap]){ if(!n||(n===p.chap&&fille(p)&&CHAP_DEPART.includes(n)))continue; const G_=grand&&grand(n), s=G_||A('chap_'+n,tint); if(!s||!s.width)continue; const c=G_?s.height:64*HD;
    G.save();G.translate(x+anc[0]-ax,y+anc[1]-ay); if(anc[2])G.rotate(anc[2]);
    const q=ancresDe(p)===ANCRES?1:1.3; G.drawImage(s,dir*c,0,c,c,-32*q,-38.4*q,64*q,64*q);G.restore(); }
}
function cell(sheet,col,row,w,h,ax,ay,x,y,k){ if(!sheet||!sheet.width)return; k=k||1; G.drawImage(sheet,col*w*HD,row*h*HD,w*HD,h*HD,x-ax*k,y-ay*k,w*k,h*k); }
/* zombies : l'echelle se lit dans la planche elle-meme (15 images de large) */
function zcell(sheet,col,row,w,h,ax,ay,x,y,k){ if(!sheet||!sheet.width)return; k=k||1; const e=sheet.width/(15*w); G.drawImage(sheet,col*w*e,row*h*e,w*e,h*e,x-ax*k,y-ay*k,w*k,h*k); }
function disc(x,y,rx,ry,c){G.fillStyle=c;G.beginPath();G.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,7);G.fill();}
function halo(x,y,rx,ry,rgb,a){if(a<=0||rx<=0)return;G.globalAlpha=Math.min(1,a);G.drawImage(glow(rgb),x-rx,y-ry,rx*2,ry*2);G.globalAlpha=1;}
function text(x,y,t,c,sz,al){G.font='bold '+(sz||15)+'px "Trebuchet MS",sans-serif';G.textAlign=al||'center';G.textBaseline='top';G.fillStyle='rgba(0,0,0,.8)';G.fillText(t,x+1.5,y+1.5);G.fillStyle=c||'#fff';G.fillText(t,x,y);}
function oy0(o){return o.y;}
function rack(x,y,o,hide){
  const k=o.axis==='x'?1:-1, dx=o.axis==='x'?15:-15, cx=x+dx, cy=y-24;   /* adosse au fond de la case */
  G.save();G.translate(cx,cy);G.transform(1,k*SE,0,1,0,0);if(hide)G.globalAlpha=.45;
  G.fillStyle='rgba(0,0,0,.45)';G.fillRect(-46,-50,100,66);
  G.fillStyle='#3a2414';G.fillRect(-48,4,7,24);G.fillRect(41,4,7,24);
  const gd=G.createLinearGradient(0,-56,0,10);gd.addColorStop(0,'#2d3f55');gd.addColorStop(1,'#111a26');G.fillStyle=gd;G.fillRect(-50,-56,100,64);
  G.strokeStyle='#d8a83a';G.lineWidth=4;G.strokeRect(-50,-56,100,64);
  const a=.55+.25*Math.sin(now*3+o.x);G.strokeStyle='rgba(150,225,255,'+a+')';G.lineWidth=2;G.strokeRect(-45,-51,90,54);
  halo(0,-25,52,34,'170,225,255',.5);
  const w=img['wp'+o.p];if(w&&w.width){G.drawImage(w,-48,-47,96,44);}
  G.fillStyle='#ffd83a';for(const px of[-44,44]){G.beginPath();G.arc(px,-60,3,0,7);G.fill();halo(px,-60,11,11,'255,220,90',.9);}
  G.restore();
}
/* --- camouflages --- */
const camoPat=[],camoIco={};
function camoCanvas(i){
  if(camoPat[i])return camoPat[i];
  const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d',FIXE);let sd=i*31+7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const fill=col=>{g.fillStyle=col;g.fillRect(0,0,96,96);};
  const blob=(n,cols,r)=>{for(let k=0;k<n;k++){const x=R()*96,y=R()*96;g.fillStyle=cols[R()*cols.length|0];g.beginPath();for(let j=0;j<9;j++){const an=j/9*6.283,d=r*(.5+R());g[j?'lineTo':'moveTo'](x+Math.cos(an)*d,y+Math.sin(an)*d);}g.closePath();g.fill();}};
  const stripes=(cols,w)=>{g.save();g.translate(48,48);g.rotate(.8);for(let x=-90,k=0;x<90;x+=w,k++){g.fillStyle=cols[k%cols.length];g.fillRect(x,-90,w+1,180);}g.restore();};
  if(i===0){stripes(['#ffd23c','#ffb000','#fff2a0','#d89000'],9);}
  else if(i===1){fill('#8fe4ff');blob(60,['#e8fbff','#4ab8ff','#ffffff','#b8d8ff'],7);}
  else if(i===2){fill('#1a0a45');blob(22,['#5a1aa8','#a02ac0','#203a9a'],12);g.fillStyle='#fff';for(let k=0;k<60;k++)g.fillRect(R()*96,R()*96,2,2);}
  else if(i===3){fill('#2a0a04');blob(26,['#ff3a00','#ff8a00'],9);blob(16,['#ffd23c'],4);}
  else if(i===4){fill('#123a10');blob(30,['#6cff20','#2aa018','#c8ff50'],8);}
  else if(i===5){stripes(['#ff3040','#ff9a20','#ffe830','#40e060','#30b0ff','#9a50ff'],8);}
  else if(i===6){fill('#ff8a10');for(let k=0;k<14;k++){g.strokeStyle='#140800';g.lineWidth=2+R()*6;g.beginPath();let x=R()*96,y=R()*96;g.moveTo(x,y);g.lineTo(x+8,y+14);g.lineTo(x+4,y+30);g.stroke();}}
  else {fill('#081820');g.strokeStyle='#20ffe0';g.lineWidth=2;for(let k=0;k<22;k++){let x=(R()*12|0)*8,y=(R()*12|0)*8;g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()*4|0)*8,y);g.lineTo(x+(R()*4|0)*8,y+16);g.stroke();g.fillStyle='#ff40c0';g.fillRect(x-2,y-2,5,5);}}
  return camoPat[i]=c;
}
function camoPaint(src,i,scale){
  const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d',FIXE);g.drawImage(src,0,0);
  g.globalCompositeOperation='source-atop';const pt=g.createPattern(camoCanvas(i),'repeat');if(pt.setTransform&&window.DOMMatrix)pt.setTransform(new DOMMatrix([scale,0,0,scale,0,0]));
  g.globalAlpha=.86;g.fillStyle=pt;g.fillRect(0,0,c.width,c.height);
  g.globalCompositeOperation='multiply';g.globalAlpha=.38;g.drawImage(src,0,0);
  g.globalCompositeOperation='destination-in';g.globalAlpha=1;g.drawImage(src,0,0);
  return c;
}
function gunIcon(w,camo){
  const base=wicon(w);if(!(camo>=0)||!base||!base.width)return base;
  const k=(w>=14?'f'+w:(WP[w]&&WP[w].sheet)||w)+'_'+camo;return camoIco[k]||(camoIco[k]=camoPaint(base,camo,.6));
}
function camoSheet(w,camo){
  const n='mask'+w,i=img[n];if(!i||!i.width)return null;const k=n+'@'+camo;let e=bmp.get(k);
  if(!e){e={b:camoPaint(i,camo,.45),t:now};bmp.set(k,e);if(window.createImageBitmap)createImageBitmap(e.b).then(b=>{if(bmp.get(k)===e){e.b.width=e.b.height=0;e.b=b;}else b.close();},()=>{});}
  e.t=now;return e.b;
}
/* --- bonus au sol : une forme et une couleur par bonus --- */
const puC=[];
function puIcon(k){
  if(puC[k])return puC[k];
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d',FIXE);g.translate(64,64);g.lineJoin='round';
  const out=(f,col)=>{g.fillStyle=col;g.strokeStyle='#0a0a0a';g.lineWidth=9;g.beginPath();f();g.closePath();g.stroke();g.fill();};
  if(k===0){out(()=>g.rect(-44,-8,88,44),'#3f9a3a');out(()=>g.rect(-48,-20,96,14),'#62c850');for(const x of[-26,0,26]){out(()=>{g.moveTo(x-9,-20);g.lineTo(x-9,-38);g.quadraticCurveTo(x,-58,x+9,-38);g.lineTo(x+9,-20);},'#ffd23c');}g.fillStyle='#e8ffe0';g.font='bold 24px sans-serif';g.textAlign='center';g.fillText('AMMO',0,24);}
  else if(k===1){out(()=>{g.arc(0,-10,38,Math.PI*.82,Math.PI*2.18);g.lineTo(20,42);g.lineTo(-20,42);},'#fff4ec');g.fillStyle='#d81010';for(const x of[-15,15]){g.beginPath();g.ellipse(x,-8,11,13,0,0,7);g.fill();}g.fillStyle='#0a0a0a';g.beginPath();g.moveTo(0,6);g.lineTo(-7,20);g.lineTo(7,20);g.fill();for(const x of[-9,0,9])g.fillRect(x-1.5,28,3,14);}
  else if(k===2){out(()=>g.arc(0,0,46,0,7),'#ffc414');g.lineWidth=4;g.strokeStyle='#fff0a0';g.beginPath();g.arc(0,0,37,0,7);g.stroke();g.font='900 46px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='#5a3000';g.strokeText('X2',0,3);g.fillStyle='#fff';g.fillText('X2',0,3);}
  else if(k===3){out(()=>g.arc(-4,10,36,0,7),'#24262c');out(()=>g.rect(6,-36,22,20),'#8a8e96');g.strokeStyle='#d8b070';g.lineWidth=6;g.beginPath();g.moveTo(17,-36);g.quadraticCurveTo(28,-58,46,-46);g.stroke();out(()=>{for(let i=0;i<10;i++){const a=i/10*6.283,r=i%2?7:18;g.lineTo(46+Math.cos(a)*r,-46+Math.sin(a)*r);}},'#ff8a10');g.fillStyle='#ffb020';g.beginPath();g.arc(-4,10,13,0,7);g.fill();g.fillStyle='#24262c';for(let i=0;i<3;i++){g.beginPath();g.moveTo(-4,10);g.arc(-4,10,13,i*2.094,i*2.094+1.05);g.fill();}}
  else if(k===5){out(()=>g.rect(-40,-6,80,50),'#8a4ad8');out(()=>g.rect(-46,-24,92,20),'#b070ff');g.fillStyle='#ffd23c';g.fillRect(-9,-24,18,68);out(()=>g.ellipse(-19,-35,17,11,.5,0,7),'#ffd23c');out(()=>g.ellipse(19,-35,17,11,-.5,0,7),'#ffd23c');}
  else if(k===6){out(()=>{g.moveTo(-16,-28);g.quadraticCurveTo(-62,30,-32,42);g.lineTo(32,42);g.quadraticCurveTo(62,30,16,-28);},'#c89030');out(()=>g.rect(-24,-44,48,16),'#e8b850');g.font='900 34px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.strokeStyle='#3a2400';g.strokeText('400',0,14);g.fillStyle='#fff6b0';g.fillText('400',0,14);}
  else {g.rotate(-.65);out(()=>g.rect(-9,-18,18,66),'#b87a3a');out(()=>{g.rect(-38,-44,56,30);g.moveTo(18,-42);g.lineTo(42,-30);g.lineTo(18,-22);},'#38a8ff');g.fillStyle='#c8ecff';g.fillRect(-32,-40,46,7);}
  return puC[k]=c;
}
const PUL=["MUNITIONS","MORT INSTANT.","POINTS X2","BOMBE","RÉPARATION","BOÎTES","JACKPOT"],PURGB=['90,255,110','255,60,60','255,215,50','255,140,30','70,180,255','200,120,255','255,190,40'];
/* --- bloom : seules les zones claires debordent --- */
const bl=document.createElement('canvas');bl.width=240;bl.height=135;const BG=bl.getContext('2d');
function bloom(){
  if(Q<2)return;
  BG.globalCompositeOperation='source-over';BG.drawImage(cv,0,0,240,135);
  BG.globalCompositeOperation='multiply';BG.drawImage(bl,0,0);BG.drawImage(bl,0,0);
  G.globalCompositeOperation='lighter';G.globalAlpha=.34;G.drawImage(bl,0,0,VW,VH);G.globalAlpha=1;G.globalCompositeOperation='source-over';
}
/* --- traces qui restent au sol --- */
function decal(x,y,scorch){
  if(!grounds.c||grounds.mi!==W.mi)return;const g=grounds.c.getContext('2d');g.save();g.setTransform(grounds.k,0,0,grounds.k,0,0);
  if(scorch){const r=scorch*.9,v=g.createRadialGradient(x,y,4,x,y,r);v.addColorStop(0,'rgba(0,0,0,.55)');v.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2);}
  else for(let i=0;i<9;i++){g.fillStyle='rgba(92,8,8,'+(i?.3:.42)+')';g.beginPath();g.arc(x+(i?rand(-34,34):0),y+(i?rand(-34,34):0),i?rand(2,8):rand(11,18),0,7);g.fill();}
  g.restore();
}
function wicon(w){return w>=30?img['wp'+WP[w].sheet]:w>=20?gunArt(w):w>=14?funIcon(w):img['wp'+((WP[w]&&WP[w].sheet)||w)];}
const funC={};
/* les armes de la boite, chacune une fois, melangees : c'est ce qui defile */
let defileL=null,defileN=0;
function defile(){ if(defileN!==BOXLIST.length){defileN=BOXLIST.length;defileL=[...new Set(BOXLIST)].filter(w=>w!==14); defileL.sort((a,b)=>(a*17)%31-(b*17)%31);} return defileL; }
function teddy(g,x,y,s){
  const o=(dx,dy,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x+dx*s,y+dy*s,r*s,0,7);g.fill();};
  for(const [dx,dy] of [[-8,-2],[8,-2],[-6,8],[6,8]])o(dx,dy,5,'#8a5a2c'); o(0,0,9,'#a86f38'); o(0,2,5.5,'#d9ac72');
  o(-7,-19,4.5,'#8a5a2c');o(7,-19,4.5,'#8a5a2c');o(-7,-19,2,'#d9ac72');o(7,-19,2,'#d9ac72'); o(0,-13,9,'#a86f38'); o(0,-10,4.5,'#e8c490');
  o(-3.5,-15,1.6,'#111');o(3.5,-15,1.6,'#111');o(0,-11.5,1.8,'#2a150a'); o(-3,-5,2.6,'#d8262a');o(3,-5,2.6,'#d8262a');o(0,-5,1.8,'#ff5a50');
}
function funShape(g,k,t){          /* petits dessins des armes rigolotes, centres en 0,0 */
  const o=(x,y,rx,ry,c,a)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a||0,0,7);g.fill();};
  if(k===15){o(0,0,11,9,'#fff6dc');o(9,-7,6,6,'#fff6dc');o(10,-13,3,3,'#e8261c');o(16,-6,4,2.4,'#ffb020');o(11,-8,1.3,1.3,'#111');o(-8,-5,6,3.5,'#ffe9b0',-.6);}
  else if(k===17){g.strokeStyle='#ffd91e';g.lineCap='round';g.lineWidth=8;g.beginPath();g.arc(0,-8,13,.5,2.7);g.stroke();o(12,-2,2.4,2.4,'#6a4a10');o(-12,-2,2.4,2.4,'#6a4a10');}
  else if(k===16){const C=['#ff4060','#40c8ff','#ffd23c','#60e870','#d070ff'];for(let i=0;i<14;i++){g.fillStyle=C[i%5];g.fillRect(Math.cos(i*2.4+t)*(4+i),Math.sin(i*1.7+t)*(3+i*.6),4,6);}}
  else if(k===18){o(0,0,9,9,'#cfd8ff');for(let i=0;i<6;i++)o(Math.cos(i+t*6)*5,Math.sin(i*2+t*6)*5,2,2,'hsl('+((i*60+t*400)%360)+',100%,60%)');}
}
function funIcon(w){
  if(funC[w])return funC[w];
  const c=document.createElement('canvas');c.width=220;c.height=100;const g=c.getContext('2d',FIXE);g.lineJoin='round';
  const R_=(x,y,wd,h,col)=>{g.fillStyle='#101014';g.fillRect(x-3,y-3,wd+6,h+6);g.fillStyle=col;g.fillRect(x,y,wd,h);};
  if(w===14){g.fillStyle='#ffd23c';g.strokeStyle='#8a5a00';g.lineWidth=5;g.beginPath();g.moveTo(30,72);g.lineTo(175,28);g.lineTo(190,72);g.closePath();g.stroke();g.fill();g.fillStyle='#d89a10';for(const [x,y,r] of [[95,63,8],[140,55,11],[165,66,5]]){g.beginPath();g.arc(x,y,r,0,7);g.fill();}g.strokeStyle='#8ce060';g.lineWidth=4;for(const x of [80,120,160]){g.beginPath();g.moveTo(x,28);g.quadraticCurveTo(x+12,18,x,10);g.stroke();}}
  else if(w===19){R_(20,46,100,12,'#6a4020');g.fillStyle='#101014';g.beginPath();g.ellipse(160,52,52,34,0,0,7);g.fill();g.fillStyle='#55585e';g.beginPath();g.ellipse(160,52,47,29,0,0,7);g.fill();g.fillStyle='#34363a';g.beginPath();g.ellipse(160,54,34,19,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(158,52,17,11,0,0,7);g.fill();g.fillStyle='#ffb820';g.beginPath();g.arc(160,52,6,0,7);g.fill();}
  else {const col={15:'#d8462a',16:'#8a3ad8',17:'#2a9a4a',18:'#2a5ad8'}[w];R_(30,52,34,34,'#5a3a20');R_(48,34,100,30,col);R_(145,40,40,18,'#c8ccd4'); if(w===16){R_(180,30,18,38,'#ffd23c');}
    g.save();g.translate(w===16?202:196,w===16?48:50);g.scale(1.5,1.5);funShape(g,w,1);g.restore();}
  return funC[w]=c;
}
const PSIZE={big:[300,330,150,250],tall:[190,250,95,215],mid:[140,150,70,110],wide:[190,160,95,110],small:[100,110,50,78],lamp:[80,220,40,200]};

/* ---------- particules d'ambiance et d'effets ---------- */
let fxp=[];const seenFx=new Map();
function P(o){if(fxp.length<260)fxp.push(Object.assign({x:0,y:0,z:0,vx:0,vy:0,vz:0,g:0,l:.5,s:3,t:'dot',c:'#fff'},o,{m:o.l||.5}));}
function once(k,ttl){if(seenFx.has(k))return false;seenFx.set(k,ttl);return true;}
function emitFx(){
  for(const q of W.shots){ if(!once('s'+(q.x|0)+','+(q.y|0)+','+(q.x2|0)+','+(q.y2|0),.12))continue;
    const a=Math.atan2(q.y2-q.y,q.x2-q.x);
    P({x:q.x+Math.cos(a)*30,y:q.y+Math.sin(a)*30,z:44,vx:Math.cos(a+1.6)*rand(40,90),vy:Math.sin(a+1.6)*rand(40,90),vz:rand(60,130),g:420,l:.7,s:3.4,t:'case',c:'#e0b44a'});
    for(let i=0;i<5;i++)P({x:q.x2,y:q.y2,z:38,vx:Math.cos(a+rand(-.9,.9))*rand(40,190),vy:Math.sin(a+rand(-.9,.9))*rand(40,190),vz:rand(-20,110),g:300,l:rand(.12,.3),s:2,t:'spark',c:q.c});
    for(let i=0;i<3;i++)P({x:q.x+Math.cos(a)*48,y:q.y+Math.sin(a)*48,z:48,vx:Math.cos(a)*rand(10,40),vy:Math.sin(a)*rand(10,40),vz:rand(5,30),l:rand(.3,.55),s:rand(3,6),t:'smoke',c:'150,150,160'});
  }
  for(const q of W.booms){ if(!once('b'+(q.x|0)+','+(q.y|0)+','+(q.r|0),.7))continue;
    const big=q.r>80;
    for(let i=0;i<(big?22:8);i++){const a=rand(0,6.3),v=rand(30,big?240:110);P({x:q.x,y:q.y,z:20,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:rand(60,240),g:380,l:rand(.4,.9),s:rand(2,4),t:'spark',c:q.blue?'#9cf':'#ffb040'});}
    for(let i=0;i<(big?14:5);i++)P({x:q.x+rand(-q.r,q.r)*.4,y:q.y+rand(-q.r,q.r)*.4,z:rand(0,30),vz:rand(20,70),l:rand(.7,1.5),s:rand(10,big?26:14),t:'smoke',c:q.blue?'110,140,200':'70,62,58'});
    if(window.NOEL&&big)for(let i=0;i<22;i++){const a=rand(0,6.3),v=rand(30,200);P({x:q.x,y:q.y,z:30,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:rand(90,260),g:300,l:rand(.6,1.3),s:rand(2.5,4.5),t:'spark',c:['#ff4040','#ffd23c','#50e070','#60b0ff','#ffffff'][i%5]});}
    P({x:q.x,y:q.y,l:.45,s:q.r,t:'ring',c:q.blue?'160,200,255':'255,210,150'});
  }
  for(const z of W.zb){
    if(z.flash>0&&once('h'+z.id,.12))for(let i=0;i<6;i++)P({x:z.x,y:z.y,z:rand(30,70),vx:rand(-90,90),vy:rand(-90,90),vz:rand(0,130),g:420,l:rand(.25,.5),s:rand(2,3.6),t:'dot',c:'#a40c0a'});
    if(once('n'+z.id,1e9))for(let i=0;i<7;i++)P({x:z.x+rand(-18,18),y:z.y+rand(-18,18),vz:rand(15,55),l:rand(.4,.9),s:rand(5,11),t:'smoke',c:'96,84,66'});
  }
  for(const p of W.p){ if(p.dead||p.gone)continue;
    if(p.moving&&p.down<=0&&once('d'+p.id+((p.walk/3.14)|0),.4))P({x:p.x,y:p.y,vz:rand(8,22),l:.45,s:rand(4,7),t:'smoke',c:'130,120,100'});
  }
  const bx=W.z.box,o=bx.spots[bx.i];
  if(o&&bx.st!==3&&Math.random()<.18)P({x:center(o.x)+rand(-26,26),y:center(o.y)+rand(-26,26),z:rand(20,60),vz:rand(30,90),l:rand(.6,1.3),s:2,t:'spark',c:bx.st?'#ffe680':'#aee4ff'});
  if(Math.random()<.3){const me=W.p[0];const x=me.x+rand(-500,500),y=me.y+rand(-500,500),mi=MAPS[W.mi].th;
    if(mi===0||mi===2)P({x,y,z:rand(0,30),vx:rand(-10,10),vz:rand(14,40),l:rand(1.5,3),s:1.8,t:'spark',c:mi===0?'#ff9a40':'#ffc860'});
    else if(mi===1)P({x,y,z:rand(70,160),vx:rand(20,60),vy:rand(-10,20),vz:-rand(14,30),l:rand(2,4),s:3,t:'leaf',c:['#c88a2a','#a8642a','#d0b040'][irand(3)]});
    else if(mi===4||mi===5)P({x,y,z:rand(20,80),vx:rand(-20,20),vy:rand(-20,20),vz:rand(-8,8),l:rand(1.5,3.5),s:2.4,t:'fly',c:'#9cffb0'});
  }
}
function stepParts(dt){
  for(const p of fxp){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=p.g*dt;if(p.g&&p.z<0){p.z=0;p.vz*=-.4;p.vx*=.5;p.vy*=.5;}if(p.t==='smoke'){p.vx*=.96;p.vy*=.96;}if(p.t==='fly'){p.vx+=rand(-90,90)*dt;p.vy+=rand(-90,90)*dt;}}
  fxp=fxp.filter(p=>p.l>0);
  for(const [k,v] of seenFx){if(v-dt<=0)seenFx.delete(k);else seenFx.set(k,v-dt);}
}
function drawParts(vw,vh,add){
  if(add)G.globalCompositeOperation='lighter';
  for(const p of fxp){
    const glowy=p.t==='spark'||p.t==='ring'||p.t==='fly'; if(glowy!==add)continue;
    const [x,y0]=scr(p.x,p.y),y=y0-p.z*.75; if(x<-60||x>vw+60||y<-60||y>vh+60)continue; const k=clamp(p.l/p.m,0,1);
    if(p.t==='smoke'){const r=p.s*(1.8-k);halo(x,y,r,r*.8,p.c,k*.55);}
    else if(p.t==='ring'){G.strokeStyle='rgba('+p.c+','+k+')';G.lineWidth=2+6*k;G.beginPath();G.ellipse(x,y,p.s*(1.5-k),p.s*(1.5-k)*.55,0,0,7);G.stroke();}
    else if(p.t==='spark'){G.strokeStyle=p.c;G.globalAlpha=Math.min(1,k*1.6);G.lineWidth=p.s;G.beginPath();G.moveTo(x,y);G.lineTo(x-(p.vx-p.vy)*C*.028,y-(p.vx+p.vy)*C*SE*.028+p.vz*.02+.5);G.stroke();G.globalAlpha=1;}
    else if(p.t==='fly'){const a=Math.min(1,k*3,(1-k)*3)*(.6+.4*Math.sin(now*9+p.x));halo(x,y,9,9,'150,255,180',a);disc(x,y,1.6,1.6,'#e8ffe8');}
    else if(p.t==='leaf'){G.fillStyle=p.c;G.beginPath();G.ellipse(x,y,p.s*1.4,p.s*.6*Math.abs(Math.sin(now*4+p.y)),now*2+p.x,0,7);G.fill();}
    else if(p.t==='case'){G.fillStyle=p.c;G.globalAlpha=Math.min(1,k*3);G.fillRect(x,y,p.s*1.5,p.s*.8);G.globalAlpha=1;}
    else {G.globalAlpha=Math.min(1,k*2);disc(x,y,p.s*.7,p.s*.7,p.c);G.globalAlpha=1;}
  }
  G.globalCompositeOperation='source-over';
}
function flashStar(x,y,a,c){
  halo(x,y,46,40,c,.9);G.fillStyle='rgba(255,250,220,.95)';G.beginPath();
  for(let i=0;i<10;i++){const an=a+i/10*6.283,r=i===0?30:(i%2?5:11);G[i?'lineTo':'moveTo'](x+Math.cos(an)*r,y+Math.sin(an)*r*.8);}
  G.closePath();G.fill();
}

let pane=null;   /* ecran partage : le joueur du coin en cours de dessin */
function vueCarte(){
  let a=1e9,b=-1e9,c=1e9,d=-1e9; for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=W.z.grid[y*N+x]; if(t===EXT)continue; const [u,v]=iso(center(x),center(y)); a=Math.min(a,u);b=Math.max(b,u);c=Math.min(c,v);d=Math.max(d,v);}
  zoom=Math.min((VW-30)/(b-a+90),(VH-90)/(d-c+110)); camu=(a+b)/2-VW/2/zoom; camv=(c+d)/2-30-(VH-30)/2/zoom; camSm=null;camLast=null;
}
function camera(focus,dt){
  if(pane){const [u,v]=iso(pane.x,pane.y); zoom=VH<300?.62:.8; camu=u-VW/2/zoom; camv=v-28-VH/2/zoom; if(shake>0){camu+=rand(-1,1)*shake*12;camv+=rand(-1,1)*shake*9;} return;}
  if(vue===3){vueCarte();return;}
  let ax=0,ay=0; for(const p of focus){ax+=p.x;ay+=p.y;} ax/=focus.length; ay/=focus.length;
  let su=0,sv=0; const [cu,cvv]=iso(ax,ay);
  for(const p of focus){const [u,v]=iso(p.x,p.y); su=Math.max(su,Math.abs(u-cu)); sv=Math.max(sv,Math.abs(v-cvv));}
  const want=clamp(Math.min(1.08,285/(su+1),150/(sv+1)),telep?.5:.26,1.08)*VUES[vue];
  zoom+=(want-zoom)*Math.min(1,dt*3);
  if(camLast&&dist(camLast[0],camLast[1],cu,cvv)>60){camSm=camSm||camLast.slice();} camLast=[cu,cvv];
  if(camSm){const f=Math.min(1,dt*5);camSm[0]+=(cu-camSm[0])*f;camSm[1]+=(cvv-camSm[1])*f;if(dist(camSm[0],camSm[1],cu,cvv)<6)camSm=null;}
  const fu=camSm?camSm[0]:cu,fv=camSm?camSm[1]:cvv;
  camu=fu-VW/2/zoom; camv=fv-22-VH/2/zoom;
  if(shake>0){camu+=rand(-1,1)*shake*16;camv+=rand(-1,1)*shake*12;}
}
/* Chemins de brume : palissades sur les deux bords, sapins derriere, barriere a l'entree */
let pinC=null;
function pin(){
  if(pinC)return pinC; const c=pinC=document.createElement('canvas');c.width=96;c.height=150;const g=c.getContext('2d',FIXE);g.translate(48,136);
  g.fillStyle='rgba(10,16,28,.4)';g.beginPath();g.ellipse(0,2,32,12,0,0,7);g.fill();g.fillStyle='#3e2a18';g.fillRect(-6,-18,12,20);
  for(const [b,w,h] of [[-14,40,48],[-44,33,42],[-70,25,38],[-94,16,32]]){
    g.fillStyle='#1b4a30';g.beginPath();g.moveTo(-w,b);g.lineTo(0,b-h);g.lineTo(w,b);g.quadraticCurveTo(0,b+11,-w,b);g.fill();
    g.fillStyle='#0f3020';g.beginPath();g.moveTo(0,b-h);g.lineTo(w,b);g.quadraticCurveTo(w*.5,b+7,0,b+5);g.fill();
    if(window.NOEL){g.strokeStyle='rgba(226,236,250,.85)';g.lineWidth=3;g.beginPath();g.moveTo(-w+4,b-1);g.quadraticCurveTo(-w*.4,b+5,0,b-2);g.quadraticCurveTo(w*.4,b+6,w-4,b-1);g.stroke();}}
  return c;
}
function palissade(ax,ay,bx,by,haut,a,ferme){
  G.globalAlpha=a; const n=ferme?6:3;
  for(const h of ferme?[14,34]:[16,32]){G.strokeStyle=ferme?'#7a2a1c':'#4a3119';G.lineWidth=ferme?9:7;G.beginPath();G.moveTo(ax,ay-h);G.lineTo(bx,by-h);G.stroke();}
  for(let i=0;i<=n;i++){const x=ax+(bx-ax)*i/n,y=ay+(by-ay)*i/n,H=haut+(i%2?-6:0);
    G.fillStyle=ferme?'#b8862e':'#6e4a28';G.beginPath();G.moveTo(x-5,y);G.lineTo(x-5,y-H);G.lineTo(x,y-H-8);G.lineTo(x+5,y-H);G.lineTo(x+5,y);G.fill();
    G.fillStyle='rgba(0,0,0,.3)';G.fillRect(x+1,y-H,4,H);
    if(window.NOEL){G.fillStyle='#e6eefb';G.beginPath();G.moveTo(x-5,y-H);G.lineTo(x,y-H-8);G.lineTo(x+5,y-H);G.lineTo(x,y-H-3);G.fill();}}
  G.globalAlpha=1;
}
function bordsChemins(z,add,label,vw,vh,mk,hx,hy){
  for(const e of z.exits||[]){
    const deb=new Set(e.cells);
    for(const n of e.cells){ const cx=n%N,cy=n/N|0; const [sx,sy]=scr(center(cx),center(cy)); if(sx<-260||sx>vw+260||sy<-160||sy>vh+260)continue;
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const m_=(cy+dy)*N+cx+dx; if(deb.has(m_)||z.grid[m_]!==EXT||(dx===e.dx&&dy===e.dy))continue;
        const X=(cx+.5+dx*.5)*CELL,Y=(cy+.5+dy*.5)*CELL,ux=dy?32:0,uy=dx?32:0;
        const [ax,ay]=scr(X-ux,Y-uy),[bx,by]=scr(X+ux,Y+uy),[mx,my]=scr(X,Y),d=X+Y;
        add(d,()=>palissade(ax,ay,bx,by,44,(d>mk+20&&Math.abs(mx-hx)<70&&my-hy<90&&my-hy>-20)?.35:1,false));
        if((cx*3+cy*5+dx+2*dy)%2===0){const [tx,ty]=scr(X+dx*46,Y+dy*46),dt_=X+Y+(dx+dy)*46; add(dt_,()=>{G.globalAlpha=(dt_>mk+20&&Math.abs(tx-hx)<60&&ty-hy<120&&ty-hy>-10)?.3:1;G.drawImage(pin(),tx-48,ty-136);G.globalAlpha=1;});}
      }
    }
    /* la barriere fermee, en travers de l'entree */
    if(W.round<3){const X=(e.mouth[0]+.5+(e.dx?0:.5)+e.dx*.55)*CELL,Y=(e.mouth[1]+.5+(e.dx?.5:0)+e.dy*.55)*CELL,ux=e.dx?0:64,uy=e.dx?64:0;
      const [ax,ay]=scr(X-ux,Y-uy),[bx,by]=scr(X+ux,Y+uy),[mx,my]=scr(X,Y); add(X+Y+6,()=>palissade(ax,ay,bx,by,52,1,true)); if(mx>-100&&mx<vw+100)label(mx,my-92,'FERMÉ JUSQU\'À LA MANCHE 3','#ffb0a0',13);}
  }
}
function drawWorld(focus,dt){
  camera(focus,dt); if(!pane||pane.first){perf(); sweep(); prepare(); bulleSub=null;}
  const mi=W.mi,m=MAPS[mi],th=m.th,z=W.z,vw=VW/zoom,vh=VH/zoom;
  if(!pane||pane.first){if(Q>0)emitFx(); stepParts(dt);}
  G.fillStyle='#0a0c0c';G.fillRect(0,0,VW,VH);
  G.save();G.scale(zoom,zoom);
  if(window.LITE&&W.round!==solManche){solManche=W.round;grounds.mi=-1;}
  const gr=ground(mi);
  G.save();G.transform(C,C*SE,-C,C*SE,-camu,-camv);G.drawImage(gr.c,0,0,N*CELL,N*CELL);
  /* reflets qui bougent dans les flaques */
  for(const [px,py,r] of gr.puddles){const k=(now*.6+px*.013)%1,[sx,sy]=scr(px,py);if(sx<-80||sx>vw+80||sy<-60||sy>vh+60)continue;G.strokeStyle='rgba(170,200,255,'+(.5*(1-k))+')';G.lineWidth=2;G.beginPath();G.arc(px,py,r*k,0,7);G.stroke();}
  for(const dd of z.decor||[]){const X=center(dd.cell[0]),Y=center(dd.cell[1]),h=(dd.cell[0]*13+dd.cell[1]*7)%5; if(h>2)continue;
    const nord=dd.s===1,w=nord?84:52,l=nord?52:84,x0=nord?X-w/2:X+4,y0=nord?Y+4:Y-l/2,C=['#6e2a26','#2e4660','#5c5030'][h];
    if(m.base===1||m.base===4){for(let i=0;i<30;i++){const a=(i*37+dd.cell[0]*11)%w,b=(i*23+dd.cell[1]*5)%l;G.strokeStyle=m.base===1?'rgba(214,178,84,.8)':'rgba(120,96,60,.6)';G.lineWidth=2;G.beginPath();G.moveTo(x0+a,y0+b);G.lineTo(x0+a+((i*7)%15)-7,y0+b+((i*11)%9)-4);G.stroke();}continue;}
    G.globalAlpha=.85;G.fillStyle=C;G.fillRect(x0,y0,w,l);G.strokeStyle='#c8ae7a';G.lineWidth=2;G.strokeRect(x0+5,y0+5,w-10,l-10);G.strokeStyle='rgba(0,0,0,.35)';G.strokeRect(x0,y0,w,l);G.fillStyle='rgba(0,0,0,.18)';G.fillRect(x0+w*.3,y0+l*.3,w*.4,l*.4);G.globalAlpha=1;}
  for(const n of z.path||[]){const X=(n%N)*CELL,Y=(n/N|0)*CELL;
    G.fillStyle='#5a4a36';G.fillRect(X,Y,CELL+1,CELL+1);
    for(let i=0;i<12;i++){const a=(i*29+n*7)%CELL,b=(i*47+n*13)%CELL;G.fillStyle=i%3?'#6c5a42':'#3f3426';G.fillRect(X+a*.9,Y+b*.9,5+i%3*2,4+i%2*2);}}
  for(const e of z.exits||[])for(const n of e.end){const X=(n%N)*CELL,Y=(n/N|0)*CELL;for(let k=1;k<=4;k++){G.fillStyle='rgba(90,74,54,'+(.75-k*.16)+')';G.fillRect(X+e.dx*k*CELL,Y+e.dy*k*CELL,CELL+1,CELL+1);}}
  G.restore();
  if(Q>0&&!m.road){G.fillStyle='rgba(235,220,185,.3)';for(let i=0;i<46;i++){const px=(((i*211.7+now*(5+i%5))-camu*.9)%vw+vw)%vw,py=(((i*97.3+Math.sin(now*.6+i)*16+now*3)-camv*.9)%vh+vh)%vh;G.fillRect(px,py,1.6+i%3*.5,1.6+i%3*.5);}}
  if(window.BEAU)beauSol(vw,vh);
  drawPad();
  for(const [k,ox,oy,par] of m.objs){ if(k===6&&z.exits&&z.exits.some(e=>e.par===par))continue; const [x,y]=scr(center(ox),center(oy)); if(x<-100||x>vw+100||y<-60||y>vh+60)continue;
    if(k===1&&(z.power||!par))halo(x,y+8,90,48,['64,168,255','255,160,32','255,56,48','64,224,96','242,210,28'][par],.45);
    else if(k===3&&z.power)halo(x,y+8,100,54,'190,70,255',.5);
    else if(k===5)halo(x,y+8,100,54,'255,210,60',.35); else if(k===6)halo(x,y+8,100,54,'150,220,255',.45);
    else if(k===4&&(z.box.spots[z.box.i]===z.objAt[oy*N+ox]||W.libre>0&&z.box.spots.includes(z.objAt[oy*N+ox])))halo(x,y+8,110,60,'140,215,255',.55);}
  for(const f of fx){const [x,y]=scr(f.x,f.y); if(x<-60||x>vw+60||y<-40||y>vh+40)continue; const grow=Math.min(1,(180-f.t)*1.5+.35); G.globalAlpha=Math.min(.68,f.t/40); for(let i=0;i<5;i++)disc(x+Math.cos(i*2.4+f.x)*f.r*.8*grow,y+Math.sin(i*2.4+f.x)*f.r*.4*grow,f.r*(i?.3:.75)*grow,f.r*(i?.15:.38)*grow,i?'#5a0608':'#70090b');disc(x-f.r*.15,y-f.r*.08,f.r*.2*grow,f.r*.07*grow,'rgba(255,120,110,.25)'); G.globalAlpha=1;}
  const list=[],add=(d,f)=>list.push([d,f]);
  const labels=[],label=(x,y,t,c,s)=>labels.push([x,y,t,c,s]);
  for(const e of z.exits||[]){const [x,y]=scr(e.x,e.y); if(x<-200||x>vw+200||y<-150||y>vh+150)continue;
    G.globalCompositeOperation='lighter';for(let k=0;k<12;k++){const t=(now*.22+k/12)%1;halo(x+Math.sin(k*2.1+now*.7)*56+e.dx*24,y+22-t*56,36+t*34,20+t*18,'150,190,255',.34*(1-t));}G.globalCompositeOperation='source-over';
    label(x,y-96,'CHEMIN DE BRUME','#ffe9a8',13);label(x,y-78,'➜ '+MAPS[5+e.par].name,'#9fe8ff',14);
    if(W.round<3)label(x,y-60,'Barrière ouverte à la manche 3','#ff9a8a',12);}
  const me=focus[0], mk=me.x+me.y,[hx,hy]=scr(me.x,me.y);
  if(!m.road)bordsChemins(z,add,label,vw,vh,mk,hx,hy);
  const R=Math.ceil(15/zoom), mcx=((camu+vw/2)/C+(camv+vh/2)/(C*SE))/2/CELL|0, mcy=((camv+vh/2)/(C*SE)-(camu+vw/2)/C)/2/CELL|0;
  for(let cy=mcy-R;cy<=mcy+R;cy++)for(let cx=mcx-R;cx<=mcx+R;cx++){
    if(cx<0||cy<0||cx>=N||cy>=N)continue; const i=cy*N+cx,t=z.grid[i]; if(t<WALL)continue;
    const [x,y]=scr(center(cx),center(cy)); if(x<-90||x>vw+90||y<-60||y>vh+160)continue;
    const depth=(cx+cy+1)*CELL, hide=(depth>mk+20&&Math.abs(x-hx)<52&&y-hy<118&&y-hy>-10)?.35:0;
    const block=n=>spr(n,x,y,150,190,75,140,hide), solid=j=>z.grid[j]===WALL||z.grid[j]===WINDOW;
    if(t===WALL&&m.marais){add(depth,()=>murMarais(x,y,cx,cy,hide));}
    else if(t===WALL&&m.maison){add(depth,()=>murMaison(x,y,cx,cy,hide));}
    else if(t===WALL){const n=th===0?'wall'+((cx*7+cy*3)%11===0?2:((cx+cy*2)%5===0?1:0)):'tw'+(th-1)+(((cx*7+cy*3)%5===0)?1:0); add(depth,()=>{block(n); if(window.NOEL)neigeMur(x,y,cx,cy);});}
    else if(t===WINDOW){const w=z.winAt[i]; add(depth-20,()=>block('win'+z.boards[i]+w.axis));}
    else if(t===DOOR){const d=z.doorAt[i]; add(depth,()=>{block('door'+d.axis); if(dist(center(cx),center(cy),me.x,me.y)<150)label(x,y-90,d.p,'#fd3',15);});}
    else {const o=z.objAt[i]; if(!o)continue;
      add(depth,()=>{
        if(o.k===0){rack(x,y,o,hide);label(x,y-118,WP[o.p].n,'#fff',14);label(x,y-101,String(WP[o.p].buy),'#ffd83a',14);}
        else if(o.k===1){spr('perk'+o.p,x,y,150,190,75,140,hide,(z.power||!o.p)?'':'brightness(45%)');const lv=Math.min(2,me.perks[o.p]||0);label(x,y-205,PERKS[o.p].n,'#fff',15);label(x,y-187,(me.perks[o.p]>=3?"MAX":(lv?"Niv. "+(lv+1)+" : ":"")+prixAtout(o.p,lv)),'#ffd83a',13);}
        else if(o.k===2){const nord=solid(i-N), ouest=!nord&&solid(i-1), [bx_,by_]=scr(center(cx)-(ouest?23:0),center(cy)-(nord?23:0));
          if(ouest){G.save();G.translate(bx_,by_);G.scale(-1,1);spr('power'+(z.power?1:0),0,0,150,190,75,140,hide);G.restore();}
          else spr('power'+(z.power?1:0),bx_,by_,150,190,75,140,hide);}
        else if(o.k===3){const f=z.forge;block('forge'+(z.power?1:0));if(f.st>0&&f.g){const w=gunIcon(f.g.w,f.g.camo);if(w)G.drawImage(w,x-55+(f.st===1?rand(-2,2):0),y-110+(f.st===2?Math.sin(now*4)*4:0),110,50);}}
        else if(o.k===5)block('bus'); else if(o.k===6){block('gate');if(W.mode===5){label(x,y-112,'➜ '+MAPS[5+o.p].name,'#9fe8ff',13);}}
        else if(o.k===7)spr('p_ville_wide'+((cx+cy)%3),x,y,190,160,95,110,hide);
        else if(o.k===4){const vraie=z.box.spots[z.box.i]===o, bx=vraie?z.box:boiteDe(z,o)||{st:0};
          const solid=(i2)=>{const t2=z.grid[i2];return t2===WALL||t2===WINDOW;};
          const along=(solid((oy0(o)-1)*N+o.x)||solid((oy0(o)+1)*N+o.x))?'x':'y';
          if(vraie||W.libre>0||bx.st>0){const up=bx.st===3?(2.6-bx.t)*90:0;
            if(bx.st!==3){G.globalCompositeOperation='lighter';const h=280+Math.sin(now*3)*16;halo(x,y-h/2,22,h/2,'150,215,255',.55);halo(x,y-h/2,9,h/2,'220,245,255',.5);
              if(bx.st)for(let k=0;k<6;k++){const a=now*2+k*1.05;G.strokeStyle='rgba(255,225,120,.22)';G.lineWidth=5;G.beginPath();G.moveTo(x,y-34);G.lineTo(x+Math.cos(a)*90,y-34+Math.sin(a)*60-30);G.stroke();}
              G.globalCompositeOperation='source-over';}
            disc(x,y+4,62,27,'rgba(0,0,0,.34)');spr('chest'+((bx.st===1||bx.st===2)?1:0)+along,x,y-up,170,150,85,100);
            if(bx.st===1){const el=Math.max(0,3.6-bx.t),L=defile(),id=L[Math.floor(el*(11-el*1.3)+(bx.uses||0)*11)%L.length],w=wicon(id),h=y-90-Math.min(1,el/2)*40;if(w){halo(x,h+17,54,30,'255,220,120',.45);G.drawImage(w,x-44,h-3,88,40);text(x,h-20,WP[id].n,'#ffe9b0',12);}}
            else if(bx.st===2){const w=wicon(bx.w),s=1+Math.sin(now*5)*.04;if(w){halo(x,y-112,60,34,'255,220,120',.6);G.drawImage(w,x-46*s,y-132+Math.sin(now*4)*4,92*s,42*s);}label(x,y-166,WP[bx.w].n,'#fd3',17);}}
          else {spr('crate',x,y,150,120,75,80,0,'brightness(60%)');}}
      });}
  }
  for(const [n,k,px,py] of z.props||m.props){
    const [x,y]=scr(center(px),center(py)); if(x<-160||x>vw+160||y<-90||y>vh+280)continue;
    const depth=(px+py+1)*CELL,s=PSIZE[k], hide=(depth>mk+20&&Math.abs(x-hx)<s[0]*.35&&y-hy<s[3]*.8&&y-hy>-10)?.35:0;
    add(depth,()=>spr(n,x,y,s[0],s[1],s[2],s[3],hide));
  }
  for(const it of W.items){const [x,y]=scr(it.x,it.y),blink=it.t<6&&(now*6|0)%2;add(it.x+it.y,()=>{const rgb=PURGB[it.k],yy=y-42+Math.sin(now*3.4)*6,s=1+Math.sin(now*5)*.06;
    G.strokeStyle='rgba('+rgb+',.9)';G.lineWidth=3;const r=26+(now*26%16);G.globalAlpha=1-(now*26%16)/18;G.beginPath();G.ellipse(x,y,r,r*.5,0,0,7);G.stroke();G.globalAlpha=1;
    disc(x,y,18,9,'rgba(0,0,0,.4)');G.globalCompositeOperation='lighter';halo(x,y-80,16,86,rgb,.5);halo(x,yy,44,44,rgb,.75);G.globalCompositeOperation='source-over';
    if(!blink)G.drawImage(puIcon(it.k),x-30*s,yy-30*s,60*s,60*s);
    label(x,yy-50,PUL[it.k],'rgb('+rgb+')',13);});}
  for(const d of dying){const [x,y]=scr(d.x,d.y);add(d.x+d.y-25,()=>{G.globalAlpha=clamp((1.8-d.t)/.6,0,1); const r=dir8(d.a);
    if(d.k===4&&window.NOEL){G.save();G.translate(x,y);G.rotate(Math.min(1,d.t/.3)*1.4);renne(0,0,d,0);G.restore();}
    else if(d.k===4)cell(A('dog'),8+Math.min(2,d.t/.14|0),r,130,135,65,92,x,y);
    else if(d.k===3||d.k>=9)zcell(A('zomb'+d.k),11+Math.min(3,d.t/.14|0),r,190,220,95,180,x,y);
    else {const c_=11+Math.min(3,d.t/.12|0),n_='zomb'+(d.k===5?0:d.k);zcell(A(n_),c_,r,120,150,60,122,x,y);if(window.NOEL&&d.t<.3)zbonnet(n_,c_,r,60,122,x,y);}
    G.globalAlpha=1;});}
  for(const q of W.zb){const [x,y]=scr(q.x,q.y); if(x<-80||x>vw+80||y<-40||y>vh+160)continue;
    add(q.x+q.y,()=>{
      disc(x,y,q.brute?20:12,q.brute?10:6,'rgba(0,0,0,.42)');
      let yo=0; if(q.born>0){G.globalAlpha=clamp(1-q.born,.15,1);yo=q.born*34;G.globalCompositeOperation='lighter';halo(x,y-30,40,60,'120,180,255',q.born);G.globalCompositeOperation='source-over';}
      const rate=q.sp>120?16:(q.sp>75?11:8), walk=Math.floor(now*rate+q.seed)%8;
      const f=q.atk>0&&q.k!==4?8+Math.min(2,Math.floor((1-q.atk/.45)*3)):walk;
      if(q.ghost)G.globalAlpha=.28;
      if(q.ally>0){G.strokeStyle='#6cff8a';G.lineWidth=3;G.beginPath();G.ellipse(x,y,22,11,0,0,7);G.stroke();G.globalCompositeOperation='lighter';halo(x,y-40,34,54,'80,255,130',.5);G.globalCompositeOperation='source-over';label(x,y-112,'ALLIÉ','#6cff8a',12);}
      if(q.k===7||q.k===8){G.globalCompositeOperation='lighter';halo(x,y-42,34,54,q.k===7?'90,200,255':'130,255,40',q.ghost?.45:.28);G.globalCompositeOperation='source-over';}
      const tangue=window.BEAU&&q.born<=0&&q.k<3&&!q.santa; if(tangue)beauPenche(q,x,y);
      const air=souffle()&&q.born<=0&&!q.poule&&q.k!==4&&q.k!==10&&!(q.ice>0); if(air){const s=Math.sin(now*(q.sp>100?4.2:2.3)+q.seed);G.save();G.translate(x,y);G.scale(1-s*.012,1+s*.024);G.translate(-x,-y);}
      if(q.poule){disc(x,y,44,20,'rgba(0,0,0,.35)');poule(x,y+yo,now+q.seed,1.5,Math.cos(q.a)-Math.sin(q.a)>0?1:-1,true);}
      else if(q.santa&&window.NOEL)pereNoel(x,y+yo,q);
      else if(q.k===4&&window.NOEL)renne(x,y+yo,q);
      else if(q.k===9){halo(x,y,100,56,'255,40,160',.55);zcell(A('zomb9'),f,dir8(q.a),190,220,95,180,x,y+yo);if(window.NOEL)zbonnet('zomb9',f,dir8(q.a),95,180,x,y+yo);}
      else if(q.k===10){halo(x,y,80,44,'255,70,30',.55);zcell(A('zomb10'),f,dir8(q.a),190,220,95,180,x,y+yo);if(window.NOEL)zbonnet('zomb10',f,dir8(q.a),95,180,x,y+yo);}
      else if(q.k===3){const k=q.boss?1.5:1; if(q.boss){halo(x,y,110,62,'255,210,60',.6); } zcell(A('zomb3'),f,dir8(q.a),190,220,95,180,x,y+yo,k);if(window.NOEL)zbonnet('zomb3',f,dir8(q.a),95,180,x,y+yo,k);}
      else if(q.k===5){ const sh=A('zomb'+(q.seed%3)), col=Math.floor(now*(q.sp>100?14:5)+q.seed)%8, lean=(Math.cos(q.a)-Math.sin(q.a))*.3, pull=Math.sin(now*(q.sp>100?14:5)+q.seed);
        disc(x-lean*26,y+3,16,7,'rgba(110,0,0,.5)');
        if(sh&&sh.width){G.save();G.translate(x+lean*pull*4,y+2-Math.abs(pull)*3);G.rotate(lean+pull*.06);const e_=sh.width/1800;G.drawImage(sh,col*120*e_,dir8(q.a)*150*e_,120*e_,86*e_,-60,-72,120,86*.9); if(window.NOEL){const a=ANCZ['zomb'+(q.seed%3)][dir8(q.a)*15+col];if(a)bonnet(a[0]-60,a[1]*.9-72,1,.25);} G.restore();}
        disc(x-lean*4,y,9,4,'#5a0a08'); }
      else if(q.k===4)cell(A('dog'),Math.floor(now*18+q.seed)%8,dir8(q.a),130,135,65,92,x,y+yo);
      else {zcell(A('zomb'+q.k),f,dir8(q.a),120,150,60,122,x,y+yo);if(window.NOEL)zbonnet('zomb'+q.k,f,dir8(q.a),60,122,x,y+yo);}
      if(air)G.restore();
      if(tangue)G.restore();
      if(q.flash>0){G.globalCompositeOperation='lighter';halo(x,y-(q.brute?70:40),q.brute?48:30,q.brute?70:46,'255,40,20',.75);G.globalCompositeOperation='source-over';}
      if(q.burn>0){G.globalCompositeOperation='lighter';for(let n=0;n<3;n++){const t=(now*2.6+n*.33+q.seed)%1;halo(x+Math.sin(n*2.1+now*7)*11,y-18-t*62,13*(1-t)+4,18*(1-t)+5,t<.4?'255,190,60':'255,80,20',(1-t));}G.globalCompositeOperation='source-over';}
      if(q.ice>0){G.globalCompositeOperation='lighter';halo(x,y-42,32,56,'150,220,255',.75);G.globalCompositeOperation='source-over';G.fillStyle='rgba(220,248,255,.9)';for(let n=0;n<5;n++){const px=x+Math.cos(n*1.7+q.seed)*15,py=y-20-n*13;G.beginPath();G.moveTo(px,py-6);G.lineTo(px+3,py);G.lineTo(px,py+6);G.lineTo(px-3,py);G.fill();}}
      G.globalAlpha=1;
    });}
  drawStory(add,label); drawHistoire(add,label); drawHeli(add); drawMarais(add,label);
  (z.decor||[]).forEach(d=>{const [x,y]=scr(d.x,d.y); if(x<-140||x>vw+140||y<-80||y>vh+150)return; add((d.cell[0]+d.cell[1]+1)*CELL-3,()=>meuble(d,m.base,z));});
  (z.tables||[]).forEach(t=>{const [x,y]=scr(t.x,t.y); if(x<-120||x>vw+120||y<-80||y>vh+120)return; add(t.x+t.y,()=>table(t,z));});
  if(window.NOEL)dessinNoel(mi,add,vw,vh);
  dessinSurprises(add);
  if(0)z.bears.forEach((b,k)=>{ if(z.bg>>k&1)return; const [x,y]=scr(b.x,b.y); add(b.x+b.y+8,()=>{ disc(x,y,11,5,'rgba(0,0,0,.4)'); teddy(G,x,y-10,1);
    const tw=(now*.45+k*.37)%1; if(tw<.18){const a=Math.sin(tw/.18*Math.PI);G.globalCompositeOperation='lighter';halo(x+5,y-24,11*a,11*a,'255,240,180',a);G.globalCompositeOperation='source-over';} }); });
  for(const q of W.ground){const [x,y]=scr(q.x,q.y); add(q.x+q.y-6,()=>{ if(q.t<4&&(now*7|0)%2)return; const ic=gunIcon(q.g.w,q.g.camo); disc(x,y+2,26,10,'rgba(0,0,0,.4)'); G.strokeStyle='rgba(255,225,120,.85)';G.lineWidth=2;G.beginPath();G.ellipse(x,y,30,13,0,0,Math.PI*2*clamp(q.t/15,0,1));G.stroke(); if(ic&&ic.width)G.drawImage(ic,x-28,y-30+Math.sin(now*3)*3,56,26); });}
  if(W.cheese){const c=W.cheese,k=Math.min(1,c.t/.6),[x,y]=scr(c.sx+(c.x-c.sx)*k,c.sy+(c.y-c.sy)*k); add(c.x+c.y,()=>{ if(c.t>=.6){const r=Math.min(420,(c.t-.6)*120);for(let i=0;i<16;i++){const a=i*.9+now*.5,d=r*((i*.13+now*.22)%1);halo(x+Math.cos(a)*d,y-20+Math.sin(a)*d*.55,34,24,'150,230,60',.28);}}
    disc(x,y,22,10,'rgba(0,0,0,.4)'); const s=c.t>7.5?1+Math.abs(Math.sin(now*14))*.35:1.1; G.drawImage(funIcon(14),x-44*s,y-34*s-k*(1-k)*160,88*s,40*s); if(c.t>.6)label(x,y-52,String(Math.max(0,Math.ceil(9.6-c.t))),'#dfff70',18); });}
  W.p.forEach((p,pi)=>{ if(p.gone||p.dead||p.aboard)return; const [x,y]=scr(p.x,p.y); add(p.x+p.y,()=>{
    disc(x,y,16,8,'rgba(0,0,0,.45)'); if(p.aura&&AURAS[p.aura]){const a=AURAS[p.aura][2];G.globalCompositeOperation='lighter';halo(x,y,46+Math.sin(now*4)*4,24,a,.75);G.globalCompositeOperation='source-over';G.strokeStyle='rgba('+a+',.95)';G.lineWidth=2;G.beginPath();G.ellipse(x,y,27,14,0,0,7);G.stroke();} G.strokeStyle=PCOL[pi];G.lineWidth=2.5;G.beginPath();G.ellipse(x,y,20,10.5,0,0,7);G.stroke();
    G.lineWidth=2.5;G.beginPath();G.ellipse(x,y,25,13,0,now*2,now*2+1.3);G.stroke();
    aura(x,y,p);
    const g=cur(p); let w=g?(WP[g.w].sheet||g.w):0, col=p.moving?1+Math.floor(p.walk/(Math.PI/4))%8:0;
    if(p.knife>.25)col=p.knife>.4?10:11; else if(p.firing>0)col=9;
    if(p.safe>0&&!(p.dive>0)&&(now*10|0)%2)G.globalAlpha=.55;
    const breath=p.moving||!souffle()?1:1+Math.sin(now*2.4+pi)*.02;
    let rx=0,ry=0; if(p.firing>.04){const k=(p.firing-.04)*(window.BEAU?105:60);rx=-(Math.cos(p.a)-Math.sin(p.a))*C*k;ry=-(Math.cos(p.a)+Math.sin(p.a))*C*SE*k;}
    const tint=HUE[pi];
    if(p.down>0){G.globalAlpha=.8;cell(A(fe('dive',p),tint),3,dir8(p.a),220,190,110,135,x,y);{const n_=ancresDe(p).d[dir8(p.a)*5+3]; coiffer(p,n_,dir8(p.a),110,135,x,y,tint);}}
    else if(p.dive>0){const k=1-p.dive/.6,f=k<.14?0:(k<.4?1:(k<.62?2:(k<.84?3:4))),a=p.dva===undefined?p.a:p.dva,sh=A(fe('dive',p),tint);
      const saut=k<.68?Math.sin(k/.68*Math.PI)*34:0;
      disc(x,y,22-saut*.25,11-saut*.12,'rgba(0,0,0,.35)');
      if(k>.14&&k<.7){const s0=scr(0,0),s1=scr(Math.cos(a),Math.sin(a)),ux=s1[0]-s0[0],uy=s1[1]-s0[1],al=G.globalAlpha;
        for(let i=3;i>0;i--){G.globalAlpha=al*(.3-i*.07);cell(sh,f,dir8(a),220,190,110,135,x-ux*i*26,y-uy*i*26-saut*(1-i*.16));}
        G.globalAlpha=al;G.strokeStyle='rgba(235,240,255,.55)';G.lineWidth=2;for(let i=0;i<4;i++){const d=34+i*9,q=(i-1.5)*13;G.beginPath();G.moveTo(x-ux*d,y-uy*d-saut-14+q);G.lineTo(x-ux*(d+40),y-uy*(d+40)-saut-14+q);G.stroke();}}
      cell(sh,f,dir8(a),220,190,110,135,x+rx,y+ry-saut);{const n_=ancresDe(p).d[dir8(a)*5+f]; coiffer(p,n_,dir8(a),110,135,x+rx,y+ry-saut,tint);}
      if(k>.6&&k<.95){const e=(k-.6)/.35;for(let i=0;i<12;i++){const an=i*.524;disc(x+Math.cos(an)*(14+e*44),y+Math.sin(an)*(7+e*20),10*(1-e)+4,6*(1-e)+2,'rgba(190,175,150,'+(.6*(1-e))+')');}}}
    else {const m=demarche(p); if(p.knife<=.25&&p.firing<=0)col=m.col;
      if(window.BEAU&&p.moving)ry-=Math.abs(Math.sin(p.walk))*3;
      const rc=rechargement(p,g);if(rc!==null)ry+=Math.sin(Math.PI*Math.min(1,rc*1.6))*4;
      G.save();G.translate(x+rx,y+ry);G.scale(1,breath);
      cell(A(fe('legs',p),tint),m.col,dir8(m.ld),130,160,65,128,0,0);
      cell(A(fe('hero'+w,p),tint),col,dir8(p.a),130,160,65,128,0,0);if(g&&g.camo>=0&&col<10){const cs=camoSheet(w,g.camo);if(cs)cell(cs,col,dir8(p.a),130,160,65,128,0,0);}coiffer(p,ancresDe(p).h[dir8(p.a)*12+col],dir8(p.a),65,128,0,0,tint);G.restore();}
    G.globalAlpha=1;
    if(p.firing>.02&&g&&!WP[g.w].melee){const [a,b]=scr(p.x+Math.cos(p.a)*52,p.y+Math.sin(p.a)*52);const ang=Math.atan2((Math.cos(p.a)+Math.sin(p.a))*SE,Math.cos(p.a)-Math.sin(p.a));G.globalCompositeOperation='lighter';flashStar(a,b-50,ang,g.w===12?'120,255,150':(g.up?'210,130,255':'255,190,80'));G.globalCompositeOperation='source-over';}
    if(p.knife>.22&&p.knife<.46){const an=Math.atan2((Math.cos(p.a)+Math.sin(p.a))*SE,Math.cos(p.a)-Math.sin(p.a)),k=(.46-p.knife)/.24;G.globalCompositeOperation='lighter';G.strokeStyle='rgba(220,240,255,'+(1-k)+')';G.lineWidth=7*(1-k)+1;G.beginPath();G.ellipse(x,y-40,48,34,0,an-1.4+k*1.6,an-.2+k*1.6);G.stroke();G.globalCompositeOperation='source-over';}
    if(!(p.dive>0)&&p.down<=0){const rc=rechargement(p,g);if(rc!==null&&!WP[g.w].melee)animRecharge(p,x,y,rc);}
    if(W.p.length>1)label(x,y-122,p.name,PCOL[pi],13);
    if(p.down>0){label(x,y-78,p.selfRev?"SECOND SOUFFLE":"À TERRE "+Math.ceil(p.down),p.selfRev?'#6cf':'#f55',15); G.fillStyle='#000';G.fillRect(x-30,y-58,60,7);G.fillStyle='#5f6';G.fillRect(x-30,y-58,60*p.revive/3,7);}
  });});
  list.sort((a,b)=>a[0]-b[0]); for(const e of list)e[1]();
  for(const q of W.gr){const k=Math.min(1,q.t/.6),[x,y]=scr(q.sx+(q.tx-q.sx)*k,q.sy+(q.ty-q.sy)*k),h=k*(1-k)*160;disc(x,y,6,3,'rgba(0,0,0,.4)');if(window.NOEL){cadeau(x,y-14-h,.75,0);continue;}disc(x,y-20-h,6,6,'#4a7a3c');disc(x-2,y-22-h,2,2,'#8ac070');if((now*8|0)%2){halo(x,y-26-h,14,14,'255,60,40',.9);disc(x,y-26-h,2,2,'#f33');}}
  drawParts(vw,vh,false);

  /* ---- eclairage : la nuit, percee par les lampes, les torches et les tirs ---- */
  if(Q>0){
  LG.globalCompositeOperation='source-over';LG.globalAlpha=1;LG.fillStyle=vue===3&&!pane?'#c4c2c8':AMB[th];LG.fillRect(0,0,LW,LH);LG.globalCompositeOperation='lighter';
  const L=(x,y,rx,ry,rgb,a)=>{const kx=LW/vw,ky=LH/vh;if(x+rx<0||x-rx>vw||y+ry<0||y-ry>vh||a<=0)return;LG.globalAlpha=Math.min(1,a);LG.drawImage(glow(rgb),(x-rx)*kx,(y-ry)*ky,rx*2*kx,ry*2*ky);};
  W.p.forEach(p=>{if(p.gone||p.dead)return;const [x,y]=scr(p.x,p.y);L(x,y-30,250,190,'255,236,210',.62);decouper(visible(p.x,p.y,330),vw,vh,()=>L(x,y-20,330,230,'255,232,200',.55));
    for(let k=1;k<=3;k++){const [fx2,fy2]=scr(p.x+Math.cos(p.a)*k*105,p.y+Math.sin(p.a)*k*105);L(fx2,fy2-16,70+k*34,48+k*22,'255,244,215',.5-k*.08);}
    if(p.firing>0)L(x,y-30,260,200,'255,200,110',.8);});
  for(const [n,k,px,py] of z.props||m.props){const [x,y]=scr(center(px),center(py));if(k==='lamp'){const f=.9+Math.sin(now*7+px)*.05+(Math.sin(now*23+py*3)>.97?-.45:0);L(x,y-20,260,170,THC[th],f*.62);decouper(visibleFixe(center(px),center(py),330),vw,vh,()=>L(x,y-10,310,200,THC[th],f*.62));L(x,y-190,70,70,'255,235,190',f);}else if(k==='big')L(x,y-70,150,120,'255,190,100',.42);}
  for(const [k,ox,oy,par] of m.objs){ if(k===6&&z.exits&&z.exits.some(e=>e.par===par))continue; const [x,y]=scr(center(ox),center(oy));
    if(k===1&&(z.power||!par))L(x,y-30,150,110,['64,168,255','255,160,32','255,56,48','64,224,96','242,210,28'][par],.85);
    else if(k===3&&z.power)L(x,y-30,180,130,'200,90,255',.9);else if(k===0)L(x,y-40,100,80,'255,245,220',.55);
    else if(k===5||k===6)L(x,y-50,190,140,k===5?'255,215,100':'160,220,255',.8);
    else if(k===4&&(z.box.spots[z.box.i]===z.objAt[oy*N+ox]||W.libre>0&&z.box.spots.includes(z.objAt[oy*N+ox]))){L(x,y-40,200,150,z.box.st?'255,220,130':'150,215,255',.95);L(x,y-160,70,150,'170,220,255',.7);}}
  for(const q of W.booms){const [x,y]=scr(q.x,q.y);L(x,y-20,q.r*3.4,q.r*2.6,q.blue?'130,180,255':'255,160,60',Math.min(1,q.t*4));}
  for(const it of W.items){const [x,y]=scr(it.x,it.y);L(x,y-30,110,90,'255,220,90',.8);}
  for(const q of W.zb)if(q.boss){const [x,y]=scr(q.x,q.y);L(x,y-60,190,160,'255,200,70',.9);}
  ombresPortees(vw,vh);
  LG.globalAlpha=1;
  G.globalCompositeOperation='multiply';G.drawImage(lm,0,0,vw,vh);G.globalCompositeOperation='source-over';
  }

  /* lueurs ajoutees par-dessus la nuit */
  for(const [k,ox,oy,par] of m.objs){ if(k!==1)continue; const [x,y]=scr(center(ox),center(oy)); if(x<-90||x>vw+90||y<-40||y>vh+200)continue;
    perkStand(x,y+32,par,Math.min(2,focus[0].perks[par]||0),z.power||!par); }
  G.globalCompositeOperation='lighter';
  for(const [n,k,px,py] of z.props||m.props)if(k==='lamp'){const [x,y]=scr(center(px),center(py));if(x>-80&&x<vw+80&&y>0&&y<vh+240){halo(x,y-188,34,34,THC[th],.8);halo(x,y-188,10,10,'255,250,235',.8);
    if(Q>0){halo(x,y-188,92,92,THC[th],.24);halo(x,y-188,120,4,THC[th],.38);halo(x,y+4,130,62,THC[th],.13);halo(x,y+34,13,52,THC[th],.22);}}}
  if(Q>0){for(const p of W.p){if(p.gone||p.dead||p.aboard)continue;const [x,y]=scr(p.x,p.y);halo(x,y-6,96,48,'255,214,160',.13);
      if(p.firing>.02&&cur(p)&&!WP[cur(p).w].melee)halo(x,y-40,150,100,'255,180,90',.2);}
    for(const q of W.booms){const [x,y]=scr(q.x,q.y),k=clamp(1-q.t/.4,0,1);halo(x,y-30,q.r*3.6,6,q.blue?'150,200,255':'255,190,110',(1-k)*.6);}}
  /* yeux des zombies */
  for(const q of W.zb){if(q.born>0||window.NOEL&&(q.k===4||q.santa))continue;const fdx=Math.cos(q.a)+Math.sin(q.a);if(fdx<-.2)continue;const [x,y]=scr(q.x,q.y),h=q.k===4?40:(q.k===5?38:(q.brute?(q.boss?150:104):82));
    const ox=(Math.cos(q.a)-Math.sin(q.a))*C*(q.k===4?22:7);halo(x+ox,y-h,9,6,q.k===4?'255,120,30':'255,200,40',.5);}
  for(const q of W.shots)if(q.bolt){const [x1,y1]=scr(q.x,q.y),[x2,y2]=scr(q.x2,q.y2);G.strokeStyle='#bfeaff';G.lineWidth=3;G.beginPath();G.moveTo(x1,y1-44);for(let n=1;n<6;n++)G.lineTo(x1+(x2-x1)*n/6+rand(-13,13),y1-44+(y2-y1)*n/6+rand(-13,13));G.lineTo(x2,y2-44);G.stroke();halo(x2,y2-44,34,34,'130,210,255',.9);}
  for(const q of W.shots)if(q.k===32){const [x1,y1]=scr(q.x,q.y),[x2,y2]=scr(q.x2,q.y2),u=Math.min(1,clamp(1-q.t/.18,0,1)*1.15);
    G.globalCompositeOperation='source-over';G.save();G.translate(x1+(x2-x1)*u,y1-46+(y2-y1+8)*u);G.rotate(Math.atan2(y2-y1+8,x2-x1)+Math.PI/2);
    G.fillStyle='#7a4a22';G.fillRect(-3,9,6,8);for(const [h,l,c] of [[10,15,'#1f7a34'],[0,12,'#2c9a46'],[-10,9,'#38b256']]){G.fillStyle=c;G.beginPath();G.moveTo(-l,h);G.lineTo(l,h);G.lineTo(0,h-17);G.fill();}
    disc(0,-28,3.5,3.5,'#ffd23c');disc(-6,6,2.4,2.4,'#ff4040');disc(5,-2,2.4,2.4,'#3fa9ff');G.restore();G.globalCompositeOperation='lighter';}
  for(const q of W.shots)if(q.k===30||q.k===31){const [x1,y1]=scr(q.x,q.y),[x2,y2]=scr(q.x2,q.y2),k=clamp(1-q.t/.18,0,1),u=Math.min(1,k*1.15),px=x1+(x2-x1)*u,py=y1-46+(y2-y1+8)*u;
    if(q.k===31)cadeau(px,py+8,.95,((q.x|0)%3+3)%3); else for(let n=3;n>=0;n--){const v=Math.max(0,u-n*.09);disc(x1+(x2-x1)*v,y1-46+(y2-y1+8)*v,7-n*1.5,7-n*1.5,n?'rgba(220,240,255,.6)':'#fff');}}
  for(const q of W.shots)if(q.k>=15&&q.k<=18){const [x1,y1]=scr(q.x,q.y),[x2,y2]=scr(q.x2,q.y2),k=clamp(1-q.t/.18,0,1);
    G.globalCompositeOperation='source-over';
    if(q.k===18){G.strokeStyle='hsl('+((now*700)%360)+',100%,62%)';G.lineWidth=6;G.beginPath();G.moveTo(x1,y1-46);G.lineTo(x2,y2-38);G.stroke();}
    for(let n=0;n<(q.k===16?2:1);n++){const u=Math.min(1,k*1.15+n*.25);G.save();G.translate(x1+(x2-x1)*u,y1-46+(y2-y1+8)*u);if(q.k===17)G.rotate(now*18);G.scale(1.25,1.25);funShape(G,q.k,now);G.restore();}
    G.globalCompositeOperation='lighter';}
  else if(!q.bolt&&q.k!==32){const [x1,y1]=scr(q.x,q.y),[x2,y2]=scr(q.x2,q.y2),ax=x1+(x2-x1)*.16,ay=y1+(y2-y1)*.16-48,by=y2-38,al=clamp(q.t/.07,0,1);
    G.strokeStyle=q.c;G.lineCap='round';G.globalAlpha=al*.35;G.lineWidth=9;G.beginPath();G.moveTo(ax,ay);G.lineTo(x2,by);G.stroke();G.globalAlpha=al;G.lineWidth=2.5;G.stroke();G.globalAlpha=1;halo(x2,by,18,18,'255,230,170',al);}
  for(const q of W.booms){const [x,y]=scr(q.x,q.y),k=clamp(1-q.t/.4,0,1),c=q.green?'120,255,60':(q.blue?'120,180,255':'255,130,40');halo(x,y-30,q.r*1.9*(.4+k),q.r*1.4*(.4+k),c,(1-k));halo(x,y-36,q.r*(.5+k*.5),q.r*(.5+k*.5),'255,245,210',(1-k)*.9);}
  G.globalCompositeOperation='source-over';
  drawParts(vw,vh,true);
  if(window.BEAU)beauAir(vw,vh);
  for(const l of labels)text(...l);
  dessinerBulles(vw,vh);
  if(!touchOn&&!guide)for(const p of W.p){ if(!p.prompt||p.dead||p.gone||p.down>0||p.aboard||(pane&&p!==focus[0]))continue; const [x,y]=scr(p.x,p.y); bulle(p,x,y-122); }
  for(const p of parts){if(!p.t)continue;const [x,y]=scr(p.x,p.y),k=1-p.l/.9;text(x+Math.sin(k*5)*5,y-92-k*44,p.t,p.c,14+Math.max(0,.2-k)*40);}
  G.restore();
  if(vue===3&&!pane)W.p.forEach((p,i)=>{if(p.gone||p.dead)return;const [x,y]=scr(p.x,p.y);text(x*zoom,y*zoom-44,p.name,PCOL[i],13);});
  /* meteo */
  if(th===3){G.strokeStyle='rgba(180,200,235,.4)';G.lineWidth=1.4;G.beginPath();for(let i=0;i<(Q>1?70:30);i++){const x=((i*83-now*120-camu)%VW+VW)%VW,y=((i*47+now*(640+i%5*60)-camv)%VH+VH)%VH;G.moveTo(x,y);G.lineTo(x-3,y+15);}G.stroke();
    for(let i=0;i<18;i++){const k=(now*2.2+i*.37)%1,x=((i*211+Math.floor(now*2.2+i*.37)*97-camu)%VW+VW)%VW,y=((i*131+Math.floor(now*2.2+i*.37)*53-camv)%VH+VH)%VH;G.strokeStyle='rgba(190,210,245,'+(.45*(1-k))+')';G.beginPath();G.ellipse(x,y,2+k*8,1+k*3.4,0,0,7);G.stroke();}
    const f=now%11;if(f<.25){G.fillStyle='rgba(190,210,255,'+(.3*(1-f/.25))+')';G.fillRect(0,0,VW,VH);}}
  const fogN=m.road?22:(th===4?7:0);
  for(let i=0;Q>1&&i<fogN;i++){const x=((i*211+now*(i%2?22:-15)-camu*.6)%1200+1200)%1200-120,y=((i*127-camv*.6)%700+700)%700-80;halo(x,y,240,120,th===4?'120,200,160':'185,200,215',m.road?.3:.11);}
  if(!pane)bloom();
  const v=vignette(m.road||window.ECO);G.drawImage(v,0,0,VW,VH);
  if(window.BEAU)beauEcran(focus);
  if(W.dogRound&&W.pause<=0){G.fillStyle='rgba(40,70,120,.16)';G.fillRect(0,0,VW,VH);}
}
const vigs={};
/* ecran partage : 2 cote a cote, 3 et 4 en quarts */
function drawSplit(locals,dt){
  const n=locals.length,fw=VW,fh=VH;
  const cases=n===2?[[0,0,.5,1],[.5,0,.5,1]]:(n===3?[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,1,.5]]:[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],[.5,.5,.5,.5]]);
  locals.slice(0,4).forEach((p,k)=>{const [a,b,c,d]=cases[k]; G.save();G.translate(a*fw,b*fh);G.beginPath();G.rect(0,0,c*fw,d*fh);G.clip();
    VW=c*fw;VH=d*fh; const q=p.dead||p.down>0?(alive().find(o=>o!==p&&o.down<=0)||p):p; pane={x:q.x,y:q.y,first:!k};
    drawWorld([p],dt); p.cam={ox:a*fw,oy:b*fh,u:camu,v:camv,z:zoom};
    G.strokeStyle=PCOL[W.p.indexOf(p)];G.lineWidth=3;G.strokeRect(1.5,1.5,VW-3,VH-3);
    text(VW/2,8,p.name,PCOL[W.p.indexOf(p)],14); G.restore(); VW=fw;VH=fh;});
  pane=null;
}
function vignette(dark){const k=dark?1:0;if(vigs[k])return vigs[k];const c=document.createElement('canvas');c.width=480;c.height=270;const g=c.getContext('2d',FIXE),v=g.createRadialGradient(240,135,95,240,135,300);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,6,'+(dark?.85:.6)+')');g.fillStyle=v;g.fillRect(0,0,480,270);return vigs[k]=c;}
function stepFx(dt){
  for(const p of parts){p.l-=dt; if(!p.t){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=300*dt;if(p.z<0)p.z=0;}} parts=parts.filter(p=>p.l>0).slice(-80);
  for(const d of dying)d.t+=dt; dying=dying.filter(d=>d.t<1.8);
  if(W)for(const b of W.booms)if(!b.st&&!b.blue){b.st=1;decal(b.x,b.y,b.r);}
  for(const f of fx)f.t-=dt; fx=fx.filter(f=>f.t>0);
  if(W){for(const s of W.shots)s.t-=dt; W.shots=W.shots.filter(s=>s.t>0); for(const b of W.booms)b.t-=dt; W.booms=W.booms.filter(b=>b.t>0);}
  shake=Math.max(0,shake-dt); if(W&&W.nk>0)W.nk=Math.max(0,W.nk-dt);
}

/* ---------- affichage des infos ---------- */
function box(x,y,w,h,r,fill,stroke){G.beginPath();G.moveTo(x+r,y);G.arcTo(x+w,y,x+w,y+h,r);G.arcTo(x+w,y+h,x,y+h,r);G.arcTo(x,y+h,x,y,r);G.arcTo(x,y,x+w,y,r);G.closePath();G.fillStyle=fill;G.fill();if(stroke){G.strokeStyle=stroke;G.lineWidth=1.5;G.stroke();}}
const mini={c:Object.assign(document.createElement('canvas'),{width:120,height:120}),t:-9,mi:-1,z:null};
let roundSeen=0,roundAnim=9,lastHudT=0;
function hud(locals){
  if(W.round!==roundSeen){roundSeen=W.round;roundAnim=0;} roundAnim+=Math.min(.05,now-lastHudT); lastHudT=now;
  const pop=Math.max(0,1-roundAnim/1.2);
  G.save();G.translate(16,8);G.scale(1+pop*.7,1+pop*.7);halo(30,30,52,40,'200,30,20',.3+pop*.5);
  if(W.round){const im=craie(W.round,pop>0&&(now*8|0)%2?'#ffffff':'#ff4a38'),ech=Math.min(.8,120/im.width);G.drawImage(im,0,0,im.width*ech,im.height*ech);} else text(0,0,"-",'#e0261c',48,'left'); G.restore();
  W.p.forEach((p,i)=>{ if(p.gone)return; const x=10+i*238,y=VH-74,g=cur(p),mh=mhp(p),low=p.hp<mh*.4;
    box(x,y,230,68,9,'rgba(12,9,14,.8)',PCOL[i]);
    const alt=p.guns.length>1?p.guns[p.sel^1].w:p.alt; if(WP[alt]&&!p.dead)text(x+6,y-(g&&g.mod>=0?34:17),"Y : "+WP[alt].n,'#bbb',11,'left');
    for(let n=0;n<(p.cheese||0);n++){G.fillStyle='#ffd23c';G.beginPath();G.moveTo(x+218-n*13,y+12);G.lineTo(x+228-n*13,y+6);G.lineTo(x+229-n*13,y+12);G.fill();}
    if(g){const ic=gunIcon(g.w,g.camo);if(ic&&ic.width){G.globalAlpha=.85;G.drawImage(ic,x+128,y+8,88,40);G.globalAlpha=1;}}
    text(x+12,y+5,p.pts,'#ffd83a',22,'left'); text(x+222,y-16,p.name,PCOL[i],13,'right');
    box(x+12,y+32,112,9,4,'#1a0c0c');const k=clamp(p.hp/mh,0,1);if(k>.03)box(x+12,y+32,112*k,9,4,low?((now*6|0)%2?'#ff5040':'#b41c14'):'#4fd860');G.fillStyle='rgba(255,255,255,.3)';G.fillRect(x+15,y+33,Math.max(0,112*k-6),2);
    {let j=0;for(let n=0;n<5;n++)if(p.perks[n]){perkIcon(x+17+j*34,y-37,n,14,p.perks[n]);j++;}}
    if(p.dead)text(x+115,y+47,"MORT : retour à la prochaine manche",'#bbb',11);
    else if(g){text(x+12,y+47,nameOf(g),g.up?'#e0a0ff':'#fff',g.mod>=0||nameOf(g).length>18?11:13,'left');if(g.mod>=0){const M=MODS[g.mod];box(x+74,y-18,86,15,7,'rgba(0,0,0,.75)',M.c);text(x+117,y-16,"MOD "+M.n,M.c,10);}text(x+170,y+43,g.rl>0?"...":g.m,g.m?'#fff':'#f44',20,'right');text(x+173,y+48,"/"+g.res,'#999',13,'left');for(let n=0;n<p.gren;n++){disc(x+222-n*9,y+22,3.6,4,'#6a9a4c');G.fillStyle='#ccc';G.fillRect(x+221-n*9,y+16,2,3);}}
    else text(x+12,y+47,"Couteau",'#fff',13,'left');
  });
  const m=MAPS[W.mi],s=3,ox=VW-N*s-12,oy=12;
  G.save(); if(touchOn){G.translate(VW-12,oy);G.scale(.7,.7);G.translate(12-VW,-oy);}
  box(ox-5,oy-5,N*s+10,N*s+28,8,'rgba(8,8,14,.72)','rgba(255,255,255,.18)');
  if(now-mini.t>.5||mini.mi!==W.mi||mini.z!==W.z){mini.t=now;mini.mi=W.mi;mini.z=W.z;const g=mini.c.getContext('2d',FIXE);g.clearRect(0,0,120,120);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=W.z.grid[y*N+x]; if(t===EXT||t===WALL)continue; g.fillStyle=t===DOOR?'#fd3':(t===WINDOW?(W.z.boards[y*N+x]?'#aa783c':'#e33'):(t===OBJ?'#6cf':'#78735f'));g.fillRect(x*s,y*s,s,s);}}
  G.drawImage(mini.c,ox,oy);
  for(const q of W.zb){G.fillStyle='#f33';G.fillRect(ox+q.x/CELL*s-1.5,oy+q.y/CELL*s-1.5,q.boss?5:3,q.boss?5:3);}
  W.p.forEach((p,i)=>{if(!p.dead&&!p.gone)disc(ox+p.x/CELL*s,oy+p.y/CELL*s,3,3,PCOL[i]);});
  if(!m.road){const S=spots(W.mi);disc(ox+(S.radio[0]+.5)*s,oy+(S.radio[1]+.5)*s,2.5,2.5,'#7dffaa');if(W.z.lz&&(now*3|0)%2)disc(ox+(S.lz.x+S.lz.w/2)*s,oy+(S.lz.y+S.lz.h/2)*s,5,5,'#ffe070');}
  text(ox+N*s/2,oy+N*s+4,m.name,'#ddd',12);
  G.restore();
  const cr=[[W.insta,"MORT INSTANT.",1,'#ff8a80'],[W.dbl,"POINTS X2",2,'#ffe070'],[W.libre,"BOÎTES 0 €",5,'#d0a0ff']].filter(c=>c[0]>0);
  cr.forEach((c,i)=>chrono(VW/2-cr.length*73+4+i*146,118,c[0],c[1],c[2],c[3]));
  drawBonusFx();
  if(W.p.length<2&&W.t<14&&!touchOn)text(VW/2,VH-98,"2e manette : appuie sur un bouton pour rejoindre · Plongeon : LT",'rgba(255,255,255,.85)',14);
  let py=VH-160;
  for(const p of locals){ if(p.prompt&&!p.dead&&p.down<=0){const i=W.p.indexOf(p),t=(locals.length>1?p.name+" · ":"")+(touchOn?"ACTION : ":"(A) ")+p.prompt; G.font='bold 15px "Trebuchet MS",sans-serif';const wd=G.measureText(t).width+28;box(VW/2-wd/2,py,wd,28,14,'rgba(0,0,0,.76)',locals.length>1?PCOL[i]:'#ffd23c');text(VW/2,py+6,t,locals.length>1?PCOL[i]:'#fff');py-=32;} }
  if(W.nk>0){const k=1-W.nk/1.8; G.fillStyle='rgba(255,250,225,'+clamp(1-k*2.2,0,1)+')';G.fillRect(0,0,VW,VH);
    const a=clamp((1-k)*1.6,0,1),r=60+k*150,cy=330-k*170; G.globalCompositeOperation='lighter'; halo(VW/2,400,200+k*400,60+k*80,'255,140,40',a*.8);
    for(let i=0;i<7;i++)halo(VW/2+Math.sin(i*5)*14,400-(400-cy)*i/7,40+k*30,60,'255,170,60',a*.75);
    for(let i=0;i<9;i++)halo(VW/2+Math.cos(i*.7)*r*.75,cy+Math.sin(i*1.9)*r*.3,r*.55,r*.45,i%2?'255,120,30':'255,200,90',a*.7);
    G.globalCompositeOperation='source-over'; G.globalAlpha=a; G.save();G.translate(VW/2,VH/2+40);G.scale(1+k*.8,1+k*.8);text(0,-30,"KABOUM !",'#fff3b0',62);G.restore();G.globalAlpha=1; }
  if(W.msg&&W.msg[2]>0){const a=Math.min(1,W.msg[2]*2),k=1+Math.max(0,W.msg[2]-2.7)*.9;G.globalAlpha=a*.55;G.fillStyle='#000';G.fillRect(0,100,VW,W.msg[1]?84:52);G.globalAlpha=a;G.save();G.translate(VW/2,126);G.scale(k,k);G.shadowColor='#ff2010';G.shadowBlur=window.ECO?0:16;text(0,-19,W.msg[0],'#ff3a2c',38);G.restore();if(W.msg[1])text(VW/2,156,W.msg[1],'#fff',17);G.globalAlpha=1;}
  brumeFin();
  hudStory();
  if(noirFinal()){G.fillStyle='#000';G.fillRect(0,0,VW,VH);}
  for(const p of locals){const mh=mhp(p);let a=p.hurt>3&&p.hp<mh*.6?(p.hurt-3)*.6:0;if(!p.dead&&p.hp<mh*.4)a=Math.max(a,.35+.2*Math.sin(now*7));if(a>0){G.drawImage(redEdge(),0,0,VW,VH);if(a<.55){G.globalAlpha=1;}break;}}
}
let redC=null;
function redEdge(){if(redC)return redC;const c=document.createElement('canvas');c.width=480;c.height=270;const g=c.getContext('2d',FIXE),v=g.createRadialGradient(240,135,100,240,135,290);v.addColorStop(0,'rgba(190,0,0,0)');v.addColorStop(1,'rgba(190,0,0,.6)');g.fillStyle=v;g.fillRect(0,0,480,270);return redC=c;}

/* ---------- les armes serieuses, dessinees a part pour les reconnaitre ---------- */
const gunC={};
function gunArt(w){
  if(gunC[w])return gunC[w];
  const c=document.createElement('canvas');c.width=220;c.height=100;const g=c.getContext('2d',FIXE);g.lineJoin='round';
  const P_=(pts,col)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.strokeStyle='#08080a';g.lineWidth=5;g.stroke();g.fillStyle=col;g.fill();};
  const r=(x,y,a,b,col)=>P_([[x,y],[x+a,y],[x+a,y+b],[x,y+b]],col);
  const M='#4a4e57',D='#2b2e35',B='#8a5428',L='#b9bec9';
  if(w===30){r(20,34,30,26,'#d8262a');r(48,38,108,20,'#2a8a3a');r(156,34,16,28,'#f2f2f2');P_([[70,58],[90,58],[82,88],[64,86]],D);for(const [x,y,q] of [[188,48,13],[100,26,14]]){g.beginPath();g.arc(x,y,q,0,7);g.strokeStyle='#08080a';g.lineWidth=5;g.stroke();g.fillStyle='#f4f8ff';g.fill();}}
  else if(w===31){r(16,40,40,20,'#c9a24a');r(54,32,100,36,'#2a62c8');r(96,32,14,36,'#ffd23c');P_([[76,68],[98,68],[90,94],[72,92]],D);r(154,28,42,44,'#d8262a');r(170,28,10,44,'#ffd23c');P_([[175,28],[160,10],[152,24]],'#ffd23c');P_([[175,28],[190,10],[198,24]],'#ffd23c');}
  else if(w===20){P_([[8,52],[52,40],[58,56],[14,74]],B);r(50,38,78,18,M);P_([[96,55],[114,55],[126,92],[108,96]],D);P_([[66,55],[78,55],[72,80],[62,78]],B);r(126,40,46,14,B);r(170,43,42,6,D);r(200,32,5,14,D);r(70,32,34,6,D);}
  else if(w===21){P_([[8,42],[46,42],[46,56],[16,68],[8,66]],D);r(44,38,86,18,M);r(62,24,48,8,D);r(68,30,6,8,D);r(98,30,6,8,D);r(96,56,18,34,D);P_([[66,55],[78,55],[72,80],[62,78]],D);r(128,38,46,18,D);r(174,43,38,6,M);r(190,30,5,16,D);for(let x=134;x<170;x+=9){r(x,42,3,9,M);}}
  else if(w===22){P_([[58,26],[176,26],[180,46],[58,46]],L);r(62,46,92,10,M);P_([[66,54],[98,54],[86,90],[58,88]],D);P_([[98,56],[118,56],[112,70],[94,70]],M);for(let x=66;x<90;x+=6)r(x,30,2,11,M);r(166,20,8,6,D);}
  else if(w===23){P_([[10,50],[56,38],[60,54],[22,76]],D);r(56,34,60,22,M);r(116,34,92,8,D);r(116,46,76,10,D);r(128,44,40,16,M);for(let x=134;x<164;x+=8)r(x,47,2,10,D);P_([[66,55],[80,55],[72,84],[60,80]],D);r(70,24,70,6,M);}
  else if(w===24){P_([[6,42],[50,40],[50,60],[10,70]],D);r(48,38,74,20,'#6b6552');r(122,44,80,7,D);r(200,38,16,18,D);r(70,20,56,12,D);r(64,18,12,16,M);r(118,18,14,16,M);r(90,58,18,24,D);P_([[62,56],[74,56],[68,80],[58,78]],D);P_([[150,52],[156,52],[140,90],[134,88]],M);P_([[160,52],[166,52],[184,88],[178,90]],M);}
  else if(w===26){r(62,32,104,22,M);r(166,38,26,9,D);P_([[98,54],[124,54],[118,88],[92,88]],D);r(132,54,14,28,D);P_([[62,36],[22,40],[22,62],[32,62],[32,48],[62,46]],L);r(84,24,8,8,D);r(146,24,8,8,D);}
  else if(w===27){P_([[6,54],[52,40],[56,56],[14,76]],B);r(50,36,82,20,M);r(132,42,72,8,D);for(let x=136;x<164;x+=7)r(x,39,3,14,D);r(130,52,40,10,B);g.beginPath();g.arc(106,70,19,0,7);g.strokeStyle='#08080a';g.lineWidth=5;g.stroke();g.fillStyle=D;g.fill();P_([[62,56],[78,56],[70,82],[54,80]],B);r(200,34,6,8,D);}
  else if(w===28){P_([[10,40],[64,38],[150,40],[150,56],[72,58],[64,70],[12,72]],'#5d6842');P_([[62,38],[72,16],[150,16],[164,40],[150,40],[140,26],[80,26],[76,38]],D);P_([[50,66],[68,66],[62,92],[44,90]],D);P_([[88,56],[106,56],[100,82],[84,80]],D);r(150,42,40,7,D);r(190,40,18,11,M);}
  else if(w===29){P_([[6,50],[58,38],[64,56],[16,82],[6,78]],B);r(58,36,46,22,'#c9a24a');r(104,38,108,8,D);r(104,48,92,7,M);r(104,52,58,12,B);g.beginPath();g.arc(84,68,11,0,7);g.strokeStyle=D;g.lineWidth=6;g.stroke();r(200,28,5,10,D);}
  else {r(30,36,110,16,M);r(140,40,54,8,D);r(96,52,14,40,D);P_([[52,52],[68,52],[60,82],[46,80]],B);r(62,52,30,9,B);P_([[30,44],[10,46],[14,78],[24,76],[22,56],[34,52]],D);r(182,30,5,12,D);}
  g.globalCompositeOperation='source-atop';const li=g.createLinearGradient(0,20,0,80);li.addColorStop(0,'rgba(255,255,255,.35)');li.addColorStop(.45,'rgba(255,255,255,0)');li.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=li;g.fillRect(0,0,220,100);g.globalCompositeOperation='source-over';
  return gunC[w]=c;
}

/* ---------- la manche, ecrite a la craie en chiffres romains ---------- */
function romain(n){let o="";for(const [v,l] of [[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]])while(n>=v){o+=l;n-=v;}return o;}
const craieC={};
function craie(n,col){
  const key=n+col; if(craieC[key])return craieC[key];
  const L=romain(n), W_={I:14,V:34,X:34,L:28,C:30}; let w=16; for(const c of L)w+=W_[c]+8;
  const c=document.createElement('canvas');c.width=w;c.height=72;const g=c.getContext('2d',FIXE);g.lineCap='round';
  let s=n*97+13; const rnd=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296;};
  const trait=(x1,y1,x2,y2)=>{ x1+=rnd()*4-2;x2+=rnd()*4-2;y1+=rnd()*4-2;y2+=rnd()*4-2;
    for(let k=0;k<7;k++){const dx=rnd()*6-3,dy=rnd()*4-2;g.strokeStyle=col;g.globalAlpha=k<2?.95:.4;g.lineWidth=k<2?4.5:1.6;g.beginPath();g.moveTo(x1+dx*(k>1),y1+dy*(k>1));g.quadraticCurveTo((x1+x2)/2+rnd()*5-2.5+dx*(k>1),(y1+y2)/2,x2+dx*(k>1),y2+dy*(k>1));g.stroke();}
    g.globalAlpha=1;g.globalCompositeOperation='destination-out';for(let k=0;k<26;k++){const t=rnd();g.fillRect(x1+(x2-x1)*t+rnd()*10-5,y1+(y2-y1)*t+rnd()*6-3,1.4,1.4);}g.globalCompositeOperation='source-over';};
  let x=8; for(const ch of L){const a=W_[ch];
    if(ch==='I')trait(x+7,10,x+6,62);
    else if(ch==='V'){trait(x,10,x+a/2,62);trait(x+a,10,x+a/2,62);}
    else if(ch==='X'){trait(x,10,x+a,62);trait(x+a,10,x,62);}
    else if(ch==='L'){trait(x+4,10,x+3,62);trait(x+3,62,x+a,61);}
    else {trait(x+a,16,x+10,10);trait(x+10,10,x+1,36);trait(x+1,36,x+10,62);trait(x+10,62,x+a,56);}
    x+=a+8;}
  return craieC[key]=c;
}

/* ---------- atouts : un symbole clair, le meme sur le distributeur et dans l'inventaire ---------- */
function perkIcon(x,y,k,r,lv){
  G.save();G.translate(x,y);
  box(-r,-r,r*2,r*2,r*.36,PERKS[k].c,'#fff'); G.lineWidth=2;
  G.scale(r/12,r/12); G.fillStyle='#fff'; G.strokeStyle='#fff';
  if(k===0){ G.beginPath();G.moveTo(0,8);G.bezierCurveTo(-13,-1,-8,-11,0,-4);G.bezierCurveTo(8,-11,13,-1,0,8);G.fill(); G.fillStyle=PERKS[k].c;G.fillRect(-1.4,-4,2.8,8.4);G.fillRect(-4.2,-1.2,8.4,2.8); }
  else if(k===1){ for(const dx of [-4.5,4.5]){G.beginPath();G.moveTo(dx-3,8);G.lineTo(dx-3,-2);G.quadraticCurveTo(dx-3,-8,dx,-9);G.quadraticCurveTo(dx+3,-8,dx+3,-2);G.lineTo(dx+3,8);G.fill();G.fillStyle=PERKS[k].c;G.fillRect(dx-3,3.5,6,1.4);G.fillStyle='#fff';} }
  else if(k===2){ G.beginPath();G.moveTo(0,-9);G.lineTo(8,-6);G.lineTo(7,3);G.lineTo(0,9);G.lineTo(-7,3);G.lineTo(-8,-6);G.closePath();G.fill(); G.fillStyle=PERKS[k].c;G.beginPath();G.moveTo(0,-5.5);G.lineTo(4.5,-3.8);G.lineTo(4,1.8);G.lineTo(0,5.5);G.closePath();G.fill(); }
  else if(k===4){ G.beginPath();G.moveTo(-7,-8);G.lineTo(-1,-8);G.lineTo(0,0);G.quadraticCurveTo(8,1,9,5);G.lineTo(9,7);G.lineTo(-7,7);G.closePath();G.fill(); G.fillStyle=PERKS[k].c;G.fillRect(-7,3.6,16,1.4); G.lineWidth=1.6;for(const [v,l] of [[-5,3],[-1,4],[3,3]]){G.beginPath();G.moveTo(-9-l,v);G.lineTo(-9,v);G.stroke();} }
  else { G.beginPath();G.moveTo(2,-10);G.lineTo(-7,2);G.lineTo(-1,2);G.lineTo(-3,10);G.lineTo(7,-3);G.lineTo(1,-3);G.closePath();G.fill(); }
  G.restore();
  if(lv)for(let i=0;i<3;i++){disc(x+(i-1)*r*.62,y+r+4,3,3,'#000');disc(x+(i-1)*r*.62,y+r+4,2,2,i<lv?'#ffe45a':'#555');}
}
/* le distributeur : enseigne et grande potion qui flotte, plus riche a chaque niveau */
function perkStand(x,y,k,lv,on){
  const c=PERKS[k].c, b=y-168+Math.sin(now*2+k)*5, rgb=['64,168,255','255,160,32','255,56,48','64,224,96','242,210,28'][k];
  G.globalAlpha=on?1:.45;
  if(on){G.globalCompositeOperation='lighter';halo(x,b,30+lv*8,42+lv*8,rgb,.45+lv*.08);G.globalCompositeOperation='source-over';}
  G.save();G.translate(x,b);G.rotate(Math.sin(now*1.3+k)*.09);
  const forme=()=>{G.beginPath();G.moveTo(-6,-24);G.lineTo(6,-24);G.lineTo(6,-13);G.quadraticCurveTo(18,-6,17,8);G.lineTo(15,22);G.quadraticCurveTo(0,28,-15,22);G.lineTo(-17,8);G.quadraticCurveTo(-18,-6,-6,-13);G.closePath();};
  forme();G.fillStyle='rgba(230,245,255,.35)';G.fill();
  G.save();forme();G.clip();G.fillStyle=c;G.beginPath();G.moveTo(-20,-6+Math.sin(now*4)*2);G.quadraticCurveTo(0,-2-Math.sin(now*4)*3,20,-6-Math.sin(now*4)*2);G.lineTo(20,30);G.lineTo(-20,30);G.fill();
  for(let i=0;i<5;i++){const t=(now*.6+i*.21)%1;disc(-9+i*4.5,22-t*26,1.6,1.6,'rgba(255,255,255,.75)');} G.restore();
  forme();G.lineWidth=2.2;G.strokeStyle='#fff';G.stroke();
  G.fillStyle='rgba(255,255,255,.55)';G.fillRect(-12,-2,3,17);
  box(-8,-31,16,8,3,lv>1?'#ffd23c':(lv?'#c8d0da':'#8a5a2a'),'#2a1a08');
  if(lv>1){G.strokeStyle='#ffd23c';G.lineWidth=2.5;G.beginPath();G.moveTo(-16,16);G.quadraticCurveTo(0,23,16,16);G.stroke();}
  G.restore();
  perkIcon(x,b+8,k,11);
  if(lv>=2&&on)for(let i=0;i<4+lv;i++){const a=now*1.8+i*6.283/(4+lv);flash4(x+Math.cos(a)*30,b+Math.sin(a)*22,3+Math.sin(now*6+i)*1.5);}
  G.globalAlpha=1;
}
function flash4(x,y,r){if(r<=0)return;G.fillStyle='#fff6c0';G.beginPath();G.moveTo(x,y-r*2);G.lineTo(x+r*.5,y);G.lineTo(x,y+r*2);G.lineTo(x-r*.5,y);G.fill();G.beginPath();G.moveTo(x-r*2,y);G.lineTo(x,y+r*.5);G.lineTo(x+r*2,y);G.lineTo(x,y-r*.5);G.fill();}
/* rechargement : 0 au debut, 1 a la fin (l'invite en ligne ne connait pas la duree : il la devine) */
function rechargement(p,g){
  if(!g||!(g.rl>0)){ if(g)p.rcT=0; return null; }
  if(g.rlMax>1||g.rl!==1)return clamp(1-g.rl/(g.rlMax||1),0,1);
  if(!p.rcT)p.rcT=now; return Math.min(1,(now-p.rcT)/(WP[g.w].rel*lvl(p,3,[.5,.38,.27])));
}
function chargeur(x,y,a,al){
  G.save();G.translate(x,y);G.rotate(a);G.globalAlpha=al;
  box(-4.5,-8,9,17,2,'#3a4048','#0d0f12'); G.fillStyle='#d8b04a';G.fillRect(-3,-11,6,3.5); G.fillStyle='rgba(255,255,255,.28)';G.fillRect(-3,-6,2,12);
  G.restore();
}
function animRecharge(p,x,y,k){
  const dx=Math.cos(p.a)-Math.sin(p.a), s=dx<0?-1:1, gx=x+dx*C*20, gy=y-46+(Math.cos(p.a)+Math.sin(p.a))*C*SE*20;
  if(k<.42){const t=k/.42; chargeur(gx+s*t*9,gy+t*t*52,s*t*2.4,1-Math.max(0,t-.75)*4);}
  else if(k<.82){const t=(k-.42)/.4, e=1-(1-t)*(1-t); chargeur(gx-s*(1-e)*14,gy+(1-e)*26,-s*(1-e)*.9,Math.min(1,t*3)); disc(gx-s*(1-e)*14,gy+(1-e)*26+9,4.2,3.6,'#c8946a');}
  else {const t=(k-.82)/.18; G.globalCompositeOperation='lighter';halo(gx,gy,18*(1-t)+6,14*(1-t)+4,'255,230,150',.8*(1-t));G.globalCompositeOperation='source-over';}
  /* petit cadran au-dessus de la tete */
  const cy=y-108; disc(x,cy,9,9,'rgba(0,0,0,.6)'); G.strokeStyle='#ffd23c';G.lineWidth=3;G.beginPath();G.arc(x,cy,6.5,-Math.PI/2,-Math.PI/2+k*6.283);G.stroke();
}
/* aura : un anneau de couleur par atout, plus forte avec le niveau */
function aura(x,y,p){
  let n=0; G.globalCompositeOperation='lighter';
  for(let k=0;k<5;k++){const lv=p.perks[k]; if(!lv)continue;
    const c=PERKS[k].c,rgb=['64,168,255','255,160,32','255,56,48','64,224,96','242,210,28'][k],R=27+n*5;
    halo(x,y,R+6+lv*3,(R+6+lv*3)*.55,rgb,.18+lv*.09);
    G.strokeStyle=c;G.lineWidth=1+lv;G.globalAlpha=.8;G.beginPath();const a=now*(1.6+n*.4)*(n%2?-1:1);G.ellipse(x,y,R,R*.52,0,a,a+2.2+lv);G.stroke();
    for(let i=0;i<lv*2;i++){const t=(now*.7+i/(lv*2)+n*.13)%1,an=i*2.4+n+now;G.globalAlpha=1-t;disc(x+Math.cos(an)*R*.8,y+Math.sin(an)*R*.4-t*(34+lv*12),2.4,3.4,c);}
    n++;}
  G.globalAlpha=1;G.globalCompositeOperation='source-over';
}
/* ---------- chrono des bonus : petit, avec un baton par seconde ---------- */
function chrono(x,y,t,label,k,col){
  const s=Math.max(0,Math.ceil(t)), fin=s<=5&&(now*6|0)%2;
  box(x,y,138,27,8,'rgba(8,6,10,.6)',col);
  G.drawImage(puIcon(k),x+3,y+3,21,21);
  text(x+28,y+2,label,col,9,'left');
  for(let i=0;i<30;i++){G.fillStyle=i<s?(fin?'#fff':col):'rgba(255,255,255,.13)';G.fillRect(x+28+i*2.7,y+14,1.7,i%5===4?10:8);}
  text(x+123,y+4,String(s),fin?'#fff':col,17);
}

/* ---------- les effets des bonus ---------- */
let bfx=null;
function bonusFx(n){ if(DEMON[n]===undefined||(bfx&&bfx.k===DEMON[n]&&now-bfx.t<.5))return; bfx={k:DEMON[n],t:now}; }
const TITRES=["MUNITIONS MAX !","MORT INSTANTANÉE !","POINTS X2 !","KABOUM !","CHARPENTIER !","BOÎTES GRATUITES !","JACKPOT ! +400"];
const TCOL=['#7dff7d','#ff4a3c','#ffd23c','#ff8a20','#5ac0ff','#c890ff','#ffd23c'];
function drawBonusFx(){
  if(!bfx)return; const u=now-bfx.t, D=2.3; if(u>D||u<0){bfx=null;return;}
  const k=bfx.k, a=Math.min(1,(D-u)*2), h=i=>{const v=Math.sin(i*127.1+k*31.7)*43758.5453;return v-Math.floor(v);};
  G.save(); G.globalAlpha=a;
  if(k===4){ /* des marteaux qui volent et des planches qui se clouent */
    for(let i=0;i<14;i++){const d=h(i)*.45,v=u-d;if(v<0)continue;const g=i%2?1:-1,x=(g>0?-60:VW+60)+g*v*(360+h(i+20)*260),y=110+h(i+40)*330-Math.sin(Math.min(1,v/1.6)*Math.PI)*90;
      G.save();G.translate(x,y);G.rotate(g*v*11+i);G.fillStyle='#10080a';G.fillRect(-6,-10,12,56);G.fillRect(-25,-27,50,22);G.fillStyle='#b87a3a';G.fillRect(-3,-7,6,50);G.fillStyle='#aeb6c4';G.fillRect(-22,-24,44,16);G.fillStyle='#e4ebf7';G.fillRect(-22,-24,44,5);G.restore();}
    for(let i=0;i<8;i++){const v=clamp((u-.3-i*.09)*3,0,1);if(!v)continue;const x=70+i*118,y=VH-30-h(i+3)*20+(1-v)*120;G.save();G.translate(x,y);G.rotate(h(i+8)*.5-.25);G.fillStyle='#3a2208';G.fillRect(-55,-11,110,22);G.fillStyle='#b87a3a';G.fillRect(-52,-8,104,16);G.fillStyle='#ddd';G.fillRect(-42,-2,5,5);G.fillRect(37,-2,5,5);G.restore();}
  } else if(k===3){ /* champignon et souffle */
    if(u<.5){G.globalAlpha=(.5-u)*1.6;G.fillStyle='#fff6d0';G.fillRect(0,0,VW,VH);G.globalAlpha=a;}
    for(let i=0;i<3;i++){const r=(u-i*.18)*620;if(r<0)continue;G.strokeStyle='rgba(255,170,60,'+clamp(1-r/700,0,1)+')';G.lineWidth=14-i*3;G.beginPath();G.ellipse(VW/2,VH/2,r,r*.55,0,0,7);G.stroke();}
    const up=clamp(u*1.4,0,1),cy=VH/2+120-up*190;G.globalCompositeOperation='lighter';
    for(let i=0;i<9;i++)halo(VW/2+Math.sin(i*2.3)*14,cy+40+i*16*up,34-i,26,'255,110,30',.5*(1-u/D));
    for(let i=0;i<11;i++){const an=i/11*6.283;halo(VW/2+Math.cos(an)*70*up,cy+Math.sin(an)*32*up,62*up+8,50*up+8,i%2?'255,140,30':'255,210,90',.6*(1-u/D));}
    G.globalCompositeOperation='source-over';
  } else if(k===1){ /* des cranes qui montent */
    const v=G.createRadialGradient(VW/2,VH/2,180,VW/2,VH/2,620);v.addColorStop(0,'rgba(200,0,0,0)');v.addColorStop(1,'rgba(200,0,0,.6)');G.fillStyle=v;G.fillRect(0,0,VW,VH);
    for(let i=0;i<18;i++){const x=h(i)*VW,y=VH+60-(u-h(i+9)*.5)*(260+h(i+4)*220);if(y>VH+50)continue;const z=30+h(i+2)*34;G.drawImage(puIcon(1),x-z/2+Math.sin(now*5+i)*12,y,z,z);}
  } else if(k===5){ /* des cadeaux qui tombent */
    for(let i=0;i<18;i++){const x=h(i)*VW,y=-50+(u-h(i+13)*.6)*(300+h(i+6)*220);if(y<-50)continue;const z=36+h(i+2)*30;G.save();G.translate(x,y);G.rotate(Math.sin(u*5+i)*.4);G.drawImage(puIcon(5),-z/2,-z/2,z,z);G.restore();}
  } else if(k===2||k===6){ /* pluie de pieces d or */
    for(let i=0;i<34;i++){const x=h(i)*VW,y=-40+(u-h(i+11)*.6)*(300+h(i+5)*240);if(y<-40)continue;const f=Math.abs(Math.cos(now*9+i)),r=9+h(i+7)*7;disc(x,y,r*Math.max(.2,f)+2,r+2,'#6a4200');disc(x,y,r*Math.max(.2,f),r,'#ffc414');disc(x,y,r*.5*Math.max(.2,f),r*.5,'#fff0a0');}
  } else { /* des balles qui pleuvent */
    for(let i=0;i<30;i++){const x=h(i)*VW,y=-50+(u-h(i+13)*.6)*(340+h(i+6)*220);if(y<-50)continue;G.save();G.translate(x,y);G.rotate(Math.sin(i+u*5)*.8+3.14);G.fillStyle='#241600';G.fillRect(-6,-15,12,30);G.fillStyle='#e0a840';G.fillRect(-4,-5,8,18);G.fillStyle='#c8742c';G.beginPath();G.moveTo(-4,-5);G.quadraticCurveTo(0,-19,4,-5);G.fill();G.restore();}
  }
  if(k===3){G.restore();return;}   /* le KABOUM geant est deja affiche */
  const z=u<.22?2.2-u/.22*1.2:1+Math.sin(u*9)*.02;
  G.translate(VW/2,236);G.scale(z,z);G.rotate(k===3?Math.sin(u*40)*.03*Math.max(0,1-u):0);
  G.shadowColor=TCOL[k];G.shadowBlur=window.ECO?0:22;G.font='900 44px "Trebuchet MS",sans-serif';G.textAlign='center';G.textBaseline='middle';G.lineWidth=8;G.strokeStyle='#14060a';G.strokeText(TITRES[k],0,0);G.fillStyle=TCOL[k];G.fillText(TITRES[k],0,0);
  G.restore();
}

/* ---------- meubles dessines en volume, dans la meme perspective que les murs ---------- */
const THEMES=[["etagere","bureau","lit","caisses","casier","tonneaux"],["paille","tonneaux","etabli","paille","caisses","etagere"],
  ["caisses","wagonnet","tonneaux","etagere","etabli","caisses"],["etagere","canape","bureau","lit","casier","caisses"],["cercueil","tombeau","etagere","caisses","cercueil","tonneaux"]];
const teinte=(hex,k)=>{const n=parseInt(hex.slice(1),16);return 'rgb('+[n>>16,(n>>8)&255,n&255].map(v=>Math.min(255,v*k)|0).join(',')+')';};
function table(t,z){
  const P=(u,v,h)=>{const [x,y]=scr(t.x+u,t.y+v);return [x,y-h];};
  const poly=(pts,col)=>{G.beginPath();pts.forEach(([x,y],i)=>i?G.lineTo(x,y):G.moveTo(x,y));G.closePath();G.fillStyle=col;G.fill();G.strokeStyle='rgba(8,5,5,.55)';G.lineWidth=1.2;G.stroke();};
  const B=(u0,u1,v0,v1,h0,h1,col)=>{
    poly([P(u1,v0,h0),P(u1,v1,h0),P(u1,v1,h1),P(u1,v0,h1)],teinte(col,.66));
    poly([P(u1,v1,h0),P(u0,v1,h0),P(u0,v1,h1),P(u1,v1,h1)],teinte(col,.88));
    poly([P(u0,v0,h1),P(u1,v0,h1),P(u1,v1,h1),P(u0,v1,h1)],teinte(col,1.14));};
  const chaise=(u,dos)=>{ for(const [a,b] of [[-7,-7],[5,-7],[-7,5],[5,5]])B(u+a,u+a+2,b,b+2,0,12,'#5a3a22');
    if(dos<0)B(u-8,u-5,-8,8,12,32,'#7a5030'); B(u-8,u+8,-8,8,12,15,'#8a5c36'); if(dos>0)B(u+5,u+8,-8,8,12,32,'#7a5030'); };
  const [sx,sy]=scr(t.x,t.y); disc(sx,sy+2,40,20,'rgba(0,0,0,.3)');
  chaise(-27,-1);
  for(const [a,b] of [[-15,-15],[12,-15],[-15,12],[12,12]])B(a,a+3,b,b+3,0,20,'#4a2e1a');
  if(window.NOEL){B(-18,18,-18,18,20,23,'#b8231e'); B(-18,18,-3,3,23,23.5,'#eee8dc');}
  else B(-18,18,-18,18,20,23,'#946238');
  /* vaisselle */
  const rond=(u,v,r,col,h)=>{const [x,y]=P(u,v,h||24);disc(x,y,r,r*.55,col);};
  rond(-8,4,6,'#d8d4c8');rond(-8,4,3,'#b8b2a4'); rond(7,-8,3,'#6a8a9a',28); rond(8,8,2.4,'#e8e0c0',27);
  if(t.h>=0&&!(z.dc>>(4+t.h)&1)){ for(const [u,v,h] of [[5,3,24],[9,0,24],[7,2,27]])rond(u,v,4,'#ffd23c',h);
    const k=(now*.7+t.t*.4)%1; if(k<.3){const a=Math.sin(k/.3*Math.PI),[x,y]=P(7,1,30);G.globalCompositeOperation='lighter';halo(x,y,12*a,12*a,'255,240,160',a);G.globalCompositeOperation='source-over';} }
  chaise(29,1);
}
function meuble(d,base,z){
  const cx=center(d.cell[0]),cy=center(d.cell[1]),nord=d.s===1;
  /* u : le long du mur, v : depuis le mur vers la piece */
  const P=(u,v,h)=>{const [x,y]=nord?scr(cx+u,cy-32+v):scr(cx-32+v,cy+u);return [x,y-h];};
  const poly=(pts,col,trait)=>{G.beginPath();pts.forEach(([x,y],i)=>i?G.lineTo(x,y):G.moveTo(x,y));G.closePath();G.fillStyle=col;G.fill();if(trait!==0){G.strokeStyle='rgba(8,5,5,.55)';G.lineWidth=1.2;G.stroke();}};
  const B=(u0,u1,v0,v1,h0,h1,col)=>{ /* boite : face avant, face de cote, dessus */
    const a=nord?[P(u0,v1,h0),P(u1,v1,h0),P(u1,v1,h1),P(u0,v1,h1)]:[P(u1,v0,h0),P(u1,v1,h0),P(u1,v1,h1),P(u1,v0,h1)];
    const c=nord?[P(u1,v1,h0),P(u1,v0,h0),P(u1,v0,h1),P(u1,v1,h1)]:[P(u1,v1,h0),P(u0,v1,h0),P(u0,v1,h1),P(u1,v1,h1)];
    poly(a,teinte(col,nord?.86:.66));poly(c,teinte(col,nord?.62:.9));poly([P(u0,v0,h1),P(u1,v0,h1),P(u1,v1,h1),P(u0,v1,h1)],teinte(col,1.12));};
  const ligne=(a,b,col,w)=>{G.strokeStyle=col;G.lineWidth=w||1.2;G.beginPath();G.moveTo(a[0],a[1]);G.lineTo(b[0],b[1]);G.stroke();};
  const rond=(u,v,h,r,col)=>{const [x,y]=P(u,v,h);disc(x,y,r,r*.6,col);};
  const type=THEMES[base][d.k%6], ours=d.b>=0&&!(z.bg>>d.b&1);
  poly([P(-31,0,0),P(31,0,0),P(36,36,0),P(-36,36,0)],'rgba(0,0,0,.3)',0);
  let ted=[24,30,4];
  if(type==="etagere"){B(-29,29,0,4,0,70,'#3e2a1c');for(const h of [6,30,54]){B(-29,29,3,17,h,h+3,'#7c5230');}
    B(-29,-26,0,17,0,70,'#4a3222');const C=['#7c2a22','#2a527c','#b08c38','#365c36','#5c3c6c'];
    for(let i=0;i<6;i++)B(-24+i*6,-20+i*6,6,13,57,66-(i%3)*2,C[i%5]);for(let i=0;i<4;i++)B(2+i*6,6+i*6,6,13,33,45-(i%2)*4,C[(i+2)%5]);B(-22,-8,5,15,33,41,'#86868e');B(-20,2,5,15,9,21,'#6a5a3a');
    B(26,29,0,17,0,70,'#4a3222'); ted=[14,11,9];}
  else if(type==="bureau"){B(-28,-24,4,24,0,24,'#3a2414');B(24,28,4,24,0,24,'#3a2414');B(8,24,6,22,4,22,'#6a4424');B(-30,30,2,26,24,29,'#8a5c34');
    B(-20,-4,5,9,29,42,'#242c36');B(-18,-6,9,10,31,40,'#5ab4cc');B(2,16,12,22,29,30,'#d8d0b8');B(-26,-22,16,20,29,36,'#a83426'); ted=[20,14,29];}
  else if(type==="lit"){B(-31,-27,0,30,0,36,'#4a4e57');B(-27,29,2,29,8,15,'#5a3a22');B(-27,29,3,28,15,20,'#b8ad98');B(-6,29,3,29,20,23,'#7c2c28');B(-25,-10,6,24,20,26,'#e4ddc8');B(28,31,0,30,0,24,'#4a4e57'); ted=[26,34,0];}
  else if(type==="caisses"){const c=(u,v,h,t,col)=>{B(u,u+t,v,v+t,h,h+t,col);const a=nord?[P(u+3,v+t,h+3),P(u+t-3,v+t,h+t-3)]:[P(u+t,v+3,h+3),P(u+t,v+t-3,h+t-3)];ligne(a[0],a[1],'rgba(40,20,6,.55)',2);};
    c(-29,1,0,28,'#86602f');c(0,3,0,25,'#6e4e28');c(-23,3,28,20,'#96703a');B(4,12,8,16,25,36,'#3a6238'); ted=[20,31,0];}
  else if(type==="casier"){B(-24,24,1,19,0,68,'#56646c');const f=(u,h)=>P(u,19,h);for(const u of [-22,0,22])ligne(nord?f(u,3):P(24,10+u*.4,3),nord?f(u,65):P(24,10+u*.4,65),'rgba(10,16,20,.6)');
    for(let k=0;k<3;k++){ligne(P(-16,19,56-k*5),P(-6,19,56-k*5),'#1c252b',2);ligne(P(6,19,56-k*5),P(16,19,56-k*5),'#1c252b',2);} ted=[-4,10,68];}
  else if(type==="tonneaux"){const t=(u,v,h)=>{const [x,y]=P(u,v,0);disc(x,y,16,8,'rgba(0,0,0,.35)');G.fillStyle='#6e4626';G.fillRect(x-13,y-h,26,h);disc(x,y,13,7,'#6e4626');
      G.fillStyle='rgba(0,0,0,.28)';G.fillRect(x+3,y-h,10,h);G.fillStyle='#2e2e34';for(const k of [.2,.75])G.fillRect(x-13.5,y-h*k-3,27,3.5);disc(x,y-h,13,7,'#96683a');disc(x,y-h,9,4.5,'#7c5430');};
    t(-16,13,36);t(12,12,32);t(1,26,24); ted=[-24,28,0];}
  else if(type==="paille"){const botte=(u0,u1,v0,v1,h0,h1)=>{B(u0,u1,v0,v1,h0,h1,'#b89440');for(let i=0;i<26;i++){const r=Math.sin(i*91.7+u0+h0)*43758.5,a=r-Math.floor(r),r2=Math.sin(i*47.3+u1)*9631.7,c=r2-Math.floor(r2);const p=P(u0+a*(u1-u0),v0+c*(v1-v0),h1);ligne(p,[p[0]+a*14-7,p[1]+c*6-3],i%2?'#e6c868':'#8e6c28',1);}
      for(const k of [.3,.7]){const u=u0+(u1-u0)*k;ligne(P(u,v0,h1),P(u,v1,h1),'#5e4420',2);ligne(P(u,v1,h1),P(u,v1,h0),'#5e4420',2);}};
    botte(-31,0,1,22,0,19);botte(1,31,2,23,0,19);botte(-16,15,2,21,19,36);for(let i=0;i<22;i++){const r=Math.sin(i*12.9+d.cell[0])*43758.5,a=r-Math.floor(r),p=P(-34+a*68,22+((i*7)%16),0);ligne(p,[p[0]+9*a-4,p[1]+3],'#caa84c',1);} ted=[24,30,0];}
  else if(type==="etabli"){B(-28,-24,4,22,0,28,'#3a2a1a');B(24,28,4,22,0,28,'#3a2a1a');B(-28,28,6,20,8,12,'#5a3c22');B(-31,31,1,25,28,34,'#76502c');B(-30,30,0,2,34,62,'#4a3424');
    for(const [u,col] of [[-18,'#9aa0aa'],[-4,'#8a2e22'],[12,'#9aa0aa']]){ligne(P(u,3,58),P(u,3,42),'#c8a878',3);B(u-4,u+4,2,5,54,58,col);}B(10,24,8,18,34,41,'#54606a'); ted=[-12,14,12];}
  else if(type==="wagonnet"){B(-30,30,6,22,3,6,'#3c3c42');B(-24,24,3,25,10,32,'#5c544c');for(const u of [-17,17])rond(u,25,8,8,'#18181c');B(-22,22,5,23,30,32,'#2a2422');
    for(let i=0;i<9;i++)rond(-18+i*4.5,8+(i*5)%13,33+(i%3)*3,6,i%3?'#4a4038':'#c89c34'); ted=[27,28,0];}
  else if(type==="canape"){B(-31,31,1,10,8,42,'#6c3c46');B(-31,31,8,28,6,19,'#7c4650');B(-31,-23,4,29,6,30,'#86505a');B(23,31,4,29,6,30,'#86505a');B(-20,-2,10,26,19,23,'#90586a');B(2,20,10,26,19,23,'#90586a');B(-28,-25,24,28,0,6,'#2a1a14');B(25,28,24,28,0,6,'#2a1a14'); ted=[-12,18,23];}
  else if(type==="cercueil"){B(-30,30,6,26,0,6,'#4a4a52');poly([P(-28,10,18),P(-16,6,18),P(28,11,18),P(28,21,18),P(-16,26,18),P(-28,22,18)],'#5c3a26');B(-24,26,11,21,6,17,'#4a2e1e');
    ligne(P(-16,16,19),P(10,16,19),'#c8a84c',2.5);ligne(P(-9,10,19),P(-9,22,19),'#c8a84c',2.5); ted=[25,30,0];}
  else {B(-31,31,2,28,0,8,'#5c6470');B(-27,27,5,25,8,26,'#727a86');B(-30,30,3,27,26,32,'#8a929c');ligne(P(-14,15,33),P(14,15,33),'#4a525c',2);
    for(const u of [-24,22]){B(u,u+3,8,11,32,42,'#e6dcc0');const [x,y]=P(u+1.5,9.5,47);G.globalCompositeOperation='lighter';halo(x,y,11,13,'255,180,80',.7+.2*Math.sin(now*7+u));G.globalCompositeOperation='source-over';} ted=[27,31,0];}
  /* un peu de poussiere sur le dessus */
  G.fillStyle='rgba(215,200,170,.16)';for(let i=0;i<7;i++){const p=P(-22+((i*29+d.cell[0]*7)%44),4+((i*17)%18),1);G.fillRect(p[0],p[1],2,1.5);}
  if(ours){const [x,y]=P(ted[0],ted[1],ted[2]);teddy(G,x,y-7,.55);}
  if(d.c>=0&&!(z.dc>>d.c&1)){const tw=(now*.45+d.c*.5)%1; if(tw<.18){const a=Math.sin(tw/.18*Math.PI),[x,y]=P(0,14,34);G.globalCompositeOperation='lighter';halo(x,y,13*a,13*a,'255,230,140',a);G.globalCompositeOperation='source-over';}}
  if(d.h>=0&&!(z.dc>>(2+d.h)&1)){const tw=(now*.16+d.h*.37+d.cell[0]*.11)%1; if(tw<.07){const a=Math.sin(tw/.07*Math.PI),[x,y]=P(d.h?20:-20,8,9);G.globalCompositeOperation='lighter';halo(x,y,7*a,7*a,d.h?'255,200,60':'190,120,255',a);G.globalCompositeOperation='source-over';}}
}

/* le personnage en grand pour l'écran de choix (x,y = les pieds) */
/* grands portraits (4 x 2 directions), charges seulement pour le choix du personnage */
const PORTRAITS={};
/* les grands portraits prennent beaucoup de memoire : sur console on les jette au lancement de la partie */
function libererPortraits(){ for(const n in PORTRAITS){const e=PORTRAITS[n]; e.img.src=''; for(const k in e.c)e.c[k].width=e.c[k].height=0; delete PORTRAITS[n];} }
function portraitHD(s,pi){ return imageHD('portrait'+s,pi); }
function imageHD(n,pi){
  if(window.ECO)return null;   /* console : ces grandes images pèsent trop lourd, on montre le petit personnage */
  let e=PORTRAITS[n];
  if(!e){ e=PORTRAITS[n]={img:new Image(),c:{}}; e.img.src=typeof IMGD!=='undefined'?im_(n):'img/'+n+'.webp'; }
  if(!e.img.complete||!e.img.width)return null;
  if(!e.c[pi]){ const t=equipe(e.img,pi), c=document.createElement('canvas'); c.width=t.width; c.height=t.height; const g=c.getContext('2d'); g.filter='brightness(1.28) saturate(1.1)'; g.drawImage(t,0,0); e.c[pi]=c; }
  return e.c[pi];
}
function apercu(x,y,k,p,d,pi,nom){
  const t=HUE[pi], q=fille({name:nom}), s=q?SKIN_FILLE[q]:(p.skin|0)%4, big=portraitHD(s,pi);
  G.save();G.translate(x,y);G.scale(k,k);
  halo(0,-48,62,84,'190,205,255',.22); disc(0,0,26,13,'rgba(0,0,0,.45)');
  if(big){ const w=big.width/4,h=big.height/2; G.imageSmoothingEnabled=true;G.imageSmoothingQuality='high';
    G.drawImage(big,(d%4)*w,(d/4|0)*h,w,h,-65,-128,130,160);
    const P=q?Object.assign({},p,{name:nom}):p; coiffer(P,ancresDe(P).h[d*12],d,65,128,0,0,t,n=>imageHD('hd_'+n,pi)); }
  else { cell(A(fe('legs',p),t),0,d,130,160,65,128,0,0);cell(A(feuille('hero5',p.skin),t),0,d,130,160,65,128,0,0);
    coiffer(p,ancresDe(p).h[d*12],d,65,128,0,0,t); }
  G.restore();
}
