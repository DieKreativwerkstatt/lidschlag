/* Zeichenwerkstatt des Artbooks: die Bilder aus dem Spiel "Lidschlag: Volle Röhre", unverändert, dazu Logo und Nachtbild. Übersetzt wird mit Ü aus texte.js */
/* Bilder: jede Szene wird klein (256 x 192) gemalt und dann auf eine feste Palette gerastert. */
const Bilder=(()=>{
const W=256,H=192,TAU=Math.PI*2;
const PAL=['#0b0712','#170d22','#241333','#3a1c48','#5a2a5a','#83395f','#b04e5e','#d9735a','#f0a062','#fbd28a','#fff3cf',
'#08161c','#0e2a33','#14444c','#1f666a','#35908a','#67bfa6','#b4e6c6','#1a1f45','#2c3a74','#4b66a8','#86a5d6',
'#2b2730','#4a4450','#756c76','#a79ca0','#d8cdc6','#6e1424','#b3202f','#f0443c','#9fd53a','#7a4a3a'].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
const LUT=new Uint8Array(32768);
for(let i=0;i<32768;i++){
  const r=(i>>10)*8.23,g=(i>>5&31)*8.23,b=(i&31)*8.23;let best=1e9;
  PAL.forEach(([x,y,z],k)=>{const d=(r-x)**2*.9+(g-y)**2*1.4+(b-z)**2*.7;if(d<best){best=d;LUT[i]=k}});
}
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v/16-.47)*30);
function raster(ctx,w,h){
  const im=ctx.getImageData(0,0,w,h),d=im.data;
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
    const q=BAYER[(y&3)*4+(x&3)];
    let r=d[i]+q,g=d[i+1]+q,b=d[i+2]+q;
    r=r<0?0:r>255?255:r;g=g<0?0:g>255?255:g;b=b<0?0:b>255?255:b;
    const c=PAL[LUT[(r>>3)<<10|(g>>3)<<5|b>>3]];d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255;
  }
  ctx.putImageData(im,0,0);
}
const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const mix=(a,b,k)=>a+(b-a)*k,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const R=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const P=(g,c,p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
const E=(g,c,x,y,a,b=a,r=0,s=0,e=TAU)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,s,e);g.fill()};
const L=(g,c,w,p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
const lin=(g,x,y,x2,y2,...s)=>{const q=g.createLinearGradient(x,y,x2,y2);s.forEach((c,i)=>q.addColorStop(i/(s.length-1),c));return q};
const rad=(g,x,y,r,...s)=>{const q=g.createRadialGradient(x,y,0,x,y,r);s.forEach((c,i)=>q.addColorStop(i/(s.length-1),c));return q};
const glow=(g,x,y,r,c,a=1)=>{g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a;g.fillStyle=rad(g,x,y,r,c,c+'55',c+'00');g.fillRect(x-r,y-r,r*2,r*2);g.restore()};

/* ---------- Bausteine ---------- */
function himmel(g,...s){R(g,lin(g,0,0,0,H*.72,...s),0,0,W,H)}
function sterne(g,n,h){for(let i=0;i<n;i++)R(g,hash(i)>.7?'#fff3cf':'#86a5d6',hash(i+9)*W|0,hash(i+50)*h|0,1,1)}
/* Raffinerie: Türme, Tanks, Kolonnen und Rohre als Schattenriss */
function werk(g,y,seed,col,s=1,licht=1){
  for(let x=-10,i=seed;x<W+10;i++){
    const h=hash(i),w=(8+hash(i+3)*20)*s;
    if(h<.3){const t=(38+hash(i+7)*46)*s;P(g,col,[x,y,x+2*s,y-t,x+6*s,y-t,x+8*s,y]);R(g,'#b3202f',x+3*s,y-t-1,1.5,1.5)}
    else if(h<.55){const t=(10+hash(i+7)*12)*s;R(g,col,x,y-t,w,t);E(g,col,x+w/2,y-t,w/2,3*s)}
    else if(h<.8){const t=(24+hash(i+7)*34)*s;for(let k=0;k<3;k++)R(g,col,x+k*5*s,y-t+k*7*s,3.4*s,t);for(let k=6;k<t;k+=7*s)R(g,col,x-1,y-k,15*s,1)}
    else{R(g,col,x,y-14*s,w,1.5*s);R(g,col,x,y-9*s,w,1.5*s);for(let k=0;k<w;k+=6)R(g,col,x+k,y-14*s,1,14*s)}
    if(licht)for(let k=0;k<5;k++)if(hash(i*7+k)>.45)R(g,hash(i+k)>.5?'#fbd28a':'#f0a062',(x+hash(i*3+k)*w)|0,(y-3-hash(i*5+k)*26*s)|0,1,1);
    x+=w*.85;
  }
}
function rauch(g,x,y,t,c,s=1){for(let i=0;i<9;i++){const k=(i/9+t*.035)%1;g.globalAlpha=(1-k)*.35;E(g,c,x+k*70*s+Math.sin(i*2+t*.4)*4,y-k*42*s,(3+k*17)*s,(2+k*11)*s)}g.globalAlpha=1}
function wasser(g,y,h,t,c1,c2,l){R(g,lin(g,0,y,0,y+h,c1,c2),0,y,W,h);for(let i=0;i<46;i++){const yy=y+hash(i)*h,w=4+hash(i+4)*20*(yy-y+8)/h,x=(hash(i+8)*W+Math.sin(t*.7+i)*4);g.globalAlpha=.25+.35*Math.abs(Math.sin(t+i*1.7));R(g,l[i%l.length],x|0,yy|0,w,1)}g.globalAlpha=1}
function regen(g,t,n=70){g.globalAlpha=.4;for(let i=0;i<n;i++){const y=(hash(i)*H+t*(150+hash(i+2)*90))%H,x=(hash(i+5)*W*1.2-y*.18+W)%W;R(g,'#86a5d6',x|0,y|0,1,4)}g.globalAlpha=1}
/* Der Schlot mit dem Auge, in der Ferne */
function schlot(g,x,y,h,t,auf=1){
  P(g,'#170d22',[x-9,y,x-5,y-h,x+5,y-h,x+9,y]);for(let k=8;k<h;k+=13)R(g,'#5a2a5a',x-6,y-k,12,1.5);
  glow(g,x,y-h-6,34,'#f0443c',.5);E(g,'#fff3cf',x,y-h-6,10,6*auf);
  if(auf>.2){E(g,'#b3202f',x+Math.sin(t*.4)*3,y-h-6,4,4.5*auf);E(g,'#0b0712',x+Math.sin(t*.4)*3,y-h-6,1.6,3.6*auf)}
}
/* Mina, Regenjacke, Bollerwagen, Fernseher. f: Blickrichtung */
function mina(g,x,y,t,o={}){
  const b=Math.sin(t*2)*.6,geht=o.geht?Math.sin(t*8):0;
  R(g,'#170d22',x-4+geht*2,y-9,3,9);R(g,'#170d22',x+1-geht*2,y-9,3,9);
  P(g,lin(g,x-8,0,x+8,0,'#f0a062','#d9735a','#83395f'),[x-5,y-26+b,x+5,y-26+b,x+9,y-7,x-9,y-7]);
  R(g,'#fbd28a',x-1,y-24+b,1,15);
  if(o.hoch)for(const k of[-1,1])L(g,'#d9735a',3,[x+k*5,y-21+b,x+k*13,y-31+b]);else L(g,'#d9735a',3,[x+5,y-22+b,x+11,y-15+b]);
  E(g,'#d9735a',x,y-32+b,7.5,7.5);E(g,'#f0a062',x+1.5,y-31+b,5.4,5.6);
  P(g,'#241333',[x-3,y-35+b,x+7,y-35+b,x+6,y-32+b,x-2,y-32.5+b]);
  R(g,'#170d22',x+2,y-31+b,1,2);R(g,'#170d22',x+5,y-31+b,1,2);
  if(o.wagen)wagen(g,x+27,y,t,o);
}
function wagen(g,x,y,t,o={}){
  L(g,'#4a4450',1.5,[x-16,y-15,x-10,y-7]);
  glow(g,x,y-20,30,'#67bfa6',.35);
  P(g,'#7a4a3a',[x-13,y-10,x+13,y-10,x+11,y-3,x-11,y-3]);R(g,'#5a2a5a',x-13,y-10,26,1.5);
  for(const k of[-8,8]){E(g,'#170d22',x+k,y-2,3.6);E(g,'#756c76',x+k,y-2,1.4)}
  fernseher(g,x-10,y-28,20,18,t,o);
}
function fernseher(g,x,y,w,h,t,o={}){
  L(g,'#a79ca0',1,[x+w*.5,y,x+w*.2,y-h*.4]);L(g,'#a79ca0',1,[x+w*.5,y,x+w*.8,y-h*.45]);
  R(g,lin(g,x,y,x,y+h,'#b04e5e','#5a2a5a'),x,y,w,h);R(g,'#0e2a33',x+w*.1,y+h*.12,w*.62,h*.72);
  R(g,rad(g,x+w*.4,y+h*.46,w*.5,'#b4e6c6','#35908a','#14444c'),x+w*.13,y+h*.16,w*.56,h*.64);
  const l=o.lid>.5||(t%4<.12);const s=w/20;
  for(const k of[.29,.52])R(g,'#08161c',x+w*k,y+h*(l?.46:.36),1.6*s,(l?1:4)*s);
  R(g,'#08161c',x+w*.33,y+h*.66,5*s,1*s);
  E(g,'#fbd28a',x+w*.86,y+h*.3,1.2*s);E(g,'#a79ca0',x+w*.86,y+h*.55,1.2*s);
}
function pfeifen(g,y,c,n=7){for(let i=0;i<n;i++){const yy=y+i*4;L(g,c,1.4,[0,yy,W,yy])}}
function augeGross(g,x,y,r,o){ // o: blickx, blicky, lid 0 zu..1 auf, iris, puls
  E(g,rad(g,x-r*.2,y-r*.25,r*1.25,'#fff3cf','#d8cdc6','#b04e5e','#3a1c48'),x,y,r);
  g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();
  for(let i=0;i<18;i++){const a=i/18*TAU+.1;let px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;const p=[px,py];for(let k=1;k<5;k++){const q=1-k*.11;p.push(x+Math.cos(a+(hash(i*9+k)-.5)*.3)*r*q,y+Math.sin(a+(hash(i*9+k)-.5)*.3)*r*q)}L(g,'#b3202f',r>30?1:.6,p)}
  const ix=x+o.bx*r*.42,iy=y+o.by*r*.35,ir=r*.5;
  E(g,rad(g,ix,iy,ir,...o.iris),ix,iy,ir);
  for(let i=0;i<24;i++){const a=i/24*TAU+o.t*.12;L(g,o.iris[2],1,[ix+Math.cos(a)*ir*.42,iy+Math.sin(a)*ir*.42,ix+Math.cos(a)*ir*.9,iy+Math.sin(a)*ir*.9])}
  const pr=ir*(.42+.06*Math.sin(o.t*2.2))*(o.pup||1);E(g,'#0b0712',ix,iy,pr*.8,pr*1.1);
  E(g,'#fff3cf',ix-ir*.35,iy-ir*.4,r*.09);
  const k=1-o.lid;
  if(k>0){ // Lider aus Blech
    const c1=lin(g,0,y-r,0,y+r,'#4a4450','#83395f','#241333');
    g.fillStyle=c1;g.beginPath();g.moveTo(x-r*1.1,y-r*1.1);g.lineTo(x+r*1.1,y-r*1.1);g.lineTo(x+r*1.1,y-r*(1-k));g.quadraticCurveTo(x,y-r*(1-k)*1.5+k*r*.5,x-r*1.1,y-r*(1-k));g.fill();
    g.beginPath();g.moveTo(x-r*1.1,y+r*1.1);g.lineTo(x+r*1.1,y+r*1.1);g.lineTo(x+r*1.1,y+r*(1-k));g.quadraticCurveTo(x,y+r*(1-k)*1.5+k*r*.5,x-r*1.1,y+r*(1-k));g.fill();
  }
  g.restore();
}

/* ---------- Szenen ---------- */
const S={};
S.titel={bg(g){himmel(g,'#0b0712','#241333','#5a2a5a','#b04e5e','#f0a062');sterne(g,50,70);glow(g,190,128,80,'#d9735a',.6);werk(g,132,40,'#5a2a5a',.8,0);werk(g,140,11,'#241333',1)},
 fg(g,t,p){rauch(g,60,86,t,'#83395f');rauch(g,205,92,t+9,'#83395f');
  schlot(g,128,142,66,t,p.lid>.5?0:1);
  wasser(g,140,52,t,'#5a2a5a','#0b0712',['#f0a062','#d9735a','#f0443c','#fbd28a']);
  P(g,'#0b0712',[0,178,60,172,130,180,200,174,256,180,256,192,0,192]);mina(g,66,178,t,{wagen:1,lid:p.lid})}};
S.halde={bg(g){himmel(g,'#0b0712','#1a1f45','#5a2a5a','#b04e5e');sterne(g,60,80);werk(g,118,77,'#3a1c48',.9);
  P(g,lin(g,0,95,0,192,'#4a4450','#170d22'),[0,140,30,118,58,126,92,104,128,112,150,98,190,112,222,104,256,122,256,192,0,192]);
  for(let i=0;i<120;i++){const x=hash(i)*W,y=125+hash(i+7)*60,s=3+hash(i+3)*10,c=['#2b2730','#4a4450','#5a2a5a','#7a4a3a','#0e2a33','#756c76'][i%6];
    g.save();g.translate(x,y);g.rotate(hash(i+20)*3);if(i%5==0){L(g,c,2,[-s,0,0,-s/2,s,0])}else if(i%7==0){E(g,c,0,0,s*.7);E(g,'#170d22',0,0,s*.35)}else{R(g,c,-s/2,-s/2,s,s*.7);R(g,'#ffffff18',-s/2,-s/2,s,1)}g.restore()}},
 fg(g,t,p){rauch(g,40,70,t,'#5a2a5a');schlot(g,216,112,60,t);
  glow(g,142,118,70,'#67bfa6',p.an?.55+.1*Math.sin(t*9):.05);
  if(p.an)fernseher(g,112,86,60,50,t,p);else{fernseher(g,112,86,60,50,2,p);R(g,'#08161c',119,94,34,32)}
  P(g,'#170d22',[96,140,120,132,170,135,196,142,186,150,100,150]);
  if(p.mina)mina(g,64,160,t);
  R(g,lin(g,0,160,0,192,'#0b071200','#0b0712'),0,150,W,42)}};
S.tor={bg(g){himmel(g,'#0e2a33','#14444c','#5a2a5a','#d9735a');werk(g,100,23,'#0e2a33',1.1);
  R(g,lin(g,0,100,0,192,'#3a1c48','#0b0712'),0,100,W,92);
  for(let x=0;x<W;x+=9){L(g,'#4a4450',1,[x,40,x,150]);}for(let y=48;y<150;y+=10)L(g,'#4a4450',.6,[0,y,W,y]);
  for(let x=0;x<W;x+=12){L(g,'#a79ca0',1,[x,40,x+6,33,x+12,40])}
  R(g,'#2b2730',0,38,14,154);R(g,'#2b2730',242,38,14,154)},
 fg(g,t,p){const a=p.hp,y=Math.sin(t*2)*1.5+(1-a)*16+p.hit*4,x=128+(p.hit?(p.ruhe?0:1)*Math.sin(t*40)*p.hit*3:0),au=p.talk*8+a*3;
  glow(g,128,100,120,'#f0443c',.12+a*.12);
  E(g,lin(g,0,100,0,192,'#4a4450','#170d22'),x,178,78,62);E(g,'#2b2730',x-46,186,22,30);E(g,'#2b2730',x+46,186,22,30);
  for(let i=0;i<13;i++){const k=i/12*Math.PI;E(g,i%2?'#a79ca0':'#756c76',x-Math.cos(k)*50,y+138+Math.sin(k)*16,5,3.4,k)}
  // Hundemarke: BUSTER
  const mx=Math.round(x)-14,my=Math.round(y)+157;L(g,'#a79ca0',1.4,[mx+14,my-3,mx+14,my]);R(g,'#0b0712',mx-1,my-1,31,11);R(g,'#fbd28a',mx,my,29,9);R(g,'#f0a062',mx,my+8,29,1);[27566,23407,31183,29842,31143,27565].forEach((b,i)=>{for(let k=0;k<15;k++)if(b>>14-k&1)R(g,'#241333',mx+3+i*4+k%3,my+2+(k/3|0),1,1)});
  // Ohren
  const o=(1-a)*20;P(g,'#4a4450',[x-44,y+70,x-52-o*.8,y+26+o*1.6,x-18,y+54]);P(g,'#4a4450',[x+44,y+70,x+52+o*.8,y+26+o*1.6,x+18,y+54]);
  P(g,'#83395f',[x-40,y+66,x-46-o*.7,y+36+o*1.4,x-24,y+56]);P(g,'#83395f',[x+40,y+66,x+46+o*.7,y+36+o*1.4,x+24,y+56]);
  // Unterkiefer
  P(g,lin(g,0,y+110,0,y+146,'#5a2a5a','#170d22'),[x-26,y+108,x+26,y+108,x+18,y+130+au,x-18,y+130+au]);
  P(g,'#6e1424',[x-20,y+108,x+20,y+108,x+14,y+122+au,x-14,y+122+au]);
  if(a>.25)for(let i=0;i<6;i++)P(g,'#fff3cf',[x-15+i*5,y+123+au,x-12+i*5,y+123+au,x-13.5+i*5,y+116+au]);
  // Schädel
  P(g,lin(g,x-46,y+50,x+46,y+120,'#a79ca0','#756c76','#4a4450','#2b2730'),[x-40,y+62,x-20,y+48,x+20,y+48,x+40,y+62,x+44,y+86,x+27,y+100,x+22,y+118,x-22,y+118,x-27,y+100,x-44,y+86]);
  P(g,'#d8cdc6',[x-9,y+50,x+9,y+50,x+12,y+100,x-12,y+100]);P(g,'#a79ca0',[x+1,y+50,x+9,y+50,x+12,y+100,x+1,y+100]);
  P(g,'#7a4a3a',[x-40,y+64,x-24,y+54,x-22,y+66,x-38,y+78]);L(g,'#170d22',1,[x-30,y+100,x-22,y+88,x-26,y+72]);L(g,'#170d22',1,[x+30,y+98,x+22,y+88]);
  for(const [i,j] of[[-34,82],[-18,54],[18,54],[34,82],[-20,112],[20,112]])E(g,'#170d22',x+i,y+j,1.4);
  E(g,'#170d22',x,y+103,11,7);E(g,'#756c76',x-3,y+100,3,1.5);
  for(let i=0;i<7;i++)if(a>.25)P(g,'#fff3cf',[x-20+i*6,y+117,x-15+i*6,y+117,x-17.5+i*6,y+126-(i%2)*4]);
  // Augen
  const c=a>.3?'#f0443c':'#fbd28a';
  for(const s of[-1,1]){glow(g,x+s*24,y+78,26,c,.7);E(g,'#170d22',x+s*24,y+78,11,8);E(g,c,x+s*24,y+78,8,a>.3?5:7);E(g,a>.3?'#fff3cf':'#170d22',x+s*24+p.steer*3,y+78,a>.3?2:4);
   P(g,'#4a4450',[x+s*10,y+66+a*8,x+s*38,y+66-a*3,x+s*38,y+60,x+s*10,y+60])}
 }};
S.bruecke={bg(g){himmel(g,'#1a1f45','#2c3a74','#83395f','#f0a062');werk(g,110,60,'#241333',.9);
  wasser(g,110,82,1,'#5a2a5a','#0b0712',['#d9735a','#f0a062','#86a5d6']);
  for(let i=0;i<5;i++)L(g,'#241333',4,[i*64-20,150,i*64+12,46,i*64+44,150]);R(g,'#170d22',0,44,W,6);R(g,'#170d22',0,150,W,42);
  // Häuschen
  R(g,lin(g,40,0,216,0,'#14444c','#1f666a','#0e2a33'),44,22,168,170);P(g,'#0e2a33',[34,26,128,4,222,26]);R(g,'#35908a',44,26,168,3);
  R(g,'#08161c',58,42,140,112);R(g,rad(g,128,60,96,'#fbd28a','#f0a062','#83395f'),62,46,132,104);
  for(let i=0;i<5;i++){R(g,'#83395f',66+i*7,56+(i%3)*2,5,20);}R(g,'#5a2a5a',64,77,42,2);
  R(g,'#fff3cf',160,54,24,18);for(let i=0;i<4;i++)R(g,'#a79ca0',163,57+i*4,17-(i%2)*6,1)},
 fg(g,t,p){const a=p.hp,x=128+Math.sin(t*.8)*1.5,y=Math.sin(t*1.4)+p.hit*3;
  P(g,lin(g,0,118,0,160,'#83395f','#3a1c48'),[x-52,152,x-40,126+y,x-14,116+y,x+14,116+y,x+40,126+y,x+52,152]);
  for(let i=0;i<13;i++)E(g,i%2?'#d8cdc6':'#a79ca0',x-36+i*6,125+y-Math.sin(i/12*Math.PI)*7+Math.sin(i*3)*2,6,5);
  R(g,'#d9735a',x-7,106+y,14,14);
  E(g,lin(g,x-22,0,x+22,0,'#fbd28a','#f0a062','#b04e5e'),x,90+y,20,25);
  // Turmfrisur
  E(g,'#b3202f',x,66+y,25,15);E(g,'#b3202f',x,54+y,21,14);E(g,'#d9735a',x-3,47+y,14,7);E(g,'#b3202f',x-21,80+y,6,14);E(g,'#b3202f',x+21,80+y,6,14);
  for(let i=0;i<4;i++)L(g,'#6e1424',1,[x-20+i,56+i*6+y,x,60+i*6+y,x+20-i,55+i*6+y]);
  // Brille
  for(const s of[-1,1]){P(g,'#14444c',[x+s*2,84+y,x+s*19,79+y,x+s*17,95+y,x+s*6,96+y]);P(g,'#b4e6c6',[x+s*4,86+y,x+s*16,82+y,x+s*15,93+y,x+s*7,94+y]);
   E(g,'#0b0712',x+s*10+p.steer*2,89+y,2,a>.4?2.2:3);L(g,'#6e1424',2,[x+s*4,80+y-(1-a)*3,x+s*16,75+y+(1-a)*3]);E(g,'#d9735a',x+s*13,101+y,4,2.5)}
  if(p.weg)for(const s of[-1,1]){P(g,'#f0a062',[x+s*4,86+y,x+s*16,82+y,x+s*15,93+y,x+s*7,94+y]);L(g,'#6e1424',1.4,[x+s*5,92+y,x+s*15,91+y])}
  P(g,'#d9735a',[x,90+y,x-3,101+y,x+3,101+y]);
  const m=mix(-3,5,1-a);g.strokeStyle='#b3202f';g.lineWidth=3;g.beginPath();g.moveTo(x-9,107+y);g.quadraticCurveTo(x,107+m+y,x+9,107+y);g.stroke();if(p.talk>.2)E(g,'#6e1424',x,108+m*.4+y,5,p.talk*4);
  R(g,'#ffffff14',62,46,20,104);R(g,'#ffffff10',90,46,6,104);
  R(g,lin(g,0,150,0,170,'#a79ca0','#4a4450'),50,150,156,12);
  R(g,'#fbd28a',92,154,72,20);R(g,'#170d22',94,156,68,16);g.fillStyle='#fbd28a';g.font='bold 13px monospace';g.textAlign='center';{const z=Ü('ZOLL');let n=13;while(g.measureText(z).width>64&&n>7)g.font=`bold ${--n}px monospace`;g.fillText(z,128,169)}
  regen(g,t,50)}};
S.laterne={bg(g){himmel(g,'#08161c','#0e2a33','#14444c','#1f666a');
  for(let i=0;i<7;i++){const x=i*40-10,h=60+hash(i+3)*50;R(g,i%2?'#0e2a33':'#08161c',x,150-h,38,h);for(let k=0;k<12;k++)if(hash(i*13+k)>.72)R(g,'#fbd28a',x+5+(k%3)*11,150-h+8+(k/3|0)*14,5,7)}
  R(g,lin(g,0,148,0,192,'#14444c','#08161c'),0,148,W,44);for(let i=0;i<30;i++)R(g,'#0e2a33',hash(i)*W,152+hash(i+4)*40,14,1)},
 fg(g,t,p){const a=p.hp,x=128+Math.sin(t*.5)*5+(p.ruhe?0:p.hit)*Math.sin(t*50)*3,y=74+Math.sin(t*.8)*2;
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.32+.1*a;g.fillStyle=lin(g,0,y,0,192,'#fbd28a','#f0a06200');g.beginPath();g.moveTo(x-26,y+10);g.lineTo(x+26,y+10);g.lineTo(x+112,192);g.lineTo(x-112,192);g.fill();g.restore();
  L(g,'#170d22',9,[226,192,226,60,214,30,186,18,150,20,x+8,y-34]);L(g,'#4a4450',2,[223,192,223,60,212,33,186,21]);
  P(g,lin(g,x-50,0,x+50,0,'#756c76','#4a4450','#170d22'),[x-20,y-38,x+20,y-38,x+50,y-6,x+50,y+4,x-50,y+4,x-50,y-6]);
  R(g,'#a79ca0',x-50,y-6,100,2);E(g,'#170d22',x,y+6,50,47);E(g,'#756c76',x,y+6,47,44);E(g,'#2b2730',x,y+7,45,42);
  augeGross(g,x,y+8,40,{bx:p.steer*.6+Math.sin(t*.7)*.12,by:.35,lid:p.augelid??clamp(.55+a*.45+Math.sin(t*3)*.03),t,iris:['#fff3cf','#fbd28a','#d9735a','#6e1424']});
  if(a<.7)L(g,'#0b0712',1,[x-22,y-8,x-12,y+2,x-16,y+12]);if(a<.4)L(g,'#0b0712',1,[x+26,y-6,x+14,y+4,x+20,y+18,x+10,y+26]);
  if(a<.8){const k=(t*.5)%1;E(g,'#0b0712',x-14,y+40+k*60,2,3.5)}
  for(let i=0;i<9;i++){const q=t*(1+hash(i))+i*3,mx=x+Math.cos(q)*(52+hash(i)*30),my=y+10+Math.sin(q*1.4)*36,f=Math.abs(Math.sin(t*14+i))*4;P(g,'#d8cdc6',[mx,my,mx-f,my-3,mx-f,my+2]);P(g,'#a79ca0',[mx,my,mx+f,my-3,mx+f,my+2])}
 }};
S.sender={bg(g){R(g,lin(g,0,0,0,192,'#3a1c48','#170d22'),0,0,W,H);
  for(let x=0;x<W;x+=16){R(g,lin(g,x,0,x+16,0,'#6e1424','#b3202f','#6e1424','#241333'),x,0,16,150)}
  for(let i=0;i<8;i++)E(g,'#b04e5e',i*36+2,0,22,14);R(g,'#241333',0,150,W,42);for(let x=-40;x<W+40;x+=22)L(g,'#3a1c48',1,[x,192,128+(x-128)*.7,150]);
  R(g,'#170d22',98,10,60,20);g.fillStyle='#f0443c';g.font='bold 12px monospace';g.textAlign='center';g.fillText('ON AIR',128,24)},
 fg(g,t,p){const a=p.hp,w=Math.sin(t*3)*3,x=128+w,y=Math.abs(Math.sin(t*3))*3+p.hit*5;
  glow(g,128,90,130,'#f0a062',.25);glow(g,128,20,36,'#f0443c',.4+.2*Math.sin(t*4));
  P(g,lin(g,x-50,0,x+50,0,'#1f666a','#14444c','#08161c'),[x-54,192,x-42,136+y,x-14,126+y,x+14,126+y,x+42,136+y,x+54,192]);
  for(let i=0;i<8;i++)R(g,'#35908a',x-46+i*12,140+y,1,52);
  P(g,'#fff3cf',[x-14,126+y,x+14,126+y,x,160+y]);P(g,'#fbd28a',[x,133+y,x-15,126+y,x-15,141+y]);P(g,'#fbd28a',[x,133+y,x+15,126+y,x+15,141+y]);E(g,'#d9735a',x,133+y,3.5);
  // Radiokopf
  g.save();g.translate(x,82+y);g.rotate(Math.sin(t*2.2)*.07+(1-a)*.16);
  L(g,'#d8cdc6',1.5,[30,-34,56,-66]);E(g,'#f0443c',56,-66,2.5);
  R(g,lin(g,0,-36,0,44,'#d9735a','#b04e5e','#5a2a5a'),-50,-36,100,78);R(g,'#fbd28a',-50,-36,100,2);R(g,'#241333',-45,-31,90,68);
  R(g,'#fbd28a',-38,-28,76,8);for(let i=0;i<13;i++)R(g,'#5a2a5a',-35+i*6,-27,1,i%3?3:6);R(g,'#f0443c',-34+(t*9%66),-28,2,8);
  for(const s of[-1,1]){E(g,rad(g,s*22-3,-8,14,'#fff3cf','#d8cdc6','#756c76'),s*22,-5,13);const q=t*2*s*a+p.steer;E(g,'#170d22',s*22,-5,8);L(g,'#f0443c',2,[s*22,-5,s*22+Math.cos(q)*7,-5+Math.sin(q)*7])}
  g.fillStyle='#fff3cf';g.beginPath();const j=8+p.talk*12;g.moveTo(-36,12);g.quadraticCurveTo(0,16+(a-.5)*10,36,12);g.quadraticCurveTo(28,20+j*a+6,0,20+j*a+6);g.quadraticCurveTo(-28,20+j*a+6,-36,12);g.fill();
  for(let i=0;i<11;i++)R(g,'#241333',-31+i*6,10,1,34);L(g,'#241333',1,[-36,20,36,20]);
  if(a<.5){L(g,'#0b0712',1,[-48,-34,-30,-22,-36,-8]);}g.restore();
  if(a<.6)for(let i=0;i<5;i++){const k=(t*.8+i/5)%1;g.globalAlpha=1-k;E(g,'#a79ca0',x+20+i*5+k*14,42-k*36,3+k*6);g.globalAlpha=1}
 }};
S.kueche={bg(g){R(g,lin(g,0,0,0,150,'#3a1c48','#5a2a5a','#7a4a3a'),0,0,W,150);for(let x=6;x<W;x+=18)for(let y=6;y<130;y+=18)E(g,'#83395f',x+(y/18%2)*9,y,1.6);
  R(g,'#241333',18,22,74,70);R(g,lin(g,0,26,0,88,'#1a1f45','#83395f','#f0a062'),22,26,66,62);g.save();g.beginPath();g.rect(22,26,66,62);g.clip();g.translate(10,-32);werk(g,120,77,'#241333',.6);g.restore();
  R(g,'#241333',54,26,2,62);R(g,'#241333',22,54,66,2);P(g,'#d9735a',[14,18,40,18,26,60,16,96]);P(g,'#d9735a',[96,18,70,18,84,60,94,96]);
  R(g,'#241333',176,34,66,4);for(let i=0;i<5;i++){R(g,['#35908a','#fbd28a','#b04e5e','#86a5d6','#d8cdc6'][i],180+i*12,34-10-(i%2)*4,8,10+(i%2)*4)}
  R(g,'#241333',196,52,30,36);R(g,'#fbd28a',198,54,26,32);E(g,'#7a4a3a',206,68,5,6);E(g,'#d9735a',216,73,4,4.5);R(g,'#83395f',201,75,10,11);R(g,'#f0a062',212,78,8,8)},
 fg(g,t,p){const a=p.hp,x=128,y=Math.sin(t*1.1)*1.2;
  glow(g,128,30,120,'#f0a062',.42);L(g,'#170d22',1.5,[128,0,128,16]);P(g,'#35908a',[114,28,142,28,134,14,122,14]);E(g,'#fff3cf',128,29,6,3);
  P(g,lin(g,0,110,0,170,'#35908a','#14444c'),[x-48,170,x-38,126+y,x-14,112+y,x+14,112+y,x+38,126+y,x+48,170]);
  P(g,'#d8cdc6',[x-24,118+y,x,150+y,x+24,118+y,x+30,128+y,x,166+y,x-30,128+y]);for(let i=0;i<9;i++)E(g,'#a79ca0',x-28+i*7,130+y+(4-Math.abs(4-i))*7,1.2);
  R(g,'#d9735a',x-7,102+y,14,13);
  E(g,'#a79ca0',x,60+y,11,9);E(g,'#d8cdc6',x-2,58+y,8,6);E(g,'#a79ca0',x,80+y,25,23);
  E(g,lin(g,x-20,60,x+20,110,'#fbd28a','#f0a062','#d9735a'),x,88+y,19,22);
  P(g,'#d8cdc6',[x-20,84+y,x-14,68+y,x,64+y,x+14,68+y,x+20,84+y,x+8,73+y,x-8,73+y]);
  for(const s of[-1,1]){const zu=p.want==='zu'&&p.prog>.05;
   E(g,'#d9735a',x+s*8,86+y,6,4.5);if(zu)L(g,'#7a4a3a',1.4,[x+s*4,87+y,x+s*8,89+y,x+s*12,87+y]);else{E(g,'#fff3cf',x+s*8,86+y,5,3.4);g.globalAlpha=1-a;E(g,'#14444c',x+s*8+p.steer,86+y,2.6);E(g,'#0b0712',x+s*8+p.steer,86+y,1.3);g.globalAlpha=1}
   L(g,'#a79ca0',1.6,[x+s*4,79+y,x+s*12,79+y+a*1.5]);L(g,'#d9735a',1,[x+s*12,93+y,x+s*15,97+y]);L(g,'#d9735a',1,[x+s*7,96+y,x+s*10,102+y])}
  P(g,'#d9735a',[x,86+y,x-3,96+y,x+3,96+y]);const m=mix(-1,5,1-a);g.strokeStyle='#b04e5e';g.lineWidth=2;g.beginPath();g.moveTo(x-7,102+y);g.quadraticCurveTo(x,102+m+y,x+7,102+y);g.stroke();if(p.talk>.3)E(g,'#6e1424',x,103+m*.4+y,3,p.talk*2.6);
  R(g,lin(g,0,158,0,192,'#7a4a3a','#241333'),0,158,W,34);R(g,'#d9735a',0,158,W,2);
  E(g,'#d8cdc6',176,162,13,3);R(g,'#86a5d6',167,146,18,15);E(g,'#86a5d6',186,153,4,5);E(g,'#7a4a3a',176,146,9,2);
  for(let i=0;i<5;i++){const k=(t*.25+i/5)%1;g.globalAlpha=.4*(1-k);E(g,'#fff3cf',176+Math.sin(k*7+i)*5,142-k*36,3+k*4)}g.globalAlpha=1;
  fernseher(g,40,126,44,36,t,p)}};
S.treppe={bg(g){R(g,rad(g,128,60,150,'#83395f','#3a1c48','#0b0712'),0,0,W,H);
  for(let i=0;i<13;i++){const r=26+i*i*1.5+i*5;g.strokeStyle=i%2?'#241333':'#5a2a5a';g.lineWidth=2+i*.7;g.beginPath();g.ellipse(128,60+i*4,r,r*.62,0,0,TAU);g.stroke()}
  for(let i=0;i<34;i++){const a=i*.42,r=24+i*4.6,x=128+Math.cos(a)*r,y=60+i*2.6+Math.sin(a)*r*.6;P(g,i%2?'#4a4450':'#756c76',[x,y,x+8+i*.5,y-2,x+9+i*.6,y+2+i*.1,x+1,y+4+i*.1])}},
 fg(g,t,p){glow(g,128,58,56,'#f0443c',.8);E(g,'#fff3cf',128,58,13,8);E(g,'#b3202f',128+p.steer*3,58,5.5);E(g,'#0b0712',128+p.steer*3,58,2);
  const n=30+p.hp*90,cx=p.welle?128+p.welle*(100-(p.ring||0)*70):128+p.steer*70;
  for(let i=0;i<n;i++){const q=t*(.8+hash(i)*.9)+i*2.4,r=14+hash(i+6)*56,s=1+hash(i+2)*2.6,x=cx+Math.cos(q)*r*1.25-p.steer*hash(i)*40,y=104+Math.sin(q*1.27)*r*.8,f=(1.5+Math.abs(Math.sin(t*13+i))*4)*s/1.6,c=['#d8cdc6','#a79ca0','#fbd28a','#756c76'][i%4];
   P(g,c,[x,y,x-f,y-2.4*s,x-f*.8,y+1.6*s]);P(g,c,[x,y,x+f,y-2.4*s,x+f*.8,y+1.6*s]);R(g,'#170d22',x-.5,y-s,1,s*2)}
  }};
S.auge={bg(g){himmel(g,'#0b0712','#241333','#6e1424','#b3202f','#d9735a');
  for(let i=0;i<26;i++){g.globalAlpha=.5;E(g,i%2?'#3a1c48':'#170d22',hash(i)*W,hash(i+3)*52,30+hash(i+7)*34,6+hash(i+1)*9)}g.globalAlpha=1;
  werk(g,192,31,'#170d22',1.1);
  P(g,lin(g,78,0,178,0,'#756c76','#4a4450','#170d22'),[80,192,88,140,168,140,176,192]);for(let i=0;i<4;i++)R(g,i%2?'#b3202f':'#d8cdc6',86-i*2,146+i*12,84+i*4,6);
  R(g,'#2b2730',80,134,96,9);for(let i=0;i<9;i++)R(g,'#170d22',84+i*11,122,2,13)},
 fg(g,t,p){const x=128+(p.ruhe?0:p.hit)*Math.sin(t*45)*4,y=76+Math.sin(t*.7)*3,a=p.hp;
  glow(g,x,y,128,a>.02?'#f0443c':'#fbd28a',.45);
  for(let i=0;i<8;i++){const s=i%2?1:-1,q=i*.5;g.strokeStyle=i%3?'#4a4450':'#83395f';g.lineWidth=5-i*.3;g.beginPath();g.moveTo(128+s*(12+i*4),140);g.bezierCurveTo(128+s*(70+i*8),150-i*9,x+s*(88-i*3),y+34-q*20,x+s*56,y+20-i*7);g.stroke()}
  E(g,'#170d22',x,y,66,64);for(let i=0;i<16;i++){const q=i/16*TAU;E(g,'#756c76',x+Math.cos(q)*63,y+Math.sin(q)*61,2.2)}
  augeGross(g,x,y,58,{bx:p.steer*.7+Math.sin(t*.9)*.18,by:.12+Math.cos(t*.6)*.1,lid:p.augelid??1,t,pup:p.angst?.5:1,iris:p.gut?['#fff3cf','#b4e6c6','#35908a','#14444c']:['#fbd28a','#f0443c','#6e1424','#241333']});
  if(p.bruch){for(let i=0;i<11;i++){const q=i/11*TAU+.3;L(g,'#fff3cf',1.6,[x,y,x+Math.cos(q)*24,y+Math.sin(q+.2)*24,x+Math.cos(q+.2)*58,y+Math.sin(q)*56])}}
  if(p.traene){const k=(t*.35)%1;E(g,'#86a5d6',x-20,y+44+k*70,3.5,6);E(g,'#fff3cf',x-21,y+42+k*70,1,2)}
  mina(g,40,190,t,{wagen:1,lid:p.lid});rauch(g,200,96,t,'#5a2a5a',.8)}};
S.dunkel={bg(g){R(g,'#0b0712',0,0,W,H)},fg(g,t,p){const r=20+(p.prog||0)*90;glow(g,128,96,r*(1+.08*Math.sin(t*2)),'#83395f',.8);glow(g,128,96,r*.4,'#f0a062',.6);
  for(let i=0;i<40*(p.prog||0);i++){const q=i*2.4+t*.2,d=30+hash(i)*80;R(g,'#fbd28a',128+Math.cos(q)*d*1.3|0,96+Math.sin(q)*d*.9|0,1,1)}}};
S.morgen={bg(g){himmel(g,'#4b66a8','#86a5d6','#fbd28a','#fff3cf');E(g,'#fff3cf',150,112,20);glow(g,150,112,100,'#fbd28a',.7);werk(g,122,11,'#83395f',.9,0);P(g,'#5a2a5a',[62,126,66,58,76,58,80,126]);},
 fg(g,t,p){if(!p.bruch){E(g,'#d8cdc6',71,52,10,8);L(g,'#5a2a5a',1.5,[62,53,71,57,80,53])}else for(let i=0;i<30;i++){const k=(t*.12+hash(i))%1;R(g,'#fff3cf',hash(i+4)*W|0,k*120|0,1.5,1.5)}
  wasser(g,122,70,t,'#d9735a','#1f666a',['#fff3cf','#fbd28a','#b4e6c6']);
  for(let i=0;i<7;i++){const x=(hash(i)*W+t*9)%(W+20)-10,y=24+hash(i+3)*40,f=Math.sin(t*6+i)*3;L(g,'#3a1c48',1,[x-5,y-f,x,y,x+5,y-f])}
  P(g,'#241333',[0,168,70,160,150,164,256,158,256,192,0,192]);
  mina(g,92,168,t);
  P(g,'#35908a',[62,168,65,142,74,142,79,168]);E(g,'#d8cdc6',70,136,6,6);E(g,'#f0a062',72,137,4,4.6);L(g,'#35908a',3,[76,148,88,152]);
  wagen(g,136,168,t,p)}};

/* Rost, klein und brav. Der große ist S.tor */
function hund(g,x,y,t){P(g,'#4a4450',[x-9,y,x-10,y-12,x-3,y-18,x+6,y-16,x+9,y]);P(g,'#756c76',[x-2,y-14,x-4,y-28,x+3,y-25,x+10,y-28,x+10,y-18,x+17,y-15,x+16,y-11,x+4,y-10]);
  P(g,'#83395f',[x-4,y-27,x-3,y-34,x+2,y-26]);P(g,'#83395f',[x+6,y-26,x+10,y-33,x+11,y-26]);R(g,'#f0443c',x+4,y-22,2.4,2.4);R(g,'#fff3cf',x+10,y-12,1.5,2);R(g,'#fff3cf',x+13,y-12,1.5,2);L(g,'#756c76',2,[x-9,y-4,x-16,y-9+Math.sin(t*9)*4]);R(g,'#a79ca0',x-3,y-11,10,2)}
/* Fernseher mit dem Pixelgesicht des Spielers */
function selbst(g,x,y,w,h,f,t,spiegel){
  L(g,'#a79ca0',w/40,[x+w*.5,y,x+w*.28,y-h*.34]);L(g,'#a79ca0',w/40,[x+w*.5,y,x+w*.74,y-h*.38]);R(g,lin(g,x,y,x,y+h,'#b04e5e','#5a2a5a'),x,y,w,h);
  const X=x+w*(spiegel?.24:.06),q=w*.7;R(g,'#170d22',X-1,y+h*.09-1,q+2,h*.8+2);for(let i=0;i<3;i++)E(g,'#fbd28a',x+w*(spiegel?.12:.88),y+h*(.25+i*.2),w*.035);
  g.save();g.beginPath();g.rect(X,y+h*.09,q,h*.8);g.clip();g.translate(X,y+h*.09);gesicht(g,q,h*.8,f,t,100,false,true);g.restore()}
/* Das Foto am Ende */
S.foto={bg(g){S.morgen.bg(g);wasserRuhig(g);P(g,'#241333',[0,160,80,150,170,154,256,148,256,192,0,192])},
 fg(g,t,p){g.save();const da=!!p.foto;if(da){R(g,'#241333',0,0,W,H);glow(g,128,90,150,'#f0a062',.4);g.translate(128,92);g.rotate(-.03);g.scale(.74,.74);g.translate(-128,-96);R(g,'#170d22',14,8,236,190);R(g,'#fff3cf',10,4,236,190);g.beginPath();g.rect(18,12,220,152);g.clip();S.morgen.bg(g);wasserRuhig(g);P(g,'#241333',[0,160,80,150,170,154,256,148,256,192,0,192])}
  const q=da?.5:t; // auf dem Foto steht alles still
  g.translate(128,166);g.scale(.82,.82);g.translate(-136,-166);
  g.save();g.translate(52,164);g.scale(1.9,1.9);P(g,'#35908a',[-9,0,-6,-26,6,-26,9,0]);E(g,'#d8cdc6',0,-33,8,7.5);E(g,'#d8cdc6',0,-41,4,3);E(g,'#f0a062',1,-31,5.4,5.6);R(g,'#170d22',-1.5,-32,1.2,1.6);R(g,'#170d22',3,-32,1.2,1.6);L(g,'#b04e5e',1,[-1,-28,1,-27.2,3,-28]);P(g,'#d8cdc6',[-5,-26,0,-20,5,-26]);L(g,'#35908a',3,[6,-22,12,-15]);g.restore();
  g.save();g.translate(92,166);g.scale(1.6,1.6);mina(g,0,0,q);g.restore();
  g.save();g.translate(158,166);g.scale(1.5,1.5);P(g,'#7a4a3a',[-22,-12,22,-12,19,-3,-19,-3]);R(g,'#5a2a5a',-22,-12,44,2);for(const k of[-14,14]){E(g,'#170d22',k,-2,4.6);E(g,'#756c76',k,-2,1.8)}g.restore();
  selbst(g,129,96,58,52,p.foto||p.F||LEER,q);
  g.save();g.translate(214,166);g.scale(1.5,1.5);hund(g,0,0,q);g.restore();g.restore();
  if(p.blitz>0){g.globalAlpha=Math.min(1,p.blitz)*(p.ruhe?.35:1);R(g,'#fff3cf',0,0,W,H);g.globalAlpha=1}}};
function wasserRuhig(g){R(g,lin(g,0,122,0,192,'#d9735a','#1f666a'),0,122,W,70);for(let i=0;i<30;i++)R(g,'#fbd28a',100+hash(i)*100,124+hash(i+5)*30,4+hash(i+2)*10,1)}
const LEER={boese:0,freundlich:0,staunen:0,mund:0,spuck:0,lidL:0,lidR:0,steer:0};
/* Der Spiegel im Flur */
S.spiegel={bg(g){R(g,lin(g,0,0,0,160,'#241333','#5a2a5a','#3a1c48'),0,0,W,160);for(let x=4;x<W;x+=22){R(g,'#3a1c48',x,0,9,160);for(let y=10;y<150;y+=24)E(g,'#83395f',x+4.5,y+(x%4)*3,1.8)}
  R(g,lin(g,0,158,0,192,'#7a4a3a','#241333'),0,158,W,34);R(g,'#d9735a',0,157,W,2);
  R(g,'#170d22',58,2,140,158);R(g,lin(g,58,0,198,160,'#fbd28a','#d9735a','#7a4a3a','#f0a062'),62,4,132,152);R(g,'#5a2a5a',70,12,116,136);for(let i=0;i<12;i++)for(const y of[8,152])E(g,'#fff3cf',68+i*11,y,1.8);for(let i=0;i<12;i++)for(const x of[66,190])E(g,'#fff3cf',x,14+i*12,1.8);
  R(g,lin(g,72,14,184,146,'#4b66a8','#1a1f45','#2c3a74'),72,14,112,132)},
 fg(g,t,p){g.save();g.beginPath();g.rect(72,14,112,132);g.clip();if(p.glanz)glow(g,128,84,90,'#fbd28a',.55*Math.min(1,p.glanz));const f=p.F||LEER;
  selbst(g,86,58,84,74,{...f,steer:f.steer},t,true);R(g,'#7a4a3a',80,132,96,14);R(g,'#5a2a5a',80,132,96,2);
  g.globalAlpha=.16;P(g,'#fff3cf',[72,60,118,14,134,14,72,76]);P(g,'#fff3cf',[72,92,150,14,156,14,72,98]);g.globalAlpha=1;g.restore();
  g.save();g.translate(52,190);g.scale(1.6,1.6);mina(g,0,0,t);g.restore();glow(g,226,40,60,'#f0a062',.4)}};

/* Gedankenkarte: Punkte und Fäden, Beschriftung liegt als Text darüber */
S.karte={bg(g){R(g,rad(g,128,96,160,'#1a1f45','#170d22','#0b0712'),0,0,W,H);sterne(g,46,H)},
 fg(g,t,p){const n=p.punkte||[],pos=k=>[k.x*W+Math.sin(t*.5+k.x*9)*2,k.y*H+Math.cos(t*.6+k.y*7)*2];
  for(const a of n)for(const z of a.zu){const b=n.find(q=>q.id===z);if(!b)continue;const[x,y]=pos(a),[u,v]=pos(b),neu=a.id===p.neu||b.id===p.neu;
   g.strokeStyle=neu?'#f0a062':'#5a2a5a';g.lineWidth=neu?2:1.2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+u)/2+Math.sin(t*.7+x)*6,(y+v)/2-8,u,v);g.stroke();
   const k=(t*.3+a.x)%1;E(g,'#fbd28a',mix(x,u,k),mix(y,v,k)-Math.sin(k*Math.PI)*4,1.2)}
  for(const a of n){const[x,y]=pos(a),h=a.id===p.wahl,neu=a.id===p.neu;glow(g,x,y,h?34:22,h?'#fbd28a':neu?'#f0a062':'#83395f',.7);
   E(g,h?'#fbd28a':'#b04e5e',x,y,h?14:12);E(g,'#170d22',x,y,h?12:10.5);E(g,'#fff3cf',x,y,8,5);E(g,a.c,x+Math.sin(t+a.x*5)*1.5,y,3.4);E(g,'#0b0712',x+Math.sin(t+a.x*5)*1.5,y,1.4)}}};

