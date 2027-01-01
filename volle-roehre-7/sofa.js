/* Das ganze Sofa: 2 bis 8 Leute, eine Kamera. Zuerst die Spielregeln (ohne Bild, auch zum Prüfen), darunter die Seite.
   Jede Messung kommt über melde(). Gezählt wird, was die Erkennung zuletzt gesehen hat, eine Miene gilt rund eine Sekunde nach */
const Sofa=(()=>{
const POSE=['freundlich','boese','staunen','mund','links','rechts'],MERKE=1.05,WEG=1.6,DAUER=70,BALL=1.8;
const TUN={freundlich:'Lieb gucken!',boese:'Böse gucken!',staunen:'Brauen hoch!',mund:'Mund auf!',links:'Kopf nach links!',rechts:'Kopf nach rechts!'};
const SPRUCH={freundlich:[['Oma Edda','Es gibt Kuchen. Vielleicht.'],['Oma Edda','Tut so, als mögt ihr euch.']],boese:[['Frau Krall','Das Auge hat seinen Deckel nicht bezahlt.'],['Frau Krall','Denkt an den Abwasch.']],staunen:[['Onkel Funk','Das Wetter wird schön!'],['Onkel Funk','Der Strom ist bezahlt!']],
 mund:[['Mina','So weit, dass die ganze Kekstüte reinpasst.']],links:[['Mina','Da drüben raschelt was.']],rechts:[['Mina','Nein, dort. Dort raschelt es.']],kuh:[['Onkel Funk','Eine Kuh! Auf Kanal 4!']],anders:[['Das Auge','Einer tanzt aus der Reihe. Wie auf jedem Foto.']],ernst:[['Frau Krall','Wer lacht, spült.']],welle:[['Onkel Funk','Das Sofa macht die Welle. Kissen 1 fängt an.']],
 tennis:[['Onkel Funk','Schläger haben wir keine. Aber Köpfe.']],pass:[['Frau Krall','Für den Ausweis wird nicht gelacht.']],wechsel:[['Das Auge','Ich kann mich nicht entscheiden.']],halb:[['Oma Edda','Wie an Weihnachten.']],schluss:[['Oma Edda','Das kommt in den Flur.']]};
/* Drei Stufen. Jede Aufgabe kommt erst wieder, wenn der Beutel leer ist */
const STUFE=[['boese','staunen','links','kuh','anders','rechts'],['welle','ernst','tennis','pass','anders','mund'],['wechsel','halb','anders','welle','tennis','wechsel','ernst','boese']];
let zuf=Math.random;const saat=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const leer=()=>({boese:0,freundlich:0,staunen:0,mund:0,spuck:0,lidL:0,lidR:0,steer:0}),wuerfel=l=>l[zuf()*l.length|0];
function neu(o={}){zuf=o.saat?saat(o.saat):Math.random;const n=o.n??4;
 return{o:{dauer:DAUER,frech:false,rate:4,aus:.1,bot:'gut',vor:0,...o,n},t:0,uhr:0,strom:60,fotos:0,punkte:0,serie:0,fehl:0,nr:0,auf:null,ende:null,blitz:0,wackel:0,pause:false,beutel:[],stufe:-1,
  P:Array.from({length:n},(_,i)=>({i,W:leer(),zeit:{},weg:0,ernst:true,sw:{},schw:{},mit:0,ruhe:0,will:'',naechst:zuf()*.4,fort:0,bot:null}))}}
const wert=(W,w)=>w==='links'?-W.steer*1.1:w==='rechts'?W.steer*1.1:W[w];
/* Eine Messung für Person i. In der zweiten Hälfte einer Aufgabe wird das Auge milder */
function melde(G,i,F){const p=G.P[i],A=G.auf;if(!p)return;p.weg=0;Object.assign(p.W,F);const m=A&&!A.fertig?A.t/A.frist:0,mild=m>.7?.55:m>.5?.75:1;
 for(const w of POSE){const v=wert(p.W,w);if(v>(p.sw[w]??.5)*mild)p.zeit[w]=G.uhr;if(A&&!A.fertig)A.spitze[i][w]=Math.max(A.spitze[i][w]||0,v)}
 p.ernst=['freundlich','boese','staunen','mund'].every(w=>p.W[w]<.5)}
const da=G=>G.P.filter(p=>p.weg<WEG);
const zeigt=(G,p,w)=>p.weg<WEG&&G.uhr-(p.zeit[w]??-9)<Math.max(MERKE,2.2/G.o.rate);
const quote=k=>k<2?k:Math.max(2,Math.ceil(k*.6));
/* Wer eine Miene zweimal nicht hinbekommt (oder wessen Gesicht das Auge schlecht liest), zählt bei ihr nicht mehr mit. Die Hälfte muss es aber immer schaffen */
const noetig=(G,l,w)=>{const k=l.filter(p=>!(p.schw[w]>1)||zeigt(G,p,w)).length;return Math.min(quote(l.length),Math.max(Math.ceil(l.length/2),quote(k)))};
const soll=A=>A.a==='kuh'?'mund':A.a==='schluss'?'freundlich':A.a==='wechsel'?A.w[A.teil]:A.a==='tennis'?A.seite:A.a;
function waehle(G,w){let l=da(G);const g=l.filter(p=>!p.schw[w]&&p.i!==G.zuletzt);if(g.length)l=g;if(G.o.bot==='mit'&&zuf()<.35&&l.some(p=>p.i===0))return G.zuletzt=0;return G.zuletzt=l.length?wuerfel(l).i:0}
function ziehe(G){if(!G.nr)return'freundlich';if(G.t>=G.o.dauer)return'schluss';
 const s=G.o.frech?(G.nr<2?0:G.nr<5?1:2):G.nr<4?0:G.nr<9?1:2;if(s!==G.stufe||!G.beutel.length){G.stufe=s;G.beutel=STUFE[s].filter(a=>G.o.n>3||a!=='halb')}
 const l=G.beutel.filter(a=>a!==G.auf?.a),a=wuerfel(l.length?l:G.beutel);G.beutel.splice(G.beutel.indexOf(a),1);return a}
/* Zu dritt oder zu viert zählt jeder Einzelne viel mehr. Darum haben kleine Gruppen etwas mehr Zeit und Luft */
const klein=G=>G.o.n<5;
function auftrag(G,a=ziehe(G)){const n=G.o.n,eng=Math.max(.78,1-Math.min(G.nr,15)*.015)*(G.o.frech?.74:1)*(klein(G)&&G.o.frech?1.14:1);G.nr++;
 const A={a,k:0,t:0,frist:a==='welle'?1.6+n*.75+(klein(G)?1.2:.8):a==='tennis'?1.4+4*BALL:a==='wechsel'?9*(G.o.frech?.8:1):a==='halb'?8*(G.o.frech?.8:1):a==='schluss'?7:(G.nr<3?8:6.8)*eng,fest:new Set,spitze:Array.from({length:n},()=>({})),spruch:wuerfel(SPRUCH[a]),teil:0};
 if(a==='anders')A.wer=waehle(G,'staunen');if(a==='ernst')A.wer=waehle(G,'');
 if(a==='wechsel')A.w=wuerfel([['freundlich','boese'],['boese','freundlich'],['staunen','boese'],['links','rechts'],['mund','freundlich'],['boese','staunen']]);
 if(a==='halb')A.dreh=zuf()<.5;if(a==='tennis'){A.start=zuf()<.5?0:1;A.seite=A.start?'rechts':'links';A.punkte=0;A.ball=-1}
 G.auf=A;for(const p of G.P)p.bot=null;return A}
const halbe=(G,A,p)=>(p.i<Math.ceil(G.o.n/2))!==A.dreh?'freundlich':'boese';
const licht=A=>Math.floor((A.t-1.6)/.75);
/* Wer gerade richtig liegt */
function passt(G,p){const A=G.auf;if(!A)return false;if(A.a==='welle')return A.fest.has(p.i);
 if(A.a==='anders')return p.i===A.wer?zeigt(G,p,'staunen')&&p.W.freundlich<=Math.max(.5,p.W.staunen):zeigt(G,p,'freundlich');
 if(A.a==='ernst')return p.i===A.wer?p.weg<WEG&&p.ernst:POSE.some(w=>zeigt(G,p,w));if(A.a==='pass')return p.weg<WEG&&p.ernst&&A.t>.9;
 if(A.a==='halb')return zeigt(G,p,halbe(G,A,p));return zeigt(G,p,soll(A))}
/* Gespielte Leute zum Probieren und Prüfen */
function bots(G){const b=G.o.bot;if(b==='echt')return;const A=G.auf,gut=b!=='mittel';for(const p of G.P){if(b==='hand'||b==='mit'&&p.i===0)continue;if(!A||b==='faul'){p.will='';continue}
  if(!p.bot)p.bot={r:gut?.5+zuf()*.7:1+zuf()*1.8,ok:zuf()<(gut?.93:.66),f:zuf()};const t=A.a==='wechsel'&&A.teil?A.t-A.wann:A.t,ich=A.wer===p.i;let z='';
  if(A.a==='welle'){const w=(A.t-1.6)/.75-p.i-(p.bot.r-.5)*(gut?.4:.9);z=w>-.1&&w<1.2?'staunen':''}
  else if(A.a==='tennis'){const k=(A.t-1.4-(p.bot.r-.5)*.8)/BALL;z=k>0?(Math.floor(k)+A.start)%2?'rechts':'links':''}
  else if(t>p.bot.r)z=A.a==='anders'?(ich?'staunen':'freundlich'):A.a==='ernst'?(ich?'':POSE[p.bot.f*6|0]):A.a==='pass'?'':A.a==='halb'?halbe(G,A,p):soll(A);
  if(!p.bot.ok&&A.t<p.bot.r+2.5)z=A.a==='ernst'&&ich?'freundlich':A.a==='welle'?'':p.bot.f<.5?'':'mund';p.will=z}}
function gespielt(G,dt){if(G.o.bot==='echt')return;for(const p of G.P){p.fort-=dt;p.naechst-=dt;if(p.naechst>0)continue;p.naechst+=1/G.o.rate;const selbst=G.o.bot==='mit'&&p.i===0;
  if(!selbst){if(p.fort<=0&&zuf()<G.o.aus*.35)p.fort=.3+zuf()*1.4;if(p.fort>0||zuf()<G.o.aus*.5)continue}
  const F=leer(),w=!selbst&&zuf()<.03?'':p.will;if(w==='links')F.steer=-1;else if(w==='rechts')F.steer=1;else if(w)F[w]=1;if(p.taub&&w===p.taub)F[w]=.3;melde(G,p.i,F)}}
function fertig(G,gut){const A=G.auf;A.fertig=G.uhr;A.gut=gut;const l=da(G);
 if([...POSE,'kuh','schluss'].includes(A.a)){const w=soll(A);for(const p of l){const s=A.spitze[p.i][w]||0;if(zeigt(G,p,w))p.schw[w]=0;else if(s>.18&&s<.6)p.sw[w]=Math.max(.24,s*.8);else p.schw[w]=(p.schw[w]||0)+1}}
 if(gut){const mit=l.filter(p=>passt(G,p));A.alle=mit.length===G.P.length;for(const p of mit)p.mit++;if(A.a==='ernst')G.P[A.wer].ruhe++;
  G.fotos++;G.serie++;A.wert=100+Math.max(0,Math.round((1-A.t/A.frist)*10))*5+(A.alle?50:0)+Math.min(5,G.serie-1)*10;G.punkte+=A.wert;G.strom=Math.min(100,G.strom+8);G.blitz=1}
 else{G.fehl++;G.serie=0;G.strom=Math.max(0,G.strom-(G.o.frech?26:20)*(G.o.dauer>100?.65:1));G.wackel=.5}}
function schritt(G,dt){if(G.ende)return;G.uhr+=dt;G.blitz=Math.max(0,G.blitz-dt*2.5);G.wackel=Math.max(0,G.wackel-dt);for(const p of G.P)p.weg+=dt;bots(G);gespielt(G,dt);
 const l=da(G);G.pause=!l.length;if(G.pause||G.uhr<G.o.vor)return;G.t+=dt;
 const A=G.auf;if(!A||A.fertig&&G.uhr-A.fertig>1.3){if(A?.a==='schluss')return void(G.ende='ziel');if(G.strom<=0)return void(G.ende='aus');auftrag(G);return}
 if(A.fertig)return;A.t+=dt;
 if(A.wer!=null&&G.P[A.wer].weg>=WEG&&A.k<.3){A.wer=waehle(G,A.a==='anders'?'staunen':'');A.t=Math.min(A.t,1)} // die Person ist weg: jemand anderes ist dran
 const n=quote(l.length);
 if(A.a==='welle'){const m=licht(A);for(const p of G.P)if(!A.fest.has(p.i)&&m>=p.i&&m<=p.i+1+(1/G.o.rate>.3||klein(G)?1:0)&&G.uhr-(p.zeit.staunen??-9)<.45)A.fest.add(p.i);A.k=Math.min(1,A.fest.size/n);if(A.t>=A.frist)fertig(G,A.fest.size>=n);return}
 if(A.a==='tennis'){const b=Math.floor((A.t-1.4)/BALL);if(b!==A.ball&&b>=0&&b<4){A.ball=b;A.seite=(b+A.start)%2?'rechts':'links';A.traf=false}
  if(A.ball>=0&&!A.traf&&A.t-1.4-A.ball*BALL>.2&&l.filter(p=>zeigt(G,p,A.seite)).length>=noetig(G,l,A.seite)){A.traf=true;A.punkte++}A.k=Math.min(1,A.punkte/3);if(A.k>=1)fertig(G,true);else if(A.t>=A.frist)fertig(G,false);return}
 const and=l.filter(p=>p.i!==A.wer),k=and.filter(p=>passt(G,p)).length,w=A.a==='anders'?'freundlich':['ernst','pass','halb'].includes(A.a)?'':soll(A);
 let ok=k>=(A.wer!=null?Math.max(1,Math.ceil(and.length*.6)-(klein(G)&&A.t>A.frist*.55?1:0)):w?noetig(G,l,w):n)&&(A.wer==null||passt(G,G.P[A.wer]));
 if(A.a==='halb')ok=ok&&['freundlich','boese'].every(w=>!l.some(p=>halbe(G,A,p)===w)||l.some(p=>halbe(G,A,p)===w&&passt(G,p)));
 A.k=Math.max(0,Math.min(1,A.k+(ok?dt/(A.a==='ernst'||A.a==='pass'?1.8:A.a==='wechsel'?.8:1.1):-dt*.3)));
 if(A.k>=1&&A.a==='wechsel'&&!A.teil){A.teil=1;A.wann=A.t;A.k=0;A.umschalt=true}else if(A.k>=1)fertig(G,true);else if(A.t>=A.frist)fertig(G,false)}
function sim(o){const G=neu(o),z={};if(o.immer)G.o.bot='hand';for(const p of G.P){if(o.immer)p.will=o.immer;if(o.taub&&p.i<o.taub[1])p.taub=o.taub[0]}for(let i=0;i<9000&&!G.ende;i++){const f=G.fotos+G.fehl;schritt(G,.02);if(G.fotos+G.fehl>f){const a=z[G.auf.a]??=[0,0];a[G.auf.gut?0:1]++}}return{ende:G.ende,t:+G.t.toFixed(1),fotos:G.fotos,fehl:G.fehl,strom:G.strom,z}}
return{neu,schritt,sim,passt,da,melde,auftrag,zeigt,soll,halbe,noetig,TUN,SPRUCH,POSE,licht,WEG,DAUER,BALL}})();

