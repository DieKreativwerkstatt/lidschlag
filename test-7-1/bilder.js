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
 fg(g,t,p){rauch(g,40,70,t,'#5a2a5a');schlot(g,216,112,60,t,p.ruht?.12:1);if(p.stern){glow(g,92,30,24,'#fff3cf',.7);L(g,'#fff3cf',1,[85,30,99,30]);L(g,'#fff3cf',1,[92,23,92,37]);E(g,'#fff3cf',92,30,1.8)}
  besuch(g,t,p,206,118,.24);
  glow(g,142,118,70,'#67bfa6',p.an?.55+.1*Math.sin(t*9):.05);
  if(p.an)fernseher(g,112,86,60,50,t,p);else{fernseher(g,112,86,60,50,2,p);R(g,'#08161c',119,94,34,32)}
  P(g,'#170d22',[96,140,120,132,170,135,196,142,186,150,100,150]);
  if(p.mina)mina(g,64,160,t);if(p.rost)hundSchlaeft(g,92,164,t);
  R(g,lin(g,0,160,0,192,'#0b071200','#0b0712'),0,150,W,42)}};
/* Ganz nah vor der Scheibe: Mina macht ein Gesicht vor (p.vor), der Fernseher macht es nach (p.echo) oder zeigt, was der Spieler gerade macht.
   p.an 0 bis 1: Die Röhre geht auf, erst ein heller Strich, dann das Bild */
function minaKopf(g,x,y,r,F,t){
  const b=clamp(F.boese),l=clamp(F.freundlich),h=clamp(F.staunen),dx=F.steer*r*.16;
  E(g,'#83395f',x,y+r*.04,r*1.06,r*1.08);E(g,'#d9735a',x,y,r,r*1.02);E(g,'#241333',x+dx*.4,y+r*.08,r*.79,r*.83);
  const X=x+dx,Y=y+r*.14;E(g,b>.5?'#e0805f':'#f2bd8f',X,Y,r*.7,r*.72);
  if(l>.25)for(const k of[-1,1])E(g,'#e88a6a',X+k*r*.42,Y+r*.2,r*.14,r*.09);
  P(g,'#3a1c48',[X-r*.72,Y-r*.02,X-r*.66,Y-r*.5,X-r*.2,Y-r*.76,X+r*.35,Y-r*.74,X+r*.68,Y-r*.42,X+r*.72,Y-r*.02,X+r*.52,Y-r*.36,X+r*.18,Y-r*.42,X-r*.1,Y-r*.34,X-r*.45,Y-r*.4]);
  for(const k of[-1,1]){const u=X+k*r*.28+dx*.5,v=Y+r*.02,lid=k<0?F.lidL:F.lidR,w=Math.max(1,r*.09);
    if(lid>.6)L(g,'#241333',w,[u-r*.12,v,u+r*.12,v+r*.03]);else{E(g,'#fff3cf',u,v,r*.15,r*(.15+h*.06));E(g,'#241333',u+dx*.3,v,r*.09,r*(.12+h*.03))}
    const m=v-r*(.24+h*.12);L(g,'#241333',w*1.1,[u-k*r*.15,m+b*r*.13-l*r*.02,u+k*r*.17,m-b*r*.07])}
  if(h>.5)E(g,'#83395f',X,Y+r*.42,r*.1,r*.14);else{const u=l-b;L(g,'#83395f',Math.max(1,r*.09),[-1,-.75,-.4,0,.4,.75,1].flatMap(k=>[X+k*r*.26,Y+r*(.4+u*(.1-.2*k*k))]))}
}
S.nah={bg(g){himmel(g,'#0b0712','#1a1f45','#3a1c48','#5a2a5a');sterne(g,46,60);P(g,lin(g,0,110,0,192,'#4a4450','#170d22'),[0,126,40,112,92,128,150,108,206,126,256,110,256,192,0,192]);
  for(let i=0;i<44;i++){const x=hash(i)*W,y=138+hash(i+7)*50,s=5+hash(i+3)*13;g.save();g.translate(x,y);g.rotate(hash(i+20)*3);R(g,['#2b2730','#4a4450','#5a2a5a','#7a4a3a','#0e2a33'][i%5],-s/2,-s/2,s,s*.6);g.restore()}},
 fg(g,t,p){const a=clamp(p.an||0),x=116,y=62,w=98,h=84,X=x+w*.06,Y=y+h*.09,q=w*.7,v=h*.8;
  P(g,'#170d22',[96,192,104,140,224,140,234,192]);glow(g,x+w/2,y+h/2,96,'#67bfa6',a*(.5+.06*Math.sin(t*9)));
  selbst(g,x,y,w,h,p.echo||p.F||{boese:0,freundlich:0,staunen:0,mund:0,spuck:0,lidL:0,lidR:0,steer:0},t);
  if(a<1){R(g,'#08161c',X,Y,q,v);if(a>0){const k=Math.min(1,a*1.6),m=clamp((a-.6)/.4);R(g,m>.5?'#b4e6c6':'#fff3cf',X+q/2*(1-k),Y+v/2-1-v*.46*m,q*k,2+v*.92*m)}}
  if(p.mina){const n=clamp(p.mina),mx=72-(1-n)*90,my=104+Math.sin(t*1.8)*1.2;P(g,lin(g,mx-34,0,mx+34,0,'#f0a062','#d9735a','#83395f'),[mx-20,my+24,mx+20,my+24,mx+38,192,mx-38,192]);R(g,'#fbd28a',mx-1.5,my+30,3,60);
   minaKopf(g,mx,my,31,p.vor||{boese:0,freundlich:.25,staunen:0,lidL:t%4.3<.13?1:0,lidR:t%4.3<.13?1:0,steer:.5},t)}}};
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
  if(!p.klein&&!p.ohneMarke){const mx=Math.round(x)-14,my=Math.round(y)+157;L(g,'#a79ca0',1.4,[mx+14,my-3,mx+14,my]);R(g,'#0b0712',mx-1,my-1,31,11);R(g,'#fbd28a',mx,my,29,9);R(g,'#f0a062',mx,my+8,29,1);[27566,23407,31183,29842,31143,27565].forEach((b,i)=>{for(let k=0;k<15;k++)if(b>>14-k&1)R(g,'#241333',mx+3+i*4+k%3,my+2+(k/3|0),1,1)})}
  // Körpersprache (zeichen): drohen, angst, schiefL, schiefR
  const Z=p.zeichen,A=Z==='angst'?.1:Z==='drohen'?1:a;g.save();if(Z==='schiefL'||Z==='schiefR'){g.translate(x,y+120);g.rotate((Z==='schiefL'?-1:1)*(.3+Math.sin(t*2.4)*.03));g.translate(-x,-y-120)}else if(Z==='angst'&&!p.ruhe)g.translate(Math.sin(t*34)*1.1,0);
  // Ohren
  const o=Z==='angst'?24:Z==='drohen'?-9:(1-a)*20;P(g,'#4a4450',[x-44,y+70,x-52-o*.8,y+26+o*1.6,x-18,y+54]);P(g,'#4a4450',[x+44,y+70,x+52+o*.8,y+26+o*1.6,x+18,y+54]);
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
  const c=A>.3?'#f0443c':'#fbd28a';
  for(const s of[-1,1]){glow(g,x+s*24,y+78,Z==='drohen'?34:26,c,.7);E(g,'#170d22',x+s*24,y+78,11,8);E(g,c,x+s*24,y+78,8,A>.3?5:7);E(g,A>.3?'#fff3cf':'#170d22',x+s*24+p.steer*3,y+78,A>.3?2:4);
   P(g,'#4a4450',[x+s*10,y+66+A*8,x+s*38,y+66-A*3,x+s*38,y+60,x+s*10,y+60])}
  g.restore();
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
  const Z=p.zeichen,gy=Z==='brille'?9:0; // Körperzeichen: will (Hand auf), stempel (Stempel oben), brille (auf der Nasenspitze)
  for(const s of[-1,1]){if(gy){E(g,'#fff3cf',x+s*10,86+y,5.5,5);L(g,'#6e1424',2,[x+s*4,74+y,x+s*16,73+y])}
   P(g,'#14444c',[x+s*2,84+y+gy,x+s*19,79+y+gy,x+s*17,95+y+gy,x+s*6,96+y+gy]);P(g,Z==='stempel'?'#f0443c':'#b4e6c6',[x+s*4,86+y+gy,x+s*16,82+y+gy,x+s*15,93+y+gy,x+s*7,94+y+gy]);
   E(g,'#0b0712',x+s*10+p.steer*2,(gy?86:89)+y,2,a>.4||Z?2.2:3);if(!gy)L(g,'#6e1424',2,Z==='stempel'?[x+s*3,84+y,x+s*17,75+y]:Z==='will'?[x+s*4,77+y,x+s*16,76+y]:[x+s*4,80+y-(1-a)*3,x+s*16,75+y+(1-a)*3]);E(g,'#d9735a',x+s*13,101+y+gy*.4,4,2.5)}
  if(p.weg)for(const s of[-1,1]){P(g,'#f0a062',[x+s*4,86+y,x+s*16,82+y,x+s*15,93+y,x+s*7,94+y]);L(g,'#6e1424',1.4,[x+s*5,92+y,x+s*15,91+y])}
  P(g,'#d9735a',[x,90+y,x-3,101+y,x+3,101+y]);
  const m=Z==='will'?7:Z==='stempel'?-5:mix(-3,5,1-a);if(Z==='brille'){E(g,'#6e1424',x,110+y,4,5)}else{g.strokeStyle='#b3202f';g.lineWidth=3;g.beginPath();g.moveTo(x-9,107+y+(Z==='brille'?3:0));g.quadraticCurveTo(x,107+m+y,x+9,107+y);g.stroke()}if(p.talk>.2&&!Z)E(g,'#6e1424',x,108+m*.4+y,5,p.talk*4);
  if(Z==='will'){glow(g,x,134+y,26,'#fbd28a',.7);L(g,'#83395f',7,[x+30,140+y,x+14,142+y]);E(g,'#f0a062',x,140+y,14,5);for(let i=0;i<4;i++)R(g,'#f0a062',x-12+i*6,133+y,4,6);R(g,'#f0a062',x+12,137+y,6,3);for(const[u,v]of[[-4,-10],[6,-14],[1,-20]])R(g,'#fff3cf',x+u,128+y+v+Math.sin(t*5+u)*1.5,2,2)}
  if(Z==='stempel'){const w=Math.sin(t*9)*2;glow(g,x+44,58+y,26,'#f0443c',.7);L(g,'#83395f',7,[x+34,128+y,x+44,86+y+w]);E(g,'#f0a062',x+44,82+y+w,5,5);R(g,'#7a4a3a',x+41,58+y+w,6,22);R(g,'#b3202f',x+33,46+y+w,22,13);R(g,'#fbd28a',x+33,57+y+w,22,2)}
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
  {const Z=p.zeichen; // wach, muede, blickL, blickR
  augeGross(g,x,y+8,40,{bx:Z==='blickL'?-1.05:Z==='blickR'?1.05:p.steer*.6+Math.sin(t*.7)*.12,by:Z?.1:.35,lid:Z==='muede'?.34+Math.sin(t*1.6)*.07:Z?1:p.augelid??clamp(.55+a*.45+Math.sin(t*3)*.03),t,pup:Z==='wach'?.45:Z==='weit'?1.8:1,iris:Z==='wach'?['#fbd28a','#f0443c','#b3202f','#241333']:Z==='weit'?['#fff3cf','#b4e6c6','#67bfa6','#14444c']:['#fff3cf','#fbd28a','#d9735a','#6e1424']});if(Z==='weit')glow(g,x,y+8,60,'#b4e6c6',.5);
  if(Z==='wach')glow(g,x,y+8,60,'#f0443c',.6)}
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
  for(const s of[-1,1]){E(g,rad(g,s*22-3,-8,14,'#fff3cf','#d8cdc6','#756c76'),s*22,-5,13);const q=t*2*s*a+p.steer;if(p.zeichen){const Z=p.zeichen;if(Z==='staunt')E(g,'#fff3cf',s*22,-7,16);E(g,'#170d22',s*22,Z==='traurig'?-1:Z==='staunt'?-9:-5,Z==='staunt'?5:8);if(Z==='lacht')L(g,'#170d22',3,[s*22-11,-2,s*22,-12,s*22+11,-2]);if(Z==='sauer'){L(g,'#f0443c',4,[s*35,-19,s*9,-9]);glow(g,s*22,-5,14,'#f0443c',.5)}if(Z==='traurig'){P(g,'#b04e5e',[s*22-15,-20,s*22+15,-20,s*22+s*15,-6,s*22-s*15,-15]);const k=(t*.6+(s>0?.5:0))%1;E(g,'#86a5d6',s*26,6+k*26,2.4,4)}}else{E(g,'#170d22',s*22,-5,8);L(g,'#f0443c',2,[s*22,-5,s*22+Math.cos(q)*7,-5+Math.sin(q)*7])}}
  if(p.zeichen==='traurig'){L(g,'#fff3cf',4,[-26,32,-14,23,0,20,14,23,26,32])}else if(p.zeichen==='staunt'){E(g,'#fff3cf',0,24,10,11);E(g,'#241333',0,24,6,7)}else if(p.zeichen==='sauer'){R(g,'#fff3cf',-26,17,52,10);for(let i=1;i<7;i++)R(g,'#241333',-26+i*7.4,17,1.5,10);R(g,'#241333',-26,21.5,52,1.5)}else{
  g.fillStyle='#fff3cf';g.beginPath();const j=p.zeichen==='lacht'?22:8+p.talk*12;g.moveTo(-36,12);g.quadraticCurveTo(0,16+(a-.5)*10,36,12);g.quadraticCurveTo(28,20+j*a+6,0,20+j*a+6);g.quadraticCurveTo(-28,20+j*a+6,-36,12);g.fill();
  for(let i=0;i<11;i++)R(g,'#241333',-31+i*6,10,1,34);L(g,'#241333',1,[-36,20,36,20])}
  if(a<.5){L(g,'#0b0712',1,[-48,-34,-30,-22,-36,-8]);}g.restore();
  if(a<.6)for(let i=0;i<5;i++){const k=(t*.8+i/5)%1;g.globalAlpha=1-k;E(g,'#a79ca0',x+20+i*5+k*14,42-k*36,3+k*6);g.globalAlpha=1}
 }};