/* ---------- Falsche Programme: Die Gegner treten in fremden Sendungen auf ---------- */
/* Gemalte Schrift. In anderen Sprachen rückt sie zur Mitte und wird kleiner, bis sie ganz im sichtbaren Teil steht */
const schrift=(g,t,x,y,c,n=13,breit=180)=>{t=Ü(t);g.font=`bold ${n}px monospace`;g.textAlign='center';
  if(Sprache()!=='de'&&breit){let w=g.measureText(t).width;while(w>breit&&n>8){n--;g.font=`bold ${n}px monospace`;w=g.measureText(t).width}if(breit===180)x=Math.max(38+w/2,Math.min(218-w/2,x))}
  g.fillStyle='#0b0712';g.fillText(t,x+1,y+1);g.fillStyle=c;g.fillText(t,x,y)};
const gast=(g,wer,t,p,x,y,s,r=0)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);g.translate(-128,-90);S[wer].fg(g,t,{hp:.2,hit:0,talk:p.talk||0,steer:0});g.restore()};
function wolke(g,x,y,s,c='#d8cdc6'){for(const[a,b,r]of[[-14,2,9],[-4,-5,12],[9,-2,10],[17,4,7],[2,5,11]])E(g,c,x+a*s,y+b*s,r*s,r*s*.8)}
function kuh(g,x,y,s,t){g.save();g.translate(x,y);g.rotate(Math.sin(t*4)*.12);g.scale(s,s);
  P(g,'#b3202f',[-4,-9,-34,-14+Math.sin(t*12)*3,-32,4+Math.sin(t*12+1)*3,-3,2]); // Umhang
  for(const k of[-13,-7,9,14])L(g,'#d8cdc6',4,[k,6,k-5+Math.sin(t*9+k)*3,19]);
  E(g,'#fff3cf',0,0,20,12);E(g,'#241333',-7,-3,7,5);E(g,'#241333',8,4,5,4);E(g,'#d9735a',-6,12,5,3);
  E(g,'#fff3cf',23,-8,9,8);E(g,'#d9735a',29,-5,6,5);E(g,'#6e1424',30,-6,1);P(g,'#d8cdc6',[17,-14,13,-21,21,-16]);P(g,'#d8cdc6',[25,-15,28,-22,29,-14]);E(g,'#241333',14,-9,5,2.4,.5);
  E(g,'#fff3cf',23,-11,3,3.4);E(g,'#0b0712',24,-11,1.6);L(g,'#a79ca0',1.4,[-20,-3,-28,-9+Math.sin(t*7)*4]);g.restore()}
