/* Artbook und Soundtrack zu Lidschlag: Volle Röhre. Bilder: werkstatt.js. Musik: ton/NNs.mp3 (Synthesizer) und ton/NNa.mp3 (Orchester). */
{
const $=i=>document.getElementById(i),ruhe=matchMedia('(prefers-reduced-motion:reduce)').matches;
const LEER={boese:0,freundlich:0,staunen:0,mund:0,spuck:0,lidL:0,lidR:0,steer:0};
const bau=(art,o={},...k)=>{const e=Object.assign(document.createElement(art),o);e.append(...k);return e};
const flaeche=(w,h,name)=>{const c=bau('canvas',{width:w,height:h});c.setAttribute('role','img');c.setAttribute('aria-label',name);return c};

/* ---------- Bilder: gemalt wird nur, was gerade zu sehen ist ---------- */
const maler=new Map(),sicht=new Set();
const wache=new IntersectionObserver(l=>{for(const e of l)e.isIntersecting?sicht.add(e.target):sicht.delete(e.target)},{rootMargin:'80px'});
const lebt=(c,f)=>{const g=c.getContext('2d',{willReadFrequently:true});maler.set(c,t=>f(g,t));f(g,2);wache.observe(c)};
const neu=[],stets=f=>{neu.push(f);f()}; // was hier steht, wird beim Wechsel der Sprache noch einmal gesetzt
const stand=(o={})=>({hp:1,hit:0,talk:0,steer:0,an:1,mina:1,F:LEER,ruhe,...o});
const szene=(c,name,p=stand())=>{lebt(c,(g,t)=>Bilder.male(g,typeof name==='function'?name():name,t,p));return p};
for(const c of document.querySelectorAll('canvas[data-s]'))szene(c,c.dataset.s);

const logo=(c,wie)=>lebt(c,(g,t)=>{g.clearRect(0,0,160,132);const[a,x,y]=wie(t);Bilder.logo(g,ruhe?1:t,a,x,y);const m=g.getImageData(0,0,160,132).data;Bilder.raster(g,160,132);const b=g.getImageData(0,0,160,132);for(let i=3;i<m.length;i+=4)b.data[i]=m[i]>120?255:0;g.putImageData(b,0,0)}); // Rand bleibt durchsichtig
const blinzel=t=>{const k=t%5.2;return k<.36?Math.abs(k-.18)/.18:1};
logo($('logo'),t=>ruhe?[1,0,0]:[blinzel(t),Math.sin(t*.7)*.7,Math.sin(t*.43)*.4]);

const ORTE=[
['halde','Halde 9','Seit elf Jahren liegt hier ein alter Fernseher. Kein Stecker, kein Programm. Heute Nacht geht er trotzdem an, und Mina findet ihn.'],
['tor','Rost, der Kettenhund','Halb Hund, halb Auto. Früher hieß er Buster, das steht noch auf seiner Marke. Wer am lautesten bellt, wartet am längsten darauf, dass einer hinschaut.','knurrt','wedelt'],
['bruecke','Frau Krall','Die Überfahrt kostet ein Lächeln, ein echtes. Achthundert Stück hat sie in der Schublade. Keins davon war für sie.','streng','allein'],
['laterne','Argus 7','Eine Lampe, die es nicht hell macht. Sie schaut nur. Nach elf Jahren blinzelt sie zum ersten Mal.','wach','müde'],
['sender','Onkel Funk','Er lacht die ganze Zeit, damit es nicht so still ist. Schon lange hört ihm keiner mehr zu.','laut','leise'],
['kueche','Oma Edda','Der Tee ist heiß, die Uhr steht. Sie schaut durch Mina hindurch wie durch ein Fenster. Bis sie sich an ein altes Spiel erinnert.','weit weg','wieder da'],
['treppe','Der Schlot','Dreihundert Stufen, und oben glüht es. Die Motten sammeln verlorene Blicke, und ein Fernseher leuchtet wie ein Schaufenster.'],
['auge','Das Auge','Es sieht alles und wird von keinem gesehen. Vielleicht frisst es deshalb. Zehntausend Blicke, und nie hat ihm jemand gezeigt, wie man blinzelt.','hungrig','erschöpft'],
['morgen','Der Morgen danach','Unten in der Stadt gehen die Lampen aus, eine nach der anderen. Dann gehen die Vorhänge auf.']];
$('orte').append(...ORTE.map(([s,t,x,a,b])=>{
  const c=flaeche(256,192,t),p=szene(c,s),d=bau('div',{},bau('h3',{textContent:t}),bau('p',{textContent:x}));
  if(a){const r=bau('input',{type:'range',min:0,max:100,value:0,id:'laune-'+s});r.dataset.eigen='';stets(()=>r.setAttribute('aria-label',Ü('Laune: von {0} bis {1}',Ü(a),Ü(b))));r.oninput=()=>{p.hp=1-r.value/100;if(s==='auge'){p.angst=r.value>70;p.traene=r.value>85}if(ruhe)maler.get(c)(2)};d.append(bau('label',{},bau('span',{},bau('span',{textContent:a}),bau('span',{textContent:b})),r))}
  return bau('article',{className:'ort'},c,d)}));

const MIENEN=[['Böse',{boese:1},'Beißt zurück'],['Freundlich',{freundlich:1},'Öffnet fast jede Tür'],['Brauen hoch',{staunen:1},'Als käme ein Wal'],['Mund auf',{mund:1},'Für Klöße und Töne'],['Spucken',{spuck:1},'Trifft öfter, als man denkt'],['Augen zu',{lidL:1,lidR:1},'Und einfach zuhören'],['Kopf weg',{steer:-1},'Ausweichen ist erlaubt'],['Einfach gucken',{},'Reicht meistens schon']];
$('mienen').querySelector('.gitter').append(...MIENEN.map(([n,f,x],i)=>{const c=flaeche(72,60,n);lebt(c,(g,t)=>{const k=ruhe?1:Math.min(1,Math.max(0,2*Math.sin(t*.8+i*1.1)+1.7)),F={...LEER};for(const q in f)F[q]=f[q]*k;if(!f.lidL&&!ruhe&&(t+i)%4<.14)F.lidL=F.lidR=1;Bilder.gesicht(g,72,60,F,t,100,false,ruhe);Bilder.raster(g,72,60)});return bau('figure',{},c,bau('figcaption',{},bau('b',{textContent:n}),x))}));

const KANAL=[['wetter',7,'Das Wetter mit Rost'],['kochen',12,'Krall kocht'],['huhn',3,'Natur hautnah'],['shop',99,'Glotzshop'],['news',1,'Nachrichten mit Bart'],['fit',24,'Fit mit Edda'],['grusel',13,'Schloss Schauder'],['werbung',5,'Werbung'],['liebe',18,'Biss der Liebe'],['auge',0,'Niemand weiß, was hier läuft']];
$('kanal').querySelector('.gitter').append(...KANAL.map(([s,nr,t])=>{const c=flaeche(256,192,t),p=stand({hp:.4,q:0,m:0});lebt(c,(g,z)=>{if(!ruhe){p.q=.5-.5*Math.cos(z*.9);p.m=(z*.35)%1;p.dir=Math.sin(z*1.6)>0?1:-1}Bilder.male(g,'k_'+s,z,p)});const b=bau('b');b.dataset.eigen='';stets(()=>b.textContent=Ü('Kanal {0}',nr));return bau('figure',{},c,bau('figcaption',{},b,t))}));

/* Drei Schritte, echt gerechnet: nur Hintergrund, mit Figur in vollen Farben, dann die 32 Töne */
const SCHRITT=[['Erst der Ort','Himmel, Zaun, Raffinerie. Noch ist keiner da.',0],['Dann die Figur','Rost bekommt Licht von links und Zähne. Alles noch in weichen Farben.',1],['Dann die Punkte','Jeder Bildpunkt sucht sich die nächste von 32 Farben. Jetzt ist es Lidschlag.',2]];
$('stufen').append(...SCHRITT.map(([n,x,k])=>{const c=flaeche(256,192,n),p=stand({hp:.9});lebt(c,(g,t)=>{Bilder.S.tor.bg(g);if(k)Bilder.S.tor.fg(g,t,p);if(k>1)Bilder.raster(g,256,192)});return bau('figure',{},c,bau('figcaption',{},bau('b',{textContent:n}),x))}));
$('farben').append(...Bilder.PAL.map(f=>{const i=bau('i');i.style.background=`rgb(${f})`;return i}));

/* ---------- Musik ---------- */
const STUECKE=[
['Halde 9','halde','Klavier, Regen und das erste Lied',5721081],['Der Bollerwagen','titel','Unterwegs mit Gitarre und Geige',5773091],['Wer zuerst blinzelt','tor','Trommeln und Hörner für Rost',5839448],['Auf Sendung','sender','Tuba, Akkordeon und zu viel gute Laune',5721081],
['Der Tee ist heiß','kueche','Klavier für Oma Edda',5773091],['Das Auge','auge','Chor, Orgel, Pauken: das Finale',5376000],['Augen zu','dunkel','Ein Herzschlag und sonst fast nichts',5644800],['Morgen über Grauwasser','morgen','Wenn die Vorhänge aufgehen',5821200],['Schlaflied für ein Auge','nacht','Gefunden!',5839448]];
const NAME={synth:'Synthesizer',beides:'Beides',akustik:'Akustik'},LAUT={synth:[1,0],beides:[.8,.8],akustik:[0,1]},VOR=.06;
let frei=false;try{frei=localStorage.getItem('lidschlag-artbook-nacht')==='1'}catch{}
let ac,gs,ga,gl,laut=100,meldung='',nr=0,art='beides',an=false,t0=0,pos=0,schleife=true,quellen=[],puffer=null,lade=0;
const lang=i=>STUECKE[i][3]/44100,uhr=s=>`${s/60|0}:${String(s%60|0).padStart(2,'0')}`,wo=()=>an&&ac?(ac.currentTime-t0)%lang(nr):pos;
/* Lautstärke wie im Spiel: 0 bis 100 Prozent, der Pegel ist das Quadrat davon. Sie sitzt als eigener Regler im Tonweg, darum wirkt sie auch auf dem iPhone */
const pegel=()=>(laut/100)**2;
try{const v=Math.round(+(localStorage.getItem('lidschlag-artbook-laut')??100));if(v>=0&&v<=100)laut=v}catch{}
function wecke(){
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const k=ac.createDynamicsCompressor();k.threshold.value=-6;k.ratio.value=8;k.attack.value=.004;k.release.value=.2;gl=ac.createGain();gl.gain.value=pegel();k.connect(gl);gl.connect(ac.destination);gs=ac.createGain();ga=ac.createGain();gs.gain.value=LAUT[art][0];ga.gain.value=LAUT[art][1];gs.connect(k);ga.connect(k);const dieser=ac;ac.onstatechange=()=>{if(dieser===ac&&ac.state==='interrupted')gestoert=true}}
  if(ac.state!=='running')ac.resume()?.catch(()=>{});
}
function halt(weich=.12){for(const[q,g]of quellen){g.gain.setTargetAtTime(0,ac.currentTime,weich/3);q.stop(ac.currentTime+weich*2)}quellen=[]}
function start(ab){ // beide Spuren im selben Augenblick, darum bleiben sie immer genau zusammen
  halt();const t=ac.currentTime+.05;for(const[b,ziel]of[[puffer[0],gs],[puffer[1],ga]]){const q=ac.createBufferSource(),g=ac.createGain();q.buffer=b;q.loop=true;q.loopStart=VOR;q.loopEnd=VOR+lang(nr);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.06);q.connect(g);g.connect(ziel);q.start(t,VOR+ab);quellen.push([q,g])}t0=t-ab;an=true;zeige();
}
async function spiele(i,ab=0){
  wecke();const id=++lade;if(i!==nr||!puffer){if(an)halt(.3);an=false;puffer=null;nr=i;pos=0;zeige('Lade ...');
    try{const zahl=String(i+1).padStart(2,'0'),b=await Promise.all(['s','a'].map(async k=>{const r=await fetch(`ton/${zahl}${k}.mp3`);if(!r.ok)throw r.status;const d=await r.arrayBuffer();return new Promise((ok,nein)=>{const v=ac.decodeAudioData(d,ok,nein);v?.catch?.(nein)})}));if(id!==lade)return;puffer=b}catch(e){console.error(e);if(id===lade)zeige('Das Stück lädt gerade nicht. Tipp noch mal.');return}}
  start(ab);
}
/* Nimmt eine andere App das Mikrofon oder den Ton (Diktieren, Anruf), bleibt der Ton auf dem iPhone manchmal stumm, obwohl alles zu laufen scheint.
   Dann wird die Tonanlage beim nächsten Antippen neu gebaut, und das Stück geht an derselben Stelle weiter. Läuft der Ton, passiert hier nichts */