let kuecheW=0;
S.kueche={bg(g){R(g,lin(g,0,0,0,150,'#3a1c48','#5a2a5a','#7a4a3a'),0,0,W,150);for(let x=6;x<W;x+=18)for(let y=6;y<130;y+=18)E(g,'#83395f',x+(y/18%2)*9,y,1.6);
  R(g,'#241333',18,22,74,70);R(g,lin(g,0,26,0,88,'#1a1f45','#83395f','#f0a062'),22,26,66,62);g.save();g.beginPath();g.rect(22,26,66,62);g.clip();g.translate(10,-32);werk(g,120,77,'#241333',.6);g.restore();
  R(g,'#241333',54,26,2,62);R(g,'#241333',22,54,66,2);P(g,'#d9735a',[14,18,40,18,26,60,16,96]);P(g,'#d9735a',[96,18,70,18,84,60,94,96]);
  R(g,'#241333',176,34,66,4);for(let i=0;i<5;i++){R(g,['#35908a','#fbd28a','#b04e5e','#86a5d6','#d8cdc6'][i],180+i*12,34-10-(i%2)*4,8,10+(i%2)*4)}
  R(g,'#241333',196,52,30,36);R(g,'#fbd28a',198,54,26,32);E(g,'#7a4a3a',206,68,5,6);E(g,'#d9735a',216,73,4,4.5);R(g,'#83395f',201,75,10,11);R(g,'#f0a062',212,78,8,8);
  E(g,'#241333',158,50,11,11);E(g,'#d8cdc6',158,50,9,9);for(let i=0;i<12;i++)R(g,'#7a4a3a',157.5+Math.sin(i/6*Math.PI)*7.4,49.5-Math.cos(i/6*Math.PI)*7.4,1,1); // die Uhr, die steht
  R(g,'#0b0712',186,104,50,54);R(g,'#2b2730',188,106,46,52);R(g,'#4a4450',184,102,54,4);R(g,'#4a4450',206,80,8,22);R(g,'#0b0712',193,118,34,24);for(let i=0;i<3;i++)E(g,'#a79ca0',196+i*12,111,1.6)}, // der Herd
 /* Hier gibt es keine Punkte. Je näher sie dem Erinnern kommt, desto wärmer wird es: Licht, Herd, ihr Gesicht. Am Ende geht die Uhr wieder
    p.nah: eben hat ein Gesicht gepasst. p.frage: eben nicht, sie überlegt */
 fg(g,t,p){const a=p.hp,x=128,y=Math.sin(t*1.1)*1.2;kuecheW+=((1-a)-kuecheW)*.05;const w=kuecheW,n=p.nah||0,q=p.frage||0,ff=p.F||{},geht=a<=.01;
  g.globalAlpha=.3*(1-w);R(g,'#0b0712',0,0,W,160);g.globalAlpha=1;glow(g,210,132,18+34*w+14*n,'#f0a062',.25+.6*w);
  for(let i=0;i<6;i++){const k=.25+.75*w+.3*n,f=p.ruhe?.7:.6+.4*Math.sin(t*(5+i)+i*2);P(g,i%2?'#f0a062':'#d9735a',[195+i*5,142,198+i*5,142-(4+15*f)*k,202+i*5,142])}for(let i=0;i<5;i++)R(g,'#2b2730',193+i*8,118,1.6,24);
  const sek=geht?(p.ruhe?t/4|0:t|0)*Math.PI/30:0;L(g,'#241333',1.4,[158,50,158-4,50-3]);L(g,'#241333',1,[158,50,158+2+(geht?.6:0),50-7]);L(g,'#b04e5e',.8,[158,50,158+Math.sin(2.2+sek)*7,50-Math.cos(2.2+sek)*7]);
  glow(g,128,30,104+34*w+16*n,'#f0a062',.3+.28*w+.14*n);L(g,'#170d22',1.5,[128,0,128,16]);P(g,'#35908a',[114,28,142,28,134,14,122,14]);E(g,'#fff3cf',128,29,6,3);
  P(g,lin(g,0,110,0,170,'#35908a','#14444c'),[x-48,170,x-38,126+y,x-14,112+y,x+14,112+y,x+38,126+y,x+48,170]);
  P(g,'#d8cdc6',[x-24,118+y,x,150+y,x+24,118+y,x+30,128+y,x,166+y,x-30,128+y]);for(let i=0;i<9;i++)E(g,'#a79ca0',x-28+i*7,130+y+(4-Math.abs(4-i))*7,1.2);
  R(g,'#d9735a',x-7,102+y,14,13);
  E(g,'#a79ca0',x,60+y,11,9);E(g,'#d8cdc6',x-2,58+y,8,6);E(g,'#a79ca0',x,80+y,25,23);
  E(g,lin(g,x-20,60,x+20,110,'#fbd28a','#f0a062','#d9735a'),x,88+y,19,22);
  P(g,'#d8cdc6',[x-20,84+y,x-14,68+y,x,64+y,x+14,68+y,x+20,84+y,x+8,73+y,x-8,73+y]);
  for(const s of[-1,1]){const zu=p.want==='zu'&&p.prog>.05;
   E(g,'#d9735a',x+s*8,86+y,6,4.5);if(zu)L(g,'#7a4a3a',1.4,[x+s*4,87+y,x+s*8,89+y,x+s*12,87+y]);else{E(g,'#fff3cf',x+s*8,86+y,5,3.4);g.globalAlpha=1-a;E(g,'#14444c',x+s*8+p.steer,86+y,2.6);E(g,'#0b0712',x+s*8+p.steer,86+y,1.3);g.globalAlpha=1}
   L(g,'#a79ca0',1.6,[x+s*4,79+y-(ff.staunen||0)*2.4*w-(s>0?q*2.6:0),x+s*12,79+y+a*1.5-(ff.staunen||0)*2*w-(s>0?q*2:-q)]);if(w>.1){g.globalAlpha=Math.min(.55,.3*w+.35*n);E(g,'#b04e5e',x+s*13,97+y,3.4,2.2);g.globalAlpha=1}L(g,'#d9735a',1,[x+s*12,93+y,x+s*15,97+y]);L(g,'#d9735a',1,[x+s*7,96+y,x+s*10,102+y])}
  P(g,'#d9735a',[x,86+y,x-3,96+y,x+3,96+y]);const m=mix(-1,5,1-a)+((ff.freundlich||0)*2+n*1.4)*(.3+.7*w)-q*1.5;g.strokeStyle='#b04e5e';g.lineWidth=2;g.beginPath();g.moveTo(x-7,102+y);g.quadraticCurveTo(x,102+m+y,x+7,102+y);g.stroke();if(p.talk>.3)E(g,'#6e1424',x,103+m*.4+y,3,p.talk*2.6);
  R(g,lin(g,0,158,0,192,'#7a4a3a','#241333'),0,158,W,34);R(g,'#d9735a',0,158,W,2);
  E(g,'#d8cdc6',176,162,13,3);R(g,'#86a5d6',167,146,18,15);E(g,'#86a5d6',186,153,4,5);E(g,'#7a4a3a',176,146,9,2);
  for(let i=0;i<5;i++){const k=(t*.25+i/5)%1;g.globalAlpha=.4*(1-k);E(g,'#fff3cf',176+Math.sin(k*7+i)*5,142-k*36,3+k*4)}g.globalAlpha=1;
  fernseher(g,40,126,44,36,t,p)}};
