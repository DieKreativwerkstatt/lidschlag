/* Linie 9: die Brücke zu den echten Spielszenen. Nichts ist hier abgemalt, alles kommt aus bilder.js und auszug.js.
   LinieBilder.male(ctx,halt,wach,t,o) malt 256 mal 192 Punkte. wach 0: nur Umriss, gesenkte Köpfe, kaum Farbe. wach 1: hell und lebendig.
   Dazwischen hebt erst jemand den Kopf, und von dort aus läuft die Farbe durchs Bild, Punkt für Punkt.
   o: ruhe (ohne Wackeln), fenster (welche Scheibe: bei den vier Fenstern 0 bis 3, zu Besuch 0 Sofa, 1 Blickduell, 2 Brücke),
   ort [x,y]: wo der Finger liegt. Auch dort wird es hell */
const LinieBilder=(()=>{
const {R,P,E,L,lin,rad,glow,selbst,hund,hash,mix,clamp}=Bilder.T,W=256,H=192,TAU=Math.PI*2;
const HALTE=['einsteigen','bus','fenster','zelt','laternen','rohr','besuch','ufer','fensterbank'],TEILE=['sofa','duell','zuzweit'];
const weich=k=>k*k*(3-2*k),teil=(k,a,b)=>weich(clamp((k-a)/(b-a))); // ein Stück des Wachwerdens, weich an beiden Enden
const miene=o=>({boese:0,freundlich:0,staunen:0,mund:0,spuck:0,lidL:0,lidR:0,steer:0,nick:0,...o});
const blinzelt=(t,i=0)=>(t+i*1.7)%4.7<.13?1:0;
/* Eine Spielszene ohne die letzte Stufe: Das Rastern auf 32 Farben kommt erst ganz zum Schluss, nach dem Wachwerden.
   nur: das Fenster [x,y,b,h], das zu sehen sein soll, an: wohin es kommt */
const HALT={};
function roh(g,name,t,p,nur,an){
  g.save();if(nur){g.beginPath();g.rect(an[0],an[1],nur[2],nur[3]);g.clip();g.translate(an[0]-nur[0],an[1]-nur[1])}
  g.getImageData=()=>{throw HALT};try{Bilder.male(g,name,t,{hp:1,hit:0,talk:0,steer:0,an:1,mina:1,lid:0,...p})}catch(e){if(e!==HALT)throw e}finally{delete g.getImageData;g.restore();g.globalAlpha=1}}

/* ---------- Die Bilder. Jedes sagt, wer zuerst aufschaut: von dort kommt die Farbe ---------- */
const B={};
B.einsteigen={von:[52,122],weit:210,male(g,k,t,o){roh(g,'bus',t,{aussen:1,ruhe:o.ruhe,lid:1-teil(k,.1,.3)});
  // Hinter den Scheiben hebt einer nach dem anderen den Kopf. Erst die Bewegung, dann das Gesicht aus dem Spiel
  for(let i=0;i<4;i++){const q=teil(k,.2+i*.16,.44+i*.16),x=68+i*33;if(q<=0)continue;
    if(q>=1)roh(g,'bus',t,{aussen:1,ab:.0001,ruhe:o.ruhe},[x,94,27,34],[x,94]);
    else{g.save();g.beginPath();g.rect(x,94,27,34);g.clip();R(g,lin(g,0,92,0,130,'#fbd28a','#f0a062'),x,94,27,34);const y=mix(121,113,q);E(g,'#3a1c48',x+mix(14,13,q),y,mix(8,7,q),mix(7,8,q));g.globalAlpha=q;E(g,'#f0a062',x+13,y+.5,7,8);g.globalAlpha=1;R(g,'#3a1c48',x+4,mix(124,122,q),20,8);g.restore()}}}};
B.bus={von:[116,116],weit:190,male(g,k,t,o){const a=[1,3,0,2].map(n=>teil(k,.26+n*.15,.52+n*.15)); // erst das Kind, dann hinten links, zuletzt der mit den Kopfhörern
  roh(g,'bus',t,{fahrt:o.ruhe?0:1,ruhe:o.ruhe,koepfe:a,spiegel:0,froh:teil(k,.7,1),kind:{w:k>.62?'freundlich':k>.3?'staunen':'',da:teil(k,.05,.34)},lid:1-teil(k,.1,.3)})}};
/* Vier Fenster, jedes für sich eine Scheibe. Drinnen hebt jemand den Kopf, dann wird das Zimmer warm */
const WER=[[108,90],[144,68],[104,78],[143,94]];
B.fenster={orte:(o,k)=>[[...WER[o.f],k]],weit:185,male(g,k,t,o){const m=teil(k,.4,.9),l=1-teil(k,.3,.46),b=m>=1?blinzelt(t):0;
  roh(g,'stadt',t,{nr:o.f,licht:teil(k,.16,.96),ruhe:o.ruhe,lid:1-teil(k,.1,.3),F:miene({lidL:Math.max(l,b),lidR:Math.max(l,b),freundlich:m*.49})})}};
/* Im Zelt findet ein Licht nach dem anderen seinen Platz. Zum Schluss schlägt das Herz */
const LAGE=[[92,150],[66,118],[214,58],[46,74],[226,104],[186,148],[34,132]];
B.zelt={von:[128,76],weit:170,male(g,k,t,o){const l=Bilder.HERZ.map(([x,y],i)=>{const q=teil(k,.12+i*.085,.34+i*.085),[u,v]=LAGE[i],b=Math.sin(q*Math.PI)*16*(i%2?1:-1);return{x:mix(u,x,q)+b,y:mix(v,y,q)-Math.abs(b)*.6,...(q>=1?{fest:i}:{}),c:['#fbd28a','#67bfa6','#f0a062'][i%3]}});
  roh(g,'zelt',t,{ruhe:o.ruhe,lichter:l,herz:teil(k,.88,1)})}};
/* Ohne Laternen: ganz dunkel sieht man nur den Schein vom Wagen. Nach einer Weile kommt der Hang mit dem Stern */
B.laternen={von:[128,150],weit:200,dunkel:1,male(g,k,t,o){const l=k<1?0:o.seit,q=clamp(l-5),oben=l>6;roh(g,'nacht',t,oben?{oben:1,stern:1,ruhe:o.ruhe}:{fahrt:o.ruhe?0:1,ruhe:o.ruhe});
  const d=oben?1-teil(l,6,7.6):weich(q);if(d>0){g.globalAlpha=d;R(g,'#0b0712',0,0,W,H);g.globalAlpha=1}}};
B.rohr={von:[128,96],weit:150,male(g,k,t,o){const l=k<1?0:o.seit;roh(g,'rohr',t,{klar:teil(k,.15,1),ziel:teil(l,1.6,4.6),meiner:teil(l,4.4,6.4),ruhe:o.ruhe});R(g,'#0b0712',0,0,22,22)}}; // Ecke zu: bilder.js malt bei ziel dort versehentlich einen Wurf hin
/* Zu Besuch: das Wohnzimmer vom Sofa. Alle sind vor dem Fernseher eingenickt */
const GAESTE=[[0,{freundlich:.75}],[2,{staunen:1}],[7,{freundlich:1,mund:.7}],[4,{boese:.9}]];
B.sofa={von:[157,136],weit:210,male(g,k,t,o){const S=Auszug.Sofa,A=[2,1,0,3];Auszug.stelle(t,o.ruhe);
  S.zimmer(g,{W,H,quer:true});glow(g,128,206,160,'#35908a',.3+(o.ruhe?0:.05*Math.sin(t*11)*Math.sin(t*3.1)));S.sofa(g,true,1,false);
  GAESTE.forEach(([w,f],i)=>{const n=A.indexOf(i),q=teil(k,.1+n*.19,.36+n*.19),m=teil(k,.24+n*.19,.44+n*.19),x=128+(i-1.5)*58,h=51,hop=m>=1&&!o.ruhe?Math.max(0,Math.sin(t*1.9+i*1.7))*-1.4:0,y=111+(o.ruhe?0:Math.sin(t*1.2+i*1.7)*.7)+hop,s=i%2?1:-1;
    S.leib(g,w,x,y,{h});g.save();g.translate(x+s*(1-q)*5,y+h/2+(1-q)*9);g.rotate(s*(1-q)*.36);const l=1-teil(k,.2+n*.19,.34+n*.19),b=m>=1?blinzelt(t,i):0;
    S.kopf(g,0,0,h,miene({lidL:Math.max(l,b),lidR:Math.max(l,b),steer:m*Math.sin(t*.5+i*2)*.25,...Object.fromEntries(Object.entries(f).map(([a,v])=>[a,v*m]))}),w,t);g.restore()});
  S.sofa(g,true,1,true)}};
/* Blickduell: Das Auge wacht zuerst auf und ist Schiedsrichter */
B.duell={von:[128,62],weit:170,male(g,k,t,o){const m=teil(k,.5,.95),l=1-teil(k,.34,.5),lacht=m>=1&&t%9>6.4;Auszug.stelle(t,o.ruhe);
  Auszug.Zwei.duell(g,{art:'blinzeln',phase:'lauf',t:1,lid:teil(k,.06,.36),pkt:[1,1],wind:0,r:{}},[miene({lidL:l,lidR:l,boese:lacht?0:m*.7,freundlich:lacht?1:0,steer:m*.25}),miene({lidL:l,lidR:l,staunen:lacht?0:m*.6,freundlich:lacht?1:0,steer:-m*.25})])}};
/* Zu zweit über die Brücke, der Fernseher guckt, Mina lenkt */
B.zuzweit={von:[116,146],weit:200,male(g,k,t,o){const m=teil(k,.3,.8),l=1-teil(k,.12,.3),f=clamp(k)*(o.ruhe?0:1);weg+=clamp(t-wegT,0,.2)*f;wegT=t;Auszug.stelle(t,o.ruhe);Auszug.Zwei.grund(g,t,44+weg%24,1);
  const x=128+Math.sin(weg*.6)*16*f,y=178+(f?Math.abs(Math.sin(t*9))*-1*f:0),b=blinzelt(t);E(g,'#0b071299',x,182,40,6);
  P(g,'#7a4a3a',[x-36,y-12,x+6,y-12,x+3,y,x-33,y]);R(g,'#b04e5e',x-36,y-12,42,2);for(const r of[-28,-2]){E(g,'#0b0712',x+r,y+1,6);E(g,'#756c76',x+r,y+1,2.4)}
  selbst(g,x-34,y-48,38,36,miene({lidL:Math.max(l,b),lidR:Math.max(l,b),freundlich:m}),t);
  const n=(1-m)*5;P(g,lin(g,x+12,0,x+40,0,'#f0a062','#d9735a','#83395f'),[x+19,y-20,x+33,y-20,x+39,y+3,x+13,y+3]);L(g,'#d9735a',5,[x+18,y-15,x+5,y-10]);
  Auszug.Zwei.minaKopf(g,x+26,y-29+n,14,miene({lidL:l,lidR:l,freundlich:m*.9,steer:-.2+m*.3}),t);g.save();g.translate(x+56,183);g.scale(1.1,1.1);hund(g,0,0,o.ruhe?0:t);g.restore()}};
let weg=0,wegT=0;
/* Das Ufer, nur von weitem: Erst geht drüben ein Licht an, dann kommt etwas über das Wasser */
B.ufer={von:[152,74],weit:200,male(g,k,t,o){const l=k<1?0:o.seit,b=teil(k,.55,1)*.1+clamp(l/26)*.26;roh(g,'ufer',t,{drueben:teil(k,.04,.4),hier:teil(k,.3,.7),nebel:1-teil(k,.35,1)*.62,ruhe:o.ruhe,
  ...(k>.55?{boot:b,bx:150+Math.sin(t*.25)*5,schein:150+Math.sin(t*.25)*5,licht:teil(k,.7,1)*.8}:{})})}};
/* Endstation: Mina dreht sich um, und im Fenster macht der Fernseher die Augen auf */
B.fensterbank={von:[166,100],weit:190,male(g,k,t,o){const m=teil(k,.45,.85),l=1-teil(k,.3,.48),b=m>=1?blinzelt(t):0;roh(g,'heim',t,{stern:1,ruhe:o.ruhe,blick:k>.24?1:0,F:miene({lidL:Math.max(l,b),lidR:Math.max(l,b),freundlich:m*.49})})}};

/* ---------- Schlafen und Aufwachen ---------- */
/* Wie weit ist jeder Punkt von dem weg, der zuerst aufschaut? Dazu ein festes Korn, damit die Farbe nicht als Kreis kommt, sondern wie ein Sender, den man gerade findet */
const KORN=new Float32Array(W*H),karten=new Map();{const M=[0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++)KORN[i]=M[(y&7)*8+(x&7)]/64*.3}
function ferne(x,y,weit){const n=x+'|'+y+'|'+weit;let f=karten.get(n);if(!f){f=new Float32Array(W*H);for(let v=0,i=0;v<H;v++)for(let u=0;u<W;u++,i++)f[i]=Math.hypot(u-x,(v-y)*1.15)/weit+KORN[i];if(karten.size>40)karten.clear();karten.set(n,f)}return f}
const hell=new Float32Array(W*H),licht=new Uint8ClampedArray(W*H),form=new Uint8ClampedArray(W*H);
function schlafe(g,orte,weit,t,dunkel,ruhe){
  const im=g.getImageData(0,0,W,H),d=im.data,n=W*H;let wer=0;
  for(const[x,y,w]of orte){const f=ferne(x,y,weit),r=w*1.66;if(!wer++)for(let i=0;i<n;i++)hell[i]=(r-f[i])*2.6;else for(let i=0;i<n;i++){const h=(r-f[i])*2.6;if(h>hell[i])hell[i]=h}}
  for(let i=0,j=0;i<n;i++,j+=4)licht[i]=d[j]*.34+d[j+1]*.5+d[j+2]*.16;
  for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){let m=x?licht[i-1]:0,q;if(x<W-1&&(q=licht[i+1])>m)m=q;if(y&&(q=licht[i-W])>m)m=q;if(y<H-1&&(q=licht[i+W])>m)m=q;form[i]=m<licht[i]?m:licht[i]} // einzelne Punkte wie Sterne bekommen keinen Umriss, sie glimmen nur
  const atem=(dunkel?.6:1.25)+(ruhe?0:.14*Math.sin(t*1.1)),rest=dunkel?.05:.15; // im Schlaf atmen die Umrisse
  for(let y=0,i=0,j=0;y<H;y++)for(let x=0;x<W;x++,i++,j+=4){const h=hell[i];if(h>=1)continue;
    // Umriss: wo sich das Licht schnell ändert. Flächen bleiben fast schwarz, mit einem Hauch der eigenen Farbe
    const a=form[x?i-1:i],b=form[x<W-1?i+1:i],c=form[y?i-W:i],e=form[y<H-1?i+W:i];let k=(Math.abs(a-b)+Math.abs(c-e))*atem;k=k<14?0:k>150?136:k-14;
    const l=licht[i]>150?(licht[i]-150)/105*rest+.05:.05,r=9+d[j]*l+k*.5,q=6+d[j+1]*l+k*.36,s=17+d[j+2]*(l+.05)+k*.68; // was selbst leuchtet, glimmt auch im Schlaf ein wenig
    if(h<=0){d[j]=r;d[j+1]=q;d[j+2]=s;continue}
    const z=h*h*(3-2*h),rand=1+h*(1-h)*1.7; // wo die Farbe gerade ankommt, glimmt sie kurz warm
    d[j]=(r+(d[j]-r)*z)*rand;d[j+1]=(q+(d[j+1]-q)*z)*(rand*.75+.25);d[j+2]=(s+(d[j+2]-s)*z)*(rand*.4+.6)}
  g.putImageData(im,0,0)}

const seit={}; // wie lange ein Bild schon ganz wach ist
const name=(halt,o={})=>{const n=typeof halt==='number'?HALTE[halt]:halt;return n==='besuch'?TEILE[o.fenster|0]||TEILE[0]:n};
function male(ctx,halt,wach,t,o={}){
  const n=name(halt,o),b=B[n];if(!b)return;const k=clamp(+wach||0),f=clamp(o.fenster|0,0,3),wo=n+f;
  if(k<1||seit[wo]>t)seit[wo]=t;const s={ruhe:!!o.ruhe,f,seit:o.ruhe&&k>=1?99:t-(seit[wo]??=t)}; // ohne Bewegung steht gleich das letzte Bild da
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';b.male(ctx,k,t,s);ctx.restore();
  if(k<1){const orte=b.orte?b.orte(s,k):[[...b.von,k]];if(o.ort&&k>0)orte.push([o.ort[0]>>4<<4,o.ort[1]>>4<<4,k*.72]);schlafe(ctx,orte,b.weit,t,b.dunkel,s.ruhe)}
  Bilder.raster(ctx,W,H)}
return{W,H,HALTE,TEILE,male}})();
