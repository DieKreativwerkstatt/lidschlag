/* Grauwasser von oben bei Nacht, das letzte Bild der Fahrt. Stadt.male(ctx,helle,t,o) malt in jeder Canvas-Größe.
   helle: wie viele Bilder angeschaut wurden. Genau so viele Fenster leuchten (Kommazahl: das nächste geht gerade an). Bei allen wird nach und nach die ganze Stadt warm.
   o: alle (wie viele Bilder es gibt, sonst 14), ruhe (ohne Bewegung), frei (so viele Punkte sind oben verdeckt, der Mond rückt darunter), ganz 0 bis 1 (wie weit die Stadt schon hell ist, sonst von selbst über zwölf Sekunden)
   Kommt man an, gehen die Fenster eins nach dem anderen an
   Die Stadt ist zweimal fertig gemalt, einmal schlafend, einmal wach. Jedes Mal wird nur entschieden, welcher Punkt von welchem Bild kommt. Das kostet fast nichts */
const Stadt=(()=>{
const {R,P,E,L,lin,glow,werk,schlot,hund,hash,mix,clamp}=Bilder.T,TAU=Math.PI*2;
const weich=k=>k*k*(3-2*k),ganzzahl=Math.round;
/* Zwei Farbkisten für dieselbe Stadt */
const NACHT={himmel:['#0b0712','#0b0712','#1a1f45','#2c3a74'],berg:'#170d22',werk:'#170d22',boden:['#14141f','#170d22','#0e1626'],fluss:['#2c3a74','#1a1f45','#0e2a33'],ufer:'#0b0712',gasse:'#1d1d33',
  wand:['#1a1f45','#241333','#14223c','#2a2147','#0e2a33'],seite:'#0b0712',dach:['#2c3a74','#23305e','#3a1c48','#1f2f4c','#33305f'],first:'#4b66a8',ziegel:'#1a1f45',glas:['#08161c','#0b0712'],rahmen:'#0b0712',lampe:0};
const WACH={himmel:['#0b0712','#1a1f45','#5a2a5a','#d9735a'],berg:'#3a1c48',werk:'#5a2a5a',boden:['#5a2a5a','#4a2440','#3a1c48'],fluss:['#d9735a','#83395f','#2c3a74'],ufer:'#241333',gasse:'#7a4a3a',
  wand:['#d9735a','#b04e5e','#c9805a','#83395f','#a8603f'],seite:'#5a2a5a',dach:['#83395f','#6e1424','#5a2a5a','#8a3a3a','#4a3a66'],first:'#f0a062',ziegel:'#3a1c48',glas:['#fbd28a','#fff3cf','#f0a062','#fbd28a'],rahmen:'#5a2a5a',lampe:1};
/* Wer hinter den besonderen Fenstern wohnt: Haar, Kleid, Art (1 Hut, 2 Dutt, 3 Ohren, 4 Mütze) */
const LEUTE=[['#241333','#2c3a74',1],['#7a4a3a','#b3202f',3],['#d8cdc6','#35908a',2],['#fff3cf','#83395f',4],['#7a4a3a','#5a2a5a',0],['#a79ca0','#3a1c48',1],['#b3202f','#6e1424',0],['#241333','#1f666a',0],['#d8cdc6','#b04e5e',2],['#756c76','#4a4450',3],['#5a2a5a','#d9735a',1],['#7a4a3a','#4b66a8',4]];

/* ---------- Der Stadtplan: einmal gewürfelt, immer derselbe ---------- */
function plan(W,H,alle,frei=0){
  const hoch=H>W,y0=ganzzahl(Math.max(H*(hoch?.2:.25),frei?frei+26:0)),tiefe=y=>clamp((y-y0)/(H-y0)),gr=y=>mix(.3,hoch?1.5:1.38,tiefe(y))*Math.min(1.25,Math.max(W,H*.8)/300);
  const mitte=y=>{const v=tiefe(y);return W*(.6+.17*Math.sin(v*5.4+.5)*(1-v*.35)-.1*v)},breit=y=>mix(5,W*.17,tiefe(y)**1.25);
  const haeuser=[],lampen=[];let y=y0+5,r=0,strasse=null;const ziel=y0+(H-y0)*(hoch?.5:.47);
  while(y<H+30){const s=gr(y),m=mitte(y),b=breit(y)/2+4*s,allee=!strasse&&y>=ziel;if(allee)strasse={y:ganzzahl(y+8*s),s};
    let x=-12*s-hash(r*7)*14*s,i=0;while(x<W+6){const z=r*53+i++,w=(19+hash(z)*15)*s;if(x+w>m-b&&x<m+b){x=m+b+hash(z+1)*3*s;continue}
      const h=(20+hash(z+2)*11)*s;haeuser.push({x:ganzzahl(x),y:ganzzahl(y+(hash(z+8)-.5)*3*s),w:ganzzahl(w),h:ganzzahl(h),d:ganzzahl((8+hash(z+3)*6)*s),s,z,giebel:hash(z+4)>.52,r});
      if(hash(z+5)>.45&&s>.5)lampen.push({x:ganzzahl(x+w+1.5*s),y:ganzzahl(y+5*s),s,r});x+=w+(hash(z+6)>.8?7:1.5)*s}
    y+=(allee?56:31)*s;r++}
  // Der Hang vorn, auf dem Mina sitzt
  const hang=x=>H-H*(hoch?.1:.125)-Math.sin(clamp(x/W*1.25)*Math.PI)*H*.05+Math.max(0,x/W-.55)*H*.24,deckt=(h,f)=>h.x-1<f.x+f.w&&h.x+h.w+1>f.x&&h.y-h.h-h.d-3<f.y+f.h&&h.y>f.y;
  // Aus allen Häusern die mit freiem Blick, dann möglichst weit voneinander
  let wahl=haeuser.map(h=>{const w=Math.max(5,ganzzahl(8.5*h.s)),e=Math.max(6,ganzzahl(10*h.s));return{h,x:ganzzahl(h.x+h.w/2-w/2),y:h.y-h.h+ganzzahl(2.5*h.s),w,h_:e}}).filter(f=>f.h.s>(hoch?.52:.5)&&f.x>5&&f.x+f.w<W-5&&f.h.w>f.w+5&&f.y+f.h_<hang(f.x)-3);
  const mx=W*(hoch?.3:.27),my=hang(mx);wahl=wahl.filter(f=>f.x+f.w<mx-48||f.x>mx+52||f.y+f.h_<my-46); // dort sitzen Mina, Rost und der Wagen
  wahl=wahl.filter(f=>!haeuser.some(h=>h.r>f.h.r&&deckt(h,{x:f.x-1,y:f.y-1,w:f.w+2,h:f.h_+2})));
  const fenster=[];while(fenster.length<alle&&wahl.length){let best=null,bw=-1;for(const f of wahl){const ab=fenster.length?Math.min(...fenster.map(q=>Math.hypot(q.x-f.x,(q.y-f.y)*1.3))):-Math.hypot(f.x-W*.36,f.y-H*.6)+999;if(ab>bw){bw=ab;best=f}}fenster.push(best);wahl=wahl.filter(f=>f.h!==best.h)}
  for(const f of fenster)f.h.eigen=f;
  return{W,H,hoch,frei,y0,gr,mitte,breit,haeuser,lampen,strasse,hang,fenster,tiefe}}

/* ---------- Malen. F ist die Farbkiste, an: die Stadt ist wach. gew sammelt alle gewöhnlichen Fenster ---------- */
function haus(g,h,F,gew){const{x,y,w,s,z,d}=h,H=h.h,o=y-H,n=z%5,wand=F.wand[z%F.wand.length],dach=F.dach[(z*3+1)%F.dach.length];
  R(g,F.seite,x-1,o,w+2,H+2);R(g,lin(g,0,o,0,y,wand,F.lampe?'#5a2a5a':'#170d22'),x,o,w,H);
  if(n===1)for(let i=x+2;i<x+w-1;i+=Math.max(4,ganzzahl(6*s)))R(g,F.seite,i,o,1,H);       // Fachwerk
  const k=Math.max(1,ganzzahl(2*s));
  if(h.giebel){P(g,F.seite,[x-k-1,o+1,x+w/2,o-d-2,x+w+k+1,o+1]);P(g,dach,[x-k,o,x+w/2,o-d-1,x+w+k,o]);P(g,wand,[x+k+1,o+1,x+w/2,o-d+k+1,x+w-k-1,o+1]);L(g,F.first,Math.max(.8,s),[x-k,o,x+w/2,o-d-1]);if(s>.55){const u=Math.max(2,ganzzahl(3*s)),a=[ganzzahl(x+w/2-u/2),ganzzahl(o-d*.48),u,u];R(g,F.glas[z%F.glas.length],...a);gew.push(a)}}
  else{P(g,dach,[x-k,o+1,x+k*1.5,o-d,x+w-k*1.5,o-d,x+w+k,o+1]);for(let q=2;q<d;q+=Math.max(2,ganzzahl(2.6*s)))R(g,F.ziegel,x+k*(1-q/d)+(q%2),o-q,w-k*2*(1-q/d),.7);R(g,F.first,x+k*1.5,o-d-.5,w-k*3,1);if(s>.7&&n===2){const u=ganzzahl(4*s),a=[ganzzahl(x+w*.3),ganzzahl(o-d*.72),u,ganzzahl(3*s)];P(g,wand,[a[0]-2,a[1]+a[3]+1,a[0]+u/2,a[1]-3*s,a[0]+u+2,a[1]+a[3]+1]);R(g,F.glas[z%F.glas.length],...a);gew.push(a)}}
  if(hash(z+11)>.35){const c=ganzzahl(x+w*(hash(z+12)>.5?.2:.72)),u=Math.max(2,ganzzahl(3*s));R(g,F.seite,c-.5,o-d-ganzzahl(4*s),u+1,ganzzahl(6*s));R(g,F.lampe?'#b04e5e':'#4a4450',c,o-d-ganzzahl(4*s),u,ganzzahl(5*s));h.rauch=[c+u/2,o-d-5*s]}
  const fw=Math.max(1,ganzzahl(3.4*s)),fh=Math.max(1,ganzzahl(4.6*s)),sx=Math.max(3,ganzzahl(7.6*s)),sy=Math.max(3,ganzzahl(8.4*s)),sp=Math.max(1,Math.floor((w-2)/sx)),rand=ganzzahl((w-(sp-1)*sx-fw)/2),e=h.eigen;
  for(let v=0;v<3;v++)for(let u=0;u<sp;u++){const a=[x+rand+u*sx,o+Math.max(2,ganzzahl(3.2*s))+v*sy,fw,fh];if(a[1]+fh>y-1||e&&a[0]+fw>e.x-2&&a[0]<e.x+e.w+2&&a[1]+fh>e.y-2&&a[1]<e.y+e.h_+3)continue;
    const aus=F.lampe&&hash(z*9+v*5+u)>.9;R(g,aus?'#3a1c48':F.glas[(z+u*3+v)%F.glas.length],...a);if(fw>3&&!aus)R(g,F.rahmen,a[0]+(fw>>1),a[1],1,fh);if(fw>2)R(g,F.lampe?'#f0a062':'#2c3a74',a[0]-(fw>4?1:0),a[1]+fh,fw+(fw>4?2:0),1);gew.push(a)}
  if(e){R(g,F.lampe?'#fff3cf':'#4a4450',e.x-1,e.y-1,e.w+2,e.h_+2);R(g,F.lampe?'#fbd28a':'#08161c',e.x,e.y,e.w,e.h_);if(F.lampe)R(g,'#fff3cf',e.x,e.y,e.w,ganzzahl(e.h_*.3));R(g,F.lampe?'#d9735a':'#756c76',e.x-2,e.y+e.h_+1,e.w+4,1)}}
function zelt(g,x,y,s,an){E(g,'#0b0712',x,y+1,17*s,3*s);for(let i=0;i<6;i++)P(g,an?i%2?'#b04e5e':'#fbd28a':i%2?'#3a1c48':'#4a4450',[x,y-24*s,x-15*s+i*5*s,y,x-10*s+i*5*s,y]);if(an){glow(g,x,y-8*s,26*s,'#f0a062',.7)}P(g,an?'#fff3cf':'#170d22',[x,y-11*s,x-3*s,y,x+3*s,y]);R(g,an?'#f0443c':'#5a2a5a',x,y-28*s,5*s,3*s);L(g,'#a79ca0',1,[x,y-24*s,x,y-28*s])}
function mast(g,x,y,s,an){const c=an?'#d9735a':'#4a4450';L(g,c,1,[x-5*s,y,x,y-46*s]);L(g,c,1,[x+5*s,y,x,y-46*s]);for(let i=1;i<7;i++){const k=1-i/7.4;L(g,c,.8,[x-5*s*k,y-46*s*(1-k),x+5*s*k,y-46*s*(1-k)]);L(g,c,.5,[x-5*s*k,y-46*s*(1-k),x+4*s*(k-.13),y-46*s*(1-k+.13)])}}
function malePlan(p,F){const{W,H,y0}=p,an=!!F.lampe,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true}),gew=[];
  R(g,lin(g,0,0,0,y0+4,...F.himmel),0,0,W,y0+6);for(let i=0;i<W*y0/(an?70:110);i++)R(g,hash(i)>.7?'#fff3cf':'#86a5d6',hash(i+9)*W|0,hash(i+50)**1.3*y0*.86|0,1,1);
  {const x=W*.15,r=W>300?10:8,y=Math.max(y0*.36,p.frei?p.frei+r+2:0);glow(g,x,y,r*4.4,an?'#fbd28a':'#86a5d6',.5);E(g,'#fff3cf',x,y,r);E(g,'#d8cdc6',x-r*.3,y-r*.2,r*.24);E(g,'#d8cdc6',x+r*.3,y+r*.35,r*.17)} // der Mond
  P(g,F.berg,[0,y0+6,0,y0-9,W*.07,y0-17,W*.13,y0-12,W*.19,y0-20,W*.28,y0-7,W*.36,y0+6]);for(let i=0;i<26;i++)R(g,an?['#7a4a3a','#b04e5e','#4a4450'][i%3]:['#241333','#2b2730','#0e2a33'][i%3],W*.02+hash(i)*W*.28|0,y0-1-hash(i+7)*10|0,2+hash(i+3)*3,1); // Halde 9
  for(let x=-10;x<W;x+=256){g.save();g.translate(x,0);werk(g,y0+4,31+x,F.werk,.52,an?1:0);g.restore()}
  R(g,lin(g,0,y0,0,H,...F.boden),0,y0+3,W,H-y0);if(an)glow(g,W*.5,y0+4,W*.5,'#d9735a',.5);
  // Der Fluss
  const ufer=(d,c)=>{const l=[],r=[];for(let y=y0+3;y<=H+4;y+=4){const m=p.mitte(y),b=p.breit(y)/2+d*p.gr(y);l.push(m-b,y);r.unshift(m+b,y)}const q=[];for(let i=0;i<r.length;i+=2)q.push(r[i+1]===undefined?0:r[i],r[i+1]);const u=[];for(let y=H+4-(H+4-y0-3)%4;y>=y0+3;y-=4)u.push(p.mitte(y)+p.breit(y)/2+d*p.gr(y),y);P(g,c,[...l,...u])};
  ufer(3,F.ufer);ufer(1.6,F.gasse);ufer(0,lin(g,0,y0,0,H,...F.fluss));
  for(let i=0;i<W*1.1;i++){const y=y0+5+hash(i+5)**.8*(H-y0),m=p.mitte(y),b=p.breit(y)/2-2;R(g,an?i%3?'#fbd28a':'#f0a062':i%3?'#1a1f45':'#4b66a8',m+(hash(i+70)-.5)*2*b|0,y|0,1+hash(i+3)*6*p.gr(y),1)}
  // Reihe für Reihe von hinten nach vorn. Die breite Straße mit der Brücke liegt dazwischen
  let r=-1;const reihe=n=>{for(const q of p.lampen)if(q.r===n){const o=q.y-ganzzahl(11*q.s);if(an){glow(g,q.x,o,15*q.s,'#fbd28a',.75);E(g,'#f0a062',q.x,q.y,5*q.s,1.5*q.s)}R(g,an?'#241333':'#0b0712',q.x,o,1,q.y-o);R(g,an?'#fff3cf':'#4a4450',q.x-.5,o-1.5,2,2)}
    const st=p.strasse;if(st&&st.nach===n){const{y,s}=st;R(g,F.gasse,0,y-4*s,W,11*s);R(g,an?'#a8603f':'#2c3a74',0,y-4*s,W,1);for(let x=3;x<W;x+=ganzzahl(13*s))R(g,an?'#fbd28a':'#4a4450',x,ganzzahl(y+1.5*s),ganzzahl(5*s),1);
      const m=p.mitte(y),b=p.breit(y)/2+4*s;for(let i=0;i<3;i++){const x=m-b+(i+.5)*b*2/3;g.fillStyle='#0b0712';g.beginPath();g.ellipse(x,y+13*s,b*.27,7*s,0,Math.PI,TAU);g.fill()}R(g,an?'#b04e5e':'#33305f',m-b,y+6*s,b*2,2.4*s);for(const k of[-4,6])R(g,an?'#f0a062':'#4b66a8',m-b,ganzzahl(y+k*s),b*2,1);
      for(let i=0;i<=4;i++){const x=ganzzahl(m-b+i*b/2);for(const k of[-4,6]){const o=ganzzahl(y+k*s);R(g,an?'#5a2a5a':'#1a1f45',x-1,o-ganzzahl(5*s),2,ganzzahl(6*s));if(an)glow(g,x,o-6*s,8*s,'#fbd28a',.45);R(g,an?'#fff3cf':'#756c76',x-1,o-ganzzahl(6*s),2,2)}}if(q.zelt)zelt(g,...q.zelt,an)}};
  schlot(g,W*.86,y0+4,y0*.52,0,.1); // Das Auge schläft
  if(p.strasse)p.strasse.nach??=p.haeuser.filter(h=>h.y<p.strasse.y-2).at(-1)?.r;
  const q=p.marken??=(()=>{const b=p.haeuser.find(h=>h.s>.42&&h.s<.66&&!h.eigen&&h.x>W*.2&&h.x<W*.42);return{zelt:p.strasse?[W*.84,p.strasse.y+19*p.strasse.s,p.strasse.s*.62]:null,mast:b?[b.x+b.w/2,b.y-b.h-b.d+2,b.s*1.5]:null}})();
  for(const h of p.haeuser){if(h.r!==r){if(r>=0)reihe(r);r=h.r}haus(g,h,F,gew)}reihe(r);
  if(q.mast)mast(g,...q.mast,an);
  // Der Hang mit Gras, ganz vorn und immer dunkel
  const l=[0,H];for(let x=0;x<=W;x+=4)l.push(x,p.hang(x));l.push(W,H);P(g,an?'#241333':'#0b0712',l);for(let x=0;x<W;x+=2){const y=p.hang(x),k=2+hash(x+3)*5;L(g,an?'#241333':'#0b0712',1,[x,y+1,x+(hash(x)-.5)*3,y-k]);if(hash(x+8)>.72)R(g,an?'#d9735a':'#2c3a74',x,y-k*.4|0,1,1)}
  Bilder.raster(g,W,H);return{bild:new Uint32Array(g.getImageData(0,0,W,H).data.buffer),gew}}