function kochmuetze(g,x,y,s){R(g,'#d8cdc6',x-15*s,y-9*s,30*s,11*s);for(const k of[-11,0,11])E(g,'#fff3cf',x+k*s,y-14*s,10*s,9*s);R(g,'#a79ca0',x-15*s,y-1*s,30*s,2*s)}
function schleife(g,x,y,s){for(const k of[-1,1]){P(g,'#0b0712',[x,y,x+k*17*s,y-11*s,x+k*17*s,y+11*s]);P(g,'#f0a062',[x,y,x+k*15*s,y-9*s,x+k*15*s,y+9*s])};E(g,'#fff3cf',x,y,4*s)}
function bart(g,x,y,s,r=0,c='#7a4a3a'){g.save();g.translate(x,y);g.rotate(r);for(const k of[-1,1])P(g,c,[0,-4*s,k*10*s,-5*s,k*20*s,2*s,k*22*s,-3*s,k*17*s,7*s,k*6*s,5*s,0,2*s]);g.restore()}
function huhn(g,x,y,s,t,o={}){g.save();g.translate(x+(o.zitter||0)*Math.sin(t*50)*2,y);g.scale(s,s);
  for(const k of[-12,0,12])E(g,'#f0443c',k,-52-Math.abs(6-Math.abs(k)/2),9,13);
  E(g,lin(g,-50,0,50,0,'#fff3cf','#fff3cf','#d8cdc6','#a79ca0'),0,8,50,62);
  for(let i=0;i<9;i++)L(g,'#a79ca0',1,[-34+i*8,54+(i%2)*5,-30+i*8,59+(i%2)*5,-26+i*8,54+(i%2)*5]);
  for(const k of[-1,1]){E(g,'#fbd28a',k*22,-8,17);E(g,'#0b0712',k*22-k*(o.schiel||0)*9,-8,o.zu?0:6.5);E(g,'#fff3cf',k*22-2,-11,o.zu?0:2);if(o.zu){E(g,'#d8cdc6',k*22,-8,17);L(g,'#5a2a5a',2,[k*22-13,-6,k*22,-2,k*22+13,-6])}}
  P(g,'#f0a062',[-13,9,13,9,0,31]);L(g,'#7a4a3a',1.6,[-11,14,0,19,11,14]);E(g,'#f0443c',0,37,6,10);g.restore()}