let gestoert=false,geheilt=-9e9;
const haengt=()=>an&&!!ac&&(gestoert||ac.state!=='running');
function heile(){
  if(!haengt()||!puffer)return false;const ab=wo(),alt=ac;for(const[q]of quellen)try{q.stop()}catch{}quellen=[];alt.onstatechange=null;alt.close?.()?.catch?.(()=>{});
  ac=null;gestoert=false;geheilt=performance.now();wecke();start(ab);return true;
}
/* Zurück auf der Seite: erst sanft wecken und nachsehen, ob die Uhr des Tons wirklich läuft */
async function zurueckgekehrt(){
  if(document.hidden||!an||!ac)return;const dieser=ac;if(ac.state!=='running')try{await Promise.race([ac.resume(),new Promise(ok=>setTimeout(ok,500))])}catch{}
  const t=dieser.currentTime;await new Promise(ok=>setTimeout(ok,400));if(dieser===ac&&an&&!document.hidden&&dieser.currentTime<=t)gestoert=true;
}
for(const e of['pointerup','touchend','keydown'])addEventListener(e,heile,{capture:true,passive:true});
const pause=()=>{if(!an){lade++;return}pos=wo();halt();an=false;zeige()},klick=()=>{if(performance.now()-geheilt<700)return;if(!heile())an?pause():spiele(nr,pos)},zahl=()=>frei?9:8;
function fasse(f){art=f;if(ac)[gs,ga].forEach((g,i)=>g.gain.setTargetAtTime(LAUT[f][i],ac.currentTime,.12));zeige()}
function zeige(text=''){
  meldung=text;const s=STUECKE[nr],name=Ü(s[0]);$('stueck').textContent=name;$('was').textContent=Ü(text||s[2]);$('ganz').textContent=uhr(lang(nr));$('spiel').textContent=Ü(an?'Pause':'Abspielen');$('los').textContent=Ü(an?'Musik aus':'Musik an');
  for(const b of $('fassung').children)b.setAttribute('aria-pressed',b.dataset.f===art);[...$('liste').children].forEach((l,i)=>l.firstChild.setAttribute('aria-current',i===nr));
  if(an||puffer||text)$('leiste').hidden=false;$('laeuft').textContent=name;$('kurz').textContent=an?'II':'▶';$('kurz').setAttribute('aria-label',Ü(an?'Pause':'Abspielen'));$('um').textContent=Ü(NAME[art]);
  if('mediaSession'in navigator&&an)try{navigator.mediaSession.metadata=new MediaMetadata({title:name,artist:'DieKreativwerkstatt',album:'Lidschlag: '+Ü('Volle Röhre')})}catch{}
}
function liste(){$('liste').replaceChildren(...STUECKE.map(([n,,x],i)=>{const zu=i===8&&!frei,b=bau('button',{className:zu?'zu':''},bau('i',{textContent:i+1}),bau('span',{textContent:Ü(zu?'Schläft noch':n)}),bau('span',{textContent:zu?'':uhr(lang(i))}),bau('small',{textContent:Ü(zu?'Ganz unten auf der Seite kann jemand nicht einschlafen.':x)}));b.onclick=()=>zu?$('augeband').scrollIntoView():i===nr&&an?pause():spiele(i);return bau('li',{},b)}));zeige()}
liste();
$('los').onclick=$('spiel').onclick=$('kurz').onclick=klick;$('weiter').onclick=()=>spiele((nr+1)%zahl());$('zurueck').onclick=()=>spiele((nr+zahl()-1)%zahl());
$('fassung').onclick=e=>{const f=e.target.dataset.f;if(f)fasse(f)};$('um').onclick=()=>{const k=Object.keys(NAME);fasse(k[(k.indexOf(art)+1)%3])};
$('schleife').onclick=()=>{schleife=!schleife;$('schleife').setAttribute('aria-pressed',schleife);if(an)t0=ac.currentTime-wo()};
let zieht=false;$('stelle').oninput=()=>{zieht=true;$('jetzt').textContent=uhr($('stelle').value/1000*lang(nr))};$('stelle').onchange=()=>{zieht=false;pos=$('stelle').value/1000*lang(nr);if(an)start(pos)};
document.addEventListener('visibilitychange',zurueckgekehrt);addEventListener('pageshow',zurueckgekehrt);addEventListener('focus',zurueckgekehrt);
szene($('schirm'),()=>STUECKE[nr][1],stand({hp:.75,prog:.6}));