/* ---------- Einmal bauen, dann nur noch mischen ---------- */
const fertig=new Map();
function bau(W,H,alle,frei=0){const n=[W,H,alle,frei].join('|');let s=fertig.get(n);if(s)return s;const p=plan(W,H,alle,frei),a=malePlan(p,NACHT),b=malePlan(p,WACH),N=W*H;
  const korn=new Float32Array(N),fern=new Float32Array(N).fill(1e9),sonst=new Uint8Array(N);for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++)korn[i]=hash(x*3.7+y*91.3);
  for(const[x,y,w,h]of a.gew)for(let v=y;v<y+h;v++)for(let u=x;u<x+w;u++)if(u>=0&&v>=0&&u<W&&v<H)sonst[v*W+u]=1;
  for(const f of p.fenster){const x=f.x+f.w/2,y=f.y+f.h_/2;for(let v=0,i=0;v<H;v++)for(let u=0;u<W;u++,i++){const d=Math.hypot(u-x,(v-y)*1.2);if(d<fern[i])fern[i]=d}}
  const muster=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let max=0;for(let i=0;i<N;i++){fern[i]+=korn[i]*korn[i]*16;if(fern[i]<1e8&&fern[i]>max)max=fern[i]}
  const bild=new ImageData(W,H);s={p,nacht:a.bild,wach:b.bild,korn,muster,fern,sonst,max,bild,aus:new Uint32Array(bild.data.buffer),seit:null,t:-1};if(fertig.size>3)fertig.clear();fertig.set(n,s);return s}