S.k_wetter={bg(g){R(g,lin(g,0,0,0,192,'#2c3a74','#4b66a8','#86a5d6'),0,0,W,H);R(g,'#1f666a',18,26,138,132);P(g,'#67bfa6',[40,150,34,96,58,60,92,42,126,58,140,96,120,140,88,152]);for(let i=0;i<9;i++)E(g,'#fff3cf',52+hash(i)*72,66+hash(i+4)*72,1.6);schrift(g,'DAS WETTER',86,20,'#fff3cf')},
 fg(g,t,p){const q=p.q||0;glow(g,88,92,50*q+14,'#fbd28a',.8);E(g,'#fbd28a',88,92,20);for(let i=0;i<10;i++){const a=i/10*TAU+t*.6;L(g,'#fbd28a',2.4,[88+Math.cos(a)*25,92+Math.sin(a)*25,88+Math.cos(a)*33,92+Math.sin(a)*33])}
  L(g,'#0b0712',2,[79,88,83,88]);L(g,'#0b0712',2,[93,88,97,88]);L(g,'#0b0712',1.6,[80,98,88,102,96,98]);
  gast(g,'tor',t,p,208,112,.62);P(g,'#f0443c',[204,156,212,156,216,184,208,191,200,184]);L(g,'#7a4a3a',2.4,[178,150,140,118]);
  for(let i=0;i<5;i++){const a=[-1,1,-1,1,-1][i];wolke(g,88+a*(12+i*7)+a*q*q*190+Math.sin(t*2+i)*2,72+i*13,1.5+hash(i)*.5,i%2?'#a79ca0':'#d8cdc6')}}};