S.treppe={bg(g){R(g,rad(g,128,60,150,'#83395f','#3a1c48','#0b0712'),0,0,W,H);
  for(let i=0;i<13;i++){const r=26+i*i*1.5+i*5;g.strokeStyle=i%2?'#241333':'#5a2a5a';g.lineWidth=2+i*.7;g.beginPath();g.ellipse(128,60+i*4,r,r*.62,0,0,TAU);g.stroke()}
  for(let i=0;i<34;i++){const a=i*.42,r=24+i*4.6,x=128+Math.cos(a)*r,y=60+i*2.6+Math.sin(a)*r*.6;P(g,i%2?'#4a4450':'#756c76',[x,y,x+8+i*.5,y-2,x+9+i*.6,y+2+i*.1,x+1,y+4+i*.1])}},
 fg(g,t,p){glow(g,128,58,56,'#f0443c',.8);E(g,'#fff3cf',128,58,13,8);E(g,'#b3202f',128+p.steer*3,58,5.5);E(g,'#0b0712',128+p.steer*3,58,2);
  const lk=p.lenk,n=p.fort?6:30+p.hp*90,cx=lk?128+lk.g*100:p.welle?128+p.welle*(100-(p.ring||0)*70):128+p.steer*70;
  if(lk){const zx=128+lk.ziel*100,f=.7+.3*Math.sin(t*6);glow(g,zx,96,30+lk.k*26,'#fbd28a',.55+lk.k*.4);E(g,'#fff3cf',zx,96,5+lk.k*4);for(let i=0;i<8;i++){const q=i/8*TAU+t;L(g,'#fbd28a',1.2,[zx+Math.cos(q)*9*f,96+Math.sin(q)*9*f,zx+Math.cos(q)*15*f,96+Math.sin(q)*15*f])}if(lk.gefahr)glow(g,128,150,70,'#f0443c',.5)} // das Licht, zu dem man den Schwarm führt
  for(let i=0;i<n;i++){const q=t*(.8+hash(i)*.9)+i*2.4,r=14+hash(i+6)*56,s=1+hash(i+2)*2.6,x=cx+Math.cos(q)*r*(lk?.8-lk.k*.4:1.25)-(lk?0:p.steer*hash(i)*40),y=104+Math.sin(q*1.27)*r*(lk?.6-lk.k*.3:.8),f=(1.5+Math.abs(Math.sin(t*13+i))*4)*s/1.6,c=['#d8cdc6','#a79ca0','#fbd28a','#756c76'][i%4];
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
  const Z=p.zeichen; // angst, gier, muede, suchtL, suchtR
    augeGross(g,x+(Z==='angst'&&!p.ruhe?Math.sin(t*31)*1.2:0),y,58,{bx:p.lenk?p.lenk.g*1.05:Z==='suchtL'?-1.05:Z==='suchtR'?1.05:p.steer*.7+Math.sin(t*.9)*.18,by:.12+Math.cos(t*.6)*.1,lid:Z==='muede'?.38+Math.sin(t*1.5)*.06:p.augelid??1,t,pup:Z==='gier'?1.75:p.angst||Z==='angst'?.42:Z==='hell'?1.2:1,iris:p.gut||Z==='hell'?['#fff3cf','#b4e6c6','#35908a','#14444c']:['#fbd28a','#f0443c','#6e1424','#241333']});if(Z==='hell')glow(g,x,y,70,'#b4e6c6',.55);
  if(p.lenk){const zx=128+p.lenk.ziel*84,zy=34,k=p.lenk.k,f=.8+.2*Math.sin(t*6);glow(g,zx,zy,20+k*24,'#fbd28a',.7+k*.3);E(g,'#fff3cf',zx,zy,4+k*3);L(g,'#fff3cf',1.4,[zx-(10+k*6)*f,zy,zx+(10+k*6)*f,zy]);L(g,'#fff3cf',1.4,[zx,zy-(10+k*6)*f,zx,zy+(10+k*6)*f]);} // das Licht, zu dem man seinen Blick führt. Auf dem Handy liegt es vor dem Auge, damit man es sieht
  if(p.bruch){for(let i=0;i<11;i++){const q=i/11*TAU+.3;L(g,'#fff3cf',1.6,[x,y,x+Math.cos(q)*24,y+Math.sin(q+.2)*24,x+Math.cos(q+.2)*58,y+Math.sin(q)*56])}}
  if(p.traene||Z==='angst'){const k=(t*.35)%1;E(g,'#86a5d6',x-20,y+44+k*70,3.5,6);E(g,'#fff3cf',x-21,y+42+k*70,1,2)}
  // Beim Lenken stehen Mina und der Wagen weiter oben und weiter innen: Hochkant-Handys zeigen nur die Bildmitte, und unten liegt die Ansage
  if(p.lenk?.gefahr){glow(g,76,140,44,'#f0443c',.8);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.34;P(g,'#f0443c',[x-24,y+30,x-4,y+40,102,158,54,158]);g.restore()} // es hat Mina im Blick
  if(p.lenk){E(g,'#0b0712',82,158,34,4);mina(g,68,157,t,{wagen:1,lid:p.lid,hoch:p.lenk.gefahr})}else mina(g,40,190,t,{wagen:1,lid:p.lid});rauch(g,200,96,t,'#5a2a5a',.8)}};
S.dunkel={bg(g){R(g,'#0b0712',0,0,W,H)},fg(g,t,p){const r=20+(p.prog||0)*90;glow(g,128,96,r*(1+.08*Math.sin(t*2)),'#83395f',.8);glow(g,128,96,r*.4,'#f0a062',.6);
  for(let i=0;i<40*(p.prog||0);i++){const q=i*2.4+t*.2,d=30+hash(i)*80;R(g,'#fbd28a',128+Math.cos(q)*d*1.3|0,96+Math.sin(q)*d*.9|0,1,1)}}};
S.morgen={bg(g){himmel(g,'#4b66a8','#86a5d6','#fbd28a','#fff3cf');E(g,'#fff3cf',150,112,20);glow(g,150,112,100,'#fbd28a',.7);werk(g,122,11,'#83395f',.9,0);P(g,'#5a2a5a',[62,126,66,58,76,58,80,126]);},
 fg(g,t,p){if(p.offen){glow(g,71,52,20,'#67bfa6',.35);E(g,'#fff3cf',71,52,10,7);E(g,'#35908a',74,53,5);E(g,'#0b0712',75,53,2.2);R(g,'#fff3cf',73,50,1.5,1.5);L(g,'#5a2a5a',1.5,[61,51,66,46,71,45,77,46,81,51])}else if(!p.bruch){E(g,'#d8cdc6',71,52,10,8);L(g,'#5a2a5a',1.5,[62,53,71,57,80,53])}else for(let i=0;i<30;i++){const k=(t*.12+hash(i))%1;R(g,'#fff3cf',hash(i+4)*W|0,k*120|0,1.5,1.5)}
  wasser(g,122,70,t,'#d9735a','#1f666a',['#fff3cf','#fbd28a','#b4e6c6']);
  for(let i=0;i<7;i++){const x=(hash(i)*W+t*9)%(W+20)-10,y=24+hash(i+3)*40,f=Math.sin(t*6+i)*3;L(g,'#3a1c48',1,[x-5,y-f,x,y,x+5,y-f])}
  P(g,'#241333',[0,168,70,160,150,164,256,158,256,192,0,192]);
  g.save();g.translate(200,166);g.scale(.95,.95);hund(g,0,0,t);g.restore();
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
/* Abendbesuch für alle, die mitten im Kampf mutig waren: ganz klein unten am Weg, mit einem Schein um sich (p.besuch) */
const besuch=(g,t,p,x,y,s)=>{const w=p.besuch;if(!w)return;glow(g,x,y+4,26,'#fbd28a',.55+.1*Math.sin(t*2));g.save();g.beginPath();g.rect(x-22,y-30,44,52);g.clip();gast(g,w,t,{zeichen:{bruecke:'will',laterne:'muede',sender:'lacht'}[w]},x,y,s);g.restore()};
const gast=(g,wer,t,p,x,y,s,r=0)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);g.translate(-128,-90);S[wer].fg(g,t,{hp:.2,hit:0,talk:p.talk||0,steer:0,zeichen:p.zeichen,klein:p.zeichen});g.restore()};
/* Im Finale schauen die Freunde durch einen hellen Kreis herein: p.freund={n,z,k} */
const FREUNDE={tor:[128,90,.62],laterne:[128,88,.62],sender:[128,84,.66]};
function freund(g,t,f){const r=64*Math.min(1,f.k*3);if(r<1)return;g.save();g.fillStyle='#fbd28a';g.beginPath();g.arc(128,88,r+3,0,TAU);g.fill();g.beginPath();g.arc(128,88,r,0,TAU);g.clip();R(g,rad(g,128,80,80,'#5a2a5a','#3a1c48','#170d22'),0,0,W,H);const[x,y,s]=FREUNDE[f.n];gast(g,f.n,t,{zeichen:f.z},x,y,s);g.restore()}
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
function deko(g,name,t,p){const h=HALT[name];if(!h||!p.deko?.length||p.zeichen||p.freund)return;const y=(name==='tor'?(1-p.hp)*16:0)+Math.sin(t*2)*1.2+p.hit*4,s=name==='auge'?1.7:1.35;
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
  const x=w/2+f.steer*w*.13,y=h/2+2+(f.nick||0)*h*.11,s=h/64,q=f.steer*5*s;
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
  if(p.freund)freund(g,t,p.freund);
  deko(g,name,t,p);
  if(p.kuh){const k=p.kuh.k;if(p.kuh.ziel)kuh(g,mix(-50,122,k),mix(24,84,k),1.1+k*.9,t);else kuh(g,mix(-50,310,k),62+Math.sin(k*9)*16,1.7,t)}
  if(p.wurf){const k=p.wurf.k,q=k*k;wurf(g,name,128+p.wurf.dir*q*96,88+q*66,3+q*38,t,p.gold)}
  if(p.konter>0){const k=1-p.konter;wurf(g,name,mix(128+p.konterDir*50,128,k),mix(150,88,k),34*(1-k)+4,t*3,p.gold)}
  if(p.platsch>0){g.globalAlpha=Math.min(1,p.platsch*1.4);for(let i=0;i<14;i++){const a=i/14*TAU+.2,l=50+hash(i)*110;L(g,i%2?'#fff3cf':'#f0443c',1.6,[128,110,128+Math.cos(a)*l*.4,110+Math.sin(a+.1)*l*.4,128+Math.cos(a+.14)*l,110+Math.sin(a)*l])}g.globalAlpha=1}
  if(p.helfer){const k=p.helfer=Math.min(2,p.helfer+.09),q=Math.min(1,(k-1)*2.4); // Mina springt ins Bild und hält die Hände auf
    g.save();g.translate(mix(-40,128,q),188-Math.sin(q*Math.PI)*70);g.scale(3.2,3.2);mina(g,0,0,t,{hoch:1});g.restore();glow(g,mix(-40,128,q),110,90,'#f0a062',.45)}
  if(p.ziel?.x!=null){const z=p.ziel;wurf(g,name,z.x,z.y+Math.sin(t*5)*3,13,t,false);L(g,'#fbd28a',1,[z.x-20,z.y+24,z.x-20+40*z.k,z.y+24])}
  if(p.kreuz!=null){const x=p.kreuz;for(const[c,w]of[['#0b0712',4],['#b4e6c6',1.6]]){L(g,c,w,[x-15,70,x-6,70]);L(g,c,w,[x+6,70,x+15,70]);L(g,c,w,[x,55,x,64]);L(g,c,w,[x,76,x,85])}}
  for(const f of p.spucke||[]){const k=f.k;tropfen(g,mix(128,f.x,k),mix(190,70,k)-Math.sin(k*Math.PI)*30,mix(13,4,k))}
  if(p.kraft!=null){const y=mix(172,96,p.kraft),w=p.ruhe?5:5+Math.sin(t*40)*1.5; // Blick gegen Blick
    g.save();g.globalCompositeOperation='lighter';g.fillStyle='#f0443c';g.beginPath();g.moveTo(128-3,88);g.lineTo(128+3,88);g.lineTo(128+w*1.8,y);g.lineTo(128-w*1.8,y);g.fill();
    g.fillStyle='#67bfa6';for(const s of[-1,1]){g.beginPath();g.moveTo(128+s*34-w,192);g.lineTo(128+s*34+w,192);g.lineTo(128+w*.8,y);g.lineTo(128-w*.8,y);g.fill()}g.restore();
    const u=p.ruhe?0:t;glow(g,128,y,34+Math.sin(u*30)*6,'#fff3cf',p.ruhe?.5:1);for(let i=0;i<14;i++){const a=u*7+i*2.4,l=8+hash(i+(u*12|0))*26;L(g,i%2?'#fff3cf':'#fbd28a',1,[128+Math.cos(a)*6,y+Math.sin(a)*4,128+Math.cos(a)*l,y+Math.sin(a)*l*.7])}}
}
/* Nachtfahrt: Mina zieht, Rost läuft nebenher. p.fahrt 1 heißt unterwegs, p.oben: am Hang, der Fluss voller Sterne */
S.nacht={bg(g){himmel(g,'#0b0712','#1a1f45','#2c3a74','#4b66a8');sterne(g,110,104)},
 fg(g,t,p){const f=p.fahrt?t*16:0;
  if(p.oben){E(g,'#fff3cf',196,34,11);glow(g,196,34,60,'#86a5d6',.5);werk(g,104,31,'#1a1f45',.5,0);schlot(g,62,106,34,t,.25);
   R(g,lin(g,0,104,0,160,'#2c3a74','#1a1f45','#0b0712'),0,104,W,60);for(let i=0;i<90;i++){const y=106+hash(i+2)*50,a=.35+.65*Math.abs(Math.sin(t*(.6+hash(i)*.8)+i));g.globalAlpha=a;R(g,hash(i+5)>.6?'#fff3cf':'#86a5d6',hash(i)*W+Math.sin(t*.4+i)*2|0,y|0,hash(i+7)>.8?3:1,1)}g.globalAlpha=1;for(let i=0;i<9;i++)R(g,'#fff3cf',196-9+Math.sin(t+i)*3+i%3*5|0,108+i*5,8-i*.6,1);
   P(g,'#0b0712',[0,160,60,152,150,156,256,146,256,192,0,192])}
  else{for(let i=0;i<7;i++){const x=(i*52-f*.35)%364,q=x<-54?x+364:x;P(g,'#170d22',[q-50,160,q,112+hash(i)*22,q+54,160])}
   P(g,'#0b0712',[0,160,256,160,256,192,0,192]);for(let i=0;i<26;i++){const x=(hash(i)*280-f*1.6)%280;R(g,'#241333',(x<-10?x+280:x)|0,166+hash(i+3)*20|0,3+hash(i+6)*6,1)}}
  if(p.oben){pilz(g,206,166,.9,t);pilz(g,214,169,.55,t+4,.15)}
  if(p.stern){glow(g,92,30,22,'#fff3cf',.7);L(g,'#fff3cf',1,[86,30,98,30]);L(g,'#fff3cf',1,[92,24,92,36]);E(g,'#fff3cf',92,30,1.8)}
  const h=p.fahrt?Math.abs(Math.sin(t*7))*1.1:0;L(g,'#4a4450',1.2,[150,164,172,158]);mina(g,176,172,t,{geht:p.fahrt});wagen(g,128,172-h,t,{lid:p.lid});g.save();g.translate(82,173-(p.fahrt?Math.abs(Math.sin(t*9))*1.4:0));g.scale(.95,.95);hund(g,0,0,p.fahrt?t:t*.35);g.restore();glow(g,128,150,54,'#67bfa6',.35)}};
/* Blick durchs Ofenrohr. p.klar 0 bis 1: erst sieht man alles doppelt. p.ziel 0 Mond, 1 Stern. p.meiner 0 bis 1: der Stern wird heller */
S.rohr={bg(g){R(g,'#0b0712',0,0,W,H)},
 fg(g,t,p){const k=p.klar||0,z=p.ziel||0,m=p.meiner||0,dx=(1-k)*22+Math.sin(t*.7)*(1-k)*3,ax=mix(0,-58,z)+Math.sin(t*.5)*1.5,ay=mix(0,34,z)+Math.cos(t*.4)*1.2;
  g.save();g.beginPath();g.arc(128,96,84,0,TAU);g.clip();R(g,rad(g,128,96,100,'#2c3a74','#1a1f45','#0b0712'),0,0,W,H);
  for(const s of k>.97?[0]:[-1,1]){g.save();g.globalAlpha=s?.55:1;g.translate(ax+s*dx,ay+s*dx*.18);
   for(let i=0;i<70;i++)R(g,hash(i+2)>.7?'#fff3cf':'#86a5d6',hash(i)*340-30|0,hash(i+40)*260-50|0,1,1);
   glow(g,112,104,76,'#86a5d6',.5);E(g,'#d8cdc6',112,104,38);E(g,'#fff3cf',108,100,34);for(const[x,y,r]of[[100,92,7],[122,112,9],[96,118,5],[126,88,4],[110,106,3]]){E(g,'#d8cdc6',x,y,r);E(g,'#a79ca0',x+1,y+1,r*.7)}
   const q=.75+.25*Math.sin(t*2.1),h=2+m*5;glow(g,186,62,14+m*32,'#fff3cf',.45+m*.5);L(g,'#fff3cf',1,[186-h*2*q,62,186+h*2*q,62]);L(g,'#fff3cf',1,[186,62-h*2*q,186,62+h*2*q]);E(g,'#fff3cf',186,62,1.5+m*1.6);g.restore()}
  g.restore();
  for(const[r,c,w]of[[86,'#2b2730',6],[92,'#756c76',6],[98,'#4a4450',7],[106,'#2b2730',10]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(128,96,r,0,TAU);g.stroke()}for(let i=0;i<10;i++){const a=i/10*TAU+.2;E(g,'#a79ca0',128+Math.cos(a)*92,96+Math.sin(a)*92,1.6)}}};
/* Das Zelt der Zauberin. p.draussen: 1 Zelt an der Mauer, 2 nur noch Mauer mit Plakat. p.lichter [{x,y,fest,heb}], p.zeiger {x,y,k}, p.herz 0 bis 1 */
const HERZ=[[128,100],[106,82],[98,61],[112,46],[144,46],[158,61],[150,82]];
function herzLinie(g,k,t){if(k<=0)return;const s=1+Math.sin(t*3.2)*.035*k,f=(x,y)=>[128+(x-128)*s,72+(y-72)*s];g.save();g.globalAlpha=k;glow(g,128,72,70,'#f0443c',.55+.15*Math.sin(t*3.2));g.beginPath();g.moveTo(...f(128,102));g.bezierCurveTo(...f(104,84),...f(92,70),...f(98,56));g.bezierCurveTo(...f(104,40),...f(122,42),...f(128,58));g.bezierCurveTo(...f(134,42),...f(152,40),...f(158,56));g.bezierCurveTo(...f(164,70),...f(152,84),...f(128,102));g.fillStyle='#b3202f';g.fill();g.strokeStyle='#fbd28a';g.lineWidth=2;g.stroke();g.restore()}
/* Ein kleiner Fliegenpilz. Meistens schläft er. Manchmal macht er ein Auge auf, guckt dich an und tut dann so, als wäre nichts gewesen */
function pilz(g,x,y,s,t,leucht=.3){const q=(t+x)%11,auf=q>7&&q<9.2,w=Math.sin(t*1.1+x)*.05;g.save();g.translate(x,y);g.rotate(w);g.scale(s,s);glow(g,0,-9,20,'#f0443c',leucht);
  P(g,'#d8cdc6',[-3,0,-2.4,-9,2.4,-9,3,0]);E(g,'#fff3cf',0,-8,4.6,1.4);R(g,'#241333',-1.9,-4.6,1.4,auf?1.5:.6);R(g,'#241333',.6,-4.6,1.4,.6);if(auf)R(g,'#67bfa6',-1.5,-4.3,.7,.9);
  g.fillStyle='#b3202f';g.beginPath();g.moveTo(-9,-8);g.quadraticCurveTo(-8,-18,0,-18);g.quadraticCurveTo(8,-18,9,-8);g.quadraticCurveTo(0,-5.5,-9,-8);g.fill();g.fillStyle='#f0443c';g.beginPath();g.moveTo(-7.5,-10);g.quadraticCurveTo(-6,-17,0,-17);g.quadraticCurveTo(5,-17,6,-12);g.quadraticCurveTo(-1,-11,-7.5,-10);g.fill();
  for(const[a,b,c]of[[-4.5,-11.5,1.3],[0,-14.5,1.5],[4.8,-12,1.2],[1.5,-9.2,1],[-1.8,-9,.8]])E(g,'#fff3cf',a,b,c,c*.85);g.restore()}
S.zelt={bg(g){for(let i=-9;i<9;i++)P(g,i%2?'#3a1c48':'#6e1424',[128,-34,128+i*34,192,128+(i+1)*34,192]);R(g,lin(g,0,0,0,192,'#0b071299','#0b071200','#0b0712aa'),0,0,W,H);for(let i=0;i<9;i++){const x=i*32,y=26+Math.sin(i/8*Math.PI)*9;if(i<8)L(g,'#170d22',1,[x,y,x+16,y+5,x+32,26+Math.sin((i+1)/8*Math.PI)*9])}
  R(g,'#170d22',81,29,94,86);R(g,lin(g,84,32,172,112,'#241333','#1a1f45','#170d22'),84,32,88,80);for(const[x,y]of[[86,34],[170,34],[86,110],[170,110]])E(g,'#a79ca0',x,y,1.5);R(g,'#2c3a74',88,36,80,1);P(g,'#0b0712',[172,112,164,112,172,103])},
 fg(g,t,p){if(p.draussen){R(g,'#170d22',0,0,W,H);for(let y=0;y<158;y+=9)for(let x=-12+(y/9%2)*9;x<W;x+=18)R(g,hash(x*7+y)>.5?'#2b2730':'#241333',x,y,17,8);R(g,lin(g,0,158,0,192,'#2b2730','#0b0712'),0,158,W,34);
   if(p.draussen===1){glow(g,136,120,84,'#f0a062',.6);for(let i=0;i<6;i++)P(g,i%2?'#b04e5e':'#5a2a5a',[136,62,92+i*15,160,107+i*15,160]);P(g,'#fbd28a',[136,92,126,160,146,160]);P(g,'#f0a062',[136,104,131,160,142,160]);L(g,'#756c76',1.5,[136,62,136,48]);P(g,'#f0443c',[136,48,148,52+Math.sin(t*3)*1.5,136,56])}
   else{R(g,'#0b0712',98,44,62,62);R(g,'#241333',100,46,58,58);g.save();g.translate(128,75);g.scale(.62,.62);g.translate(-128,-72);herzLinie(g,1,t);g.restore()}
   mina(g,70,176,t);wagen(g,102,178,t,p);return}
  for(let i=0;i<9;i++)glow(g,i*32,27+Math.sin(i/8*Math.PI)*9,9,['#fbd28a','#67bfa6','#f0a062'][i%3],.7+.3*Math.sin(t*2+i*2));
  const h=p.herz||0;if(h<1)for(const[i,[x,y]]of HERZ.entries())if(!(p.lichter||[]).some(l=>l.fest===i)){const n=p.nah===i||!!p.nah?.includes?.(i),z=p.zwei;if(z&&!i&&!z.ende)continue;E(g,n?'#fbd28a':z?(!i?'#fbd28a':i<4?'#67bfa6':'#f0a062'):'#4b66a8',x,y,n?3.4+Math.sin(t*9)*.6:z?2.4:1.6);E(g,'#1a1f45',x,y,n?2:z?1.3:.8)}
  // Zu zweit (p.zwei): zwei Hälften in zwei Farben, am Ende ein Flickherz. versatz: so weit sind die Hälften verrutscht, schlag: 0 bis 1
  if(p.zwei){const z=p.zwei,an=i=>(p.lichter||[]).some(l=>l.fest===i);if(h<1)for(const[a,b]of[[1,2],[2,3],[6,5],[5,4],[0,1],[0,6]])if(an(a)&&an(b))L(g,!a?'#fbd28a':a<4?'#67bfa6':'#f0a062',1.4,[...HERZ[a],...HERZ[b]]);
   if(h>0){const s=1+z.schlag*.08;g.save();g.translate(128,72);g.scale(s,s);g.translate(-128,-72);for(const k of[-1,1]){g.save();g.beginPath();g.rect(k<0?0:128,0,128,192);g.clip();g.translate(0,k*z.versatz/2);herzLinie(g,h,0);g.restore()}g.globalAlpha=h;L(g,'#6e1424',1.6,[128,58,128,100]);for(let i=0;i<6;i++)L(g,'#fbd28a',1.5,[124.5,62+i*6.6-z.versatz/2,131.5,62+i*6.6+z.versatz/2]);g.restore()}}
  else herzLinie(g,h,t);
  // Die Zauberin: Sternenhut, grauer Zopf, die Augen zu
  {const x=p.zwei?128:198,y=(p.zwei?151:120)+Math.sin(t*1.2);P(g,lin(g,0,y,0,178,'#35908a','#14444c'),[x-27,178,x-20,y+17,x-7,y+9,x+7,y+9,x+20,y+17,x+27,178]);E(g,'#f0a062',x,y-2,11,12);P(g,'#a79ca0',[x-12,y-7,x-15,y+12,x-11,y+26,x-8,y+10,x-9,y-4]);P(g,'#a79ca0',[x+12,y-7,x+13,y+7,x+9,y+4]);
   P(g,p.zwei?'#83395f':'#3a1c48',[x-18,y-8,x+18,y-8,x+9,y-15,x+13+Math.sin(t*.9)*2,y-43,x-9,y-15]);E(g,'#fbd28a',x+13+Math.sin(t*.9)*2,y-43,2.2);for(const[a,b]of[[-3,-14],[4,-20],[8,-30]])R(g,'#fbd28a',x+a,y+b,2,2);
   for(const s of[-1,1]){L(g,'#7a4a3a',1.3,[x+s*5-3,y-2,x+s*5,y-.6,x+s*5+3,y-2]);E(g,'#d9735a',x+s*6,y+3,2.2,1.4)}g.strokeStyle='#b04e5e';g.lineWidth=1.3;g.beginPath();g.moveTo(x-4,y+5);g.quadraticCurveTo(x,y+7+p.talk*2,x+4,y+5);g.stroke();if(p.talk>.3)E(g,'#6e1424',x,y+6.500,2,p.talk*1.6)}
  P(g,lin(g,0,160,0,192,'#83395f','#241333'),[18,166,238,166,256,192,0,192]);R(g,'#fbd28a',18,165,220,1.5);pilz(g,p.zwei?40:154,166,.95,t);if(p.zwei)p.zwei.leute(g,t);else mina(g,48,166,t);
  for(const l of p.lichter||[]){const y=l.y+(l.fest==null&&!l.heb?Math.sin(t*2+l.x)*1.5:0),c=l.c||'#fbd28a',q=l.gross?1.4:1;glow(g,l.x,y,(l.heb?22:13)*q,c,l.heb?.95:.6);E(g,c,l.x,y,(l.heb?3.6:2.8)*q);E(g,'#fff3cf',l.x,y,(l.heb?2.2:1.4)*q)}
  for(const{x,y,k,c='#b4e6c6',eckig}of p.zeiger?[].concat(p.zeiger):[]){g.lineWidth=1.3;g.strokeStyle=c;const r=7-k*2;if(eckig)for(const a of[-1,1])for(const b of[-1,1])L(g,c,1.5,[x+a*r,y+b*r*.4,x+a*r,y+b*r,x+a*r*.4,y+b*r]);else for(let i=0;i<4;i++){g.beginPath();g.arc(x,y,r,i*TAU/4+.35,i*TAU/4+1.2);g.stroke()}if(k>0){g.strokeStyle=p.zwei?c:'#fbd28a';g.lineWidth=2;g.beginPath();g.arc(x,y,eckig?11.5:9.500,-TAU/4,-TAU/4+TAU*k);g.stroke()}}}};
/* Die schlafende Stadt: p.nr ist das Fenster, vor dem ihr steht, p.licht 0 bis 1, wie warm es darin wird, p.hell, welche schon leuchten */
S.stadt={bg(g){himmel(g,'#0b0712','#1a1f45','#2c3a74','#5a2a5a');sterne(g,46,50);
  for(let i=0;i<9;i++){const x=i*31-12,h=92+hash(i+31)*62;R(g,i%2?'#170d22':'#241333',x,176-h,34,h);P(g,i%2?'#170d22':'#241333',[x-2,176-h,x+17,162-h,x+36,176-h]);R(g,'#0b0712',x+24,158-h,5,12);for(let k=0;k<15;k++)if(hash(i*17+k)>.35)R(g,'#0b0712',x+5+k%3*9,188-h+(k/3|0)*17,5,8)}
  R(g,lin(g,0,166,0,192,'#2b2730','#0b0712'),0,166,W,26);for(let i=0;i<50;i++)R(g,'#3a1c48',hash(i)*W|0,168+hash(i+4)*22|0,5,1)},
 fg(g,t,p){const q=p.licht||0,n=p.nr||0;schlot(g,232,70,34,t,.8);
  (p.hell||[]).forEach((w,i)=>{if(!w||i===n)return;const x=[20,206,232,8][i],y=[92,104,128,126][i];glow(g,x+5,y+6,22,'#fbd28a',.6);R(g,'#fbd28a',x,y,10,13);R(g,'#7a4a3a',x+4.5,y,1,13);R(g,'#7a4a3a',x,y+6,10,1)});
  R(g,'#3a1c48',62,24,132,126);for(let y=28;y<148;y+=8)for(let x=64+(y/8%2|0)*6;x<190;x+=13)R(g,'#241333',x,y,11,1);
  glow(g,128,86,100,'#fbd28a',.1+q*.5);R(g,'#170d22',76,36,104,92);R(g,lin(g,0,40,0,124,...(n===3&&q<.1?['#0e2a33','#08161c']:['#5a2a5a',q>.3?'#d9735a':'#3a1c48',q>.3?'#f0a062':'#241333'])),80,40,96,84);
  g.save();g.beginPath();g.rect(80,40,96,84);g.clip();
  const gesichtchen=(x,y,r,froh,c='#f0a062')=>{E(g,c,x,y,r,r*1.1);R(g,'#170d22',x-r*.45,y-1,1.6,2.4);R(g,'#170d22',x+r*.35,y-1,1.6,2.4);g.strokeStyle='#6e1424';g.lineWidth=1.4;g.beginPath();g.moveTo(x-r*.4,y+r*.45);g.quadraticCurveTo(x,y+r*(froh?.85:.2),x+r*.4,y+r*.45);g.stroke()};
  if(n===0){R(g,'#7a4a3a',86,106,84,18);R(g,'#d8cdc6',90,86,24,20);R(g,lin(g,0,96,0,124,'#4b66a8','#2c3a74'),92,98,80,26);gesichtchen(108,88-q*6,9,q>.3);P(g,'#7a4a3a',[99,82-q*6,104,76-q*6,113,76-q*6,118,82-q*6]);if(q<.4)R(g,'#4b66a8',96,91,26,14);R(g,'#170d22',150,112,16,12);if(q<.5){const z=t%3<.15?.3:1;E(g,'#fbd28a',154,118,2,1.6*z);E(g,'#fbd28a',161,118,2,1.6*z)}else{E(g,'#b04e5e',158,120,7,3);E(g,'#d9735a',163,118,4,3)}}
  else if(n===1){L(g,'#4a4450',2.5,[92,124,120,104,148,124]);R(g,'#a79ca0',86,101,70,4);P(g,'#b4e6c6',[96,101,98,92,130,92,134,101]);gesichtchen(144,66+q*2,10,q>.3);E(g,'#a79ca0',144,57+q*2,10,7);P(g,'#83395f',[132,80,156,80,162,124,128,124]);const bx=q>.3?126:112+Math.sin(t*1.4)*14;L(g,'#83395f',4,[136,86,bx+4,92]);P(g,'#756c76',[bx-8,101,bx+8,101,bx+5,92,bx-4,92]);if(q>.5){P(g,'#b4e6c6',[88,48,98,44,108,48,112,58,106,60,105,78,91,78,90,60,84,58])}}
  else if(n===2){R(g,'#7a4a3a',84,104,88,20);for(const[x,c]of[[104,'#a79ca0'],[152,'#756c76']]){P(g,x<128?'#35908a':'#b04e5e',[x-12,104,x-8,86,x+8,86,x+12,104]);gesichtchen(x+(q>.3?(x<128?3:-3):(x<128?-2:2)),76,9,q>.3);E(g,c,x,67,9,5);E(g,'#fff3cf',x,107,9,3);E(g,'#d9735a',x,106.500,6,1.6);for(let i=0;i<2;i++){const k=(t*.4+i*.5)%1;g.globalAlpha=.5*(1-k);E(g,'#fff3cf',x+Math.sin(k*6+i)*3,102-k*18,2+k*2);g.globalAlpha=1}}E(g,'#fff3cf',128,105,2.5,3)}
  else{g.globalAlpha=.25+q*.5;for(let i=0;i<16;i++)R(g,i%3?'#fbd28a':'#f0a062',84+hash(i+60)*88|0,58+hash(i+70)*40|0,2,2);g.globalAlpha=1;g.globalAlpha=.35+q*.55;gesichtchen(112,92,8,q>.3,'#d9735a');selbst(g,128,82,30,26,p.F||LEER,t,true);g.globalAlpha=1}
  g.restore();
  R(g,'#756c76',126,40,4,84);R(g,'#756c76',80,78,96,3);R(g,'#a79ca0',72,124,112,5);for(const s of[0,1])P(g,s?'#83395f':'#6e1424',s?[176,40,160+q*6,40,170+q*4,82,176,124]:[80,40,96-q*6,40,86-q*4,82,80,124]);
  if(n!==3||q<2)mina(g,40,184,t,{wagen:0});wagen(g,212,186,t,p)}};
/* Der letzte Bus, Linie 9. p.aussen: 1 an der Haltestelle, 2 fährt ab (p.ab 0 bis 1). Innen: p.fahrt, p.spiegel -1/0/1 (wohin der Fahrer im Spiegel schaut),
   p.froh 0 bis 1, p.koepfe [0 bis 1] wer schon aufschaut, p.kind {w: Miene, da: 0 bis 1}, p.dreht: der Fahrer dreht sich um */
let busWeg=0,busT=0;
const BUSLEUTE=[[80,'#83395f','#d8cdc6'],[112,'#2c3a74','#7a4a3a'],[156,'#35908a','#241333'],[188,'#b04e5e','#fbd28a']],neun=(g,c,x,y,s=1)=>{for(const[a,b,w,h]of[[0,0,3,1],[0,1,1,1],[2,1,1,3],[0,2,3,1],[0,4,3,1]])R(g,c,x+a*s,y+b*s,w*s,h*s)};
function fahrgast(g,i,k,t,h){const[x,c,haar]=BUSLEUTE[i],y=103-k*9+h,n=(1-k)*5;
  P(g,c,[x-13,150,x-10,y+14,x+10,y+14,x+13,150]);E(g,'#f0a062',x+n*.5,y+n,8.5,9.5);
  if(i===0){E(g,haar,x+n*.5,y-3+n*.4,9,7);E(g,haar,x+n*.5,y-10+n*.3,4.5,4)}                                                // Dutt
  else if(i===1){R(g,haar,x-11+n*.5,y-5+n*.5,22,3);R(g,haar,x-7+n*.5,y-13+n*.5,14,9);R(g,'#d9735a',x-7+n*.5,y-7+n*.5,14,2)} // Hut
  else if(i===2){E(g,haar,x+n*.5,y-3+n*.5,9,7.5,0,k>.5?Math.PI:0,TAU);g.strokeStyle='#f0443c';g.lineWidth=2;g.beginPath();g.arc(x+n*.5,y+n,10,Math.PI*1.08,Math.PI*1.92);g.stroke();for(const s of[-1,1])R(g,'#f0443c',x+s*9.5-2+n*.5,y-2+n,4,7)} // Kopfhörer
  else{P(g,haar,[x-10+n*.5,y+4+n,x-9+n*.5,y-8+n*.5,x+n*.5,y-11+n*.5,x+9+n*.5,y-8+n*.5,x+10+n*.5,y+4+n,x+6,y-3+n,x-6,y-3+n]);R(g,'#7a4a3a',x-9,134,18,16);E(g,'#9fd53a',x,133,7,5);E(g,'#67bfa6',x-2,131,3,2)} // Kopftuch, Tasche mit Kohlkopf
  if(k>.5){for(const s of[-1,1])R(g,'#170d22',x+s*3.4-1,y-1,2,2.6);g.strokeStyle='#6e1424';g.lineWidth=1.3;g.beginPath();g.moveTo(x-3,y+4);g.quadraticCurveTo(x,y+4+(i===2?.6:2.6)*k,x+3,y+4);g.stroke();if(i===2)L(g,'#170d22',1,[x-5,y-4,x-1,y-3,x+1,y-3,x+5,y-4])}
  else if(i!==1&&i!==3){E(g,haar,x+n*.5,y+n*.4,8.5,8)}}
function busKind(g,x,y,w,t){E(g,'#7a4a3a',x,y-5,11,9);for(const s of[-1,1]){E(g,'#7a4a3a',x+s*11,y-7,4.5);R(g,'#f0443c',x+s*9-1.5,y-5,3,2)}E(g,'#fbd28a',x,y,10,10.5);E(g,'#f0a062',x-6,y+3,2.2,1.5);E(g,'#f0a062',x+6,y+3,2.2,1.5);
  const b=w==='boese'?2.4:w==='staunen'?-2.6:0,zu=w==='zu';
  for(const s of[-1,1]){if(zu)L(g,'#170d22',1.3,[x+s*4-2.4,y-1,x+s*4,y,x+s*4+2.4,y-1]);else{E(g,'#fff3cf',x+s*4,y-1.5,2.6,w==='staunen'?3.2:w==='boese'?1.8:2.6);E(g,'#170d22',x+s*4,y-1.3,1.3,1.5)}
   L(g,'#7a4a3a',1.4,[x+s*6.5,y-6.5+(b<0?b:0)-(b>0?b*.3:0),x+s*1.5,y-6.5+(b<0?b:0)+(b>0?b:0)])}
  if(w==='mund'||w==='staunen'){E(g,'#6e1424',x,y+5.5,w==='mund'?4:2.2,w==='mund'?4.2:2.6);if(w==='mund')E(g,'#f0443c',x,y+7.5,2.4,1.8)}
  else{g.strokeStyle='#6e1424';g.lineWidth=1.5;g.beginPath();g.moveTo(x-4.5,y+5);g.quadraticCurveTo(x,y+5+(w==='freundlich'?4.5:w==='boese'?-2.6:.5),x+4.5,y+5);g.stroke()}
  for(const s of[-1,1])E(g,'#fbd28a',x+s*8,y+10,2.6,2)}
S.bus={bg(g){R(g,lin(g,0,0,0,160,'#0e2a33','#14444c','#1f666a'),0,0,W,160);R(g,'#08161c',0,0,W,22);R(g,'#0e2a33',0,22,W,3);
  for(let i=0;i<4;i++){const x=24+i*62,an=i<2;R(g,an?'#fff3cf':'#1f666a',x,8,30,4);R(g,an?'#fbd28a':'#0e2a33',x,12,30,1)} // die hinteren zwei Röhren sind aus: Dort liegen die Knöpfe
 R(g,'#a79ca0',0,27,W,1.5);
  R(g,lin(g,0,160,0,192,'#2b2730','#0b0712'),0,160,W,32);for(let x=0;x<W;x+=7)R(g,'#241333',x,163+(x%3)*9,4,1);R(g,'#fbd28a',0,160,W,1)},
 fg(g,t,p){const dt=Math.max(0,Math.min(.2,t-busT));busT=t;busWeg+=dt*(p.fahrt||p.ab?46:0);const f=busWeg;
  if(p.aussen){const ab=p.ab||0,bx=ab*ab*230;himmel(g,'#0b0712','#1a1f45','#2c3a74','#3a1c48');sterne(g,40,60);
   for(let i=0;i<9;i++){const x=i*31-10,h=40+hash(i+71)*52;R(g,i%2?'#170d22':'#241333',x,134-h,33,h);for(let k=0;k<6;k++)if(hash(i*13+k)>.82)R(g,'#3a1c48',x+6+k%2*13,142-h+(k/2|0)*15,5,7)}
   R(g,lin(g,0,134,0,192,'#2b2730','#0b0712'),0,134,W,58);for(let i=0;i<40;i++)R(g,i%4?'#3a1c48':'#fbd28a',(hash(i)*W+bx*.2)%W|0,160+hash(i+4)*30|0,4+hash(i+9)*10,1);
   L(g,'#4a4450',2,[20,166,20,96]);R(g,'#fbd28a',12,84,16,16);R(g,'#170d22',14,86,12,12);neun(g,'#fbd28a',17,87,2); // Haltestelle mit der 9
   g.save();g.translate(bx-22,ab?Math.sin(t*14)*.5:0);glow(g,150,120,120,'#fbd28a',.28);
   P(g,'#14444c',[58,160,58,88,64,80,238,80,246,92,248,160]);R(g,'#1f666a',58,80,182,5);R(g,'#d9735a',58,138,190,4);R(g,'#0e2a33',58,142,190,18);
   R(g,'#170d22',212,83,26,10);neun(g,'#f0a062',222,84,1.7);                           // Zielschild: 9
   for(let i=0;i<4;i++){const x=90+i*33;R(g,lin(g,0,92,0,130,'#fbd28a','#f0a062'),x,94,27,34);
    if(ab){E(g,'#f0a062',x+13,113,7,8);R(g,'#170d22',x+9,111,2,2.4);R(g,'#170d22',x+15,111,2,2.4);E(g,'#d9735a',x+13,116,1.8,1.4);R(g,BUSLEUTE[i][1],x+3,122,21,6)}
    else{E(g,'#3a1c48',x+14,121,8,7);R(g,'#3a1c48',x+4,124,20,4)}}
   R(g,lin(g,0,92,0,130,'#fbd28a','#d9735a'),222,94,20,34);E(g,'#241333',231,112,6,7);R(g,'#241333',224,107,14,3);R(g,'#241333',224,118,14,10);                       // der Fahrer
   if(ab){R(g,'#0e2a33',64,92,20,62);R(g,'#f0a062',66,96,16,26)}else{R(g,'#fff3cf',64,92,20,62);glow(g,74,150,46,'#fbd28a',.8);P(g,'#fbd28a',[64,154,84,154,96,176,46,176])}
   for(const x of[98,216]){E(g,'#0b0712',x,161,11);E(g,'#4a4450',x,161,4.5)}glow(g,252,146,ab?70:40,'#fff3cf',.7);R(g,'#fff3cf',245,142,4,6);g.restore();
   if(ab)mina(g,52,180,t,{hoch:1});else mina(g,46,182,t);wagen(g,ab?78:72,184,t,p);return}
  // Die Fenster: draußen zieht Grauwasser vorbei
  for(let i=0;i<4;i++){const x=10+i*62;g.save();g.beginPath();g.rect(x,36,52,58);g.clip();R(g,lin(g,0,36,0,94,'#0b0712','#1a1f45','#3a1c48'),x,36,52,58);
   for(let k=0;k<8;k++){const q=((k*47-f*.5)%376+376)%376-40;R(g,k%2?'#170d22':'#241333',q,58+hash(k+3)*18,40,40);if(hash(k+8)>.5)R(g,'#fbd28a',q+8+hash(k)*20|0,70+hash(k+1)*12|0,4,5)}
   for(let k=0;k<4;k++){const q=((k*110-f*1.5)%440+440)%440-30;L(g,'#0b0712',2,[q,94,q,52,q+8,48]);E(g,'#f0443c',q+9,49,2);glow(g,q+9,49,14,'#f0443c',.6)}
   g.globalAlpha=.12;P(g,'#b4e6c6',[x+6,36,x+18,36,x+2,94,x-10,94]);g.globalAlpha=1;g.restore();g.strokeStyle='#0e2a33';g.lineWidth=2.5;g.strokeRect(x,36,52,58)}
  for(let i=0;i<7;i++){const x=20+i*34,w=Math.sin(t*(p.fahrt?5:1.2)+i)*(p.fahrt?3:.8);L(g,'#a79ca0',1,[x,28,x+w,40]);g.strokeStyle='#d9735a';g.lineWidth=1.6;g.beginPath();g.arc(x+w,44,4,0,TAU);g.stroke()}
  const h=i=>p.fahrt?Math.sin(t*7+i*1.7)*.8:0,ko=p.koepfe||[];g.save();g.translate(115.4,160);g.scale(1.1,1.1);g.translate(-134,-150);
  for(let i=0;i<4;i++){const x=BUSLEUTE[i][0];fahrgast(g,i,ko[i]||0,t,h(i));R(g,lin(g,0,112,0,150,'#1f666a','#14444c'),x-15,118,30,32);R(g,'#67bfa6',x-15,116,30,3);R(g,'#0e2a33',x-15,146,30,4)}
  // Das Kind schaut über die Lehne
  if(p.kind){const d=p.kind.da,y=mix(134,104,d)+h(5);g.save();g.beginPath();g.rect(118,60,32,60);g.clip();busKind(g,134,y,p.kind.w,t);g.restore();R(g,lin(g,0,112,0,150,'#1f666a','#14444c'),121,120,26,30);R(g,'#67bfa6',121,118,26,3)}
  g.restore();
  // Der Fahrer und sein Spiegel
  // Alles Wichtige liegt zwischen x 36 und 220: Hochkant-Handys zeigen nur die Mitte
  R(g,'#0e2a33',193,112,63,48);R(g,'#1f666a',193,112,63,4);R(g,'#0e2a33',193,70,3,46);
  if(p.dreht){const y=96+h(7);P(g,'#2c3a74',[197,114,200,106,222,106,226,114]);E(g,'#f0a062',209,y,10,11);R(g,'#241333',198,y-11,22,6);R(g,'#241333',195,y-6,16,2.5);for(const s of[-1,1])R(g,'#170d22',206+s*3.6,y-1,2,2.8);g.strokeStyle='#6e1424';g.lineWidth=1.5;g.beginPath();g.moveTo(202,y+5);g.quadraticCurveTo(206,y+9,211,y+5);g.stroke();E(g,'#d8cdc6',207,y+8,6,2.5,0,0,Math.PI)}
  else{P(g,'#2c3a74',[200,114,203,106,223,106,226,114]);E(g,'#7a4a3a',213,98+h(7),9,10);R(g,'#241333',203,87+h(7),20,7);R(g,'#d9735a',203,93+h(7),20,1.5)}
  {const s=p.spiegel||0,fr=p.froh||0,bl=t%5<.12,X=128;L(g,'#4a4450',2,[X,27,X,34]);R(g,'#0b0712',X-46,31,92,38);R(g,lin(g,0,34,0,66,'#2c3a74','#14444c'),X-44,33,88,34);glow(g,X,50,40,'#b4e6c6',.18+fr*.3);
   for(const k of[-1,1]){const x=X+k*19;E(g,'#f0a062',x,51,15,11);if(bl)L(g,'#170d22',1.6,[x-7,51,x+7,51]);else{E(g,'#fff3cf',x,51,9.5,6.6-fr*1.6);E(g,'#1f666a',x+s*5,51,3.8);E(g,'#0b0712',x+s*5,51,1.9);R(g,'#fff3cf',x+s*5-2,49,1,1);if(fr>.3){g.strokeStyle='#f0a062';g.lineWidth=3.2;g.beginPath();g.moveTo(x-10,58);g.quadraticCurveTo(x,53.5-fr,x+10,58);g.stroke()}}
    L(g,'#a79ca0',2.6,[x-8,41-fr*3,x+8,41-fr*3+k*(1-fr)*1.6])}
   g.globalAlpha=.25;P(g,'#fff3cf',[X-40,33,X-28,33,X-38,67,X-44,67]);g.globalAlpha=1}
  g.save();g.translate(50,190+h(9)*.5);g.scale(1.4,1.4);glow(g,26,-20,34,'#67bfa6',.3);mina(g,0,0,t);wagen(g,27,1,t,p);g.restore()}};

/* Rost schläft: lang hingelegt, die Schnauze auf den Pfoten, im Traum zucken Ohr und Schwanz */
function hundSchlaeft(g,x,y,t,s=1){g.save();g.translate(x,y);g.scale(s,s);const a=Math.sin(t*1.3)*.6,z=t%5<.3?1.6:0;E(g,'#0b0712',2,1,25,3);
  L(g,'#756c76',2.2,[-17,-5,-24,-3+Math.sin(t*1.3)*1.2,-21,0]);P(g,'#4a4450',[-18,0,-17,-9-a,-8,-13-a,6,-12-a,10,0]);P(g,'#2b2730',[-14,0,-13,-5,-4,-6,-2,0]);R(g,'#a79ca0',5,-12-a*.6,3,11);R(g,'#fbd28a',5.5,-3,2,2);
  P(g,'#756c76',[7,0,8,-10,14,-12,21,-9,26,-4,25,0]);P(g,'#83395f',[10,-10,10,-17-z,14,-11]);P(g,'#83395f',[15,-11,18,-17,19,-9]);L(g,'#170d22',1.2,[17,-6,20,-5.400]);R(g,'#170d22',24,-4,2.4,2.4);R(g,'#fff3cf',21,-1.5,1.4,1.5);
  L(g,'#756c76',2.6,[12,0,24,.5]);for(let i=0;i<2;i++){const k=(t*.25+i/2)%1;g.globalAlpha=.85*(1-k);const q=2.5+k*2.5,u=27+k*8+i*2,v=-13-k*15;R(g,'#b4e6c6',u,v,q,1);R(g,'#b4e6c6',u,v+q*.8,q,1);L(g,'#b4e6c6',1,[u+q,v,u,v+q*.8])}g.globalAlpha=1;g.restore()}
/* Zu Hause: abends auf Oma Eddas Fensterbank. Man sieht den Fernseher von hinten und sein Gesicht als Spiegelung in der Scheibe, mitten über der Halde.
   p.stern: der kleine Stern steht draußen. p.blick: Mina dreht sich zu dem um, der spielt */
S.heim={bg(g){R(g,lin(g,0,0,0,160,'#241333','#3a1c48','#5a2a5a'),0,0,W,160);for(let x=6;x<W;x+=18)for(let y=6;y<150;y+=18)E(g,'#4a4450',x+(y/18%2)*9,y,1.4);
  R(g,lin(g,0,10,0,128,'#0b0712','#1a1f45','#2c3a74','#5a2a5a'),40,10,176,118);for(let i=0;i<90;i++)R(g,hash(i+3)>.7?'#fff3cf':'#86a5d6',42+hash(i)*172|0,12+hash(i+50)*66|0,1,1); // draußen: Nacht über Halde 9
  g.save();g.beginPath();g.rect(40,10,176,118);g.clip();g.translate(0,2);werk(g,104,41,'#1a1f45',.55,1);g.restore();
  P(g,lin(g,0,92,0,128,'#3a1c48','#170d22'),[40,114,62,100,88,108,112,94,138,104,160,96,188,106,216,98,216,128,40,128]);
  for(let i=0;i<46;i++){const x=44+hash(i)*168,y=104+hash(i+7)*22;R(g,['#2b2730','#4a4450','#5a2a5a','#14444c'][i%4],x|0,y|0,2+hash(i+3)*5,1+hash(i+9)*2)}
  R(g,lin(g,0,150,0,192,'#7a4a3a','#241333'),0,150,W,42);for(let x=0;x<W;x+=32)R(g,'#5a2a5a',x,150,1,42);R(g,'#d9735a',0,150,W,1.5);
  E(g,'#83395f',120,178,82,11);E(g,'#b04e5e',120,178,72,8.500);E(g,'#83395f',120,178,58,6)},                                       // Teppich
 fg(g,t,p){const bl=p.blick||0;
  g.save();g.beginPath();g.rect(40,10,176,118);g.clip();
  schlot(g,186,100,52,t,.1);for(let i=0;i<2;i++){const k=(t*.12+i*.5)%1,q=3+k*3,u=198+k*10,v=40-k*16;g.globalAlpha=.7*(1-k);R(g,'#d8cdc6',u,v,q,1);R(g,'#d8cdc6',u,v+q*.8,q,1);L(g,'#d8cdc6',1,[u+q,v,u,v+q*.8])}g.globalAlpha=1;
  if(p.stern){const f=.75+.25*Math.sin(t*2.1);glow(g,64,26,24,'#fff3cf',.75*f);L(g,'#fff3cf',1,[57,26,71,26]);L(g,'#fff3cf',1,[64,19,64,33]);E(g,'#fff3cf',64,26,2)}
  besuch(g,t,p,64,100,.2);
  // Die Spiegelung: der Fernseher von vorn in der Scheibe, durchscheinend vor der Halde. Das Gesicht ist deins
  glow(g,104,60,44,'#67bfa6',.4);g.save();g.globalAlpha=.6+.05*Math.sin(t*1.7);g.translate(128,0);g.scale(-1,1);g.translate(-128,0);selbst(g,112,36,66,52,p.F||LEER,t,true);g.restore();g.globalAlpha=.16;P(g,'#fff3cf',[96,36,108,36,88,88,78,88]);P(g,'#fff3cf',[120,36,125,36,105,88,100,88]);g.globalAlpha=1;
  g.globalAlpha=.09;P(g,'#b4e6c6',[60,10,90,10,52,128,40,128]);P(g,'#b4e6c6',[196,10,206,10,178,128,170,128]);g.globalAlpha=1;g.restore();
  R(g,'#241333',150,10,4,118);g.strokeStyle='#241333';g.lineWidth=5;g.strokeRect(38,8,180,122);
  for(const s of[0,1])P(g,s?'#b04e5e':'#d9735a',s?[222,2,194,2,210,56,220,138]:[34,2,62,2,46,56,36,138]);R(g,'#7a4a3a',28,0,200,4);
  glow(g,4,156,130,'#f0a062',.38+.06*Math.sin(t*5));                                                                                // der Ofen, links außerhalb
  R(g,'#a79ca0',30,128,196,3);R(g,'#7a4a3a',30,131,196,8);R(g,'#5a2a5a',30,138,196,2);
  // Der Fernseher von hinten: Lüftungsschlitze und Antennen. Sein Licht fällt auf die Scheibe
  glow(g,112,104,56,'#67bfa6',.55+.08*Math.sin(t*9));L(g,'#a79ca0',1.6,[112,86,96,62]);L(g,'#a79ca0',1.6,[112,86,130,60]);E(g,'#a79ca0',96,62,2);E(g,'#a79ca0',130,60,2);
  R(g,lin(g,0,86,0,128,'#83395f','#5a2a5a','#3a1c48'),84,86,56,42);P(g,'#5a2a5a',[92,93,132,93,127,121,97,121]);for(let i=0;i<5;i++)R(g,'#241333',101,98+i*4,22,1.8);E(g,'#241333',112,89.500,2);R(g,'#b4e6c6',83,87,1.6,40);R(g,'#b4e6c6',139.5,87,1.6,40);R(g,'#b4e6c6',84,85.500,56,1.4);
  L(g,'#241333',1.6,[122,128,126,142,118,152]);
  // Mina lehnt daneben, die Arme auf dem Brett
  {const x=170,y=128,b=Math.sin(t*1.6)*.5;P(g,lin(g,x-14,0,x+14,0,'#f0a062','#d9735a','#83395f'),[x-11,y-20+b,x+11,y-20+b,x+15,162,x-15,162]);R(g,'#fbd28a',x-1,y-18+b,1.4,26);R(g,'#170d22',x-8,162,5,5);R(g,'#170d22',x+3,162,5,5);
   L(g,'#d9735a',5,[x-10,y-14+b,x-17,y-3,x-9,y-1]);L(g,'#d9735a',5,[x+10,y-14+b,x+16,y-3,x+9,y-1]);
   E(g,'#d9735a',x,y-29+b,10.5,10.5);if(bl>.5){E(g,'#f0a062',x-2,y-28+b,7.6,7.8);P(g,'#241333',[x-9,y-33+b,x+4,y-33+b,x+3,y-29+b,x-8,y-29.5+b]);R(g,'#170d22',x-6,y-28+b,1.5,2.6);R(g,'#170d22',x-1.5,y-28+b,1.5,2.6);L(g,'#6e1424',1.2,[x-6,y-23+b,x-3.500,y-22+b,x-1,y-23+b])}
   else{P(g,'#83395f',[x-7,y-37+b,x+7,y-37+b,x+9,y-24+b,x-9,y-24+b]);R(g,'#b04e5e',x-1,y-37+b,2,13)}}
  hundSchlaeft(g,98,178,t,1.35);
  // Der Bollerwagen hat Feierabend
  P(g,'#7a4a3a',[196,170,236,170,233,181,199,181]);R(g,'#5a2a5a',196,170,40,2);for(const k of[205,227]){E(g,'#170d22',k,183,5);E(g,'#756c76',k,183,2)}L(g,'#4a4450',1.5,[196,172,186,161]);P(g,'#35908a',[200,170,208,163,226,164,234,170]);
  R(g,lin(g,0,172,0,192,'#0b071200','#0b071299'),0,172,W,20)}};
/* Das Ufer (Zweite Sendung). p.drueben 0 bis 1: das Licht am anderen Ufer, p.hier: das Licht des Fernsehers, p.nebel 0 bis 1,
   p.boot 0 bis 1: wie weit das Ruderboot ist, p.bx: wo es gerade treibt, p.schein: wohin der Fernseher leuchtet (x), p.licht 0 bis 1: wie gut das Boot im Schein liegt,
   p.da: sie ist angekommen. p.nah: Nahaufnahme, p.zwinker 0 bis 1, p.froh 0 bis 1 */
function mama(g,x,y,t,o={}){const b=Math.sin(t*1.7)*.5;R(g,'#170d22',x-5,y-12,4,12);R(g,'#170d22',x+1,y-12,4,12);P(g,lin(g,x-10,0,x+10,0,'#f0a062','#d9735a','#83395f'),[x-7,y-37+b,x+7,y-37+b,x+10,y-10,x-10,y-10]);R(g,'#fbd28a',x-1,y-35+b,1.2,24);
  if(o.arm)L(g,'#d9735a',3.4,[x-6,y-31+b,x-15,y-25+b,x-19,y-22]);else L(g,'#d9735a',3.4,[x+6,y-31+b,x+9,y-20+b]);
  E(g,'#3a1c48',x,y-44+b,8,8.5);E(g,'#3a1c48',x+6,y-50+b,4,3.500);E(g,'#f0a062',x-1.5,y-43+b,5.6,6);P(g,'#3a1c48',[x-7,y-47+b,x+3,y-49+b,x+5,y-45+b,x-6,y-44+b]);R(g,'#170d22',x-5,y-43+b,1.2,2);R(g,'#170d22',x-1.5,y-43+b,1.2,2)}
S.ufer={bg(g){himmel(g,'#0b0712','#1a1f45','#2c3a74','#4b66a8');sterne(g,90,66);
  for(let i=0;i<14;i++){const x=i*21-8,h=6+hash(i+91)*12;R(g,'#170d22',x,84-h,22,h+2);if(hash(i+5)>.6)P(g,'#170d22',[x,84-h,x+11,78-h,x+22,84-h])}R(g,'#170d22',0,83,W,4);
  R(g,'#170d22',146,66,12,18);P(g,'#170d22',[144,66,152,58,160,66])},
 fg(g,t,p){const dr=p.drueben||0,hi=p.hier||0,nb=p.nebel||0;
  if(p.nah){ // Nahaufnahme: ihr Gesicht im Licht des Fernsehers
   R(g,lin(g,0,0,0,192,'#0b0712','#1a1f45','#2c3a74'),0,0,W,H);for(let i=0;i<40;i++)R(g,'#86a5d6',hash(i)*W|0,hash(i+50)*60|0,1,1);R(g,'#170d22',0,70,W,5);wasser(g,75,117,t,'#2c3a74','#0b0712',['#fbd28a','#67bfa6','#86a5d6']);
   glow(g,58,68,26,'#fbd28a',.8);R(g,'#fbd28a',57,65,3,4);for(let i=0;i<7;i++)R(g,'#fbd28a',54+Math.sin(t+i)*2|0,78+i*7,8-i*.7,1);
   glow(g,214,178,150,'#67bfa6',.5);const x=132,y=Math.sin(t*1.1)*1.2,z=p.zwinker||0,fr=p.froh||0;
   E(g,'#83395f',x,114+y,34,26);P(g,lin(g,x-50,0,x+50,0,'#f0a062','#d9735a','#83395f'),[x-58,192,x-46,140+y,x-16,124+y,x+16,124+y,x+46,140+y,x+58,192]);R(g,'#fbd28a',x-1,128+y,2,64);P(g,'#b04e5e',[x-16,124+y,x,138+y,x+16,124+y,x+10,120+y,x-10,120+y]);
   R(g,'#d9735a',x-7,104+y,14,18);E(g,'#3a1c48',x,78+y,26,27);E(g,'#3a1c48',x+18,58+y,10,8);
   E(g,lin(g,x-20,60,x+22,112,'#fbd28a','#f0a062','#d9735a'),x,88+y,20,24);P(g,'#3a1c48',[x-21,84+y,x-17,66+y,x-2,60+y,x+15,64+y,x+21,82+y,x+12,72+y,x-4,70+y,x-14,76+y]);L(g,'#a79ca0',1.4,[x+8,63+y,x+15,72+y,x+17,86+y]);
   for(const s of[-1,1]){const ex=x+s*8.5,ey=87+y;if(s<0&&z>.5){g.strokeStyle='#3a1c48';g.lineWidth=1.8;g.beginPath();g.moveTo(ex-5,ey);g.quadraticCurveTo(ex,ey+3.5,ex+5,ey);g.stroke()}
    else{E(g,'#fff3cf',ex,ey,5.4,3.8-fr*.8);E(g,'#7a4a3a',ex+p.steer*.8,ey,2.8);E(g,'#0b0712',ex+p.steer*.8,ey,1.4);R(g,'#fff3cf',ex-1.5,ey-2,1.2,1.2)}
    L(g,'#3a1c48',1.8,[ex-5.500,ey-7-fr,ex+5.5,ey-7.5-fr]);for(let i=0;i<3;i++)R(g,'#d9735a',ex-4+i*3.5,ey+7+i%2*2,1,1)}
   L(g,'#d9735a',1.4,[x,88+y,x-2,97+y,x+2,97+y]);g.strokeStyle='#b04e5e';g.lineWidth=2;g.beginPath();g.moveTo(x-7,103+y);g.quadraticCurveTo(x,105+fr*6+y,x+7,103+y);g.stroke();if(p.talk>.3)E(g,'#6e1424',x,105+y,3,p.talk*2.4);
   if(fr>.5){g.globalAlpha=.8;E(g,'#b4e6c6',x+14,95+y+((t*6)%6),1.2,1.8);g.globalAlpha=1}
   P(g,lin(g,50,0,110,0,'#f0a062','#d9735a'),[50,192,58,170,98,168,106,192]);E(g,lin(g,62,0,100,0,'#f0a062','#d9735a','#b04e5e'),80,156,20,20);g.strokeStyle='#83395f';g.lineWidth=1.5;g.beginPath();g.moveTo(84,137);g.quadraticCurveTo(90,156,86,175);g.stroke();L(g,'#b04e5e',12,[166,176+y,124,178,104,168]);L(g,'#d9735a',9,[166,175+y,124,177,104,167]);E(g,'#fbd28a',98,163,6,4.500);  // Mina von hinten, die Kapuze fest an der Jacke
   return}
  // das andere Ufer: ein Fenster, ein Licht
  glow(g,152,74,8+dr*22,'#fbd28a',.25+dr*.75);R(g,dr>.1?'#fff3cf':'#7a4a3a',150,71,4,5);
  wasser(g,87,78,t,'#2c3a74','#0b0712',['#86a5d6','#4b66a8','#1a1f45']);
  g.globalAlpha=.15+dr*.85;for(let i=0;i<12;i++)R(g,i%2?'#fbd28a':'#f0a062',152-5+Math.sin(t*1.3+i)*3-i*.3|0,90+i*5,10-i*.5,1);g.globalAlpha=1;
  g.globalAlpha=.1+hi*.9;for(let i=0;i<8;i++)R(g,'#67bfa6',122-7+Math.sin(t*1.1+i)*3|0,142-i*5,14-i*1.2,1);g.globalAlpha=1;
  // Nebel über dem Wasser
  if(nb>0)for(let i=0;i<12;i++){const x=((hash(i+30)*360+t*(4+hash(i)*7))%360)-50,y=92+hash(i+40)*52;g.globalAlpha=nb*(.16+hash(i+9)*.16);E(g,i%3?'#86a5d6':'#d8cdc6',x,y,44+hash(i+4)*36,7+hash(i+2)*7)}g.globalAlpha=1;
  // der Schein des Fernsehers
  if(p.schein!=null){const x=p.schein,y=p.boot!=null?mix(95,147,p.boot*p.boot):100;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.14+.2*(p.licht||0);g.fillStyle='#67bfa6';g.beginPath();g.moveTo(118,138);g.lineTo(x-20,y-14);g.lineTo(x+20,y-14);g.lineTo(125,138);g.fill();g.restore();glow(g,x,y-6,24,'#67bfa6',.2+.25*(p.licht||0))}
  // das Boot
  if(p.boot!=null){const k=p.boot,bx=p.bx??150,by=mix(95,147,k*k),s=mix(.3,1.25,k),li=Math.max(p.licht||0,1-nb*.95),w=Math.sin(t*2.2)*1.2;g.save();g.translate(bx,by+w*s*.5);g.scale(s,s);g.globalAlpha=.18+.82*li;
   E(g,'#0b0712',0,3,22,2.500);P(g,'#7a4a3a',[-20,-5,20,-5,15,3,-15,3]);R(g,'#5a2a5a',-20,-6,40,2);const r=Math.sin(t*2.2);L(g,'#a79ca0',1.6,[-2,-9,-17-r*5,2+r*2]);L(g,'#a79ca0',1.6,[2,-9,17+r*5,2+r*2]);
   P(g,lin(g,-7,0,7,0,'#f0a062','#d9735a','#83395f'),[-6,-5,-5,-19,5,-19,6,-5]);E(g,'#3a1c48',0,-24,5.500,5.800);E(g,'#f0a062',0,-23,3.6,4);E(g,'#3a1c48',0,-26.500,5,2.500);
   g.globalAlpha=1;L(g,'#4a4450',1,[15,-5,15,-15]);glow(g,15,-17,8+li*5,'#fbd28a',.5+li*.3);R(g,'#fbd28a',13.5,-19,3,4);g.restore()}
  // das Ufer mit Schilf, der Steg
  P(g,'#0b0712',[0,158,34,150,70,156,190,156,226,150,256,156,256,192,0,192]);for(let i=0;i<22;i++){const x=i<11?2+i*4.5:206+(i-11)*4.5,h=12+hash(i+77)*20,w=Math.sin(t*1.1+i)*2;L(g,'#170d22',1.2,[x,160,x+w,160-h]);if(i%3===0)E(g,'#241333',x+w,158-h,1.5,3.500)}
  g.save();g.translate(116,192);g.scale(1.3,1.3);g.translate(-116,-192);
  R(g,lin(g,0,158,0,192,'#7a4a3a','#241333'),56,158,120,34);for(let x=56;x<176;x+=15)R(g,'#3a1c48',x,158,1,34);R(g,'#d9735a',56,158,120,1.5);for(const x of[60,172]){R(g,'#241333',x-3,146,6,46);R(g,'#5a2a5a',x-3,146,6,2)}
  glow(g,122,148,26+hi*50,'#67bfa6',.3+hi*.5);
  g.save();g.translate(78,166);g.scale(.95,.95);hund(g,0,0,p.da?t:t*.3);g.restore();
  if(p.da){mama(g,152,168,t,{arm:1});mina(g,137,168,t);P(g,'#7a4a3a',[176,161,200,161,197,167,179,167]);R(g,'#5a2a5a',176,160,24,2);L(g,'#a79ca0',1,[177,163,173,150]);glow(g,196,153,10,'#fbd28a',.7);R(g,'#fbd28a',195,151,3,4)}
  else mina(g,142,168,t,{hoch:hi>.5});
  wagen(g,110,168,t,p);g.restore()}};
const hin=new Map();
function male(ctx,name,t,p){
  const wo=name+Sprache();let b=hin.get(wo);const s=S[name];
  if(!b){b=document.createElement('canvas');b.width=W;b.height=H;s.bg(b.getContext('2d'));hin.set(wo,b)}
  ctx.globalAlpha=1;ctx.drawImage(b,0,0);if(p.neig){ctx.save();ctx.translate(128+p.neig*9,176);ctx.rotate(p.neig*.11);ctx.translate(-128,-176)} // der Gegner kippt zur Seite: die Richtung als Körperzeichen
  s.fg(ctx,t,p);if(p.neig)ctx.restore();ctx.globalAlpha=1;kampf(ctx,name,t,p);
  if(p.stoss>0||p.dx||p.dy){const z=1+(p.stoss||0)*.16;ctx.imageSmoothingEnabled=false;ctx.drawImage(ctx.canvas,0,0,W,H,128-128*z+(p.dx||0),92-92*z+(p.dy||0),W*z,H*z)}
  if(p.strahl>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(p.ruhe?.35:1,p.strahl);for(const k of[-1,1]){ctx.fillStyle=p.strahlfarbe;const w=p.strahl*7;ctx.beginPath();ctx.moveTo(128+k*30-w,192);ctx.lineTo(128+k*30+w,192);ctx.lineTo(128+k*9+1.5,88);ctx.lineTo(128+k*9-1.5,88);ctx.fill()}ctx.restore();glow(ctx,128,88,60*p.strahl+10,p.strahlfarbe,p.ruhe?.25:.9)}
  if(p.ring!=null&&!p.dunkel){const k=p.ring,r=26+(1-k)*74;ctx.lineWidth=3;ctx.strokeStyle='#0b0712';ctx.beginPath();ctx.arc(128,88,26,0,TAU);ctx.stroke();ctx.lineWidth=p.sitzt?4:1.6;ctx.strokeStyle=p.sitzt?'#9fd53a':'#fff3cf';ctx.stroke();
    ctx.lineWidth=5;ctx.strokeStyle='#0b0712';ctx.beginPath();ctx.arc(128,88,r,0,TAU);ctx.stroke();ctx.lineWidth=3;ctx.strokeStyle=k>.82||p.gold?'#fbd28a':p.luege?'#f0443c':'#67bfa6';ctx.stroke()}
  // Der Blick im Ring: In der Geschichte zeigt der Gegner selbst, welche Miene er gerade wirft. Sie verschwindet, sobald man sein Körperzeichen kennt
  if(p.blickbild&&p.ring!=null&&!p.dunkel){const bx=p.bildX||128,by=p.bildY||140;ctx.save();ctx.fillStyle='#fff3cf';ctx.beginPath();ctx.arc(bx,by,18.5,0,TAU);ctx.fill();ctx.beginPath();ctx.arc(bx,by,17,0,TAU);ctx.clip();ctx.translate(bx-21,by-20);gesicht(ctx,42,40,p.blickbild,t,100,false,true);ctx.restore()} // unter dem Gesicht des Gegners, damit sein eigenes Zeichen frei bleibt
  if(p.blend>0){const v=(p.ruhe?.6:.94)*p.blend,l=ctx.createRadialGradient(W/2,H*.42,H*.1,W/2,H*.42,W*.62);l.addColorStop(0,`rgba(255,243,207,${v})`);l.addColorStop(.5,`rgba(251,210,138,${v*.9})`);l.addColorStop(1,`rgba(131,57,95,${v*.35})`);ctx.fillStyle=l;ctx.fillRect(0,0,W,H)} // Argus blendet: Ring und Zeichen verschwinden in seinem Licht. Ein Kegel statt einer weißen Fläche, das schont die Augen
  for(const f of p.funken||[]){ctx.fillStyle=f.c;ctx.fillRect(f.x|0,f.y|0,f.g,f.g)}
  if(p.dunkel>0){ctx.fillStyle=`rgba(8,5,14,${p.dunkel})`;ctx.fillRect(0,0,W,H)}
  if(p.rausch>0)for(let i=0;i<p.rausch*500;i++){ctx.fillStyle=['#67bfa6','#0e2a33','#b4e6c6','#0b0712'][i%4];ctx.fillRect(Math.random()*W|0,Math.random()*H|0,2+Math.random()*9,1)}
  raster(ctx,W,H);
}
return{W,H,male,gesicht,raster,HERZ,T:{minaKopf,R,P,E,L,lin,rad,glow,himmel,sterne,werk,rauch,schlot,augeGross,selbst,kuh,hund,schrift,hash,mix,clamp}};
})();