const PX=(g,c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w,h)};
/* Jemand am Fenster: erst nur ein Haarschopf über dem Brett, dann schaut er heraus */
function bewohner(g,f,i,k,t,ruhe){const[haar,kleid,art]=LEUTE[i%LEUTE.length],w=f.w,hoch=f.h_,b=Math.max(3,ganzzahl(w*.5)),x=f.x+ganzzahl((w-b)/2+(ruhe?0:Math.sin(t*.5+i*2)*w*.1)),y=f.y+hoch-ganzzahl(mix(1,hoch*.74,weich(k)));
  g.save();g.beginPath();g.rect(f.x,f.y-(art?2:0),w,hoch+(art?2:0));g.clip();PX(g,kleid,x-1,y+b,b+2,hoch);PX(g,haar,x,y-1,b,b);if(k>.5){PX(g,'#f0a062',x,y+(b>4?1:1),b,b-1);if(b>3&&(ruhe||(t+i)%5>.15)){PX(g,'#170d22',x+1,y+2);PX(g,'#170d22',x+b-2,y+2)}}
  if(art===1){PX(g,haar,x-1,y,b+2,1);PX(g,haar,x,y-2,b,2)}else if(art===2)PX(g,haar,x+(b>>1)-1,y-2,2,1);else if(art===3){PX(g,haar,x-1,y-1,1,2);PX(g,haar,x+b,y-1,1,2)}else if(art===4)PX(g,haar,x,y-2,b,2);g.restore()}