S.k_kochen={bg(g){R(g,'#b4e6c6',0,0,W,H);for(let y=0;y<150;y+=16)for(let x=0;x<W;x+=16)R(g,(x+y)/16%2?'#67bfa6':'#b4e6c6',x,y,15,15);for(let i=0;i<5;i++){const x=20+i*18;L(g,'#4a4450',2,[x,0,x,24]);E(g,'#756c76',x,31,7,8)}schrift(g,'KRALL',58,54,'#6e1424',13);schrift(g,'KOCHT',58,67,'#6e1424',13)},
 fg(g,t,p){gast(g,'bruecke',t,p,128,84,1);kochmuetze(g,128,44+Math.sin(t*1.4),1.5);
  R(g,lin(g,0,150,0,192,'#d9735a','#7a4a3a'),0,148,W,44);R(g,'#f0a062',0,148,W,3);R(g,'#4a4450',92,132,72,34);E(g,'#756c76',128,132,36,7);E(g,'#b3202f',128,132,31,5);
  for(let i=0;i<4;i++){const k=(t*.5+i/4)%1;g.globalAlpha=.5*(1-k);E(g,'#fff3cf',106+i*14,128-k*46,4+k*7)}g.globalAlpha=1;
  if(p.m!=null&&p.m<1.02){const k=p.m*p.m,y=mix(128,158,k)-Math.sin(p.m*Math.PI)*76,s=mix(5,34,k);if(p.falsch)wurf(g,'bruecke',128,y,s*.8,t,false);else{E(g,'#5a2a5a',128,y,s*1.05);E(g,rad(g,128-s*.3,y-s*.3,s*1.3,'#f0a062','#d9735a','#7a4a3a'),128,y,s);for(let i=0;i<7;i++)E(g,'#7a4a3a',128+(hash(i)-.5)*s*1.3,y+(hash(i+3)-.5)*s*1.3,s*.08)}}}};
