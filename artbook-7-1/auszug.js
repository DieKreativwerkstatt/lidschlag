/* Automatisch aus volle-roehre-7/sofa.js und koop.js geholt (pruefung/artbook-auszug.js). Nicht von Hand ändern.
   Nur die Malerei: kein Spiel, keine Kamera, keine Musik. Was das Spiel sonst wüsste, steht in „lage“-Attrappen und kommt von bilder-linie.js */
const Auszug=(()=>{
const {R,P,E,L,lin,rad,glow,augeGross,kuh,werk,himmel,sterne,rauch,schlot,selbst,hund,hash,mix,clamp}=Bilder.T,TAU=Math.PI*2;
let uhr=0,ruhe=false;const el=a=>document.createElement(a);
const Sofa=(()=>{
let G={host:'oma',uhr:0},zustand='titel',film='',plaetze=[];const n4=()=>true;
const fenster=(W,H)=>W>300?{x:112,y:9,w:W-150,h:90}:H>215?{x:30,y:30,w:196,h:H-118}:{x:84,y:8,w:150,h:88};
const waende=new Map();
function wand(W,H){const k=W+'|'+H;let b=waende.get(k);if(b)return b;if(waende.size>5)waende.clear();b=el('canvas');b.width=W;b.height=H;waende.set(k,b);const h=b.getContext('2d'),boden=H-50,f=fenster(W,H);
  R(h,lin(h,0,0,0,boden,'#170d22','#3a1c48','#5a2a5a'),0,0,W,boden);
  for(let x=0;x<W;x+=22){R(h,'#24133377',x,0,10,boden);for(let y=(x/22%2)*13+6;y<boden;y+=26){P(h,'#83395f88',[x+16,y-5,x+19,y,x+16,y+5,x+13,y]);R(h,'#b04e5e66',x+15.5,y-.5,1,1)}}
  // draußen
  h.save();h.beginPath();h.rect(f.x,f.y,f.w,f.h);h.clip();R(h,lin(h,0,f.y,0,f.y+f.h,'#0b0712','#1a1f45','#3a1c48','#83395f','#d9735a'),f.x,f.y,f.w,f.h);
  for(let i=0;i<f.w*f.h/260;i++)R(h,hash(i)>.7?'#fff3cf':'#86a5d6',f.x+hash(i+9)*f.w|0,f.y+hash(i+50)*f.h*.62|0,1,1);
  const mx=f.x+f.w*(W>300?.1:.2),my=f.y+(H>215?26:17);glow(h,mx,my,34,'#fbd28a',.5);E(h,'#fff3cf',mx,my,9);E(h,'#d8cdc6',mx-3,my-2,2);E(h,'#d8cdc6',mx+3,my+3,1.5);E(h,'#1a1f45',mx+5,my-3,7.5);
  const g0=f.y+f.h;h.save();h.translate(f.x-20,0);werk(h,g0-10,77,'#3a1c48',.8);h.translate(20,0);if(f.w>200){h.translate(150,0);werk(h,g0-10,31,'#3a1c48',.8);h.translate(-150,0)}h.restore();
  P(h,lin(h,0,g0-26,0,g0,'#4a4450','#170d22'),[f.x,g0,f.x,g0-9,f.x+f.w*.15,g0-17,f.x+f.w*.28,g0-12,f.x+f.w*.45,g0-25,f.x+f.w*.58,g0-15,f.x+f.w*.8,g0-10,f.x+f.w,g0-19,f.x+f.w,g0]);
  for(let i=0;i<46;i++){const x=f.x+hash(i)*f.w,y=g0-2-hash(i+7)*13,s=2+hash(i+3)*5;h.save();h.translate(x,y);h.rotate(hash(i+20)*3);R(h,['#2b2730','#756c76','#5a2a5a','#7a4a3a','#0e2a33'][i%5],-s/2,-s/2,s,s*.7);h.restore()}h.restore();
  // Rahmen, Sprossen, Vorhang
  const w='#7a4a3a';R(h,'#170d22',f.x-5,f.y-5,f.w+10,4);for(const[x,y,a,z]of[[f.x-4,f.y-4,f.w+8,4],[f.x-4,f.y,4,f.h],[f.x+f.w,f.y,4,f.h],[f.x-9,f.y+f.h,f.w+18,5]])R(h,w,x,y,a,z);R(h,'#d9735a',f.x-9,f.y+f.h,f.w+18,1);
  for(let k=1,n=Math.round(f.w/72);k<n;k++)R(h,w,f.x+f.w*k/n-1,f.y,2.4,f.h);if(H>215)R(h,w,f.x,f.y+f.h*.3,f.w,2.4);
  R(h,'#fbd28a',f.x-16,f.y-6,f.w+32,2);for(const s of[-1,1]){E(h,'#fbd28a',s<0?f.x-16:f.x+f.w+16,f.y-5,3);const a=s<0?f.x-14:f.x+f.w+14,y=f.y+f.h+14;P(h,lin(h,a,0,a-s*24,0,'#6e1424','#b3202f','#6e1424','#b04e5e','#6e1424'),[a,f.y-5,a-s*27,f.y-5,a-s*21,f.y+f.h*.45,a-s*6,f.y+f.h*.68,a-s*13,y,a,y]);R(h,'#fbd28a',Math.min(a,a-s*9),f.y+f.h*.68,9,2)}
  // Bilder an der Wand: Hund, Wal, leerer Nagel
  const bild=(x,y,a,z,m)=>{R(h,'#0b0712',x-1,y,a+3,z+2);R(h,'#fbd28a',x-1,y-1,a+2,z+2);R(h,'#14444c',x+1,y+1,a-2,z-2);h.save();h.beginPath();h.rect(x+1,y+1,a-2,z-2);h.clip();m(x+a/2,y+z-2);h.restore()};
  if(W>300){bild(13,20,18,15,(x,y)=>{h.save();h.translate(x-1,y);h.scale(.36,.36);hund(h,0,0,0);h.restore()});bild(78,14,16,20,(x,y)=>{E(h,'#4b66a8',x,y-3,7,5);P(h,'#4b66a8',[x+5,y-4,x+8,y-10,x+2,y-7]);E(h,'#fff3cf',x-4,y-4,.8)})}
  // Dielen und Teppich
  R(h,lin(h,0,boden,0,H,'#7a4a3a','#3a1c48','#170d22'),0,boden,W,50);for(let x=-W;x<W*2;x+=26)L(h,'#24133388',1,[W/2+(x-W/2)*.62,boden,x,H]);for(let i=0;i<14;i++)R(h,'#d9735a33',hash(i)*W,boden+4+hash(i+4)*42,8+hash(i+2)*18,1);
  R(h,'#241333',0,boden-5,W,5);R(h,'#83395f',0,boden-6,W,1);E(h,'#14444c',W/2,H-7,W*.47,21);E(h,'#1f666a',W/2,H-7,W*.44,18);E(h,'#14444c',W/2,H-7,W*.4,15.5);for(let i=0;i<44;i++){const a=i/44*TAU;E(h,i%2?'#fbd28a':'#d9735a',W/2+Math.cos(a)*W*.42,H-7+Math.sin(a)*16.7,1.5,1)}
  return b}
const LEUTE=[{haut:['#fff3cf','#fbd28a','#d9735a'],haar:'#7a4a3a',kleid:['#d9735a','#6e1424'],art:'muetze'},{haut:['#fbd28a','#f0a062','#b04e5e'],haar:'#d8cdc6',kleid:['#35908a','#14444c'],art:'dutt'},
 {haut:['#fff3cf','#fbd28a','#f0a062'],haar:'#b3202f',kleid:['#4b66a8','#1a1f45'],art:'locken'},{haut:['#d9905a','#a8643f','#5a2a3a'],haar:'#170d22',kleid:['#86a5d6','#2c3a74'],art:'hoerer'},
 {haut:['#fff3cf','#fbd28a','#d9735a'],haar:'#4b66a8',kleid:['#9fd53a','#1f666a'],art:'topf'},{haut:['#f0a062','#d9735a','#83395f'],haar:'#241333',kleid:['#83395f','#3a1c48'],art:'kappe'},
 {haut:['#fbd28a','#f0a062','#d9735a'],haar:'#7a4a3a',kleid:['#f0443c','#6e1424'],art:'zoepfe'},{haut:['#e0a070','#b87048','#6e3a3a'],haar:'#0b0712',kleid:['#67bfa6','#14444c'],art:'hut'}];
function kopf(g,x,y,h,f,i,t){const p=LEUTE[i%8],u=h/56,a=p.art,k=f.steer||0,q=k*6*u,H=p.haar,D='#0b0712';g.save();g.translate(x+k*4*u,y);g.rotate(k*.17);
  const e=(c,x,y,a,b=a,r=0)=>E(g,c,x*u,y*u,a*u,b*u,r),l=(c,w,...p)=>L(g,c,Math.max(1,w*u),p.map(v=>v*u)),v=(c,...p)=>P(g,c,p.map(v=>v*u)),d=k*3;
  // hinten
  if(a==='locken')for(let j=0;j<11;j++){const w=Math.PI*(.78+j*.144);e(j%2?'#b3202f':'#d9735a',Math.cos(w)*23,Math.sin(w)*23-1,8.5)}
  if(a==='dutt'){e('#a79ca0',-d,-31,9,8);e('#d8cdc6',-d-1,-32,6,5);e(H,0,-5,23.5,24)}
  if(a==='topf'||a==='zoepfe'||a==='hoerer'||a==='kappe')e(H,0,-4,23.5,24.5);if(a==='topf')v(H,-23,-6,23,-6,22,9,-22,9);
  if(a==='zoepfe')for(const s of[-1,1]){for(let j=0;j<4;j++)e(j%2?'#7a4a3a':'#d9735a',s*(23+j*1.2),4+j*7,5-j*.6,4.4);e('#67bfa6',s*27,31,3)}
  for(const s of[-1,1])e(p.haut[2],s*21-d*.6,2,4,5.5);
  E(g,lin(g,-18*u,-22*u,16*u,28*u,...p.haut),0,0,21*u,26*u);
  g.save();g.beginPath();g.ellipse(0,0,21*u,26*u,0,0,TAU);g.clip();
  if(f.boese>.25){g.globalAlpha=Math.min(.45,f.boese*.42);e('#f0443c',0,-8,24,20)}g.globalAlpha=Math.max(.16,Math.min(.6,f.freundlich*.6));for(const s of[-1,1])e('#f0443c',s*14+d,8,5.5,4);g.globalAlpha=.3;e(p.haut[2],0,31,22,10);g.globalAlpha=1;g.restore();
  // Augen und Brauen
  const br=a==='dutt'?'#756c76':H==='#4b66a8'?'#1a1f45':'#170d22';
  for(const s of[-1,1]){const zu=clamp(1-(s<0?f.lidL:f.lidR)),gr=5.4*(1+f.staunen*.4)*(1-f.boese*.35)*(1-Math.min(1,f.freundlich)*.18)*zu,x=s*8.8+d*1.5;
   if(zu>.3){e(D,x,-3,6.2,gr+1.2);e('#fffbe8',x,-3,5,gr);e(D,x+d*.9,-2.7,2.5,Math.min(gr,3.3));e('#fffbe8',x+d*.9-.9,-4,.9)}else l(D,2.2,x-5,-3.5,x,-1.5,x+5,-3.5);
   const b=-12.5-f.staunen*5.5;l(br,3.2,s*3.4+d*1.5,b+f.boese*6.5,s*14.5+d*1.5,b-f.boese*1.8+f.staunen*1.2)}
  if(a==='dutt'){for(const s of[-1,1]){g.strokeStyle='#6e1424';g.lineWidth=Math.max(1,1.3*u);g.beginPath();g.ellipse((s*8.8+d*1.5)*u,-3*u,7.6*u,7.4*u,0,0,TAU);g.stroke()}l('#6e1424',1.3,-1.5+d*1.5,-4,1.5+d*1.5,-4)}
  l(p.haut[2],1.8,d*1.9,1,d*2.1-1.5,6,d*1.9+1.5,6.6);if(a==='topf')for(const s of[-1,1])for(let j=0;j<3;j++)e('#d9735a',s*(11+j*2.4)+d,5+j%2*2.4,.8);
  // Mund
  const m=f.mund*9.5,z=(f.freundlich-f.boese*.7)*6.4,b=8+f.freundlich*4.5,x0=d*1.6,s=u,pfad=()=>{g.beginPath();g.moveTo((x0-b)*s,(14-z*.55)*s);g.quadraticCurveTo(x0*s,(14+z-m*.35)*s,(x0+b)*s,(14-z*.55)*s);g.quadraticCurveTo(x0*s,(14+z*(f.freundlich>.5?1.9:1)+m*2.2)*s,(x0-b)*s,(14-z*.55)*s)};
  if(f.staunen>.5&&f.mund<.4)e(D,x0,15.5,3.4,4.2);else{g.fillStyle=g.strokeStyle=D;g.lineWidth=Math.max(1.4,2.2*u);g.lineJoin='round';pfad();g.fill();g.stroke();if(f.mund>.4||f.freundlich>.5){g.save();pfad();g.clip();if(f.mund>.4)e('#b04e5e',x0,16+m*.95,6,3.6);if(f.freundlich>.5)R(g,'#fffbe8',(x0-b)*s,(13-z*.6)*s,b*2*s,4.6*s);else R(g,'#fffbe8',(x0-5)*s,(13.4-m*.3)*s,10*s,2.6*s);g.restore()}}
  // vorne
  const oben=(c,r,bis)=>{g.fillStyle=c;g.beginPath();g.ellipse(0,bis*u,r*u,(27+bis)*u+2*u,0,Math.PI,TAU);g.fill()};
  if(a==='muetze'){oben('#d9735a',23,-15);for(const s of[-12,0,12])l('#b04e5e',1.4,s,-18,s*.6,-27);R(g,'#f0a062',-23.5*u,-20*u,47*u,6*u);for(let j=-3;j<4;j++)R(g,'#d9735a',j*6.6*u,-20*u,1.2*u,6*u);e('#fff3cf',0,-30,5.5)}
  else if(a==='dutt')v(H,-21,-9,-15,-22,0,-27,15,-22,21,-9,11,-18,0,-20.5,-11,-18);
  else if(a==='locken')for(let j=0;j<6;j++)e(j%2?'#d9735a':'#b3202f',-15+j*6,-21-Math.sin(j/5*Math.PI)*4,6)
  else if(a==='hoerer'){for(let j=0;j<7;j++)e(H,-15+j*5,-21-Math.sin(j/6*Math.PI)*3,4.5);g.strokeStyle='#35908a';g.lineWidth=3*u;g.beginPath();g.ellipse(0,-3*u,24.5*u,26*u,0,Math.PI*1.03,Math.PI*1.97);g.stroke();for(const s of[-1,1]){e('#14444c',s*23.5,1,5,8);e('#67bfa6',s*25,1,2.8,5.5)}}
  else if(a==='topf'){oben(H,23,-17);R(g,H,-22*u,-19*u,44*u,2.4*u);l('#86a5d6',1.4,-12,-24,-3,-26.5)}
  else if(a==='kappe'){oben('#35908a',23,-16);l('#14444c',1.2,0,-29,0,-17);v('#1f666a',-22+d*2,-18,22+d*2,-18,17+d*4,-13.5,-17+d*4,-13.5);e('#fbd28a',d*2,-21,3.4)}
  else if(a==='zoepfe'){v(H,-22,-6,-19,-20,0,-28.5,19,-20,22,-6,13,-17.5,0,-23,-13,-17.5);l('#d9735a',1,0,-27,0,-22)}
  else if(a==='hut'){for(const s of[-1,1])e(H,s*17,-16,6,7);e(H,0,-21,16,5.5);v('#4b66a8',-11,-22,11,-22,1,-43);v('#fbd28a',-7.5,-29,6.5,-32,4,-37,-5,-34);e('#f0443c',1,-43,3.6);for(let j=-2;j<3;j++)e('#fff3cf',j*5,-21.5,2)}
  g.restore()}
function leib(h,i,x,y,q){const p=LEUTE[i%8],w=q.h*.42,u=q.h/56;P(h,lin(h,0,y+q.h*.8,0,y+q.h+24,...p.kleid),[x-w*.5,y+q.h*.84,x+w*.5,y+q.h*.84,x+w*1.25,y+q.h*1.04,x+w*1.42,y+q.h+(n4()?18:34),x-w*1.42,y+q.h+(n4()?18:34),x-w*1.25,y+q.h*1.04]);R(h,p.haut[2],x-5*u,y+q.h*.82,10*u,8*u);
  const a=y+q.h+5;if(i%4===0)for(let k=0;k<3;k++)R(h,p.kleid[1],x-w*1.2,a+k*7,w*2.4,2);else if(i%4===1){for(let k=0;k<3;k++)E(h,'#fbd28a',x,a+k*7,1.2);L(h,p.kleid[1],1,[x-3,a-4,x-4,a+20])}else if(i%4===2)P(h,'#fff3cf',[x-6*u,y+q.h*.9,x,a+4,x+6*u,y+q.h*.9,x+2,y+q.h*.96,x-2,y+q.h*.96]);else E(h,p.kleid[1],x,a+6,5*u,4*u)}
function sofa(h,eins,br,vorne){const w=(eins?118:120)*br,y=eins?120:106-(plaetze.oben||0),a='#b04e5e',b='#83395f',d='#3a1c48';
  if(!vorne){E(h,'#0b071299',128,187,w+10,9);P(h,lin(h,0,y-14,0,y+50,'#d9735a',a,b,d),[128-w+14,y-8,128-w+34,y-15,128,y-18,128+w-34,y-15,128+w-14,y-8,128+w-6,y+56,128-w+6,y+56]);L(h,'#f0a062',1.4,[128-w+15,y-8,128-w+34,y-15,128,y-18,128+w-34,y-15,128+w-15,y-8]);
    for(let r=0;r<2;r++)for(let x=-w+30+r*13;x<w-20;x+=26){const yy=y+2+r*14;L(h,'#5a2a5a88',1,[128+x-13,yy-9,128+x,yy,128+x+13,yy-9]);E(h,'#fbd28a',128+x,yy,1.3)}return}
  R(h,lin(h,0,y+36,0,y+72,a,b,d),128-w+8,y+40,w*2-16,eins?26:30+(plaetze.oben||0));R(h,'#d9735a',128-w+8,y+40,w*2-16,1.5);for(const k of[-.33,.33])R(h,'#5a2a5a',128+k*w,y+42,1.5,eins?13:16);R(h,'#24133355',128-w+8,y+(eins?54:58),w*2-16,1.5);
  for(const k of[-1,1]){const x=128+k*(w-2);R(h,'#170d22',x-9,182,6,6);P(h,lin(h,x-12,0,x+12,0,b,a,d),[x-11,y+12,x+11,y+12,x+12,184,x-12,184]);E(h,lin(h,0,y+2,0,y+22,'#d9735a',b),x,y+12,13,10);E(h,d,x,y+13,5.5,4);E(h,a,x,y+12.5,3.4,2.4)}
  // Häkeldecke und Keksteller auf den Lehnen
  const x=128+w-2;for(let i=0;i<3;i++)for(let j=0;j<4;j++)R(h,['#67bfa6','#fbd28a','#f0443c','#86a5d6','#fff3cf'][(i*2+j)%5],x-10+i*7,y+5+j*7,6,6);const z=128-w+2;E(h,'#d8cdc6',z,y+4,9,2.6);for(const[i,j]of[[-4,1],[1,2],[4,.5]])E(h,'#7a4a3a',z+i,y+j,3,1.8)}
function zimmer(h,S){const{W,H,A}=S,f=fenster(W,H),t=uhr,auge=G.host==='auge'&&zustand==='spiel';h.drawImage(wand(W,H),0,0);if(film==='grusel'&&zustand!=='titel'){h.fillStyle='#0a0f33a6';h.fillRect(0,0,W,H)} // die Nacht ohne Strom: das Zimmer liegt im Blauen
  h.save();h.beginPath();h.rect(f.x,f.y,f.w,f.h);h.clip();const sx=f.x+f.w*.74,g0=f.y+f.h;rauch(h,f.x+f.w*.12,g0-34,t,'#83395f',.7);
  schlot(h,sx,g0-6,W>300||H<216?S.foto?30:15:Math.min(58,f.h*.38),t,auge||A?.fertig&&G.uhr-A.fertig<.16?0:1);for(let i=0;i<9;i++)if(Math.sin(t*(.6+hash(i))+i*3)>.2)R(h,'#fbd28a',f.x+hash(i+2)*f.w|0,g0-9-hash(i+5)*18|0,1,1);
  if(A?.a==='pass'&&!S.foto){const k=(A.t-1.2)/5;if(k>0&&k<1)kuh(h,f.x-20+k*(f.w+50),f.y+f.h*.45+Math.sin(k*9)*8,.75,t)}
  if(t%23<2.4)kuh(h,f.x+f.w+20-(t%23)/2.4*(f.w+40),f.y+(S.quer&&!S.foto?f.h*.72:14),.22,t);h.restore();
  const lx=W-(W>300?17:13),ly=H-(W>300?138:H>215?142:136),an=G.host!=='dunkel'&&G.host!=='kerze';L(h,'#170d22',2.4,[lx,ly+14,lx,H-34]);E(h,'#170d22',lx,H-33,9,3);P(h,an?'#f0a062':'#5a2a5a',[lx-7,ly,lx+7,ly,lx+13,ly+17,lx-13,ly+17]);if(an){R(h,'#fff3cf',lx-12,ly+15,24,2);glow(h,lx,ly+14,62,'#f0a062',.5+.03*Math.sin(t*7))}}
return{zimmer,sofa,leib,kopf,LEUTE}})();
const Zwei=(()=>{
const VOR=3.4,ENDE0=123.5;let G={t:0,zu:false,funken:[]},du=null,gesichter=[];const zart=i=>gesichter[i],gesichtchen=()=>{},Bilder={raster(){}};
// Wie duBlicke im Spiel, nur ohne Kamera: Bei „Ohne Wackeln“ steht das Licht sofort
const f=zart,blick=[0,1].map(()=>({an:0,b:0,l:0}));let vorhin=0;function duBlicke(){const dt=ruhe?9:clamp(Math.abs(uhr-vorhin),0,.1),q=(a,z)=>a+(z-a)*(1-Math.exp(-dt*3));vorhin=uhr;
  blick.forEach((k,i)=>{const F=f(i),an=Math.min(F.lidL,F.lidR)<.6&&Math.abs(F.steer)<.42;k.an=q(k.an,+an);k.b=q(k.b,+(an&&F.boese>.5));k.l=q(k.l,+(an&&F.freundlich>.5))});const[a,b]=blick,an=Math.min(a.an,b.an);return{k:blick,streit:an*Math.min(a.b,b.b),klang:an*Math.min(a.l,b.l)}}
const tiefe=o=>clamp((o.t-G.t)/VOR,-.08,1),lage=(z,s=0)=>{const k=(1-z)**2.2;return[128+s*(5+k*62),84+k*82,.12+k*.95]};
function minaKopf(g,x,y,r,F,t){
  const b=clamp(F.boese),l=clamp(F.freundlich),h=clamp(F.staunen),dx=F.steer*r*.16;
  E(g,'#83395f',x,y+r*.04,r*1.06,r*1.08);E(g,'#d9735a',x,y,r,r*1.02);E(g,'#241333',x+dx*.4,y+r*.08,r*.79,r*.83);
  const X=x+dx,Y=y+r*.14;E(g,b>.5?'#e0805f':'#f2bd8f',X,Y,r*.7,r*.72);
  if(l>.25)for(const k of[-1,1])E(g,'#e88a6a',X+k*r*.42,Y+r*.2,r*.14,r*.09);
  P(g,'#3a1c48',[X-r*.72,Y-r*.02,X-r*.66,Y-r*.5,X-r*.2,Y-r*.76,X+r*.35,Y-r*.74,X+r*.68,Y-r*.42,X+r*.72,Y-r*.02,X+r*.52,Y-r*.36,X+r*.18,Y-r*.42,X-r*.1,Y-r*.34,X-r*.45,Y-r*.4]);
  for(const k of[-1,1]){const u=X+k*r*.28+dx*.5,v=Y+r*.02,lid=k<0?F.lidL:F.lidR,w=Math.max(1,r*.09);
    if(lid>.6)L(g,'#241333',w,[u-r*.12,v,u+r*.12,v+r*.03]);else{E(g,'#fff3cf',u,v,r*.15,r*(.15+h*.06));E(g,'#241333',u+dx*.3,v,r*.09,r*(.12+h*.03))}
    const m=v-r*(.24+h*.12);L(g,'#241333',w*1.1,[u-k*r*.15,m+b*r*.13-l*r*.02,u+k*r*.17,m-b*r*.07])}
  if(h>.5)E(g,'#83395f',X,Y+r*.42,r*.1,r*.14);else{const u=l-b;L(g,'#83395f',Math.max(1,r*.09),[X-r*.22,Y+r*(.4-u*.09),X,Y+r*(.4+u*.1),X+r*.22,Y+r*(.4-u*.09)])}
}
function grund(g,t,vor,gegend){
  /* Drei Orte: Müllhalde, Fluss, Raffinerie. Dazwischen wird es kurz dunkel */
  const n=clamp(vor/ENDE0);
  himmel(g,...[['#0b0712','#241333','#5a2a5a','#b04e5e','#f0a062'],['#0b0712','#101a33','#24305a','#1f666a','#67bfa6'],['#0b0712','#2a0f22','#6e1424','#b3202f','#f0a062']][gegend]);sterne(g,50,[60,90,40][gegend]);
  if(gegend===1){glow(g,205,30,40,'#fff3cf',.4);E(g,'#fff3cf',205,30,11);E(g,'#d8cdc6',201,27,2.5);E(g,'#d8cdc6',208,34,1.8)}
  g.save();g.translate(128,86);g.scale(1+n*.6,1+n*.6);g.translate(-128,-86);werk(g,86,40,gegend===2?'#83395f':'#5a2a5a',.7,0);werk(g,88,11,'#241333',.8);if(vor<ENDE0-4)schlot(g,128,88,40,t,G.zu?0:1);g.restore();rauch(g,60,62,t,gegend===2?'#6e1424':'#83395f');if(gegend===2)rauch(g,196,56,t+3,'#83395f');
  if(gegend===0)for(const k of[-1,1])P(g,'#170d22',[128+k*30,86,128+k*52,74,128+k*74,80,128+k*98,64,128+k*140,72,128+k*140,92,128+k*30,92]);
  R(g,lin(g,0,84,0,192,gegend===1?'#24305a':'#3a1c48',gegend===1?'#0f1a2a':'#170d22'),0,84,256,108);
  if(gegend===1){for(let i=0;i<34;i++){const y=88+hash(i)*100,u=hash(i+50)*256,w=(4+hash(i+7)*14)*(y-70)/60,a=ruhe?.5:.35+.35*Math.sin(t*1.5+i*2);g.globalAlpha=a;R(g,i%5?'#35908a':'#fff3cf',u,y,w,1)}g.globalAlpha=1}
  P(g,lin(g,0,84,0,192,['#5a2a5a','#4a4450','#4a2030'][gegend],'#2b2730'),[120,84,136,84,262,192,-6,192]);
  if(gegend===1)for(const k of[-1,1]){L(g,'#756c76',2,[128+k*8,80,128+k*134,170]);L(g,'#4a4450',1.4,[128+k*8,83,128+k*134,186])}
  for(let i=0;i<14;i++){const z=((i/14-vor/VOR*1)%1+1)%1,[x,y,s]=lage(z);for(const k of[-.5,.5]){const u=lage(z,k)[0];R(g,gegend===1?'#a79ca0':'#d9735a',u-1.2*s,y,2.4*s,Math.max(1,9*s))}
    if(gegend===1){for(const k of[-1,1]){const u=128+k*(8+(y-84)*1.16);R(g,'#756c76',u-1.5*s,y-24*s,3*s,24*s);if(i%5===0){E(g,'#fbd28a',u,y-27*s,4*s);if(z<.8)glow(g,u,y-27*s,18*s,'#fbd28a',.35)}}}
    else for(const k of[-1,1]){const u=lage(z,k*(2.4+hash(i)*1.4))[0];if(i%3===0){R(g,'#170d22',u-1.5*s,y-46*s,3*s,46*s);const c=gegend===2?'#f0443c':'#fbd28a';E(g,c,u,y-47*s,4*s);if(z<.8)glow(g,u,y-47*s,18*s,c,.35)}
      else if(gegend===0){const h=(16+hash(i+k+3)*26)*s;P(g,'#241333',[u-30*s,y+2,u-16*s,y-h*.7,u-2*s,y-h,u+15*s,y-h*.6,u+30*s,y+2]);for(let q=0;q<4;q++){const a=hash(i*7+q+k),b=hash(i*3+q);R(g,['#756c76','#7a4a3a','#83395f','#1f666a'][q],u+(a-.5)*34*s,y-b*h*.6-5*s,7*s,5*s)}}
      else{R(g,'#170d22',u-9*s,y-26*s,18*s,26*s);E(g,'#170d22',u,y-26*s,9*s,4*s);R(g,'#6e1424',u-9*s,y-15*s,18*s,2*s)}}}
}
const BLICK=[{von:[75.7,86.3],y:130.6,rand:114,ziel:166,dreh:8,c:[103,191,166]},{von:[191.4,178.6],y:133.7,rand:162,ziel:110,dreh:5,c:[240,160,98]}],TREFF=138;
const duFarbe=(i,k)=>'#'+BLICK[i].c.map((c,n)=>Math.round(mix(mix(c,[240,40,50][n],k.b),[251,200,120][n],k.l)).toString(16).padStart(2,'0')).join('');
function duKegel(g,B,t){const s=ruhe?0:Math.sin(t*1.7);g.save();g.globalCompositeOperation='lighter';
  B.k.forEach((k,i)=>{if(k.an<.02)return;const o=BLICK[i],r=i?-1:1,c=duFarbe(i,k),d=o.dreh*f(i).steer,x1=mix(o.ziel,TREFF-r*7,B.streit),w=mix(12,15,Math.max(k.l,B.klang))+B.klang*(2+s*2),y1=132+B.klang*s*r*3;
    g.globalAlpha=k.an*(.34+k.b*.12);for(const e of o.von)P(g,lin(g,e+d,0,x1,0,c+'ee',c+'aa',c+Math.round(mix(40,150,B.streit)).toString(16)),[e+d,o.y-1,x1,y1-w,x1+r*2,y1,x1,y1+w,e+d,o.y+1])});
  g.restore();
  if(B.streit>.03){g.globalAlpha=B.streit*.75;E(g,'#0b0712',TREFF,132,6,17);for(let i=0;i<16;i++){const p=ruhe?hash(i+4):(hash(i+4)+t*(.25+hash(i)*.15))%1,x=TREFF+(i%2?1:-1)*(1+p*9)|0,y=134+(i/15-.5)*30-p*6|0;g.globalAlpha=B.streit*Math.sin(p*Math.PI);if(i%3<2){R(g,'#fbd28a',x-1,y,3,1);R(g,'#fbd28a',x,y-1,1,3)}R(g,'#fff3cf',x,y,1,1)}}
  if(B.klang>.03){g.globalAlpha=B.klang;for(let x=BLICK[0].rand;x<BLICK[1].rand;x++){const u=Math.sin((x-114)/48*Math.PI),v=Math.sin(x*.26-(ruhe?0:t*1.7))*8*u;R(g,'#d9735a',x,132-v|0,1,1);R(g,'#f0a062',x,132+v|0,1,1)}}
  g.globalAlpha=1}
function duSchein(g,B){B.k.forEach((k,i)=>{if(k.an<.02)return;const o=BLICK[i],c=duFarbe(i,k),d=o.dreh*f(i).steer,e=o.von[1]+d-(i?4.5:-4),q=(o.rand-e)/(o.ziel-e)*12;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=k.an*.3;P(g,c,[e,o.y-1,o.rand,o.y-q,o.rand,o.y+q,e,o.y+1]);g.restore()})}
let duHinten=null;const duTal=()=>{const c=Object.assign(document.createElement('canvas'),{width:256,height:192}),g=c.getContext('2d',{willReadFrequently:true});
  himmel(g,'#0b0712','#241333','#5a2a5a','#b04e5e','#f0a062');for(let i=0;i<34;i++)R(g,'#fff3cf',hash(i+9)*256|0,hash(i+50)*70|0,1,1);werk(g,112,40,'#3a1c48',.8,0);R(g,lin(g,0,140,0,192,'#3a1c48','#170d22'),0,140,256,52);return c};
function duMale(g){const t=uhr,r=du.r,a=du.art,ph=du.phase,lauf=ph==='lauf',F=[zart(0),zart(1)],B=duBlicke();
  g.drawImage(duHinten??=duTal(),0,0);
  g.globalAlpha=.55*(1-B.klang);R(g,'#1d0f2c',0,0,256,192);g.globalAlpha=1;if(B.klang>.02)glow(g,TREFF,124,170,'#d9735a',B.klang*.45);
  // Das Auge schaut zu, wer gerade dran ist. Beim Lachen schielt es und bekommt einen Hut
  const lach=a==='lachen'&&lauf,bx=a==='nach'&&lauf?(r.pose?(r.vor?-.8:.8):(r.vor?.8:-.8)):lach&&du.t>9?Math.sin(t*9)*.9:Math.sin(t*.8)*.25;glow(g,128,62,58,'#f0443c',.25);augeGross(g,128,62,36,{bx,by:lach&&du.t>9?Math.cos(t*7)*.5:.15,lid:du.lid,t,iris:['#fbd28a','#f0443c','#6e1424','#241333']});
  if(lach&&du.t>12){P(g,'#fbd28a',[110,30,128,-4,146,30]);E(g,'#f0443c',128,-3,4)}if(lach&&du.t>4&&du.t<9)kuh(g,-30+(du.t-4)*64,40+Math.sin(t*5)*6,1.2,t);
  if(du.wind&&!ruhe)for(let i=0;i<26;i++){const x=(hash(i)*300+t*(140+hash(i+3)*120))%300-20,y=40+hash(i+7)*120;R(g,i%3?'#d8cdc6':'#a79ca0',x,y,6+hash(i)*8,1)}
  // links der Fernseher, rechts Mina. Wer den Punkt holt, leuchtet
  for(const i of[0,1])if(ph==='aus'&&(r.aus===2||r.aus===1-i))glow(g,i?184:86,128,60,'#fbd28a',.45);
  duKegel(g,B,t);selbst(g,58,106,56,50,F[0],t);P(g,lin(g,164,0,206,0,'#f0a062','#d9735a','#83395f'),[170,152,200,152,212,192,158,192]);minaKopf(g,185,130,23,F[1],t);duSchein(g,B);
  for(const i of[0,1])for(let k=0;k<3;k++){const x=i?198-k*12:62+k*12;E(g,'#0b0712',x,92,5);E(g,du.pkt[i]>k?'#fbd28a':'#3a1c48',x,92,3.4);if(du.pkt[i]>k)glow(g,x,92,11,'#fbd28a',.6)}
  // Mach es nach: das Vorbild in der Mitte, darunter läuft die Zeit
  if(a==='nach'&&lauf&&r.pose){const w=r.pose;E(g,'#0b0712',128,128,19);if(w==='links'||w==='rechts'){const k=w==='links'?-1:1;E(g,'#67bfa6',128,128,16);P(g,'#0b0712',[128+k*10,128,128-k*4,118,128-k*4,138])}else gesichtchen(g,w,128,128,16);const q=clamp(1-r.zugT/(r.frist||3));R(g,'#0b0712',96,152,64,6);R(g,q<.3?'#f0443c':'#fbd28a',97,153,62*q,4)}
  for(const q of G.funken){g.globalAlpha=clamp(q.l*2);R(g,q.c,q.x,q.y,2,2)}g.globalAlpha=1;Bilder.raster(g,256,192)}
return{grund,minaKopf,duell(g,d,f){du=d;gesichter=f;duMale(g)}}})();
return{Sofa,Zwei,stelle(t,r){uhr=t;ruhe=!!r}}})();