function busMalen(g,p,t,an,ruhe){const{y,s}=p.strasse,lang=ganzzahl(30*s),hoch=ganzzahl(11*s),W=p.W,x=ruhe?W*.3|0:ganzzahl((t*9)%(W+lang*3)-lang*1.5),u=ganzzahl(y+4*s),o=u-hoch;
  for(let i=0;i<16*s;i++)for(let v=-1;v<2+i/5;v++)if((i+v+x)%2===0&&(i<9*s||v%2))PX(g,'#fbd28a',x+lang+1+i,u-3+v-(i/9|0));PX(g,'#0b0712',x-1,o-1,lang+2,hoch+2);PX(g,an?'#35908a':'#1f666a',x,o,lang,hoch-1);PX(g,'#67bfa6',x,o,lang,1);PX(g,'#d9735a',x,o+ganzzahl(hoch*.64),lang,1);
  const w=Math.max(2,ganzzahl(4*s)),q=w+Math.max(1,ganzzahl(1.4*s));for(let i=0;(i+1)*q<lang-2;i++)PX(g,i%3===1?'#fff3cf':'#fbd28a',x+2+i*q,o+2,w,Math.max(2,ganzzahl(hoch*.38)));PX(g,'#fff3cf',x+lang-1,u-3,1,2);PX(g,'#f0443c',x,u-3,1,2);for(const k of[.2,.76]){PX(g,'#0b0712',x+lang*k,u-2,3,3);PX(g,'#756c76',x+lang*k+1,u-1)}}