S.k_huhn={bg(g){R(g,rad(g,128,90,170,'#fbd28a','#f0a062','#7a4a3a'),0,0,W,H);for(let i=0;i<24;i++){const a=i/24*TAU;P(g,'#d9735a',[128,90,128+Math.cos(a)*240,90+Math.sin(a)*240,128+Math.cos(a+.12)*240,90+Math.sin(a+.12)*240])}schrift(g,'NATUR',58,20,'#6e1424')},
 fg(g,t,p){const q=p.q||0;huhn(g,128,112,1.25+q*.45,t,{zu:p.gut,zitter:q,schiel:q*q});for(let i=0;i<q*6;i++){const k=(t*.9+i*.31)%1;E(g,'#86a5d6',70+i*24,50+k*90,2.4,4)}if(p.gut){E(g,'#fff3cf',128,182-Math.abs(Math.sin(t*8))*6,10,13)}}};
S.k_shop={bg(g){for(let i=0;i<28;i++){const a=i/28*TAU;P(g,i%2?'#b04e5e':'#fbd28a',[128,92,128+Math.cos(a)*260,92+Math.sin(a)*260,128+Math.cos(a+.225)*260,92+Math.sin(a+.225)*260])}},
 fg(g,t,p){R(g,'#5a2a5a',78,140,100,52);E(g,'#83395f',128,140,50,10);glow(g,128,92,80,'#fff3cf',.5);g.save();g.translate(128,76+Math.sin(t*3)*4);g.scale(Math.cos(t*1.6)*.15+.95,1);E(g,'#6e1424',0,0,30,20);wurf(g,'tor',0,0,34,t,true);g.restore();
  P(g,'#f0443c',Array.from({length:40},(_,i)=>{const a=(i>>1)/20*TAU+t*.4,r=(i>>1)%2?31:23;return i%2?60+Math.sin(a)*r:194+Math.cos(a)*r}));schrift(g,'9,99',194,64,'#fff3cf',15,0);R(g,'#0b0712',0,121,W,20);schrift(g,'GEBISS! WIE NEU! FAST!',128,136,'#fbd28a',14);
  R(g,'#0b0712',34,11,92,19);schrift(g,Ü('NUR NOCH {0}',Math.max(1,9-(t*2|0)%9)),80,25,'#fff3cf',12,88)}};
S.k_news={bg(g){R(g,lin(g,0,0,0,192,'#1a1f45','#2c3a74','#4b66a8'),0,0,W,H);for(let i=0;i<9;i++)L(g,'#86a5d6',1,[0,20+i*16,W,14+i*18]);R(g,'#0e2a33',156,40,66,48);R(g,'#67bfa6',159,43,60,42)},
 fg(g,t,p){const q=p.q||0;kuh(g,185,66,.8,t);gast(g,'sender',t,{talk:.5+.5*Math.sin(t*14)},92,74,.8);
  const f=clamp((q-.35)*2.4);bart(g,92+f*26,84+f*f*62,1.25,f*2.6);
  R(g,'#83395f',0,122,W,70);R(g,'#f0443c',0,110,110,13);schrift(g,'EILMELDUNG',71,120,'#fff3cf',12,72);g.save();g.beginPath();g.rect(0,123,W,20);g.clip();schrift(g,'KUH VERMISST +++ FERNSEHER GUCKT FERNSEHEN +++ KUH WINKT +++ KUH VERMISST',340-(t*70)%560,138,'#fbd28a',15,0);g.restore()}};
S.k_fit={bg(g){for(let i=0;i<14;i++)P(g,['#83395f','#35908a','#fbd28a','#b04e5e'][i%4],[i*34-90,0,i*34-56,0,i*34+34,192,i*34,192]);schrift(g,'FIT MIT EDDA',86,20,'#fff3cf',13)},
 fg(g,t,p){const d=p.dir||0,h=Math.abs(Math.sin(t*7))*9;g.save();g.beginPath();g.rect(0,24,W,H);g.clip();g.save();g.translate(d*26,-h+14);g.transform(1,0,-d*.18,1,d*20,0);g.save();g.beginPath();g.rect(66,48,124,108);g.clip();S.kueche.fg(g,t,{hp:.1,hit:0,talk:.4,steer:d*3});g.restore();P(g,'#f0443c',[106,72,150,72,150,79,106,79]);
  for(const k of[-1,1]){const a=k*d>0?-34:-8+h*2;L(g,'#35908a',9,[128+k*32,134,128+k*56,126+a*.5,128+k*60,104+a]);E(g,'#f0a062',128+k*60,100+a,7);R(g,'#241333',128+k*60-13,97+a,26,5)}g.restore();g.restore();
  R(g,'#241333',0,170,W,22);if(d){const x=128+d*70,w=1+.15*Math.sin(t*14);P(g,'#0b0712',[x+d*27*w,62,x-d*8,36,x-d*8,88]);P(g,'#fff3cf',[x+d*23*w,62,x-d*6,41,x-d*6,83]);R(g,'#fff3cf',x-d*6-(d>0?16:0),54,16,16)}}};
S.k_grusel={bg(g){R(g,rad(g,128,90,150,'#3a1c48','#170d22','#0b0712'),0,0,W,H);for(let i=0;i<7;i++)L(g,'#0b0712',2,[i*42,0,128+(i*42-128)*.4,60]);R(g,'#0b0712',84,34,88,130);schrift(g,'SCHLOSS',128,16,'#b04e5e',13);schrift(g,'SCHAUDER',128,29,'#b04e5e',13)},
 fg(g,t,p){const m=p.m||0,o=Math.min(1,m*1.15);R(g,'#0b0712',88,38,80,126);
  if(m<1){for(const k of[-1,1]){glow(g,128+k*10,90,14,'#f0443c',o*.8);E(g,'#fbd28a',128+k*10,90,4*o,3*o)}const w=80*(1-o*.8);P(g,'#7a4a3a',[88,38,88+w,38+o*10,88+w,164+o*8,88,164]);P(g,'#5a2a5a',[94,48,82+w,52+o*8,82+w,92+o*4,94,90]);E(g,'#fbd28a',82+w,106,2.6)}
  else{const s=1+Math.min(.7,(m-1)*3);glow(g,128,90,120,'#fff3cf',.6);gast(g,'tor',t,{talk:1},128,96,s);schleife(g,128,40,2.2)}
  for(let i=0;i<4;i++){const x=30+i*66,y=Math.max(0,20+Math.sin(t+i)*14);L(g,'#4a4450',1,[x,0,x,y]);E(g,'#241333',x,y,4);for(const k of[-1,1])L(g,'#241333',1,[x,y,x+k*8,y-4,x+k*9,y+4])}}};
S.k_auge={bg(g){R(g,'#0b0712',0,0,W,H)},fg(g,t,p){const u=p.ruhe?0:t*20|0;for(let i=0;i<160;i++)R(g,['#14444c','#241333','#4a4450'][i%3],hash(i+u)*W|0,hash(i*3+u)*H|0,6,1);glow(g,128,96,140,'#f0443c',.5);augeGross(g,128,98,84,{bx:Math.sin(t*2.4)*.7,by:Math.cos(t*1.7)*.4,lid:clamp(1-(p.q||0)*.25),t,iris:['#fbd28a','#f0443c','#6e1424','#241333']});schrift(g,'KANAL 0',62,20,'#f0443c',12)}};
S.k_werbung={bg(g){R(g,lin(g,0,0,W,H,'#9fd53a','#67bfa6','#35908a'),0,0,W,H);for(let i=0;i<34;i++)E(g,'#b4e6c6',hash(i)*W,hash(i+5)*H,2+hash(i+9)*7);schrift(g,'GLOTZ-BRAUSE',92,24,'#6e1424',15);schrift(g,'MACHT WACH. ZU WACH.',110,44,'#fff3cf',12)},
 fg(g,t,p){const q=p.q||0,z=q*Math.sin(p.ruhe?0:t*46)*4;g.save();g.translate(128+z,100-Math.abs(Math.sin(t*6))*12*(1-q));g.rotate(Math.sin(t*6)*.18*(1-q));R(g,lin(g,-26,0,26,0,'#f0443c','#b3202f','#6e1424'),-26,-40,52,82);E(g,'#d8cdc6',0,-40,26,7);E(g,'#a79ca0',0,-41,20,4);E(g,'#6e1424',0,42,26,6);
  for(const k of[-1,1]){E(g,'#fff3cf',k*10,-12,9,10-q*2);E(g,'#0b0712',k*10+Math.sin(t*3)*2,-10,3.5);L(g,'#fff3cf',4,[k*26,4,k*42,-8+Math.sin(t*9)*8*(1-q)+q*18]);if(q>.2)L(g,'#0b0712',2,[k*4,-26,k*17,-22-q*8])}
  g.fillStyle='#fff3cf';g.beginPath();g.ellipse(0,14+q*4,13,3+8*(1-q),0,0,TAU);g.fill();g.restore();}};
S.k_liebe={bg(g){himmel(g,'#5a2a5a','#b04e5e','#f0a062','#fbd28a');E(g,'#fff3cf',128,122,34);R(g,lin(g,0,132,0,192,'#b04e5e','#3a1c48'),0,132,W,60);for(let i=0;i<22;i++)R(g,'#fbd28a',90+hash(i)*76,136+hash(i+3)*52,12,1);schrift(g,'BISS DER LIEBE',88,20,'#fff3cf',13)},
 fg(g,t,p){const m=p.m||0,s=mix(.5,1.5,m*m),y=mix(116,98,m);gast(g,'tor',t,{},128+(p.gut?-p.dir*70:0),y,s,Math.sin(t*2)*.04);const x=128+(p.gut?-p.dir*70:0),k=s*(1+.08*Math.sin(t*8)),ly=y+34*s;
  P(g,'#b3202f',[x-20*k,ly,x-8*k,ly-10*k,x,ly-5*k,x+8*k,ly-10*k,x+20*k,ly,x+8*k,ly+11*k,x-8*k,ly+11*k]);L(g,'#6e1424',2,[x-17*k,ly,x,ly+2*k,x+17*k,ly]);
  for(let i=0;i<8;i++){const q=(t*.35+i/8)%1,hx=20+i*31,hy=180-q*150,h=5;E(g,'#f0443c',hx-h*.5,hy,h*.6);E(g,'#f0443c',hx+h*.5,hy,h*.6);P(g,'#f0443c',[hx-h,hy+1,hx+h,hy+1,hx,hy+h*1.5])}}};