/* ---------- Das Auge zuhalten ---------- */
let zu=0,haelt=false,fertig=false;const FLUES=['Das Auge kann nicht einschlafen. Hältst du es kurz zu?','Psst ... nicht loslassen.','Jetzt ganz leise loslassen.','Es schläft. Schau mal nach unten.'];
let satz=0;const flues=i=>{satz=i;const t=Ü(FLUES[i]);if($('flues').textContent!==t)$('flues').textContent=t};
logo($('lid').firstElementChild,t=>[fertig?0:Math.max(0,(haelt?1:ruhe?1:blinzel(t+2))-Math.min(1,zu*2.2)),haelt?0:Math.sin(t*1.7)*.8,haelt?0:Math.sin(t*1.1)*.5]);
const drueck=()=>{if(!fertig){haelt=true;flues(1)}},los=()=>{if(!haelt)return;haelt=false;if(zu>=1)nacht();else{flues(0);zu=0;$('dunkel').style.opacity=0}};
const L=$('lid');L.onpointerdown=e=>{L.setPointerCapture?.(e.pointerId);drueck()};L.onpointerup=los;L.onpointercancel=()=>{if(zu<1)zu=0;los()};L.oncontextmenu=e=>e.preventDefault();
L.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();drueck()}};L.onkeyup=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();los()}};L.onblur=los;
function nacht(){fertig=true;frei=true;try{localStorage.setItem('lidschlag-artbook-nacht','1')}catch{}flues(3);$('nacht').hidden=false;liste();spiele(8);setTimeout(()=>{$('nacht').scrollIntoView({block:'start'});$('dunkel').style.opacity=0},700)}
if(frei){fertig=true;$('nacht').hidden=false;flues(3)}