/* Oben auf dem Hang: Mina, der Fernseher im Wagen und Rost. Von hinten, sie schauen dasselbe an wie du */
function oben(g,p,t,k,ruhe){const s=p.hoch?1.15:p.H<230?.8:1,x=p.W*(p.hoch?.3:.27),y=p.hang(x)+4,b=ruhe?0:Math.sin(t*1.3)*.5;g.save();g.translate(ganzzahl(x),ganzzahl(y));g.scale(s,s);
  glow(g,26,-16,30+(ruhe?0:Math.sin(t*9)*1.5),'#67bfa6',.35);
  // Der Wagen mit dem Fernseher von hinten: Lüftungsschlitze, Antennen, und vorn kommt sein Licht heraus
  L(g,'#a79ca0',1,[26,-27,19,-38]);L(g,'#a79ca0',1,[26,-27,34,-39]);R(g,'#b4e6c6',13,-28,26,20);R(g,lin(g,0,-27,0,-8,'#83395f','#5a2a5a','#3a1c48'),14,-27,24,20);for(let i=0;i<4;i++)R(g,'#241333',20,-22+i*3,12,1);P(g,'#7a4a3a',[9,-8,43,-8,40,0,12,0]);R(g,'#5a2a5a',9,-8,34,1.5);for(const q of[16,36]){E(g,'#0b0712',q,1,4);E(g,'#756c76',q,1,1.5)}
  // Mina, die Kapuze von hinten
  P(g,lin(g,-10,0,10,0,'#d9735a','#b04e5e','#5a2a5a'),[-7,-20+b,7,-20+b,12,2,-12,2]);R(g,'#83395f',-.5,-18+b,1,19);L(g,'#b04e5e',3,[7,-16+b,13,-9]);E(g,'#d9735a',0,-27+b,9,9.5);P(g,'#b04e5e',[-6,-34+b,6,-34+b,8,-20+b,-8,-20+b]);R(g,'#83395f',-1,-35+b,2,13);if(k>.3)L(g,'#fbd28a',1,[-8,-31+b,-3,-36.5+b,3,-36.5+b,8,-31+b]); // das Licht der Stadt auf der Kapuze
  // Rost daneben, der Schwanz geht
  g.translate(-27,2);hund(g,0,0,ruhe?0:k>.5?t:t*.3);g.restore()}