/* Was von einer Sendung am Gegner hängen bleibt */
const HALT={tor:[128,48,128,60,128,112,98,96],bruecke:[128,44,128,74,128,104,143,102],laterne:[128,40,128,52,128,106,158,92],sender:[128,50,128,60,128,100,90,106],auge:[128,16,128,34,128,122,168,106]};
function deko(g,name,t,p){const h=HALT[name];if(!h||!p.deko?.length)return;const y=(name==='tor'?(1-p.hp)*16:0)+Math.sin(t*2)*1.2+p.hit*4,s=name==='auge'?1.7:1.35;
  for(const d of p.deko){const o=(i)=>[h[i],h[i+1]+y];
   if(d==='ei'){const[x,q]=o(0);for(const[c,m]of[['#0b0712',1.5],['#fff3cf',0]])for(const[a,b,u,v]of[[0,0,19,8],[-12,5,8,8],[12,4,9,7],[10,13,4,9],[-10,11,3.5,7]])E(g,c,x+a*s,q+b*s,u*s+m,v*s+m);E(g,'#fbd28a',x+1,q-1,7*s,6*s);E(g,'#fff3cf',x-1,q-3,2*s)}
   else if(d==='muetze'){const[x,q]=o(0);kochmuetze(g,x-4,q-2,1.1*s)}
   else if(d==='wolke'){const[x,q]=o(0);wolke(g,x-40*s,Math.max(16,q-10),1.1*s,'#d8cdc6');for(let i=0;i<6;i++)L(g,'#86a5d6',1.4,[x-(52-i*5)*s,q+6+(t*60+i*9)%26,x-(53-i*5)*s,q+11+(t*60+i*9)%26])}
   else if(d==='preis'){const[x,q]=o(6);g.save();g.translate(x,q+8);g.rotate(Math.sin(t*3)*.2);R(g,'#fbd28a',-17*s,0,34*s,14*s);schrift(g,'9,99',0,11*s,'#6e1424',11*s,0);g.restore()}
   else if(d==='bart'){const[x,q]=o(4);for(const[u,v]of[[-1.5,0],[1.5,0],[0,-1.5],[0,1.5]])bart(g,x+u,q+v,s*1.15,0,'#fff3cf');bart(g,x,q,s*1.15,0,'#3a1c48')}
   else if(d==='band'){const[x,q]=o(2);R(g,'#f0443c',x-24*s,q-4,48*s,7*s);R(g,'#fff3cf',x-24*s,q-1,48*s,2*s)}
   else if(d==='schleife'){const[x,q]=o(0);schleife(g,x-20*s,q+3,s)}
   else if(d==='dose'){const[x,q]=o(0);R(g,'#f0443c',x+14*s,q-20*s,12*s,20*s);E(g,'#d8cdc6',x+20*s,q-20*s,6*s,2*s);R(g,'#fff3cf',x+14*s,q-12*s,12*s,3*s)}
   else if(d==='kuss'){const[x,q]=o(6);const k=s*.85;E(g,'#fff3cf',x,q,17*k,11*k);P(g,'#f0443c',[x-14*k,q,x-6*k,q-7*k,x,q-3*k,x+6*k,q-7*k,x+14*k,q,x+6*k,q+8*k,x-6*k,q+8*k]);L(g,'#6e1424',1.6,[x-10*k,q,x+10*k,q])}}}