/* ---------- Einstellungen: Lautstärke und Sprache ---------- */
/* Dieselben kleinen Pixelflaggen wie im Spiel */
const flagge=k=>{const c=bau('canvas',{width:24,height:16}),g=c.getContext('2d'),R=(f,x,y,w,h)=>{g.fillStyle=f;g.fillRect(x,y,w,h)},quer=(...f)=>f.forEach((x,i)=>R(x,0,Math.round(i*16/f.length),24,Math.ceil(16/f.length))),hoch=(...f)=>f.forEach((x,i)=>R(x,i*8,0,8,16));
  ({de:()=>quer('#111','#d00','#fc0'),nl:()=>quer('#ae1c28','#fff','#21468b'),pl:()=>quer('#fff','#dc143c'),fr:()=>hoch('#0055a4','#fff','#ef4135'),it:()=>hoch('#009246','#fff','#ce2b37'),ro:()=>hoch('#002b7f','#fcd116','#ce1126'),
   es:()=>{quer('#aa151b','#f1bf00','#f1bf00','#aa151b');R('#aa151b',5,6,4,4);R('#fff',6,7,2,2)},pt:()=>{R('#060',0,0,10,16);R('#f00',10,0,14,16);R('#ff0',7,5,6,6);R('#f00',8,6,4,4);R('#fff',9,7,2,2)},
   en:()=>{R('#012169',0,0,24,16);for(let i=0;i<24;i++){const y=i*15/23|0;for(const q of[y,15-y]){R('#fff',i,q-1,1,3)}}for(let i=0;i<24;i++){const y=i*15/23|0;R('#c8102e',i,y,1,1);R('#c8102e',i,15-y,1,1)}R('#fff',9,0,6,16);R('#fff',0,5,24,6);R('#c8102e',10,0,4,16);R('#c8102e',0,6,24,4)}})[k]();return c};