function male(ctx,helle,t,o={}){
  const W=ctx.canvas.width,H=ctx.canvas.height,alle=Math.max(1,o.alle||14),s=bau(W,H,alle,o.frei|0),{p,nacht,wach,korn,muster,fern,sonst,aus}=s,ziel=clamp(+helle||0,0,alle),ruhe=!!o.ruhe;
  // Neu angekommen: wieder bei null anfangen und hochzählen
  const dt=t-s.t;s.an=ruhe||o.ganz!=null?ziel:s.t<0||dt<0||dt>1.5?0:Math.min(ziel,(s.an||0)+dt*2.4);const n=s.an;
  // Sind alle da, wartet die Stadt einen Atemzug. Dann geht es von Fenster zu Fenster
  if(n<alle||dt<0&&!ruhe)s.seit=null;else s.seit??=t;s.t=t;const ganz=o.ganz??(s.seit===null?0:ruhe?1:clamp((t-s.seit-1.2)/12)),k=ganz<=0?0:ganz*ganz*(2-ganz);
  if(k>=1)aus.set(wach);else{aus.set(nacht);if(k>0){const r=k*s.max,rand=6+k*10;for(let i=0;i<aus.length;i++){const d=r-fern[i];if(d>0)aus[i]=d<rand&&korn[i]>.96?0xffcff3ff:wach[i]}}
    p.fenster.forEach((f,i)=>{const a=weich(clamp(n-i));if(a<=0)return;const x=f.x+f.w/2,y=f.y+f.h_/2,r=(7+f.w*1.35)*a,x0=Math.max(0,x-r|0),x1=Math.min(W-1,x+r|0),y0=Math.max(0,y-r|0),y1=Math.min(H-1,y+r|0);
      for(let v=y0;v<=y1;v++)for(let u=x0;u<=x1;u++){const j=v*W+u,d=Math.hypot(u+.5-x,(v+.5-y)*1.15),innen=u>=f.x-1&&u<=f.x+f.w&&v>=f.y-1&&v<=f.y+f.h_+1;if(innen?d<r*1.6+1:!sonst[j]&&d/r<.4+muster[(v&3)*4+(u&3)]/16*.6)aus[j]=wach[j]}})}
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.putImageData(s.bild,0,0);
  const z=ruhe?0:t;
  for(let i=0;i<9;i++)if(Math.sin(z*(.7+hash(i))+i*2.1)>.55)PX(ctx,'#fff3cf',hash(i+209)*W,hash(i+250)*p.y0*.7); // Sterne, die blinzeln
  for(let i=0;i<W/9;i++){const y=p.y0+8+hash(i+31)*(H-p.y0-8);if(y<p.hang(p.mitte(y))-8&&!(p.strasse&&Math.abs(y-p.strasse.y)<15*p.strasse.s)&&Math.sin(z*(.8+hash(i+2)*.9)+i*1.9)>.35){const u=p.mitte(y)+(hash(i+77)-.5)*p.breit(y)*.8,w=1+hash(i+5)*5*p.gr(y);if(verdeckt(p,u,y))continue;PX(ctx,k>.35+hash(i)*.5?'#fff3cf':'#86a5d6',u-w/2,y,w)}}
  for(const h of p.haeuser)if(h.rauch&&h.s>.5&&h.z%4===0)for(let i=0;i<5;i++){const q=((ruhe?.3:t*.07)+i/5+hash(h.z))%1,x=h.rauch[0]+q*13*h.s+Math.sin(q*6+h.z)*2,y=h.rauch[1]-q*20*h.s,a=1+q*3*h.s|0;if(y>p.y0*.5&&(i+h.z)%5!==4)for(let u=0;u<=a;u++)for(let v=0;v<a;v++)if((u+v+(x|0))%2<1-q*.3)PX(ctx,k>.5?'#a79ca0':'#4a4450',x+u,y+v)}
  if(p.marken?.mast&&(ruhe||Math.sin(t*2.4)>0)){const[x,y,q]=p.marken.mast;PX(ctx,'#f0443c',x-1,y-46*q-1,2,2)}
  if(p.strasse)busMalen(ctx,p,t,k>.5,ruhe);
  p.fenster.forEach((f,i)=>{const a=clamp((n-i-.45)/.55);if(a>0)bewohner(ctx,f,i,a,t,ruhe)});
  if(k>.6)for(let i=0;i<12;i++){const q=((ruhe?.4:t*.028)+i/12)%1,a=Math.min(1,(k-.6)*4)*Math.min(1,(1-q)*5),x=W*(.14+.74*hash(i+17))+Math.sin(z*.6+i)*4,y=mix(H*.7,p.y0*.35,q);if(hash(i+(z*3|0))<a)PX(ctx,i%3?'#fbd28a':'#fff3cf',x,y,q<.4?2:1,q<.4?2:1)} // Lichter steigen auf und werden Sterne
  oben(ctx,p,t,k,ruhe);ctx.restore();
  return{hell:n,ganz:k}}
const verdeckt=(p,x,y)=>p.haeuser.some(h=>h.y>y&&x>h.x-3&&x<h.x+h.w+3&&y>h.y-h.h-h.d-3);
return{male,bau:(W,H,alle=14)=>bau(W,H,alle).p}})();