/* ---------- Dein Gesicht im Fernseher ---------- */
function gesicht(g,w,h,f,t,signal,weg,ruhe){
  R(g,rad(g,w/2,h/2,w*.7,'#1f666a','#14444c','#08161c'),0,0,w,h);
  if(weg&&ruhe){for(let i=0;i<140;i++)R(g,i%2?'#14444c':'#1d5a60',hash(i)*w|0,hash(i+50)*h|0,3,1);return}
  if(weg){for(let i=0;i<260;i++)R(g,['#67bfa6','#14444c','#b4e6c6'][i%3],Math.random()*w|0,Math.random()*h|0,3,1);return}
  const x=w/2+f.steer*w*.13,y=h/2+2,s=h/64,q=f.steer*5*s;
  const c=f.boese>.5?['#d9735a','#b3202f']:f.freundlich>.5?['#fff3cf','#fbd28a']:['#b4e6c6','#67bfa6'];
  g.save();g.translate(x,y);g.rotate(f.steer*.2);
  E(g,lin(g,-20*s,-24*s,20*s,26*s,c[0],c[1],'#1f666a'),0,0,21*s,26*s);
  for(const k of[-1,1]){
   const zu=clamp(1-(k<0?f.lidL:f.lidR)),gr=4.6*s*(1+f.staunen*.35)*(1-f.boese*.35)*zu;
   if(zu>.3){E(g,'#08161c',k*8.5*s+q,-3*s,5*s,gr+1*s);E(g,'#fff3cf',k*8.5*s+q,-3*s,4*s,gr);E(g,'#08161c',k*8.5*s+q*1.4,-3*s,1.9*s,Math.min(gr,2.6*s))}
   else L(g,'#08161c',1.8*s,[k*8.5*s+q-4.5*s,-3*s,k*8.5*s+q,-1.6*s,k*8.5*s+q+4.5*s,-3*s]);
   const b=-11*s-f.staunen*5*s;L(g,'#08161c',2.4*s,[k*3.5*s+q,b+f.boese*5.5*s,k*14*s+q,b-f.boese*1.5*s+f.staunen*s]);
  }
  L(g,'#1f666a',1.4*s,[q*1.3,-1*s,q*1.5-1.5*s,5*s,q*1.3+1.5*s,5.5*s]);
  if(f.spuck>.5){E(g,'#08161c',q,14*s,4.2*s,4.6*s);E(g,'#b04e5e',q,14*s,2*s,2.2*s);g.restore();return}
  const m=f.mund*8*s,l=(f.freundlich-f.boese*.7)*6*s,b=(8+f.freundlich*3.5)*s;
  g.fillStyle='#08161c';g.strokeStyle='#08161c';g.lineWidth=1.8*s;g.beginPath();g.moveTo(-b+q,13*s-l*.55);g.quadraticCurveTo(q,13*s+l-m*.3,b+q,13*s-l*.55);g.quadraticCurveTo(q,13*s+l+m*2.2,-b+q,13*s-l*.55);g.fill();g.stroke();
  g.restore();
  if(signal<60&&!ruhe)for(let i=0;i<(60-signal)*1.6;i++)R(g,i%2?'#b4e6c6':'#08161c',Math.random()*w|0,Math.random()*h|0,4,1);
}
/* Was die Gegner werfen, je nach Ort. s ist die Größe */
function wurf(g,art,x,y,s,t,gold){
  g.save();g.translate(x,y);glow(g,0,0,s*2.2,gold?'#fbd28a':'#f0443c',.5);
  if(art==='tor'){g.rotate(Math.sin(t*9)*.15);const k=.5+.5*Math.sin(t*22); // schnappendes Gebiss
    for(const v of[-1,1]){g.save();g.translate(0,v*s*(.15+k*.3));P(g,v<0?'#a79ca0':'#756c76',[-s,0,-s*.8,v*s*.7,s*.8,v*s*.7,s,0]);for(let i=0;i<6;i++)P(g,'#fff3cf',[-s+i*s/3,0,-s+(i+1)*s/3,0,-s+(i+.5)*s/3,-v*s*.42]);g.restore()}}
  else if(art==='bruecke'){g.rotate(Math.sin(t*5)*.2);E(g,'#7a4a3a',0,-s*.95,s*.38,s*.36);R(g,'#d9735a',-s*.16,-s*.8,s*.32,s*.7);R(g,'#7a4a3a',-s*.8,-s*.2,s*1.6,s*.5);R(g,'#b3202f',-s*.85,s*.3,s*1.7,s*.28);R(g,'#fbd28a',-s*.8,-s*.2,s*1.6,s*.1)}
  else if(art==='sender'){g.rotate(Math.sin(t*7)*.3);const c=gold?'#fbd28a':'#fff3cf';E(g,c,-s*.5,s*.55,s*.42,s*.3,-.4);E(g,c,s*.55,s*.35,s*.42,s*.3,-.4);R(g,c,-s*.2,-s*.8,s*.16,s*1.35);R(g,c,s*.82,-s,s*.16,s*1.35);P(g,c,[-s*.2,-s*.8,s*.98,-s,s*.98,-s*.62,-s*.2,-s*.42])}
  else if(art==='laterne'){for(let i=0;i<8;i++){const q=i/8*TAU+t*2;L(g,'#fbd28a',Math.max(1,s*.12),[Math.cos(q)*s*.8,Math.sin(q)*s*.8,Math.cos(q)*s*1.35,Math.sin(q)*s*1.35])}E(g,rad(g,0,0,s,'#fff3cf','#fbd28a','#d9735a'),0,0,s*.8)}
  else if(art==='treppe'){const f=Math.abs(Math.sin(t*16))*.7+.3;for(const v of[-1,1]){P(g,'#d8cdc6',[0,0,v*s*1.3*f,-s*.9,v*s*1.1*f,s*.1]);P(g,'#a79ca0',[0,0,v*s*.9*f,s*.1,v*s*.7*f,s*.9]);E(g,'#b3202f',v*s*.75*f,-s*.4,s*.2)}E(g,'#4a4450',0,0,s*.2,s*.7)}
  else augeGross(g,0,0,s,{bx:0,by:0,lid:1,t,iris:gold?['#fff3cf','#fbd28a','#d9735a','#6e1424']:['#fff3cf','#67bfa6','#35908a','#0b0712']});
  g.restore();
}
function tropfen(g,x,y,s){E(g,'#35908a',x,y,s,s*1.3);E(g,'#b4e6c6',x,y,s*.72,s);E(g,'#fff3cf',x-s*.25,y-s*.35,s*.25)}
function kampf(g,name,t,p){
  deko(g,name,t,p);
  if(p.kuh){const k=p.kuh.k;if(p.kuh.ziel)kuh(g,mix(-50,122,k),mix(24,84,k),1.1+k*.9,t);else kuh(g,mix(-50,310,k),62+Math.sin(k*9)*16,1.7,t)}
  if(p.wurf){const k=p.wurf.k,q=k*k;wurf(g,name,128+p.wurf.dir*q*96,88+q*66,3+q*38,t,p.gold)}
  if(p.konter>0){const k=1-p.konter;wurf(g,name,mix(128+p.konterDir*50,128,k),mix(150,88,k),34*(1-k)+4,t*3,p.gold)}
  if(p.platsch>0){g.globalAlpha=Math.min(1,p.platsch*1.4);for(let i=0;i<14;i++){const a=i/14*TAU+.2,l=50+hash(i)*110;L(g,i%2?'#fff3cf':'#f0443c',1.6,[128,110,128+Math.cos(a)*l*.4,110+Math.sin(a+.1)*l*.4,128+Math.cos(a+.14)*l,110+Math.sin(a)*l])}g.globalAlpha=1}
  if(p.helfer){const k=p.helfer=Math.min(2,p.helfer+.09),q=Math.min(1,(k-1)*2.4); // Mina springt ins Bild und hält die Hände auf
    g.save();g.translate(mix(-40,128,q),188-Math.sin(q*Math.PI)*70);g.scale(3.2,3.2);mina(g,0,0,t,{hoch:1});g.restore();glow(g,mix(-40,128,q),110,90,'#f0a062',.45)}
  if(p.ziel){const z=p.ziel;wurf(g,name,z.x,z.y+Math.sin(t*5)*3,13,t,false);L(g,'#fbd28a',1,[z.x-20,z.y+24,z.x-20+40*z.k,z.y+24])}
  if(p.kreuz!=null){const x=p.kreuz;for(const[c,w]of[['#0b0712',4],['#b4e6c6',1.6]]){L(g,c,w,[x-15,70,x-6,70]);L(g,c,w,[x+6,70,x+15,70]);L(g,c,w,[x,55,x,64]);L(g,c,w,[x,76,x,85])}}
  for(const f of p.spucke||[]){const k=f.k;tropfen(g,mix(128,f.x,k),mix(190,70,k)-Math.sin(k*Math.PI)*30,mix(13,4,k))}
  if(p.kraft!=null){const y=mix(172,96,p.kraft),w=p.ruhe?5:5+Math.sin(t*40)*1.5; // Blick gegen Blick
    g.save();g.globalCompositeOperation='lighter';g.fillStyle='#f0443c';g.beginPath();g.moveTo(128-3,88);g.lineTo(128+3,88);g.lineTo(128+w*1.8,y);g.lineTo(128-w*1.8,y);g.fill();
    g.fillStyle='#67bfa6';for(const s of[-1,1]){g.beginPath();g.moveTo(128+s*34-w,192);g.lineTo(128+s*34+w,192);g.lineTo(128+w*.8,y);g.lineTo(128-w*.8,y);g.fill()}g.restore();
    const u=p.ruhe?0:t;glow(g,128,y,34+Math.sin(u*30)*6,'#fff3cf',p.ruhe?.5:1);for(let i=0;i<14;i++){const a=u*7+i*2.4,l=8+hash(i+(u*12|0))*26;L(g,i%2?'#fff3cf':'#fbd28a',1,[128+Math.cos(a)*6,y+Math.sin(a)*4,128+Math.cos(a)*l,y+Math.sin(a)*l*.7])}}
}
const hin=new Map();
function male(ctx,name,t,p){
  const wo=name+Sprache();let b=hin.get(wo);const s=S[name];
  if(!b){b=document.createElement('canvas');b.width=W;b.height=H;s.bg(b.getContext('2d'));hin.set(wo,b)}
  ctx.globalAlpha=1;ctx.drawImage(b,0,0);s.fg(ctx,t,p);ctx.globalAlpha=1;kampf(ctx,name,t,p);
  if(p.stoss>0||p.dx||p.dy){const z=1+(p.stoss||0)*.16;ctx.imageSmoothingEnabled=false;ctx.drawImage(ctx.canvas,0,0,W,H,128-128*z+(p.dx||0),92-92*z+(p.dy||0),W*z,H*z)}
  if(p.strahl>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(p.ruhe?.35:1,p.strahl);for(const k of[-1,1]){ctx.fillStyle=p.strahlfarbe;const w=p.strahl*7;ctx.beginPath();ctx.moveTo(128+k*30-w,192);ctx.lineTo(128+k*30+w,192);ctx.lineTo(128+k*9+1.5,88);ctx.lineTo(128+k*9-1.5,88);ctx.fill()}ctx.restore();glow(ctx,128,88,60*p.strahl+10,p.strahlfarbe,p.ruhe?.25:.9)}
  if(p.ring!=null&&!p.dunkel){const k=p.ring,r=26+(1-k)*74;ctx.lineWidth=3;ctx.strokeStyle='#0b0712';ctx.beginPath();ctx.arc(128,88,26,0,TAU);ctx.stroke();ctx.lineWidth=p.sitzt?4:1.6;ctx.strokeStyle=p.sitzt?'#9fd53a':'#fff3cf';ctx.stroke();
    ctx.lineWidth=5;ctx.strokeStyle='#0b0712';ctx.beginPath();ctx.arc(128,88,r,0,TAU);ctx.stroke();ctx.lineWidth=3;ctx.strokeStyle=k>.82||p.gold?'#fbd28a':p.luege?'#f0443c':'#67bfa6';ctx.stroke()}
  for(const f of p.funken||[]){ctx.fillStyle=f.c;ctx.fillRect(f.x|0,f.y|0,f.g,f.g)}
  if(p.dunkel>0){ctx.fillStyle=`rgba(8,5,14,${p.dunkel})`;ctx.fillRect(0,0,W,H)}
  if(p.rausch>0)for(let i=0;i<p.rausch*500;i++){ctx.fillStyle=['#67bfa6','#0e2a33','#b4e6c6','#0b0712'][i%4];ctx.fillRect(Math.random()*W|0,Math.random()*H|0,2+Math.random()*9,1)}
  raster(ctx,W,H);
}
/* ---------- Nur fürs Artbook ---------- */
/* Logo: ein Fernseher, der ein Auge ist. Die Antennen sind seine Wimpern. auf: 0 zu bis 1 offen */
function logo(g,t,auf=1,bx=0,by=0){
  const x=80,y=74;
  for(const[a,l,q]of[[-1.02,34,3.4],[-.52,42,4],[0,44,4.6],[.52,42,4],[1.02,34,3.4]]){
    const s=Math.sin(a),c=Math.cos(a),senk=(1-auf)*7,x1=x+s*52,y1=y-34+Math.abs(s)*4,x2=x+s*(52+l*.5),y2=y-37-l*(.28+c*.34)+senk+Math.sin(t*2+a*3)*.8;
    L(g,'#0b0712',4.6,[x1,y1,x2,y2]);L(g,'#a79ca0',2.4,[x1,y1,x2,y2]);E(g,'#0b0712',x2,y2,q+1.4);E(g,'#fbd28a',x2,y2,q);E(g,'#fff3cf',x2-1,y2-1,q*.4)}
  for(const k of[-1,1])P(g,'#7a4a3a',[x+k*30,y+38,x+k*42,y+38,x+k*46,y+52,x+k*40,y+52]);
  const kiste=(c,d)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-58-d,y-20);g.quadraticCurveTo(x-58-d,y-34-d,x-42,y-35-d);g.quadraticCurveTo(x,y-41-d,x+42,y-35-d);g.quadraticCurveTo(x+58+d,y-34-d,x+58+d,y-20);g.lineTo(x+56+d,y+28);g.quadraticCurveTo(x+55+d,y+41+d,x+40,y+41+d);g.lineTo(x-40,y+41+d);g.quadraticCurveTo(x-55-d,y+41+d,x-56-d,y+28);g.closePath();g.fill()};
  kiste('#0b0712',2.4);kiste(lin(g,0,y-40,0,y+42,'#d9735a','#b04e5e','#83395f','#5a2a5a'),0);
  L(g,'#f0a062',1.6,[x-44,y-33,x-20,y-36.4,x,y-37,x+20,y-36.4,x+44,y-33]);
  // Bildröhre in Augenform
  const form=(d,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-47-d,y+2);g.bezierCurveTo(x-30,y-32-d,x+30,y-32-d,x+47+d,y+2);g.bezierCurveTo(x+30,y+34+d,x-30,y+34+d,x-47-d,y+2);g.closePath();g.fill()};
  form(3.4,'#170d22');g.save();form(0,'#fff3cf');g.clip();
  R(g,rad(g,x,y,50,'#fff3cf','#fff3cf','#d8cdc6','#a79ca0'),x-50,y-36,100,72);
  const ix=x+bx*15,iy=y+1+by*7;glow(g,ix,iy,30,'#67bfa6',.35);E(g,'#08161c',ix,iy,20.5);E(g,rad(g,ix,iy,19,'#b4e6c6','#67bfa6','#35908a','#14444c'),ix,iy,19);
  for(let i=0;i<20;i++){const a=i/20*TAU+t*.12;L(g,'#1f666a',1,[ix+Math.cos(a)*10,iy+Math.sin(a)*10,ix+Math.cos(a)*17,iy+Math.sin(a)*17])}
  E(g,'#0b0712',ix,iy,9);R(g,'#fbd28a',ix-6,iy-3.6,2.6,5.4);R(g,'#fbd28a',ix+3.4,iy-3.6,2.6,5.4);E(g,'#fff3cf',ix-7,iy-8.4,3.2,2.6);
  if(auf<1){const h=mix(58,-34,auf);g.fillStyle=lin(g,0,y-34,0,y+34,'#d9735a','#b04e5e','#83395f');g.beginPath();g.moveTo(x-52,y-40);g.lineTo(x+52,y-40);g.lineTo(x+52,y+2);g.quadraticCurveTo(x,y+2+h,x-52,y+2);g.fill();L(g,'#241333',3,[...Array(21)].flatMap((_,i)=>{const k=i/20;return[x-52+k*104,y+2+2*k*(1-k)*h]}))}
  g.restore();
}
/* Das versteckte Bild: Nacht über Grauwasser, alle schlafen, nur die Kuh fliegt noch */
S.nacht={bg(g){himmel(g,'#0b0712','#1a1f45','#2c3a74','#5a2a5a','#83395f');sterne(g,90,96);glow(g,150,44,62,'#fbd28a',.5);E(g,'#fff3cf',150,44,25);E(g,'#fbd28a',143,38,4,3);E(g,'#fbd28a',158,51,5,3.4);E(g,'#fbd28a',155,33,2.4,2);
   werk(g,126,40,'#3a1c48',.8,0);werk(g,134,11,'#241333',1,0)},
 fg(g,t,p){for(let i=0;i<14;i++){const a=Math.sin(t*1.3+i*2.1);if(a>.3)R(g,'#fff3cf',hash(i+9)*W|0,hash(i+50)*90|0,2,1)}
  const kx=(t*7)%330-40;g.save();g.translate(kx,46+Math.sin(t*.8)*5);kuh(g,0,0,.42,t*.35);g.restore();
  P(g,'#170d22',[205,134,211,66,225,66,231,134]);for(let k=8;k<66;k+=13)R(g,'#5a2a5a',209,134-k,18,1.5);
  E(g,'#d8cdc6',218,56,19,12);P(g,'#83395f',[199,56,203,46,218,43,233,46,237,56,227,60,218,61.5,209,60]);L(g,'#241333',2,[199,56,209,60.4,218,61.6,227,60.4,237,56]);for(const k of[-12,-6,0,6,12])L(g,'#241333',1.4,[218+k,61-Math.abs(k)*.18,218+k*1.15,66-Math.abs(k)*.2]);
  for(let i=0;i<3;i++){const k=(t*.16+i/3)%1;g.globalAlpha=Math.sin(k*Math.PI);const n=4+k*6,a=236+k*12,b=44-k*34;L(g,'#b4e6c6',1.6,[a,b,a+n,b,a,b+n,a+n,b+n])}g.globalAlpha=1;
  wasser(g,132,26,t*.6,'#2c3a74','#0e2a33',['#fbd28a','#86a5d6','#5a2a5a']);
  P(g,'#170d22',[0,158,70,150,160,155,256,149,256,192,0,192]);
  glow(g,122,158,54,'#f0a062',.5+.06*Math.sin(t*7));
  // Lagerfeuer
  L(g,'#7a4a3a',3,[113,172,131,168]);L(g,'#7a4a3a',3,[131,172,113,168]);for(const[c,s]of[['#f0443c',1],['#f0a062',.7],['#fbd28a',.42]])P(g,c,[122-8*s,169,122-6*s+Math.sin(t*6)*1.4,160-5*s,122+Math.sin(t*5)*2.4,152+9*(1-s)-Math.sin(t*8)*2,122+6*s+Math.sin(t*7)*1.4,160-5*s,122+8*s,169]);
  for(let i=0;i<7;i++){const k=(t*.3+hash(i))%1;R(g,'#fbd28a',122+Math.sin(k*8+i)*9|0,152-k*42|0,1,1)}
  g.save();g.translate(44,176);g.scale(1.45,1.45);P(g,'#35908a',[-9,0,-6,-26,6,-26,9,0]);E(g,'#d8cdc6',0,-33,8,7.5);E(g,'#d8cdc6',0,-41,4,3);E(g,'#f0a062',1,-31,5.4,5.6);L(g,'#170d22',1,[-2.6,-31,-.4,-30.4]);L(g,'#170d22',1,[2.4,-31,4.6,-30.4]);L(g,'#b04e5e',1,[-1,-28,1,-27.2,3,-28]);P(g,'#d8cdc6',[-5,-26,0,-20,5,-26]);g.restore();
  g.save();g.translate(80,178);g.scale(1.35,1.35);mina(g,0,0,t*.4);g.restore();
  g.save();g.translate(171,178);g.scale(1.6,1.6);wagen(g,0,0,t,{lid:1});g.restore();
  g.save();g.translate(222,180);g.scale(1.25,1.25);hund(g,0,0,t*.1);g.restore()}};
return{W,H,male,gesicht,raster,S,PAL,logo};
})();