if(typeof document!=='undefined')(()=>{
const {R,P,E,L,lin,rad,glow,augeGross,kuh}=Bilder.T,{V}=Viele,$=i=>document.getElementById(i),c=$('c'),g=c.getContext('2d',{willReadFrequently:true}),fx=Musik.fx;
const lese=(k,d)=>{try{return localStorage.getItem('lidschlag6-'+k)??d}catch{return d}},merke=(k,v)=>{try{localStorage.setItem('lidschlag6-'+k,v)}catch{}};
const FARBE=['#83395f','#35908a','#d9735a','#4b66a8','#f0a062','#1f666a','#b04e5e','#756c76'],TAST=[['KeyQ','freundlich','Lieb'],['KeyW','boese','Böse'],['KeyE','staunen','Brauen'],['KeyR','mund','Mund'],['KeyA','links','Links'],['KeyD','rechts','Rechts']];
let ruhe=lese('ruhe',matchMedia('(prefers-reduced-motion:reduce)').matches?'1':'0')==='1',ton=3,lang=lese('sofa-lang','')==='1',frech=lese('sofa-frech','')==='1',zustand='titel',G=Sofa.neu(),zahl=4,bilder=[],letzt=0,uhr=0,gang=0,haelt=false,probe=false,F=[],plaetze=[],alt='',tonT=0,hinweis='',vorT=0;
const leer=()=>({boese:0,freundlich:0,staunen:0,mund:0,spuck:0,lidL:0,lidR:0,steer:0}),setze=(e,t)=>{if(e.textContent!==t)e.textContent=t},warte=s=>new Promise(r=>setTimeout(r,s*1000));
const el=(n,t,o={})=>{const e=document.createElement(n);if(t)e.textContent=t;for(const k in o)k.startsWith('on')?e[k]=o[k]:e.setAttribute(k,o[k]);return e};
/* ---------- Sitzplätze: bis 4 eine Reihe, sonst zwei. Sitzen alle in einer Reihe, rutschen die Kissen versetzt zusammen ---------- */
function setzeHin(n,reihen){
  if(n>4&&reihen===undefined)reihen=[Math.ceil(n/2),n>>1];
  plaetze=Array.from({length:n},(_,i)=>{
    if(n<=4)return{x:128+(i-(n-1)/2)*54,y:118,w:42,h:40,vorn:false,tief:5};
    if(!reihen){const s=Math.min(36,212/(n-1)),v=i%2===1;return{x:128+(i-(n-1)/2)*s,y:v?143:98,w:34,h:32,vorn:v,tief:v?5:1}}
    const v=i>=reihen[0],m=reihen[v?1:0],k=v?i-reihen[0]:i,s=Math.min(50,236/m),w=Math.min(34,s*.86);return{x:128+(k-(m-1)/2)*s,y:v?143:98,w,h:w*.94,vorn:v,tief:v?5:1}});
  const k=$('nummern');k.innerHTML='';plaetze.forEach((q,i)=>{const b=el(zustand==='suche'?'button':'b',String(i+1),{class:'nr'});b.style.left=q.x/2.56+'%';b.style.top=Math.min(94,(q.y+q.h+q.tief)/1.92)+'%';if(zustand==='suche'){b.setAttribute('aria-label',Ü('Kissen {0} weglassen',i+1));b.onclick=()=>{Viele.lassWeg(i);fx.klick()}}k.append(b)})}
/* ---------- Bild ---------- */
function vorbild(w,x,y,r){ // so soll es aussehen, auch vom Sofa aus zu erkennen
  if(w==='links'||w==='rechts'){const k=w==='links'?-1:1;E(g,'#0b0712',x,y,r+2);E(g,'#67bfa6',x,y,r);P(g,'#0b0712',[x+k*r*.75,y,x,y-r*.6,x,y-r*.2,x-k*r*.7,y-r*.2,x-k*r*.7,y+r*.2,x,y+r*.2,x,y+r*.6]);return}
  E(g,'#0b0712',x,y,r+2);E(g,w==='boese'?'#d9735a':w==='freundlich'?'#fbd28a':w==='ernst'?'#a79ca0':'#67bfa6',x,y,r);
  for(const k of[-1,1]){E(g,'#0b0712',x+k*r*.38,y-r*.05,r*.13,w==='staunen'?r*.24:r*.15);L(g,'#0b0712',Math.max(1,r*.14),w==='boese'?[x+k*r*.15,y-r*.28,x+k*r*.62,y-r*.52]:w==='staunen'?[x+k*r*.18,y-r*.62,x+k*r*.6,y-r*.66]:[x+k*r*.2,y-r*.42,x+k*r*.6,y-r*.42])}
  if(w==='mund')E(g,'#0b0712',x,y+r*.48,r*.3,r*.34);else if(w==='staunen')E(g,'#0b0712',x,y+r*.5,r*.16,r*.2);else{const u=w==='freundlich'?1:w==='ernst'?0:-1;L(g,'#0b0712',Math.max(1,r*.14),[x-r*.4,y+r*(.5-u*.1),x,y+r*(.5+u*.12),x+r*.4,y+r*(.5-u*.1)])}}
function mensch(i){const p=G.P[i],q=plaetze[i];if(!p||!q)return;const f=F[i]||(F[i]=leer()),A=zustand==='spiel'?G.auf:null,weg=p.weg>=.9;if(weg)for(const k in f)f[k]*=.9;else for(const k in f)f[k]+=(p.W[k]-f[k])*(k==='lidL'||k==='lidR'?.8:.35);
  if(V.modus!=='kamera'&&(uhr+i*1.3)%4<.13)f.lidL=f.lidR=1;
  const ok=A&&!A.fertig&&Sofa.passt(G,p),dran=A&&!A.fertig&&(A.wer===i||A.a==='welle'&&Sofa.licht(A)===i),y=q.y+(ruhe?0:Math.sin(uhr*2+i)*.8)-(ok&&!ruhe?2:0),r=A&&!A.fertig&&A.a==='halb'?(Sofa.halbe(G,A,p)==='boese'?'#f0443c':'#fbd28a'):FARBE[i%8];
  P(g,lin(g,0,y+q.h*.6,0,y+q.h+30,FARBE[i%8],'#241333'),[q.x-q.w*.22,y+q.h*.8,q.x+q.w*.22,y+q.h*.8,q.x+q.w*.56,y+q.h+26,q.x-q.w*.56,y+q.h+26]);
  if(dran){glow(g,q.x,y+q.h/2,q.w*1.05,'#fbd28a',.9);P(g,'#fbd28a',[q.x-5,y-9,q.x+5,y-9,q.x,y-3]);if(A.a==='anders'||A.a==='ernst')vorbild(A.a==='anders'?'staunen':'ernst',y<112?q.x+q.w*.68:q.x,y<112?y+2:y-19,y<112?8:9)} // das Vorbild steht über dem, der dran ist
  E(g,ok?'#9fd53a':dran?'#fbd28a':r,q.x,y+q.h/2,q.w/2+2.5,q.h/2+2.5);g.save();g.beginPath();g.ellipse(q.x,y+q.h/2,q.w/2,q.h/2,0,0,7);g.clip();g.translate(q.x-q.w/2,y);Bilder.gesicht(g,q.w,q.h,f,uhr,100,weg,true);g.restore()}
function zimmer(){R(g,lin(g,0,0,0,150,'#241333','#5a2a5a','#3a1c48'),0,0,256,150);for(let x=6;x<256;x+=20)for(let y=6;y<140;y+=20)E(g,'#83395f',x+(y/20%2|0)*10,y,1.6);R(g,lin(g,0,140,0,192,'#7a4a3a','#170d22'),0,140,256,52)}
function male(rein){const t=uhr,n=G.o.n,A=zustand==='spiel'?G.auf:null,eins=n<=4;g.save();if(G.wackel>0&&!ruhe)g.translate(Math.sin(t*60)*G.wackel*4,0);zimmer();
  if(A&&!A.fertig&&!rein){const l=A.a==='anders'?['freundlich','freundlich']:A.a==='ernst'?['mund','boese']:A.a==='pass'?['ernst','ernst']:A.a==='welle'?['staunen','staunen']:A.a==='halb'?(A.dreh?['boese','freundlich']:['freundlich','boese']):A.a==='tennis'?null:[Sofa.soll(A),Sofa.soll(A)],h=ruhe?0:Math.sin(t*5)*1.5;yy=innerWidth<innerHeight?60:38;if(l){vorbild(l[0],innerWidth<innerHeight?36:50,yy+h,15);vorbild(l[1],innerWidth<innerHeight?220:206,yy-h,15)}}
  g.save();g.translate(128,12);g.scale(.72,.72);g.translate(-128,-12);glow(g,128,44,90,A?.gut?'#fbd28a':'#f0443c',.35);L(g,'#a79ca0',1.5,[128,14,108,0]);L(g,'#a79ca0',1.5,[128,14,150,0]);R(g,lin(g,0,14,0,74,'#b04e5e','#5a2a5a'),84,13,88,58);R(g,'#08161c',90,18,64,48);g.save();g.beginPath();g.rect(90,18,64,48);g.clip();R(g,rad(g,122,42,44,'#1f666a','#14444c','#08161c'),90,18,64,48);
  const l0=A&&Sofa.licht(A),bx=A?.wer!=null?(plaetze[A.wer].x-128)/90:A?.a==='welle'&&l0>=0&&l0<n?(plaetze[l0].x-128)/90:A?.a==='tennis'?(ball(A)-128)/90:Math.sin(t*.7)*.5;augeGross(g,122,42,21,{bx,by:.8,lid:A?.fertig?(A.gut?.35:1):.85,t,iris:A?.gut?['#fff3cf','#67bfa6','#35908a','#0b0712']:['#fbd28a','#f0443c','#6e1424','#241333']});g.restore();for(const y of[26,38,50])E(g,'#fbd28a',163,y,3);if(A&&!A.fertig)R(g,'#9fd53a',90,67,64*Math.min(1,A.k),3);g.restore();
  const by=eins?142:122,bw=eins?118:112;P(g,lin(g,0,by-18,0,by+50,'#b04e5e','#5a2a5a','#241333'),[128-bw+8,by-20,128+bw-8,by-20,128+bw,by+52,128-bw,by+52]);R(g,'#83395f',128-bw+10,by-20,bw*2-20,3);
  for(let i=0;i<n;i++)if(!plaetze[i]?.vorn)mensch(i);R(g,lin(g,0,by+26,0,by+50,'#83395f','#3a1c48'),128-bw+6,by+34,bw*2-12,16);for(const k of[-1,1]){E(g,'#b04e5e',128+k*(bw-3),by+4,10,9);R(g,'#83395f',128+k*(bw-3)-10,by+4,20,48)}
  for(let i=0;i<n;i++)if(plaetze[i]?.vorn)mensch(i);
  if(A?.a==='kuh'&&!rein){const k=Math.min(1.15,A.t/2.2-.1),z=A.fertig?G.uhr-A.fertig:0;kuh(g,-30+k*75+z*220,96-z*30,.8,t)}
  if(A?.a==='tennis'&&!A.fertig&&!rein){const x=ball(A),B=Sofa.BALL,k=((A.t-1.4)%B+B)%B/B,y=98-Math.sin(Math.min(1,k*1.7)*Math.PI)*14;glow(g,x,y,16,'#9fd53a',.6);E(g,'#0b0712',x,y,6.5);E(g,'#9fd53a',x,y,5);L(g,'#fff3cf',1,[x-3,y-3,x-1,y,x-3,y+3])}
  if(G.blitz>0&&!ruhe&&!rein){g.globalAlpha=G.blitz*.55;R(g,'#fff3cf',0,0,256,192);g.globalAlpha=1}g.restore();Bilder.raster(g,256,192)}
const ball=A=>{const s=k=>k%2?232:24,b=(A.t-1.4)/Sofa.BALL,n=Math.max(0,Math.floor(b)),k=Math.min(1,Math.max(0,b-n)*1.7),von=n?s(n+A.start+1):128;return b<0?128:von+(s(n+A.start)-von)*(k*k*(3-2*k))};
/* ---------- Ansage ---------- */
const wer=i=>probe?i+1:kissen(i);
function ansage(A){const h=Math.ceil(G.o.n/2),T=w=>Ü(Sofa.TUN[w]);return{anders:()=>Ü('Alle lieb. Nur Kissen {0}: Brauen hoch!',wer(A.wer)),ernst:()=>Ü('Kissen {0} bleibt ernst. Alle anderen: Grimassen!',wer(A.wer)),welle:()=>Ü('Welle! Brauen hoch, wenn das Licht kommt.'),kuh:()=>Ü('Mund auf für die Kuh!'),tennis:()=>Ü('Tennis! Alle Köpfe zum Ball.'),pass:()=>Ü('Passfoto! Keine Miene.'),
  wechsel:()=>Ü(A.teil?'Und jetzt: {0}':'Erst mal: {0}',T(A.w[A.teil])),halb:()=>Ü(A.dreh?'Kissen 1 bis {0} böse. Der Rest lieb!':'Kissen 1 bis {0} lieb. Der Rest böse!',h),schluss:()=>Ü('Letztes Foto! Alle lieb gucken!')}[A.a]?.()??T(A.a)}
let zeitbalken;function ruf(gross,klein='',zeit=null){const k=gross+'|'+klein+'|'+(zeit!=null),r=$('ruf');if(k!==alt){alt=k;r.innerHTML='';r.classList.toggle('lang',gross.length>32);r.append(gross);if(klein)r.append(el('small',klein));zeitbalken=null;if(zeit!=null){const z=el('div','',{id:'zeit'});z.append(zeitbalken=el('i'));r.append(z)}}if(zeitbalken)zeitbalken.style.transform=`scaleX(${zeit})`}
function anzeige(){const A=G.auf,sp=zustand==='spiel';$('oben').style.visibility=sp?'':'hidden';
  if(sp){setze($('pkt'),G.punkte.toLocaleString(Sprache()));$('strom').style.transform=`scaleX(${G.strom/100})`;$('strom').style.background=G.strom<30?'#f0443c':'';setze($('uhr'),String(Math.max(0,Math.ceil(G.o.dauer-G.t))));
    if(G.pause)ruf(Ü('Ist da wer?'),Ü('Das Auge sieht nur Kissen.'));else if(!A)ruf(Ü('Gleich geht es los.'),Ü('Macht einfach, was hier steht.'));else if(A.fertig)ruf(Ü(A.gut?A.alle?'Klick! Alle drauf!':'Klick! Fürs Album.':'Verwackelt!'),A.gut?'+'+A.wert:Ü('Macht nichts. Weiter geht es.'));else ruf(ansage(A),Ü(A.spruch[0])+': '+Ü('„{0}“',Ü(A.spruch[1])),Math.max(0,1-A.t/A.frist))}
  [...$('nummern').children].forEach((b,i)=>{b.classList.toggle('dran',sp&&!!A&&!A.fertig&&(A.wer===i||A.a==='welle'&&Sofa.licht(A)===i));b.classList.toggle('weg',(G.P[i]?.weg||0)>.9)})}
/* ---------- Ablauf ---------- */
function klang(vor){const A=G.auf;if(G.fotos>vor.fotos){fx.klick();A.alle?fx.stufe(3):fx.perfekt(Math.min(7,G.serie-1));foto()}else if(G.fehl>vor.fehl)fx.autsch();else if(A&&!A.fertig){if(A.umschalt){A.umschalt=false;fx.gut()}if(A.k>vor.k&&uhr>tonT){tonT=uhr+.22;fx.laden(Math.min(1,A.k))}}
  Musik.druck(Math.min(1,G.t/G.o.dauer));Musik.eile(G.t>G.o.dauer-18?1.1:1)}
function foto(){if(bilder.length>23)bilder.splice(1+Math.random()*20|0,1);male(true);const k=el('canvas');k.width=240;k.height=112;k.getContext('2d').drawImage(c,8,80,240,112,0,0,240,112);bilder.push({u:k.toDataURL(),alle:G.auf.alle})}
function tick(z){requestAnimationFrame(tick);const dt=Math.min(.05,(z-letzt)/1000||0);letzt=z;uhr+=dt;Viele.takt(dt);if(haelt)return;
  if(zustand==='suche')suchbild();if(zustand==='messen')staende();
  if(zustand==='spiel'){if(!probe)G.o.rate=Math.max(1.5,V.rate);else G.P[0].will=[...taste].pop()||'';const vor={fotos:G.fotos,fehl:G.fehl,k:G.auf?.k||0};Sofa.schritt(G,dt);if(!G.ende)klang(vor);else return schluss()}
  if(zustand==='suche'||zustand==='spiel'){male();anzeige()}}
/* ---------- Karten ---------- */
function reihe(knoepfe){const r=el('div','',{class:'reihe'});for(const[t,tun,leise]of knoepfe)r.append(el('button',Ü(t),{onclick:tun,...(leise?{class:'leise'}:{})}));$('karte').append(r);return r}
function karte(teile,...knoepfe){const k=$('karte');k.hidden=false;k.innerHTML='';k.className='';for(const t of teile)k.append(Array.isArray(t)?el(t[0],t[1]):t);if(knoepfe.length)reihe(knoepfe).querySelector('button').focus({preventScroll:true});k.scrollTop=0;return k}
/* ruhWahl ist die gespeicherte Wahl, ruhe gilt gerade: Solange das Nachtlicht leuchtet, sind Blitze und Wackeln gedämpft */
let ruhWahl=ruhe;const ruheNeu=()=>{ruhe=ruhWahl||Nachtlicht.leuchtet()};
Nachtlicht.start({gesichter:()=>{const v=$('kamera');return V.P.filter(p=>p.weg<1).map(p=>({x:p.x/v.videoWidth,y:p.y/v.videoHeight,g:p.g/v.videoWidth}))},viele:()=>true,beiWechsel:ruheNeu});
function wackelfrei(){const r=el('div','',{class:'reihe klein'}),b=el('button',Ü('Ohne Wackeln und Blitze'),{class:'leise','aria-pressed':ruhWahl}),l=el('button',Nachtlicht.text(),{class:'leise'});b.onclick=()=>{ruhWahl=!ruhWahl;merke('ruhe',ruhWahl?'1':'0');ruheNeu();b.setAttribute('aria-pressed',ruhWahl)};l.onclick=()=>{Nachtlicht.weiter();l.textContent=Nachtlicht.text()};const a=el('button',Ü('ASMR-Geräusche'),{class:'leise','aria-pressed':Asmr.an()});a.onclick=()=>a.setAttribute('aria-pressed',Asmr.setze(!Asmr.an()));r.append(b,l,a);return r}
function rand(...teile){const a=$('rand');a.innerHTML='';a.hidden=!teile.length;$('alles').classList.toggle('seite',!!teile.length);a.append(...teile)}
function stelle(z){zustand=z;haelt=false;$('halt').hidden=z!=='spiel';$('alles').classList.toggle('suche',z==='suche');$('alles').classList.toggle('eng',innerWidth-Math.min(innerWidth,innerHeight*4/3)<240)}
addEventListener('resize',()=>$('alles').classList.toggle('eng',innerWidth-Math.min(innerWidth,innerHeight*4/3)<240));
function laenge(){const r=el('div','',{class:'reihe klein'});for(const[t,k,v]of[['Kurz','lang',0],['Lang','lang',1],['Gemütlich','frech',0],['Frech','frech',1]]){const b=el('button',Ü(t),{class:'leise'}),z=()=>b.setAttribute('aria-pressed',(k==='lang'?lang:frech)==!!v);z();b.z=z;b.onclick=()=>{if(k==='lang')lang=!!v;else frech=!!v;merke('sofa-'+k,v||'');for(const x of r.children)x.z()};r.append(b)}return r}
function titel(){gang++;stelle('titel');Viele.stopp();V.modus='';lass();rand();ruf('');Musik.eile(1);Musik.spiele('titel');
  karte([['h1',Ü('Das ganze Sofa')],['h2',Ü('3 bis 8 Leute, eine Kamera')],['p',Ü('Das Auge möchte ein Familienfoto. Macht alle, was auf dem Bildschirm steht. Die Mehrheit zählt, keiner muss perfekt sein.')]],['Los, alle aufs Sofa',()=>suche()],['Probieren ohne Kamera',probieren,1],['Zum Spiel',()=>location.href='./',1])
  .append(laenge(),wackelfrei(),el('small',Ü('Nur filmen, wer einverstanden ist. Bei Kindern fragt ihr die Eltern. Die Bilder bleiben auf dem Gerät und werden nicht gespeichert.')),el('small',Ü('Achtung: Bildrauschen und Flackern. Bei Epilepsie bitte nicht ohne ärztlichen Rat spielen.')),el('small',Ü('Ab 6 Jahren (Angabe des Anbieters): leichter Grusel und Zeitdruck.')),el('a',Ü('Hinweise und Datenschutz'),{href:'hinweise.html'}))}
/* Vorbereitung: Kamera, dann füllen sich die Kissen */
async function suche(){
  const ich=++gang,p=el('p',Ü('Einen Moment.'));stelle('laden');probe=false;Musik.wecke();wach();karte([['h2',Ü('Kamera startet')],p],['Zurück',titel,1]);
  try{await Viele.kamera();if(ich!==gang)return;await Viele.lade(k=>p.textContent=Ü('Gesichtserkennung lädt: {0} %',Math.round(k*100)));if(ich!==gang)return}catch(e){if(ich===gang)panne(e);return}
  bereite()}
function panne(e){gang++;Viele.stopp();V.modus='';stelle('panne');rand();const n=e?.name;karte([['h2',Ü('Das hat nicht geklappt')],['p',Ü(n==='NotAllowedError'||n==='SecurityError'?'Die Kamera ist nicht erlaubt. Erlaubt sie im Browser und versucht es noch mal.':n==='NotFoundError'||n==='OverconstrainedError'?'Hier ist keine Kamera zu finden.':n==='NotReadableError'||n==='AbortError'?'Die Kamera ist gerade woanders beschäftigt. Schließt andere Programme mit Kamera.':'Kamera oder Gesichtserkennung lassen sich nicht starten.')]],['Noch mal',()=>suche()],['Probieren ohne Kamera',probieren,1],['Zurück',titel,1])}
let vor,anzahl,los,knopf,gezeigt='',gleich=0,gleichN=0,viele=-99; // gleich: So lange haben alle Zeit, sich nach dem Tippen wieder hinzusetzen
/* Spitznamen für die Kissen liegen auf den Plätzen 2 bis 9, damit der Name aus der Geschichte bleibt */
const AB=2,kissen=i=>Name.mit(String(i+1),AB+i);
function bereite(){gang++;stelle('suche');V.modus='kamera';hinweis=gezeigt=alt='';Musik.spiele('oma');$('karte').hidden=true;G=Sofa.neu({n:0,bot:'echt'});F=[];setzeHin(0);
  vor=el('canvas','',{id:'vor',role:'img','aria-label':Ü('Vorschau zum Ausrichten')});vor.width=320;vor.height=180;anzahl=el('h2',Ü('Das Auge sucht …'));
  los=el('button',Ü('Alle da? Los!'),{onclick:()=>{if(gleich)einrichten();else{gleich=uhr+6;gleichN=0}}});gleich=0;viele=-99;knopf=el('button',Ü('Kamera wechseln'),{class:'leise',onclick:kamerawechsel});los.disabled=true;
  rand(anzahl,los,el('button',Ü('Eure Namen'),{class:'leise',onclick:()=>{const n=V.P.length;if(n)Name.oeffne({ab:AB,plaetze:Array.from({length:n},(_,i)=>Ü('Kissen {0}',i+1))})}}),vor,knopf,el('p',Ü('Handy quer aufs Stativ, 2 bis 3 m weg, Licht an.')),el('small',Ü('Mit der Rückkamera das Bild auf den Fernseher spiegeln.')),el('small',Ü('Ein Bild an der Wand hat auch ein Kissen? Nummer antippen, dann fliegt es raus.')),el('button',Ü('Zurück'),{class:'leise',onclick:titel}))}
async function kamerawechsel(){const ich=gang;knopf.disabled=true;hinweis='';try{if(await Viele.wechsel()==='eine')hinweis=Ü('Dieses Gerät hat nur eine Kamera.')}catch{if(ich!==gang)return;try{V.seite=V.seite==='user'?'environment':'user';await Viele.kamera();hinweis=Ü('Die andere Kamera will nicht.')}catch(e){if(ich===gang)panne(e);return}}if(ich===gang)knopf.disabled=false}
function suchbild(){const n=V.P.length,k=n+'|'+V.reihen;if(k!==gezeigt){if(n>G.o.n)fx.gut();gezeigt=k;G.o.n=n;setzeHin(n,V.reihen)}
  G.P=V.P.map((p,i)=>({i,W:p.F,weg:p.weg,zeit:{},schw:{},sw:{}}));if(uhr>vorT){vorT=uhr+.08;const v=$('kamera'),h=v.videoHeight>v.videoWidth;if(h!==(vor.height>vor.width)){vor.width=h?180:320;vor.height=h?320:180}Viele.vorschau(vor.getContext('2d'))}
  setze(anzahl,n?Ü(n===1?'1 Gesicht gefunden':'{0} Gesichter gefunden',n):Ü('Das Auge sucht …'));if(n>1)viele=uhr;los.disabled=!gleich&&uhr-viele>8;
  if(gleich){if(n!==gleichN){gleichN=n;gleich=Math.max(gleich,uhr+3)}const r=Math.ceil(gleich-uhr);setze(los,Ü('Setzt euch! Los in {0}',Math.max(1,r)));if(r<=0&&n>1)return einrichten();if(uhr-gleich>12){gleich=0;setze(los,Ü('Alle da? Los!'))}}
  ruf(Ü('Wer sitzt da?'),hinweis||Ü(V.pannen>4?'Die Erkennung stolpert. Ladet die Seite neu.':V.hell<60?'Es ist ziemlich dunkel. Licht an!':n===1?'Einer allein ist kein Familienfoto.':n?'Fehlt jemand? Näher rücken und zur Kamera schauen.':'Alle hinsetzen und zur Kamera schauen.'))}
/* Einrichten: eine Miene nach der anderen, wie bei „Zu zweit“. Die Zeit läuft erst, wenn eine Person wirklich mitmacht, jede bekommt ihren eigenen Haken */
const SCHRITTE=[['ruhig','Guckt ganz normal.'],['freundlich','Lächelt, als gäbe es Kuchen.'],['boese','Guckt böse. Richtig böse.'],['staunen','Brauen hoch, als käme eine Kuh geflogen.']];
let chips=[];function gesichtchen(k,f,weg){const h=k.getContext('2d',{willReadFrequently:true});Bilder.gesicht(h,k.width,k.height,f,1,100,weg,true);Bilder.raster(h,k.width,k.height)}
function staende(){chips.forEach((s,i)=>{const p=V.P[i];if(p&&uhr>s.t){s.t=uhr+.1;gesichtchen(s.k,p.F,p.weg>1)}})}
async function einrichten(){if(V.P.length<2)return;const ich=++gang,n=Viele.festhalten(),alle=[...Array(n).keys()];stelle('messen');rand();ruf('');fx.klick();V.beiWerten=null;
  for(const[nr,[was,text]]of SCHRITTE.entries()){
    const h=el('h2',`${nr+1}/${SCHRITTE.length}  ${Ü(text)}`),p=el('p',Ü(nr?'Lasst euch Zeit. Es geht erst los, wenn ihr es macht.':'Kurz so bleiben. Keine Eile.')),st=el('div','',{class:'stand'}),v=el('canvas','',{class:'vorbild',role:'img','aria-label':Ü('So soll es aussehen')});v.width=72;v.height=60;gesichtchen(v,{...leer(),...(nr?{[was]:1}:{})},false);
    chips=alle.map(i=>{const s=el('span'),k=el('canvas'),b=el('b',`${kissen(i)} …`);z=el('i'),w=el('div','',{class:'balken'});w.append(z);k.width=48;k.height=40;s.append(k,b,w);st.append(s);return{s,k,b,z,t:0}});karte([h,p,v,st],['Zurück',titel,1]);$('karte').classList.add('messen');
    const fertig=alle.map(()=>false),ohne=alle.map(()=>false),zeit=alle.map(()=>0),an=alle.map(()=>0);let t=0,mehr=null;await warte(1.4);if(ich!==gang)return;
    while(!alle.every(i=>fertig[i]||ohne[i])){await warte(.1);if(ich!==gang)return;if(document.hidden)continue;t+=.1;
      for(const i of alle){chips[i].z.style.transform=`scaleX(${fertig[i]?1:Math.min(1,zeit[i]/1.1)})`;if(fertig[i]||ohne[i]||V.P[i].weg>.7)continue;
        if(nr&&!(Viele.regung(i)>.14)){if(an[i]>=.25&&zeit[i]>.15)setze(p,Ü('Gut! Noch kurz halten.'));an[i]=0;zeit[i]=Math.max(0,zeit[i]-.02);continue}
        if((an[i]+=.1)<.25)continue;if(!zeit[i])Viele.messen.start(i);zeit[i]+=.1;
        if(zeit[i]>=1.1&&Viele.messen.anzahl(i)>=5){if(Viele.messen.ende(was,i)){fertig[i]=true;chips[i].z.style.transform='none';t=Math.min(t,6);fx.gut();chips[i].b.textContent=`${kissen(i)} ✓`;chips[i].s.className='ja'}else{zeit[i]=an[i]=0;setze(p,Ü('Fast! Noch ein bisschen deutlicher.'))}}}
      if(t>12&&!mehr)mehr=reihe([['Ohne diese Übung weiter',()=>{for(const i of alle)if(!fertig[i]){ohne[i]=true;chips[i].s.className='ohne'}},1]])}
    mehr?.remove();if(nr){setze(h,Ü(fertig.some(Boolean)?'Sitzt! Und locker lassen.':'Und jetzt locker lassen.'));setze(p,'\u00a0');let r=0,m=0;while(r<1&&m<6){await warte(.1);if(ich!==gang)return;m+=.1;r=alle.every(i=>V.P[i].weg>.7||Viele.regung(i)<.16)?r+.1:0}await warte(.6)}else{setze(h,Ü('Sitzt!'));await warte(.9)}if(ich!==gang)return;
    if(!nr)Viele.messen.schluss()}
  Viele.messen.schluss();
  /* Jeder mit Namen stellt sich kurz mit seiner Melodie vor */
  const da=alle.filter(i=>Name.von(AB+i));if(da.length){let weiter=false;const h=el('h2',Ü('Das seid ihr')),k=el('canvas','',{class:'vorbild'}),w=el('h2','\u00a0');k.width=72;k.height=60;karte([h,k,w],[Ü('Los!'),()=>{weiter=true}]);$('karte').classList.add('messen');chips=[];
    for(const i of da){w.textContent=Name.von(AB+i);const d=Math.min(2.6,Name.spiele(AB+i,{seite:alle.length>1?i/(alle.length-1)*1.2-.6:0})||1.5);for(let t=0;t<d&&!weiter;t+=.1){gesichtchen(k,V.P[i].F,V.P[i].weg>1);await warte(.1);if(ich!==gang)return}if(weiter)break}}
  start(false)}
/* Probieren ohne Kamera */
function probieren(){gang++;Musik.wecke();const r=el('div','',{class:'reihe zahl',role:'group','aria-label':Ü('Wie viele sitzen auf dem Sofa?')});for(let i=3;i<=8;i++){const b=el('button',String(i),{class:'leise','aria-pressed':i===zahl});b.onclick=()=>{zahl=i;for(const x of r.children)x.setAttribute('aria-pressed',+x.textContent===zahl)};r.append(b)}
  karte([['h2',Ü('Wie viele sitzen auf dem Sofa?')],r,['p',Ü('Du bist Kissen 1 und machst mit den Knöpfen Gesichter. Die anderen spielt das Spiel.')]],['Hinsetzen',()=>start(true)],['Zurück',titel,1])}
const taste=new Set;function knoepfe(){const m=el('div','',{id:'mienen'});for(const[,w,n]of TAST){const b=el('button',Ü(n),{'data-w':w});b.onpointerdown=e=>{try{b.setPointerCapture(e.pointerId)}catch{}mt(w,true)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>mt(w,false);m.append(b)}
  rand(el('h2',Ü('Du bist Kissen 1')),m,el('small',Ü('Knopf halten oder Tasten Q W E R A D.')))}
const mt=(w,an)=>{taste[an?'add':'delete'](w);$('mienen')?.querySelector(`[data-w=${w}]`)?.classList.toggle('an',an)};
addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='Escape'||e.code==='KeyP'){if(zustand==='spiel')haelt?weiter():pause();return}const t=TAST.find(x=>x[0]===e.code);if(t&&probe&&zustand==='spiel'&&!e.ctrlKey&&!e.metaKey)mt(t[1],true)});addEventListener('keyup',e=>{const t=TAST.find(x=>x[0]===e.code);if(t)mt(t[1],false)});addEventListener('blur',()=>TAST.forEach(t=>mt(t[1],false)));
function start(ohne){gang++;probe=ohne;stelle('spiel');bilder=[];F=[];alt='';taste.clear();Musik.wecke();wach();const n=ohne?zahl:V.P.length;if(ohne){Viele.stopp();V.modus='probe'}
  G=Sofa.neu({n,dauer:lang?150:Sofa.DAUER,frech,bot:ohne?'mit':'echt',vor:2.6,saat:window.SAAT});if(!ohne){V.P.forEach((p,i)=>{G.P[i].weg=p.weg});V.beiWerten=(i,w)=>{if(zustand==='spiel'&&!haelt)Sofa.melde(G,i,w)}}setzeHin(n,ohne?undefined:V.reihen);$('karte').hidden=true;ohne?knoepfe():rand();fx.gong();Musik.spiele('knister')}
