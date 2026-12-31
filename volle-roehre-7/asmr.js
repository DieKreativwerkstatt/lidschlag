/* ASMR-Geräusche: weiche, nahe Fassungen aller Geräusche aus Musik.fx. Links der Fernseher, rechts Mina, dazu ein ganz leises Grundknistern.
   Alles wird hier gerechnet, keine Aufnahmen. Ausgeschaltet ist nichts davon angeschlossen und Musik.fx ruft wieder genau das Alte */
const Asmr=(()=>{
const R=32000,TV=-.75,MINA=.75,LEISER=.6,BETT=.045,VOLL=24; // R: Abtastrate der Vorräte. VOLL: höchstens so viele Klänge zugleich
const lese=(k,s)=>{try{return localStorage.getItem('lidschlag6-'+k)??s}catch{return s}},merke=(k,v)=>{try{localStorage.setItem('lidschlag6-'+k,v)}catch{}};
let an=lese('asmr','')==='1',K=null,abbau=0; // K: alles, was gerade am Ton hängt
const zf=()=>Math.random()*2-1,um=(a,b)=>a+Math.random()*(b-a),PI2=Math.PI*2;
/* ---------- Vorräte: kleine Klänge, einmal gerechnet, danach nur noch abgespielt. Das spart dem Handy viele Knoten ---------- */
const leer=s=>new Float32Array(s*R|0),fuell=(s,f)=>{const d=leer(s);for(let i=0;i<d.length;i++)d[i]=f(i/R,i);return d};
function sieb(d,typ,f,q=.7){const w=PI2*f/R,c=Math.cos(w),a=Math.sin(w)/2/q,n=1+a,b=typ==='tief'?[(1-c)/2,1-c,(1-c)/2]:typ==='hoch'?[(1+c)/2,-1-c,(1+c)/2]:[a,0,-a];let x1=0,x2=0,y1=0,y2=0;
  for(let i=0;i<d.length;i++){const x=d[i],y=(b[0]*x+b[1]*x1+b[2]*x2+2*c*y1-(1-a)*y2)/n;x2=x1;x1=x;y2=y1;y1=y;d[i]=y}return d}
/* Spitze auf 1, Anfang und Ende laufen sanft auf null: kein Knacks */
function rund(d,rein=.004,raus=.03){let m=1e-9;const n=d.length,a=rein*R,e=raus*R;for(let i=0;i<n;i++){if(i<a)d[i]*=.5-.5*Math.cos(Math.PI*i/a);if(n-1-i<e)d[i]*=.5-.5*Math.cos(Math.PI*(n-1-i)/e);m=Math.max(m,Math.abs(d[i]))}for(let i=0;i<n;i++)d[i]/=m;return d}
const rausch=s=>fuell(s,zf);
/* Fingerkuppe auf etwas: gedämpfte Eigentöne [Hz, Abklingzeit, Stärke] und ein weicher, dumpfer Aufsetzer */
const kuppe=(s,toene,weich,rein)=>{const n=sieb(rausch(s),'tief',700);return rund(fuell(s,(t,i)=>toene.reduce((x,[f,z,v])=>x+v*Math.exp(-t/z)*Math.sin(PI2*f*t),0)+n[i]*weich*Math.exp(-t/.014)),rein)};
const korn=(d,at,f,z,v)=>{const n=z*R|0;for(let i=0;i<n;i++)d[(at+i)%d.length]+=v*Math.sin(PI2*f*i/R)*(.5-.5*Math.cos(PI2*i/n))}; // ein Knisterkorn ohne harte Kante
const hz=n=>440*2**((n-69)/12),klingt=(t,f,z)=>[[1,1,1],[1.0035,.93,.55],[2.006,.5,.2],[2.99,.25,.07]].reduce((x,[k,d,v])=>x+v*Math.exp(-t/d/z)*Math.sin(PI2*f*k*t),0);
const BAU={
  holz:()=>{const k=um(.93,1.07);return kuppe(.3,[[215*k,.05,.9],[468*k,.036,.7],[830*k,.022,.4],[1290*k,.014,.2]],2.2,.014)},
  glas:()=>{const k=um(.97,1.03);return kuppe(.6,[[640*k,.05,.35],[1045*k,.15,.7],[1710*k,.09,.3],[2480*k,.05,.12]],1.6,.015)},
  knister:()=>{const s=.75,d=leer(s);for(let i=0;i<70;i++){const x=Math.random()**1.4;korn(d,x*(s-.02)*R|0,um(700,2900),um(.004,.009),um(.25,1)*Math.random()*Math.sin(Math.PI*Math.min(1,x*1.1+.12)))}return rund(d,.012,.08)},
  jacke:()=>{const s=.7,d=sieb(sieb(rausch(s),'band',1900,.6),'tief',3800),h=leer(s);for(let i=0;i<22;i++){const n=um(.03,.11)*R|0,a=Math.random()*(h.length-n)|0,v=Math.random()+.15;for(let j=0;j<n;j++)h[a+j]+=v*(.5-.5*Math.cos(PI2*j/n))}return rund(d.map((x,i)=>x*(h[i]+.12)*Math.sin(Math.PI*(i/d.length)**.75)),.02,.1)},
  pinsel:()=>{const s=.55,d=sieb(rausch(s),'band',1500,.55),b=sieb(rausch(s),'tief',38,.7);let m=0;for(const x of b)m=Math.max(m,Math.abs(x));return rund(d.map((x,i)=>x*(.65+.35*b[i]/m)*Math.sin(Math.PI*(i/d.length)**.6)**1.5),.02,.08)},
  meer:()=>rund(sieb(sieb(rausch(2.2),'tief',850),'hoch',160).map((x,i)=>x*Math.sin(Math.PI*(i/(2.2*R))**.6)**2),.05,.2),
  tropfen:()=>{const f=um(400,480);let p=0;return rund(fuell(.28,t=>(p+=PI2*f*(1+1.25*Math.min(1,t/.07))/R,Math.sin(p)*Math.exp(-t/.045))),.013)},
  kissen:()=>{const n=sieb(rausch(.45),'tief',420);let p=0;return rund(fuell(.45,(t,i)=>(p+=PI2*(95+75*Math.exp(-t/.06))/R,(Math.sin(p)+.45*Math.sin(2*p)+.2*Math.sin(3*p))*Math.exp(-t/.1)+n[i]*2.4*Math.exp(-t/.07))),.014,.08)},
  /* Aus dem Knurren wird ein Schnurren */
  schnurr:()=>{const s=1.25,n=sieb(rausch(s),'tief',520);let q=0;return rund(fuell(s,(t,i)=>(q+=(23+2*Math.sin(t*3))/R,((.5-.5*Math.cos(PI2*q))**1.7*.9+.1)*(n[i]*2.6+.3*Math.sin(PI2*112*t)+.32*Math.sin(PI2*224*t)+.2*Math.sin(PI2*336*t))*Math.sin(Math.PI*(t/s)**.7))),.05,.15)},
  summen:()=>{const s=.95;return rund(fuell(s,t=>[1,2,3,4].reduce((x,k)=>x+Math.sin(PI2*110*k*t+k)/k**.7,0)*Math.sin(Math.PI*(t/s)**.7)**1.4),.05,.15)},
  /* Klangschalen auf D4 und D5, die beiden dicht beieinander liegenden Grundtöne schweben */
  schale:()=>rund(fuell(2.4,t=>klingt(t,hz(62),.7)),.02,.5),
  schaleHoch:()=>rund(fuell(1.7,t=>klingt(t,hz(74),.5)),.024,.4)};
const ARTEN={schale:1,schaleHoch:1,meer:1,summen:1,schnurr:1},vorrat={};
const nimm=n=>{const l=vorrat[n]??=[];if(l.length<(ARTEN[n]||3)){const d=BAU[n](),b=K.ac.createBuffer(1,d.length,R);b.getChannelData(0).set(d);l.push(b);return b}return l[Math.random()*l.length|0]};
/* Grundknistern: 9 Sekunden im Kreis, ohne Naht. Körner überall im Kopf, rechts ein Hauch Regen auf der Jacke */
let bettPuffer=null;
function bett(){if(bettPuffer)return bettPuffer;const s=9,n=s*R,b=K.ac.createBuffer(2,n,R),l=b.getChannelData(0),r=b.getChannelData(1),tmp=leer(.012);
  for(let i=0;i<210;i++){tmp.fill(0);korn(tmp,0,um(600,2400),um(.004,.011),.2+.8*Math.random()**3);const p=i%3?um(-1,.1):um(0,1),at=Math.random()*n|0,vl=Math.cos((p+1)*Math.PI/4),vr=Math.sin((p+1)*Math.PI/4),spaet=p*.0006*R|0;for(let j=0;j<tmp.length;j++){l[(at+j+Math.max(0,spaet))%n]+=tmp[j]*vl;r[(at+j+Math.max(0,-spaet))%n]+=tmp[j]*vr}}
  const ue=R,w=sieb(rausch(s+1),'tief',900),m=(i)=>i<ue?w[i]*Math.sqrt(i/ue)+w[n+i]*Math.sqrt(1-i/ue):w[i]; // das letzte Stück blendet in den Anfang
  for(let i=0;i<n;i++){const x=m(i)*.11*(.7+.3*Math.sin(PI2*2*i/n));l[i]+=x*.35;r[i]+=x}return bettPuffer=b}
/* ---------- Anschließen und wieder abbauen ---------- */
function anschliessen(){
  const m=Musik.anschluss();if(!an||!m)return null;if(K)return K;
  const{ac,ziel}=m,g=v=>{const x=ac.createGain();x.gain.value=v;return x},l=g(1),r=g(1),paar=ac.createChannelMerger(2),sanft=ac.createBiquadFilter(),k=ac.createDynamicsCompressor(),runter=g(.36),deckel=ac.createWaveShaper(),tor=g(0),b=g(0),raum=ac.createConvolver(),rg=g(.5),q=ac.createBufferSource();
  K={ac,l,r,tor,b,raum,q,lebt:new Set(),alle:[l,r,paar,sanft,k,runter,deckel,tor,b,raum,rg,q]};
  l.connect(paar,0,0);r.connect(paar,0,1);paar.connect(sanft);sanft.type='lowpass';sanft.frequency.value=4600;sanft.Q.value=.5;
  k.threshold.value=-20;k.knee.value=8;k.ratio.value=6;k.attack.value=.004;k.release.value=.2;sanft.connect(k);k.connect(runter);runter.connect(deckel); // runter: nimmt zurück, was der Kompressor von selbst lauter macht
  /* Deckel: Leises bleibt unverändert, darüber biegt es sich weich. Egal wie viel zugleich klingt, lauter als .26 wird es nie */
  const c=new Float32Array(2049);for(let i=0;i<2049;i++){const x=i/1024-1,a=Math.abs(x);c[i]=a<.16?x:Math.sign(x)*(.16+.1*Math.tanh((a-.16)/.1))}deckel.curve=c;deckel.connect(tor);tor.connect(ziel);
  const ir=ac.createBuffer(2,ac.sampleRate*.9|0,ac.sampleRate);for(let s=0;s<2;s++){const d=ir.getChannelData(s);let y=0;for(let i=0;i<d.length;i++){y+=.25*(zf()-y);d[i]=y*(1-i/d.length)**3*Math.min(1,i/200)}}
  raum.buffer=ir;raum.connect(rg);rg.connect(sanft);
  q.buffer=bett();q.loop=true;q.connect(b);b.connect(tor);q.start();
  const t=ac.currentTime;tor.gain.setValueAtTime(0,t);tor.gain.linearRampToValueAtTime(1,t+.05);leise();waerme();return K;
}
/* Vorräte nach und nach füllen, je einer pro Atempause, damit im Spiel nichts ruckelt */
function waerme(){const n=Object.keys(BAU).find(n=>(vorrat[n]?.length||0)<(ARTEN[n]||3));if(n&&K){nimm(n);setTimeout(waerme,60)}}
const leise=()=>K&&K.b.gain.setTargetAtTime(document.hidden?0:BETT,K.ac.currentTime,document.hidden?.05:.8);
function abbauen(){clearTimeout(abbau);abbau=0;if(!K)return;const k=K;K=null;for(const w of[...k.lebt])w.weg();try{k.q.stop()}catch{}for(const n of k.alle)n.disconnect()}
/* ---------- Ein Klang im Raum ----------
   Jedes Ohr bekommt ihn mit eigener Verspätung (bis 0,6 ms), Lautstärke und Dumpfheit, so sitzt er im Kopfhörer neben dem Ohr. von, nach: -1 links bis 1 rechts, wandert über die Dauer */
function S(name,v,{w=0,r=1,bis=0,von=0,nach=von,hall=0,wichtig=0}={}){
  const k=K;if(!k)return;const{ac}=k,laeuft=ac.state==='running';
  if(k.lebt.size>=(laeuft?wichtig?VOLL+8:VOLL:4))return; // schläft der Ton (Anruf auf dem iPhone), staut sich nichts an, was beim Aufwachen auf einmal losginge
  const t=ac.currentTime+.01+w,q=ac.createBufferSource(),g=ac.createGain(),alle=[q,g];q.buffer=nimm(name);const d=q.buffer.duration/(bis?Math.min(r,bis):r);
  q.playbackRate.setValueAtTime(r,t);if(bis)q.playbackRate.linearRampToValueAtTime(bis,t+d*.7);g.gain.value=v*pegel;q.connect(g);
  for(const s of[-1,1]){const z=ac.createDelay(.01),f=ac.createBiquadFilter(),h=ac.createGain();f.type='lowpass';f.Q.value=.5;
    for(const[wo,wann]of von===nach?[[von,0]]:[[von,0],[nach,d]]){const nah=(1+s*wo)/2,setz=(p,x)=>wann?p.linearRampToValueAtTime(x,t+wann):p.setValueAtTime(x,t);setz(z.delayTime,.0001+.0006*Math.max(0,-s*wo));setz(f.frequency,1500+5500*Math.min(1,nah*1.6));setz(h.gain,.12+.88*Math.sin(nah*Math.PI/2))}
    g.connect(z);z.connect(f);f.connect(h);h.connect(s<0?k.l:k.r);alle.push(z,f,h)}
  if(hall){const h=ac.createGain();h.gain.value=hall;g.connect(h);h.connect(k.raum);alle.push(h)}
  const eins={weg(){q.onended=null;try{q.stop()}catch{}for(const n of alle)n.disconnect();k.lebt.delete(eins)}};k.lebt.add(eins);q.onended=eins.weg;q.start(t);
}
/* ---------- Die Geräusche: gleiche Namen und Aufrufe wie in musik.js ---------- */
const j=(m=1)=>m*um(.95,1.05);let seite=1,pegel=1;const wechsle=()=>seite=-seite;
const glocke=(n,v,w=0,von=0,nach=von,wichtig=0)=>S(n<69?'schale':'schaleHoch',v,{r:2**((n-(n<69?62:74))/12),w,von,nach,hall:.5,wichtig});
const reihe=(l,d,v)=>l.forEach((n,i)=>glocke(n,v,i*d,l.length>1?-.7+1.4*i/(l.length-1):0));
/* Abgleich, damit alle zueinander passen: gemessen gegen das Original, Kräftiges etwas leiser, Winziges nicht lauter als nötig */
const PEGEL={spuck:1.07,platsch:.76,konter:.75,stufe:.38,perfekt:.78,gut:.27,tick:.48,rang:.50,note:.47,tipp:.64,weiter:.36,ansage:.30,treffer:.56,autsch:.78,klick:.35,sieg:.47,gong:.68,aus:.52,an:.61,faden:.32,laden:.47,knurr:1.46};
const W={
  spuck(){S('tropfen',.3,{r:j(.85),von:TV,nach:.1});S('pinsel',.16,{r:1.3,von:TV,nach:.4})},
  platsch(){for(const[i,p]of[-.5,.6,-.1].entries())S('tropfen',.3-.05*i,{w:i*.085,r:j(.8+.17*i),von:p});S('meer',.1,{r:2.2})},
  konter(){S('knister',.3,{r:1.25,von:TV,nach:.5});S('pinsel',.3,{r:1.15,von:TV,nach:MINA});S('glas',.26,{w:.13,von:.3})},
  stufe(i){reihe(i>2?[62,69,74,81]:[57,62,69],.09,.2);S('holz',.22,{von:TV})},
  perfekt(k){const n=62+[0,3,5,7,10,12,15,17][Math.max(0,Math.min(7,k|0))];S('glas',.26,{r:j(),von:TV});glocke(n,.22,.03,-.4);glocke(n+12,.12,.12,.5);S('knister',.13,{r:1.4,von:-.3,nach:MINA})},
  gut(){S('holz',.26,{r:j(),von:-.45});glocke(57,.24,.02,.25)},
  tick(k){S('holz',.42,{r:.9+.45*k,von:.55*wechsle(),wichtig:1})},
  rang(i){reihe([[62,65,69],[62,65,69,74],[62,69,74,77],[62,69,74,77,81],[62,69,74,77,81,86]][i],.14,.2);S('meer',.14,{von:-.5,nach:.5})},
  note(i){const m=i%5;glocke([57,60,62,65,69][m],.34,0,-.6+.3*m,undefined,1)},
  /* Text: 11 ergibt sich in spiel.js aus dem Namen Mina, sie tippt rechts. Alle anderen kommen aus der Röhre links */
  tipp(h){S('holz',.1,{r:j(1.25+h*.03),von:(h===11?MINA:TV)+um(-.12,.12)})},
  weiter(){S('jacke',.3,{r:j(1.35),von:.1,nach:MINA});S('glas',.13,{r:j(.9)})},
  ansage(){S('glas',.22,{r:.8,von:TV});glocke(57,.2,.02,-.4);glocke(64,.2,.13,.1)},
  treffer(){reihe([62,69,74,81],.08,.18);S('pinsel',.3,{von:MINA,nach:TV});S('holz',.26,{r:.85})},
  autsch(){S('kissen',.42,{r:j()});S('jacke',.2,{w:.06,r:.85,von:.3,nach:-.4})},
  klick(){S('glas',.26,{r:j(),von:.5*wechsle()})},
  sieg(){reihe([62,65,69,74,77,81],.13,.2);S('meer',.2,{von:TV,nach:MINA});S('knister',.12,{w:.3,von:MINA,nach:TV})},
  /* Der Gong sagt auch: Augen wieder auf. Darum zwei klar getrennte Schläge und nie weggelassen */
  gong(){glocke(62,.42,0,-.35,-.35,1);glocke(69,.36,.3,.35,.35,1)},
  aus(){S('summen',.3,{r:1.1,bis:.55,von:TV});S('knister',.2,{r:.9,von:TV,nach:0})},
  an(){S('summen',.24,{r:.6,bis:1.15,von:TV});S('knister',.26,{von:TV,nach:.3});S('glas',.14,{r:.8,von:TV})},
  faden(){[57,62,64].forEach((n,i)=>{glocke(n,.24,i*.16,-.5+.5*i);S('pinsel',.17,{w:i*.16,von:-.7+.5*i,nach:-.3+.5*i})})},
  laden(k){S(k<.5?'holz':'glas',.17+.06*k,{r:k<.5?.95+.5*k:.7+.4*k,von:-.8+1.6*k})}, // wandert mit dem Fortschritt von links nach rechts
  knurr(){S('schnurr',.5,{von:-.6,nach:-.1})}};
/* Musik.fx bleibt dasselbe Objekt, weil spiel.js, koop.js und sofa.js es sich beim Laden merken */
const urfx={...Musik.fx};for(const n in urfx)if(W[n])Musik.fx[n]=(...a)=>{if(!an)return urfx[n](...a);if(anschliessen()){pegel=PEGEL[n]??1;W[n](...a);pegel=1}};
const urwecke=Musik.wecke;Musik.wecke=()=>{urwecke();if(an)anschliessen()};
document.addEventListener('visibilitychange',leise);
function setze(v){
  an=!!v;merke('asmr',an?1:0);Musik.leiser(an?LEISER:1);clearTimeout(abbau);abbau=0;
  if(an){Musik.wecke();if(K){const t=K.ac.currentTime;K.tor.gain.cancelScheduledValues(t);K.tor.gain.setTargetAtTime(1,t,.04);S('holz',.26,{von:TV});S('holz',.24,{w:.16,r:1.1,von:MINA});glocke(62,.24,.32,-.5,.5)}} // kleine Kostprobe
  else if(K){const t=K.ac.currentTime;K.tor.gain.cancelScheduledValues(t);K.tor.gain.setTargetAtTime(0,t,.04);abbau=setTimeout(abbauen,400)} // erst ausblenden, dann abklemmen: kein Knacks
  zeige();return an;
}
const knopf=document.getElementById('asmr'),zeige=()=>knopf?.setAttribute('aria-pressed',an);
if(knopf)knopf.onclick=()=>setze(!an);zeige();if(an)Musik.leiser(LEISER);
return{an:()=>an,setze,namen:Object.keys(W),lebt:()=>K?K.lebt.size:-1};
})();
