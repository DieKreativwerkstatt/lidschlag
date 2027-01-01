/* Zu zweit, live: eine Strecke, zwei Gesichter. Der Fernseher schaut, Mina lenkt. Allein lenkt Mina selbst und fragt nach dem Weg. Alle Texte laufen über Ü */
(()=>{
const {R,P,E,L,lin,rad,glow,himmel,sterne,werk,rauch,schlot,selbst,kuh,hund,hash,mix,clamp}=Bilder.T,{Z,taste}=Zwei,$=i=>document.getElementById(i),fx=Musik.fx;
const NAME={boese:'Böse gucken',freundlich:'Freundlich gucken',staunen:'Brauen hoch',kopf:'Kopf drehen'},VOR=3.4;
/* Die Strecke wird vor jeder Fahrt neu gemischt. Fest sind nur die Stellen, an denen beide zusammen gucken.
   t: Sekunde der Ankunft, a: Art, s: Spuren von -1 bis 1, w: verlangte Miene, sek: so lange halten, frage: allein fragt Mina hier nach dem Weg */
const zuf=l=>l[Math.random()*l.length|0];
function strecke(){
  const T=['boese','freundlich','staunen'].sort(()=>Math.random()-.5),fest=[[28,'tor',T[0],.7],[45,'echo','',.35],[62,'dunkel','',2.2],[65,'tausch'],[88,'blick','',1.1],[88.1,'tausch'],[105,'kuh','staunen',.6],[122,'tor',T[1],.7],[126,'blick','',1.1],[140,'auge','boese',1.8],[142.5,'auge','freundlich',2]],L=[];
  const eng=[2.9,2.4,1.7][tempo],stuecke=[[4,24.5],[31.2,41],[49,58.3],[68.5,84.4],[91.6,101.4],[108.4,118.4],[129.4,136.2]];let fragen=0,alt='';const vorlauf=1.4*TEMPO[tempo][1]; // so lange vor einem Rohr ist die Spur frei, damit „Hopp!“ rechtzeitig zu lesen ist
  for(const[nr,[von,bis]]of stuecke.entries()){
    // rechts: Mina lenkt und hüpft
    let letzt=-9;for(let t=von,n=0;t<bis;t+=eng*(nr>1?.78:nr?.9:1.05)+Math.random()*.5,n++){let a=!nr&&n<2?'keks':zuf(['schrott','schrott','schrott','rohr','keks']);if(a==='rohr'){if(alt==='rohr'||Math.max(t,letzt+vorlauf)>=bis)a='schrott';else t=Math.max(t,letzt+vorlauf)}alt=a;letzt=t;
      if(a==='schrott'){const s=zuf([[-1,0],[0,1],[0,1],[-1,0],[-1,1],...(nr<2?[[1],[-1],[0]]:[])]),frage=s.length>1&&s.includes(0)&&t>10&&nr!==3&&fragen<7&&Math.random()<.6;if(frage)fragen++;L.push({t,a,s,frage,hoch:Math.random()<.4})}
      else L.push({t,a,s:a==='rohr'?[-1,0,1]:[zuf([-1,0,1])]})}
    // links: der Fernseher schaut
    for(let t=von+(nr?.6:5.5);t<bis;t+=eng*(nr?1:1.5)+.4+Math.random()*.8)L.push({t,a:Math.random()<(nr?.68:.6)?'motte':'hund',s:[zuf([-1,0,1])]});
    // Schrottwand: Einer guckt sie auf, der andere fährt durch die Lücke. Drumherum bleibt es frei
    if(nr){const mitNebel=nr===2||nr===3||nr>4,t=von+2.6+Math.random()*(bis-von-(mitNebel?8.4:4.2)),frei=zuf([-1,0,1]);for(let i=L.length;i--;)if(L[i].t>t-2.6&&L[i].t<t+(L[i].a==='rohr'?Math.max(1.3,vorlauf):1.3))L.splice(i,1);L.push({t,a:'mauer',s:[-1,0,1].filter(k=>k!==frei)});
      // Nebel: Der Lenker sieht nichts, nur der andere bekommt die Ansage und muss rufen. So lange hat er sonst nichts zu tun
      if(mitNebel){for(let i=L.length;i--;)if((L[i].a==='motte'||L[i].a==='hund')&&L[i].t>t+1&&L[i].t<t+6.6)L.splice(i,1);L.push({t:t+1.2,a:'nebel',s:[0]});
        // Im Nebel muss „Hopp!“ erst gerufen werden. Rohre ohne genug Vorlauf werden dort zu Schrott
        const R=L.filter(o=>'schrott rohr keks mauer'.includes(o.a)).sort((a,b)=>a.t-b.t);R.forEach((o,i)=>{if(o.a==='rohr'&&o.t>t&&o.t<t+6.6&&i&&o.t-R[i-1].t<2*TEMPO[tempo][1]){o.a='schrott';o.s=zuf([[-1,0],[0,1]])}})}}}
  return[...L,...fest.map(([t,a,w,sek])=>({t,a,s:[0],w,sek}))].sort((a,b)=>a.t-b.t)}
const ZUS={tor:1,blick:1,kuh:1,auge:1,echo:1,dunkel:1},SCHADEN=[8,11,16];
/* Was die beiden unterwegs reden. Nur wenn gerade nichts Wichtiges zu sagen ist */
const REDE=[[.4,'Mina: „Festhalten. Der Wagen hat keine Bremse.“','Fernseher: „Guten Abend. Heute auf allen Kanälen: wir.“'],[28.6,'Mina: „Elf Jahre lagst du hier. Jetzt fahren wir einfach los.“','Fernseher: „Das Wetter: Es riecht nach Abenteuer. Und nach Müll.“'],[45.6,'Mina: „Du guckst wie jemand, den ich mag.“','Fernseher: „Endlich mal jemand, der zurückguckt.“'],[69,'Mina: „Riechst du den Fluss? Nachts ist er fast schön.“','Fernseher: „Der Mond hat auch nur einen Kanal. Aber einen guten.“'],[92.6,'Mina: „Das Auge hat uns gesehen. Es sah traurig aus.“'],[105.4,'Mina: „Wo fliegt die eigentlich immer hin?“','Fernseher: „Die Kuh hatte ich mal im Programm. Gute Quote.“'],[126.4,'Mina: „Gleich sind wir oben. Nicht mehr wegschauen, ja?“','Fernseher: „Ich hab ein bisschen Angst. Du auch? Gut.“']];
/* Drei Geschwindigkeiten. Schneller heißt auch: mehr auf der Straße, und Fehler tun mehr weh */
const TEMPO=[['Gemütlich',.8],['Normal',1],['Volle Röhre',1.25]],lese=(k,d)=>{try{return localStorage.getItem('lidschlag6-'+k)??d}catch{return d}},merke=(k,v)=>{try{localStorage.setItem('lidschlag6-'+k,v)}catch{}};
let tempo=Math.min(2,Math.max(0,+lese('koop-tempo',0)|0));
let G=null,allein=false,pause=true,uhr=0;
const neu=()=>({rede:REDE.map(([t,...l])=>[t,zuf(l)]),blind:0,nebel:0,schlaf:0,anlauf:0,frei:true,t:0,sp:0,x:0,hoch:0,hop:0,signal:100,punkte:0,serie:0,best:0,obj:strecke().map((o,i)=>({...o,i,wart:0,runde:0,k:0,k0:0,k1:0,fertig:false})),funken:[],wackel:0,strahl:0,farbe:'#f0443c',zus:[0,0],treffer:{f:[0,0],m:[0,0],z:[0,0]},fehl:0,wolle:null,ki:{x:0,frage:0},naeh:[],freund:0,aus:false,ziel:false});
/* f: Person 0 sitzt links (Fernseher), Person 1 rechts (Mina). wer: Rolle 0 guckt, Rolle 1 lenkt. Nach dem Rollentausch ist es umgekehrt */
const f=i=>Z.P[i].F,wer=r=>G.tausch?1-r:r,lid=i=>Math.min(f(i).lidL,f(i).lidR)>.6,MIENEN=['boese','freundlich','staunen'],
/* Wer eine Miene nicht kann, bekommt an ihrer Stelle eine andere. Kann jemand gar keine, zählt der Kopf */
ERSATZ={boese:['staunen','freundlich'],freundlich:['staunen','boese'],staunen:['freundlich','boese']},ohne=[new Set,new Set],miene=(i,w)=>!ohne[i].has(w)?w:ERSATZ[w].find(k=>!ohne[i].has(k))||'kopf',
zeigt=(i,w)=>{const m=miene(i,w);return m==='kopf'?Math.abs(f(i).steer)>.5:f(i)[m]>.5&&['boese','freundlich','staunen'].every(k=>k===m||f(i)[k]<=f(i)[m])};
const schaut=i=>{const s=(i?-1:1)*f(i).steer;return s>.45||!Z.P[i].da&&s>.12}; // zueinander gedreht. Verliert die Kamera das Gesicht dabei, zählt die angefangene Drehung
/* Beim Spiegeln nur Mienen, die beide können */
const spiegelbar=alt=>{const k=MIENEN.filter(m=>!ohne[0].has(m)&&!ohne[1].has(m));return k.length>1?k.filter(m=>m!==alt):k.length?k:MIENEN};
const zu=o=>o.a==='mauer'&&!o.offen,boeses=o=>(o.a==='motte'&&o.t-G.t<2.7)||(zu(o)&&o.t-G.t<3.2);
function pop(t,c='#fbd28a'){const e=$('pop');e.textContent=Ü(t);e.style.color=c;e.classList.remove('los');void e.offsetWidth;e.classList.add('los')}
const spritz=(x,y,c,n=16)=>{for(let i=0;i<n;i++)G.funken.push({x,y,vx:(Math.random()-.5)*90,vy:-Math.random()*80,c,l:.7})};
function gut(o,wer,p,text){G.serie++;G.best=Math.max(G.best,G.serie);G.punkte+=Math.round(p*(1+Math.min(10,G.serie)*.1));G.treffer[wer][0]++;G.treffer[wer][1]++;fx.perfekt(Math.min(7,G.serie-1));if(text)pop(text);o.fertig=o.gut=true}
function schlecht(o,wer,text,d=SCHADEN[tempo]){G.serie=0;G.fehl++;G.treffer[wer][1]++;G.signal=Math.max(0,G.signal-d);G.wackel=.5;fx.autsch();pop(text,'#f0a062');o.fertig=true}
/* Was als Nächstes ansteht, je Person */
const naechstes=q=>G.obj.filter(o=>!o.fertig&&o.t-G.t<VOR&&q(o)).sort((a,b)=>a.t-b.t)[0];
function mina(dt){ // Mina lenkt selbst: sie schaut voraus und nimmt die nächste freie Spur
  const k=G.ki,z=naechstes(o=>o.a==='schrott'||o.a==='keks'||o.a==='mauer'&&o.offen),h=f(0).steer;
  if(z&&z.a==='schrott'&&z.frage&&!z.gefragt){k.frage=z.i;if(Math.abs(h)>.5){z.gefragt=true;k.x=h<0?-1:1;fx.klick()}}
  else if(z&&!z.gefragt){const naehe=z.t-G.t<2.4;if(naehe){const frei=[-1,0,1].filter(s=>!z.s.includes(s));k.x=z.a==='keks'?z.s[0]:frei.sort((a,b)=>Math.abs(a-G.x)-Math.abs(b-G.x))[0]}}
  if(z&&z.frage&&!z.gefragt&&z.t-G.t<.7){z.gefragt=true;const frei=[-1,0,1].filter(s=>!z.s.includes(s));k.x=frei[0]} // im letzten Moment rettet sie sich selbst
  if(G.tausch)k.frage=-1;const F=f(1),zz=naechstes(o=>ZUS[o.a]),rohr=naechstes(o=>o.a==='rohr'),ziel={boese:0,freundlich:.15,staunen:0,steer:(k.x-G.x)*.6};
  k.zu=0;if(G.tausch&&!(zz&&zz.t-G.t<2.2)){const a=naechstes(o=>(o.a==='motte'||o.a==='hund')&&o.t-G.t<2.1||zu(o)&&o.t-G.t<2.8);ziel.steer=0;if(a){ziel.freundlich=0;ziel[a.a==='hund'?'freundlich':'boese']=1}}
  if(zz&&zz.t-G.t<2.6){if(zz.a==='blick')ziel.steer=schaut(0)?-1:-.2;else if(zz.a==='dunkel'){ziel.steer=0;k.zu=lid(0)?1:0}
    else if(zz.a==='echo'){ziel.freundlich=ziel.steer=0;if(zz.runde%2){k.vor??=zuf(spiegelbar(zz.alt));if(zz.wart>.5)ziel[k.vor]=1}else{k.vor=null;const m=spiegelbar(zz.alt).find(m=>zeigt(0,m));if(m)ziel[m]=1}}
    else if(zeigt(0,zz.w)){ziel.freundlich=0;ziel[zz.w]=1}} // sie macht mit, sobald du anfängst
  if(rohr&&!G.tausch&&rohr.t-G.t<.6*TEMPO[tempo][1])ziel.staunen=1;
  for(const n in ziel)F[n]+=(ziel[n]-F[n])*Math.min(1,dt*9);Z.P[1].da=true;F.lidL=F.lidR=k.zu||uhr%3.7<.12?1:0;
}
function schritt(dt){
  const o0=naechstes(o=>ZUS[o.a]);G.naeh=[o0];
  // An einem Tor bleibt der Wagen stehen, bis beide es geschafft haben. Nichts geht im Vorbeifahren verloren
  let halt=1;if(o0){const d=o0.t-G.t;if(d<.9)halt=Math.max(0,(d-.35)/.55)}
  // Vor einer Wand wird der Wagen langsamer, bis sie offen ist und der Lenker Zeit für die Lücke hatte
  const w=naechstes(o=>o.a==='mauer');if(w&&w.t-G.t<1.9&&(!w.offen||(w.seit+=dt)<1.2))halt*=.5;
  musik();if(G.zu){halt=0;G.schlaf+=dt;if(G.schlaf>5.5&&!G.ziel){G.ziel=true;G.zielT=uhr;ende(true)}}
  G.t+=dt*halt*TEMPO[tempo][1];G.sp=halt;G.blind=Math.max(0,G.blind-dt);G.nebel=Math.max(0,G.nebel-dt);if(allein)mina(dt);
  const blick=o0?.a==='blick'&&o0.t-G.t<2.4;
  const L=wer(1),ziel=allein&&L?G.ki.x:blick?G.x:f(L).steer<-.42?-1:f(L).steer>.42?1:0;G.x+=(ziel-G.x)*Math.min(1,dt*7);
  const hebt=zeigt(L,'staunen');if(!hebt)G.frei=true; // vor dem nächsten Hüpfer müssen die Brauen erst wieder runter
  // Wer der Ansage gleich folgt, hüpft trotzdem im richtigen Moment: Vor einem Rohr wartet der Sprung, bis es passt
  const ro=naechstes(o=>o.a==='rohr'),inS=ro?(ro.t-G.t)/TEMPO[tempo][1]:9;if(!hebt)G.hebtAb=null;else G.hebtAb??=G.t;if(ro&&inS<2.3&&hebt&&G.hebtAb>ro.t-2.9)G.wunsch=ro.i;const reif=ro&&inS<.45&&G.wunsch===ro.i;
  if(!o0&&(reif||hebt&&G.frei&&!((inS<1.4||G.wunsch===ro?.i)&&inS>=.45))&&G.hop<=0&&G.hoch===0){G.hop=.85;G.frei=false;G.wunsch=null;fx.gut()}
  if(G.hop>0){G.hop=Math.max(0,G.hop-dt);G.hoch=Math.sin((1-G.hop/.85)*Math.PI);if(G.hop===0)G.hoch=0}else if(G.hoch&&!zeigt(L,'staunen'))G.hoch=0;
  G.strahl=Math.max(0,G.strahl-dt*4);G.freund=Math.max(0,G.freund-dt);
  const A=wer(0),pa=A?'m':'f',pl=L?'m':'f';
  const feind=naechstes(boeses),tier=naechstes(o=>o.a==='hund'&&o.t-G.t<2.7);
  if(feind&&(!tier||feind.t<tier.t)){if(zeigt(A,'boese')){feind.k+=dt/.42;G.strahl=1;G.farbe='#f0443c';G.auf=feind}else feind.k=Math.max(0,feind.k-dt*.5);if(feind.k>=1&&feind.a==='mauer'){feind.offen=true;feind.seit=0;G.punkte+=150;G.treffer[pa][0]++;G.treffer[pa][1]++;pop('Lücke!');fx.konter();spritz(...lage(tiefe(feind)).slice(0,2),'#a79ca0',34)}else if(feind.k>=1){gut(feind,pa,150,'Verscheucht!');fx.konter();spritz(...ort(feind),'#fbd28a')}}
  if(tier&&(!feind||tier.t<=feind.t)){if(zeigt(A,'freundlich')){tier.k+=dt/.5;G.strahl=1;G.farbe='#fbd28a';G.auf=tier}else if(miene(A,'freundlich')!=='boese'&&f(A).boese>.5&&tier.t-G.t<1.6)tier.angst=true;if(tier.k>=1){gut(tier,pa,200,'Wuff!');G.freund=5;spritz(...ort(tier),'#fff3cf')}}
  if(o0&&o0.t-G.t<2.2){
    let an;
    if(o0.a==='echo'){ // einer macht vor, der andere macht nach, dreimal, jedes Mal eine andere Miene
      const v=o0.runde%2,m=spiegelbar(o0.alt).find(m=>f(v)[m]>.5&&MIENEN.every(k=>f(v)[k]<=f(v)[m]));o0.zeigt=m;an=[!!m&&(v===0||zeigt(0,m)),!!m&&(v===1||zeigt(1,m))];
      if(an[0]&&an[1]&&o0.k+dt/o0.sek>=1&&o0.runde<2){o0.runde++;o0.alt=m;o0.k=0;o0.wart=0;G.ki.vor=null;fx.gut();spritz(128,80,'#b4e6c6',20);an=[false,false]}}
    else an=o0.a==='blick'?[schaut(0),schaut(1)]:o0.a==='dunkel'?[lid(0),lid(1)]:[zeigt(0,o0.w),zeigt(1,o0.w)];G.zus=an.map(Number);
    an.forEach((a,i)=>{if(a&&o0['a'+i]==null)o0['a'+i]=uhr});
    if(an[0]&&an[1]){o0.k+=dt/o0.sek;G.strahl=1;G.farbe=o0.a==='blick'?'#f0443c':'#fbd28a';G.auf=o0;if((G.ton=(G.ton||0)+dt)>.18){G.ton=0;fx.laden(Math.min(1,o0.k))}}else o0.k=Math.max(0,o0.k-dt*.35);
    /* Niemand bleibt hängen: Wer es versucht, dem hilft Mina nach einer Weile. Wer gar nichts tut, dem geht das Signal aus */
    if(o0.a==='dunkel'&&(o0.warte=(o0.warte||0)+dt)>6&&!o0.fertig&&o0.k<1){o0.fertig=o0.gut=true;pop('Augen wieder auf!');fx.gong();G.t=Math.max(G.t,o0.t-.3)} // Lider erkennt nicht jede Kamera: nach dem Zählen geht es immer weiter
    if(o0.a==='blick'&&Z.P.some(p=>!p.da))o0.regt=true;
    if(!o0.fertig&&halt<.1){o0.wart+=dt;for(const i of allein?[0]:[0,1])if(Math.max(f(i).boese,f(i).freundlich,f(i).staunen,Math.abs(f(i).steer))>.3)o0.regt=true;
      if(o0.wart>9&&o0.k<.2){if(o0.regt){o0.fertig=o0.gut=true;G.serie=0;G.treffer.z[1]++;G.signal=Math.max(o0.a==='auge'?5:0,G.signal-25);pop(o0.a==='auge'?'Es blinzelt!':'Mina hilft nach!');fx.konter();G.t=Math.max(G.t,o0.t-.3);if(o0.a==='auge'&&o0.w==='freundlich')G.zu=1}else G.signal=Math.max(0,G.signal-dt*12)}}
    if(!o0.fertig&&o0.k>=1){const d=Math.abs(o0.a0-o0.a1),eins=d<.45;G.zusammen=(G.zusammen||[]).concat(d);gut(o0,'z',eins?500:300,(o0.a==='auge'&&o0.w==='freundlich'?'Es schläft ein.':{blick:'Gesehen!',kuh:'Muh!',auge:'Es blinzelt!',echo:'Wie im Spiegel!',dunkel:'Augen wieder auf!'}[o0.a])||(eins?'Wie aus einem Guss!':'Zusammen!'));fx.sieg();G.signal=Math.min(100,G.signal+(o0.a==='blick'?[35,22,16]:[12,9,7])[tempo]);spritz(128,90,'#fbd28a',50);G.t=Math.max(G.t,o0.t-.3);if(o0.a==='auge'&&o0.w==='freundlich')G.zu=1;if(o0.a==='dunkel')fx.gong()}
  }else G.zus=[0,0];
  for(const o of G.obj){if(o.fertig||G.t<o.t)continue;const drin=o.s.some(s=>Math.abs(s-G.x)<.55);
    if(o.a==='mauer')!o.offen||drin?schlecht(o,o.offen?pl:pa,'Rums!'):gut(o,pl,200,'Durch!');
    else if(o.a==='schrott')drin&&(o.hoch||G.hoch<.4)?schlecht(o,pl,'Rums!'):gut(o,pl,100);
    else if(o.a==='rohr')G.hoch>.25?gut(o,pl,150,'Hopp!'):schlecht(o,pl,'Autsch, Rohr!');
    else if(o.a==='keks'){if(drin)gut(o,pl,80,'Keks!');o.fertig=true}
    else if(o.a==='nebel'){o.fertig=true;G.nebel=4.6/TEMPO[tempo][1];if(allein&&G.tausch)G.freund=G.nebel;pop('Nebel!','#d8cdc6')}
    else if(o.a==='tausch'){o.fertig=true;G.tausch=!G.tausch;G.tauschT=uhr;G.hoch=G.hop=0;taste.forEach(t=>t.clear());pop(G.tausch?'Rollentausch!':'Zurückgetauscht!');fx.konter()}
    else if(o.a==='motte'){schlecht(o,pa,'Blick geklaut!');G.blind=2.6}
    else if(o.a==='hund'){o.fertig=true;G.treffer[pa][1]++;G.serie=0;pop('Weg ist er.','#d8cdc6')}}
  for(const q of G.funken){q.l-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=140*dt}G.funken=G.funken.filter(q=>q.l>0);G.wackel=Math.max(0,G.wackel-dt);
  Musik.druck(clamp(G.t/140*.7+Math.min(.3,G.serie*.03)));
  if(G.signal<=0&&!G.aus){G.aus=true;ende(false)}
}
/* Jeder Ort hat sein Stück, das Auge auch. Wenn es schläft, wird es still und hell */
const musik=()=>{const m=G.zu?'morgen':G.t>136.5?'auge':G.t>60.5&&G.t<103?'weg':'kampf';if(m!==G.stueck){G.stueck=m;Musik.spiele(m)}};
/* ---------- Bild ---------- */
const tiefe=o=>clamp((o.t-G.t)/VOR,-.08,1),lage=(z,s=0)=>{const k=(1-z)**2.2;return[128+s*(5+k*62),84+k*82,.12+k*.95]};
function ort(o){const[x,y,s]=lage(tiefe(o),o.s.length===1?o.s[0]:0);return[x,y-(o.a==='motte'?22*s+Math.sin(uhr*9)*3:8*s)]}
function gesichtchen(g,w,x,y,r){ // kleines Vorbild für die verlangte Miene
  E(g,'#0b0712',x,y,r+2);E(g,w==='boese'?'#d9735a':w==='freundlich'?'#fbd28a':'#67bfa6',x,y,r);for(const k of[-1,1]){E(g,'#0b0712',x+k*r*.38,y-r*.05,r*.13,w==='staunen'?r*.24:r*.15);L(g,'#0b0712',Math.max(1,r*.14),w==='boese'?[x+k*r*.15,y-r*.28,x+k*r*.62,y-r*.52]:w==='staunen'?[x+k*r*.18,y-r*.62,x+k*r*.6,y-r*.66]:[x+k*r*.2,y-r*.45,x+k*r*.6,y-r*.42])}
  if(w==='staunen')E(g,'#0b0712',x,y+r*.5,r*.16,r*.2);else{const u=w==='freundlich'?1:-1;L(g,'#0b0712',Math.max(1,r*.14),[x-r*.4,y+r*(.5-u*.1),x,y+r*(.5+u*.12),x+r*.4,y+r*(.5-u*.1)])}}
function ding(g,o){
  const z=tiefe(o),t=uhr;if(z>=1)return;
  if(ZUS[o.a]){const[x,y,s]=lage(z);if(o.gut&&o.a!=='kuh'&&!(o.a==='auge'&&o.w==='freundlich'))return;if(o.a==='auge'&&o.w==='freundlich'&&!G.obj[o.i-1].fertig)return;
    if(o.a==='tor'){const auf=o.k*30*s;P(g,'#2b2730',[x-84*s,y,x-84*s,y-86*s,x-70*s,y-86*s,x-70*s,y]);P(g,'#2b2730',[x+84*s,y,x+84*s,y-86*s,x+70*s,y-86*s,x+70*s,y]);
      for(const k of[-1,1]){const u=x+k*auf;R(g,lin(g,x-70*s,0,x+70*s,0,'#5a2a5a','#83395f','#5a2a5a'),k<0?u-70*s:u,y-80*s,70*s,80*s);for(let i=1;i<5;i++)R(g,'#241333',k<0?u-70*s:u,y-80*s+i*16*s,70*s,2*s)}const a=miene(0,o.w),b=miene(1,o.w);if(a===b)gesichtchen(g,a,x,y-44*s,21*s);else{gesichtchen(g,a,x-25*s,y-44*s,17*s);gesichtchen(g,b,x+25*s,y-44*s,17*s)}}
    if(o.a==='blick'){glow(g,x,y-40*s,60*s,'#f0443c',.5);const p=1+.08*Math.sin(t*7),r=17*s*p,yy=y-42*s;E(g,'#f0443c',x-r*.5,yy,r*.62);E(g,'#f0443c',x+r*.5,yy,r*.62);P(g,'#f0443c',[x-r*1.06,yy+r*.2,x+r*1.06,yy+r*.2,x,yy+r*1.35]);for(const k of[-1,1]){E(g,'#fff3cf',x+k*r*.45,yy+r*.05,r*.27);E(g,'#0b0712',x+k*r*.45-k*r*.12,yy+r*.05,r*.12)}}
    if(o.a==='echo'){const r=34*s,yy=y-52*s;glow(g,x,yy,60*s,'#67bfa6',.5);E(g,'#7a4a3a',x,yy,r+6*s,r*1.25+6*s);E(g,'#f0a062',x,yy,r+3*s,r*1.25+3*s);E(g,rad(g,x-r*.3,yy-r*.4,r*1.7,'#b4e6c6','#35908a','#1f666a'),x,yy,r,r*1.25);if(o.zeigt)gesichtchen(g,o.zeigt,x,yy,r*.62);for(let i=0;i<3;i++)E(g,i<o.runde||o.gut?'#fbd28a':'#241333',x+(i-1)*13*s,yy+r*1.25+13*s,4*s)}
    if(o.a==='dunkel'){for(let i=0;i<9;i++){const u=x+(hash(i)-.5)*190*s,v=y-(18+hash(i+4)*78)*s+Math.sin(t*1.6+i)*4,q=(5+hash(i+9)*6)*s,auf=t%4+hash(i)*3>4?.15:1;glow(g,u,v,q*3,'#f0443c',.35);E(g,'#fff3cf',u,v,q*1.35,q*auf);E(g,'#b3202f',u+Math.sin(t+i)*q*.3,v,q*.6,q*.8*auf)}}
    if(o.a==='kuh')kuh(g,o.gut?x+(uhr-(o.weg??=uhr))*160:x,y-52*s-(o.gut?(uhr-o.weg)*50:0),1.5*s,t);
    if(o.a==='auge'){const q=o.w==='freundlich'?.05:z;Bilder.T.augeGross(g,128,mix(60,82,1-q),mix(10,62,(1-q)**1.6),{bx:G.x*.5,by:Math.sin(t)*.2,lid:o.gut?0:1-Math.min(1,o.k)*(o.w==='boese'?.55:1),t,iris:['#fbd28a','#f0443c','#6e1424','#241333']});if(o.gut&&o.w==='freundlich'){const a=Math.min(1,G.schlaf);g.globalAlpha=a;const b=Math.sin(t*1.2)*1.5;L(g,'#3a1020',3,[80,86+b,100,97+b,128,101+b,156,97+b,176,86+b]);for(const k of[-2,-1,0,1,2])L(g,'#3a1020',2,[128+k*19,100+b-k*k*2.6,128+k*23,108+b-k*k*2.2]);g.globalAlpha=1}}
    return}
  if(o.a==='mauer'){for(const s0 of o.offen?o.s:[-1,0,1]){const[x,y,s]=lage(z,s0);E(g,'#0b071288',x,y,30*s,5*s);for(let i=0;i<14;i++){const u=hash(o.i*7+i+s0*3),v=i/14;g.save();g.translate(x+(u-.5)*46*s,y-v*62*s-5*s);g.rotate((u-.5)*2.4);R(g,['#4a4450','#756c76','#7a4a3a','#5a2a5a','#b04e5e','#1f666a'][i%6],-12*s,-6*s,24*s,12*s);R(g,'#170d22',-12*s,4*s,24*s,2*s);g.restore()}}
    const[x,y,s]=lage(z);if(!o.offen){if(o.k>0)glow(g,x,y-34*s,50*s,'#f0443c',o.k*.7);if(z<.92)gesichtchen(g,miene(wer(0),'boese'),x,y-36*s,Math.max(5,15*s))}return}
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
function male(ctx){
  const g=ctx,t=uhr,vor=G.t;g.save();if(G.wackel>0&&!ruhe)g.translate(Math.sin(t*60)*G.wackel*5,Math.cos(t*47)*G.wackel*3);
  /* Drei Orte: Müllhalde, Fluss, Raffinerie. Dazwischen wird es kurz dunkel */
  const gegend=vor<60.5?0:vor<103?1:2,n=clamp(vor/140);
  himmel(g,...[['#0b0712','#241333','#5a2a5a','#b04e5e','#f0a062'],['#0b0712','#101a33','#24305a','#1f666a','#67bfa6'],['#0b0712','#2a0f22','#6e1424','#b3202f','#f0a062']][gegend]);sterne(g,50,[60,90,40][gegend]);
  if(gegend===1){glow(g,205,30,40,'#fff3cf',.4);E(g,'#fff3cf',205,30,11);E(g,'#d8cdc6',201,27,2.5);E(g,'#d8cdc6',208,34,1.8)}
  g.save();g.translate(128,86);g.scale(1+n*.6,1+n*.6);g.translate(-128,-86);werk(g,86,40,gegend===2?'#83395f':'#5a2a5a',.7,0);werk(g,88,11,'#241333',.8);if(vor<136)schlot(g,128,88,40,t,G.zu?0:1);g.restore();rauch(g,60,62,t,gegend===2?'#6e1424':'#83395f');if(gegend===2)rauch(g,196,56,t+3,'#83395f');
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
  for(const o of G.obj.filter(o=>G.t<o.t+.25&&o.t-G.t<VOR).sort((a,b)=>b.t-a.t))ding(g,o);
  // Ein Hund an Bord zeigt mit Pfotenspuren, wo frei ist
  if(G.freund>0){const o=naechstes(o=>(o.a==='schrott'||o.a==='mauer'&&o.offen)&&o.t-G.t<VOR);if(o)for(const k of[-1,0,1])if(!o.s.includes(k))for(let i=0;i<7;i++){const[u,v,q]=lage(clamp((o.t-G.t)/VOR,0,1)*(i+.5)/7,k);g.globalAlpha=Math.min(1,G.freund)*.85;const d=(i%2?5:-5)*q;E(g,'#fbd28a',u+d,v,5*q,3.4*q);for(const m of[-1,0,1])E(g,'#fbd28a',u+d+m*4*q,v-(m?4:5.2)*q,1.7*q);g.globalAlpha=1}}
  // Eine durchgelassene Motte flattert Mina vor der Nase herum
  if(G.blind>0){const a=Math.min(1,G.blind*2);g.globalAlpha=a*.55;R(g,'#0b0712',-8,78,272,122);g.globalAlpha=a;for(let i=0;i<5;i++){const u=128+Math.sin(t*(1.3+i*.3)+i*2.1)*88,v=112+Math.cos(t*(1.7+i*.2)+i)*24,fl=ruhe?1:Math.sin(t*20+i)*.4+.8,q=1+hash(i)*.6;for(const k of[-1,1])P(g,i%2?'#756c76':'#a79ca0',[u,v,u+k*24*q*fl,v-15*q,u+k*20*q*fl,v+5*q,u+k*5*q,v+9*q]);E(g,'#4a4450',u,v,4*q,9*q)}g.globalAlpha=1}
  if(G.nebel>0){const a=Math.min(1,G.nebel,G.nebelT=Math.min(1,(G.nebelT||0)+.03));for(let i=0;i<16;i++){const u=((hash(i)*340+t*(6+hash(i+3)*10))%340)-42,v=84+(i%4)*17+hash(i+8)*8;g.globalAlpha=a*.42;E(g,i%3?'#8d8aa6':'#b9b4c8',u,v,46+hash(i+5)*26,13)}g.globalAlpha=1}else G.nebelT=0;
  // Mina und der Fernseher im Bollerwagen, mit den echten Gesichtern
  const x=128+G.x*62,hh=G.hoch*34,y=178-hh+(G.sp>.1?Math.abs(Math.sin(t*9))*1.2:0),T=allein||!Z.P[0].da?f(0):f(0);
  E(g,'#0b071299',x,182,40-G.hoch*8,6);if(G.freund>0){g.save();g.translate(x+(G.x>0?-52:52),182);g.scale(1.3,1.3);hund(g,0,0,t);g.restore()}
  if(G.strahl>0&&G.auf){const[u,v]=ZUS[G.auf.a]?[128,G.auf.a==='auge'?82:96]:ort(G.auf);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=G.strahl*(ruhe?.4:.8);const st=(a,b)=>P(g,G.farbe,[a-3,b,a+3,b,u+1,v,u-1,v]);const A=wer(0),b=ZUS[G.auf.a];if(b||!A){st(x-20,y-34);st(x-8,y-34)}if(b||A){st(x+21,y-30);st(x+31,y-30)}g.restore();glow(g,u,v,26,G.farbe,.7)}
  P(g,'#7a4a3a',[x-36,y-12,x+6,y-12,x+3,y,x-33,y]);R(g,'#b04e5e',x-36,y-12,42,2);for(const k of[-28,-2]){E(g,'#0b0712',x+k,y+1,6);E(g,'#756c76',x+k,y+1,2.4)}
  selbst(g,x-34,y-48,38,36,T,t);
  P(g,lin(g,x+12,0,x+40,0,'#f0a062','#d9735a','#83395f'),[x+19,y-20,x+33,y-20,x+39,y+3,x+13,y+3]);L(g,'#d9735a',5,[x+18,y-15,x+5,y-10]);minaKopf(g,x+26,y-29,14,f(1),t);
  for(const q of G.funken){g.fillStyle=q.c;g.fillRect(q.x|0,q.y|0,2,2)}
  {const d=Math.min(Math.abs(vor-60.5),Math.abs(vor-103)),z=G.naeh?.[0],dun=z?.a==='dunkel'&&z.t-G.t<2.4?.35+Math.min(1,z.k)*.5:0,a=Math.max(d<.7?1-d/.7:0,dun);if(a>0){g.globalAlpha=a;R(g,'#0b0712',-8,-8,272,208);g.globalAlpha=1}}
  g.restore();
  const m=G.ziel?uhr-G.zielT:0;if(m>1.2)Bilder.male(g,'morgen',uhr,{hp:1,hit:0,talk:0,steer:0,an:1,mina:1,F:f(0),ruhe});
  if(m>0){const a=clamp(m<1.2?m/1.2:1-(m-1.2)/2.2);if(a>0){g.globalAlpha=a;R(g,'#fff3cf',0,0,256,192);g.globalAlpha=1}} // langsam in den Morgen
  if(m<=1.2)Bilder.raster(g,256,192);
}
/* ---------- Anzeige ---------- */
const g0=$('szene').getContext('2d',{willReadFrequently:true}),gk=[0,1].map(i=>$('w'+i).querySelector('canvas').getContext('2d',{willReadFrequently:true})),setze=(e,t)=>{t=Ü(t);if(e.textContent!==t)e.textContent=t};
function anzeige(){
  gk.forEach((g,i)=>{if(i&&Z.P[1].da)minaBild(g,f(1),uhr);else Bilder.gesicht(g,72,60,f(i),uhr,Z.P[i].da?100:0,!Z.P[i].da);Bilder.raster(g,72,60)});if(!G)return;
  const z=naechstes(o=>ZUS[o.a]&&o.t-G.t<2.4),a=naechstes(o=>boeses(o)||o.a==='hund'&&o.t-G.t<2.7),b=naechstes(o=>(o.a==='schrott'||o.a==='rohr'||o.a==='keks')&&o.t-G.t<(o.a==='rohr'?2.8:2.4)||o.a==='mauer'&&o.t-G.t<3.2);
  const A=wer(0),kiLenkt=allein&&!G.tausch,kiGuckt=allein&&G.tausch;let tg='Freie Fahrt',hand=Z.modus!=='kamera',tl=kiLenkt?'Ich lenke!':hand?'Links und rechts lenkt':'Kopf drehen lenkt',ag=false,al=false,ruf='',rede='';
  if(z){ag=al=true;const m=[0,1].map(i=>z.w?NAME[miene(i,z.w)]:'');
    if(z.a==='blick'){ruf=allein?'Schau zu Mina!':'Guckt euch an!';if(hand){const x=['Drück „Rechts“!',allein?'Ich schau zu dir!':'Drück „Links“!'];tg=x[A];tl=x[1-A]}else tg=tl='Kopf zum anderen'}
    else if(z.a==='dunkel'){ruf=allein?'Augen zu und laut bis drei zählen!':'Augen zu und zusammen laut bis drei zählen!';tg=tl='Augen zu'}
    else if(z.a==='echo'){const v=z.runde%2;ruf=allein?(v?'Mach nach, was Mina macht!':'Mach etwas vor, Mina macht es nach!'):v?'Mina macht vor, der Fernseher macht nach!':'Der Fernseher macht vor, Mina macht nach!';const x=['Mach etwas vor!','Mach es nach!'];tg=x[v^A];tl=x[v^A^1];if(z.wart>1&&!z.zeigt&&MIENEN.some(m=>f(v)[m]>.6))ruf='Eine andere Miene!'}
    else{ruf=z.a==='auge'&&z.w==='freundlich'?'Und jetzt lieb. Es hat doch nur Angst.':m[0]===m[1]||allein?Ü(allein?'Zusammen mit Mina: {0}!':'Beide: {0}!',Ü(m[0])):'Zusammen!';tg=m[A];tl=m[1-A]}}
  else{if(a){ag=true;const w=a.a==='hund'?'freundlich':'boese',m=miene(A,w);tg=kiGuckt?'Ich gucke!':m===w?(w==='boese'?'Böse gucken!':'Freundlich gucken!'):NAME[m]}else if(kiGuckt)tg='Ich gucke!';
    if(b&&!kiLenkt){al=true;const frei=[-1,0,1].filter(s=>!b.s.includes(s)),h=miene(1-A,'staunen');tl=zu(b)?'Warte auf die Lücke!':b.a==='rohr'?((b.t-G.t)/TEMPO[tempo][1]>(!allein&&(G.nebel>.2||G.blind>.2)?2.2:1.5)?'Achtung, gleich ein Rohr!':h==='staunen'?'Brauen hoch: Hopp!':NAME[h]):b.a==='keks'?'Hol den Keks!':frei.includes(Math.round(G.x))?'Bleib so!':frei[0]===0?'In die Mitte!':frei.length>1?'Ausweichen!':frei[0]<0?'Nach links!':'Nach rechts!'}
    if(kiLenkt&&b&&b.a==='schrott'&&b.frage&&!b.gefragt){al=ag=true;tl=tg='Links oder rechts?!';ruf=hand?'Links oder rechts?!':'Mina: Links oder rechts? Zeig mit dem Kopf!'}
    else if(b&&zu(b)&&((G.wand??={})[A]??=b.i)===b.i)ruf='Eine Wand! Einer guckt sie auf, der andere fährt durch!'
    else if(G.tauschT&&uhr-G.tauschT<3.2)ruf=G.tausch?(allein?'Jetzt lenkst du! Mina guckt.':'Jetzt lenkt der Fernseher! Mina guckt.'):(allein?'Mina lenkt wieder, du guckst.':'Mina lenkt wieder, der Fernseher guckt.');
    else rede=G.rede.findLast?.(([t])=>G.t>=t&&G.t<t+3.4)?.[1]||''}
  // Nebel oder Motten vor Minas Nase: Die Ansage bekommt der andere und muss sie rufen
  const springt=b&&!z&&b.a==='rohr'&&(b.t-G.t)/TEMPO[tempo][1]<=1.5;if(springt&&!(G.nebel>.2||G.blind>.2))b.gesagt=true; // wer „Hopp!“ schon liest, behält es
  if(!allein&&b&&!zu(b)&&!z&&!b.gesagt&&(G.nebel>.2||G.blind>.2)){tg=Ü('Ruf laut: {0}',Ü(tl));ag=true;tl='Ich seh nichts! Wohin?';if(!ruf)ruf='Einer sagt an, der andere fährt!'}
  if(G.zu){tg=tl=ruf='';ag=al=false;rede=G.schlaf>1.4?'Mina: „Psst. Jetzt träumt es.“':''}if(G.ziel)rede='';if(G.anlauf>0){rede='';ruf=String(Math.ceil(G.anlauf))}
  const t0=A?tl:tg,t1=A?tg:tl,an0=A?al:ag,an1=A?ag:al;if(!ruf)ruf=rede;$('ruf').classList.toggle('rede',!!rede&&ruf===rede);
  setze($('w0').querySelector('p'),t0);setze($('w1').querySelector('p'),t1);$('w0').classList.toggle('tun',an0);$('w1').classList.toggle('tun',an1);[0,1].forEach(i=>$('w'+i).classList.toggle('gut',!!G.zus[i]||(i===A&&G.strahl>.9&&!z)));
  setze($('ruf'),ruf);{const z=G.punkte.toLocaleString(Sprache()),e=$('punkte');if(e.textContent!==z)e.textContent=z};$('signal').querySelector('i i').style.transform=`scaleX(${G.signal/100})`;
}
let vorher=0,ruhe=matchMedia('(prefers-reduced-motion:reduce)').matches||lese('ruhe','')==='1',fehlt=0;
/* ruhWahl ist die gespeicherte Wahl, ruhe gilt gerade: Solange das Nachtlicht leuchtet, sind Blitze und Wackeln gedämpft */
let ruhWahl=ruhe;const ruheNeu=()=>{ruhe=ruhWahl||Nachtlicht.leuchtet()};
Nachtlicht.start({gesichter:()=>Z.P.map(p=>p.weg<1?p.ort:null),viele:()=>!allein,beiWechsel:ruheNeu});
function bild(now){requestAnimationFrame(bild);const dt=Math.min(.05,(now-vorher)/1000||0);vorher=now;uhr+=dt;Zwei.takt(dt,allein);
  if(G&&!pause){const da=allein?Z.P[0].da:Z.P.every(p=>p.da)||naechstes(o=>ZUS[o.a]&&o.t-G.t<2.4)?.a==='blick';if(da&&fehlt>1)G.anlauf=Math.max(G.anlauf,1.8);fehlt=da?0:fehlt+dt;if(fehlt>.3)setze($('ruf'),allein?'Ich sehe dich nicht. Rück ins Bild!':Z.P.some(p=>p.da)?'Ich sehe nur ein Gesicht. Rückt zusammen!':'Ich sehe euch nicht!');else if(G.anlauf>0){const v=Math.ceil(G.anlauf);G.anlauf-=dt;if(Math.ceil(G.anlauf)<v)fx.tick(.5)}else schritt(dt)}
  if(G){male(g0)}if(!(fehlt>.3))anzeige()}
/* ---------- Karten ---------- */
const el=(art,text,klasse)=>{const e=document.createElement(art);if(text)e.textContent=Ü(text);if(klasse)e.className=klasse;return e};
function karte(teile,...knoepfe){const k=$('karte');k.hidden=false;k.classList.remove('ziel');k.replaceChildren(...teile);reihe(knoepfe,1)}
function reihe(knoepfe,fokus){const r=el('div','','reihe');for(const[t,tun,leise,an]of knoepfe){const b=el('button',t,leise?'leise':'');if(an!==undefined)b.setAttribute('aria-pressed',an);b.onclick=tun;r.append(b)}$('karte').append(r);if(fokus)r.querySelector('button')?.focus({preventScroll:true});return r}
const warte=s=>new Promise(r=>setTimeout(r,s*1000));
let lauf=0,sitzt='';const wach=Wach.an;
/* Namen mit den Augen morsen: Die Kamera läuft nur, solange das Fenster offen ist */
const NAMENSAUGE={async start(fort){const id=++lauf,ab=()=>{if(id!==lauf)throw Error('abgebrochen')};Musik.wecke();wach();allein=Z.solo=true;Z.beiEnde=()=>{};for(const p of Z.P){p.da=false;p.weg=9;p.roh=null}if(!await Zwei.kamera())throw Error('abgebrochen');ab();await Zwei.lade(fort);ab()},
  lid:()=>{const p=Z.P[0];return p.da&&p.roh&&p.weg<.6?(p.roh.lidL+p.roh.lidR)/2:null},stopp(){lauf++;Zwei.stopp();Wach.aus()}};
/* Über den Gesichtern steht der Spitzname, sonst die Rolle */
const schilder=()=>['Fernseher','Mina'].forEach((r,i)=>{$('w'+i).querySelector('b').textContent=!i||!allein?Name.mit(Ü(r),i):r});
const melodien=wann=>allein?Name.spiele(0,{wann}):Name.duo(0,1,wann);
function titel(){lauf++;pause=true;Zwei.stopp();Wach.aus();G=neu();$('halt').hidden=true;Musik.spiele('titel');const h=el('h1');h.textContent='LIDSCHLAG';
  karte([h,el('h2','Zu zweit auf der Rolle'),el('p','Zwei Gesichter, ein Bollerwagen. Links sitzt der Fernseher und guckt die Gefahren weg. Rechts sitzt Mina und lenkt mit dem Kopf.')],
  ['Zu zweit mit Gesicht',()=>gesicht(false)],['Allein mit Mina',()=>gesicht(true)]);
  reihe([['Zu zweit mit Tasten',()=>los(false),1],['Allein mit Tasten',()=>los(true),1],['Zum Spiel',()=>location.href='./',1]]);
  reihe(TEMPO.map(([n],i)=>[n,()=>{tempo=i;merke('koop-tempo',i);const y=$('karte').scrollTop;titel();$('karte').scrollTop=y},1,i===tempo]));
  reihe([['Ohne Wackeln und Blitze',()=>{ruhWahl=!ruhWahl;merke('ruhe',ruhWahl?1:0);ruheNeu();const y=$('karte').scrollTop;titel();$('karte').scrollTop=y},1,ruhWahl],['ASMR-Geräusche',()=>{Asmr.setze(!Asmr.an());const y=$('karte').scrollTop;titel();$('karte').scrollTop=y},1,Asmr.an()],[Nachtlicht.text(),e=>{Nachtlicht.weiter();e.target.textContent=Nachtlicht.text()},1],['Eure Namen',()=>Name.oeffne({plaetze:[Ü('Fernseher'),'Mina'],auge:NAMENSAUGE,danach:()=>{const y=$('karte').scrollTop;titel();$('karte').scrollTop=y}}),1],...(sitzt?[['Neu einrichten',()=>{const a=sitzt;sitzt='';gesicht(a==='solo')},1]]:[])]);
  for(const[k,n]of[['zwei','Zu zweit auf der Rolle'],['solo','Allein mit Mina']]){const b=+lese(`koop-best-${k}-${tempo}`,0);if(b){const p=el('p');p.textContent=Ü('Rekord: {0}',`${b.toLocaleString(Sprache())} (${Ü(n)}, ${Ü(TEMPO[tempo][0])})`);$('karte').append(p)}}
  $('karte').append(...['Achtung: Bildrauschen und Flackern. Bei Epilepsie bitte nicht ohne ärztlichen Rat spielen.','Nur filmen, wer einverstanden ist. Bei Kindern fragt ihr die Eltern. Die Bilder bleiben auf dem Gerät und werden nicht gespeichert.','Ab 6 Jahren (Angabe des Anbieters): leichter Grusel und Zeitdruck.'].map(t=>el('small',t)),Object.assign(el('a','Hinweise und Datenschutz'),{href:'hinweise.html'}))}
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
async function gesicht(solo){
  const id=++lauf;Musik.wecke();wach();allein=Z.solo=solo;const kennt=sitzt===(solo?'solo':'zwei');for(const p of Z.P){p.da=false;p.weg=9;p.ort=null;if(!kennt){p.ruhe=null;p.muster={...Lader.STD}}}if(!kennt){sitzt='';ohne.forEach(o=>o.clear())}const lp=el('p','Einen Moment.');karte([el('h2','Kamera startet'),lp],['Zurück',titel,1]);
  try{if(!await Zwei.kamera()||id!==lauf)return;await Zwei.lade(k=>lp.textContent=Ü('Gesichtserkennung lädt: {0} %',Math.round(k*100)));if(id!==lauf)return}catch(e){if(id!==lauf)return;Zwei.stopp();console.warn(e);karte([el('h2','Das hat nicht geklappt'),el('p',e.name==='NotAllowedError'?'Die Kamera ist nicht erlaubt.':'Kamera oder Gesichtserkennung lassen sich nicht starten.')],['Mit Tasten spielen',()=>los(solo)],['Zum Titel',titel,1]);return}
  Z.beiEnde=()=>{lauf++;pause=true;$('halt').hidden=true;karte([el('h2','Das hat nicht geklappt'),el('p','Kamera oder Gesichtserkennung lassen sich nicht starten.')],['Noch mal',()=>gesicht(solo)],['Mit Tasten spielen',()=>los(solo)],['Zum Titel',titel,1])};
  const alle=()=>solo?Z.P[0].da:Z.P.every(p=>p.da);
  karte(solo?[el('h2','Setz dich vor die Kamera')]:[el('h2','Rückt zusammen'),el('p','Links Fernseher, rechts Mina. Beide Gesichter müssen ins Bild.')],['Zurück',titel,1]);const wo=solo?[]:['Fernseher','Mina'].map(n=>{const e=el('p');e.dataset.n=Ü(n);return e});$('karte').querySelector('.reihe').before(...wo);let da=0;while(da<.6){await warte(.1);if(id!==lauf)return;wo.forEach((e,i)=>{const d=Z.P[i].da;e.className=d?'ja':'';setze(e,e.dataset.n+(d?' ✓':': …'))});da=alle()?da+.1:0}
  if(kennt||await einrichten(solo,id)){sitzt=solo?'solo':'zwei';fx.gong();los(solo)}
}
function los(solo){lauf++;if(Z.modus!=='kamera')ohne.forEach(o=>o.clear());Musik.wecke();wach();allein=solo;G=neu();G.anlauf=2.4;fehlt=0;$('karte').hidden=true;$('halt').hidden=false;pause=false;musik();knoepfe();schilder();melodien(.5)}
function weiter(){$('karte').hidden=true;G.anlauf=2.4;pause=false;Musik.wecke();wach()}
function anhalten(){if(pause||!G)return;pause=true;taste.forEach(t=>t.clear());karte([el('h2','Pause')],['Weiterspielen',weiter],['Von vorn',()=>los(allein),1],['Zum Titel',titel,1])}
function ende(gut){pause=true;$('halt').hidden=true;const id=lauf,T=G.treffer,q=([a,b])=>b?Math.round(a/b*100):100,z=G.zusammen||[],ein=z.length?Math.round(100*z.filter(d=>d<.45).length/z.length):0,best=`koop-best-${allein?'solo':'zwei'}-${tempo}`,neuR=gut&&G.punkte>+lese(best,0);if(neuR)merke(best,G.punkte);gut?fx.sieg():fx.aus();if(!gut)Musik.spiele('stille');if(gut)melodien(1.6);const wir=allein?Name.von(0):Name.wer(0,1);
  const zeile=(t,...w)=>{const p=el('p');p.textContent=Ü(t,...w);return p};
  setTimeout(()=>{if(id!==lauf)return;const alle=q([T.f[0]+T.m[0]+T.z[0],T.f[1]+T.m[1]+T.z[1]]);karte(gut?[el('h2',neuR?'Angekommen! Neuer Rekord!':'Angekommen!'),...(wir?[Object.assign(el('p'),{textContent:wir})]:[]),el('p','Mina: „Siehst du? Es schläft. Gut gemacht, wir zwei.“'),zeile('Ihr seid: {0}',Ü(alle>=92&&ein>=60?'Ein Herz und ein Kabel':alle>=75?'Ein gutes Gespann':'Zusammengerauft')),Object.assign(el('p'),{textContent:[Ü('{0} Punkte',G.punkte.toLocaleString(Sprache())),Ü('Zusammen geschafft: {0} %.',alle),Ü('Gleichzeitig geguckt: {0} %.',ein)].join(' · ')})]:[el('h2','Bild weg!'),el('p','Mina haut mal drauf. Dann geht es wieder.'),zeile('So weit seid ihr gekommen: {0} %.',Math.min(99,Math.round(100*G.t/G.obj.at(-1).t))),el('p',allein?'Tipp: Schau auf die Ansage bei deinem Gesicht. Sie sagt dir immer, was als Nächstes dran ist.':'Tipp: Jeder schaut auf die eigene Ansage. Und ruft euch laut zu, was kommt.')],...(!gut&&tempo?[['Gemütlicher noch mal',()=>{tempo--;merke('koop-tempo',tempo);los(allein)}]]:[]),['Noch mal',()=>los(allein),...(!gut&&tempo?[1]:[])],['Zum Titel',titel,1]);$('karte').classList.toggle('ziel',gut)},gut?8200:700)}
/* Pause und Ton sitzen im Spiel rechts oben im Bild, auf den Karten am Rand */
const platz=()=>{const b=$('bild'),k=$('knoepfe');k.style.setProperty('--r',$('karte').hidden?Math.max(0,innerWidth-b.offsetLeft-b.offsetWidth)+'px':'0px');k.style.top=$('karte').hidden?`calc(${Math.max(0,b.offsetTop)+4}px + env(safe-area-inset-top))`:''};
addEventListener('resize',platz);new MutationObserver(platz).observe($('karte'),{attributes:true,attributeFilter:['hidden']});
$('halt').onclick=anhalten;document.addEventListener('visibilitychange',()=>{if(document.hidden)anhalten();else if(!pause)wach()});
/* Ton: dieselben Einstellungen wie im Spiel */
let ton=3;{const z=k=>{const v=+lese(k,100);return v>=0&&v<=100?v/100:1};Musik.laut(z('lautM'),z('lautF'));const k=lese('klang','synth');Musik.klang(['beides','akustik'].includes(k)?k:'synth')}
$('ton').onclick=()=>{ton=ton?0:3;Musik.wecke();Musik.ton(ton);$('ton').setAttribute('aria-pressed',!!ton);try{sessionStorage.setItem('tonwahl',ton)}catch{}};try{if(sessionStorage.getItem('tonwahl')==='0'){ton=0;Musik.ton(0);$('ton').setAttribute('aria-pressed',false)}}catch{} // stumm bleibt stumm, auch nach dem Wechsel der Spielart
/* ---------- Tasten: links WASD, rechts Pfeile und Ziffern ---------- */
const TAST={KeyA:[0,'links'],KeyD:[0,'rechts'],KeyW:[0,'staunen'],KeyS:[0,'boese'],KeyE:[0,'freundlich'],KeyQ:[0,'zu'],KeyL:[1,'zu'],ArrowLeft:[1,'links'],ArrowRight:[1,'rechts'],ArrowUp:[1,'staunen'],ArrowDown:[1,'boese'],ShiftRight:[1,'freundlich'],Enter:[1,'freundlich']};
addEventListener('keydown',e=>{if(e.code==='Escape')return pause?$('karte').hidden?0:$('halt').hidden?titel():weiter():anhalten();const t=TAST[e.code];if(t&&!pause){taste[allein?0:t[0]].add(t[1]);e.preventDefault()}});addEventListener('keyup',e=>{const t=TAST[e.code];if(t)taste[allein?0:t[0]].delete(t[1])});addEventListener('blur',()=>taste.forEach(t=>t.clear()));
function knoepfe(){[0,1].forEach(i=>{const e=$('w'+i).querySelector('.tasten');e.hidden=Z.modus==='kamera'||i&&allein;if(e.children.length)return;for(const[k,n,t]of[['links','Links','A←'],['rechts','Rechts','D→'],['boese','Böse','S↓'],['freundlich','Lieb','E⏎'],['staunen','Brauen','W↑'],['zu','Augen zu','QL']]){const b=document.createElement('button'),q=document.createElement('kbd');q.textContent=t[i];b.append(q,Ü(n));b.onpointerdown=v=>{b.setPointerCapture(v.pointerId);taste[i].add(k);b.classList.add('an')};b.onpointerup=b.onpointercancel=()=>{taste[i].delete(k);b.classList.remove('an')};e.append(b)}})}
window.koop={g:()=>G,los,Zwei,ohne,tempo:n=>{tempo=n},zustand:()=>({pause,allein,uhr})};document.documentElement.lang=Sprache();uebersetze(document.body);titel();requestAnimationFrame(bild);
})();