const alleTexte=()=>{document.documentElement.lang=Sprache();document.title=Ü('Lidschlag Artbook und Soundtrack');uebersetze(document.body);for(const f of neu)f();const m=meldung;liste();zeige(m);flues(satz);for(const b of $('sprachen').children)b.setAttribute('aria-pressed',b.dataset.k===Sprache());if(ruhe)for(const c of sicht)maler.get(c)(2)};
$('sprachen').append(...Object.entries(SPRACHEN).map(([k,n])=>{const b=bau('button',{lang:k},flagge(k),bau('span',{textContent:n}));b.dataset.k=k;b.onclick=()=>{Sprache(k);alleTexte()};return b}));
const zeigeLaut=()=>{$('laut').value=laut;$('wert').textContent=laut+' %';$('laut').setAttribute('aria-valuetext',laut+' %');if(ac)gl.gain.setTargetAtTime(pegel(),ac.currentTime,.05)};
$('laut').oninput=()=>{laut=+$('laut').value;zeigeLaut()};$('laut').onchange=()=>{try{localStorage.setItem('lidschlag-artbook-laut',laut)}catch{}};
const E=$('einst');$('rad').onclick=()=>E.showModal?E.showModal():E.setAttribute('open','');$('einstZu').onclick=()=>E.close?E.close():E.removeAttribute('open');E.onclick=e=>{if(e.target===E)$('einstZu').onclick()};
/* Das Zahnrad macht beim Runterlesen Platz und kommt zurück, sobald man etwas hochwischt */
let hoehe=scrollY;addEventListener('scroll',()=>{const y=scrollY;if(y<80||y<hoehe-4)$('rad').classList.remove('weg');else if(y>hoehe+4)$('rad').classList.add('weg');else return;hoehe=y},{passive:true});
zeigeLaut();alleTexte();

/* ---------- Takt: höchstens 20 Bilder je Sekunde, bei vielen Bildern reihum ---------- */
let vor=0,runde=0;
function takt(ms){
  requestAnimationFrame(takt);const dt=ms-vor;if(dt<48)return;vor=ms;const t=ms/1000;
  if(haelt){zu=Math.min(1,zu+Math.min(dt,100)/2600);$('dunkel').style.opacity=zu*.8;if(zu>=1)flues(2)}
  if(an){if(!schleife&&ac.currentTime-t0>=lang(nr)-.05)spiele((nr+1)%zahl());if(!zieht){$('stelle').value=wo()/lang(nr)*1000;$('jetzt').textContent=uhr(wo())}}
  const l=[...sicht];if(ruhe&&!haelt){if(runde++%20===0)for(const c of l)maler.get(c)(2);return}
  const n=Math.min(l.length,4);for(let i=0;i<n;i++)maler.get(l[(runde+i)%l.length])(t);runde+=n;
}
requestAnimationFrame(takt);
window.artbook={pegel:()=>gl?.gain.value,ton:()=>[ac,gl],wo:()=>wo(),an:()=>an,nr:()=>nr}; // zum Prüfen
}