function pause(){if(zustand!=='spiel'||haelt)return;haelt=true;TAST.forEach(t=>mt(t[1],false));Musik.spiele('stille');karte([['h2',Ü('Pause')]],['Weiterspielen',weiter],['Von vorn',()=>start(probe),1],['Zum Titel',titel,1]).append(wackelfrei())}
function weiter(){haelt=false;$('karte').hidden=true;Musik.wecke();Musik.spiele('knister');wach()}
function schluss(){stelle('album');const ziel=G.ende==='ziel';gang++;Musik.eile(1);ziel?fx.sieg():fx.aus();Musik.spiele(ziel?'oma':'stille');rand();ruf('');
  const b=bilder.filter(x=>x.alle).concat(bilder.filter(x=>!x.alle)).slice(0,8),f=el('div','',{id:'fotos'});for(const x of b)f.append(el('img','',{src:x.u,alt:Ü('Familienfoto')}));
  const max=(k,min)=>{const m=Math.max(...G.P.map(p=>p[k])),l=G.P.filter(p=>p[k]===m);return m>=min&&l.length===1?l[0].i+1:0},fleiss=max('mit',3),stein=max('ruhe',1),t=[['h2',Ü(ziel?'Album voll!':'Sendeschluss')],['p',ziel?Ü(G.fotos===1?'1 Foto, {1} Punkte. Oma Edda hängt es in den Flur.':'{0} Fotos, {1} Punkte. Oma Edda hängt sie alle in den Flur.',G.fotos,G.punkte.toLocaleString(Sprache())):G.fotos?Ü(G.fotos===1?'1 Foto ist trotzdem was geworden. {1} Punkte.':'{0} Fotos sind trotzdem was geworden. {1} Punkte.',G.fotos,G.punkte.toLocaleString(Sprache())):Ü('Das Auge hat nur Sofa fotografiert. Es war ein schönes Sofa.')]];
  if(b.length)t.push(f);if(b.length&&G.fotos>b.length)t.push(['p',Ü('Hier siehst du die {0} schönsten.',b.length)]);if(ziel){const k=`sofa-best-${G.o.n}-${lang?1:0}${frech?1:0}${probe?'p':''}`,alt=+lese(k,0);if(G.punkte>alt)merke(k,G.punkte);if(G.punkte>alt&&alt)t.push(['p',Ü('Neuer Rekord!')]);else if(alt)t.push(['p',Ü('Rekord: {0}',alt.toLocaleString(Sprache()))])}if(ziel&&fleiss)t.push(['p',Ü('Fleißigstes Gesicht: Kissen {0}.',wer(fleiss-1))]);if(ziel&&stein)t.push(['p',Ü('Muss nicht spülen: Kissen {0}.',wer(stein-1))]);
  karte(t,['Nochmal',()=>probe?start(true):V.an?start(false):suche()],...(probe?[]:[['Andere Leute',()=>{for(let i=0;i<8;i++)Name.setze(AB+i,'');if(!V.an)return suche();Viele.neu();bereite()},1]]),['Zum Titel',titel,1])}
