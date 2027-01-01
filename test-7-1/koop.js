/* Zu zweit, live: drei Strecken, zwei Gesichter. Der Fernseher schaut, Mina lenkt. Allein lenkt Mina selbst und fragt nach dem Weg. Alle Texte laufen über Ü */
(()=>{
const {R,P,E,L,lin,rad,glow,himmel,sterne,werk,rauch,schlot,selbst,kuh,hund,hash,mix,clamp,augeGross}=Bilder.T,{Z,taste}=Zwei,$=i=>document.getElementById(i),fx=Musik.fx;
const NAME={boese:'Böse gucken',freundlich:'Freundlich gucken',staunen:'Brauen hoch',kopf:'Kopf drehen'},VOR=3.4;
/* Die Strecke wird vor jeder Fahrt neu gemischt. Fest sind nur die Stellen, an denen beide zusammen gucken.
   t: Sekunde der Ankunft, a: Art, s: Spuren von -1 bis 1, w: verlangte Miene, sek: so lange halten, frage: allein fragt Mina hier nach dem Weg */
const FREUDE={laterne:.5,katze:1.1},zuf=l=>l[Math.random()*l.length|0],ENDE0=123.5; // so lang ist die erste Nacht
function strecke(){
  const T=['boese','freundlich','staunen'].sort(()=>Math.random()-.5),fest=[[28,'tor',T[0],.7],[45,'echo','',.35],[62,'dunkel','',2.2],[65,'tausch'],[88,'blick','',1.1],[88.1,'tausch'],[105,'kuh','staunen',.6],[109.5,'blick','',1.1],[ENDE0,'auge','boese',1.8],[ENDE0+2.5,'auge','freundlich',2]],L=[];
  const eng=[2.9,2.4,1.7][tempo],stuecke=[[4,24.5],[31.2,41],[49,58.3],[68.5,84.4],[91.6,101.4],[112.9,119.7]];let fragen=0,alt='';const vorlauf=1.4*TEMPO[tempo][1]; // so lange vor einem Rohr ist die Spur frei, damit „Hopp!“ rechtzeitig zu lesen ist
  for(const[nr,[von,bis]]of stuecke.entries()){
    // rechts: Mina lenkt und hüpft
    let letzt=-9;for(let t=von,n=0;t<bis;t+=eng*(nr>1?.78:nr?.9:1.05)+Math.random()*.5,n++){let a=!nr&&n<2?'keks':zuf(['schrott','schrott','schrott','rohr','keks']);if(a==='rohr'){if(alt==='rohr'||Math.max(t,letzt+vorlauf)>=bis)a='schrott';else t=Math.max(t,letzt+vorlauf)}alt=a;letzt=t;
      if(a==='schrott'){const s=zuf([[-1,0],[0,1],[0,1],[-1,0],[-1,1],...(nr<2?[[1],[-1],[0]]:[])]),frage=s.length>1&&s.includes(0)&&t>10&&nr!==3&&fragen<7&&Math.random()<.6;if(frage)fragen++;L.push({t,a,s,frage,hoch:Math.random()<.4})}
      else L.push({t,a,s:a==='rohr'?[-1,0,1]:[zuf([-1,0,1])]})}
    // links: der Fernseher schaut
    // Dazwischen kleine Freuden, die nichts kosten: Laternen anlächeln, der Katze nachschauen. Die ersten beiden sind immer Laternen
    for(let t=von+(nr?-2:1.8),n=0;t<bis+1.5;t+=eng*.5+.35+Math.random()*.45,n++){const r=!nr&&n<2||t>bis||t<von?.6:Math.random(),a=r<.32?'motte':r<.46?'hund':r<.78||allein?'laterne':'katze';L.push({t,a,s:[FREUDE[a]?zuf([-1,1]):zuf([-1,0,1])]})}
    // Schrottwand: Einer guckt sie auf, der andere fährt durch die Lücke. Drumherum bleibt es frei
    if(nr){const mitNebel=nr===2||nr===3||nr>4,t=von+2.6+Math.random()*(bis-von-(mitNebel?8.4:4.2)),frei=zuf([-1,0,1]);for(let i=L.length;i--;)if(L[i].t>t-2.6&&L[i].t<t+(L[i].a==='rohr'?Math.max(1.3,vorlauf):1.3))L.splice(i,1);L.push({t,a:'mauer',s:[-1,0,1].filter(k=>k!==frei)});
      // Nebel: Der Lenker sieht nichts, nur der andere bekommt die Ansage und muss rufen. So lange hat er sonst nichts zu tun
      if(mitNebel){for(let i=L.length;i--;)if((L[i].a==='motte'||L[i].a==='hund'||FREUDE[L[i].a])&&L[i].t>t+1&&L[i].t<t+6.6)L.splice(i,1);L.push({t:t+1.2,a:'nebel',s:[0]});
        // Im Nebel muss „Hopp!“ erst gerufen werden. Rohre ohne genug Vorlauf werden dort zu Schrott
        const R=L.filter(o=>'schrott rohr keks mauer'.includes(o.a)).sort((a,b)=>a.t-b.t);R.forEach((o,i)=>{if(o.a==='rohr'&&o.t>t&&o.t<t+6.6&&i&&o.t-R[i-1].t<2*TEMPO[tempo][1]){o.a='schrott';o.s=zuf([[-1,0],[0,1]])}})}}}
  // Nach etwa 20 Sekunden der erste Zuruf: Im Nebel sieht nur einer, wo frei ist, und nur der andere kann hinfahren. Dafür fällt hier alles andere weg
  {for(let i=L.length;i--;)if(L[i].t>(L[i].a==='motte'?15.6:17.4)&&L[i].t<27)L.splice(i,1);const k=zuf([-1,1]);L.push({t:18,a:'nebel',s:[0]},...[[21.4,k],[24.6,-k]].map(([t,k])=>({t,a:'schrott',s:[0,-k],hin:k,ruf:true,hoch:true,frage:allein})))}
  return[...L,...fest.map(([t,a,w,sek])=>({t,a,s:[0],w,sek}))].sort((a,b)=>a.t-b.t)}
/* Zweite Nacht, die Lampenallee: Unter den Lampen lenkt einer mit geschlossenen Augen, der andere ruft. Über die Rampe geht es hinauf mit dem einen und hinunter mit dem anderen Fahrer */
const fest=l=>l.map(([t,a,w,sek])=>({t,a,s:[0],w,sek}));
function allee(){
  const L=[],eng=[2.9,2.4,1.8][tempo],vor=1.4*TEMPO[tempo][1];let fragen=0,alt='';
  const fahrt=(von,bis,arten=['schrott','schrott','schrott','rohr','keks'])=>{let letzt=-9;for(let t=von;t<bis;t+=eng*.9+Math.random()*.5){let a=zuf(arten);if(a==='rohr'){if(alt==='rohr'||Math.max(t,letzt+vor)>=bis)a='schrott';else t=Math.max(t,letzt+vor)}alt=a;letzt=t;const s=zuf([[-1,0],[0,1],[0],[-1,1]]),frage=a==='schrott'&&s.length>1&&s.includes(0)&&t<46&&fragen<4&&Math.random()<.6;if(frage)fragen++;L.push({t,a,s:a==='rohr'?[-1,0,1]:a==='keks'?[zuf([-1,0,1])]:s,frage,hoch:Math.random()<.4})}},
    gucke=(von,bis)=>{for(let t=von;t<bis;t+=eng*1.1+.4+Math.random()*.8)L.push({t,a:Math.random()<.72?'motte':'hund',s:[zuf([-1,0,1])]})},
    /* Blindfahrt: Jedes Hindernis verlangt eine neue Spur, sonst gäbe es nichts zu rufen. Allein fragt Mina nach jeder Lücke */
    blind=(von,bis,motten)=>{L.push({t:von,a:'blind',s:[0],bis});let frei=0;for(let t=von+2.9;t<bis-.3;t+=[2.9,3.3,2.8][tempo]){const n=zuf([-1,0,1].filter(k=>k!==frei&&(!allein||k)));frei=n;L.push({t,a:'schrott',s:allein?zuf([[0],[-n,0]]):[-1,0,1].filter(k=>k!==n),frage:allein,hoch:Math.random()<.4,blind:true})}for(const t of motten||[])L.push({t,a:'motte',s:[zuf([-1,1])]})},
    rampe=t=>{const k=zuf([-1,1]);L.push({t,a:'rampe',s:[-1,0,1]},{t:t+2.9,a:'schrott',s:[-1,0,1].filter(s=>s!==k),landung:true})};
  fahrt(4,14.2,['keks','schrott','schrott']);gucke(8,14.5);blind(20,33.5);
  fahrt(36.5,45.2);gucke(36,45.5);rampe(48.2);fahrt(54,60.8);gucke(53.5,61);
  if(allein){fahrt(65,80);gucke(64.5,80)}else blind(64,80.5);
  fahrt(88,93.5);gucke(87.6,93.8);rampe(96.7);blind(102.5,117.4,[106.8,112.4]);
  return[...L,...fest([[17.6,'dunkel','',1.6],[84.2,'blick','',1.1],[121,'argus','',.7],[123.4,'lampe','',2.2]])].sort((a,b)=>a.t-b.t)}
/* Dritte Nacht, das letzte Gleis: kein Fahrer und kein Gucker. Nur wenn beide dasselbe tun, bewegt sich etwas. Was auf einem Koffer steht, erfährt immer nur einer */
function gleis(){
  const L=[],eng=[2.5,2.1,1.8][tempo],kann=spiegelbar(),T=[...kann,...kann,...kann].sort(()=>Math.random()-.5);let w='',vor='',frei=0;
  const reihe=(von,bis,arten)=>{for(let t=von;t<bis;t+=eng+Math.random()*.4){let a=zuf(arten);if(a===vor&&a!=='schrott')a='schrott';vor=a;if(a==='koffer'){w=zuf(spiegelbar(w));L.push({t,a,s:[0],w})}else if(a==='schrott'){const k=zuf([-1,0,1].filter(k=>k!==frei));frei=k;L.push({t,a,s:zuf([[0],[-1,0,1].filter(s=>s!==k)]),hoch:Math.random()<.4})}else L.push({t,a,s:a==='loch'?[-1,0,1]:[zuf([-1,1])]})}};
  reihe(4.5,17.2,['schrott','keks','schrott']);reihe(25,41.3,['koffer','schrott','koffer','keks']);reihe(48.8,60.3,['loch','schrott','koffer']);reihe(67.6,82.2,['loch','schrott','koffer','schrott']);reihe(90,104.6,['koffer','schrott','loch','koffer','keks']);
  L.push({t:70.5,a:'nebel',s:[0]});const l=fest([[21,'pumpe'],[45,'tor',T[0],.7],[64,'blick','',1.1],[86,'pumpe'],[109,'lok','',.5],[121,'steig','freundlich',2.2]]);l[0].n=6;l[3].n=8;let x='';l[4].wl=[0,1,2].map(()=>x=zuf(spiegelbar(x)));
  return[...L,...l].sort((a,b)=>a.t-b.t)}
const ZUS={tor:1,blick:1,kuh:1,auge:1,echo:1,dunkel:1,argus:1,lampe:1,pumpe:1,lok:1,steig:1},GLEICH={tor:1,blick:1,kuh:1,auge:1,dunkel:1,lampe:1,steig:1},HOPP={rohr:1,rampe:1,loch:1},RUNDEN={echo:2,argus:3,lok:2},SCHADEN=[8,11,16];
/* Was die beiden unterwegs reden. Nur wenn gerade nichts Wichtiges zu sagen ist */
const REDE=[[.4,'Mina: „Festhalten. Der Wagen hat keine Bremse.“','Fernseher: „Guten Abend. Heute auf allen Kanälen: wir.“'],[28.6,'Mina: „Elf Jahre lagst du hier. Jetzt fahren wir einfach los.“','Fernseher: „Das Wetter: Es riecht nach Abenteuer. Und nach Müll.“'],[45.6,'Mina: „Du guckst wie jemand, den ich mag.“','Fernseher: „Endlich mal jemand, der zurückguckt.“'],[69,'Mina: „Riechst du den Fluss? Nachts ist er fast schön.“','Fernseher: „Der Mond hat auch nur einen Kanal. Aber einen guten.“'],[92.6,'Mina: „Das Auge hat uns gesehen. Es sah traurig aus.“'],[105.4,'Mina: „Wo fliegt die eigentlich immer hin?“','Fernseher: „Die Kuh hatte ich mal im Programm. Gute Quote.“'],[109.9,'Mina: „Gleich sind wir oben. Nicht mehr wegschauen, ja?“','Fernseher: „Ich hab ein bisschen Angst. Du auch? Gut.“']];
const REDE1=[[.5,'Mina: „Hier wohnen Leute. Man sieht nur keine.“','Fernseher: „Alle Vorhänge zu. Dabei hab ich heute extra Programm.“'],[36,'Mina: „Siehst du, wie sie sich drehen? Die suchen was.“','Fernseher: „Elf Jahre Nachtschicht. Da guckt man irgendwann komisch.“'],[54.5,'Fernseher: „Ich lenke. Davon stand nichts in der Anleitung.“','Mina: „Du lenkst besser als Rost. Der bremst mit den Zähnen.“'],[88,'Mina: „Da hat sich ein Vorhang bewegt! Ganz kurz.“','Mina: „Wenn ich die Augen zumache, hör ich dich besser.“'],[118,'Mina: „Die da vorne war die allererste. Die hängt am längsten.“']],
REDE2=[[.5,'Mina: „Das Lächeln ist ganz leicht. Ich hab es in die Brotdose getan.“','Fernseher: „Nächster Halt: weiß ich nicht. Bitte alle einsteigen.“'],[24,'Mina: „Lauter Koffer. Die sind nie angekommen.“','Fernseher: „Verspätung heute: elf Jahre.“'],[47.5,'Mina: „Nicht runtergucken. Guck lieber mich an.“','Fernseher: „Unter uns der Fluss. Über uns auch nichts.“'],[88.6,'Mina: „Es schneit! Oder ist das Asche? Ich sag jetzt Schnee.“','Fernseher: „Schnee. Und diesmal kommt er nicht von mir.“'],[111,'Mina: „Da vorne brennt Licht. Ein einziges.“'],[115,'Mina: „Da sitzt ja wer. Sitzt der schon lange da?“']];
/* Drei Nächte, drei Strecken. lang: Sekunden, grenzen: hier wechselt die Gegend, mit: beide lenken zusammen */
const BAHNEN=[
 {name:'Zum Auge',nacht:'Erste Nacht',bau:strecke,rede:REDE,lang:ENDE0,grenzen:[60.5,103],musik:t=>t>ENDE0-3.5?'auge':t>60.5&&t<103?'weg':'kampf',still:'morgen',psst:'Mina: „Psst. Jetzt träumt es.“',
  geschichte:'Oben auf dem Schlot sitzt das Auge und kann nicht schlafen. Mina sagt: Dann fahren wir eben hin.',regel:'Einer guckt die Gefahren weg, einer lenkt. Unterwegs wird getauscht.',ende:['Mina: „Siehst du? Es schläft. Gut gemacht, wir zwei.“']},
 {name:'Die Lampenallee',nacht:'Zweite Nacht',bau:allee,rede:REDE1,lang:121,grenzen:[62.3,101],musik:t=>t>118.6?'auge':t<62.3?'weg':'kampf',still:'titel',psst:'Mina: „Und jetzt guck mal hoch.“',
  geschichte:'Das Auge schläft. Nur den Lampen in der Allee hat es keiner gesagt. Sie suchen weiter, jede Nacht, und greifen nach jedem offenen Blick.',regel:'Unter den Lampen lenkt einer mit geschlossenen Augen. Der andere ist sein Blick und ruft.',solo:'Unter den Lampen lenkt Mina mit geschlossenen Augen. Zeig ihr mit dem Kopf, wo frei ist.',
  ende:['Als die letzte Lampe ausging, waren da Sterne. Die waren die ganzen elf Jahre da.','Mina: „Ich hab nichts gesehen. Nur dich gehört. Das hat gereicht.“']},
 {name:'Das letzte Gleis',nacht:'Dritte Nacht',bau:gleis,rede:REDE2,lang:121,grenzen:[46.6,88],mit:true,musik:t=>t>117?'oma':t>105.4&&t<110?'auge':t<46.6?'knister':t<88?'weg':'titel',still:'oma',psst:'Der Bahnwärter: „Das ist ja ihres.“',
  geschichte:'In Frau Kralls Schublade lag noch ein Lächeln, das keiner abgeholt hat. Auf dem Zettel steht: Endstation, Gleis 3. Da fährt seit elf Jahren nichts mehr. Außer euch.',regel:'Kein Fahrer, kein Gucker. Nur wenn beide dasselbe tun, bewegt sich was.',solo:'Kein Fahrer, kein Gucker. Mina macht mit, wenn du anfängst. Und manchmal fängt sie an.',
  ende:['Das Lächeln war von seiner Frau. Der Bahnwärter hält es lange in der Hand. Dann passt es ihm.','Er steigt nicht ein. Aber er winkt, bis man ihn nicht mehr sieht.']}];
/* Drei Geschwindigkeiten. Schneller heißt auch: mehr auf der Straße, und Fehler tun mehr weh */
const TEMPO=[['Gemütlich',.8],['Normal',1],['Volle Röhre',1.25]],lese=(k,d)=>{try{return localStorage.getItem('lidschlag6-'+k)??d}catch{return d}},merke=(k,v)=>{try{localStorage.setItem('lidschlag6-'+k,v)}catch{}};
let tempo=Math.min(2,Math.max(0,+lese('koop-tempo',1)|0)),gang=0;const BAHN=()=>BAHNEN[gang],kabel=i=>Math.min(3,Math.max(0,+lese('koop-kabel-'+i,0)|0)),bestes=(art,i=gang)=>`koop-best-${art}-${tempo}${i?'-s'+i:''}`;
/* Mit der ersten Nacht, die noch fehlt, geht es weiter */
gang=Math.max(0,[0,1,2].findIndex(i=>!kabel(i)));
let G=null,hz=null,allein=false,pause=true,uhr=0;
const neu=tausch=>({tausch:!!tausch,start:!!tausch,kette:0,kbest:0,letzt:'',pulse:[],blindBis:-1,offen:0,flug:null,blitz:0,hebel:0,rede:BAHN().rede.map(([t,...l])=>[t,zuf(l)]),blind:0,nebel:0,schlaf:0,anlauf:0,frei:true,t:0,sp:0,x:0,hoch:0,hop:0,signal:100,punkte:0,serie:0,best:0,obj:BAHN().bau().map((o,i)=>({...o,i,wart:0,runde:0,k:0,k0:0,k1:0,fertig:false,ende:false})),funken:[],wackel:0,strahl:0,farbe:'#f0443c',zus:[0,0],treffer:{f:[0,0],m:[0,0],z:[0,0]},fehl:0,wolle:null,ki:{x:0,frage:0},naeh:[],freund:0,aus:false,ziel:false});
const frisch=t=>{const g=neu(t);g.obj.at(-1).ende=true;return g};
/* f: Person 0 sitzt links (Fernseher), Person 1 rechts (Mina). wer: Rolle 0 guckt, Rolle 1 lenkt. Nach dem Rollentausch ist es umgekehrt */
const f=i=>Z.P[i].F,wer=r=>G.tausch?1-r:r,lid=i=>Math.min(f(i).lidL,f(i).lidR)>.6,MIENEN=['boese','freundlich','staunen'],
/* Wer eine Miene nicht kann, bekommt an ihrer Stelle eine andere. Kann jemand gar keine, zählt der Kopf */
ERSATZ={boese:['staunen','freundlich'],freundlich:['staunen','boese'],staunen:['freundlich','boese']},ohne=[new Set,new Set],miene=(i,w)=>!ohne[i].has(w)?w:ERSATZ[w].find(k=>!ohne[i].has(k))||'kopf',
zeigt=(i,w)=>{const m=miene(i,w);return m==='kopf'?Math.abs(f(i).steer)>.5:f(i)[m]>.5&&['boese','freundlich','staunen'].every(k=>k===m||f(i)[k]<=f(i)[m])};
const recht=i=>f(i).steer<-.42?-1:f(i).steer>.42?1:0;
/* Nicht jede Kamera erkennt geschlossene Augen, schon gar nicht bei gedrehtem Kopf. Beim ersten gemeinsamen Augenzumachen merkt sich das Spiel, bei wem es klappt. Bei allen anderen glaubt es einfach, dass sie zu sind */
const lidKann=[null,null],zuGenug=i=>Math.max(f(i).lidL,f(i).lidR)>.5||Z.modus==='kamera'&&lidKann[i]===false,imDunkeln=()=>G.t<G.blindBis;
const schaut=i=>{const s=(i?-1:1)*f(i).steer;return s>.45||!Z.P[i].da&&s>.12}; // zueinander gedreht. Verliert die Kamera das Gesicht dabei, zählt die angefangene Drehung
/* Beim Spiegeln nur Mienen, die beide können */
const spiegelbar=alt=>{const k=MIENEN.filter(m=>!ohne[0].has(m)&&!ohne[1].has(m));return k.length>1?k.filter(m=>m!==alt):k.length?k:MIENEN};
/* Mit Tasten sehen beide denselben Bildschirm, ein heimlicher Zuruf wäre geschwindelt. Darum folgt der Wagen dort, wo einer nichts sieht, nur beiden zusammen */
const gemeinsam=()=>Z.modus!=='kamera'&&!allein&&!BAHN().mit&&(imDunkeln()||G.nebel>.2||G.blind>.2);
/* Ab der zweiten Nacht und bei voller Röhre steht bei jedem, was der andere tun soll. Wer es wissen will, muss zuhören. Gemütlich bleibt, wie es war */
/* Mit Kamera ist das Zurufen am Koffer und an der Lok ein echtes Geheimnis: Der Hörer macht kurz die Augen zu, erst dann zeigt sich dem Rufer, was zu tun ist. Mit Tasten sehen es ehrlich beide */
const fluestert=()=>Z.modus==='kamera'&&!allein,lauscht=(o,h,dt)=>{if(o.auf)return;if(zuGenug(h)){o.zuT=(o.zuT||0)+dt;if(o.zuT>.25){o.auf=true;fx.tick(.7);setTimeout(hell,1100)}}else o.zuT=0;if((o.fw=(o.fw||0)+dt)>6){o.auf=true;fx.tick(.7)}}; // nach sechs Sekunden zeigt es sich von selbst, niemand hängt fest
const sagtAn=()=>!allein&&tempo>0&&(gang>0||tempo>1)&&!BAHN().mit;
const zu=o=>o.a==='mauer'&&!o.offen,boeses=o=>(o.a==='motte'&&o.t-G.t<2.7)||(zu(o)&&o.t-G.t<3.2);
function pop(t,c='#fbd28a'){const e=$('pop');e.textContent=Ü(t);e.style.color=c;e.classList.remove('los');void e.offsetWidth;e.classList.add('los')}
const spritz=(x,y,c,n=16)=>{for(let i=0;i<n;i++)G.funken.push({x,y,vx:(Math.random()-.5)*90,vy:-Math.random()*80,c,l:.7})};
/* Die Kette zeigt das Zusammenspiel: Sie wächst nur, wenn abwechselnd beide etwas beitragen oder beide zugleich. Einer allein kommt nie weiter als bis eins */
function glied(wer){G.pulse.push({von:wer==='m'?1:0,k:0});if(wer==='z')G.pulse.push({von:1,k:0});if(wer!=='z'&&wer===G.letzt)return;G.letzt=wer;G.kette++;G.kbest=Math.max(G.kbest,G.kette);if(G.kette%10===0){G.punkte+=500;G.handT=uhr;fx.stufe(3)}}
const riss=()=>{G.kette=0;G.letzt=''};
function gut(o,wer,p,text){glied(wer);G.serie++;G.best=Math.max(G.best,G.serie);G.punkte+=Math.round(p*(1+Math.min(10,G.serie)*.1));G.treffer[wer][0]++;G.treffer[wer][1]++;fx.perfekt(Math.min(7,G.serie-1));if(text)pop(text);o.fertig=o.gut=true}
function schlecht(o,wer,text,d=SCHADEN[tempo]*(gang===2?1.4:1)){riss();G.serie=0;G.fehl++;G.treffer[wer][1]++;G.signal=Math.max(0,G.signal-d);G.wackel=.5;fx.autsch();pop(text,'#f0a062');o.fertig=true}
/* Was als Nächstes ansteht, je Person */
const naechstes=q=>G.obj.filter(o=>!o.fertig&&o.t-G.t<VOR&&q(o)).sort((a,b)=>a.t-b.t)[0];
function fuehlt(F,ziel,dt){for(const n in ziel)F[n]+=(ziel[n]-F[n])*Math.min(1,dt*9);Z.P[1].da=true;F.lidL=F.lidR=G.ki.zu||uhr%3.7<.12?1:0}
/* Auf dem letzten Gleis macht Mina mit, sobald du anfängst. Steht auf dem Koffer etwas, das nur sie lesen kann, fängt sie an */
function minaMit(dt){
  const k=G.ki,ziel={boese:0,freundlich:.15,staunen:0,steer:0},z=naechstes(o=>ZUS[o.a]&&o.t-G.t<2.6),ko=naechstes(o=>o.a==='koffer'&&o.t-G.t<3.2),lo=naechstes(o=>o.a==='loch'),s=naechstes(o=>o.a==='schrott'&&o.t-G.t<2.4),h=recht(0);k.zu=0;
  k.hin=h===k.h?(k.hin||0)+dt:0;k.h=h;if(h&&k.hin>.15)ziel.steer=h;else if(s&&!h){const q=[-1,0,1].filter(x=>!s.s.includes(x));if(q.length===1)ziel.steer=q[0]*.3}
  const mit=(w,weiss)=>{const an=weiss||zeigt(0,w);k.seit=an?(k.seit||0)+dt:0;if(k.seit>(weiss?.5:.2)){ziel.freundlich=0;ziel[w]=1}};
  if(z){ziel.steer=0;if(z.a==='blick')ziel.steer=schaut(0)?-1:-.2;else if(z.a==='pumpe'){k.seit=k.pr===z.runde?(k.seit||0)+dt:0;k.pr=z.runde;if(z.runde%2&&k.seit>.3)ziel.staunen=1}else if(z.a==='lok'){if(k.pr!==z.runde){k.pr=z.runde;k.seit=0}mit(z.wl[z.runde],z.runde%2)}else if(z.a==='steig')ziel.freundlich=1;else mit(z.w,0)}
  else if(ko)mit(ko.w,ko.i%2);else k.seit=0;
  if(!z&&lo&&lo.t-G.t<.6*TEMPO[tempo][1])ziel.staunen=1;fuehlt(f(1),ziel,dt)}
function mina(dt){ if(BAHN().mit)return minaMit(dt);// Mina lenkt selbst: sie schaut voraus und nimmt die nächste freie Spur
  const k=G.ki,z=naechstes(o=>o.a==='schrott'||o.a==='keks'||o.a==='mauer'&&o.offen),h=f(0).steer;
  if(z&&z.a==='schrott'&&z.frage&&!z.gefragt){k.frage=z.i;if(Math.abs(h)<.3)k.los=true;if(Math.abs(h)>.5&&k.los){k.los=false;z.gefragt=true;k.x=h<0?-1:1;fx.klick()}}
  else if(z&&!z.gefragt){const naehe=z.t-G.t<2.4;if(naehe){const frei=[-1,0,1].filter(s=>!z.s.includes(s));k.x=z.a==='keks'?z.s[0]:frei.sort((a,b)=>Math.abs(a-G.x)-Math.abs(b-G.x))[0]}}
  if(z&&z.frage&&!z.gefragt&&z.t-G.t<.7&&!z.blind&&!z.ruf){z.gefragt=true;const frei=[-1,0,1].filter(s=>!z.s.includes(s));k.x=frei[0]} // im letzten Moment rettet sie sich selbst. Mit geschlossenen Augen oder im Nebel kann sie das nicht
  if(G.tausch)k.frage=-1;const F=f(1),zz=naechstes(o=>ZUS[o.a]),rohr=naechstes(o=>HOPP[o.a]),ziel={boese:0,freundlich:.15,staunen:0,steer:(k.x-G.x)*.6};
  k.zu=!G.tausch&&imDunkeln()?1:0;if(G.tausch&&!(zz&&zz.t-G.t<2.2)){const a=naechstes(o=>(o.a==='motte'||o.a==='hund'||o.a==='laterne')&&o.t-G.t<2.1||zu(o)&&o.t-G.t<2.8);ziel.steer=0;if(a){ziel.freundlich=0;ziel[a.a==='hund'||a.a==='laterne'?'freundlich':'boese']=1}}
  if(zz&&zz.t-G.t<2.6){if(zz.a==='blick')ziel.steer=schaut(0)?-1:-.2;else if(zz.a==='dunkel'||zz.a==='lampe'){ziel.steer=0;k.zu=lid(0)?1:0}else if(zz.a==='argus'){ziel.steer=0;ziel.freundlich=0;if(zz.blick)k.zu=1;else ziel.boese=1}
    else if(zz.a==='echo'){ziel.freundlich=ziel.steer=0;if(zz.runde%2){k.vor??=zuf(spiegelbar(zz.alt));if(zz.wart>.5)ziel[k.vor]=1}else{k.vor=null;const m=spiegelbar(zz.alt).find(m=>zeigt(0,m));if(m)ziel[m]=1}}
    else if(zeigt(0,zz.w)){ziel.freundlich=0;ziel[zz.w]=1}} // sie macht mit, sobald du anfängst
  if(rohr&&!G.tausch&&rohr.t-G.t<.6*TEMPO[tempo][1])ziel.staunen=1;
  fuehlt(F,ziel,dt);
}
/* Augen wieder auf: Der Schirm wird einmal weich warm und hell, das merkt man durch die Lider. Dazu auf Android ein kurzes Brummen. Höchstens alle 1,5 Sekunden, mit „Ohne Wackeln und Blitze“ schwächer */
let hellT=-9;function hell(lang){const jetzt=performance.now()/1000;if(jetzt-hellT<1.5)return;hellT=jetzt;let e=document.getElementById('hell');if(!e){e=document.createElement('div');e.id='hell';e.setAttribute('aria-hidden','true');e.style.cssText='position:fixed;inset:0;background:#ffdca8;opacity:0;pointer-events:none;z-index:9;transition:opacity .45s ease';document.body.append(e)}e.style.opacity=ruhe?.3:.8;setTimeout(()=>{e.style.opacity=0},lang?900:520);try{navigator.vibrate?.(lang?[70,60,70]:70)}catch{}}
function schritt(dt){
  {const dk=imDunkeln();if(G.warDunkel&&!dk)hell(true);G.warDunkel=dk} // die Lampen sind vorbei: Augen auf
  const o0=naechstes(o=>ZUS[o.a]);G.naeh=[o0];
  // An einem Tor bleibt der Wagen stehen, bis beide es geschafft haben. Nichts geht im Vorbeifahren verloren
  let halt=1;if(o0){const d=o0.t-G.t;if(d<.9)halt=Math.max(0,(d-.35)/.55)}
  // Vor einer Wand wird der Wagen langsamer, bis sie offen ist und der Lenker Zeit für die Lücke hatte
  const w=naechstes(o=>o.a==='mauer');if(w&&w.t-G.t<1.9&&(!w.offen||(w.seit+=dt)<1.2))halt*=.5;
  const rf=naechstes(o=>o.ruf);if(rf&&G.nebel>0){G.nebel=Math.max(G.nebel,.9);if(rf.t-G.t<1.9&&Math.abs(rf.hin-G.x)>.5)halt*=.5} // Beim ersten Zuruf genauso, und der Nebel bleibt bis zum letzten
  const ko=naechstes(o=>o.a==='koffer'&&o.t-G.t<3.2);if(ko&&ko.t-G.t<1.9)halt*=.5; // Auch ein Koffer lässt Zeit zum Zurufen
  if(ko&&fluestert()&&!ko.auf){lauscht(ko,1-ko.i%2,dt);if(ko.t-G.t<1.3)halt=0} // der Wagen wartet, bis der Hörer die Augen zu hat
  musik();if(G.zu){halt=0;G.schlaf+=dt;if(G.schlaf>5.5&&!G.ziel){G.ziel=true;G.zielT=uhr;ende(true)}}
  G.t+=dt*halt*TEMPO[tempo][1];G.sp=halt;G.blind=Math.max(0,G.blind-dt);G.nebel=Math.max(0,G.nebel-dt);G.blitz=Math.max(0,G.blitz-dt);for(const p of G.pulse)p.k+=dt*2.4;G.pulse=G.pulse.filter(p=>p.k<1);if(allein)mina(dt);
  const blick=o0?.a==='blick'&&o0.t-G.t<2.4;
  const mit=BAHN().mit,L=wer(1),ziel=mit?(o0&&o0.t-G.t<2.4||recht(0)!==recht(1)?0:recht(0)):allein&&L?G.ki.x:blick?G.x:gemeinsam()?(recht(0)===recht(1)?recht(0):Math.round(G.x)):recht(L);G.x+=(ziel-G.x)*Math.min(1,dt*7);
  const hebt=mit?zeigt(0,'staunen')&&zeigt(1,'staunen'):zeigt(L,'staunen');if(!hebt)G.frei=true; // vor dem nächsten Hüpfer müssen die Brauen erst wieder runter
  // Wer der Ansage gleich folgt, hüpft trotzdem im richtigen Moment: Vor einem Rohr wartet der Sprung, bis es passt
  const ro=naechstes(o=>HOPP[o.a]),inS=ro?(ro.t-G.t)/TEMPO[tempo][1]:9;if(!hebt)G.hebtAb=null;else G.hebtAb??=G.t;if(ro&&inS<2.3&&hebt&&G.hebtAb>ro.t-2.9)G.wunsch=ro.i;const reif=ro&&inS<.45&&G.wunsch===ro.i;
  if(!o0&&(reif||hebt&&G.frei&&!((inS<1.4||G.wunsch===ro?.i)&&inS>=.45))&&G.hop<=0&&G.hoch===0&&!G.flug){G.hop=.85;G.frei=false;G.wunsch=null;fx.gut()}
  if(G.hop>0){G.hop=Math.max(0,G.hop-dt);G.hoch=Math.sin((1-G.hop/.85)*Math.PI);if(G.hop===0)G.hoch=0}else if(G.hoch&&!zeigt(L,'staunen'))G.hoch=0;
  if(G.flug){const k=(G.t-G.flug)/2.3;G.hoch=k<1?Math.sin(k*Math.PI)*1.55:0;if(k>=1){G.flug=null;G.wackel=.25;fx.klick();spritz(128+G.x*62,182,'#d8cdc6',14)}}
  // Unter den Lampen: Wer lenkt und die Augen zu lange offen hat, den erwischen sie
  if(imDunkeln()){const auf=!zuGenug(L);G.offen=auf?G.offen+dt:Math.min(0,G.offen);if(G.offen>1){G.offen=-.8;riss();G.fehl++;G.signal=Math.max(0,G.signal-SCHADEN[tempo]*.5);G.blitz=.5;G.wackel=.3;fx.autsch();pop('Erwischt! Augen zu!','#f0a062')}}
  G.strahl=Math.max(0,G.strahl-dt*4);G.freund=Math.max(0,G.freund-dt);
  const A=wer(0),pa=A?'m':'f',pl=L?'m':'f';
  const feind=naechstes(boeses),tier=naechstes(o=>o.a==='hund'&&o.t-G.t<2.7);
  if(feind&&(!tier||feind.t<tier.t)){if(zeigt(A,'boese')){feind.k+=dt/.42;G.strahl=1;G.farbe='#f0443c';G.auf=feind}else feind.k=Math.max(0,feind.k-dt*.5);if(feind.k>=1&&feind.a==='mauer'){feind.offen=true;feind.seit=0;glied(pa);G.punkte+=150;G.treffer[pa][0]++;G.treffer[pa][1]++;pop('Lücke!');fx.konter();spritz(...lage(tiefe(feind)).slice(0,2),'#a79ca0',34)}else if(feind.k>=1){gut(feind,pa,150,'Verscheucht!');fx.konter();spritz(...ort(feind),'#fbd28a')}}
  if(tier&&(!feind||tier.t<=feind.t)){if(zeigt(A,'freundlich')){tier.k+=dt/.5;G.strahl=1;G.farbe='#fbd28a';G.auf=tier}else if(miene(A,'freundlich')!=='boese'&&f(A).boese>.5&&tier.t-G.t<1.6)tier.angst=true;if(tier.k>=1){gut(tier,pa,200,'Wuff!');G.freund=5;spritz(...ort(tier),'#fff3cf')}}
  // Kleine Freuden am Weg. Wer sie verpasst, verliert nichts
  const fr=naechstes(o=>FREUDE[o.a]&&o.t-G.t<3);if(fr&&!(feind&&feind.t<fr.t)&&!(tier&&tier.t<fr.t)){const an=fr.a==='katze'?!gemeinsam()&&recht(A)===fr.s[0]:zeigt(A,'freundlich')&&fr.t-G.t<1.5;if(an){fr.k+=dt/FREUDE[fr.a];G.strahl=1;G.farbe='#fbd28a';G.auf=fr}else fr.k=Math.max(0,fr.k-dt*.4);if(fr.k>=1){gut(fr,pa,fr.a==='katze'?180:120,fr.a==='katze'?'Miau!':'Licht an!');fr.anT=uhr;spritz(...ort(fr),'#fff3cf',12)}}
  if(o0&&o0.t-G.t<2.2){
    let an;const wl=o0.a==='lok'?o0.wl[o0.runde]:o0.w;
    if(o0.a==='pumpe'){ // abwechselnd Brauen hoch. Wer zu lange wartet, rollt ein Stück zurück
      const v=o0.runde%2;an=[false,false];an[v]=zeigt(v,'staunen')&&!zeigt(1-v,'staunen');o0.zeit=(o0.zeit||0)+dt;
      if(an[v]){o0.runde++;o0.zeit=o0.wart=0;G.hebel=uhr;G.pulse.push({von:v,k:0});fx.note(o0.runde%5);if(o0.runde>=o0.n)o0.k=2}else if(o0.zeit>[4.5,3.4,2.4][tempo]&&o0.runde){o0.runde--;o0.zeit=0;pop('Er rollt zurück!','#f0a062');fx.aus()}}
    else if(o0.a==='argus'){o0.blick??=zuf([0,1]);an=[0,1].map(i=>i===o0.blick?zuGenug(i):zeigt(i,'boese'));if(!(an[0]&&an[1])&&o0.wart>3)G.signal=Math.max(0,G.signal-dt*3)}
    else if(o0.a==='lok'){an=[zeigt(0,wl),zeigt(1,wl)];if(fluestert()&&!o0.auf){lauscht(o0,1-o0.runde%2,dt);an=[false,false]}if(halt<.1&&(!fluestert()||o0.auf)){o0.nah=(o0.nah||0)+dt/[14,10,7.5][tempo];if(o0.nah>=1){o0.nah=.4;riss();G.fehl++;G.signal=Math.max(0,G.signal-SCHADEN[tempo]*1.6);G.wackel=.6;fx.autsch();pop('Zu nah!','#f0a062')}}}
    else if(o0.a==='lampe')an=[zuGenug(0),zuGenug(1)];else
    if(o0.a==='echo'){ // einer macht vor, der andere macht nach, dreimal, jedes Mal eine andere Miene
      const v=o0.runde%2,m=spiegelbar(o0.alt).find(m=>f(v)[m]>.5&&MIENEN.every(k=>f(v)[k]<=f(v)[m]));o0.zeigt=m;an=[!!m&&(v===0||zeigt(0,m)),!!m&&(v===1||zeigt(1,m))];
      o0.m=m}
    else an=o0.a==='blick'?[schaut(0),schaut(1)]:o0.a==='dunkel'?[lid(0),lid(1)]:[zeigt(0,o0.w),zeigt(1,o0.w)];G.zus=an.map(Number);
    if(RUNDEN[o0.a]&&an[0]&&an[1]&&o0.k+dt/o0.sek>=1&&o0.runde<RUNDEN[o0.a]){o0.runde++;o0.auf=false;o0.zuT=o0.fw=0;o0.alt=o0.m;o0.k=0;o0.wart=0;G.ki.vor=null;fx.gut();spritz(128,80,'#b4e6c6',20);glied('z');if(o0.a==='argus'){o0.blick=1-o0.blick;fx.konter()}if(o0.a==='lok')o0.nah=Math.max(0,o0.nah-.3);an=[false,false]}
    an.forEach((a,i)=>{if(!a)o0['a'+i]=null;else o0['a'+i]??=uhr;if(lid(i))o0['l'+i]=(o0['l'+i]||0)+dt});const lidMerken=()=>{if(Z.modus==='kamera')for(const i of[0,1])lidKann[i]=(o0['l'+i]||0)>.25};
    if(an[0]&&an[1]){o0.k+=dt/o0.sek;G.strahl=1;G.farbe=o0.a==='blick'?'#f0443c':'#fbd28a';G.auf=o0;if((G.ton=(G.ton||0)+dt)>.18){G.ton=0;fx.laden(Math.min(1,o0.k))}}else if(o0.k<2)o0.k=Math.max(0,o0.k-dt*.35);
    /* Niemand bleibt hängen: Wer es versucht, dem hilft Mina nach einer Weile. Wer gar nichts tut, dem geht das Signal aus */
    if((o0.a==='dunkel'||o0.a==='lampe'&&Z.modus==='kamera')&&(o0.warte=(o0.warte||0)+dt)>6&&!o0.fertig&&o0.k<1){lidMerken();if(o0.ende)G.zu=1;o0.fertig=o0.gut=true;pop('Augen wieder auf!');fx.gong();hell(true);G.t=Math.max(G.t,o0.t-.3)} // Lider erkennt nicht jede Kamera: nach dem Zählen geht es immer weiter
    if(o0.a==='blick'&&Z.P.some(p=>!p.da))o0.regt=true;
    if(!o0.fertig&&halt<.1){o0.wart+=dt;o0.ges=(o0.ges||0)+dt;for(const i of allein?[0]:[0,1])if(Math.max(f(i).boese,f(i).freundlich,f(i).staunen,Math.abs(f(i).steer))>.3)o0.regt=true;
      if(o0.wart>9&&o0.k<.2||o0.ges>28){if(o0.regt){o0.fertig=o0.gut=true;G.serie=0;G.treffer.z[1]++;G.signal=Math.max(o0.ende?5:0,G.signal-25);pop(o0.a==='auge'?'Es blinzelt!':'Mina hilft nach!');fx.konter();G.t=Math.max(G.t,o0.t-.3);riss();if(o0.ende)G.zu=1}else G.signal=Math.max(0,G.signal-dt*12)}}
    if(!o0.fertig&&o0.k>=1){const d=Math.abs(o0.a0-o0.a1),eins=!!GLEICH[o0.a]&&d<.45;if(GLEICH[o0.a])G.zusammen=(G.zusammen||[]).concat(d);if(o0.a==='dunkel')lidMerken();gut(o0,'z',eins?500:300,(o0.a==='auge'&&o0.w==='freundlich'?'Es schläft ein.':{blick:'Gesehen!',kuh:'Muh!',auge:'Es blinzelt!',echo:'Wie im Spiegel!',dunkel:'Augen wieder auf!',lampe:'Sie schläft ein.',argus:'Sie weiß nicht, wohin!',pumpe:'Oben!',lok:'Die Lok hält an!',steig:'Er lächelt!'}[o0.a])||(eins?'Wie aus einem Guss!':'Zusammen!'));fx.sieg();G.signal=Math.min(100,G.signal+(o0.a==='blick'?[35,22,16]:[12,9,7])[tempo]);spritz(128,90,'#fbd28a',50);G.t=Math.max(G.t,o0.t-.3);if(o0.ende)G.zu=1;if(o0.a==='dunkel'||o0.a==='lampe'){fx.gong();hell(true)}}
  }else G.zus=[0,0];
  if(ko&&!o0){const an=fluestert()&&!ko.auf?[false,false]:[zeigt(0,ko.w),zeigt(1,ko.w)];G.zus=an.map(Number);an.forEach((a,i)=>{if(a)ko['a'+i]??=uhr;else ko['a'+i]=null});
    if(an[0]&&an[1]){ko.k+=dt/.35;G.strahl=1;G.farbe='#fbd28a';G.auf=ko}else ko.k=Math.max(0,ko.k-dt*.5);if(ko.k>=1){const d=Math.abs(ko.a0-ko.a1);(G.zusammen??=[]).push(d);G.fix=(G.fix||0)+(d>=.45&&d<1?1:0);gut(ko,'z',d<.45?300:200,d<.45?'Wie aus einem Guss!':'Gefangen!');spritz(...lage(tiefe(ko)).slice(0,2),'#fff3cf',24)}}
  for(const o of G.obj){if(o.fertig||G.t<o.t)continue;const drin=o.s.some(s=>Math.abs(s-G.x)<.55);
    const pl=mit?'z':L?'m':'f';if(o.a==='mauer')!o.offen||drin?schlecht(o,o.offen?pl:pa,'Rums!'):gut(o,pl,200,'Durch!');
    else if(o.ruf){G.rufT=uhr;drin?schlecht(o,'z','Rums!',SCHADEN[tempo]*.5):gut(o,'z',250,fluestert()?'Gut gehört!':'Zusammen!')}
    else if(o.a==='schrott'){drin&&(o.hoch||G.hoch<.4)?schlecht(o,pl,'Rums!',SCHADEN[tempo]*(gang===2?1.4:o.blind?.5:1)):gut(o,pl,o.blind?160:o.landung?250:100,o.blind?'Gut gehört!':o.landung?'Gelandet!':'');if(o.blind&&o.gut)G.signal=Math.min(100,G.signal+4)} // blind gefahren: Fehler kosten weniger, gut Gehörtes gibt etwas Signal zurück
    else if(o.a==='rohr')G.hoch>.25?gut(o,pl,150,'Hopp!'):schlecht(o,pl,'Autsch, Rohr!');
    else if(o.a==='loch')G.hoch>.25?gut(o,pl,200,'Hopp!'):schlecht(o,pl,'Autsch, Loch!');
    else if(o.a==='koffer')schlecht(o,'z','Koffer weg!');
    else if(o.a==='blind'){o.fertig=true;G.blindBis=o.bis;G.offen=-.6;pop('Lampen!','#f0443c');fx.ansage()}
    else if(o.a==='rampe'){const ja=G.hoch>.25;ja?gut(o,pl,300,'Fliegender Wechsel!'):schlecht(o,pl,'Autsch, Rampe!');G.hoch=G.hop=0;G.flug=G.t;G.tausch=!G.tausch;G.tauschT=uhr;taste.forEach(t=>t.clear());fx.konter()}
    else if(o.a==='keks'){if(drin)gut(o,pl,80,'Keks!');o.fertig=true}
    else if(o.a==='nebel'){o.fertig=true;G.nebel=4.6/TEMPO[tempo][1];if(allein&&G.tausch)G.freund=G.nebel;if(!naechstes(o=>o.ruf))pop('Nebel!','#d8cdc6')}
    else if(o.a==='tausch'){o.fertig=true;G.tausch=!G.tausch;G.tauschT=uhr;G.hoch=G.hop=0;taste.forEach(t=>t.clear());pop(G.tausch?'Rollentausch!':'Zurückgetauscht!');fx.konter()}
    else if(o.a==='motte'){schlecht(o,pa,'Blick geklaut!');G.blind=2.6}
    else if(o.a==='hund'){o.fertig=true;G.treffer[pa][1]++;G.serie=0;pop('Weg ist er.','#d8cdc6')}
    else if(FREUDE[o.a])o.fertig=true}
  for(const q of G.funken){q.l-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=140*dt}G.funken=G.funken.filter(q=>q.l>0);G.wackel=Math.max(0,G.wackel-dt);
  Musik.druck(clamp(G.t/BAHN().lang*.7+Math.min(.3,G.serie*.03)));
  if(G.signal<=0&&!G.aus){G.aus=true;ende(false)}
}
/* Jeder Ort hat sein Stück, das Auge auch. Wenn es schläft, wird es still und hell */
const musik=()=>{const m=G.zu?BAHN().still:BAHN().musik(G.t);if(m!==G.stueck){G.stueck=m;Musik.spiele(m)}};
/* ---------- Bild ---------- */
const tiefe=o=>clamp((o.t-G.t)/VOR,-.08,1),lage=(z,s=0)=>{const k=(1-z)**2.2;return[128+s*(5+k*62),84+k*82,.12+k*.95]};
function ort(o){const[x,y,s]=lage(tiefe(o),o.s.length===1?o.s[0]:0);return[x,y-(o.a==='motte'?22*s+Math.sin(uhr*9)*3:8*s)]}
function gesichtchen(g,w,x,y,r){ // kleines Vorbild für die verlangte Miene
  E(g,'#0b0712',x,y,r+2);E(g,w==='boese'?'#d9735a':w==='freundlich'?'#fbd28a':'#67bfa6',x,y,r);for(const k of[-1,1]){E(g,'#0b0712',x+k*r*.38,y-r*.05,r*.13,w==='staunen'?r*.24:r*.15);L(g,'#0b0712',Math.max(1,r*.14),w==='boese'?[x+k*r*.15,y-r*.28,x+k*r*.62,y-r*.52]:w==='staunen'?[x+k*r*.18,y-r*.62,x+k*r*.6,y-r*.66]:[x+k*r*.2,y-r*.45,x+k*r*.6,y-r*.42])}
  if(w==='staunen')E(g,'#0b0712',x,y+r*.5,r*.16,r*.2);else{const u=w==='freundlich'?1:-1;L(g,'#0b0712',Math.max(1,r*.14),[x-r*.4,y+r*(.5-u*.1),x,y+r*(.5+u*.12),x+r*.4,y+r*(.5-u*.1)])}}
function ding(g,o){
  const z=tiefe(o),t=uhr;if(z>=1)return;
  if(ZUS[o.a]){const[x,y,s]=lage(z);if(o.gut&&o.a!=='kuh'&&o.a!=='lok'&&!o.ende)return;if((o.a==='auge'&&o.w==='freundlich'||o.a==='lampe')&&!G.obj[o.i-1].fertig)return;
    if(o.a==='tor'){const auf=o.k*30*s;P(g,'#2b2730',[x-84*s,y,x-84*s,y-86*s,x-70*s,y-86*s,x-70*s,y]);P(g,'#2b2730',[x+84*s,y,x+84*s,y-86*s,x+70*s,y-86*s,x+70*s,y]);
      for(const k of[-1,1]){const u=x+k*auf;R(g,lin(g,x-70*s,0,x+70*s,0,'#5a2a5a','#83395f','#5a2a5a'),k<0?u-70*s:u,y-80*s,70*s,80*s);for(let i=1;i<5;i++)R(g,'#241333',k<0?u-70*s:u,y-80*s+i*16*s,70*s,2*s)}const a=miene(0,o.w),b=miene(1,o.w);if(a===b)gesichtchen(g,a,x,y-44*s,21*s);else{gesichtchen(g,a,x-25*s,y-44*s,17*s);gesichtchen(g,b,x+25*s,y-44*s,17*s)}}
    if(o.a==='blick'){glow(g,x,y-40*s,60*s,'#f0443c',.5);const p=1+.08*Math.sin(t*7),r=17*s*p,yy=y-42*s;E(g,'#f0443c',x-r*.5,yy,r*.62);E(g,'#f0443c',x+r*.5,yy,r*.62);P(g,'#f0443c',[x-r*1.06,yy+r*.2,x+r*1.06,yy+r*.2,x,yy+r*1.35]);for(const k of[-1,1]){E(g,'#fff3cf',x+k*r*.45,yy+r*.05,r*.27);E(g,'#0b0712',x+k*r*.45-k*r*.12,yy+r*.05,r*.12)}}
    if(o.a==='echo'){const r=34*s,yy=y-52*s;glow(g,x,yy,60*s,'#67bfa6',.5);E(g,'#7a4a3a',x,yy,r+6*s,r*1.25+6*s);E(g,'#f0a062',x,yy,r+3*s,r*1.25+3*s);E(g,rad(g,x-r*.3,yy-r*.4,r*1.7,'#b4e6c6','#35908a','#1f666a'),x,yy,r,r*1.25);if(o.zeigt)gesichtchen(g,o.zeigt,x,yy,r*.62);for(let i=0;i<3;i++)E(g,i<o.runde||o.gut?'#fbd28a':'#241333',x+(i-1)*13*s,yy+r*1.25+13*s,4*s)}
    if(o.a==='dunkel'){for(let i=0;i<9;i++){const u=x+(hash(i)-.5)*190*s,v=y-(18+hash(i+4)*78)*s+Math.sin(t*1.6+i)*4,q=(5+hash(i+9)*6)*s,auf=t%4+hash(i)*3>4?.15:1;glow(g,u,v,q*3,'#f0443c',.35);E(g,'#fff3cf',u,v,q*1.35,q*auf);E(g,'#b3202f',u+Math.sin(t+i)*q*.3,v,q*.6,q*.8*auf)}}
    neueStation(g,o,x,y,s,z,t);if(o.a==='kuh')kuh(g,o.gut?x+(uhr-(o.weg??=uhr))*160:x,y-52*s-(o.gut?(uhr-o.weg)*50:0),1.5*s,t);
    if(o.a==='auge'){const q=o.w==='freundlich'?.05:z;Bilder.T.augeGross(g,128,mix(60,82,1-q),mix(10,62,(1-q)**1.6),{bx:G.x*.5,by:Math.sin(t)*.2,lid:o.gut?0:1-Math.min(1,o.k)*(o.w==='boese'?.55:1),t,iris:['#fbd28a','#f0443c','#6e1424','#241333']});if(o.gut&&o.w==='freundlich'){const a=Math.min(1,G.schlaf);g.globalAlpha=a;const b=Math.sin(t*1.2)*1.5;L(g,'#3a1020',3,[80,86+b,100,97+b,128,101+b,156,97+b,176,86+b]);for(const k of[-2,-1,0,1,2])L(g,'#3a1020',2,[128+k*19,100+b-k*k*2.6,128+k*23,108+b-k*k*2.2]);g.globalAlpha=1}}
    return}
  if(neuesDing(g,o,z,t))return;
  if(o.a==='mauer'){for(const s0 of o.offen?o.s:[-1,0,1]){const[x,y,s]=lage(z,s0);E(g,'#0b071288',x,y,30*s,5*s);for(let i=0;i<14;i++){const u=hash(o.i*7+i+s0*3),v=i/14;g.save();g.translate(x+(u-.5)*46*s,y-v*62*s-5*s);g.rotate((u-.5)*2.4);R(g,['#4a4450','#756c76','#7a4a3a','#5a2a5a','#b04e5e','#1f666a'][i%6],-12*s,-6*s,24*s,12*s);R(g,'#170d22',-12*s,4*s,24*s,2*s);g.restore()}}
    const[x,y,s]=lage(z);if(!o.offen){if(o.k>0)glow(g,x,y-34*s,50*s,'#f0443c',o.k*.7);if(z<.92)gesichtchen(g,miene(wer(0),'boese'),x,y-36*s,Math.max(5,15*s))}return}
  if(FREUDE[o.a]){const k=o.s[0],[x,y,s]=lage(z,k*1.5),an=o.gut?1:o.k;
    if(o.a==='laterne'){R(g,'#2b2730',x-1.5*s,y-72*s,3*s,72*s);R(g,'#2b2730',x-8*s,y-76*s,16*s,3*s);if(an>0)glow(g,x,y-66*s,(18+34*an)*s,'#fbd28a',.25+.55*an);R(g,an>.5?'#fff3cf':an>0?'#fbd28a':'#5a2a5a',x-5*s,y-73*s,10*s,11*s);R(g,'#2b2730',x-6*s,y-62*s,12*s,2*s)}
    else{const weg=o.gut?(t-o.anT)*46*s*k:0,u=x+weg,v=y-30*s,h=o.gut?Math.abs(Math.sin(t*12))*2*s:0;R(g,'#4a4450',x-22*s,y-26*s,44*s,26*s);for(let i=0;i<3;i++)R(g,'#2b2730',x-22*s,y-26*s+i*9*s,44*s,1.5*s);
      E(g,'#f0a062',u,v-h,11*s,6*s);E(g,'#f0a062',u+k*9*s,v-6*s-h,5.5*s);P(g,'#f0a062',[u+k*6*s,v-10*s-h,u+k*7*s,v-16*s-h,u+k*10*s,v-11*s-h]);P(g,'#f0a062',[u+k*10*s,v-11*s-h,u+k*13*s,v-16*s-h,u+k*13*s,v-9*s-h]);L(g,'#f0a062',2.5*s,[u-k*10*s,v-h,u-k*16*s,v-8*s-h,u-k*14*s,v-14*s-h+Math.sin(t*4)*2*s]);E(g,'#0b0712',u+k*10*s,v-7*s-h,1.3*s);if(an>0&&!o.gut)glow(g,u,v,22*s*an,'#fbd28a',.5)}
    if(!o.fertig&&z<.85){const r=Math.max(5,10*s),yy=y-(o.a==='laterne'?92:58)*s;if(o.a==='katze'){E(g,'#0b0712',x,yy,r+2);E(g,'#67bfa6',x,yy,r);P(g,'#0b0712',[x+k*r*.6,yy,x-k*r*.3,yy-r*.55,x-k*r*.3,yy+r*.55])}else gesichtchen(g,miene(wer(0),'freundlich'),x,yy,r)}return}
  for(const s0 of o.a==='rohr'?[0]:o.s){const[x,y,s]=lage(z,s0);
    if(o.a==='schrott'&&!(o.gut&&z<-.05)){E(g,'#0b071288',x,y,24*s,5*s);for(let i=0;i<9;i++){const u=hash(o.i*9+i),v=hash(o.i*5+i+3),c=['#4a4450','#756c76','#7a4a3a','#5a2a5a','#b04e5e'][i%5];g.save();g.translate(x+(u-.5)*36*s,y-v*(o.hoch?46:20)*s-3*s);g.rotate(u*3);if(i%4===0)E(g,c,0,0,8*s);else R(g,c,-7*s,-4*s,14*s,8*s);if(i%4===0)E(g,'#170d22',0,0,3.6*s);g.restore()}}
    if(o.a==='rohr'){const w=(5+(1-z)**2.2*62)*1.75;R(g,lin(g,0,y-15*s,0,y,'#a79ca0','#756c76','#2b2730'),x-w,y-14*s,w*2,14*s);for(const k of[-.8,-.3,.3,.8])R(g,'#f0a062',x+k*w-3*s,y-16*s,6*s,18*s)}
    if(o.a==='keks'&&!o.gut){const yy=y-14*s+Math.sin(t*4+o.i)*2;glow(g,x,yy,22*s,'#fbd28a',.6);E(g,'#7a4a3a',x,yy,10*s);E(g,'#f0a062',x-s,yy-s,9*s);for(let i=0;i<5;i++)E(g,'#7a4a3a',x+(hash(i)-.5)*12*s,yy+(hash(i+3)-.5)*12*s,1.5*s)}
    if(o.a==='motte'&&!o.gut){const yy=y-24*s+Math.sin(t*9)*3*s,fl=Math.sin(t*22)*.5+.7;glow(g,x,yy,26*s,'#f0443c',.4);for(const k of[-1,1]){P(g,o.k>0?'#f0a062':'#a79ca0',[x,yy,x+k*30*s*fl,yy-18*s,x+k*25*s*fl,yy+4*s]);P(g,'#756c76',[x,yy+2*s,x+k*18*s*fl,yy+17*s,x+k*5*s,yy+9*s])}E(g,'#4a4450',x,yy,6*s,13*s);E(g,'#fff3cf',x,yy-4*s,7*s,6*s*(1-o.k*.7));E(g,'#b3202f',x,yy-4*s,3*s,3.6*s*(1-o.k*.7));}
    if(o.a==='hund'&&!o.gut){g.save();g.translate(x,y);g.scale(1.5*s*(o.angst?-1:1),1.5*s);hund(g,0,0,t);g.restore()}
    if((o.a==='motte'||o.a==='hund')&&!o.fertig&&z<.8)gesichtchen(g,miene(wer(0),o.a==='motte'?'boese':'freundlich'),x,y-(o.a==='motte'?58:50)*s,Math.max(5,10*s))}
}
/* Mina: Kapuze, dunkler Pony, warme Haut. Sie macht dieselben Mienen, ist aber kein Fernseher */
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
function minaBild(g,F,t){R(g,lin(g,0,0,0,60,'#3a1c48','#241333'),0,0,72,60);glow(g,36,30,38,'#f0a062',.35);P(g,lin(g,14,0,58,0,'#f0a062','#d9735a','#83395f'),[22,50,50,50,62,62,10,62]);R(g,'#fbd28a',35,52,2,9);minaKopf(g,36,29,23,F,t)}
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
/* ---------- Zweite Nacht: die Lampenallee ---------- */
const regnet=(g,t,n)=>{g.globalAlpha=.4;for(let i=0;i<n;i++){const y=(hash(i)*192+(ruhe?0:t)*(150+hash(i+2)*90))%192,x=(hash(i+5)*310-y*.18+256)%256;R(g,'#86a5d6',x|0,y|0,1,4)}g.globalAlpha=1};
const schneit=(g,t,n,c='#fff3cf')=>{for(let i=0;i<n;i++){const v=12+hash(i+2)*26,y=(hash(i)*200+t*v)%200,x=(hash(i+5)*270+Math.sin(t*.8+i)*9+t*6)%268-6,q=hash(i+9)>.75?2:1;R(g,i%4?c:'#b4e6c6',x|0,y|0,q,q)}};
/* Lampenkopf: Blechhaube, Linse, Klappe. auf 0 bis 1, bx: wohin sie schaut, rot: sie sucht gerade */
function lampKopf(g,x,y,s,auf,bx,rot){
  E(g,'#0b0712',x,y+2*s,9*s,8*s);if(auf>.05){E(g,rot?'#f0443c':'#fbd28a',x,y+2.5*s,7.4*s,6.6*s*auf);E(g,'#fff3cf',x,y+2.5*s,5.4*s,4.9*s*auf);E(g,rot?'#b3202f':'#d9735a',x+bx*2.4*s,y+3*s,2.8*s,3.2*s*auf);E(g,'#0b0712',x+bx*2.8*s,y+3*s,1.3*s,2*s*auf)}else L(g,'#756c76',Math.max(1,s),[x-6*s,y+3*s,x,y+5*s,x+6*s,y+3*s]);
  P(g,'#4a4450',[x-4*s,y-7*s,x+4*s,y-7*s,x+11*s,y,x-11*s,y]);R(g,'#a79ca0',x-11*s,y-s,22*s,Math.max(1,s))}
/* Ein Haus am Rand: zugezogene Vorhänge, hinter manchen brennt Licht */
function haus(g,u,y,s,k,i,t,auf){const w=54*s,h=(66+hash(i+k)*34)*s,x=k<0?u-w:u;R(g,['#0e2a33','#14444c','#1a1f45'][i%3],x,y-h,w,h+2);P(g,'#08161c',[x-3*s,y-h,x+w*.5,y-h-15*s,x+w+3*s,y-h]);R(g,'#08161c',k<0?x+w-7*s:x,y-h,7*s,h);
  for(let r=0;r<2;r++)for(let c=0;c<2;c++){const n=hash(i*5+r*3+c+k*7),a=x+(k<0?6:15)*s+c*18*s,b=y-h+(10+r*27)*s;R(g,n>.55||auf?'#fbd28a':'#08161c',a,b,13*s,17*s);if(!auf){R(g,n>.55?'#d9735a':'#3a1c48',a,b,5.5*s,17*s);R(g,n>.55?'#d9735a':'#3a1c48',a+7.5*s,b,5.5*s,17*s);if(n>.9&&Math.sin(t*.8+i)>.3)E(g,'#0b0712',a+6.5*s,b+9*s,2*s,2.6*s)}else E(g,'#241333',a+6.5*s,b+12*s,3*s,4*s)}}
function grundAllee(g,t,vor,gegend){
  const n=clamp(vor/121);himmel(g,...[['#08161c','#0e2a33','#14444c','#1f666a','#67bfa6'],['#0b0712','#1a1f45','#2c3a74','#83395f'],['#0b0712','#08161c','#0e2a33','#14444c']][gegend]);
  for(let i=0;i<15;i++){const x=i*18-8,h=8+hash(i+3)*22;R(g,['#0e2a33','#1a1f45','#08161c'][gegend],x,86-h,17,h+2);P(g,['#0e2a33','#1a1f45','#08161c'][gegend],[x-1,86-h,x+8.5,80-h,x+18,86-h]);if(hash(i+40)>.5)R(g,'#f0a062',x+4+hash(i)*8,86-h*.7,2,2)}
  // Am Ende der Allee hängt die Älteste und wird immer größer
  if(vor<118.5){const q=1+n*1.7,y=70-n*18;L(g,'#08161c',2.4*q,[128+15*q,88,128+15*q,y-12*q,128+4*q,y-15*q,128,y-7*q]);glow(g,128,y+3,20*q,gegend?'#f0443c':'#fbd28a',.5);lampKopf(g,128,y,q,1,Math.sin(t*.6)*.7,gegend>0)}
  R(g,lin(g,0,84,0,192,['#14444c','#1a1f45','#0e2a33'][gegend],'#08161c'),0,84,256,108);P(g,lin(g,0,84,0,192,['#4a4450','#2c3a74','#2b2730'][gegend],'#170d22'),[118,84,138,84,268,192,-12,192]);
  for(let i=0;i<18;i++){const z=((i/18-vor/VOR)%1+1)%1,[,y,s]=lage(z);for(let k=0;k<7;k++){const u=lage(z,(k-3+(i%2)*.5)*.52)[0];R(g,i%3===k%3?'#756c76':'#0b0712',u-5*s,y,10*s,Math.max(1,2*s))}}
  const an=imDunkeln();
  for(let i=13;i>=0;i--){const j=(i/14-vor/VOR/2)%1,z=(j+1)%1,nr=i+Math.ceil(vor/VOR/2-i/14)*14,[,y,s]=lage(z);if(z>.97)continue;
    for(const k of[-1,1]){const u=lage(z,k*2.05)[0];
      if(i%2===(k<0?0:1)){const a=u-k*17*s,b=y-88*s;if(an){const ziel=128+G.x*62;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.16*(1-z);P(g,'#f0443c',[a-4*s,b+4*s,a+4*s,b+4*s,ziel+34,186,ziel-34,186]);g.restore()}else{g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.13*(1-z*.6);P(g,'#fbd28a',[a-6*s,b+4*s,a+6*s,b+4*s,a+30*s,y,a-30*s,y]);g.restore()}
        L(g,'#08161c',3.4*s,[u,y,u,y-90*s,u-k*6*s,y-97*s,a,b-7*s]);lampKopf(g,a,b,s*1.15,1,an?clamp((128+G.x*62-a)/60,-1,1):Math.sin(t*.7+nr)*.8,an);if(z<.75)glow(g,a,b+3*s,22*s,an?'#f0443c':'#fbd28a',.55)}
      else if(gegend===1&&nr%4<2){const w=46*s,x=k<0?u-w-4*s:u+4*s;R(g,'#170d22',x,y-34*s,w,34*s);for(let q=0;q<5;q++)R(g,q%2?'#d8cdc6':'#b04e5e',x+q*w/5,y-46*s,w/5+.5,13*s);R(g,'#7a4a3a',x,y-15*s,w,4*s);for(let q=0;q<4;q++)E(g,['#f0a062','#9fd53a','#b04e5e'][(q+nr)%3],x+(7+q*10)*s,y-17*s,3.5*s)}
      else if(gegend===2&&nr%3){L(g,'#08161c',4*s,[u+k*16*s,y,u+k*18*s,y-44*s]);for(let q=0;q<6;q++)L(g,'#08161c',1.6*s,[u+k*18*s,y-(24+q*5)*s,u+(k*18+(q%2?15:-15))*s,y-(44+q*7)*s])}
      else haus(g,u+k*10*s,y,s*1.1,k,nr+(k>0?50:0),t)}}
  if(gegend<2)regnet(g,t,45)}
function lampenlicht(g,t,gegend){ // Sucht eine Lampe, wird es rundherum dunkel. Nur ihr Licht bleibt
  if(gang!==1){if(gegend===2)schneit(g,t,70);return}
  if(G.blitz>0&&!ruhe){g.globalAlpha=G.blitz*.5;R(g,'#f0443c',-8,-8,272,208);g.globalAlpha=1}
  const k=clamp(Math.min(1,(G.t-G.blindBis)*-2));G.nacht=(G.nacht||0)+((imDunkeln()?k:0)-(G.nacht||0))*.08;if(G.nacht>.02){g.globalAlpha=G.nacht*.42;R(g,'#0b0712',-8,-8,272,208);g.globalAlpha=1;const x=128+G.x*62;glow(g,x,160,62,'#f0443c',G.nacht*(.3+.06*Math.sin(t*3)))}}
/* ---------- Dritte Nacht: das letzte Gleis ---------- */
function birke(g,u,y,s,k,i){const x=u+k*8*s,h=(90+hash(i)*40)*s;R(g,'#d8cdc6',x-3*s,y-h,6*s,h);for(let q=0;q<6;q++)R(g,'#2b2730',x-3*s+(q%2?0:3*s),y-h*(.12+q*.15),3*s,2*s);for(let q=0;q<5;q++){const a=q%2?1:-1;L(g,'#756c76',1.2*s,[x,y-h*(.55+q*.09),x+a*16*s,y-h*(.7+q*.09)])}}
function grundGleis(g,t,vor,gegend){
  himmel(g,...[['#0b0712','#241333','#3a1c48','#83395f','#d9735a'],['#0b0712','#1a1f45','#2c3a74','#4b66a8'],['#1a1f45','#2c3a74','#4b66a8','#86a5d6','#d8cdc6']][gegend]);sterne(g,50,[50,90,24][gegend]);
  if(gegend===0){werk(g,87,23,'#3a1c48',.75);werk(g,89,61,'#170d22',.5);rauch(g,70,64,t,'#5a2a5a')}
  if(gegend===1){glow(g,58,28,46,'#fff3cf',.4);E(g,'#fff3cf',58,28,14);E(g,'#d8cdc6',53,24,3);E(g,'#d8cdc6',62,33,2.4);for(let i=0;i<4;i++){const x=(hash(i)*300+t*(2+i))%330-40;g.globalAlpha=.5;E(g,'#4b66a8',x,52+i*7,34,4);E(g,'#86a5d6',x+12,50+i*7,18,3);g.globalAlpha=1}}
  if(gegend===2){for(let i=0;i<40;i++){const x=i*7-6,h=10+hash(i+4)*16;P(g,i%2?'#2c3a74':'#1a1f45',[x-5,88,x,88-h,x+5,88])}const q=clamp((vor-88)/33);glow(g,128,80,8+26*q,'#fbd28a',.9);P(g,'#1a1f45',[120-8*q,86,120-8*q,80-6*q,128,76-10*q,136+8*q,80-6*q,136+8*q,86]);R(g,'#fbd28a',126-q,80-3*q,4+2*q,5+2*q)}
  R(g,lin(g,0,84,0,192,...[['#3a1c48','#170d22'],['#1a1f45','#0b0712'],['#a79ca0','#d8cdc6']][gegend]),0,84,256,108);
  if(gegend===1){for(let i=0;i<40;i++){const y=90+hash(i)*100,u=hash(i+50)*256,w=(3+hash(i+7)*12)*(y-70)/60;g.globalAlpha=ruhe?.4:.3+.3*Math.sin(t*1.3+i*2);R(g,i%6?'#4b66a8':'#fff3cf',u,y,w,1)}g.globalAlpha=1;P(g,'#170d22',[118,84,138,84,244,192,12,192])}
  else P(g,lin(g,0,84,0,192,...[['#4a4450','#2b2730'],[],['#d8cdc6','#fff3cf']][gegend]),[112,84,144,84,270,192,-14,192]);
  for(let i=0;i<20;i++){const z=((i/20-vor/VOR)%1+1)%1,[,y,s]=lage(z);for(const k of[-1,0,1]){const a=lage(z,k)[0];R(g,gegend===1?'#4a4450':'#7a4a3a',a-25*s,y,50*s,Math.max(1,5*s))}
    if(gegend===1&&i%2)for(const k of[-1,1]){const u=lage(z,k*1.62)[0];R(g,'#756c76',u-1.5*s,y-22*s,3*s,22*s);if(i%5===0)for(let q=0;q<4;q++)L(g,'#4a4450',2*s,[u,y,u+k*(4+q*5)*s,y+(10+q*18)*s])}}
  for(const k of[-1,0,1])for(const r of[-.27,.27]){const p=[];for(let z=1;z>=-.06;z-=.1)p.push(lage(z,k+r)[0],lage(z)[1]);L(g,'#0b0712',2.6,p);L(g,gegend===2?'#756c76':'#a79ca0',1.3,p)}
  if(gegend===1)for(const k of[-1,1]){L(g,'#756c76',1.6,[128+k*9,82,128+k*104,158,128+k*146,192])}
  for(let i=13;i>=0;i--){const z=((i/14-vor/VOR/2)%1+1)%1,nr=i+Math.ceil(vor/VOR/2-i/14)*14,[,y,s]=lage(z);if(z>.97||gegend===1)continue;
    for(const k of[-1,1]){const u=lage(z,k*2.15)[0],m=hash(nr*3+k);
      if(gegend===2){birke(g,u,y,s*(.8+m*.4),k,nr+k);E(g,'#fff3cf',u+k*8*s,y+1,15*s,4*s)}
      else if(m<.4){const c=['#6e1424','#1f666a','#7a4a3a'][(nr+2)%3],w=70*s,x=k<0?u-w:u;R(g,c,x,y-46*s,w,40*s);R(g,'#0b0712',x,y-48*s,w,3*s);for(let q=1;q<6;q++)R(g,'#170d22',x+q*w/6,y-45*s,1.4*s,38*s);R(g,'#0b0712',x+w*.36,y-43*s,w*.28,37*s);for(const q of[.2,.8])E(g,'#0b0712',x+w*q,y-4*s,6*s)}
      else if(m<.65){R(g,'#170d22',u-1.6*s,y-70*s,3.2*s,70*s);R(g,'#170d22',u-6*s,y-74*s,12*s,24*s);const r=nr%2;E(g,r?'#f0443c':'#4a4450',u,y-68*s,3.6*s);E(g,r?'#4a4450':'#9fd53a',u,y-57*s,3.6*s);if(z<.8)glow(g,u,y-(r?68:57)*s,18*s,r?'#f0443c':'#9fd53a',.5)}
      else{for(let q=0;q<5;q++)R(g,['#7a4a3a','#5a2a5a','#4a4450'][(q+nr)%3],u+k*(q%3)*13*s-8*s,y-(q<3?12:24)*s,15*s,11*s);R(g,'#fbd28a',u-k*2*s,y-9*s,3*s,2*s)}}}}
function draisine(g,x,y,t){ // Handhebelwagen: Der Hebel geht mit, wenn ihr pumpt
  P(g,'#4a4450',[x-42,y-9,x+44,y-9,x+41,y-2,x-39,y-2]);R(g,'#a79ca0',x-42,y-9,86,1.5);const w=(uhr-G.hebel<.35?Math.sin((uhr-G.hebel)*18):G.sp>.1&&!G.hoch?Math.sin(t*5)*.5:0)*7;R(g,'#756c76',x+5,y-24,3,16);L(g,'#f0a062',2.4,[x-7,y-25+w,x+20,y-25-w]);E(g,'#2b2730',x+6.5,y-25,2.6)}
/* Bahnwärter: Mantel, Mütze, Schnauzbart. Er lächelt erst am Ende */
function waerter(g,x,y,s,t,froh,winkt){
  const b=Math.sin(t*1.5)*.5*s;E(g,'#0b071288',x,y,15*s,3*s);P(g,lin(g,x-12*s,0,x+12*s,0,'#4b66a8','#2c3a74','#1a1f45'),[x-8*s,y-31*s+b,x+8*s,y-31*s+b,x+12*s,y,x-12*s,y]);for(let i=0;i<3;i++)E(g,'#fbd28a',x,y-(25-i*7)*s+b,1.2*s);
  const a=winkt?Math.sin(t*5)*5*s:0;L(g,'#2c3a74',4.5*s,winkt?[x+8*s,y-28*s+b,x+17*s,y-36*s,x+17*s+a,y-48*s]:[x+8*s,y-28*s+b,x+12*s,y-18*s,x+5*s,y-13*s]);if(winkt)E(g,'#f2bd8f',x+17*s+a,y-50*s,2.8*s);L(g,'#2c3a74',4.5*s,[x-8*s,y-28*s+b,x-12*s,y-18*s,x-3*s,y-13*s]);if(!winkt)E(g,'#f2bd8f',x+1*s,y-13*s,3*s);
  const Y=y-39*s+b;E(g,'#f2bd8f',x,Y,9*s,9.5*s);if(froh>.5)for(const k of[-1,1])E(g,'#e88a6a',x+k*5.6*s,Y+2*s,2.2*s,1.5*s);for(const k of[-1,1])froh>.3?L(g,'#241333',Math.max(1,1.1*s),[x+k*2*s,Y-.5*s,x+k*3.6*s,Y-2*s,x+k*5.2*s,Y-.5*s]):(E(g,'#241333',x+k*3.5*s,Y-s,1.1*s,1.4*s),L(g,'#756c76',Math.max(1,s),[x+k*1.6*s,Y-4.4*s,x+k*5.6*s,Y-3*s]));
  P(g,'#d8cdc6',[x-7*s,Y+(5.5-froh*2.4)*s,x,Y+2.4*s,x+7*s,Y+(5.5-froh*2.4)*s,x+4*s,Y+6*s,x,Y+4.6*s,x-4*s,Y+6*s]);if(froh>.3)L(g,'#83395f',Math.max(1,1.2*s),[x-3*s,Y+6.4*s,x,Y+7.6*s,x+3*s,Y+6.4*s]);
  P(g,'#1a1f45',[x-9*s,Y-5*s,x-9.5*s,Y-11*s,x+9.5*s,Y-11*s,x+9*s,Y-5*s]);R(g,'#b3202f',x-9*s,Y-7.5*s,18*s,2*s);P(g,'#0b0712',[x-9*s,Y-5.5*s,x+9*s,Y-5.5*s,x+7*s,Y-3.4*s,x-7*s,Y-3.4*s]);E(g,'#fbd28a',x,Y-9*s,1.5*s)}
/* ---------- Was auf den neuen Strecken steht ---------- */
function neuesDing(g,o,z,t){
  if(o.a==='blind')return true;
  if(o.a==='loch'){const v=Math.max(-.08,z-.075),a=lage(z,-1.55),b=lage(z,1.55),c=lage(v,1.55),d=lage(v,-1.55);P(g,G.t<88?'#0b0712':'#2c3a74',[a[0],a[1],b[0],b[1],c[0],c[1],d[0],d[1]]);for(const k of[-1,0,1])for(const r of[-.27,.27]){const[u,v,s]=lage(z,k+r);L(g,'#f0a062',Math.max(1,2.4*s),[u,v-1,u+r*14*s,v-9*s])}for(const k of[-1,1]){const[u,v,s]=lage(z,k*1.65);R(g,'#170d22',u-1.5*s,v-30*s,3*s,30*s);E(g,'#f0443c',u,v-32*s,4.4*s);glow(g,u,v-32*s,16*s,'#f0443c',.6)}return true}
  if(o.a==='rampe'){const[x,y,s]=lage(z),w=(5+(1-z)**2.2*62)*1.7;P(g,'#7a4a3a',[x-w,y,x+w,y,x+w*.9,y-22*s,x-w*.9,y-22*s]);R(g,'#f0a062',x-w*.9,y-23*s,w*1.8,2.4*s);for(let i=-2;i<3;i++)P(g,'#fbd28a',[x+i*w*.36-7*s,y-5*s,x+i*w*.36,y-16*s,x+i*w*.36+7*s,y-5*s,x+i*w*.36,y-10*s]);return true}
  if(o.a==='koffer'){if(o.gut)return true;const[x,y,s]=lage(z),h=Math.sin(t*3+o.i)*3*s,q=o.k*.5;E(g,'#0b071288',x,y,20*s,4*s);glow(g,x,y-22*s,40*s,'#fbd28a',.25+q);const Y=y-20*s+h;R(g,'#3a1c48',x-7*s,Y-20*s,14*s,2.5*s);R(g,'#3a1c48',x-7*s,Y-20*s,2.5*s,6*s);R(g,'#3a1c48',x+4.5*s,Y-20*s,2.5*s,6*s);R(g,lin(g,x-22*s,0,x+22*s,0,'#d9735a','#7a4a3a'),x-22*s,Y-15*s,44*s,28*s);R(g,'#3a1c48',x-22*s,Y-15*s,44*s,2*s);for(const k of[-14,11])R(g,'#fbd28a',x+k*s,Y-15*s,3*s,28*s);
    const r=8*s;E(g,'#fff3cf',x,Y-1*s,r);if(G.zus[0]&&G.zus[1])gesichtchen(g,o.w,x,Y-s,r);else if(s>.25){for(const[a,b,c,d]of[[-2.6,-5,5.2,1.8],[2,-4,1.8,4],[-.4,-1,3.4,1.8],[-.9,0,1.8,2.4],[-.9,3.4,1.8,1.8]])R(g,'#5a2a5a',x+a*s,Y-s+b*s,c*s,d*s)}return true}
  if(o.a==='schrott'&&gang){if(o.gut&&z<-.05)return true;for(const k of o.s){const[x,y,s]=lage(z,k);E(g,'#0b071288',x,y,24*s,5*s);
      if(gang===2){const c=G.t>=88?'#4b66a8':'#4a4450';for(const q of[-1,1])P(g,c,[x+q*17*s,y,x+q*20*s,y,x+q*15*s,y-27*s,x+q*11*s,y-27*s]);R(g,'#7a4a3a',x-22*s,y-28*s,44*s,11*s);for(let i=0;i<5;i++)R(g,i%2?'#d8cdc6':'#b3202f',x+(-22+i*8.8)*s,y-28*s,8.8*s+.5,11*s);E(g,'#f0443c',x,y-33*s,4*s);glow(g,x,y-33*s,15*s,'#f0443c',.5)}
      else{const h=o.hoch?34:22;for(const q of[-11,11]){R(g,q<0?'#35908a':'#83395f',x+(q-9)*s,y-h*s,18*s,h*s);R(g,'#170d22',x+(q-9)*s,y-h*.55*s,18*s,1.6*s);R(g,'#a79ca0',x+(q-10.5)*s,y-(h+3)*s,21*s,4*s);R(g,'#756c76',x+(q-3)*s,y-(h+6)*s,6*s,3*s)}}}return true}
  return false}
function neueStation(g,o,x,y,s,z,t){
  if(o.a==='argus'||o.a==='lampe'){const q=1-z,r=mix(9,44,clamp(q)**1.5),yy=mix(58,74,q),v=o.blick??0,lidA=o.a==='lampe'?(o.gut?0:1-Math.min(1,o.k)):1-(o.runde/4+(o.k*.25)),bx=o.a==='argus'?(z<.7?(v?.85:-.85):0):0;
    if(o.a==='argus'&&z<.6&&!o.gut){const zx=128+G.x*62+(v?26:-15);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.3;P(g,'#f0443c',[128-r*.4,yy+r*.3,128+r*.4,yy+r*.3,zx+20,160,zx-20,160]);g.restore();glow(g,zx,146,24,'#f0443c',.7)}
    L(g,'#08161c',5+r*.12,[128+r*1.7,140,128+r*1.7,yy-r*1.1,128+r,yy-r*1.55,128,yy-r]);E(g,'#170d22',128,yy,r*1.12);Bilder.T.augeGross(g,128,yy,r,{bx,by:.25,lid:clamp(lidA,0,1),t,iris:o.a==='argus'?['#fbd28a','#f0443c','#6e1424','#241333']:['#fff3cf','#fbd28a','#d9735a','#6e1424']});P(g,lin(g,128-r,0,128+r,0,'#a79ca0','#4a4450','#170d22'),[128-r*.42,yy-r*1.3,128+r*.42,yy-r*1.3,128+r*1.25,yy-r*.55,128-r*1.25,yy-r*.55]);R(g,'#d8cdc6',128-r*1.25,yy-r*.58,r*2.5,1.5)}
  if(o.a==='pumpe'){const h=(1-o.runde/o.n*.75)*26*s,w=116*s;P(g,G.t>70?'#a79ca0':'#3a1c48',[x-w,y+2,x-w*.7,y-h,x+w*.7,y-h,x+w,y+2]);for(const k of[-.3,.3])L(g,'#a79ca0',1.5,[x+k*60*s,y+2,x+k*40*s,y-h]);for(let i=0;i<o.n;i++)E(g,i<o.runde?'#fbd28a':'#0b0712',x+(i-(o.n-1)/2)*13*s,y-h-13*s,4.6*s);if(z<.5){const v=o.runde%2;gesichtchen(g,miene(v,'staunen'),x+(v?34:-34)*s,y-h-38*s,13*s)}}
  if(o.a==='lok'){const weg=o.gut?(uhr-(o.weg??=uhr)):0,q=s*(.72+(o.nah||0)*.4)*(1/(1+weg*.9)),Y=y-weg*8;if(weg>4)return;glow(g,x,Y-46*q,90*q,'#fff3cf',o.gut?.25:.8);for(let i=0;i<5;i++){const k=(t*.5+i/5)%1;g.globalAlpha=(1-k)*.5;E(g,'#756c76',x+(hash(i)-.5)*30*q,Y-(92+k*40)*q,(8+k*18)*q);g.globalAlpha=1}
    R(g,'#170d22',x-9*q,Y-96*q,18*q,24*q);R(g,'#4a4450',x-12*q,Y-98*q,24*q,5*q);E(g,'#170d22',x,Y-46*q,40*q,38*q);E(g,'#4a4450',x,Y-46*q,35*q,33*q);E(g,'#2b2730',x,Y-46*q,31*q,29*q);for(let i=0;i<12;i++)E(g,'#a79ca0',x+Math.cos(i/12*6.28)*33*q,Y-46*q+Math.sin(i/12*6.28)*31*q,1.7*q);
    E(g,'#f0443c',x,Y-52*q,15*q);E(g,'#fff3cf',x,Y-52*q,12*q,o.gut?3*q:12*q);if(!o.gut)E(g,'#fbd28a',x,Y-52*q,6*q);R(g,'#6e1424',x-42*q,Y-18*q,84*q,9*q);for(const k of[-1,1]){E(g,'#a79ca0',x+k*28*q,Y-14*q,6*q);E(g,'#f0a062',x+k*30*q,Y-27*q,4*q)}P(g,'#4a4450',[x-38*q,Y-9*q,x+38*q,Y-9*q,x+26*q,Y+2*q,x-26*q,Y+2*q]);
    if(!o.gut&&z<.6){for(let i=0;i<3;i++)E(g,i<o.runde?'#fbd28a':'#0b0712',x+(i-1)*13*q,Y-29*q,4*q)}}
  if(o.a==='steig'){R(g,'#4a4450',x-96*s,y-15*s,192*s,17*s);R(g,'#fff3cf',x-96*s,y-17*s,192*s,3*s);R(g,'#1a1f45',x+34*s,y-92*s,3.5*s,76*s);glow(g,x+35*s,y-92*s,60*s,'#fbd28a',.8);P(g,'#756c76',[x+27*s,y-91*s,x+44*s,y-91*s,x+39*s,y-98*s,x+32*s,y-98*s]);E(g,'#fff3cf',x+35.5*s,y-89*s,5*s,3*s);
    R(g,'#1a1f45',x-84*s,y-70*s,40*s,17*s);R(g,'#d8cdc6',x-82*s,y-68*s,36*s,13*s);R(g,'#1a1f45',x-65*s,y-53*s,3*s,38*s);for(let i=0;i<3;i++)R(g,'#1a1f45',x+(-72+i*7)*s,y-65*s,3*s,7*s);R(g,'#7a4a3a',x-30*s,y-27*s,60*s,4*s);for(const k of[-26,23])R(g,'#2b2730',x+k*s,y-24*s,3*s,9*s);waerter(g,x,y-15*s,1.25*s,t,o.gut?1:Math.min(1,o.k))}}
/* Die Schnur zwischen beiden: Sie leuchtet, je länger die Kette ist. Ein Funke läuft zu dem, der als Nächstes dran ist */
function schnur(g,[a,b],[c,d],t){
  const k=clamp(G.kette/14),m=[(a+c)/2,Math.min(b,d)-9+(1-k)*7];if(G.kette>1){const p=[];for(let i=0;i<=10;i++){const q=i/10;p.push((1-q)**2*a+2*q*(1-q)*m[0]+q*q*c,(1-q)**2*b+2*q*(1-q)*m[1]+q*q*d+(ruhe?0:Math.sin(t*9+i*2)*k))}g.globalAlpha=.35+.65*k;L(g,k>.95?'#fff3cf':k>.5?'#fbd28a':'#67bfa6',1+k,p);g.globalAlpha=1}
  for(const p of G.pulse){const q=p.von?1-p.k:p.k,x=(1-q)**2*a+2*q*(1-q)*m[0]+q*q*c,y=(1-q)**2*b+2*q*(1-q)*m[1]+q*q*d;E(g,'#fff3cf',x,y,2);glow(g,x,y,9,'#fbd28a',.8)}}
/* ---------- Enden ---------- */
function schlussSterne(g,m,t){ // Die Lampen sind aus. Zum ersten Mal sieht man, was darüber war
  himmel(g,'#0b0712','#1a1f45','#2c3a74','#4b66a8');for(let i=0;i<46;i++){const a=i/46,x=a*300-20+hash(i)*16,y=14+a*62+hash(i+4)*26;g.globalAlpha=.16;E(g,i%3?'#4b66a8':'#83395f',x,y,20,8);g.globalAlpha=1}
  for(let i=0;i<190;i++)if(m>.2+hash(i+3)*3.4){const f=Math.sin(t*(1+hash(i)*3)+i);R(g,i%5?'#fff3cf':'#b4e6c6',hash(i+9)*256|0,hash(i+50)*128|0,i%11||f<0?1:2,i%11||f<0?1:2)}
  const q=(m-2.5)%5;if(q>0&&q<.6&&!ruhe)L(g,'#fff3cf',1.5,[210-q*130,18+q*60,222-q*130,12+q*60]);
  for(let i=0;i<8;i++){const x=i*36-12,h=22+hash(i+3)*26;R(g,'#170d22',x,146-h,34,h+4);P(g,'#170d22',[x-2,147-h,x+17,136-h,x+36,147-h]);for(let k=0;k<4;k++)if(m>1.4+hash(i*4+k)*4){R(g,'#fbd28a',x+6+(k%2)*13,152-h+(k>>1)*13,7,8);E(g,'#241333',x+9.5+(k%2)*13,158-h+(k>>1)*13,2,2.6)}}
  R(g,lin(g,0,142,0,192,'#1a1f45','#0b0712'),0,146,256,46);L(g,'#0b0712',5,[226,186,226,82,218,66,200,62,188,70]);lampKopf(g,188,78,1.7,0,0,false);
  const F=i=>({...f(i),staunen:.8,steer:0,lidL:0,lidR:0,boese:0});P(g,'#7a4a3a',[76,160,126,160,122,174,80,174]);R(g,'#b04e5e',76,160,50,2);for(const k of[86,116]){E(g,'#0b0712',k,176,7);E(g,'#756c76',k,176,2.6)}selbst(g,78,116,46,43,F(0),t);P(g,lin(g,134,0,168,0,'#f0a062','#d9735a','#83395f'),[142,152,158,152,166,180,134,180]);minaKopf(g,150,140,16,F(1),t);glow(g,118,140,60,'#86a5d6',.18)}
function schlussGleis(g,m,t){ // Ihr fahrt wieder, er winkt. Das Licht am Bahnsteig bleibt an
  himmel(g,'#1a1f45','#2c3a74','#4b66a8','#86a5d6');for(let i=0;i<40;i++){const x=i*7-6,h=24+hash(i+4)*30;P(g,i%2?'#2c3a74':'#1a1f45',[x-6,136,x,136-h,x+6,136])}
  R(g,lin(g,0,132,0,192,'#a79ca0','#fff3cf'),0,134,256,58);R(g,'#4a4450',0,146,160,14);R(g,'#fff3cf',0,143,160,5);glow(g,96,78,80,'#fbd28a',.8);R(g,'#1a1f45',95,80,4,64);P(g,'#756c76',[85,80,109,80,103,70,91,70]);E(g,'#fff3cf',97,82,8,4);
  R(g,'#1a1f45',14,92,46,20);R(g,'#d8cdc6',16,94,42,16);for(let i=0;i<3;i++)R(g,'#1a1f45',29+i*7,98,3,8);R(g,'#1a1f45',36,112,3,32);R(g,'#7a4a3a',18,134,44,4);for(const k of[21,56])R(g,'#2b2730',k,138,3,7);
  waerter(g,76,144,1.15,t,1,m>1.2);const x=150+m*9,y=178;for(const k of[0,8])R(g,'#4a4450',0,180+k,256,1.5);for(let i=0;i<18;i++)R(g,'#7a4a3a',i*15,181,8,7);
  g.save();g.translate(x,y);g.scale(.85,.85);g.translate(-x,-y);draisine(g,x,y,t);for(const k of[-28,2,32]){E(g,'#0b0712',x+k,y+1,6);E(g,'#756c76',x+k,y+1,2.4)}const F=i=>({...f(i),freundlich:.9,boese:0,staunen:0,lidL:0,lidR:0,steer:-.5});selbst(g,x-34,y-48,38,36,F(0),t);P(g,lin(g,x+12,0,x+40,0,'#f0a062','#d9735a','#83395f'),[x+19,y-20,x+33,y-20,x+39,y+3,x+13,y+3]);minaKopf(g,x+26,y-29,14,F(1),t);const a=Math.sin(t*6)*4;L(g,'#d9735a',4,[x+33,y-16,x+43,y-26,x+43+a,y-38]);g.restore();schneit(g,t,70)}
/* ---------- Unter den Gesichtern: die Schnur zwischen beiden und der Fahrplan ---------- */
const gb=$('band').querySelector('canvas').getContext('2d',{willReadFrequently:true});let bandTakt=0;
const ZEICHEN={tor:'#83395f',echo:'#67bfa6',dunkel:'#fff3cf',lampe:'#fff3cf',blick:'#f0443c',kuh:'#d8cdc6',auge:'#f0443c',argus:'#f0443c',pumpe:'#f0a062',lok:'#756c76',steig:'#fbd28a'};
function bandBild(){
  const e=$('band'),c=gb.canvas;if(bandTakt++%2||!e.clientHeight||getComputedStyle(e).display==='none')return;const W=Math.max(120,Math.min(260,e.clientWidth/1.5|0)),H=Math.max(40,Math.min(200,e.clientHeight/1.5|0));if(c.width!==W||c.height!==H){c.width=W;c.height=H}
  const g=gb,t=uhr,l=W*.25,r=W*.75,k=clamp(G.kette/14),my=Math.min(H*.58,H-26);R(g,lin(g,0,0,0,H,'#170d22','#241333'),0,0,W,H);glow(g,W/2,my*.6,40+k*40,G.handT&&t-G.handT<1.2?'#fff3cf':'#f0a062',.08+k*.4);
  if(hz||du){const n=e.querySelector('b');if(n.textContent)n.textContent='';n.classList.remove('voll');return du?duBand(g,W,H):herzBand(g,W,H)}
  // zwei Stecker, eine Schnur
  for(const[x,cc]of[[l,'#67bfa6'],[r,'#f0a062']]){R(g,'#0b0712',x-7,0,14,9);R(g,cc,x-5,0,10,7);R(g,'#fff3cf',x-3,7,2,4);R(g,'#fff3cf',x+1,7,2,4)}
  const q=u=>[mix(l,r,u),10+Math.sin(u*Math.PI)*(my-10)*(1-k*.25)+(ruhe?0:Math.sin(t*10+u*14)*k*1.6)],p=[];for(let i=0;i<=16;i++)p.push(...q(i/16));L(g,'#0b0712',5,p);L(g,k>.95?'#fff3cf':k>.5?'#fbd28a':k>.1?'#f0a062':'#5a2a5a',2.4,p);for(const u of G.pulse){const[x,y]=q(u.von?1-u.k:u.k);glow(g,x,y,14,'#fff3cf',.9);E(g,'#fff3cf',x,y,3)}
  // Fahrplan: wo wir sind, was noch kommt, wo es hingeht
  const a=14,b=W-20,y=H-(H<70?8:15),lang=G.obj.at(-1).t,X=s=>mix(a,b,clamp(s/lang));if(H>=50){L(g,'#5a2a5a',2,[a,y,b,y]);L(g,'#fbd28a',2,[a,y,X(G.t),y]);for(const o of G.obj)if(ZUS[o.a]&&!o.ende){const x=X(o.t);E(g,'#0b0712',x,y,4);E(g,o.fertig?'#fbd28a':ZEICHEN[o.a],x,y,2.6)}else if(o.a==='tausch'||o.a==='rampe')P(g,'#67bfa6',[X(o.t)-3,y-3,X(o.t)+3,y,X(o.t)-3,y+3]);
    if(gang===0){E(g,'#fff3cf',b+6,y-3,8,5);E(g,'#b3202f',b+6,y-3,3.4);E(g,'#0b0712',b+6,y-3,1.4)}else if(gang===1)lampKopf(g,b+6,y-6,.8,1,0,false);else{R(g,'#1a1f45',b-1,y-10,14,12);P(g,'#4b66a8',[b-4,y-10,b+6,y-17,b+16,y-10]);R(g,'#fbd28a',b+4,y-6,4,8)}
    const x=X(G.t),h=G.hoch*6+(G.sp>.1?Math.abs(Math.sin(t*9)):0);R(g,'#7a4a3a',x-7,y-7-h,14,4);R(g,'#67bfa6',x-6,y-14-h,6,7);E(g,'#f0a062',x+4,y-10-h,3,3.6);for(const s of[-4,4])E(g,'#756c76',x+s,y-2-h,2)}
  Bilder.raster(g,W,H);const z=G.kette>1?Ü('Kette: {0}',G.kette):'',n=e.querySelector('b');if(n.textContent!==z)n.textContent=z;n.classList.toggle('voll',!!(G.handT&&t-G.handT<1.4))}
let schmal=false;
function male(ctx){
  const g=ctx,t=uhr,vor=G.t;g.save();if(schmal)g.translate(-G.x*12,0); // im Hochformat fehlen dem Bild die Seiten: Der Blick geht ein Stück mit, damit am Rand kein Gesicht abgeschnitten wird
  if(G.wackel>0&&!ruhe)g.translate(Math.sin(t*60)*G.wackel*5,Math.cos(t*47)*G.wackel*3);
  const gegend=BAHN().grenzen.filter(x=>vor>=x).length;{const male=[grund,grundAllee,grundGleis][gang];male(g,t,vor,gegend);if(titelbild?.tief&&titelbild.isConnected&&!$('karte').hidden){g.save();g.translate(0,titelbild.tief);male(g,t,vor,gegend);g.restore()}} // auf der Startkarte tiefer, damit der Schriftzug das Auge nicht verdeckt

  for(const o of G.obj.filter(o=>G.t<o.t+.25&&o.t-G.t<VOR).sort((a,b)=>b.t-a.t)){if(o.ruf)g.globalAlpha=clamp((.3-tiefe(o))*9);ding(g,o);g.globalAlpha=1} // beim ersten Zuruf taucht der Schrott erst spät aus dem Nebel auf
  // Ein Hund an Bord zeigt mit Pfotenspuren, wo frei ist
  if(G.freund>0){const o=naechstes(o=>(o.a==='schrott'||o.a==='mauer'&&o.offen)&&o.t-G.t<VOR);if(o&&!o.ruf)for(const k of[-1,0,1])if(!o.s.includes(k))for(let i=0;i<7;i++){const[u,v,q]=lage(clamp((o.t-G.t)/VOR,0,1)*(i+.5)/7,k);g.globalAlpha=Math.min(1,G.freund)*.85;const d=(i%2?5:-5)*q;E(g,'#fbd28a',u+d,v,5*q,3.4*q);for(const m of[-1,0,1])E(g,'#fbd28a',u+d+m*4*q,v-(m?4:5.2)*q,1.7*q);g.globalAlpha=1}}
  // Eine durchgelassene Motte flattert Mina vor der Nase herum
  if(G.blind>0){const a=Math.min(1,G.blind*2);g.globalAlpha=a*.55;R(g,'#0b0712',-8,78,272,122);g.globalAlpha=a;for(let i=0;i<5;i++){const u=128+Math.sin(t*(1.3+i*.3)+i*2.1)*88,v=112+Math.cos(t*(1.7+i*.2)+i)*24,fl=ruhe?1:Math.sin(t*20+i)*.4+.8,q=1+hash(i)*.6;for(const k of[-1,1])P(g,i%2?'#756c76':'#a79ca0',[u,v,u+k*24*q*fl,v-15*q,u+k*20*q*fl,v+5*q,u+k*5*q,v+9*q]);E(g,'#4a4450',u,v,4*q,9*q)}g.globalAlpha=1}
  if(gang)lampenlicht(g,t,gegend);
  if(G.nebel>0){const a=Math.min(1,G.nebel,G.nebelT=Math.min(1,(G.nebelT||0)+.03));for(let i=0;i<16;i++){const u=((hash(i)*340+t*(6+hash(i+3)*10))%340)-42,v=84+(i%4)*17+hash(i+8)*8;g.globalAlpha=a*.42;E(g,i%3?'#8d8aa6':'#b9b4c8',u,v,46+hash(i+5)*26,13)}g.globalAlpha=1}else G.nebelT=0;
  // Mina und der Fernseher im Bollerwagen, mit den echten Gesichtern
  const x=128+G.x*62,hh=G.hoch*34,y=178-hh+(G.sp>.1?Math.abs(Math.sin(t*9))*1.2:0),T=allein||!Z.P[0].da?f(0):f(0);
  E(g,'#0b071299',x,182,40-G.hoch*8,6);if(G.freund>0){g.save();g.translate(x+(G.x>0?-52:52),182);g.scale(1.3,1.3);hund(g,0,0,t);g.restore()}
  if(G.strahl>0&&G.auf){const[u,v]=ZUS[G.auf.a]?[128,G.auf.a==='auge'?82:G.auf.a==='argus'?78:96]:ort(G.auf);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=G.strahl*(ruhe?.4:.8);const st=(a,b)=>P(g,G.farbe,[a-3,b,a+3,b,u+1,v,u-1,v]);const A=wer(0),b=ZUS[G.auf.a]||G.auf.a==='koffer';if(b||!A){st(x-20,y-34);st(x-8,y-34)}if(b||A){st(x+21,y-30);st(x+31,y-30)}g.restore();glow(g,u,v,26,G.farbe,.7)}
  if(BAHN().mit)draisine(g,x,y,t);else{P(g,'#7a4a3a',[x-36,y-12,x+6,y-12,x+3,y,x-33,y]);R(g,'#b04e5e',x-36,y-12,42,2)}for(const k of BAHN().mit?[-28,2,32]:[-28,-2]){E(g,'#0b0712',x+k,y+1,6);E(g,'#756c76',x+k,y+1,2.4)}
  selbst(g,x-34,y-48,38,36,T,t);
  P(g,lin(g,x+12,0,x+40,0,'#f0a062','#d9735a','#83395f'),[x+19,y-20,x+33,y-20,x+39,y+3,x+13,y+3]);L(g,'#d9735a',5,[x+18,y-15,x+5,y-10]);minaKopf(g,x+26,y-29,14,f(1),t);schnur(g,[x-12,y-50],[x+27,y-44],t);
  // Mit Tasten und allein: Worauf der Fernseher zeigt, leuchtet über seiner Antenne
  {const o=naechstes(o=>o.ruf),k=o&&G.nebel>.2&&!fluestert()&&uhr-(G.rufT??-9)>.8?recht(0):0;if(k){const u=x-15,v=y-74;glow(g,u,v,26,'#67bfa6',.7);E(g,'#0b0712',u,v,13);E(g,'#67bfa6',u,v,11);P(g,'#0b0712',[u+k*7,v,u-k*3,v-7,u-k*3,v+7])}}
  for(const q of G.funken){g.fillStyle=q.c;g.fillRect(q.x|0,q.y|0,2,2)}
  {const d=Math.min(...BAHN().grenzen.map(x=>Math.abs(vor-x))),z=G.naeh?.[0],dun=(z?.a==='dunkel'||z?.a==='lampe')&&z.t-G.t<2.4?.35+Math.min(1,z.k)*.5:0,a=Math.max(d<.7?1-d/.7:0,dun);if(a>0){g.globalAlpha=a;R(g,'#0b0712',-8,-8,272,208);g.globalAlpha=1}}
  g.restore();
  const m=G.ziel?uhr-G.zielT:0;if(m>1.2&&gang){(gang===1?schlussSterne:schlussGleis)(g,m-1.2,uhr);Bilder.raster(g,256,192)}else if(m>1.2)Bilder.male(g,'morgen',uhr,{hp:1,hit:0,talk:0,steer:0,an:1,mina:1,F:f(0),ruhe});
  if(m>0){const a=clamp(m<1.2?m/1.2:1-(m-1.2)/2.2);if(a>0){g.globalAlpha=a;R(g,gang?'#0b0712':'#fff3cf',0,0,256,192);g.globalAlpha=1}} // langsam in den Morgen
  if(m<=1.2)Bilder.raster(g,256,192);
}
/* ---------- Anzeige ---------- */
const g0=$('szene').getContext('2d',{willReadFrequently:true}),gk=[0,1].map(i=>$('w'+i).querySelector('canvas').getContext('2d',{willReadFrequently:true})),setze=(e,t)=>{t=Ü(t);if(e.textContent!==t)e.textContent=t};
const zeigHin=k=>k<0?'Zeig nach links!':'Zeig nach rechts!';
/* Die Ansage bei einem Gesicht. Ihr Platz wächst nie, lange Texte werden kleiner, bis sie hineinpassen */
const passt=e=>{for(let k=10;k>5;k--){e.style.setProperty('--k',k/10);if(e.scrollHeight<=e.clientHeight+1)break}},sage=(i,t)=>{const e=$('w'+i).querySelector('p');t=Ü(t);if(e.textContent!==t){e.textContent=t;passt(e)}};addEventListener('resize',()=>document.querySelectorAll('.wer p').forEach(passt));
function anzeige(){
  gk.forEach((g,i)=>{if(i&&Z.P[1].da)minaBild(g,zart(1),uhr);else Bilder.gesicht(g,72,60,zart(i),uhr,Z.P[i].da?100:0,!Z.P[i].da);Bilder.raster(g,72,60)});if(!G)return;if(du)return duAnzeige();if(hz)return herzAnzeige();
  const z=naechstes(o=>ZUS[o.a]&&o.t-G.t<2.4),v=sagtAn()?.7:0,a=naechstes(o=>boeses(o)||(o.a==='hund'||o.a==='motte')&&o.t-G.t<2.7+v),b=naechstes(o=>(o.a==='schrott'||HOPP[o.a]||o.a==='keks')&&o.t-G.t<(HOPP[o.a]?2.8:o.blind||o.ruf?3.3:2.4+v)||o.a==='mauer'&&o.t-G.t<3.2); // wer ansagen muss, sieht es etwas früher
  const A=wer(0),kiLenkt=allein&&!G.tausch,kiGuckt=allein&&G.tausch;let hz2='',T=null,tg='Freie Fahrt',hand=Z.modus!=='kamera',tl=kiLenkt?'Ich lenke!':hand?'Links und rechts lenkt':'Kopf drehen lenkt',ag=false,al=false,ruf='',rede='';
  if(z){ag=al=true;const m=[0,1].map(i=>z.w?NAME[miene(i,z.w)]:'');
    if(z.a==='argus'){const v=z.blick??0;T=[0,1].map(i=>i===v?'Sie sieht dich! Augen zu!':miene(i,'boese')==='boese'?'Böse gucken!':NAME[miene(i,'boese')]);ruf='Wen sie anguckt, der macht die Augen zu. Der andere guckt böse!'}
    else if(z.a==='pumpe'){const v=z.runde%2;T=[0,1].map(i=>i===v?(miene(i,'staunen')==='staunen'?'Brauen hoch!':NAME[miene(i,'staunen')]):'Und locker lassen.');ruf=allein?'Bergauf! Abwechselnd mit Mina die Brauen hoch!':'Bergauf! Abwechselnd die Brauen hoch!'}
    else if(z.a==='lok'){T=zuruf(z.wl[z.runde],z.runde%2,z);ruf='Eine Lok! Beide dieselbe Miene!'}
    else if(z.a==='steig'){tg=m[A];tl=m[1-A];ruf='Er weiß nicht mehr, wie das geht. Zeigt es ihm.'}
    else if(z.a==='lampe'){ruf='Zeigt ihr, wie man die Augen zumacht. Zählt laut bis drei!';tg=tl='Augen zu'}
    else if(z.a==='blick'){ruf=allein?'Schau zu Mina!':'Guckt euch an!';if(hand){const x=['Drück „Rechts“!',allein?'Ich schau zu dir!':'Drück „Links“!'];tg=x[A];tl=x[1-A]}else tg=tl='Kopf zum anderen'}
    else if(z.a==='dunkel'){ruf=allein?'Augen zu und laut bis drei zählen!':'Augen zu und zusammen laut bis drei zählen!';tg=tl='Augen zu'}
    else if(z.a==='echo'){const v=z.runde%2;ruf=allein?(v?'Mach nach, was Mina macht!':'Mach etwas vor, Mina macht es nach!'):v?'Mina macht vor, der Fernseher macht nach!':'Der Fernseher macht vor, Mina macht nach!';const x=['Mach etwas vor!','Mach es nach!'];tg=x[v^A];tl=x[v^A^1];if(z.wart>1&&!z.zeigt&&MIENEN.some(m=>f(v)[m]>.6))ruf='Eine andere Miene!'}
    else{ruf=z.a==='auge'&&z.w==='freundlich'?'Und jetzt lieb. Es hat doch nur Angst.':m[0]===m[1]||allein?Ü(allein?'Zusammen mit Mina: {0}!':'Beide: {0}!',Ü(m[0])):'Zusammen!';tg=m[A];tl=m[1-A]}}
  else if(BAHN().mit){const g=gleisText(b);T=g.T;ag=g.an[0];al=g.an[1];ruf=g.ruf;if(!ruf)rede=G.rede.findLast?.(([t])=>G.t>=t&&G.t<t+3.4)?.[1]||''}
  else{if(a){ag=true;const w=a.a==='hund'?'freundlich':'boese',m=miene(A,w);tg=kiGuckt?'Ich gucke!':m===w?(w==='boese'?'Böse gucken!':'Freundlich gucken!'):NAME[m]}else{const fr=naechstes(o=>FREUDE[o.a]&&o.t-G.t<3);if(fr){ag=true;tg=kiGuckt?'Ich gucke!':fr.a==='katze'?(fr.s[0]<0?'Schau zur Katze: links!':'Schau zur Katze: rechts!'):'Lächle die Laterne an!'}else if(kiGuckt)tg='Ich gucke!'}
    if(b&&!kiLenkt){al=true;const frei=[-1,0,1].filter(s=>!b.s.includes(s)),h=miene(1-A,'staunen');tl=zu(b)?'Warte auf die Lücke!':HOPP[b.a]?((b.t-G.t)/TEMPO[tempo][1]>(!allein&&(G.nebel>.2||G.blind>.2)?2.2:1.5)?(b.a==='rampe'?'Achtung, gleich eine Rampe!':'Achtung, gleich ein Rohr!'):h==='staunen'?'Brauen hoch: Hopp!':NAME[h]):b.a==='keks'?'Hol den Keks!':frei.includes(Math.round(G.x))?'Bleib so!':frei[0]===0?'In die Mitte!':frei.length>1?'Ausweichen!':frei[0]<0?'Nach links!':'Nach rechts!'}
    if(imDunkeln()||b?.blind&&b.t-G.t<3.3&&!b.fertig){if(!kiLenkt){if(b&&!zu(b)){const q=[-1,0,1].filter(s=>!b.s.includes(s)).sort((u,v)=>Math.abs(u-G.x)-Math.abs(v-G.x))[0];const wo=Ü(Math.abs(q-G.x)<.5?'Bleib so!':q<0?'Nach links!':q>0?'Nach rechts!':'In die Mitte!');tg=Ü(hand&&!allein?'Zusammen: {0}':'Ruf laut: {0}',wo);if(hand&&!allein)hz2=Ü('Augen zu! {0}',wo)}else tg='Du bist jetzt der Blick!';ag=al=true}else if(!a)tg='Du bist jetzt der Blick!';tl=hz2||'Augen zu! Hör hin!';if(a&&!kiGuckt){const w=miene(A,a.a==='hund'?'freundlich':'boese');ruf=w==='boese'?'Böse gucken!':w==='freundlich'?'Freundlich gucken!':NAME[w]}}
    if(kiLenkt&&b&&b.ruf&&!b.gefragt){al=ag=true;tg=zeigHin(b.hin);tl='Ich seh nichts! Wohin?';ruf=hand?'Einer zeigt den Weg, der andere fährt!':'Mina: Links oder rechts? Zeig mit dem Kopf!'}
    else if(kiLenkt&&b&&b.a==='schrott'&&b.frage&&!b.gefragt){al=ag=true;tl=tg=b.s.length>1&&b.blind?(b.s.includes(1)?'Zeig nach links!':'Zeig nach rechts!'):'Links oder rechts?!';ruf=hand?'Links oder rechts?!':'Mina: Links oder rechts? Zeig mit dem Kopf!'}
    else if(b&&zu(b)&&((G.wand??={})[A]??=b.i)===b.i)ruf='Eine Wand! Einer guckt sie auf, der andere fährt durch!'
    else if(imDunkeln()&&!ruf&&G.blindBis-G.t>10.5)ruf=allein?'Lampen! Mina fährt blind. Zeig ihr den Weg!':hand?'Lampen! Wer lenkt, hält die Augen zu. Lenken geht nur zusammen!':'Lampen! Wer lenkt, macht die Augen zu. Der andere ruft!';
    else if(G.tauschT&&uhr-G.tauschT<3.2)ruf=G.tausch?(allein?'Jetzt lenkst du! Mina guckt.':'Jetzt lenkt der Fernseher! Mina guckt.'):(allein?'Mina lenkt wieder, du guckst.':'Mina lenkt wieder, der Fernseher guckt.');
    else if(!ruf)rede=G.rede.findLast?.(([t])=>G.t>=t&&G.t<t+3.4)?.[1]||''}
  // Nebel oder Motten vor Minas Nase: Die Ansage bekommt der andere und muss sie rufen
  const springt=b&&!z&&HOPP[b.a]&&(b.t-G.t)/TEMPO[tempo][1]<=1.5;if(springt&&!(G.nebel>.2||G.blind>.2))b.gesagt=true; // wer „Hopp!“ schon liest, behält es
  if(!BAHN().mit&&!allein&&b&&!zu(b)&&!z&&!b.gesagt&&!imDunkeln()&&!b.blind&&(G.nebel>.2||G.blind>.2)){if(hand&&b.ruf){const da=recht(A)===b.hin;ag=true;al=da;tg=da?'Bleib so!':zeigHin(b.hin);tl=da?b.hin<0?'Nach links!':'Nach rechts!':'Ich seh nichts! Wohin?';if(!ruf)ruf='Einer zeigt den Weg, der andere fährt!'}
    else if(hand){if(!HOPP[b.a])tg=tl=Ü('Zusammen: {0}',Ü(tl));ag=true;if(!ruf)ruf='Lenken geht jetzt nur zusammen!'}else{tg=Ü('Ruf laut: {0}',Ü(tl));ag=true;tl='Ich seh nichts! Wohin?';if(!ruf)ruf='Einer sagt an, der andere fährt!'}}
  if(G.zu){tg=tl=ruf='';ag=al=false;rede=G.schlaf>1.4?BAHN().psst:'';T=null}if(G.ziel)rede='';if(G.anlauf>0){rede='';ruf=String(Math.ceil(G.anlauf))}
  let t0=T?T[0]:A?tl:tg,t1=T?T[1]:A?tg:tl;const an0=T&&!z?ag:A?al:ag,an1=T&&!z?al:A?ag:al;
  if(sagtAn()&&(!z||T)&&!G.zu&&!(G.anlauf>0)&&!(G.nebel>.2||G.blind>.2||imDunkeln()||b?.blind)){const x=[t0,t1],tun=[an0,an1];[t0,t1]=[0,1].map(i=>tun[1-i]&&x[1-i]&&x[1-i]!=='Bleib so!'?Ü('Sag an: {0}',Ü(x[1-i])):tun[i]?'Hör zu!':x[i]);if(!ruf&&G.t<4.5)ruf='Bei euch steht jetzt, was der andere tun soll. Sagt es an!'}
  if(!ruf)ruf=rede;$('ruf').classList.toggle('rede',!!rede&&ruf===rede);
  sage(0,t0);sage(1,t1);$('w0').classList.toggle('tun',an0);$('w1').classList.toggle('tun',an1);[0,1].forEach(i=>$('w'+i).classList.toggle('gut',!!G.zus[i]||(i===A&&G.strahl>.9&&!z)));
  setze($('ruf'),ruf);{const z=G.punkte.toLocaleString(Sprache()),e=$('punkte');if(e.textContent!==z)e.textContent=z};{const z=G.kette>1?Ü('Kette: {0}',G.kette):'',e=$('kette');if(e.textContent!==z)e.textContent=z}$('signal').querySelector('i i').style.transform=`scaleX(${G.signal/100})`;
}
/* Was auf dem Koffer steht, liest nur einer. Der andere muss es hören */
const zuruf=(w,k,o)=>[0,1].map(i=>{const n=NAME[miene(i,w)];if(allein)return i?(k?'Ich fang an!':'Ich mach mit!'):k?'Mach nach, was Mina macht!':n;if(!fluestert())return n;
  return i===k?(!o.auf?'Warte, bis die Augen zu sind.':zuGenug(1-k)?Ü('Ruf laut: {0}',Ü(NAME[w])):'Sag es an!'):o.auf?'Hör zu und mach mit!':'Augen zu! Hör hin!'});
function gleisText(b){
  const ko=naechstes(o=>o.a==='koffer'&&o.t-G.t<3.2),T=['Freie Fahrt',allein?'Ich mach mit!':'Freie Fahrt'],an=[false,false];let ruf='';
  if(ko&&(!b||ko.t<b.t))return{T:zuruf(ko.w,ko.i%2,ko),an:[true,true],ruf:fluestert()?'Ein Koffer! Einer macht die Augen zu, der andere sagt an.':'Ein Koffer! Beide dieselbe Miene!'};
  if(b){an[0]=an[1]=true;const frei=[-1,0,1].filter(s=>!b.s.includes(s)),r=[recht(0),recht(1)],hin=k=>k<0?'Nach links!':k>0?'Nach rechts!':'In die Mitte!';
    for(const i of[0,1]){const q=b.a==='keks'?b.s[0]:frei[0];
      T[i]=b.a==='loch'?((b.t-G.t)/TEMPO[tempo][1]>1.5?'Achtung, gleich ein Loch!':miene(i,'staunen')==='staunen'?'Brauen hoch: Hopp!':NAME[miene(i,'staunen')]):b.a!=='keks'&&frei.length>1?(r[0]&&r[0]===r[1]?'Bleib so!':r[1-i]&&!r[i]?(r[1-i]<0?'Mit nach links!':'Mit nach rechts!'):allein?'Links oder rechts?!':'Einigt euch: links oder rechts?'):b.a==='keks'&&!r[i]&&!r[1-i]?'Hol den Keks!':r[i]===q?'Bleib so!':hin(q)}
    if(b.a!=='loch'&&r[0]&&r[1]&&r[0]!==r[1])ruf='Beide in dieselbe Richtung!';
    if(!allein&&G.nebel>.2){const k=b.i%2;T[k]=Ü('Ruf laut: {0}',Ü(T[k]==='Mit nach links!'||T[k]==='Mit nach rechts!'||frei.length>1?hin(r[0]||r[1]||frei[0]):T[k]));T[1-k]='Ich seh nichts! Wohin?'}}
  else if(G.t<4)ruf=allein?'Mina lenkt mit. Der Wagen folgt nur euch beiden!':'Beide lenken! Der Wagen folgt nur, wenn ihr euch einig seid.';
  return{T,an,ruf}}
let vorher=0,ruhe=matchMedia('(prefers-reduced-motion:reduce)').matches||lese('ruhe','')==='1',fehlt=0;
/* ruhWahl ist die gespeicherte Wahl, ruhe gilt gerade: Solange das Nachtlicht leuchtet, sind Blitze und Wackeln gedämpft */
let ruhWahl=ruhe;const ruheNeu=()=>{ruhe=ruhWahl||Nachtlicht.leuchtet()};
Nachtlicht.start({gesichter:()=>Z.P.map(p=>p.weg<1?p.ort:null),viele:()=>!allein,beiWechsel:ruheNeu});
function bild(now){requestAnimationFrame(bild);try{takt(now)}catch(e){gerissen(e)}}
function takt(now){const dt=Math.min(.05,(now-vorher)/1000||0);vorher=now;uhr+=dt;Zwei.takt(dt,allein);
  if(G&&!pause){if(hz&&fehlt>1)for(const s of hz.s)s.m=null,s.n=0;const da=allein?Z.P[0].da:Z.P.every(p=>p.da)||!hz&&naechstes(o=>ZUS[o.a]&&o.t-G.t<2.4)?.a==='blick';if(da&&fehlt>1&&!hz&&!du)G.anlauf=Math.max(G.anlauf,1.8);fehlt=da?0:fehlt+dt;if(fehlt>.3)setze($('ruf'),allein?'Ich sehe dich nicht. Rück ins Bild!':Z.P.some(p=>p.da)?'Ich sehe nur ein Gesicht. Rückt zusammen!':'Ich sehe euch nicht!');else if(G.anlauf>0){const v=Math.ceil(G.anlauf);G.anlauf-=dt;if(Math.ceil(G.anlauf)<v)fx.tick(.5)}else if(du){for(const q of G.funken){q.l-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=140*dt}G.funken=G.funken.filter(q=>q.l>0);duSchritt(dt)}else if(hz)herzSchritt(dt);else schritt(dt)}
  if(G){du?duMale(g0):hz?herzMale(g0):male(g0);if(titelbild?.isConnected)titelbild.getContext('2d').drawImage($('szene'),0,0);if($('karte').hidden)bandBild()}if(!(fehlt>.3))anzeige()}
/* ---------- Karten ---------- */
const el=(art,text,klasse)=>{const e=document.createElement(art);if(text)e.textContent=Ü(text);if(klasse)e.className=klasse;return e};
function karte(teile,...knoepfe){const k=$('karte');k.hidden=false;k.classList.remove('ziel','auftakt','zelt','start');k.replaceChildren(...teile);reihe(knoepfe,1)}
function reihe(knoepfe,fokus){const r=el('div','','reihe');for(const[t,tun,leise,an]of knoepfe){const b=Pikto(el('button',t,leise?'leise':''),t);if(an!==undefined)b.setAttribute('aria-pressed',an);b.onclick=tun;r.append(b)}$('karte').append(r);if(fokus)r.querySelector('button')?.focus({preventScroll:true});return r}
const warte=s=>new Promise(r=>setTimeout(r,s*1000));
/* Reißt etwas in der Nacht, im Zelt oder im Blickduell, siehe fangnetz.js. Kamera und Ton gehen aus, Plätze, eingemessene Gesichter und Namen bleiben. Am Titel und in der Pause läuft das Menü einfach weiter */
function gerissen(e){const k=$('karte');if(!Fangnetz.zaehlt(e)||!k.hidden&&k.classList.contains('start'))return;const solo=allein,cam=Z.modus==='kamera',wo=du?'duell':hz?'zelt':'nacht'+gang,dann=du?duKarte:hz?herzKarte:auftakt;
  lauf++;pause=true;Zwei.stopp();Wach.aus();Z.fehler=String(e?.name||'Error');try{taste.forEach(t=>t.clear());setzeHz(null);G=frisch();$('halt').hidden=true;setze($('ruf'),'')}catch(x){console.error(x)}Musik.spiele('stille');
  Fangnetz.zeige(wo,karte,()=>cam?gesicht(solo,dann):dann(solo),titel)}
Fangnetz.spanne(gerissen);
let lauf=0,sitzt='',titelbild=null,codeNacht='',kamNeu=-99;const wach=Wach.an;
/* Namen mit den Augen morsen: Die Kamera läuft nur, solange das Fenster offen ist */
const NAMENSAUGE={async start(fort){const id=++lauf,ab=()=>{if(id!==lauf)throw Error('abgebrochen')};Musik.wecke();wach();allein=Z.solo=true;Z.beiEnde=()=>{};for(const p of Z.P){p.da=false;p.weg=9;p.roh=null}if(!await Zwei.kamera())throw Error('abgebrochen');ab();await Zwei.lade(fort);ab()},
  lid:()=>{const p=Z.P[0];return p.da&&p.roh&&p.weg<.6?(p.roh.lidL+p.roh.lidR)/2:null},stopp(){lauf++;Zwei.stopp();Wach.aus()}};
/* Über den Gesichtern steht der Spitzname, sonst die Rolle */
const schilder=()=>['Fernseher','Mina'].forEach((r,i)=>{$('w'+i).querySelector('b').textContent=!i||!allein?Name.mit(Ü(r),i):r});
const melodien=wann=>allein?Name.spiele(0,{wann}):Name.duo(0,1,wann);
const einstellungen=(...mehr)=>({titel:'Einstellungen',zu:true,knoepfe:[['Ohne Wackeln und Blitze',()=>{ruhWahl=!ruhWahl;merke('ruhe',ruhWahl?1:0);ruheNeu()},'still',()=>ruhWahl],['ASMR-Geräusche',()=>Asmr.setze(!Asmr.an()),'still',()=>Asmr.an()],[NACHTLICHT,()=>Nachtlicht.weiter(),mehr.length?'still':'still breit'],...mehr]});
function titel(){lauf++;setzeHz(null);pause=true;Zwei.stopp();Wach.aus();gang=Math.max(0,gang);G=frisch();$('halt').hidden=true;Musik.spiele('titel');
  const rekorde=[];for(const[k,n]of[['zwei','Zu zweit auf der Rolle'],['solo','Allein mit Mina']]){const b=+lese(bestes(k,0),0);if(b){const p=el('p','','klein');p.textContent=Ü('Rekord: {0}',`${b.toLocaleString(Sprache())} (${Ü(n)}, ${Ü(TEMPO[tempo][0])})`);rekorde.push(p)}}
  titelbild=startkarte($('karte'),{schild:'Zu zweit auf der Rolle',zeile:codeNacht?Ü('Weiter: {0}',Ü(BAHN().name)):'',text:'Zwei Gesichter, ein Bollerwagen. Links sitzt der Fernseher und guckt die Gefahren weg. Rechts sitzt Mina und lenkt mit dem Kopf.',achtung:'Achtung: Bildrauschen und Flackern. Bei Epilepsie bitte nicht ohne ärztlichen Rat spielen.',
  gruppen:[{knoepfe:[['Zu zweit mit Gesicht',()=>gesicht(false),codeNacht==='solo'?'gift':'haupt'],['Allein mit Mina',()=>gesicht(true),codeNacht==='solo'?'haupt':'gift'],['Zu zweit mit Tasten',()=>auftakt(false)],['Allein mit Tasten',()=>auftakt(true)],['Code eingeben',()=>{Sprung.setze('code');location.href='./'},'still breit'],['Zurück zum Hauptmenü',()=>location.href='./','still']]},
  {titel:'Tempo',spalten:3,knoepfe:TEMPO.map(([n],i)=>[n,()=>{tempo=i;merke('koop-tempo',i)},'still',()=>i===tempo])},
  einstellungen(['Eure Namen',()=>Name.oeffne({plaetze:[Ü('Fernseher'),'Mina'],auge:NAMENSAUGE,danach:titel}),'still'],...(sitzt?[['Neu einrichten',()=>{const a=sitzt;sitzt='';gesicht(a==='solo')},'still breit']]:[]))],
  fuss:[...rekorde,'Nur filmen, wer einverstanden ist. Bei Kindern fragt ihr die Eltern. Die Bilder bleiben auf dem Gerät und werden nicht gespeichert.','Ab 6 Jahren (Angabe des Anbieters): leichter Grusel und Zeitdruck.']});titelbild.tief=42}
/* Einrichten Schritt für Schritt: Es geht erst los, wenn jemand die Miene macht, und erst weiter, wenn beide so weit sind */
const SCHRITTE=[['ruhig','Guckt kurz ganz normal.','Guck kurz ganz normal.'],['boese','Und jetzt böse!'],['freundlich','Jetzt freundlich lächeln!'],['staunen','Brauen hoch, ganz weit!']];
async function einrichten(solo,id){
  const wer=solo?[0]:[0,1];
  for(const[nr,[was,text,einzeln]]of SCHRITTE.entries()){
    const h=el('h2');h.textContent=`${nr+1}/${SCHRITTE.length}  ${Ü(solo&&einzeln||text)}`;const p=el('p','Lasst euch Zeit. Es geht erst los, wenn ihr es macht.'),st=el('div','','stand'),fe=wer.map(i=>{const e=el('span');e.textContent=(i?'Mina':Ü('Fernseher'))+': …';st.append(e);return e}),balken=fe.map(()=>el('i'));fe.forEach((e,j)=>{const w=el('div','','balken');w.append(balken[j]);e.after(w);const d=el('div');e.replaceWith(d);d.append(e,w)});
    if(solo)p.textContent=Ü('Lass dir Zeit. Es geht erst los, wenn du es machst.');const vor=el('canvas','','vorbild');vor.width=72;vor.height=60;const vg=vor.getContext('2d',{willReadFrequently:true});Bilder.gesicht(vg,72,60,{boese:0,freundlich:0,staunen:0,mund:0,spuck:0,lidL:0,lidR:0,steer:0,...(was==='ruhig'?{}:{[was]:1})},1,100,false,true);Bilder.raster(vg,72,60);karte(was==='ruhig'?[h,vor,st]:[h,p,vor,st],['Zurück',titel,1]);
    const fertig=[!1,!1],zeit=[0,0],an=[0,0],weg=[!1,!1];let t=0,knopf=null,tipp=false;await warte(1.4);
    while(!wer.every(i=>fertig[i]||weg[i])){await warte(.1);if(id!==lauf)return false;t+=.1;
      for(const i of wer){balken[i].style.transform=`scaleX(${fertig[i]?1:Math.min(1,zeit[i]/1.1)})`;if(fertig[i]||weg[i]||!Z.P[i].da)continue;const macht=was==='ruhig'||Zwei.regung(i)>.14;
        if(!macht){if(an[i]>=.25&&zeit[i]>.15)setze(p,'Gut! Noch kurz halten.');an[i]=0;zeit[i]=Math.max(0,zeit[i]-.02);continue}
        if((an[i]+=.1)<.25)continue;if(!zeit[i])Zwei.messen.start(i);zeit[i]+=.1;
        if(zeit[i]>=1.1&&Zwei.messen.anzahl()[i]>=5){if(Zwei.messen.ende(was,i)[i]){fertig[i]=true;balken[i].style.transform='none';fx.gut();fe[i].textContent=(i?'Mina':Ü('Fernseher'))+' ✓';fe[i].className='ja'}else{zeit[i]=an[i]=0;setze(p,'Fast! Noch ein bisschen deutlicher.')}}}
      if(t>4.5&&!tipp&&was!=='ruhig'&&wer.some(i=>!fertig[i]&&!weg[i]&&zeit[i]<.2)){tipp=true;setze(p,'Ich seh noch nicht genug. Übertreib mal richtig!')}
      if(t>8&&!knopf&&was!=='ruhig')knopf=reihe([['Ohne diese Übung weiter',()=>{for(const i of wer)if(!fertig[i]){weg[i]=true;ohne[i].add(was)}},1]])}
    if(was!=='ruhig'){knopf?.remove();setze(h,wer.some(i=>fertig[i])?'Sitzt! Und locker lassen.':'Und locker lassen.');setze(p,'');let r=0,n=0;while(r<1&&n<6){await warte(.1);if(id!==lauf)return false;n+=.1;r=wer.every(i=>!Z.P[i].da||Zwei.regung(i)<.16)?r+.1:0}await warte(.6)}
  }
  return id===lauf}
async function gesicht(solo,dann=auftakt){
  const id=++lauf;Musik.wecke();wach();allein=Z.solo=solo;const kennt=sitzt===(solo?'solo':'zwei');for(const p of Z.P){p.da=false;p.weg=9;p.ort=null;if(!kennt){p.ruhe=null;p.muster={...Lader.STD}}}if(!kennt){sitzt='';lidKann.fill(null);ohne.forEach(o=>o.clear())}const lp=el('p','Einen Moment.');karte([el('h2','Kamera startet'),lp,el('p','Dein Bild bleibt auf diesem Gerät. Es wird nicht gespeichert und nicht verschickt.')],['Zurück',titel,1]);
  try{if(!await Zwei.kamera()||id!==lauf)return;await Zwei.lade(k=>lp.textContent=Ü('Gesichtserkennung lädt: {0} %',Math.round(k*100)));if(id!==lauf)return}catch(e){if(id!==lauf)return;Zwei.stopp();console.warn(e);karte([el('h2','Das hat nicht geklappt'),el('p',e.name==='NotAllowedError'?'Die Kamera ist nicht erlaubt.':'Kamera oder Gesichtserkennung lassen sich nicht starten.')],['Mit Tasten spielen',()=>auftakt(solo)],['Zum Titel',titel,1]);return}
  // Stört die Kamera mitten in der Fahrt: Pause und einmal still neu verbinden, die Fahrt bleibt. Erst beim zweiten Mal kommt die Karte
  Z.beiEnde=()=>{if(sitzt&&uhr-kamNeu>15&&!document.hidden){kamNeu=uhr;anhalten();kamHolt++;return void Zwei.kamera().catch(()=>Z.beiEnde()).finally(()=>kamHolt--)}lauf++;pause=true;$('halt').hidden=true;karte([el('h2','Das hat nicht geklappt'),el('p','Kamera oder Gesichtserkennung lassen sich nicht starten.')],['Noch mal',()=>gesicht(solo)],['Mit Tasten spielen',()=>auftakt(solo)],['Zum Titel',titel,1])};
  const alle=()=>solo?Z.P[0].da:Z.P.every(p=>p.da);
  karte(solo?[el('h2','Setz dich vor die Kamera')]:[el('h2','Rückt zusammen'),el('p','Links Fernseher, rechts Mina. Beide Gesichter müssen ins Bild.')],['Zurück',titel,1]);const wo=solo?[]:['Fernseher','Mina'].map(n=>{const e=el('p');e.dataset.n=Ü(n);return e});$('karte').querySelector('.reihe').before(...wo);let da=0;while(da<.6){await warte(.1);if(id!==lauf)return;wo.forEach((e,i)=>{const d=Z.P[i].da;e.className=d?'ja':'';setze(e,e.dataset.n+(d?' ✓':': …'))});da=alle()?da+.1:0}
  if(kennt||await einrichten(solo,id)){sitzt=solo?'solo':'zwei';fx.gong();dann(solo)}
}
/* Vor der Fahrt: Welche Nacht, worum geht es, was ist diesmal anders. Vor der Kamera reicht ein Lächeln zum Losfahren */
const punkte3=n=>'●'.repeat(n)+'○'.repeat(3-n);
function auftakt(solo,welche=gang){
  const id=++lauf;setzeHz(null);gang=welche;pause=true;allein=Z.solo=solo;G=frisch();G.t=.01;$('halt').hidden=true;Musik.wecke();Musik.spiele(BAHN().still==='morgen'?'titel':BAHN().still);
  const wahl=el('div','','reihe bahnen');BAHNEN.forEach((b,i)=>{const k=el('button','',i===gang?'':'leise');k.append(el('span',b.name),el('i',punkte3(kabel(i))));k.setAttribute('aria-pressed',i===gang);k.setAttribute('aria-label',`${Ü(b.name)}, ${kabel(i)}/3`);k.onclick=()=>{fx.klick();auftakt(solo,i)};wahl.append(k)});
  const b=+lese(bestes(solo?'solo':'zwei'),0),cam=laechelbar(solo);
  const fund=[0,1,2].filter(i=>lese('koop-fund-'+i,'')).map(i=>Ü(FUND[i][1])).join(', ');
  karte([el('h2',BAHN().nacht),wahl,...(fund?[Object.assign(el('small'),{textContent:Ü('Im Wagen: {0}',fund)})]:[]),el('p',BAHN().geschichte),el('p',solo&&BAHN().solo||BAHN().regel,'regel'),...(b?[Object.assign(el('small'),{textContent:Ü('Rekord: {0}',`${b.toLocaleString(Sprache())} (${Ü(TEMPO[tempo][0])})`)})]:[]),...(cam?[el('p',solo?'Lächle, dann geht es los.':'Lächelt beide, dann geht es los.','laecheln')]:[])],['Losfahren',()=>los(solo)],['Zum Zelt',()=>herzKarte(solo),1],...(solo?[]:[['Blickduell',duLos,1]]),['Zurück',titel,1]);$('karte').classList.add('auftakt');
  if(cam)laecheln(id,solo,los)}
const laechelbar=solo=>Z.modus==='kamera'&&!ohne[0].has('freundlich')&&(solo||!ohne[1].has('freundlich'));
async function laecheln(id,solo,tun){let n=0,warm=0;while(n<.8){await warte(.1);if(id!==lauf)return;warm+=.1;n=warm>1.5&&(solo?[0]:[0,1]).every(i=>Z.P[i].da&&zeigt(i,'freundlich'))?n+.1:0}fx.gong();tun(solo)}
function los(solo,getauscht){lauf++;setzeHz(null);if(Z.modus!=='kamera')ohne.forEach(o=>o.clear());Musik.wecke();wach();allein=solo;G=frisch(getauscht);G.anlauf=2.4;if(getauscht)G.tauschT=uhr+2.6;fehlt=0;$('karte').hidden=true;$('halt').hidden=false;pause=false;musik();knoepfe();schilder();melodien(.5)}
function weiter(){$('karte').hidden=true;if(du){if(du.phase==='lauf'){du.nr--;duRunde()}}else if(hz)for(const s of hz.s)s.m=null,s.n=0;else G.anlauf=2.4;pause=false;Musik.wecke();wach()}
const codeZeile=(t,n)=>Object.assign(el('p','','klein'),{textContent:Ü(t,NACHTCODES[n+(allein?3:0)])});
function anhalten(){if(pause||!G)return;pause=true;taste.forEach(t=>t.clear());const nacht=du?Ü('Blickduell'):hz?'':Ü(BAHN().nacht)+': '+Ü(BAHN().name);
  titelbild=startkarte($('karte'),{schild:'Pause',zeile:nacht||Ü('Das Zelt der Zauberin'),gruppen:[{spalten:3,knoepfe:[['Weiterspielen',weiter,'haupt breit'],['Von vorn',()=>du?duLos():hz?herzLos(allein):los(allein,G.start)],['Zum Titel',titel]]},einstellungen()],fuss:hz||du?[]:[Object.assign(codeZeile('Code für diese Nacht: {0}',gang),{className:'zeile'})]})}
/* ---------- Das Zelt der Zauberin: Jeder legt eine Hälfte, das letzte Licht tragen und halten nur beide zusammen ----------
   hz ist null, solange gefahren wird. s: Zeiger je Person, l: Lichter (wer 0, 1 oder 2 für beide). Scheitern geht nicht */
const SEITE=[[1,2,3],[6,5,4]],HFARBE=['#67bfa6','#f0a062'],weit=(a,x,y)=>Math.hypot(a.x-x,a.y-y),hatTasten=()=>Z.modus!=='kamera';
function setzeHz(h){hz=h;du=null;fehlt=0;document.body.classList.remove('duell');document.body.classList.toggle('herz',!!h);$('szene').setAttribute('aria-label',Ü(h?'Das Zelt der Zauberin':'Die Straße zur Raffinerie'))}
const herzNeu=()=>({phase:'start',t:0,puls:0,herz:0,satz:'',satzT:0,nah:0,funken:[],blinzel:[-9,-9],s:[0,1].map(i=>({x:i?196:60,y:92,ziel:{x:i?196:60,y:92},hat:null,kand:null,blickt:0,nah:0,t:0,n:0,m:null,halb:0,zu:true,an:0})),
  l:[[44,114],[62,121],[80,127]].flatMap(([x,y])=>[0,1].map(wer=>({x:wer?256-x:x,y,hx:wer?256-x:x,hy:y,wer,c:HFARBE[wer]})))});
const sagt=(t,s=3.6)=>{hz.satz=t;hz.satzT=s},funkel=(x,y,c,n=14)=>{for(let i=0;i<n;i++)hz.funken.push({x,y,c,g:2,vx:(Math.random()-.5)*60,vy:(Math.random()-.7)*50,l:.9})};
/* Wohin jemand zeigt: mit Kopf und Augen zusammen wie in der Geschichte, sonst mit Tasten. Beim Blinzeln bleibt der Zeiger stehen, damit nichts verrutscht */
function zeige(i,dt,ende){
  const s=hz.s[i],p=Z.P[i],ki=allein&&i===1,cam=!hatTasten(),x0=ende?128:i?168:88,y0=ende?62:92,a=ende?36:i?118:36,b=ende?220:i?220:138;let g=7;s.t+=dt;s.an=Math.max(0,s.an-dt);
  if(ki)minaZeigt(s,dt,ende),g=ende?4:2.6;
  else if(cam){const r=p.roh;if(r&&p.da){const v=[r.kopf,r.nick||0,r.blickX||0,r.blickY||0];
      if(s.n<1){s.m=s.m?s.m.map((m,k)=>m+(v[k]-m)*.15):v;s.n+=dt;s.ziel={x:x0,y:y0}}
      else{s.halb=Math.max(f(i).lidL,f(i).lidR)>.35?s.halb+dt:0;if(!s.halb||s.halb>.4){const q={x:x0+(v[0]-s.m[0])*620+(v[2]-s.m[2])*95,y:y0+(v[1]-s.m[1])*1500+(v[3]-s.m[3])*80};if(weit(q,x0,y0)>16)s.an=2;
        // Am Rand rutscht die Mitte langsam mit, wie eine Maus auf dem Tisch. So passt es auch, wenn sich jemand anders hinsetzt
        const k={x:clamp(q.x,a,b),y:clamp(q.y,14,150)};s.m[0]+=(q.x-k.x)/620*dt;s.m[1]+=(q.y-k.y)/1500*dt;s.ziel=k}}}}
  else{const T=taste[i],v=92*dt;if(T.size)s.an=2;s.ziel={x:s.ziel.x+((T.has('rechts')?1:0)-(T.has('links')?1:0))*v,y:s.ziel.y+((T.has('boese')?1:0)-(T.has('staunen')?1:0))*v};g=16}
  // Wer lange braucht, dem führt die Zauberin den Blick
  s.hilf=!ki&&s.t>(s.geholfen?s.an?8:3:ende?12:14)&&!(ende&&hz.phase!=='letztes');
  if(s.hilf){if(!s.geholfen&&!hz.half)sagt('Zauberin: „Ich schieb ein bisschen mit. Merkt keiner.“');s.geholfen=hz.half=true;const z=hin(i,ende);if(z)s.ziel=z;g=3.5}
  s.ziel.x=clamp(s.ziel.x,a,b);s.ziel.y=clamp(s.ziel.y,14,150);const k=1-Math.exp(-dt*g);s.x+=(s.ziel.x-s.x)*k;s.y+=(s.ziel.y-s.y)*k;
  const zu=ki?!!s.kiZu:cam?lid(i):taste[i].has('zu');s.schlag=zu&&!s.zu;s.zu=zu}
/* Das nächste sinnvolle Ziel: erst ein Licht, dann ein freier Platz */
const frei=i=>SEITE[i].filter(n=>!hz.l.some(l=>l.fest===n)),meine=i=>hz.l.filter(l=>l.wer===i&&l.fest==null),platzXY=n=>({x:Bilder.HERZ[n][0],y:Bilder.HERZ[n][1]});
const hin=(i,ende)=>{if(ende){const l=hz.l.find(l=>l.wer===2);return!l?null:l.heb?platzXY(0):{x:l.x,y:l.y}}const s=hz.s[i],l=meine(i)[0];return!l?null:s.hat?platzXY(frei(i)[0]):{x:l.x,y:l.y}};
/* Mina legt ihre Hälfte selbst, aber nie weit voraus. Beim letzten Licht schaut sie dahin, wo du hinschaust, und blinzelt mit dir */
function minaZeigt(s,dt,ende){
  const w=uhr*1.7,du=hz.s[0];if(ende){s.ziel={x:du.x+9+Math.sin(w)*3,y:du.y+Math.cos(w*1.3)*3};if(du.schlag)s.kiT=.16;s.kiT=(s.kiT??9)-dt;s.kiZu=s.kiT<=0&&s.kiT>-.2;return}
  s.kiZu=false;const wartet=!s.hat&&frei(1).length<frei(0).length,z=hz.phase==='haelften'&&!wartet?hin(1):null;s.ziel=z?{x:z.x+Math.sin(w)*4,y:z.y+Math.cos(w*1.3)*3}:{x:190+Math.sin(w*.6)*8,y:92+Math.cos(w*.5)*6};if(s.hat&&s.nah>.6)s.kiZu=true}
function haelfte(i,dt){
  const s=hz.s[i],l=meine(i);for(const x of l)if(x!==s.hat){x.x+=(x.hx-x.x)*Math.min(1,dt*3);x.y+=(x.hy-x.y)*Math.min(1,dt*3)}if(!l.length)return;
  if(!s.hat){const o=l.slice().sort((a,b)=>weit(s,a.x,a.y)-weit(s,b.x,b.y))[0],da=weit(s,o.x,o.y)<19;if(da&&o===s.kand)s.blickt+=dt;else s.blickt=da?0:Math.max(0,s.blickt-dt*2);s.kand=da?o:null;
    if(da&&s.blickt>.6){s.hat=o;o.heb=true;s.blickt=s.nah=0;s.t=Math.min(s.t,2);fx.faden()}return}
  const n=frei(i).map(n=>({n,...platzXY(n)})).sort((a,b)=>weit(s,a.x,a.y)-weit(s,b.x,b.y))[0],d=weit(s,n.x,n.y),zieh=d<30?.55:0,o=s.hat; // der Platz zieht das Licht an
  o.x+=(s.x+(n.x-s.x)*zieh-o.x)*Math.min(1,dt*12);o.y+=(s.y+(n.y-s.y)*zieh-o.y)*Math.min(1,dt*12);s.nah=d<24?s.nah+dt:0;s.platz=d<24?n.n:null;
  if(s.nah&&(s.schlag||s.nah>(s.hilf?.5:3.2))){Object.assign(o,{fest:n.n,x:n.x,y:n.y,heb:false});s.hat=s.kand=s.platz=null;s.nah=s.blickt=s.t=0;funkel(n.x,n.y,o.c);fx.perfekt(5-meine(0).length-meine(1).length)}}
function letztes(dt){
  const[a,b]=hz.s,l=hz.l.find(l=>l.wer===2),da=[a,b].map(s=>weit(s,l.x,l.y)<(l.heb?40:21));hz.da=da;
  if(!l.heb){for(const[i,s]of hz.s.entries())s.blickt=da[i]?Math.min(1,s.blickt+dt/.7):Math.max(0,s.blickt-dt*2);if(a.blickt>=1&&b.blickt>=1){l.heb=true;a.blickt=b.blickt=0;a.t=Math.min(a.t,2);b.t=Math.min(b.t,2);hz.nah=0;hz.satzT=0;hz.blinzel=[-9,-9];fx.faden()}return}
  const z=platzXY(0),m={x:(a.x+b.x)/2,y:(a.y+b.y)/2},d=weit(m,z.x,z.y),k=d<32?.55:0;l.x+=(m.x+(z.x-m.x)*k-l.x)*Math.min(1,dt*8);l.y+=(m.y+(z.y-m.y)*k-l.y)*Math.min(1,dt*8);
  hz.nah=d<26?hz.nah+dt:Math.max(0,hz.nah-dt*2);if(!hz.nah)return;
  // Festgehalten wird es erst, wenn beide fast gleichzeitig blinzeln. Klappt das lange nicht, blinzelt die Zauberin mit
  if(hz.nah>.4)for(const i of[0,1])if(hz.s[i].schlag){hz.blinzel[i]=uhr;fx.tick(.3+i*.2)}
  const[u,v]=hz.blinzel,blind=!hatTasten()&&lidKann.some(k=>k===false),eins=Math.max(u,v);
  if(Math.abs(u-v)<.9&&Math.min(u,v)>0){hz.abstand=Math.abs(u-v);return schlaegt()}
  if(uhr-eins>.9&&uhr-eins<9&&hz.fast!==eins){hz.fast=eins;sagt('Fast! Zählt zusammen laut bis drei.',4)}
  if(hz.nah>(blind?4:12)||hz.nah>8&&uhr-eins<.9){hz.mit=true;sagt('Zauberin: „Ich blinzel mit. Ich hab ja die Augen schon zu.“',3);schlaegt()}}
function schlaegt(){const l=hz.l.find(l=>l.wer===2),z=platzXY(0);Object.assign(l,{fest:0,x:z.x,y:z.y,heb:false});hz.phase='herz';hz.t=0;hz.versatz=1.4+Math.min(.9,hz.abstand??.5)*3;hz.pulsT=1.1;funkel(z.x,z.y,'#fbd28a',30);fx.gong()}
/* Ein Herzschlag: zwei dumpfe Töne */
function poch(){const m=Musik.anschluss?.();if(m?.ac.state==='running')for(const[w,v]of[[0,.5],[.27,.32]]){const t=m.ac.currentTime+.02+w,o=m.ac.createOscillator(),g=m.ac.createGain();o.frequency.setValueAtTime(92,t);o.frequency.exponentialRampToValueAtTime(40,t+.17);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+.24);o.connect(g);g.connect(m.ziel);o.start(t);o.stop(t+.27);o.onended=()=>{o.disconnect();g.disconnect()}}}
const SCHLUSS=[[2,'Es schlägt.'],[4.4,'Mina: „Es ist ein bisschen schief.“'],[7,'Zauberin: „Zwei Hälften passen nie ganz genau. Darum hält es.“'],[11.4,'']];
function herzSchritt(dt){
  hz.t+=dt;hz.satzT-=dt;Musik.druck(hz.phase==='herz'?.5:.15);for(const q of hz.funken){q.l-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=40*dt}hz.funken=hz.funken.filter(q=>q.l>0);
  const P=hz.phase,ende=P==='oben'||P==='letztes'||P==='herz';if(P!=='herz')for(const i of[0,1])zeige(i,dt,ende);if(allein){G.ki.zu=hz.s[1].kiZu;fuehlt(f(1),{boese:0,freundlich:P==='herz'?.9:.35,staunen:0,steer:clamp((hz.s[1].x-(ende?128:168))/70,-1,1)*.5},dt)}
  if(P==='start'){if(hz.t>3.2){hz.phase='haelften';hz.t=0;for(const s of hz.s)s.t=0}}
  else if(P==='haelften'){haelfte(0,dt);haelfte(1,dt);if(!meine(0).length&&!meine(1).length){hz.phase='oben';hz.t=0;hz.half=false;hz.l.push({x:128,y:-8,hx:128,hy:22,wer:2,c:'#fbd28a',gross:true});sagt('Zauberin: „Eins hängt noch ganz oben. Da kam noch keiner allein ran.“',5);fx.stufe(1)}}
  else if(P==='oben'){const l=hz.l.at(-1);l.y+=(22-l.y)*Math.min(1,dt*1.6);if(hz.t>2.6){hz.phase='letztes';hz.t=0;for(const s of hz.s){s.t=0;s.geholfen=false}}}
  else if(P==='letztes')letztes(dt);
  else{if(hz.t>.5){if(!hz.herz)fx.sieg();hz.herz=Math.min(1,hz.herz+dt*.8)}if((hz.pulsT-=dt)<=0){hz.pulsT=1.25;hz.puls=uhr;poch()}for(const[t,s]of SCHLUSS)if(hz.t>=t&&hz.t-dt<t)sagt(s,9);if(hz.t>11.6)herzEnde()}}
/* Die Lider senken sich kurz über das Bild, wenn beide zusammen blinzeln */
function herzMale(g){
  const P=hz.phase,draussen=P==='vor'?1:P==='nach'?2:0,d=uhr-hz.puls,schlag=ruhe?0:Math.max(0,1-Math.abs(d-.08)/.1)+.6*Math.max(0,1-Math.abs(d-.35)/.1),spielt=P!=='vor'&&P!=='nach'&&P!=='herz';
  Bilder.male(g,'zelt',uhr,{hp:1,hit:0,talk:/^Zauberin/.test(hz.satz)&&hz.satzT>0?.5+.5*Math.sin(uhr*13):0,steer:0,an:1,F:{...zart(0),freundlich:.6},ruhe,draussen,lichter:hz.herz>=1?[]:hz.l,herz:hz.herz,funken:hz.funken,nah:P==='letztes'?hz.nah?[0]:[]:hz.s.map(s=>s.platz).filter(n=>n!=null),
    zeiger:spielt?hz.s.map((s,i)=>({x:s.x,y:s.y,k:s.hat?0:Math.min(1,s.blickt/(P==='letztes'?1:.6)),c:HFARBE[i],eckig:!i})):null,
    zwei:draussen?null:{schlag,versatz:hz.versatz||0,ende:P==='oben'||P==='letztes'||P==='herz',leute(g,t){const u=P==='herz'?{freundlich:Math.min(1,hz.t/2)}:{};selbst(g,37,134,35,31,{...zart(0),...u},t);R(g,lin(g,37,0,72,0,'#170d22','#241333'),42,164,24,2);P2(g);minaKopf(g,206,146,14,{...zart(1),...u},t)}}});
  const z=P==='herz'?1-Math.abs(hz.t-.28)/.28:0;if(z>0){const h=z*100;g.fillStyle='#0b0712';for(const k of[0,1]){g.beginPath();g.moveTo(0,k?192:0);g.lineTo(0,k?192-h:h);g.quadraticCurveTo(128,k?192-h*.8:h*1.25,256,k?192-h:h);g.lineTo(256,k?192:0);g.fill()}}}
const P2=g=>P(g,lin(g,190,0,222,0,'#f0a062','#d9735a','#83395f'),[199,156,213,156,220,166,192,166]),
/* Mit Tasten heißen „Böse“ und „Brauen“ hier runter und hoch. Die Gesichter bleiben dabei freundlich */
zart=i=>hz&&hatTasten()?{...f(i),boese:0,staunen:0,freundlich:.3}:f(i);
function herzAnzeige(){
  const P=hz.phase,T=['',''],an=[false,false],tasten=hatTasten();let ruf=hz.satzT>0?hz.satz:'';
  for(const i of[0,1]){const s=hz.s[i],ki=allein&&i===1;
    if(P==='start')T[i]=ki?'Ich leg meine Hälfte!':tasten?'Gleich geht es los.':'Guck kurz in die Mitte.';
    else if(P==='haelften'){an[i]=!ki&&!!meine(i).length;T[i]=!meine(i).length?(ki?'Meine Hälfte leuchtet!':'Deine Hälfte leuchtet!'):ki?'Ich leg meine Hälfte!':!s.hat?(tasten?'Steuer zu einem Licht!':'Schau ein Licht an, bis es abhebt.'):s.nah?(tasten?'Loslassen!':'Blinzeln!'):'Trag es zu deiner Hälfte!'}
    else if(P==='oben')T[i]='Guck mal nach oben!';
    else if(P==='letztes'){const l=hz.l.at(-1);an[i]=!ki;T[i]=ki?(l.heb&&hz.nah?(tasten?'Ich mach mit!':'Ich blinzel mit dir!'):'Ich schau mit!'):!l.heb?(hz.da?.[i]?'Dranbleiben!':tasten?'Steuer zum Licht ganz oben!':'Schau das Licht ganz oben an!'):hz.nah?(tasten?'Zusammen loslassen!':'Zusammen blinzeln!'):'Tragt es zusammen nach unten!'}}
  if(!ruf&&P==='letztes'){const l=hz.l.at(-1);ruf=l.heb&&hz.nah?(allein?'Jetzt! Mina macht mit.':'Zählt laut an: drei, zwei, eins!'):!l.heb?(allein?'Mina schaut mit. Zusammen hebt es ab.':'Nur wenn ihr beide hinschaut, hebt es ab.'):''}
  if(P==='start')ruf='Zauberin: „Jeder eine Hälfte. Nur so wird es ein Herz.“';
  if(P==='vor'||P==='nach')ruf='';[0,1].forEach(i=>{const e=$('w'+i);sage(i,T[i]);e.classList.toggle('tun',an[i]);e.classList.toggle('gut',P==='herz'||P==='haelften'&&!meine(i).length||P==='letztes'&&!!hz.da?.[i])});
  $('ruf').classList.toggle('rede',/„/.test(ruf));setze($('ruf'),ruf)}
/* Unter den Gesichtern im Hochformat: zwei Kabel, dazwischen wächst dasselbe Herz */
function herzBand(g,W,H){
  const t=uhr,q=Math.min(1.1,(H-14)/74),m=([x,y])=>[W/2+(x-128)*q,H*.54+(y-72)*q],an=n=>hz.l.some(l=>l.fest===n),d=t-hz.puls,s=hz.herz?1+(ruhe?0:.08*Math.max(0,1-d*4)):1;glow(g,W/2,H*.5,30+40*hz.herz,hz.herz?'#f0443c':'#f0a062',.15+.4*hz.herz);
  for(const i of[0,1]){const x=i?W*.75:W*.25,[a,b]=m(Bilder.HERZ[SEITE[i][0]]),k=SEITE[i].filter(an).length/3,p=[];for(let n=0;n<=12;n++){const u=n/12;p.push((1-u)**2*x+2*u*(1-u)*x+u*u*a,(1-u)**2*9+2*u*(1-u)*(b+18)+u*u*b)}R(g,'#0b0712',x-7,0,14,9);R(g,HFARBE[i],x-5,0,10,7);L(g,'#0b0712',5,p);L(g,k===1?HFARBE[i]:mix2(k),2.2,p)}
  g.save();g.translate(W/2,H*.54);g.scale(s,s);g.translate(-W/2,-H*.54);
  if(hz.herz>0){g.globalAlpha=hz.herz;g.beginPath();const c=(...l)=>l.flatMap((_,i)=>i%2?[]:m([l[i],l[i+1]]));g.moveTo(...c(128,102));g.bezierCurveTo(...c(104,84,92,70,98,56));g.bezierCurveTo(...c(104,40,122,42,128,58));g.bezierCurveTo(...c(134,42,152,40,158,56));g.bezierCurveTo(...c(164,70,152,84,128,102));g.fillStyle='#b3202f';g.fill();g.globalAlpha=1}
  for(const[a,b]of[[1,2],[2,3],[6,5],[5,4],[0,1],[0,6]])if(an(a)&&an(b))L(g,a&&b?HFARBE[a>3?1:0]:'#fbd28a',1.6,[...m(Bilder.HERZ[a]),...m(Bilder.HERZ[b])]);
  Bilder.HERZ.forEach((h,n)=>{const[x,y]=m(h);if(!n&&!an(0)&&hz.phase!=='letztes')return;E(g,'#0b0712',x,y,4.4);E(g,an(n)?'#fff3cf':n?'#5a2a5a':'#7a4a3a',x,y,2.8)});g.restore();Bilder.raster(g,W,H)}
const mix2=k=>k>.5?'#a79ca0':k>0?'#756c76':'#5a2a5a';
/* Karten davor und danach */
function herzKarte(solo){const id=++lauf;pause=true;allein=Z.solo=solo;G=frisch();setzeHz({...herzNeu(),phase:'vor'});$('halt').hidden=true;Musik.wecke();Musik.spiele('titel');const cam=laechelbar(solo);
  karte([el('h2','Das Zelt der Zauberin'),el('p','Zwischen zwei Häusern steht ein Zelt. Gestern war da noch keins.'),el('p','„Ein Herz? Das schafft keiner allein“, sagt die Zauberin.'),el('p',(hatTasten()?'Jeder legt seine Hälfte: zu einem Licht steuern, warten, zum Plakat tragen, loslassen.':'Jeder legt seine Hälfte: ein Licht anschauen, bis es abhebt, zum Plakat tragen, blinzeln.'),'regel'),el('p',hatTasten()?(solo?'Das letzte Licht hält nur, wenn du und Mina zusammen loslasst.':'Das letzte Licht hält nur, wenn ihr zusammen loslasst.'):solo?'Das letzte Licht hält nur, wenn du und Mina zusammen blinzelt.':'Das letzte Licht hält nur, wenn ihr zusammen blinzelt.','regel'),...(cam?[el('p',solo?'Lächle, dann geht es los.':'Lächelt beide, dann geht es los.','laecheln')]:[])],['Ins Zelt',()=>herzLos(solo)],['Zurück',()=>auftakt(solo),1]);$('karte').classList.add('auftakt','zelt');if(cam)laecheln(id,solo,herzLos)}
function herzLos(solo){lauf++;if(hatTasten())ohne.forEach(o=>o.clear());Musik.wecke();wach();allein=Z.solo=solo;G=frisch();taste.forEach(t=>t.clear());setzeHz(herzNeu());$('karte').hidden=true;$('halt').hidden=false;pause=false;Musik.spiele('titel');knoepfe();schilder()}
function herzEnde(){const id=++lauf,solo=allein,a=hz.abstand,wir=solo?Name.von(0):Name.wer(0,1);pause=true;hz.phase='nach';$('halt').hidden=true;taste.forEach(t=>t.clear());melodien(.6);
  const s=el('p','','klein');s.textContent=hz.mit?Ü('Beim letzten Licht hat die Zauberin mitgeblinzelt. Sie verrät es keinem.'):solo?Ü(hatTasten()?'Mina hat mit dir zusammen losgelassen.':'Mina hat mit dir zusammen geblinzelt.'):a<.05?Ü(hatTasten()?'Ihr habt im selben Augenblick losgelassen.':'Ihr habt im selben Augenblick geblinzelt.'):Ü(hatTasten()?'Ihr habt zusammen losgelassen, nur {0} Sekunden auseinander.':'Zwischen euren Lidschlägen lagen nur {0} Sekunden.',a.toLocaleString(Sprache(),{minimumFractionDigits:2,maximumFractionDigits:2}));
  karte([el('h2','Ein Herz aus zwei Hälften'),...(wir?[Object.assign(el('p'),{textContent:wir})]:[]),el('p','Als ihr euch umdreht, steht da nur noch eine Mauer. Und daran hängt ein Plakat mit einem Herz.'),s],['Weiterfahren',()=>auftakt(solo)],['Noch ein Herz',()=>herzLos(solo),1],['Zum Titel',titel,1]);$('karte').classList.add('auftakt','zelt')}
/* ---------- Blickduell: drei kurze Runden gegeneinander, das Auge ist Schiedsrichter ----------
   du ist null, solange gefahren wird. Mit Gesicht: nicht blinzeln, nicht lachen, mach es nach. Mit Tasten gibt es statt Blinzeln und Lachen „Zieh!“.
   Niemand verliert an der Kamera: Erkennt sie bei jemandem das Blinzeln oder das Lächeln nicht, kommt still eine andere Runde */
let du=null;const duName=i=>Name.von(i)||(i?'Mina':Ü('Fernseher')),duPosen=()=>[...spiegelbar(),'links','rechts'],duZeigt=(i,w)=>w==='links'?f(i).steer<-.45:w==='rechts'?f(i).steer>.45:zeigt(i,w),duWas=i=>duPosen().find(w=>duZeigt(i,w))||'',
  duPose=w=>w==='links'?'Nach links!':w==='rechts'?'Nach rechts!':NAME[w],ruhig=i=>!duWas(i)&&Math.abs(f(i).steer)<.3;
/* Welche Runde wirklich geht: Blinzeln braucht bei beiden erkennbare Lider, Lachen bei beiden ein eingemessenes Lächeln */
function duArt(a){const lid=()=>!lidKann.includes(false),lach=()=>!ohne[0].has('freundlich')&&!ohne[1].has('freundlich');return a==='blinzeln'?(lid()?a:lach()?'lachen':'nach'):a==='lachen'?(lach()?a:lid()?'blinzeln':'nach'):a}
function duKarte(){const id=++lauf;setzeHz(null);pause=true;allein=Z.solo=false;G=frisch();$('halt').hidden=true;Musik.wecke();Musik.spiele('titel');
  karte([el('h2','Blickduell'),el('p','Drei kurze Runden gegeneinander. Das Auge ist Schiedsrichter.'),el('p',hatTasten()?'Nicht blinzeln, nicht lachen, mach es nach. Mit Tasten heißt es stattdessen: Zieh!':'Nicht blinzeln, nicht lachen, mach es nach.','regel')],...(hatTasten()?[['Mit Gesicht',()=>gesicht(false,duKarte)],['Mit Tasten',duLos,1]]:[['Losspielen',duLos]]),['Zurück',()=>sitzt||hatTasten()?auftakt(false):titel(),1]);$('karte').classList.add('auftakt')}
function duLos(){lauf++;setzeHz(null);if(hatTasten())ohne.forEach(o=>o.clear());Musik.wecke();wach();allein=Z.solo=false;G=frisch();taste.forEach(t=>t.clear());const cam=!hatTasten();
  du={runden:cam?['blinzeln','lachen','nach']:['zieh','nach','zieh'],nr:-1,pkt:[0,0],lid:1,satz:'',satzT:0,wind:0,r:{}};document.body.classList.add('duell');$('karte').hidden=true;$('halt').hidden=false;pause=false;fehlt=0;Musik.spiele('knister');knoepfe();schilder();duRunde()}
function duRunde(){du.nr++;if(du.nr>2)return duEnde();du.art=duArt(du.runden[du.nr]);du.phase='vor';du.t=0;du.lid=1;du.wind=0;du.r={probe:[false,false],zu:[0,0],weg:[0,0],lach:[0,0],strich:[0,0],zug:0,vor:du.nr%2,alt:'',T:2.6+Math.random()*3.4,finte:du.nr>1&&du.art==='zieh'?1.2+Math.random():0};fx.ansage()}
/* aus: wer verloren hat (0, 1), 2 für unentschieden mit Punkt für beide, 3 ohne Punkt */
function duAus(wer,text,...w){const r=du.r;du.phase='aus';du.t=0;r.aus=wer;du.satz=Ü(text,...w);if(wer<2)du.pkt[1-wer]++;else if(wer===2){du.pkt[0]++;du.pkt[1]++}wer<2?fx.sieg():fx.gong();taste.forEach(t=>t.clear())}
function duSchritt(dt){const r=du.r,a=du.art,cam=!hatTasten();du.t+=dt;Musik.druck(du.phase==='lauf'?.6:.2);
  if(du.phase==='aus'){if(du.t>2.8)duRunde();return}
  if(du.phase==='vor'){ // Regel lesen. Vor dem Blinzeln blinzeln beide einmal zur Probe: So weiß das Auge, ob es die Lider überhaupt sieht
    if(a==='blinzeln'){for(const i of[0,1])if(lid(i)&&!r.probe[i]){r.probe[i]=true;fx.tick(.3+i*.2)}
      if(du.t>7&&!(r.probe[0]&&r.probe[1])){for(const i of[0,1])if(!r.probe[i])lidKann[i]=false;du.art=duArt('blinzeln');du.t=0;return}
      if(r.probe[0]&&r.probe[1]){r.klar=(r.klar||0)+dt;if(r.klar>2.4&&!lid(0)&&!lid(1)){du.phase='lauf';du.t=0;fx.gong()}
        // Liest die Kamera bei jemandem dauernd „zu“ (Brille, schmale Augen), kommt still eine andere Runde
        else if(r.klar>8){for(const i of[0,1])if(lid(i))lidKann[i]=false;du.art=duArt('blinzeln');du.t=0}}return}
    if(du.t>4.6&&(a!=='nach'||ruhig(0)&&ruhig(1)||du.t>7)){du.phase='lauf';du.t=0;r.zugT=0;fx.gong()}return}
  if(a==='blinzeln'||a==='lachen'){const lach=a==='lachen';du.wind=du.t>15&&!lach?1:0;if(du.t>15&&du.t-dt<=15&&!lach)pop('Das Auge pustet.','#d8cdc6');
    for(const i of[0,1]){r.zu[i]=!lach&&lid(i)?r.zu[i]+dt:0;r.weg[i]=Math.abs(f(i).steer)>.55?r.weg[i]+dt:0;r.lach[i]=lach&&zeigt(i,'freundlich')?r.lach[i]+dt:0}
    const raus=[0,1].map(i=>r.zu[i]>.07?'{0} hat geblinzelt.':r.lach[i]>.3?'{0} hat gelacht. Schön war es trotzdem.':r.weg[i]>.5?'{0} hat weggeschaut.':'');
    // Wer fast gleichzeitig nachgibt, teilt sich den Punkt
    if(raus[0]||raus[1]){r.erst??=du.t;r.wer??=raus[0]?0:1;r.wie??=raus[r.wer];if(raus[0]&&raus[1])return duAus(2,'Gleichzeitig! Ein Punkt für jeden.');if(du.t-r.erst>.15)return duAus(r.wer,r.wie,duName(r.wer))}
    else if(r.erst!=null&&du.t-r.erst>.15)return duAus(r.wer,r.wie,duName(r.wer));
    if(du.t>(lach?20:25))duAus(2,'Beide stur. Ein Punkt für jeden.');return}
  if(a==='zieh'){const d=[0,1].map(i=>taste[i].has('zu')||cam&&lid(i));du.lid=du.t>=r.T?0:r.finte&&Math.abs(du.t-r.finte)<.12?.5:1;if(du.t>=r.T&&du.t-dt<r.T){pop('Jetzt!');fx.konter()}
    if(du.t<r.T){if(d[0]&&d[1])return duAus(3,'Beide zu früh. Das Auge zwinkert.');for(const i of[0,1])if(d[i])return duAus(i,'{0} war zu früh.',duName(i))}
    else{if(d[0]&&d[1])return duAus(2,'Gleichzeitig! Ein Punkt für jeden.');for(const i of[0,1])if(d[i])return duAus(1-i,'{0} war schneller.',duName(i));if(du.t>r.T+4)duAus(3,'Keiner hat gedrückt. Das Auge ist beleidigt.')}return}
  // Mach es nach: abwechselnd macht einer vor, der andere hat immer weniger Zeit. Vier Züge, bei Gleichstand zwei mehr
  r.zugT+=dt;const v=r.vor,n=1-v;
  if(!r.pose){const w=duWas(v);r.halt=w&&w!==r.alt&&w===r.kand?r.halt+dt:0;r.kand=w;if(r.halt>.45){r.pose=w;r.zugT=0;r.halt=0;fx.gut()}else if(r.zugT>6){r.strich[v]++;pop('Nichts vorgemacht.','#f0a062');fx.aus();duZug()}return}
  r.halt=duZeigt(n,r.pose)?r.halt+dt:0;r.frist=Math.max(1.6,3-r.zug*.3);if(r.halt>.25){pop('Nachgemacht!');fx.perfekt(r.zug);duZug()}else if(r.zugT>r.frist){r.strich[n]++;pop('Daneben!','#f0a062');fx.autsch();duZug()}}
function duZug(){const r=du.r;r.alt=r.pose||r.alt;r.pose='';r.kand='';r.halt=0;r.zugT=-.9;r.zug++;r.vor=1-r.vor;const[a,b]=r.strich;
  if(r.zug>=4&&(a!==b||r.zug>=6))a===b?duAus(2,'Beide stur. Ein Punkt für jeden.'):duAus(a>b?0:1,'Punkt für {0}.',duName(a>b?1:0))}
function duEnde(){const id=++lauf,[a,b]=du.pkt,sieg=a===b?-1:a>b?0:1,z=(t,...w)=>Object.assign(el('p'),{textContent:Ü(t,...w)});pause=true;du.phase='ende';$('halt').hidden=true;taste.forEach(t=>t.clear());fx.sieg();Musik.spiele('titel');try{const l=JSON.parse(lese('erfolge','[]'));if(Array.isArray(l)&&!l.includes('zwei')){l.push('zwei');merke('erfolge',JSON.stringify(l))}}catch{}
  const st=Object.assign(el('p','','stand'),{textContent:`${duName(0)} ${a} : ${b} ${duName(1)}`});
  karte([el('h2','Blickduell'),st,...(sieg<0?[z('Unentschieden. Zuerst geblinzelt hat das Auge.')]:[z('{0} gewinnt das Blickduell.',duName(sieg)),z('{0} hat dafür den wärmeren Blick.',duName(1-sieg))])],['Revanche',duLos],['Zurück',()=>auftakt(false),1],['Zum Titel',titel,1]);$('karte').classList.add('auftakt')}
/* Blicke sind Licht, wie eine Taschenlampe im Tal. Nur Bild, keine Regel: Beide böse, und die Kegel heben sich in der Mitte funkelnd auf. Beide freundlich, und das Licht schwingt zusammen
   und macht die Nacht hell. Augen zu oder weggeschaut: Kegel aus. Alles blendet langsam, damit auch schnelles Tippen nie blitzt */
const BLICK=[{von:[75.7,86.3],y:130.6,rand:114,ziel:166,dreh:8,c:[103,191,166]},{von:[191.4,178.6],y:133.7,rand:162,ziel:110,dreh:5,c:[240,160,98]}],TREFF=138;
function duBlicke(){const dt=clamp(uhr-(du.ku??uhr),0,.1),q=(a,z,v)=>a+(z-a)*(1-Math.exp(-dt*v));du.ku=uhr;du.k??=[0,1].map(()=>({an:0,b:0,l:0}));
  du.k.forEach((k,i)=>{const an=Z.P[i].da&&!lid(i)&&Math.abs(f(i).steer)<.42;k.an=q(k.an,+an,an?3.5:5);k.b=q(k.b,+(an&&zeigt(i,'boese')),3);k.l=q(k.l,+(an&&zeigt(i,'freundlich')),3)});
  const[a,b]=du.k,an=Math.min(a.an,b.an);return{k:du.k,streit:an*Math.min(a.b,b.b),klang:an*Math.min(a.l,b.l)}}
const duFarbe=(i,k)=>'#'+BLICK[i].c.map((c,n)=>Math.round(mix(mix(c,[240,40,50][n],k.b),[251,200,120][n],k.l)).toString(16).padStart(2,'0')).join('');
function duKegel(g,B,t){const s=ruhe?0:Math.sin(t*1.7);g.save();g.globalCompositeOperation='lighter';
  B.k.forEach((k,i)=>{if(k.an<.02)return;const o=BLICK[i],r=i?-1:1,c=duFarbe(i,k),d=o.dreh*f(i).steer,x1=mix(o.ziel,TREFF-r*7,B.streit),w=mix(12,15,Math.max(k.l,B.klang))+B.klang*(2+s*2),y1=132+B.klang*s*r*3;
    g.globalAlpha=k.an*(.34+k.b*.12);for(const e of o.von)P(g,lin(g,e+d,0,x1,0,c+'ee',c+'aa',c+Math.round(mix(40,150,B.streit)).toString(16)),[e+d,o.y-1,x1,y1-w,x1+r*2,y1,x1,y1+w,e+d,o.y+1])});
  g.restore();
  if(B.streit>.03){g.globalAlpha=B.streit*.75;E(g,'#0b0712',TREFF,132,6,17);for(let i=0;i<16;i++){const p=ruhe?hash(i+4):(hash(i+4)+t*(.25+hash(i)*.15))%1,x=TREFF+(i%2?1:-1)*(1+p*9)|0,y=134+(i/15-.5)*30-p*6|0;g.globalAlpha=B.streit*Math.sin(p*Math.PI);if(i%3<2){R(g,'#fbd28a',x-1,y,3,1);R(g,'#fbd28a',x,y-1,1,3)}R(g,'#fff3cf',x,y,1,1)}}
  if(B.klang>.03){g.globalAlpha=B.klang;for(let x=BLICK[0].rand;x<BLICK[1].rand;x++){const u=Math.sin((x-114)/48*Math.PI),v=Math.sin(x*.26-(ruhe?0:t*1.7))*8*u;R(g,'#d9735a',x,132-v|0,1,1);R(g,'#f0a062',x,132+v|0,1,1)}}
  g.globalAlpha=1}
/* Der Anfang des Strahls, vom Auge bis zum Rand des Kopfes, liegt nur als Hauch darüber: Das Gesicht bleibt lesbar */
function duSchein(g,B){B.k.forEach((k,i)=>{if(k.an<.02)return;const o=BLICK[i],c=duFarbe(i,k),d=o.dreh*f(i).steer,e=o.von[1]+d-(i?4.5:-4),q=(o.rand-e)/(o.ziel-e)*12;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=k.an*.3;P(g,c,[e,o.y-1,o.rand,o.y-q,o.rand,o.y+q,e,o.y+1]);g.restore()})}
/* Der Hintergrund steht still und wird nur einmal gemalt. Das spart mehr, als die Kegel kosten */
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
function duAnzeige(){const r=du.r,a=du.art,P=du.phase,cam=!hatTasten(),T=['',''],an=[false,false];let ruf='';$('punkte').textContent='';$('kette').textContent='';const davor=()=>{T[r.vor]='Mach etwas vor!';T[1-r.vor]='Mach es nach!'};
  if(P==='aus')ruf=du.satz;else if(P==='vor'){const probe=a==='blinzeln'&&!(r.probe[0]&&r.probe[1]);
    ruf=du.t<1.5?Ü({blinzeln:'Runde {0}: Nicht blinzeln!',lachen:'Runde {0}: Nicht lachen!',nach:'Runde {0}: Mach es nach!',zieh:'Runde {0}: Zieh!'}[a],du.nr+1):probe?'Blinzelt beide einmal zur Probe.':{blinzeln:'Augen auf! Wer zuerst blinzelt oder wegschaut, verliert.',lachen:'Wer zuerst lächelt, verliert. Grimassen sind erlaubt.',nach:'Einer macht ein Gesicht vor, der andere macht es nach. Es wird immer schneller.',zieh:'Drückt „Augen zu“, sobald das Auge blinzelt. Zu früh verliert.'}[a];
    if(a==='blinzeln')for(const i of[0,1]){T[i]=r.probe[i]?'Augen auf!':'Einmal blinzeln!';an[i]=!r.probe[i]}else if(a==='nach')davor();else T[0]=T[1]=a==='zieh'?'Warte auf das Auge!':'Bleib ernst!'}
  else if(a==='blinzeln'){T[0]=T[1]='Augen auf!';an[0]=an[1]=true}else if(a==='lachen'){T[0]=T[1]='Bleib ernst!';an[0]=an[1]=true}
  else if(a==='zieh'){T[0]=T[1]=du.t>=r.T?'Jetzt!':'Warte auf das Auge!';an[0]=an[1]=du.t>=r.T}
  else{const v=r.vor;if(r.pose){T[v]='';T[1-v]=duPose(r.pose)}else davor();an[v]=!r.pose&&r.zugT>=0;an[1-v]=!!r.pose;ruf=r.zugT<0?'':r.pose?Ü('{0} macht nach!',duName(1-v)):Ü('{0} macht vor!',duName(v))}
  // Wer gerade nichts zu tun hat, sieht seinen Stand
  [0,1].forEach(i=>{const e=$('w'+i);sage(i,T[i]||`${duName(i)}: ${du.pkt[i]}`);e.classList.toggle('tun',an[i]);e.classList.toggle('gut',P==='aus'&&(r.aus===2||r.aus===1-i))});$('ruf').classList.remove('rede');setze($('ruf'),ruf)}
function duBand(g,W,H){for(const i of[0,1])for(let k=0;k<3;k++){const x=i?W*.75-k*16+16:W*.25+k*16-16;E(g,'#0b0712',x,H*.5,7);E(g,du.pkt[i]>k?'#fbd28a':'#3a1c48',x,H*.5,5)}E(g,'#fff3cf',W/2,H*.5,9,6*du.lid+.5);E(g,'#b3202f',W/2,H*.5,3.6*du.lid);Bilder.raster(g,W,H)}
/* Gewertet wird nur, was zwei zusammen können: gemeinsam geschafft, gleichzeitig geguckt, hin und her gespielt. Wer von beiden schlechter war, steht nirgends */
// Beim Koffer muss der andere erst zuhören, da gilt auch noch eine Sekunde als gleichzeitig (G.fix)
function wertung(){
  const T=G.treffer,a=T.f[0]+T.m[0]+T.z[0],n=T.f[1]+T.m[1]+T.z[1],z=(G.zusammen||[]).filter(d=>d===d),alle=n?Math.round(a/n*100):0,ein=z.length?Math.round(100*(z.filter(d=>d<.45).length+(G.fix||0))/z.length):0,soll=[18,18,14][gang];
  const s=alle>=92&&ein>=60&&G.kbest>=soll?3:alle>=78&&(ein>=35||G.kbest>=soll)?2:1;
  return{alle,ein,kette:G.kbest,nah:z.length?Math.min(...z):null,stufe:s,tipp:s===3?(tempo<2?'Mehr Kabel gibt es nicht. Nur noch mehr Tempo.':'Mehr geht nicht. Außer noch mal.'):alle<(s===1?78:92)?'Für das nächste Kabel: Ruft euch früher zu, was kommt.':G.kbest<soll&&ein>=60?'Für das nächste Kabel: eine längere Kette. Immer abwechselnd, ohne Fehler.':'Für das nächste Kabel: öfter gleichzeitig gucken. Zählt laut an!'}}
/* Nach jeder Nacht bleibt etwas im Wagen liegen. Es zeigt schon auf die nächste Fahrt */
const FUND=[['Im Wagen liegt eine kleine Lampe. Sie brennt nicht. Mina: „Die gehört in die Allee.“','die Lampe'],['Zwischen den Kissen steckt eine Fahrkarte. Gleis 3, kein Datum.','die Fahrkarte'],['Der Bahnwärter legt seine Pfeife in den Wagen. „Für die Rückfahrt.“','die Pfeife']];
function ende(gut){const neuFund=gut&&!lese('koop-fund-'+gang,'');if(neuFund)merke('koop-fund-'+gang,1);
  pause=true;$('halt').hidden=true;const id=lauf,w=wertung(),best=bestes(allein?'solo':'zwei'),neuR=gut&&G.punkte>+lese(best,0),vorher=kabel(gang),warAlle=[0,1,2].every(i=>kabel(i));
  if(neuR)merke(best,G.punkte);if(gut&&w.stufe>vorher)merke('koop-kabel-'+gang,w.stufe);gut?fx.sieg():fx.aus();if(!gut)Musik.spiele('stille');if(gut)melodien(1.6);const wir=allein?Name.von(0):Name.wer(0,1);
  const alle3=!warAlle&&[0,1,2].every(i=>kabel(i)),zeile=(t,...w)=>{const p=el('p');p.textContent=Ü(t,...w);return p},roh=(t,k)=>Object.assign(el('p','',k),{textContent:t}),offen=[1,2].map(k=>(gang+k)%3).find(i=>!kabel(i)),noch=()=>los(allein,G.start),wechsel=!allein&&!BAHN().mit;
  const heimwaerts=gut&&gang===2&&[0,1].every(i=>kabel(i)),weiter=offen===undefined?(gang+1)%3:offen,naechste=[Ü('Weiter: {0}',Ü(BAHNEN[weiter].name)),()=>auftakt(allein,weiter)];
  setTimeout(()=>{if(id!==lauf)return;
    if(gut){const k=el('div','','kabel');k.setAttribute('role','img');k.setAttribute('aria-label',w.stufe+'/3');for(let i=0;i<3;i++)k.append(el('i','',i<w.stufe?'an':''));
      const bester=w.nah===null?'':w.nah<.05?Ü('Euer bester Moment: auf den Lidschlag gleichzeitig.'):Ü('Euer bester Moment: nur {0} Sekunden auseinander.',w.nah.toLocaleString(Sprache(),{minimumFractionDigits:2,maximumFractionDigits:2}));
      karte([el('h2',neuR?'Angekommen! Neuer Rekord!':'Angekommen!'),...(wir?[roh(wir)]:[]),...BAHN().ende.map(s=>el('p',s)),...(neuFund?[el('p',FUND[gang][0],'klein')]:[]),k,zeile('Ihr seid: {0}',Ü(['','Zusammengerauft','Ein gutes Gespann','Ein Herz und ein Kabel'][w.stufe])),
        roh([Ü('{0} Punkte',G.punkte.toLocaleString(Sprache())),Ü('Zusammen geschafft: {0} %.',w.alle),Ü('Gleichzeitig geguckt: {0} %.',w.ein),Ü('Längste Kette: {0}',w.kette)].join(' · '),'klein'),...(bester&&!allein&&!neuFund?[roh(bester,'klein')]:[]),el('p',w.tipp,'regel'),...(gang<2?[codeZeile('Code für die nächste Nacht: {0}',gang+1)]:[])],
        ...(heimwaerts?[['Heimfahrt',()=>heim(allein)],['Noch mal',noch,1]]:offen!==undefined?[naechste,['Noch mal',noch,1]]:[['Noch mal',noch],[...naechste,1]]),...(wechsel?[['Rollen tauschen',()=>los(false,!G.start),1]]:[]),['Zum Zelt',()=>herzKarte(allein),1],['Zum Titel',titel,1])}
    else karte([el('h2','Bild weg!'),el('p','Mina haut mal drauf. Dann geht es wieder.'),zeile('So weit seid ihr gekommen: {0} %.',Math.min(99,Math.round(100*G.t/G.obj.at(-1).t))),el('p',allein?'Tipp: Schau auf die Ansage bei deinem Gesicht. Sie sagt dir immer, was als Nächstes dran ist.':'Tipp: Jeder schaut auf die eigene Ansage. Und ruft euch laut zu, was kommt.')],...(tempo?[['Gemütlicher noch mal',()=>{tempo--;merke('koop-tempo',tempo);noch()}]]:[]),['Noch mal',noch,...(tempo?[1]:[])],['Zum Titel',titel,1]);
    $('karte').classList.toggle('ziel',gut)},gut?8200:700)}
/* Nach der dritten Nacht: kein Zählen mehr, nur noch heim. Das Bild vom Bahnsteig läuft dahinter weiter */
function heim(solo){const n=[0,1,2].reduce((s,i)=>s+kabel(i),0),k=el('div','','kabel neun'),hin=n>8?0:[0,1,2].find(i=>kabel(i)<3);k.setAttribute('role','img');k.setAttribute('aria-label',n+'/9');for(let i=0;i<9;i++)k.append(el('i','',i%3<kabel(i/3|0)?'an':''));
  const p=el('p','','regel');p.textContent=n>8?Ü('Alle neun Kabel stecken. Mehr passen an keinen Fernseher.'):Ü('Kabel: {0} von 9. Die Nächte laufen nicht weg.',n);
  karte([el('h2','Drei Nächte'),el('p','Drei Nächte, drei Fahrten. Das Auge schläft, die Lampen sind aus, am Bahnhof brennt Licht. Mina: „Und morgen?“'),el('p','Fernseher: „Morgen senden wir wieder. Gleiche Welle.“'),k,p],[Ü('Weiter: {0}',Ü(BAHNEN[hin].name)),()=>auftakt(solo,hin)],['Zum Zelt',()=>herzKarte(solo),1],['Zum Titel',titel,1]);$('karte').classList.add('ziel')}
/* Pause und Ton sitzen im Spiel rechts oben im Bild, auf den Karten am Rand */
const platz=()=>{const b=$('bild'),k=$('knoepfe');schmal=b.clientWidth<b.clientHeight*1.15;k.style.setProperty('--r',$('karte').hidden?Math.max(0,innerWidth-b.offsetLeft-b.offsetWidth)+'px':'0px');k.style.top=$('karte').hidden?`calc(${Math.max(0,b.offsetTop)+4}px + env(safe-area-inset-top))`:''};
addEventListener('resize',platz);new MutationObserver(platz).observe($('karte'),{attributes:true,attributeFilter:['hidden']});
$('halt').onclick=anhalten;/* App gewechselt: Pause, und die Kamera geht wirklich aus. Wer schon eingerichtet ist, bekommt sie beim Zurückkommen wieder. Mitten im Einrichten geht es zum Titel */
let kamRuht=false,kamHolt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){anhalten();if(Z.modus==='kamera'||kamHolt){if(sitzt){kamRuht=true;Zwei.stopp()}else titel()}}else{if(!pause)wach();if(kamRuht){kamRuht=false;kamHolt++;Zwei.kamera().catch(()=>Z.beiEnde?.()).finally(()=>kamHolt--)}}});
/* Ton: dieselben Einstellungen wie im Spiel */
let ton=3;{const z=k=>{const v=+lese(k,100);return v>=0&&v<=100?v/100:1};Musik.laut(z('lautM'),z('lautF'));const k=lese('klang','synth');Musik.klang(['beides','akustik'].includes(k)?k:'synth')}
$('ton').onclick=()=>{ton=ton?0:3;Musik.wecke();Musik.ton(ton);$('ton').setAttribute('aria-pressed',!!ton);try{sessionStorage.setItem('tonwahl',ton)}catch{}};try{if(sessionStorage.getItem('tonwahl')==='0'){ton=0;Musik.ton(0);$('ton').setAttribute('aria-pressed',false)}}catch{} // stumm bleibt stumm, auch nach dem Wechsel der Spielart
/* ---------- Tasten: links WASD, rechts Pfeile und Ziffern ---------- */
const TAST={KeyA:[0,'links'],KeyD:[0,'rechts'],KeyW:[0,'staunen'],KeyS:[0,'boese'],KeyE:[0,'freundlich'],KeyQ:[0,'zu'],KeyL:[1,'zu'],ArrowLeft:[1,'links'],ArrowRight:[1,'rechts'],ArrowUp:[1,'staunen'],ArrowDown:[1,'boese'],ShiftRight:[1,'freundlich'],Enter:[1,'freundlich']};
addEventListener('keydown',e=>{if(e.code==='Escape')return pause?$('karte').hidden?0:$('halt').hidden?titel():weiter():anhalten();const t=TAST[e.code];if(t&&!pause){taste[allein?0:t[0]].add(t[1]);e.preventDefault()}});addEventListener('keyup',e=>{const t=TAST[e.code];if(t)taste[allein?0:t[0]].delete(t[1])});addEventListener('blur',()=>taste.forEach(t=>t.clear()));
function knoepfe(){[0,1].forEach(i=>{const e=$('w'+i).querySelector('.tasten');e.hidden=Z.modus==='kamera'||i&&allein;if(e.children.length)return [2,4,5].forEach((k,n)=>e.children[k].lastChild.textContent=Ü((hz?['Runter','Hoch','Loslassen']:['Böse','Brauen','Augen zu'])[n]));for(const[k,n,t]of[['links','Links','A←'],['rechts','Rechts','D→'],['boese','Böse','S↓'],['freundlich','Lieb','E⏎'],['staunen','Brauen','W↑'],['zu','Augen zu','QL']]){const b=document.createElement('button'),q=document.createElement('kbd');q.textContent=i&&'←→'.includes(t[i])?'':t[i];b.append(q,Ü(n));if(k==='links'||k==='rechts')Pikto(b,n);b.onpointerdown=v=>{b.setPointerCapture(v.pointerId);taste[i].add(k);b.classList.add('an')};b.onpointerup=b.onpointercancel=()=>{taste[i].delete(k);b.classList.remove('an')};e.append(b)}if(hz)knoepfe()})}
window.koop={g:()=>G,hz:()=>hz,du:()=>du,duKarte,duLos,herzKarte,herzLos,los,auftakt,gang:n=>{gang=n},lidKann,Zwei,ohne,tempo:n=>{tempo=n},zustand:()=>({pause,allein,uhr})};document.documentElement.lang=Sprache();uebersetze(document.body);
/* Mit einem Code von der Startseite: gleich die richtige Nacht */
{const w=Sprung.hole(),s=/^nacht([0-5])$/.exec(w);if(s){gang=s[1]%3;codeNacht=s[1]>2?'solo':'zwei'}titel();if(w==='duell')duKarte()}requestAnimationFrame(bild);
})();