/* ---------- Ton, Bildschirm anlassen, Tab gewechselt, Kamera weg ---------- */
$('halt').onclick=()=>haelt?weiter():pause();$('ton').onclick=()=>{ton=ton?0:3;Musik.wecke();Musik.ton(ton);$('ton').setAttribute('aria-pressed',!!ton);try{sessionStorage.setItem('tonwahl',ton)}catch{}};try{if(sessionStorage.getItem('tonwahl')==='0'){ton=0;Musik.ton(0);$('ton').setAttribute('aria-pressed',false)}}catch{}
{const z=k=>{const v=+lese(k,100);return v>=0&&v<=100?v/100:1};Musik.laut(z('lautM'),z('lautF'));const k=lese('klang','synth');Musik.klang(['beides','akustik'].includes(k)?k:'synth')}
const wach=()=>Wach.an(),lass=()=>Wach.aus();
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else{if(zustand!=='titel')wach();if(V.an)$('kamera').play().catch(()=>{})}});
V.beiEnde=()=>{if(zustand!=='titel')panne({name:'AbortError'})};
document.documentElement.lang=Sprache();document.title='Lidschlag: '+Ü('Das ganze Sofa');uebersetze(document.body);
window.sofa={g:()=>G,Viele,Sofa,start,titel,suche,einrichten,pause,weiter,taste,zustand:()=>({zustand,haelt,probe,ruhe,uhr}),setze:n=>{zahl=n},schluss};titel();requestAnimationFrame(tick)})();
