/* Ablauf: Text, Blickduelle, Entscheidungen, Gedankenkarte, Menüs */
{
const $=i=>document.getElementById(i),B=Bilder,{F,Z,ist,lid}=Eingabe,fx=Musik.fx;
const LINK=''; // Adresse dieser Seite, für das Öffnen im Browser
const lese=(k,d)=>{try{return localStorage.getItem('lidschlag6-'+k)??(['emp','ohne','stufe','ruhe'].includes(k)?localStorage.getItem('lidschlag5-'+k):null)??d}catch{return d}},merke=(k,v)=>{if(window.geloescht)return;try{localStorage.setItem('lidschlag6-'+k,v)}catch{}};
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
const WAS={boese:'Böse gucken',freundlich:'Freundlich gucken',staunen:'Brauen hoch',mund:'Mund auf',zu:'Augen zu',eins:'Ein Auge zu',starr:'Nicht blinzeln',links:'Kopf nach links',rechts:'Kopf nach rechts',spuck:'Mund spitz',ruhig:'Keine Miene verziehen'};
const KURZ={boese:'böse',freundlich:'freundlich',staunen:'Brauen hoch',mund:'Mund auf',zu:'Augen zu',spuck:'spucken',links:'Links',rechts:'Rechts'};
const name=w=>WAS[w]?Ü(WAS[w]):w.split('+').map(k=>Ü(KURZ[k])).join(' + ');
const POSE={ruhig:{},boese:{boese:1},freundlich:{freundlich:1},staunen:{staunen:1},mund:{mund:1},spuck:{spuck:1},zu:{lidL:1,lidR:1},starr:{staunen:.35},eins:{lidL:1},links:{steer:-1},rechts:{steer:1}};
const leer=()=>({boese:0,freundlich:0,staunen:0,mund:0,spuck:0,lidL:0,lidR:0,steer:0});
const szene=$('szene').getContext('2d',{willReadFrequently:true}),ich=$('ich').getContext('2d',{willReadFrequently:true}),pose=$('pose').getContext('2d',{willReadFrequently:true});
const G={speed:1,name:'titel',p:{hp:1,hit:0,talk:0},t:0,signal:100,pause:false,kap:-1,reden:null,warte:[],lauf:0,geblinzelt:0,zeit:0,starr:0,rekord:0,aus:0,held:{}};
const STUFEN=[{n:'Sanft',tempo:1.45,schaden:.3,fenster:1.6},{n:'Normal',tempo:1,schaden:1,fenster:1},{n:'Glotzer',tempo:.78,schaden:1.6,fenster:.75}],EMP=[['Fein',1.35],['Normal',1],['Grob',.78]];
/* Kaputte oder manipulierte Spielstände werden durch die Grundeinstellung ersetzt, damit das Spiel immer startet */
const drei=k=>{const v=+lese(k,1);return v===0||v===2?v:1},texte=k=>{try{const l=JSON.parse(lese(k,'[]'));return Array.isArray(l)?l.filter(x=>typeof x==='string'):[]}catch{return[]}};
let stufe=drei('stufe'),emp=drei('emp'),kurz=lese('kurz','0')==='1',ruhe=lese('ruhe',ruhig?'1':'0')==='1',krit=lese('krit','0')==='1',mimik=lese('mimik','0')==='1',S=STUFEN[stufe],sanft=stufe===0;
let raenge={},erfolge=texte('erfolge').filter(x=>ERFOLGE[x]),enden=texte('enden');try{const r=JSON.parse(lese('raenge','{}'));if(r&&typeof r==='object'&&!Array.isArray(r))raenge=r}catch{}
let ohneMiene=texte('ohne').filter(x=>WAS[x]);if(['boese','freundlich','staunen','mund'].every(k=>ohneMiene.includes(k)))ohneMiene=[]; // eine Miene muss bleiben
/* ruhWahl ist die gespeicherte Wahl, ruhe gilt gerade: Solange das Nachtlicht leuchtet, sind Blitze und Wackeln gedämpft */
let ruhWahl=ruhe;const ruheNeu=()=>{ruhe=ruhWahl||Nachtlicht.leuchtet()};
Nachtlicht.start({gesichter:()=>[Z.roh],stoert:()=>!$('auftrag').hidden||!$('kapitel').hidden,beiWechsel:ruheNeu});
/* Bestenlisten: je Spielart, Schwierigkeit und Steuerung eine eigene. Alte Rekorde ziehen einmal um */
const artG=()=>G.kap>=0?Z.modus==='gesicht':lese('art','')!=='tasten',brett=art=>`liste-${art}-${stufe}${artG()?'':'t'}${ohneMiene.length?'o':''}`;
const liste=art=>{try{const l=JSON.parse(lese(brett(art),'[]'));return Array.isArray(l)?l.filter(e=>e&&Number.isFinite(e.p)):[]}catch{return[]}};
const eintrag=(art,id,p,r)=>merke(brett(art),JSON.stringify([...liste(art).filter(e=>e.id!==id),{id,p,r}].sort((a,b)=>b.p-a.p).slice(0,5)));
try{window.geloescht=sessionStorage.getItem('lidschlag-leer')==='1'}catch{} // gerade alles gelöscht: erst beim nächsten Spiel wieder merken
const wiederMerken=()=>{if(window.geloescht){window.geloescht=false;try{sessionStorage.removeItem('lidschlag-leer')}catch{}}};
if(lese('umzug','')!=='1'){for(const art of['dauer','minute']){const p=+lese(art,0);if(p>0)eintrag(art,0,p,0)}merke('umzug','1')}
let tonArt=3;try{tonArt=sessionStorage.getItem('stumm')==='1'||sessionStorage.getItem('tonwahl')==='0'?0:+(sessionStorage.getItem('tonart')??3)&3;sessionStorage.removeItem('stumm');sessionStorage.removeItem('tonart')}catch{} // nur nach dem Selbst-Neuladen
let tipp=false,lidVor=false;

/* ---------- Zeit ---------- */
const bis=fn=>new Promise((ok,nein)=>G.warte.push({fn,ok,nein})); // wirft fn einen Fehler, bricht der Ablauf dort ab, und das Fangnetz übernimmt
const warte=s=>{let n=0;return bis(dt=>(n+=dt)>=s)};
/* Solange Mina mitten im Kampf nachsieht (G.guckt), steht alles andere still, nur das hier läuft weiter */
const bisFrei=fn=>new Promise((ok,nein)=>G.warte.push({fn,ok,nein,frei:true})),warteFrei=s=>{let n=0;return bisFrei(dt=>(n+=dt)>=s)};
let vor=0,bildZeit=0,niemand=0;
function rahmen(jetzt){requestAnimationFrame(rahmen);try{takt(jetzt)}catch(e){panne(e)}}
function takt(jetzt){
  const roh=Math.min(.25,(jetzt-vor)/1000||0);vor=jetzt;
  Eingabe.takt(roh);Musik.mimik(mimik&&Z.da&&!G.pause?{boese:F.boese,freundlich:F.freundlich,staunen:F.staunen,mund:F.mund,spuck:F.spuck,zu:lid()}:null);
  G.stopp=Math.max(0,(G.stopp||0)-roh);const dt=G.stopp>0?0:roh*G.speed;G.t+=dt;uhr();
  $('weg').hidden=Z.da||!mitGesicht()||G.pause||G.kap<0;niemand=$('weg').hidden?0:niemand+roh;$('wegTasten').hidden=niemand<8;if(niemand>30){niemand=0;G.dauer?titel():pausiere()}
  const zu=lid()>.6;if(G.kap>=0&&!G.pause){if(!Z.da||zu)G.starr=0;else G.starr+=dt;if(zu&&!lidVor&&Z.da&&!($('auftrag').dataset.w==='zu'&&!$('auftrag').hidden))G.geblinzelt++;G.rekord=Math.max(G.rekord,G.starr)}lidVor=zu;
  tastenTakt();merkeDauer();Eingabe.lerne(G.pause?0:roh,$('auftrag').hidden?$('wahl').hidden?G.posiert?'?':null:'wahl':G.soll||'?');G.kraftmiene=krit&&G.soll?Math.max((G.kraftmiene||0)*Math.exp(-roh*3),Eingabe.staerke(G.soll)):0;erwische(roh);menue(roh);
  if(!G.pause){
    wucht(roh);
    if(G.kap>=0&&!G.guckt)G.zeit+=dt;if(G.kap>=0&&!G.dauer&&!G.messen)Film.merk(dt,G.name,F,Z.da);if(G.dauer==='minute')Post.merk(dt);
    G.p.hit=Math.max(0,G.p.hit-dt*2);G.p.rausch=Math.max(0,(G.p.rausch||0)-dt*1.6);
    // Nach dem Weiterspielen erst los, wenn der Mund wieder zu ist, mit dem man gerade gedrückt hat
    if(G.nach>0){G.nach-=dt;if(G.nach<1.5&&F.mund<.35)G.nach=0}else{const l=G.warte,id=G.lauf;G.warte=[];for(const w of l){if(G.guckt&&!w.frei){G.warte.push(w);continue}let f=false;try{f=w.fn(dt)}catch(e){w.nein(e);continue}if(f)w.ok();else if(id===G.lauf)G.warte.push(w);if(id!==G.lauf)break}}
    tipp=false;
  }
  if(jetzt-bildZeit>48){bildZeit=jetzt;if(!sendungAus&&!Post.offen()||G.pause)male()}
}
/* Eine Minute: Uhr im Bild, zum Schluss zählt alles doppelt */
function uhr(){const e=$('uhr'),r=G.uhr==null?0:Math.max(0,G.uhr-G.zeit);e.hidden=G.uhr==null||!$('kapitel').hidden;if(e.hidden)return;const t=r>0?String(Math.ceil(r)):Ü('Letzte!');if(e.textContent!==t)e.textContent=t;e.classList.toggle('eng',r<=15);
  if(r<=15&&!G.spurt){G.spurt=true;pop('Endspurt! Alles x2','#fbd28a');fx.stufe(3);Musik.eile(G.eile=1.3)}}
/* Am Tor und am Computer auch an der Brücke rückt das Bild ein paar Zeilen hoch, damit Ansage und Text nicht auf den Schildern liegen. Unten laufen die letzten vier Zeilen weiter, so bleibt kein leerer Streifen. Gespiegelt wird nie, sonst steht Rosts Schild doppelt da. Solange etwas wackelt oder ein Ring läuft, bleibt der Streifen, wie er war, sonst verschmiert das Schild darin */
/* Umgekehrt am Radio auf dem Handy: Das Schild „ON AIR“ soll unter den Knöpfen hervorkommen. Oben wird der Vorhang länger */
function rueckeRunter(g,n){const c=g.canvas;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='copy';g.drawImage(c,0,n);g.globalCompositeOperation='source-over';for(let y=n;y>0;y-=4)g.drawImage(c,0,n,256,4,0,y-4,256,4);g.restore()}
const streif=document.createElement('canvas').getContext('2d');streif.canvas.width=256;streif.canvas.height=4;let streifVon='';
function rueckeHoch(g,n){const c=g.canvas,p=G.p,trueb=p.dunkel>0||p.blend>0,unruhig=p.ring!=null||p.stoss>0||p.hit>0||p.strahl>0||p.dx||p.dy||p.neig||p.funken?.length;if(!unruhig||trueb||streifVon!==G.name){streif.globalCompositeOperation='copy';streif.drawImage(c,0,188,256,4,0,0,256,4);streifVon=trueb?'':G.name}
  g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='copy';g.drawImage(c,0,-n);g.globalCompositeOperation='source-over';for(let y=192-n;y<192;y+=4)g.drawImage(streif.canvas,0,y);g.restore()}
/* Um wie viele Zeilen das Bild gerade wandert, nach unten positiv */
function schub(){const hoch=innerWidth<innerHeight,klein=innerWidth<=720,gross=innerWidth>innerHeight*1.25&&innerHeight>620,n=G.name;
  // fremde Sendungen: Auf dem Handy kommt der Schriftzug unter Uhr und Knöpfen hervor, hochkant wie quer. oben ist seine erste Zeile im Bild
  if(n.startsWith('k_')&&(hoch&&klein||!hoch&&innerHeight<=620)){const oben={k_grusel:8,k_kochen:45,k_shop:hoch?13:52,k_news:108}[n]??11;return Math.max(0,Math.min(44,Math.ceil((rand+54)/Math.max(1,$('bild').clientHeight)*192)-oben))}
  return n==='tor'?-(gross?9:!hoch?12:!klein?4:innerHeight<=600?24:13):n==='bruecke'&&gross?-16:n==='sender'&&hoch&&klein?17:0}
/* Das kleine Gesicht unter dem Gegner zeigt, was er gerade wirft. Liegt es hinter der Ansage, rückt es etwas hoch. Reicht das nicht, kommt es neben den Gegner, nie auf dessen Gesicht */
let blickAlt=null;
function blickOrt(p,v){if(p.blickbild===blickAlt)return;blickAlt=p.blickbild;p.bildX=128;p.bildY=140;const a=$('auftrag');if(!blickAlt||a.hidden)return;
  const r=szene.canvas.getBoundingClientRect(),q=Math.max(r.width/256,r.height/192)||1,unten=(a.getBoundingClientRect().top-r.top-(r.height-192*q)/2)/q-v-1,zuviel=158.5-unten;
  if(zuviel>0)p.bildY-=zuviel;if(zuviel>6)p.bildX=Math.min(212,128+r.width/q/2-21)}
function male(){
  const p=G.p,sitzt=!!G.soll&&!$('auftrag').hidden&&Z.da&&ist(G.soll);p.ruhe=ruhe;p.F=F;p.sitzt=sitzt&&!G.regel?.includes('blind');$('tv').classList.toggle('sitzt',!!p.sitzt);if($('bild').dataset.s!==G.name)$('bild').dataset.s=G.name;p.blitz=Math.max(0,(p.blitz||0)-.09);p.steer=F.steer;p.lid=lid();
  const wohin=schub();blickOrt(p,wohin);B.male(szene,G.name,ruhig?G.t*.4:G.t,p);
  popWeg(p.zeichen||(!$('auftrag').hidden&&G.soll)||null);
  if(wohin>0)rueckeRunter(szene,wohin);else if(wohin<0)rueckeHoch(szene,-wohin);
  B.gesicht(ich,72,60,G.nick||G.kopf?{...F,nick:G.nick,steer:G.kopf||F.steer}:F,G.t,G.signal,G.aus>0||!Z.da,ruhe);kratzer(ich);B.raster(ich,72,60);
}
/* Verlorene Kämpfe hinterlassen Kratzer auf der Scheibe. Sie bleiben, bis Oma Edda ein Pflaster klebt. Das bleibt auch */
function kratzer(g){const n=G.kap>=0&&!G.dauer?G.held.kratzer||0:0;if(!n)return;const l=[[60,2,49,14,55,20,44,33],[3,10,13,17,9,26,21,31],[66,44,55,41,51,51,42,54],[4,54,14,47,20,52]];
  for(const p of l.slice(0,n)){B.T.L(g,'#0b0712',2.4,p);B.T.L(g,'#fff3cf',1,p)}
  if(G.held.pflaster){g.save();g.translate(53,15);g.rotate(.7);B.T.R(g,'#d9735a',-12,-4,24,8);B.T.R(g,'#fbd28a',-4,-4,8,8);for(const x of[-9,7])B.T.R(g,'#fff3cf',x,-1,2,2);g.restore()}}
const zeigePose=w=>{B.gesicht(pose,56,56,Object.assign(leer(),...w.split('+').map(k=>POSE[k])),0,100,false);B.raster(pose,56,56)};

/* ---------- Text ---------- */
const mitGesicht=()=>Z.modus==='gesicht';
/* Die Schrift wird einmal am Anfang gewählt: so groß, dass der ganze Satz in ganze Zeilen passt. Der noch ungetippte Rest (ganz) steht schon unsichtbar da, so springt beim Tippen kein Wort in die nächste Zeile.
   Passt ein Satz auch mit der kleinsten Schrift nicht, rückt er beim Tippen zeilenweise weiter. Halbe Zeilen gibt es nie */
let ganz='',eng=false;
function schrift(text=ganz){ganz=text;const s=$('satz'),b=$('text');if(G.kap<0||!b.clientHeight)return;const v=getComputedStyle(b),von=+v.getPropertyValue('--g')||27,bis=+v.getPropertyValue('--k')||17,da=s.textContent.length,zeile=g=>Math.round(g*1.07);
  s.dataset.rest=text.slice(da);s.style.maxHeight='';let g=von+1;do{g--;s.style.setProperty('font-size',g+'px','important');s.style.setProperty('line-height',zeile(g)+'px','important');eng=s.scrollHeight>s.clientHeight+2||b.scrollHeight>b.clientHeight+2}while(eng&&g>bis);
  const z=zeile(g);if(eng){s.style.maxHeight=Math.max(1,Math.floor((s.clientHeight+1)/z))*z+'px';s.dataset.rest='';s.scrollTop=s.scrollHeight}else s.scrollTop=0}
/* Der Nebenhinweis bleibt auf einer Zeile und wird dafür notfalls kleiner */
function winkSchrift(){const w=$('wink');w.style.fontSize='';if(G.kap<0||!w.textContent||getComputedStyle(w).whiteSpace!=='nowrap')return;let g=parseFloat(getComputedStyle(w).fontSize);while(w.scrollWidth>w.clientWidth+1&&g>12)w.style.fontSize=--g+'px'}
new MutationObserver(winkSchrift).observe($('wink'),{childList:true});new ResizeObserver(()=>{schrift();winkSchrift()}).observe($('text'));
function setze(wer,text){wer=Ü(wer);text=Ü(text);$('wer').textContent=wer;$('satz').textContent=text;$('satz').className=wer?'':'erzaehlt';$('wink').textContent='';schrift(text);if(text)$('ansage').textContent=(wer?wer+': ':'')+text}
let satzNr=0,offen=0,rand=0;
const spult=()=>offen>.9&&$('auftrag').hidden; // Mund offen halten: vorspulen

async function tippe(wer,text,schnell){
  text=Ü(text);const nr=++satzNr;setze(wer,'');$('ansage').textContent=(wer?Ü(wer)+': ':'')+text;let n=0,alt=0;tipp=false;schrift(text);const h=[...wer].reduce((s,c)=>s+c.charCodeAt(0),0)%14;
  const spricht=wer&&wer!=='Mina';
  await bis(dt=>{if(nr!==satzNr||G.flug)return true;n+=dt*(schnell?60:42)*(spult()?6:1);if(tipp&&n>3){n=text.length;tipp=false}const k=Math.min(text.length,n|0);
    if(k!==alt){if(k%3===0&&/\S/.test(text[k-1]||''))fx.tipp(h);alt=k;$('satz').textContent=text.slice(0,k);if(eng)$('satz').scrollTop=$('satz').scrollHeight;else $('satz').dataset.rest=text.slice(k)}
    G.p.talk=spricht?Math.abs(Math.sin(G.t*15)):0;horche(dt);return k>=text.length});
  if(nr===satzNr)G.p.talk=0;
}
/* Beim Erzählen hört Mina auf deine Miene: Wer lächelt, staunt oder böse guckt, bekommt einmal eine kurze Antwort, und das Bild wird einen Atemzug lang warm.
   Nie Pflicht, nie Warten, mit Tasten genauso. t: {miene:[wer,satz,tun]}, gilt nur im Kapitel, in dem es gesetzt wurde */
let lauscht=null,echoNr=0;function lausche(t){lauscht=t&&{t,kap:G.kap,zeit:{},war:new Set}}
function horche(dt){const e=lauscht;if(!e||e.kap!==G.kap||G.pause||!Z.da)return;for(const w in e.t){if(e.war.has(w))continue;e.zeit[w]=ist(w)?(e.zeit[w]||0)+dt:0;if(e.zeit[w]<.45)continue;e.war.add(w);const[wer,satz,tun]=e.t[w],n=++echoNr;
    let p=$('echo');if(!p){p=document.createElement('p');p.id='echo';p.setAttribute('role','status');p.style.cssText='position:absolute;left:0;right:0;bottom:0;margin:0;padding:6px 10px;background:#170d22e6;color:#fbd28a;font:400 21px/1.1 "Jersey 15",monospace;text-align:center;z-index:5;pointer-events:none;transition:opacity .3s';$('toast').parentElement.append(p)}
    p.textContent=Ü(wer)+': '+Ü(satz);p.style.opacity=1;setTimeout(()=>{if(n===echoNr)p.style.opacity=0},2800);fx.gut();tun?.();if(!ruhe)$('szene').animate?.([{filter:'none'},{filter:'brightness(1.22) saturate(1.15)'},{filter:'none'}],{duration:800});break}}
async function sag(wer,text){
  if(kurz||G.blitz||G.flug)return;
  text=Ü(text);await tippe(wer,text);
  $('wink').textContent=mitGesicht()?geht('mund')&&(G.wink=(G.wink||0)+1)<4?Ü('Mund kurz offen halten: weiter'):'':Ü('Tippen: weiter');
  let n=0;const lang=(1.5+text.length*.034)*(Gross.an?2:1);
  await bis(dt=>{n+=dt;horche(dt);return G.flug||tipp||offen>.6&&n>.35||mitGesicht()&&Z.da&&n>lang});
  $('wink').textContent='';fx.weiter();
}

/* Augen wieder auf: Der Gong allein hilft nicht, wenn der Ton aus ist. Darum wird der ganze Schirm kurz warm und hell, das merkt man auch durch die Lider. Einmal sanft, nie ein Blitz */
const HELL=document.createElement('div');HELL.setAttribute('aria-hidden','true');HELL.style.cssText='position:fixed;inset:0;z-index:6;pointer-events:none;background:#ffe2a8;opacity:0;transition:opacity .28s ease-out';document.body.append(HELL);
const dunkler=()=>{HELL.style.opacity=0},augenAuf=()=>{let n=0;if(mitGesicht()&&lid()>=.48){HELL.style.opacity=ruhe?.6:.88;try{navigator.vibrate?.(60)}catch{}clearTimeout(HELL.uhr);HELL.uhr=setTimeout(dunkler,2600)}return bis(dt=>{const auf=(n+=dt)>6||lid()<.48;if(auf)dunkler();return auf})};let zuTipps=0;

/* ---------- Aufträge ---------- */
function banner(w,k=0,an=false,gut=false,text){const b=$('auftrag');G.soll=w;if(!w){b.hidden=true;markiere(null);return}const roh=text;text=text&&Ü(text);if(b.dataset.w!==w||b.hidden){b.dataset.w=w;zeigePose(w);if(mitGesicht()&&w.includes('zu'))zuTipps++}if(zuTipps<4&&mitGesicht()&&w.includes('zu')&&!$('wink').textContent)$('wink').textContent=Ü('Augen auf, sobald es hell wird.');const s=L.blind&&(G.dauer||zweite&&G.imDuell)&&!G.name.startsWith('k_')&&!/^(Jetzt du|Rückwärts|Gegenteil|Eine Kuh)/.test(roh||'')?Ü('Schau genau hin ...'):text||name(w);if($('soll').textContent!==s)$('soll').textContent=s;b.hidden=false;b.classList.toggle('an',an);b.classList.toggle('gut',gut);$('fort').style.transform=`scaleX(${k})`;markiere(ohneLicht()?null:w)}
/* Mit Tasten leuchtet ab Kapitel 3 im Kampf keine Taste mehr: Sonst drückt man, was leuchtet, statt hinzusehen */
const ohneLicht=()=>!mitGesicht()&&G.imDuell&&!G.dauer&&G.kap>=2&&!sanft&&!Gross.an&&!G.name.startsWith('k_');
/* Ohne Druck: halten, bis es sitzt */
async function auftrag(w,sek,text){
  w=ersatz(w);if(text)setze('',text);banner(w,0);fx.ansage();let k=0,ton=0,n=0;await warte(.5);
  await bis(dt=>{const g=ist(w);k=Math.max(0,Math.min(1,k+(g?dt/sek:-dt*.2)));if(g&&(ton+=dt)>.4){ton=0;fx.laden(k)}G.p.prog=k;G.p.want=w;banner(w,k,true,g);if(Z.da)n+=dt;return k>=1||n>sek+25});
  if(k<1){G.p.prog=0;G.p.want='';banner();if(await wahl(Ü('Das hat noch nicht geklappt: {0}',name(w)),'Noch mal','Weiter')===0)return auftrag(w,sek,text);return}
  G.p.prog=0;G.p.want='';fx.gong();banner();
}
function signal(v){G.signal=Math.max(0,Math.min(100,v));const s=$('signal');s.classList.toggle('tief',G.signal<35);s.querySelector('i').style.width=G.signal+'%'}
/* ---------- Wucht: Standbild, Wackeln, Funken, Blickstrahl ---------- */
const FARBE={spuck:'#67bfa6',boese:'#f0443c',freundlich:'#fbd28a',staunen:'#b4e6c6',mund:'#d9735a',zu:'#86a5d6',links:'#67bfa6',rechts:'#67bfa6',starr:'#fff3cf',ruhig:'#a79ca0'};
G.funken=[];G.stopp=0;
function wucht(dt){
  const p=G.p;p.nah=Math.max(0,(p.nah||0)-dt*.45);p.frage=Math.max(0,(p.frage||0)-dt*.7);p.strahl=Math.max(0,(p.strahl||0)-dt*3.5);p.wackel=Math.max(0,(p.wackel||0)-dt*2.6);
  p.dx=ruhe?0:(Math.random()-.5)*p.wackel*14|0;p.dy=ruhe?0:(Math.random()-.5)*p.wackel*10|0;
  for(const f of G.funken){f.x+=f.u*dt;f.y+=f.v*dt;f.v+=170*dt;f.l-=dt}G.funken=G.funken.filter(f=>f.l>0);p.funken=G.funken;p.konter=Math.max(0,(p.konter||0)-dt*4);p.platsch=Math.max(0,(p.platsch||0)-dt*1.8);
}
function funken(c,n){if(G.still)return;for(let i=0;i<(ruhe?n/3:n);i++){const a=Math.random()*6.3,v=40+Math.random()*130;G.funken.push({x:128,y:88,u:Math.cos(a)*v,v:Math.sin(a)*v-40,l:.35+Math.random()*.5,c:i%3?c:'#fff3cf',g:i%4?1:2})}}
/* Kurze Zurufe („Perfekt!“) stehen unten im Bild, nie auf dem Gesicht, das man lesen soll. Sie werden so klein, dass sie ganz hineinpassen, und gehen, sobald der Gegner sein nächstes Zeichen macht */
let popZeit=0,popZeichen=null;
function pop(t,c){if(G.still)return;const e=$('pop');e.textContent=Ü(t);e.style.color=c;e.classList.remove('los');e.style.fontSize='';let g=parseFloat(getComputedStyle(e).fontSize);while(e.scrollWidth>e.clientWidth&&g>16)e.style.fontSize=--g+'px';e.classList.add('los');popZeit=performance.now()}
function popWeg(z){if(z===popZeichen)return;popZeichen=z;if(z&&performance.now()-popZeit>180)$('pop').classList.remove('los')}
const dez=(n,k)=>{const x=n.toFixed(k);return Sprache()==='en'?x:x.replace('.',',')};
const zahl=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,' ');
let toastNr=0;
function erfolg(id){if(erfolge.includes(id))return;erfolge.push(id);merke('erfolge',JSON.stringify(erfolge));const t=$('toast'),n=++toastNr;t.textContent=Ü('Erfolg: {0}. {1}.',Ü(ERFOLGE[id][0]),Ü(ERFOLGE[id][1]));t.hidden=false;fx.sieg();setTimeout(()=>{if(n===toastNr)t.hidden=true},4200)}
const rk=(k,st=stufe)=>st===1?k:k+'s'+st; // Ränge zählen je Schwierigkeit
const RANG=['D','C','B','A','S'];
const gesamt=()=>{const r=[1,2,3,4,5,6,7].map(i=>RANG.indexOf(raenge[rk(i)]));return r.some(x=>x<0)?Ü('noch offen'):RANG[Math.floor(r.reduce((a,b)=>a+b,0)/7)]};

/* ---------- Wertung ---------- */
/* Geschenkt wird nichts: Mina hilft nur auf Sanft und bei Oma Edda, und nur, wenn man bei dieser Aufgabe selbst schon etwas geschafft hat */
const hilft=D=>!G.dauer&&(stufe===0||!!D.d.sanft)&&(D.tatS||0)>0&&D.patzer>=2;
/* Liest das Spiel zweimal dieselbe Miene, die keiner verlangt, liegt es wohl am gemerkten Ruhegesicht: andere Brille, anderes Licht, ein anderer Mensch. Dann guckt Mina zwischen zwei Aufgaben kurz nach. Stimmt es, gibt es alles zurück, was die falsche Miene gekostet hat */
const fremdeMiene=w=>['boese','freundlich','staunen','mund'].find(q=>!w.includes(q)&&geht(q)&&ist(q));
/* Welche Mienen schon im Gesicht standen, als die Ansage erschien */
let dauerMienen=[],ansageDa=false;function merkeDauer(){const da=!$('auftrag').hidden;if(da&&!ansageDa)dauerMienen=mitGesicht()?['boese','freundlich','staunen','mund'].filter(ist):[];ansageDa=da}
/* lesen: Hier muss man den Gegner vielleicht selbst lesen, und wer ihn falsch liest, macht die falsche Miene mit Absicht. Stand nicht in Worten da, was zu tun ist, zählt darum nur eine Miene, die schon vor der Ansage da war */
function irrt(D,w,daneben=0,lesen=false){if(!mitGesicht()||D.harmlos||!Z.da)return;const q=fremdeMiene(w),i=D.irr;if(q&&lesen&&w!=='ruhig'&&$('soll').textContent!==name(w)&&!dauerMienen.includes(q))return;if(!q){if(daneben&&i&&ist(i.q))i.daneben+=daneben;if(!daneben&&i&&!ist(i.q)&&(w==='ruhig'||(i.n-=.34)<=0))D.irr=null;return} // drei Treffer wiegen einen Irrtum auf, ein ruhiges Gesicht ohne Miene sofort
  if(i?.q===q){i.n++;i.daneben+=daneben}else D.irr={q,n:1,daneben,signal:G.signal,kombo:D.R.kombo,ruhe:Eingabe.mass().ruhe}}
const SATT=4,irrReif=D=>mitGesicht()&&(D.geguckt||0)<SATT&&(D.irr?.n||0)>=2+(D.geguckt||0); // SATT: So oft im Kampf, dann ist Schluss mit Nachsehen. Die Grenze steht nur hier, sonst fängt halten() endlos von vorn an
const zwischenruf=D=>{if(irrReif(D)&&G.signal>0)void warteFrei(.35).then(()=>G.signal>0&&nachsehen(D)).catch(panne)};
async function nachsehen(D){if(!irrReif(D))return false;const i=D.irr,wer=$('wer').textContent,da=$('satz').textContent,voll=$('ansage').textContent.slice(wer?wer.length+2:0),satz=da&&voll.startsWith(da)?voll:da,id=G.lauf;D.irr=null;D.geguckt=(D.geguckt||0)+1;G.guckt=true;satzNr++;G.p.talk=0;delete $('satz').dataset.rest;let q=null,t=0;const weg=()=>!mitGesicht()||(t>12);
  fx.klick();setze('Mina','Moment. Guck kurz ganz normal.');banner('ruhig',0);await bisFrei(dt=>(t+=dt)>1.1);let n=0;Eingabe.messen.start();
  await bisFrei(dt=>{t+=dt;if(Z.da)n+=dt;banner('ruhig',Math.min(1,n/.9),true,Z.da);return weg()||n>=.9&&Eingabe.messen.anzahl()>=5});if(!weg())q=Eingabe.messen.neu(i.ruhe);Eingabe.messen.lass();banner();
  if(q){const R=D.R;D.geguckt--;D.gegucktGut=(D.gegucktGut||0)+1;if(D.gegucktGut>2)D.geguckt=SATT;R.daneben=Math.max(0,R.daneben-i.daneben);R.kombo=Math.max(R.kombo,i.kombo);signal(Math.max(G.signal,i.signal));anzeige(R);fx.gut();setze('Mina','Das lag an mir, nicht an dir. Jetzt erkenn ich dich besser.');await warteFrei(1.9)}else{setze('Mina','Alles gut. Weiter geht es.');await warteFrei(.9)}
  if(id===G.lauf){G.guckt=false;D.rat=null;setze(wer,satz)}return!!q}
const neuWertung=()=>({punkte:0,kombo:0,max:0,perfekt:0,gut:0,daneben:0,treffer:0,tat:0,hilfe:0});
const STAPEL=[0,3,6,10,15],mal=R=>STAPEL.filter(n=>R.kombo>=n).length; // drei Treffer: x2, sechs: x3, zehn: x4, fünfzehn: x5
function urteil(art,w,D,wort,frech=false){
  if(G.still){D.R[art]++;if(art==='daneben')G.p.frage=1;else{D.R.tat++;D.tatS=(D.tatS||0)+1;G.p.nah=1;fx.note(D.R.tat%4)}return} // bei Oma Edda: keine Punkte, kein Lob. Sie schaut nur ein bisschen näher hin
  // Zweimal lässt der Gegner die Grimasse durchgehen, ab dem dritten Mal in Folge trifft er
  if(frech&&art!=='daneben'){D.frech=(D.frech||0)+1;if(D.frech>2){art='daneben';wort='Durchschaut!'}else{art='gut';wort=zufall(FRECH)}}else if(!frech&&art==='perfekt')D.frech=Math.max(0,(D.frech||0)-.5);
  irrt(D,w,+(art==='daneben'),true);zwischenruf(D);const R=D.R,vor=mal(R),c=FARBE[w.split('+').at(-1)];R[art]++;
  if(art==='daneben'){
    R.kombo=STAPEL[Math.max(0,vor-2)]; // ein Fehler kostet eine Stufe, nicht alles
    if(L.schild&&!D.harmlos){delete L.schild;wort='Abgeprallt!'}else if(!D.harmlos)signal(G.signal-(G.dauer?14:19)*(G.haerte||1)*(L.glas?.5:1)*(L.risiko?3:1)*S.schaden*(D.d.sanft?0:1));if(w){D.weg??={};D.weg[w]=(D.weg[w]||0)+1}G.p.wackel=D.harmlos?.3:1;G.p.rausch=ruhe?.15:D.harmlos?.1:.6;fx.autsch();pop(wort||'Autsch!','#f0443c');
    if(hilft(D))G.signal=Math.max(8,G.signal);
  }else{
    if(D.genau!=null){R.gen=(R.gen||0)+D.genau;R.genN=(R.genN||0)+1}if(w!=='ruhig'&&w!=='starr'){R.tat++;D.tatS=(D.tatS||0)+1}if(!frech)R.kombo++;const x=mal(R),voll=krit&&G.kraftmiene>1.4;R.max=Math.max(R.max,x);R.punkte+=(art==='perfekt'?D.genau==null?300:200+Math.round(200*D.genau/10)*10:100)*(1+.25*(L.ueber||0))*(voll?1.5:1)*x*(G.p.gold?2:1)*(stufe===2?1.5:stufe===0?.5:1)*(L.blind?1.5:1)*(L.turbo?1.5:1)*(L.riesen&&D.harmlos?2:1)*(L.risiko?2:1)*(G.spurt||L.boss?2:1);fratze(D,w);
    G.p.hit=art==='perfekt'?1:.5;G.p.strahl=art==='perfekt'?1.2:.7;G.p.strahlfarbe=c;funken(c,art==='perfekt'?34:12);
    if(art==='perfekt'){fx.perfekt(R.kombo);G.stopp=ruhe?0:.06;signal(G.signal+3/(G.haerte||1)**2)}else fx.gut();
    if(x>vor){pop('x'+x+'!','#fbd28a');fx.stufe(x);funken('#fbd28a',40);if(x===3)erfolg('kombo')}
    else if(voll){pop('Volltreffer!','#f0a062');funken('#f0a062',ruhe?10:40)}
    else pop(G.p.gold?'Gold!':wort||(art==='perfekt'?'Perfekt!':'Gut'),art==='perfekt'||G.p.gold?'#fbd28a':'#b4e6c6');
  }
  anzeige(R);
}
/* Die stärksten Mienen merken: Sie kommen als Pixelstreifen auf die Rangkarte. Nur der Pixelkopf, nie das Kamerabild */
function fratze(D,w){
  const f={...F};if(D.harmlos){f.spuck=1;f.mund=0}for(const k of w.split('+'))if(k!=='zu'&&POSE[k])for(const q in POSE[k])if(Math.abs(f[q])<.5)f[q]=POSE[k][q]; // Augenblick verpasst? Dann die Sollmiene
  const k=f.boese+f.freundlich+f.staunen+f.mund+f.spuck+Math.abs(f.steer)*.7;D.fr??={};if(!(D.fr[w]?.k>k))D.fr[w]={k,f}
}
function streifen(fr){
  const l=Object.values(fr||{}).sort((a,b)=>b.k-a.k).slice(0,4);if(l.length<2)return null;
  const c=document.createElement('canvas');c.width=l.length*60-4;c.height=60;c.setAttribute('role','img');c.setAttribute('aria-label',Ü('Deine stärksten Mienen'));const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff3cf';g.fillRect(0,0,c.width,60);
  l.forEach(({f},i)=>{g.save();g.translate(i*60+2,2);g.beginPath();g.rect(0,0,52,56);g.clip();B.gesicht(g,52,56,{...f,steer:f.steer*.45},0,100,false);g.restore()});B.raster(g,c.width,60);return c}
function anzeige(R){if(G.still){$('punkte').textContent='';$('kombo').hidden=true;return}const x=mal(R);$('punkte').textContent=zahl(R.punkte);$('kombo').hidden=x<2;$('kombo').textContent='x'+x}
/* Würfel: im Tagesglotzen und zu zweit mit fester Saat, damit alle dieselben Angriffe bekommen */
let wuerfel=Math.random,L={};
const saat=n=>{let a=n>>>0;wuerfel=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
/* Mienen, die jemand nicht machen kann, ersetzt das Spiel überall durch eine andere */
const geht=k=>!ohneMiene.includes(k);
function ersatz(w){const l=w.split('+');return[...new Set(l.map(k=>geht(k)?k:(k==='spuck'?['mund','boese','freundlich','staunen']:['boese','freundlich','mund','staunen']).find(q=>geht(q)&&!l.includes(q))||(k!=='zu'&&geht('zu')?'zu':'rechts')))].join('+')}
const vorrat=(m,gegen)=>{const l=[...new Set(gegen?m.filter(w=>geht(w)&&(geht(GEGEN[w]))):m.map(ersatz))];return l.length?l:['links','rechts']};
const zufall=l=>l[wuerfel()*l.length|0],GEGEN={boese:'freundlich',freundlich:'boese',links:'rechts',rechts:'links'};

/* Alles auf einmal ziehen ist geschummelt: Zählt, aber nur als Gut und ohne Verstärker */
const gemischt=w=>['boese','freundlich','staunen','mund'].filter(q=>!w.includes(q)&&ist(q)).length>1||ist('boese')&&ist('staunen');
const GESEHEN={boese:'böse',freundlich:'lieb',staunen:'Brauen hoch',mund:'Mund auf',links:'links',rechts:'rechts',zu:'Augen zu'};
const FRECH=['Alles auf einmal? Frech!','Entscheid dich mal!','Das ist kein Gesicht!'];
/* Parade: Die Miene muss sitzen, wenn der Ring zugeht. Kurz vorher aufsetzen ist perfekt, dauernd halten nur gut. */
/* Körperzeichen: Was der Gegner im Ring selbst zeigt. Je Gegner: Miene oder Richtung → [Zeichen im Bild (bilder.js), Minas Satz beim ersten Mal].
   Die Richtung zeigen sonst alle gleich: Sie kippen zur Seite, wie Rost den Kopf schief legt */
const ZEICHEN={
 'Rost':{boese:['drohen','Ohren nach vorn heißt: Er droht.'],freundlich:['angst','Ohren hinten heißt: Er hat Angst.'],links:['schiefL','Kopf schief heißt: Mach mit, zur selben Seite.'],rechts:['schiefR','Kopf schief heißt: Mach mit, zur selben Seite.']},
 'Frau Krall':{freundlich:['will','Hand auf: Sie will ein Lächeln. Gib ihr eins, aber ein echtes!'],boese:['stempel','Stempel oben: Sie droht. Guck böse zurück!'],staunen:['brille','Brille auf der Nasenspitze: Sie staunt selbst. Staun mit!']},
 'Argus 7':{boese:['wach','Rot und eng heißt: Er sucht Streit.'],zu:['muede','Klappe halb unten heißt: Er ist müde.'],staunen:['weit','Linse ganz weit: Er staunt. Staun mit!'],links:['blickL','Er hat zur Seite geschielt. Mitgucken!'],rechts:['blickR','Er hat zur Seite geschielt. Mitgucken!']},
 'Onkel Funk':{mund:['lacht','Zugekniffene Augen: Das war echtes Lachen.'],freundlich:['traurig','Mund nach unten heißt: Er ist traurig.'],staunen:['staunt','Augen wie Teller: Er hat gestaunt.'],boese:['sauer','Beide Zeiger nach innen: Er ist sauer. Guck böse zurück!']},
 'Das Auge':{boese:['gier','Pupille riesig heißt: Hunger.'],freundlich:['angst','Winzig und zittrig heißt: Angst.'],zu:['muede','Deckel unten heißt: Es ist müde.'],staunen:['hell','Das Auge wird ganz hell: Es staunt. Staun mit!'],links:['suchtL','Es hat gesucht. Geh dahin, wo es hinschaut.'],rechts:['suchtR','Es hat gesucht. Geh dahin, wo es hinschaut.']}};
/* Wie schnell der Gegner gerade ist: Eine geglückte mutige Antwort bringt ihn im nächsten Schritt aus dem Takt, eine missglückte macht ihn frecher. Ab Kapitel 5 sind die Zeiten etwas enger */
/* Ab Kapitel 3 wird der Gegner gelesen, mit Gesicht wie mit Tasten: Er zeigt es, die Worte kommen erst, wenn jemand zögert oder danebenlag.
   Wer in einem Schritt zweimal danebenliegt, bekommt die Ansagen bis zum Ende des Kampfes zurück, im nächsten Kampf dann schon beim ersten Mal. „Sanft“ und „Große Schrift, mehr Zeit“ sagen immer an, die Zweite Sendung nie */
const liest=D=>G.kap>=2&&!G.dauer&&!zweite&&!sanft&&!Gross.an&&!D.d.sanft&&!D.sagt&&!G.name.startsWith('k_');
function verlesen(D,w){if(w)D.hilfW.add(w);if(!liest(D))return;if(D.vlAn!==D.dran){D.vlAn=D.dran;D.vl=G.held.vorgesagt||0}if(++D.vl>1){D.sagt=1;setze('Mina','Ich sag dir wieder an. Dafür bin ich ja da.');D.rat=null}}
/* Was der Gegner für eine Miene zeigt, wenn man sie an ihm ablesen kann */
const zeigt=(w,D)=>liest(D)&&!D.hilfW.has(w)&&ZEICHEN[D.d.name]?.[w]?.[0]||null;
const gangart=D=>(D.takt&&D.dran<=D.taktBis?D.takt:1)*(D.eng||1);
async function parade(o,D){
  const m=vorrat(o.m,o.gegen);let alt=null;const fest=o.sicher?1+wuerfel()*(o.n-1)|0:-1; // sicher: mindestens eine Finte, nie gleich die erste Attacke
  for(let j=0;j<o.n;j++){
    const w=zufall(m.length>1?m.filter(x=>x!==alt):m);alt=w;
    let zeig=o.gegen?GEGEN[w]:w,tausch=m.filter(x=>x!==w&&!x.includes('zu')),finte=!o.gegen&&tausch.length>0&&o.finte&&(j===fest||(fest<0||j>fest)&&wuerfel()<o.finte),falsch=finte?zufall(tausch):null; // nie „Augen zu“ antäuschen: Den Wechsel sähe dann keiner
    const roh=(o.tempo||1.5)*gangart(D)*S.tempo*(1+D.patzer*.12)*(L.zeit?1.22:1)*(L.turbo?.82:1)*.92**(L.ueber||0),T=G.dauer?Math.max(roh,(mitGesicht()?.62:.5)-(G.enge||0)):roh,spaet=.34*S.fenster*(G.eng||1),schlag=Musik.schlag(T);if(schlag)await warte(schlag-T); // Der Ring ist immer gleich lang, nur sein Start wartet auf die Musik
    let weit=1,t=0,war=ist(w),seit=war?-9:0,tick=0,aus=null,gezeigt=null,pz=G.pausen,luecke=0,frech=false;const dir=w.includes('links')?1:w.includes('rechts')?-1:0;
    // In der Geschichte liest man den Gegner. Drei Stufen je Ring: 0 mit Worten, 1 ohne Worte mit der Fratze im Ring, 2 nur noch mit dem Körperzeichen des Gegners.
    // Ab Kapitel 3 (siehe liest) stehen die Worte erst da, wenn der Ring zu ist und noch nichts sitzt: Dann wartet der Gegner einen Moment, und es reicht noch für „Knapp!“.
    // Die Fratze bleibt, bis man das Zeichen dieses Gegners einmal getroffen hat oder wenn er für die Miene keins hat. Nach einem Fehler sagt es der nächste Ring mit dieser Miene gleich an
    const lies=G.kap>=0&&!G.dauer&&!o.stumm&&!G.name.startsWith('k_')&&D.d.name!=='Motten',ln=liest(D),H=G.held,zt=ZEICHEN[D.d.name]||{},teil=m=>{const l=m.split('+'),mi=l.find(k=>k!=='links'&&k!=='rechts'),ri=l.find(k=>k==='links'||k==='rechts');return{l,mi,ri,zm:mi?zt[mi]:!mi&&ri?zt[ri]:null}};
    let rs=0;const tw=teil(w),neigt=tw.ri&&(tw.mi||!tw.zm),lernM=!!tw.zm&&!D.zk.has(tw.mi||tw.ri),lernR=neigt&&!H.neig;
    if(lies&&lernM&&finte&&D.d.name!=='Rost'){finte=false;falsch=null} // erst das Zeichen kennenlernen, dann reinlegen lassen
    if(lies){const wort=!zweite&&(!ln||D.hilfW.has(w)||o.gegen&&!j);
      rs=wort?0:tw.mi&&!tw.zm||D.hilf.has(w)||!zweite&&(lernM||lernR)?1:2; // die Zweite Sendung schweigt: Fratze und Erklärung gibt es dort erst nach einem Fehler
      // Ein Rat vom vorigen Ring, der jetzt in die Irre führt, verschwindet
      if(D.rat&&$('satz').textContent===Ü(D.rat[0])&&(o.gegen||!w.includes(D.rat[1]))){setze('','');D.rat=null}
      if(o.gegen||!zweite&&D.d.name==='Rost'||zweite&&!D.hilf.has(w)){} /* beim Gegenteil wäre der Rat falsch, bei Rost erklärt Mina die Ohren selbst, im Lese-Schritt */ else if(lernM&&!D.gesagt.has(tw.zm[0])){D.gesagt.add(tw.zm[0]);setze('Mina',tw.zm[1]);D.rat=[tw.zm[1],tw.mi||tw.ri]}else if(lernR&&!H.neigGesagt){H.neigGesagt=1;setze('Mina','Alles kippt zur Seite: Kipp mit, zur selben Seite!');D.rat=['Alles kippt zur Seite: Kipp mit, zur selben Seite!',tw.ri]}}
    if(o.blend&&!sanft&&!Gross.an&&!zweite&&!D.blendGesagt){D.blendGesagt=1;setze('Mina','Er blendet dich! Merk dir das Zeichen und zähl im Kopf weiter.')}
    const wartet=ln&&(rs>0||o.stumm),schau=o.stumm&&!sanft&&!D.patzer&&!D.sagt&&!(ln&&D.hilfW.has(w));let gesagt=false;
    const zeichne=m=>{const q=teil(m);G.p.zeichen=q.zm?q.zm[0]:null;G.p.neig=q.ri&&(q.mi||!q.zm)?q.ri==='links'?-1:1:0},selbst=rs>0;
    G.p.luege=!!o.gegen;G.p.gold=G.dauer?(D.ring=(D.ring||0)+1)%(L.gold?2:6)===0:wuerfel()<.16;if(D.d.name==='Motten')G.p.welle=dir;
    await bis(dt=>{
      if(!Z.da){luecke+=dt;return false}t+=dt;
      const jetzt=finte&&t<T*.4?falsch:zeig;
      if(jetzt!==gezeigt){const wechsel=gezeigt!==null;gezeigt=jetzt;if(wechsel){fx.klick();pop('Finte!','#f0a062')}}
      if(lies){zeichne(gezeigt);G.p.blickbild=rs<2?Object.assign(leer(),...gezeigt.split('+').map(k=>POSE[k])):null}
      if(wartet&&t>=T&&!ist(w))gesagt=true;
      G.p.blend=o.blend&&!gesagt&&!sanft&&!Gross.an&&t>T*.42?Math.min(1,(t-T*.42)*3.5):0; // Argus blendet: Zeichen merken, im Kopf weiterzählen
      const still=selbst&&!gesagt||G.p.blend>.3,wohin=schau&&!gesagt; // geblendet stehen auch die Worte nicht mehr da, sonst wäre das Merken umsonst
      G.p.dunkel=G.regel==='strom'&&t>T*.5;banner(still?'ruhig':gezeigt,G.p.dunkel||G.p.blend?0:Math.min(1,t/T),true,false,L.blind||still?(o.gegen?'Gegenteil! Schau genau hin ...':G.kap>=2||!selbst?'Was siehst du?':'Schau genau hin ...'):o.gegen?Ü('Gegenteil: {0}',name(gezeigt)):null);if(wohin)banner('ruhig',Math.min(1,t/T),true,false,'Schau, wohin!');G.soll=w;if(o.gegen&&!sanft||L.blind||still||wohin)markiere(null);
      G.p.ring=Math.min(1,t/T);G.p.wurf={k:Math.min(1.12,t/T),dir};G.p.stoss=ruhe?0:Math.min(.9,Math.max(0,t/T-.8)*2);
      if(t/T>tick/4&&tick<4)fx.tick(tick++/4);
      const da=ist(w);if(da&&!war)seit=t;war=da;
      // Nach Pause oder verdecktem Gesicht holt der Gegner neu aus, sonst gäbe es beliebig viel Bedenkzeit
      if(G.pausen!==pz||luecke>.25){pz=G.pausen;luecke=0;t=Math.min(t,T*.3);seit=-9;tick=0;return false}luecke=0;if(t>=T-.05)frech||=da&&gemischt(w);
      if(t>=T){if(da)aus=seit>=T-(weit=Math.min((G.dauer||stufe?.6:.8)*S.fenster,T*.5))*(L.weit?1.5:1)&&t<T+(L.weit?.25:.12)?'perfekt':'gut';else if(t>T+spaet+(wartet?.8:0))aus='daneben'}
      return aus!==null;
    });
    G.p.ring=null;G.p.wurf=null;G.p.blickbild=null;G.p.blend=0;G.p.stoss=0;G.p.dunkel=false;if(aus!=='daneben'&&seit>0)(D.vor??=[]).push(T-seit);
    const frueh=lies&&wartet&&!lernM&&!gesagt&&aus!=='daneben'&&seit>0&&seit<Math.min(1,T*.55);if(frueh)signal(G.signal+4); // das kleine Extra für schnelles Lesen. Nicht, solange Minas Erklärung noch dasteht
    if(lies){G.p.zeichen=null;G.p.neig=0;((H.ringe??={})[D.d.name]??=[0,0,0])[rs]++;D.selbstN+=selbst?1:0;
      if(aus==='daneben'){if(rs===2)D.hilf.add(w)}
      else{if(tw.zm&&!o.gegen)D.zk.add(tw.mi||tw.ri);if(neigt)H.neig=1;if(rs<1)D.hilfW.delete(w);if(rs<2)D.hilf.delete(w);D.selbstGut+=selbst&&!gesagt?1:0}}
    D.genau=aus==='perfekt'?Math.max(0,Math.min(1,1-(T-seit-.05)/weit)):null;
    const statt=aus==='daneben'?['boese','freundlich','staunen','mund','links','rechts'].find(q=>!w.includes(q)&&ist(q)):null;if(aus==='daneben')G.p.platsch=1;else{G.p.konter=1;G.p.konterDir=dir;fx.konter()}
    urteil(aus,w,D,aus==='gut'?(t>T+.05?'Knapp!':'Zu früh, zählt!'):aus==='daneben'?(statt?(finte&&statt===falsch?'Reingefallen!':Ü('Das war {0}!',Ü(GESEHEN[statt]))):seit>0?'Zu kurz gehalten!':'Nichts gesehen!'):D.genau>.8?'Auf den Punkt!':null,frech);D.genau=null;D.fort((j+1)/o.n);if(frueh&&!frech){if(aus==='gut')D.R.frueh=(D.R.frueh||0)+1;pop('Selbst gelesen!','#b4e6c6')} /* nach urteil(), sonst überschreibt dessen Wort das Lob */
    if(aus==='daneben')verlesen(D,w);else if(o.stumm)D.hilfW.delete(w);
    if(G.signal<=0){G.p.gold=false;return'tot'}
    banner();if(w.includes('zu'))await augenAuf();
    await warte((G.regel==='atem'?.08:.5)*S.tempo);G.p.gold=false;
    if(D.ueber>0&&j<o.n-1&&wuerfel()<.4){D.ueber--;await zapp(D)}
  }
  G.p.welle=0;
}
/* Ampel (Frau Krall): Sieht sie hin, lächeln. Sieht sie weg, keine Miene. */
async function ampel(o,D){
  for(let j=0;j<o.n;j++){
    const hin=j%2===0,w=hin?ersatz('freundlich'):'ruhig',rat=j>1&&liest(D)&&!D.hilfW.has(w),dauer=(1.5+wuerfel()*1.5)*(o.tempo||1)*S.tempo,frist=(rat?1.7:1)*S.tempo*(1+D.patzer*.15);let gesagt=!rat; /* beim ersten Mal sagt sie, was ihr Blick heißt, danach liest man ihn */let t=0,seit=null,aus=null,weg=0;
    G.p.weg=!hin;fx.klick();
    await bis(dt=>{if(!Z.da)return false;t+=dt;const g=ist(w);if(g&&seit===null)seit=t;
      weg=g?0:weg+dt;if(!g&&t>1)gesagt=true;banner(gesagt?w:'ruhig',Math.min(1,t/(frist+dauer)),true,g,!gesagt?'Was siehst du?':hin?Ü('Sie guckt! {0}',w==='freundlich'?Ü('Lächeln'):name(w)):'Sie guckt weg! Keine Miene');G.soll=w;if(!gesagt)markiere(null);
      if(t>frist&&weg>.3)aus='daneben';else if(t>frist+dauer)aus=seit<(rat?1:.7)*S.fenster?'perfekt':'gut';return aus!==null});
    urteil(aus,w,D);if(rat){D.selbstN++;if(aus!=='daneben'&&!gesagt)D.selbstGut++}if(aus==='daneben')verlesen(D,w);else D.hilfW.delete(w);D.fort((j+1)/o.n);if(G.signal<=0){G.p.weg=0;return'tot'}
    if(aus==='daneben')await warte(.6);
  }
  G.p.weg=0;
}
/* Blinzeln (Argus, Auge): offen halten und genau dann blinzeln, wenn die Klappe zugeht */
/* Wer zweimal danebenliegt, hat oft nur langsame Lider, eine spiegelnde Brille oder braucht einen Moment länger. Dann wartet Mina: viel mehr Zeit, länger zuhalten reicht, und es kostet nichts mehr */
async function blinzeln(o,D){
  let pech=0;
  for(let j=0;j<o.n;j++){
    const mild=pech>1,dauer=(2.4+wuerfel()*2)*(o.tempo||1);let t=0,aus=null,war=true,zu=0;
    await bis(dt=>{if(!Z.da)return false;t+=dt;const offenJetzt=ist('starr');banner('starr',Math.min(1,t/dauer),true,offenJetzt);G.p.augelid=1;zu=offenJetzt?0:zu+dt;
      if(t>.7&&!offenJetzt&&war&&!mild)aus='daneben';war=offenJetzt||t<=.7;return aus!==null||t>dauer&&!(mild&&zu&&t<dauer+6)});
    if(!aus){let u=0,frisch=geht('zu')||!ist(ersatz('zu'));fx.ansage();await bis(dt=>{if(!Z.da)return false;u+=dt;const l=mild?6:1.15*S.fenster*(pech?1.5:1),bl=ersatz('zu'),da=ist(bl)||bl==='zu'&&u>.15&&Eingabe.blinzelt();G.p.augelid=mild?.08:Math.max(.08,Math.abs(u/l-.5)*2);banner(bl,1-u/l,true,da,bl==='zu'?'Jetzt blinzeln!':Ü('Jetzt: {0}!',name(bl)));if(!da)frisch=true;else if(frisch)aus=u<.6?'perfekt':'gut';if(!aus&&u>l)aus='daneben';return aus!==null})}
    G.p.augelid=undefined;if(aus==='daneben'){if(++pech===2&&geht('zu')&&mitGesicht())setze('Mina','Lass sie ruhig länger zu. Ich warte auf dich.')}
    if(mild&&aus==='daneben')fx.klick();else urteil(aus,'zu',D);D.fort((j+1)/o.n);if(G.signal<=0)return'tot';
    banner();await augenAuf();await warte(.35);
  }
}
/* Echo (Oma): Reihe merken und nachmachen */
async function echo(o,D){
  const pool=['freundlich','staunen','mund','boese'].filter(geht);let reihe=[];if(pool.length<2)pool.push('links','rechts');while(reihe.length<o.n){const w=zufall(pool);if(w!==reihe.at(-1))reihe.push(w)}
  let hilfen=0;const vorgabe=reihe;reihe=o.rueck?[...vorgabe].reverse():vorgabe;
  for(let v=0;;v++){const rat=!v&&o.rueck&&vorgabe.every(w=>D.zk.has(w)&&zeigt(w,D)); // die Zugabe macht er mit dem eigenen Gesicht vor, angesagt wird sie erst nach einem Fehler
    for(const[i,w]of vorgabe.entries()){banner(rat?'ruhig':w,(i+1)/o.n,true,false,`${i+1}. ${rat?Ü('Was siehst du?'):name(w)}`);G.p.zeichen=rat?zeigt(w,D):null;G.soll=null;markiere(null);fx.note(pool.indexOf(w));await warte((rat?1.4:1.05)*S.tempo);banner();G.p.zeichen=null;await warte(.22)}
    let i=0,ok=true;fx.ansage();
    while(i<reihe.length&&ok){
      const w=reihe[i],vor=reihe[i-1];let h=0,x=0,t=0,hilfe=false;
      await bis(dt=>{if(!Z.da)return false;t+=dt;const hilf=v>=2||t>7;banner(hilf?w:'ruhig',i/o.n,true,false,hilf?null:Ü(o.rueck?'Rückwärts! Gesicht {0} von {1}':'Jetzt du: Gesicht {0} von {1}',i+1,o.n));G.soll=w;if(!hilf)markiere(null);
        h=ist(w)?h+dt:0;x=pool.some(q=>q!==w&&q!==vor&&ist(q))&&!ist(w)?x+dt:Math.max(0,x-dt*.2);if(x>.5){ok=false;return true}if(t>12){hilfe=true;return true}return h>.22});
      if(hilfe&&!D.d.sanft){hilfe=false;ok=false}
      if(hilfe&&!D.tatS){ok=false}else if(hilfe){hilfen++;D.R.hilfe++;D.R.kombo=0;anzeige(D.R);pop('Mina hilft','#b4e6c6')}
      if(ok){fx.note(pool.indexOf(w));funken(FARBE[w],10);i++;D.fort(i/o.n)}
    }
    if(ok){if(hilfen<reihe.length)urteil(v||hilfen?'gut':'perfekt','freundlich',D);banner();return}
    if(i>0)D.tatS=(D.tatS||0)+1;
    if(v>=3&&D.d.sanft&&!D.tatS&&!G.dauer){banner();if(await wahl(Ü('Das hat noch nicht geklappt: {0}',name(reihe[0])),'Noch mal','Weiter')===1){D.R.hilfe++;D.fort(1);return}}
    if(v>=3&&(stufe===0||D.d.sanft)&&D.tatS&&!G.dauer){D.R.daneben++;D.R.hilfe+=2;banner();await tippe('Mina','Macht nichts. Die Reihe mache ich!',true);await warte(.8);D.fort(1);return}
    if(D.d.sanft){irrt(D,reihe[i],1,true);zwischenruf(D);D.R.daneben++;D.R.kombo=0;anzeige(D.R);G.p.frage=1;if(!G.still){fx.klick();pop('Fast!','#f0a062')}}else urteil('daneben',reihe[i],D,'Falsche Reihe!');
    if(G.signal<=0)return'tot';banner();await warte(1);
  }
}
/* Kurz richtig tippen löscht bei Tasten nicht gleich alle Fehlzeit, sonst hielte wildes Drücken den Kampf an. Mit Gesicht gilt jeder Treffer sofort */
const nachlass=(falsch,dt)=>mitGesicht()?0:Math.max(0,falsch-dt*3);
/* Was beim Halten statt der Ansage dasteht: Zeigt der Gegner die Miene selbst, liest man sie. Und „keine Miene“ muss er nur einmal sagen */
const rate=(w,D)=>zeigt(w,D)?'Was siehst du?':w==='ruhig'&&D.ruhigN&&liest(D)?'Weißt du noch?':null;
/* Halten: Miene aufsetzen und durchziehen */
async function halten(w,sek0,D){
  w=ersatz(w);
  const d=D.d,sek=sek0*(sanft?.8:stufe===2?1.15:1)*(1-Math.min(.45,D.patzer*.15));
  let k=0,irr=0,falsch=0,ton=0,zuvor=true,pausiert=0,n=0,fehler=0,tot=false,hilfe=false,frag=false,getippt=false,gesagt=!rate(w,D);if(!gesagt){G.p.zeichen=zeigt(w,D);falsch=-1.3}
  await bis(dt=>{
    if(!Z.da)return false;
    const g=ist(w);n+=dt;pausiert-=dt;D.zeile?.(n/sek);
    if(g){k+=dt/sek;falsch=nachlass(falsch,dt);if(k>.25&&w!=='ruhig'&&w!=='starr')D.tatS=D.tatS||1;if((ton+=dt)>.45){ton=0;fx.laden(k)}}
    else{
      falsch+=dt;
      if((w==='starr'||w==='ruhig')&&!zuvor&&pausiert<=0){pausiert=.7;fehler++;k-=d.sanft?.1:.2;if(!d.sanft)urteil('daneben',w,D)}
      k-=dt*(sanft||d.sanft?.05:.16);
      if(falsch>.9&&!d.sanft&&!hilft(D))signal(G.signal-dt*9*S.schaden);
    }
    if(!getippt&&mitGesicht()&&k<.1&&falsch>7&&TIPPS[w]){getippt=true;setze('Mina',zufall(TIPPS[w]))} // klappt gar nichts, sagt Mina, wie es geht
    if(!g&&gesagt&&falsch>(irr+1)*1.5){irr++;irrt(D,w)} // nur wenn die Worte dastanden: Falsch gelesen ist nicht falsch gemessen
    zuvor=!g;k=Math.max(0,Math.min(1,k));G.p.prog=k;G.p.want=w;D.fort(k);if(!g&&n>(w==='ruhig'?.6:2))gesagt=true;banner(gesagt||g?w:'ruhig',k,true,g,gesagt||g&&w!=='ruhig'?null:rate(w,D)||'Was siehst du?');G.soll=w;if(!gesagt)markiere(null);
    hilfe=n>sek+25&&(hilft(D)||!!d.sanft&&!!D.tatS);tot=G.signal<=0;
    frag=!!d.sanft&&!hilfe&&n>sek+40; // hier verliert man nie. Klappt die Miene gar nicht, darf man weiter, statt ewig zu warten
    return tot||hilfe||frag||k>=1||irrReif(D);
  });
  G.p.prog=0;G.p.want='';if(w==='ruhig'&&!tot)D.ruhigN=1;
  if(k<1&&!hilfe&&!frag&&irrReif(D)){const war=await nachsehen(D);if(war||!tot)return halten(w,sek0,D)}
  if(tot)return'tot';
  if(frag&&k<1&&(banner(),await wahl(Ü('Das hat noch nicht geklappt: {0}',name(w)),'Noch mal','Weiter')===0))return halten(w,sek0,D);
  if(k<1){D.R.hilfe++;await tippe('Mina','Macht nichts. Den Teil übernehme ich!');await warte(.9);return}
  urteil(fehler||n>sek+1.2?'gut':'perfekt',w,D);
  if(w==='zu'){banner();fx.gong();setze('','Augen wieder auf!');await augenAuf()}
}
/* Spucken: mit dem Kopf zielen, Mund spitz machen. Ziele hängen links, in der Mitte oder rechts */
async function spucken(o,D){
  const sp=ersatz('spuck'),tun=sp==='spuck'?Ü('spucken'):name(sp);let alt=9;D.harmlos=true;G.p.spucke=[];G.p.kreuz=128;
  for(let j=0;j<o.n;j++){
    const b=zufall([-1,0,1].filter(q=>q!==alt));alt=b;const x=128+b*64,dauer=3.6*S.tempo*(1+D.patzer*.2);let t=0,war=true,seit=9,aus=null;
    const w=b<0?'links+'+sp:b>0?'rechts+'+sp:sp;let gesagt=!j||!liest(D)||D.hilfW.has('spuck');fx.ansage();
    await bis(dt=>{if(!Z.da)return false;t+=dt;seit+=dt;
      G.p.kreuz+=(128+F.steer*64-G.p.kreuz)*Math.min(1,dt*14);G.p.ziel={x,y:70,k:Math.max(0,1-t/dauer)};
      if(t>dauer*.45)gesagt=true;const s=ist(sp);banner(w,Math.max(0,1-t/dauer),true,false,!gesagt?'Schau, wohin!':Ü(b<0?'Links zielen, {0}':b>0?'Rechts zielen, {0}':'Geradeaus, {0}',tun));
      if(s&&(!war||seit>.75)&&seit>.35&&t>.25){seit=0;fx.spuck();G.p.spucke.push({x:G.p.kreuz,k:0})}war=s;
      for(const f of G.p.spucke){f.k+=dt*3.6;if(f.k>=1){fx.platsch();if(Math.abs(f.x-x)<34||L.riesen)aus=t<dauer*.55||L.riesen?'perfekt':'gut'}}G.p.spucke=G.p.spucke.filter(f=>f.k<1);
      if(t>dauer)aus='daneben';return aus!==null});
    G.p.ziel=null;for(const f of G.p.spucke)f.k=2;G.p.spucke=[];if(aus!=='daneben'&&G.name==='auge')erfolg('spuck');
    urteil(aus,'spuck',D,aus==='daneben'?'Verfehlt!':'Platsch!');if(aus==='daneben')verlesen(D,'spuck');else D.hilfW.delete('spuck');if(aus!=='daneben')for(let i=G.funken.length-20;i<G.funken.length;i++)if(G.funken[i]){G.funken[i].x=x;G.funken[i].y=70}
    D.fort((j+1)/o.n);banner();await warte(.45);
  }
  D.harmlos=false;G.p.kreuz=null;
}
/* Blick gegen Blick, gelesen: Kennt man das Zeichen schon, steht statt der Ansage nur die Frage da. Nach einer Sekunde ohne Treffer kommen die Worte doch. Das erste Mal mit Worten lehrt das Zeichen */
function ablesen(w,g,t,D){const A=D.ab??={},neu=A.w!==w||t<A.t;A.t=t;if(neu){A.w=w;A.z=zeigt(w,D);A.still=!!A.z&&D.zk.has(w)}G.p.zeichen=A.z;if(g&&A.z)D.zk.add(w);if(!g&&t>1)A.still=false;return{neu:neu&&A.still,text:A.still?'Was siehst du?':null}}
/* Blick gegen Blick: Miene halten schiebt den Strahl zum Gegner, der Auftrag wechselt */
async function kraft(o,D){
  if(o.lang&&G.name==='auge')return finale(o,D);
  o={...o,m:vorrat(o.m)};
  let z=.45,j=0,t=0,irr=-1,falsch=0,ton=0,verloren=false,fehler=0,n=0;
  await bis(dt=>{if(!Z.da)return false;t+=dt;n+=dt;if(t>2.6*S.tempo){t=0;falsch=-.7*S.tempo;j++;fx.klick()}
    const w=o.m[j%o.m.length],g=ist(w)&&!gemischt(w),q=ablesen(w,g,t,D);if(q.neu)falsch-=.5;falsch=g?nachlass(falsch,dt):falsch+dt;if(g){z+=dt*(o.lang?.075:.11);if(z>.6)D.tatS=D.tatS||1}else if(falsch>.5){z-=dt*.13*(sanft?.4:S.schaden)*(hilft(D)?.2:1);fehler+=dt}
    if(!g&&!q.text&&falsch>1.2&&irr!==j){irr=j;irrt(D,w)}if((ton+=dt)>.16){ton=0;fx.laden(z)}if(hilft(D))z=Math.max(z,.2)+dt*.06; // Mina schiebt mit
    z=Math.min(1,z);G.p.kraft=z;G.p.wackel=Math.max(G.p.wackel||0,.16);banner(q.text?'ruhig':w,z,true,g,q.text);G.soll=w;if(q.text)markiere(null);D.fort(z);
    verloren=z<=0||n>45&&z<1;return verloren||z>=1});
  G.p.kraft=null;G.p.zeichen=null;banner();if(verloren){G.p.platsch=1;G.signal=0;urteil('daneben','boese',D);return'tot'}
  G.p.platsch=.4;urteil(fehler<1?'perfekt':'gut',o.m[0],D,'Durchgeglotzt!');funken('#fff3cf',90);fx.sieg();await warte(.5);
}
/* Das Finale: Jede Miene kommt dran und muss sitzen, es wird immer schneller. Die Kuh kommt als Schlusspointe, aber nur beim Dauerglotzen */
async function finale(o,D){
  const m=vorrat([...new Set(o.m)]);if(m.length<2)m.push(...['links','rechts'].filter(x=>!m.includes(x)));const l=mische(m);while(l.length<Math.max(6,m.length+2)){const w=zufall(m.filter(x=>x!==l.at(-1)));l.push(w)}
  const N=l.length,ziel=j=>.3+.62*(j+1)/N;let seitJ=0,j=0,z=.3,irr=0,falsch=-1.2,ton=0,fehler=0,n=0,tot=false;
  await bis(dt=>{if(!Z.da)return false;n+=dt;seitJ+=dt;
    const w=l[j],g=ist(w)&&!gemischt(w),q=ablesen(w,g,seitJ,D),sek=(1.6-.8*j/(N-1))*(stufe===2?1.15:1);
    falsch=g?nachlass(falsch,dt):falsch+dt;if(g)z+=dt*(.62/N)/sek;else if(falsch>.55){z-=dt*.12*(sanft?.4:S.schaden)*(1+j*.08)*(hilft(D)?.2:1);fehler+=dt}
    if(g)irr=0;else if(!q.text&&falsch>(irr+1)*1.5){irr++;irrt(D,w)}if((ton+=dt)>.16){ton=0;fx.laden(z)}if(hilft(D))z=Math.max(z,.12)+dt*.03;
    if(z>=ziel(j)){j++;seitJ=0;D.tatS=(D.tatS||0)+1;falsch=-.55*S.tempo;if(j<N){fx.stufe(1+j%3);funken(FARBE[w],14);pop(N-j===1?'Letzte!':Ü('Noch {0}!',N-j),'#fbd28a');G.p.wackel=.5;Musik.eile((G.eile||1)*(1+j*.05))}}
    G.p.kraft=Math.min(1,z);G.p.wackel=Math.max(G.p.wackel||0,.16);if(j<N){let x=q.text;if(l[j]!==w){x=ablesen(l[j],false,0,D).text;if(x)falsch-=.5}banner(x?'ruhig':l[j],Math.min(1,z),true,ist(l[j]),x);G.soll=l[j];if(x)markiere(null)}D.fort(Math.min(1,z));
    tot=z<=0||n>70&&j<N;return tot||j>=N});
  Musik.eile(G.eile||1);banner();G.p.zeichen=null;
  if(tot){G.p.kraft=null;G.p.platsch=1;G.signal=0;urteil('daneben','boese',D);return'tot'}
  if(!G.dauer){G.p.kraft=null;G.p.wackel=1;G.p.platsch=.4;urteil(fehler<1.2?'perfekt':'gut',l[0],D,'Durchgeglotzt!');funken('#fff3cf',90);fx.sieg();await warte(.8);return} // in der Geschichte bleibt es ernst
  let k=0;fx.ansage();setze('Das Auge','WAS IST DAS FÜR EIN ... MUH?');await bis(dt=>{k=Math.min(1,k+dt*.6);G.p.kuh={k,ziel:1};G.p.kraft=.92;return k>=1});
  G.p.kuh=null;G.p.kraft=null;G.p.wackel=1.4;fx.platsch();erfolg('kuh');G.p.platsch=.4;urteil(fehler<1.2?'perfekt':'gut',l[0],D,'MUH!');funken('#fff3cf',90);fx.sieg();await warte(.8);
}
const aufraeumen=()=>Object.assign(G.p,{zeichen:null,freund:null,ring:null,wurf:null,ziel:null,kreuz:null,spucke:[],kraft:null,stoss:0,welle:0,gold:false,kuh:null,dunkel:false});
/* ---------- Falscher Kanal: Mitten im Kampf wird umgeschaltet ---------- */
let kanaele=texte('kanaele').filter(x=>KANAELE[x]);
async function zapp(D,wunsch){
  const alle=Object.keys(KANAELE);D.gesehen??=G.dauer?[]:G.gesehen??=[];
  if(alle.every(k=>D.gesehen.includes(k)))D.gesehen.length=0;
  const fest=G.dauer==='minute'||G.dauer==='tag',war=fest?[]:lese('kanalzuletzt','').split(','),id=wunsch||zufall((l=>l.some(k=>!war.includes(k))?l.filter(k=>!war.includes(k)):l)(alle.filter(k=>!D.gesehen.includes(k)))),c=KANAELE[id];D.gesehen.push(id);if(!wunsch&&!fest)merke('kanalzuletzt',[...war,id].filter(Boolean).slice(-6).join(','));
  if(!kanaele.includes(id)){kanaele.push(id);merke('kanaele',JSON.stringify(kanaele));if(kanaele.length===alle.length)erfolg('zapp')}
  const alt={n:G.name,p:G.p,wer:$('wer').textContent,satz:$('satz').textContent,spur:Musik.spur(),druck:Musik.druck()},stand=$('stufen').hidden;
  banner();fx.aus();G.p.rausch=ruhe?.15:1.1;await warte(.28);
  const p=G.p=K.p={hp:.4,hit:0,talk:0,rausch:ruhe?.2:.8,q:0};G.name='k_'+id;$('stufen').hidden=true;$('kombo').hidden=true;Musik.spiele(id==='auge'||id==='grusel'?'auge':'oma');Musik.eile(id==='auge'||id==='grusel'?1:1.7);
  setze(Ü('Kanal {0}: {1}',c.nr,Ü(c.t)),c.s);fx.an();let gut=true;
  if(c.art==='folge'){
    const l=c.misch?mische(c.folge):c.folge;await warte(1.1);
    for(const f of l){
      const nicht=f[0]==='!',w=f==='weg'?'weg':ersatz(nicht?f.slice(1):f),T=c.T*S.tempo*(id==='grusel'?.8+wuerfel()*.6:1);let t=0,ok=null;
      p.falsch=nicht;p.dir=w==='links'?-1:w==='rechts'?1:0;fx.ansage();
      const da=()=>w==='weg'?ist('links')||ist('rechts'):ist(w)&&(w!=='zu'||mitGesicht()||String(Z.taste).includes('zu'));
      await bis(dt=>{if(!Z.da)return false;t+=dt;p.m=t/T;
        banner(w==='weg'?'links':nicht?'ruhig':w,Math.min(1,t/T),true,da()!==nicht,w==='weg'?'Kopf wegdrehen!':nicht?(w==='mund'?'Stempel! Mund zu!':Ü('Stempel! Nicht {0}!',name(w))):id==='grusel'?Ü('{0}, wenn sie aufgeht!',name(w)):null);G.soll=nicht?'ruhig':w==='weg'?'links':w;
        if(t>=T*(id==='grusel'?.72:.9)){if(nicht){if(t>=T)ok=!da()}else if(da())ok=true;else if(t>T+.4*S.fenster)ok=false}return ok!==null});
      if(ok){fx.gut();funken('#fbd28a',16);if(w==='weg')p.dir=F.steer<0?-1:1}else{gut=false;fx.autsch();G.p.wackel=.8}
      if(id==='grusel')await bis(dt=>(p.m+=dt)>1.75);
      if(id==='liebe')p.gut=ok;else if(id!=='grusel')p.m=null;await warte(id==='liebe'?.7:.18);
      if(w==='zu'){banner();await augenAuf()}
      if(id==='grusel'){banner();fx.gong();setze('Rost','Wuff! Mina übersetzt: Er wollte nur Kekse.');await warte(1.5)}
    }
  }else{
    const w=ersatz(c.w),still=c.art==='still';let k=0,n=0,falsch=still?-1:0,noch=id==='werbung';await warte(still?1.2:.7);
    await bis(dt=>{if(!Z.da)return false;n+=dt;const g=ist(w)&&(w!=='starr'||mitGesicht()||Z.taste==='starr');if(g){k+=dt/c.sek;falsch=0}else{falsch+=dt;if(!still)k=Math.max(0,k-dt*.15)}p.q=Math.min(1,k);
      banner(w,p.q,true,g,w===c.w?c.tun:null);if(still&&falsch>(sanft?.8:.35)||n>c.sek+5*S.tempo)gut=false;if(k>=1&&noch){noch=false;k=.45;n=0;fx.an();setze(Ü('Kanal {0}: {1}',5,Ü('Noch mehr Werbung')),'Diese Werbung wurde präsentiert von: Werbung.')}return!gut||k>=1});
    p.gut=gut;if(gut)fx.gong();else{fx.autsch();p.wackel=1}banner();await warte(gut&&still?.9:.4);if(w==='zu')await augenAuf();
  }
  banner();
  if(gut){D.R.punkte+=500*(G.dauer==='minute'?1:mal(D.R));if(c.d){alt.p.deko=[...(alt.p.deko||[]).filter(x=>x!==c.d),c.d].slice(-4)}}
  fx.aus();p.rausch=ruhe?.15:1.1;await warte(.24);
  G.name=alt.n;G.p=K.p=alt.p;G.p.rausch=ruhe?.2:.7;$('stufen').hidden=stand;setze('','');Musik.spiele(alt.spur);Musik.eile(G.eile||1);Musik.druck(alt.druck);fx.an();anzeige(D.R);
  if(gut){const klebt=c.d&&['tor','bruecke','laterne','sender','auge'].includes(alt.n);pop(id==='auge'?'Puh!':klebt?'Das klebt!':'Gut gezappt!','#fbd28a');if(klebt){const s=Ü(KLEBT[c.d]);setze(...{tor:['Rost',Ü('Wuff! Mina übersetzt: {0}',s)],bruecke:['Frau Krall',s],laterne:['Argus 7',s.toUpperCase()],sender:['Onkel Funk',s],auge:['Das Auge',s.toUpperCase()]}[alt.n]);await warte(1)};signal(G.signal+10/(G.haerte||1)**2);G.p.hit=1;funken('#fff3cf',40)}else{pop(PLEITE[id],'#f0a062');signal(Math.max(8,G.signal-6))}
  await warte(.7);setze('','');
}
/* Die Kuh gibt es wirklich */
async function kuh(o,D){
  let t=0,ok=false;const w=ersatz('staunen');fx.ansage();G.p.kuh={k:0};
  await bis(dt=>{t+=dt;G.p.kuh.k=t/3.4;if(t>.7){banner(w,Math.min(1,t/3.4),true,ist(w),Ü('Eine Kuh! {0}!',name(w)));if(ist(w)&&!ok){ok=true;erfolg('kuh');G.p.gold=true;urteil('perfekt','staunen',D,'Muh!');G.p.gold=false;pop('Muh!','#fbd28a')}}return t>3.4});
  G.p.kuh=null;banner();
}
/* Falsches Ende: Das Auge stellt sich kaputt */
async function schein(o,D){
  let k=1;const st=$('stufen').hidden;await bis(dt=>{k-=dt*.7;G.p.augelid=Math.max(0,k);return k<=0});fx.sieg();$('stufen').hidden=true;$('kombo').hidden=true;Musik.spiele('titel');
  await titelkarte('Ende','Regie: Mina\nKamera: du\nCatering: Frau Krall',2.8);
  G.p.rausch=ruhe?.15:1.2;fx.knurr();Musik.spiele('auge');await bis(dt=>{k+=dt*5;G.p.augelid=Math.min(1,k);return k>=1});G.p.augelid=undefined;$('stufen').hidden=st;anzeige(D.R);G.p.wackel=1;pop('Reingefallen!','#f0443c');await tippe('Das Auge','DACHTEST DU.',true);await warte(.8);
}
/* Lesen: Der Gegner zeigt mit dem Körper, was in ihm vorgeht. Beim ersten Mal wird es erklärt, danach muss man selbst hinschauen.
   o.z: [{z: Zeichen im Bild, w: Miene, lern: Erklärung, war: was es hieß, n: Freund im Finale}] */
/* Ohne Kamera blinzelt der Fernseher von selbst, das zählt hier nicht. Ein kurzes echtes Blinzeln auch nicht */
const echtDa=w=>ist(w)&&(!w.includes('zu')||mitGesicht()||String(Z.taste).includes('zu')),lang=(w,s)=>w.includes('zu')?s+.25:s;
const heller=(z,k)=>{if(z.n)G.p.freund={n:z.n,z:z.z,k};else G.p.zeichen=z.z};
async function lesen(o,D){
  const l=o.z.map(z=>({...z,w:ersatz(z.w)})).filter((z,i,a)=>a.findIndex(x=>x.w===z.w)===i);
  const blick=async(z)=>{let k=0;heller(z,.01);if(z.n)await bis(dt=>{heller(z,k+=dt*2);return k>1});return z};
  const zu=()=>{G.p.zeichen=null;G.p.freund=null};
  if(!D.gelernt&&l[0].lern)for(const z of l){
    await blick(z);let h=0,t=0;const reden=tippe('Mina',z.lern,true);fx.klick();
    await bis(dt=>{if(!Z.da)return false;t+=dt;h=echtDa(z.w)?h+dt:0;const hilf=!liest(D)||t>5;banner(hilf?z.w:'ruhig',Math.min(1,h/lang(z.w,.25)),true,h>0,hilf?null:'Was siehst du?');G.soll=z.w;if(!hilf)markiere(null);return t>1.2&&h>lang(z.w,.25)||t>14});
    fx.gut();pop('Gemerkt!','#b4e6c6');banner();await reden;if(z.w.includes('zu'))await augenAuf();await warte(.45);zu()}
  D.gelernt=true;setze('Mina',o.los||!G.dauer&&LOS[D.d.name]||'Jetzt ohne mich. Schau genau hin.');await warte(1.5);
  const folge=mische(l);while(folge.length<o.n)folge.push(zufall(l.length>1?l.filter(z=>z!==folge.at(-1)):l));
  for(let j=0;j<o.n;j++){
    const z=await blick(folge[j]),w=z.w,T=(o.tempo||3.1)*gangart(D)*S.tempo*(1+D.patzer*.2)*(1-j*.05);let t=0,da=0,falsch=0,aus=null,gesagt=false;fx.ansage();
    await bis(dt=>{if(!Z.da)return false;t+=dt;const hilf=D.patzer>0&&t>T*.45||sanft&&t>T*.55||D.sagt&&t>T*.25||liest(D)&&t>T*.75;if(hilf&&G.kap>=2)gesagt=true;
      da=echtDa(w)&&!gemischt(w)?da+dt:0;falsch=!ist(w)&&t>.45&&l.some(q=>q.w!==w&&echtDa(q.w))?falsch+dt:Math.max(0,falsch-dt);
      banner(hilf?w:'ruhig',Math.max(0,1-t/T),true,da>0,hilf?null:z.n?'Weißt du noch?':'Was siehst du?');G.soll=w;if(!hilf)markiere(null);
      if(t>.25&&da>lang(w,.16))aus=t<T*.5?'perfekt':'gut';else if(falsch>.55||t>T)aus='daneben';return aus!==null});
    banner();urteil(aus,w,D,aus==='daneben'?(t>T?'Zu lange geguckt!':'Falsch gelesen!'):aus==='perfekt'?'Gesehen!':'Erkannt!');D.fort((j+1)/o.n);D.selbstN++;if(aus!=='daneben'){if(!gesagt)D.selbstGut++;if(!z.n&&G.kap>=0&&!G.dauer)for(const k of w.split('+'))D.zk.add(k)}
    if(G.signal<=0){zu();return'tot'}
    if(aus==='daneben'){setze('Mina',z.war);D.rat=[z.war,z.w];await warte(1.5);verlesen(D)}else if(z.dank){setze(z.wer||'',z.dank);await warte(1.3)}
    if(w.includes('zu'))await augenAuf();await warte(.4*S.tempo);zu();await warte(.25);
  }
}
/* Erinnern: Ein Satz, und man muss selbst spüren, welches Gesicht dazugehört. Mehrere dürfen stimmen, verlieren kann man nicht */
async function erinnern(o,D){
  for(const[j,[satz,gut,antwort]]of o.l.entries()){
    const l=[...new Set(gut.map(ersatz))],alle=['boese','freundlich','staunen','mund','zu'].filter(geht);let h=0,x=0,t=0,fehl=0,frei=false;
    await tippe('Oma Edda',satz,true);fx.ansage();
    await bis(dt=>{if(!Z.da)return false;t+=dt;const hilf=t>11||fehl>1,da=l.some(echtDa);if(!alle.some(echtDa))frei=true; // erst loslassen, sonst zählt noch das Gesicht von eben
      h=da&&(frei||t>3)?h+dt:0;x=!da&&frei&&alle.some(q=>!l.includes(q)&&echtDa(q))?x+dt:0;
      banner(hilf?l[0]:'ruhig',j/o.l.length,true,da,hilf?null:'Was für ein Gesicht war das?');G.soll=l[0];if(!hilf)markiere(null);
      if(x>.7){x=-1.2;fehl++;G.p.frage=1;if(!G.still){fx.klick();pop('Hm, anders!','#f0a062')}}return h>lang(l.find(echtDa)||'',.3)||t>24});
    if(h<=.3)D.R.hilfe++;else urteil(fehl||t>11?'gut':'perfekt',l.find(echtDa)||l[0],D,'Ja, genau!');
    const warZu=echtDa('zu');banner();D.fort((j+1)/o.l.length);if(warZu){fx.gong();await augenAuf()}await tippe('Oma Edda',antwort,true);await warte(1.1);
  }
}
/* Zeigen: Hier gibt es kein Falsch. Irgendeine Miene halten, das Fenster antwortet darauf. Wer nur schaut, bekommt auch eine Antwort */
async function zeigen(){
  const l=['boese','freundlich','staunen','mund','zu'].filter(geht);let r=null,t=0,frei=false;const h={};fx.ansage();
  await bis(dt=>{if(!Z.da)return false;t+=dt;const da=l.find(echtDa);if(!da)frei=true;for(const w of l)h[w]=w===da&&frei?(h[w]||0)+dt:0;const k=da?h[da]/.7:0;
    banner(da||'ruhig',Math.min(1,k),true,!!da,da?null:'Zeig irgendein Gesicht');if(!da){G.soll='freundlich';markiere(null)}G.p.licht=Math.min(.3,k*.3);
    if(k>=1)r=da;else if(t>18)r='ruhig';return r!==null});
  banner();fx.gong();await bis(dt=>(G.p.licht=Math.min(1,(G.p.licht||0)+dt*.8))>=1);if(r==='zu')await augenAuf();return r;
}
/* Erster Griff mit Tasten: Der Fernseher geht erst an, wenn jemand ein Gesicht macht. Wer nichts drückt, den weckt nach 12 Sekunden der Schrott */
async function wecken(){if(kurz||G.flug)return;const p=G.p;let t=0,k=0,w=null,ton=0;setze('','Heute Nacht geht er an.');fx.ansage();
  await bis(dt=>{t+=dt;const da=String(Z.taste||'').split('+').find(q=>POSE[q]);if(da)w=da;k=da||t>12||k>.3?k+dt/.8:Math.max(0,k-dt);p.an=Math.min(1,k);if((ton+=dt)>.2&&k>0){ton=0;fx.laden(p.an)}
    banner(w||'ruhig',p.an,true,!!da,'Mach irgendein Gesicht');G.soll=w||'freundlich';markiere(w||(t%1.4<.9?['boese','freundlich','staunen'][t/1.4%3|0]:null));return k>=1||G.flug});
  banner();p.an=1;p.echo=w?{...leer(),...POSE[w]}:null;fx.an();await warte(.9);p.echo=null}
/* Mina macht drei Gesichter vor, der Fernseher antwortet groß im Bild. Die ersten zwei sagt sie an, beim dritten muss man hinschauen. Verlieren geht nicht */
async function vormachen(){if(kurz||G.flug)return;const p=G.p,l=[['freundlich','Mach mal so!'],['boese','Und jetzt so. Böser!'],['staunen','Und das? Schau genau hin.']].filter(([w])=>geht(w));
  for(const[i,[w,satz]]of l.entries()){if(G.flug)break;p.vor={...leer(),...POSE[w],steer:.35};setze('Mina',satz);fx.ansage();let t=0,h=0;const still=i===2;
    await bis(dt=>{t+=dt;const da=ist(w),hilf=!still||t>6;h=da?h+dt:0;banner(hilf?w:'ruhig',Math.min(1,h/.12),true,da,hilf?null:'Was für ein Gesicht ist das?');G.soll=w;if(!hilf)markiere(null);return h>=.12||t>12||G.flug});
    const gut=h>=.12;banner();if(gut){p.echo={...leer(),...POSE[w]};p.blitz=ruhe?0:.5;funken('#fbd28a',ruhe?8:22);fx.perfekt(i+1);pop('Genau so!','#fbd28a');await warte(1.15);p.echo=null}}
  p.vor={...leer(),freundlich:1,steer:.35};if(!G.flug)await warte(.4)}
/* Vertrauen: Augen zu, Mina zieht. Man hört nur Räder und Pfoten. Wer guckt, verliert nichts, es geht dann nur nicht weiter. Gibt zurück, wie oft geguckt wurde */
async function vertrauen(sek=10){
  G.flug=false;if(!geht('zu')){let k=0;await bis(dt=>{k+=dt/sek;G.p.dunkel=Math.min(1,k*3);return k>=1});G.p.dunkel=0;fx.gong();return 0}
  const zu=()=>echtDa('zu');let k=0,t=0,ton=0,auf=0,drin=false,blicke=0,schritt=0;banner('zu',0);fx.ansage();
  await bis(dt=>{if(!Z.da)return false;t+=dt;const g=zu();
    if(g){drin=true;if(auf>.5){setze('','')}auf=0;k=Math.min(1,k+dt/sek);if((ton+=dt)>.46){ton=0;fx.rad();if(schritt++%2)fx.pfote()}}
    else if(drin&&(auf+=dt)>.5&&auf-dt<=.5){blicke++;setze('Mina',blicke>1?'Ist gut. Ich bin noch da. Und jetzt wieder zu.':'Nicht gucken! Ist nicht schlimm. Mach sie wieder zu, ich warte.')}
    if(t>45)k=Math.min(1,k+dt/sek);G.p.fahrt=g?1:0;G.p.dunkel=Math.max(0,Math.min(.97,(G.p.dunkel||0)+(g?dt*1.6:-dt*.6)));if(drin)G.p.dunkel=Math.max(.72,G.p.dunkel);banner('zu',k,true,g);return k>=1});
  banner();G.p.fahrt=0;return blicke;
}
/* Durchs Fernrohr: ein Auge zu, egal welches. Wer nur beide zusammen schließen kann, dem hält Mina nach einer Weile eins zu. Hier kann nichts schiefgehen */
const einAuge=()=>!mitGesicht()?String(Z.taste).includes('zu'):Eingabe.mass().auge!=null?lid()>.6:Math.max(F.lidL,F.lidR)>.6&&Math.min(F.lidL,F.lidR)<.5||Math.abs(F.lidL-F.lidR)>.35;
async function fernrohr(sek,was='klar'){
  G.flug=false;let k=0,t=0,beide=0,gesagt=false,hilfe=false,ton=0;fx.ansage();
  await bis(dt=>{if(!Z.da)return false;t+=dt;const g=einAuge();if(g||hilfe)k=Math.min(1,k+dt/sek);else k=Math.max(0,k-dt*.12);
    beide=mitGesicht()&&!g&&lid()>.6?beide+dt:0;if(beide>1&&!gesagt){gesagt=true;setze('Mina','Nur eins! Mit dem anderen musst du ja gucken.')}
    if(!hilfe&&t>sek+14){hilfe=true;setze('Mina','Warte. Ich halt dir eins zu.')}
    if(g&&(ton+=dt)>1.4&&was==='meiner'){ton=0;fx.note(k*3|0)}
    banner('eins',k,true,g||hilfe);if(!mitGesicht()){G.soll='zu';markiere('zu')}G.p[was]=k*k*(3-2*k);return k>=1});
  banner();G.p[was]=1;
}
/* Optokinese: ein Licht anschauen, bis es abhebt, mit dem Blick tragen, mit einem Lidschlag loslassen.
   Gezeigt wird mit Augen und Kopf zusammen, die Augen allein sind auf kleinen Bildschirmen zu ungenau. Ohne Kamera: Finger, Maus oder Pfeiltasten.
   Scheitern geht nicht: Blinzeln zählt nur nah am Ziel, und wer lange braucht, dem hilft die Zauberin */
const Zeiger=()=>{let m=null,n=0,t=0,nick=null;const redet=Kiefer();return dt=>{t+=dt;const r=Z.roh;if(!r||!Z.da)return null;if(nick===null||!redet(r,t))nick=r.nick||0;const v=[r.kopf,nick,r.blickX||0,r.blickY||0]; /* wer redet, dem rutscht der Blick nicht weg */if(n<1){m=m?m.map((a,i)=>a+(v[i]-a)*.15):v;n+=dt;return null}
  return{x:(v[0]-m[0])*620+(v[2]-m[2])*95,y:(v[1]-m[1])*1500+(v[3]-m[3])*80}}};
async function zauber(){
  G.flug=false;const H=B.HERZ,l=[[60,150],[82,142],[104,153],[126,144],[148,153],[164,140],[72,128]].map(([x,y])=>({x,y,hx:x,hy:y})),frei=new Set(H.keys()),bild=$('szene').parentNode,pfeil={};
  const blick=Zeiger();let z={x:128,y:118},ziel={...z},hat=null,kand=null,blickt=0,t=0,nah=0,geholfen=false,zuVor=true,finger=null,unten=false,los=false,griff=null;
  G.p.lichter=l;G.p.zeiger={...z,k:0};
  const ort=e=>{const r=$('szene').getBoundingClientRect(),s=Math.max(r.width/256,r.height/192);finger={x:(e.clientX-r.left-r.width/2)/s+128,y:(e.clientY-r.top-r.height/2)/s+96}},
    hoer={pointermove:ort,pointerdown:e=>{ort(e);unten=true;griff={...finger}},pointerup:e=>{unten=false;los=true}},taste=e=>{if(/^Arrow(Up|Down)$/.test(e.key)){pfeil[e.key]=e.type==='keydown';finger=null;e.preventDefault()}};
  for(const k in hoer)bild.addEventListener(k,hoer[k]);const alt=bild.style.touchAction;bild.style.touchAction='none';addEventListener('keydown',taste);addEventListener('keyup',taste);
  const id=G.lauf,weg=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),setz=(i)=>{hat.fest=i;[hat.x,hat.y]=H[i];hat.heb=false;frei.delete(i);fx.perfekt(7-frei.size-1);hat=null;kand=null;blickt=0;nah=0;t=0;G.p.nah=null};
  $('wink').textContent=Ü(mitGesicht()?'Anschauen, tragen, blinzeln':'Antippen, tragen, loslassen');
  await bis(dt=>{if(G.flug||id!==G.lauf)return true;if(!Z.da)return false;t+=dt;
    if(mitGesicht()){const b=blick(dt);if(b)ziel={x:128+b.x,y:112+b.y}}
    else if(finger)ziel=finger;else{ziel={x:ziel.x+(Math.abs(F.steer)>.3?F.steer*95*dt:0),y:ziel.y+((pfeil.ArrowDown?1:0)-(pfeil.ArrowUp?1:0))*95*dt}}
    // Hilfe: Die Zauberin führt den Blick, wenn es lange nicht klappt
    const hilf=t>(geholfen?3.5:16);if(hilf){if(!geholfen)setze('Zauberin','Ich schieb ein bisschen mit. Merkt keiner.');geholfen=true;const q=hat?H[[...frei][0]]:null,o=l.find(x=>x.fest==null);ziel=hat?{x:q[0],y:q[1]}:{x:o.x,y:o.y}}
    ziel.x=Math.max(38,Math.min(218,ziel.x));ziel.y=Math.max(30,Math.min(172,ziel.y));const g=1-Math.exp(-dt*(finger?22:hilf?4:7));z.x+=(ziel.x-z.x)*g;z.y+=(ziel.y-z.y)*g;
    const zu=mitGesicht()?lid()>.6:String(Z.taste).includes('zu'),lidschlag=zu&&!zuVor;zuVor=zu;
    if(griff){if(!hat){const o=l.filter(x=>x.fest==null).sort((a,b)=>weg(a,griff)-weg(b,griff))[0];if(o&&weg(o,griff)<26){hat=o;o.heb=true;blickt=nah=0;fx.faden();z={...griff}}}griff=null}
    if(!hat){const o=l.filter(x=>x.fest==null).sort((a,b)=>weg(a,z)-weg(b,z))[0],da=o&&weg(o,z)<(finger?24:19);
      for(const x of l)if(x.fest==null){x.x+=(x.hx-x.x)*Math.min(1,dt*3);x.y+=(x.hy-x.y)*Math.min(1,dt*3)}
      if(da&&o===kand)blickt+=dt;else blickt=da?0:Math.max(0,blickt-dt*2);kand=da?o:null;
      if(da&&(blickt>.6||unten)){hat=o;o.heb=true;blickt=0;nah=0;fx.faden();t=Math.min(t,geholfen?2:4)}}
    else{hat.x+=(z.x-hat.x)*Math.min(1,dt*12);hat.y+=(z.y-hat.y)*Math.min(1,dt*12);const i=[...frei].sort((a,b)=>Math.hypot(H[a][0]-hat.x,H[a][1]-hat.y)-Math.hypot(H[b][0]-hat.x,H[b][1]-hat.y))[0],d=Math.hypot(H[i][0]-hat.x,H[i][1]-hat.y);
      G.p.nah=d<23?i:null;nah=d<23?nah+dt:0;
      if(d<23&&(lidschlag||los&&!mitGesicht()||nah>(hilf?.5:3.2)))setz(i);else if(los&&!mitGesicht()){hat.heb=false;hat=null}}
    los=false;G.p.zeiger.x=z.x;G.p.zeiger.y=z.y;G.p.zeiger.k=hat?0:Math.min(1,blickt/.6);return!frei.size});
  for(const k in hoer)bild.removeEventListener(k,hoer[k]);bild.style.touchAction=alt;removeEventListener('keydown',taste);removeEventListener('keyup',taste);if(id!==G.lauf)return;
  $('wink').textContent='';G.p.zeiger=null;G.p.nah=null;G.p.herz=.01;fx.sieg();await bis(dt=>(G.p.herz=Math.min(1,G.p.herz+dt*.7))>=1);G.p.lichter=[];
}
/* Zwei richtige Gesichter: Der Gegner wartet, und beide Mienen gelten. Die sichere bringt den Schritt einfach zu Ende.
   Die mutige muss gleich danach in einem schnellen Ring sitzen: Dann fällt der nächste Schritt weg, sonst kostet es Signal. Mina sagt vorher, was was ist */
/* Zwei Antworten nebeneinander, mit Kopf oder Miene: Ein deutlich gedrehter Kopf wählt immer die Seite, auf die er zeigt, wie bei allen anderen Fragen. Bei geradem Kopf zählt die Miene.
   Was man beim Erscheinen schon macht (Ruhegesicht, Rest vom letzten Ring), zählt erst nach einem Moment */
function seiten(l){const neu=[0,0];let n=0,frei=false;return dt=>{n+=dt;if(Math.abs(F.steer)<.35)frei=true;const kopf=ist('links')?0:ist('rechts')?1:-1,da=l.map(echtDa);da.forEach((x,i)=>{if(!x)neu[i]+=dt;else if(neu[i]<=.2)neu[i]=0}); // nur eine zusammenhängende Lücke zählt, ein zitterndes Ruhegesicht nicht
 
  return da.map((x,i)=>kopf<0?x&&!da[1-i]&&(neu[i]>.2||n>3):kopf===i&&(frei||n>2))}}
/* Ablesen: Was der Gegner lange zeigt, ist sicher. Was nur kurz aufblitzt, ist mutig. Die Wörter stehen beim ersten Mal dabei, danach nur noch für den, der lange zögert oder Hilfe braucht. Dann liegt die mutige Antwort auch nicht mehr immer rechts */
async function antwort(o,D){const a=ersatz(o.a),b=ersatz(o.b),el=$('wahl'),bs=[...el.children];if(a===b)return;const za=ZEICHEN[D.d.name]?.[o.a]?.[0],zb=ZEICHEN[D.d.name]?.[o.b]?.[0],H=G.held;
  let r=null,k=[0,0],n=0,worte=G.dauer||sanft||Gross.an||D.sagt||!za||!zb||a!==o.a||b!==o.b||!zweite&&!H.kenntMut;const um=!worte&&wuerfel()<.5,l=um?[b,a]:[a,b],seite=seiten(l),schild=()=>bs.forEach((x,i)=>x.firstChild.textContent=worte?Ü(i!=um?'{0}: mutig':'{0}: sicher',name(l[i])):name(l[i]));H.kenntMut=1;G.flug=false;banner();
  schild();bs.forEach((x,i)=>{x.style.setProperty('--k',0);x.onclick=()=>r=i});el.hidden=false;markiere('wahl');$('feld').classList.add('blick','antwort');
  await bis(dt=>{if(!Z.da)return false;n+=dt;if(za&&zb)G.p.zeichen=n%1.9>1.3?zb:za;if(!worte&&n>7){worte=true;schild()}seite(dt).forEach((ja,i)=>{k[i]=Math.max(0,k[i]+(n>.6&&ja?dt/1.1:-dt*1.5));bs[i].style.setProperty('--k',Math.min(1,k[i]));if(k[i]>=1)r=i});if(n>16)r=-1;return r!==null});
  G.p.zeichen=null;if(um&&r>=0)r=1-r;if(r===1&&!G.dauer&&!(H.mut??=[]).includes(G.name))H.mut.push(G.name);
  $('feld').classList.remove('blick','antwort');el.hidden=true;fx.gong();if(echtDa('zu'))await augenAuf();
  if(r<1){if(!r){urteil('gut',a,D,'Sicher!');D.R.gut--}setze(D.d.name,o.ra);await warte(1.8);return} // Wer gar nicht antwortet, bekommt keine Punkte. Sicher verbaut nie den besten Rang
  const vor=D.R.perfekt;let los=0;setze('Mina','Mutig! Jetzt muss es sitzen.');await warte(1);await bis(dt=>(los+=dt)>2.5||!echtDa(b)); // erst loslassen, sonst wäre es kein Wagnis
  if(await parade({n:1,m:[b],tempo:1.15},D)==='tot')return'tot';
  if(D.R.perfekt===vor&&!sanft){if(!G.dauer){G.held.kratzer=Math.min(4,(G.held.kratzer||0)+1);pop('Ein Kratzer mehr','#f0a062')}D.takt=.9;D.taktBis=D.dran+1;setze('Mina','Das war mutig. Es hat nur nicht gereicht.');await warte(1.6);return} // der Kratzer bleibt, bis Oma Edda ihn sieht
  setze(D.d.name,o.rb);signal(G.signal+10);D.takt=1.18;D.taktBis=D.dran+2;pop('Aus dem Takt gebracht!','#b4e6c6');await warte(2);return'sprung'}
/* Eigene Regeln, die es nur bei einem Gegner gibt. Beide lenkt man mit dem Kopf oder den Pfeiltasten.
   Motten: Der Schwarm fliegt dahin, wo man hinschaut. Man führt ihn zum Licht im Schacht. Hängt er über dem Fernseher, frisst er Signal.
   Auge: Es macht einem alles nach, schaut aber von selbst zu Mina. Man führt seinen Blick von ihr weg zu den Lichtern am Himmel */
async function lenken(o,D){const auge=o.art==='auge',ziele=(auge?[.75,-.1,.5,.2]:(z=>[z,-z,z*.6,-z*.6,z])(wuerfel()<.5?-.75:.75)).slice(0,o.n||3),p=G.p;let g=auge?-.3:0;G.flug=false;
  const mal=D.lenkMal=(D.lenkMal||0)+1,leicht=()=>mal>2||(D.lenkFehl||0)>1; // nach dem zweiten Scheitern zieht es schwächer, und die Richtung steht immer da
  if(mal>1){setze('Mina',auge?'Zieh seinen Blick zur Seite. Ich zeig dir, wohin!':'Schau zum Licht. Sie kommen mit!');await warte(.8)}else if(auge&&!zweite){setze('Mina','Es macht dir alles nach! Führ seinen Blick weg von mir, zu den Lichtern!');await warte(1.2)}
  for(const[j,ziel]of ziele.entries()){let t=0,h=0,aus=null,weh=0;fx.ansage();
    await bis(dt=>{if(!Z.da)return false;t+=dt;const ein=(ist('rechts')?1:0)-(ist('links')?1:0);
      const zug=leicht()?.5:1;if(auge)g=mitGesicht()?g+(Math.max(-1,Math.min(1,F.steer*1.5-(.7+j*.1)*zug))-g)*Math.min(1,dt*3):g+(ein*1.7-(.55+j*.1)*zug)*dt;
      else g=mitGesicht()?g+(Math.max(-.8,Math.min(.8,F.steer))-g)*Math.min(1,dt*4):g+ein*1.25*dt; // ganz gedrehter Kopf landet genau am äußeren Licht, nicht dahinter
      g=Math.max(-1,Math.min(1,g));const nah=Math.abs(g-ziel)<(mitGesicht()?.26:.2)+(leicht()?.1:0),gefahr=auge?g<-.6:Math.abs(g)<.22;h=nah?h+dt:Math.max(0,h-dt*2);
      if(gefahr&&t>1.2&&!hilft(D)){weh+=dt;signal(G.signal-dt*(auge?9:7)*S.schaden*(G.haerte||1))}
      p.lenk={g,ziel,k:Math.min(1,h/1),gefahr:gefahr&&t>1.2};const w=nah?'ruhig':g<ziel?'rechts':'links',hilfe=sanft||Gross.an||leicht()||!j&&!zweite||t>5;
      banner(hilfe?w:'ruhig',Math.min(1,h/1),true,nah,auge?'Führ seinen Blick zum Licht':'Führ den Schwarm zum Licht');G.soll=w;if(!hilfe)markiere(null);
      if(G.signal<=0)aus='tot';else if(h>=1)aus=weh>.4||t>5?'gut':'perfekt';else if(t>8)aus='daneben';return aus!==null});
    if(aus==='daneben')D.lenkFehl=(D.lenkFehl||0)+1;banner();if(aus==='tot'){p.lenk=null;return'tot'}urteil(aus,'ruhig',D,aus==='daneben'?'Entwischt!':aus==='perfekt'?'Geführt!':'Hingekriegt!');D.fort((j+1)/ziele.length);if(G.signal<=0){p.lenk=null;return'tot'}await warte(.5)}
  p.lenk=null}
const MODI={parade,ampel,blinzeln,echo,spucken,kraft,kuh,schein,lesen,erinnern,antwort,lenken};
const helferAnzeige=D=>{const e=$('helfer');e.hidden=!D||D.d.sanft;if(D)e.textContent=Ü('Mina hilft noch: {0}x',D.mina)};
/* Welche Miene will gerade nicht? Nur solche, auf die das Spiel verzichten kann */
const klemme=st=>{const l=(typeof st[1]==='string'?(st[2].m||[st[0]==='ampel'?'freundlich':st[0]==='spucken'?'spuck':'']).flatMap(x=>x.split('+')):[st[0]]).map(ersatz).filter(w=>TIPPS[w]&&geht(w)&&darfWeg(w));return new Set(l).size===1?l[0]:null};
/* Zweite Sendung: dieselbe Geschichte, aber keiner sagt mehr an. Die Gegner zeigen es nur noch selbst, und zwischen den Kapiteln spricht jemand von der anderen Seite des Flusses */
let zweite=lese('zweite','0')==='1';const setzeZweite=v=>{zweite=v;merke('zweite',v?'1':'0')};
/* In der Zweiten Sendung schweigt Mina, aber jedes Mal mit anderen Worten */
const STILL=['Den kennst du. Ich sag nichts.','Ich halt den Mund. Du hast Augen.','Guck du. Ich guck nur zu.','Das hatten wir schon. Diesmal ohne mich.','Pst. Der verrät sich gleich selbst.','Ich zähl nur mit. Lesen musst du.','Du brauchst mich hier nicht. Fast schade.'];let stillNr=0;const still=()=>STILL[stillNr++%STILL.length];
function stumm(d){const lies=d.schritte.find(q=>q[0]==='lesen'&&q[2].z[0].lern);let erst=true;const ohne=z=>z.map(({lern,...q})=>q);
  // Ein ersetzter Ring-Schritt bekommt auch einen neuen Satz: Der alte würde etwas anderes ansagen, als jetzt gilt
  return{...d,schritte:d.schritte.map(q=>{if(q[0]==='antwort')return['antwort','Mina: '+still(),q[2]];if(q[0]==='lesen')return['lesen',q[1],{...q[2],n:q[2].n+1,tempo:(q[2].tempo||3.1)*.86,z:ohne(q[2].z),los:q[2].los||still()}];
    if(lies&&erst&&q[0]==='parade'&&!q[2].gegen&&!q[2].stumm&&!q[2].blend){erst=false;const s=still();return['lesen','Mina: '+s,{n:3,tempo:3,z:ohne(lies[2].z),los:s}]} /* ein Schweigesatz, nicht zwei hintereinander */ return q})
    // Gestrafft: Es bleiben das Lesen, die eigene Regel des Gegners, die Wahl und der letzte Schritt. So kommt man in der Zweiten Sendung schneller ans Ufer
    .filter((q,i,l)=>d.sanft||i===l.length-1||['lesen','antwort','lenken','ampel','schein','kraft'].includes(q[0])||q[2]?.gegen||q[2]?.blend||q[0]==='ruhig'&&l.findIndex(x=>x[0]==='ruhig')===i)}}
/* Mina sagt es jedes Mal anders: wenn man allein lesen soll, und wenn man kein Zeichen verpasst hat */
const LOS={'Argus 7':'Ich halt mir die Augen zu. Jetzt du allein.','Onkel Funk':'Ich sag nichts mehr. Guck hinter den Witz.','Das Auge':'Ab hier red ich dir nicht mehr rein. Du kannst das.'},
  SIEG={Rost:'Du hast ihn gelesen wie ein Buch. Ein Buch mit Ohren.','Frau Krall':'Jedes Lächeln hast du auseinandergehalten. Sogar ihr echtes.','Argus 7':'Tausend Blicke hat der gezählt. Deiner war der erste, der zurückkam.','Onkel Funk':'Du hast gehört, was hinter den Witzen ist. Und das ganz ohne Ohren.',Motten:'Du wusstest immer, woher sie kommen. Mir war nur schwindlig.'};
// Der Stand eines Kampfes. Geschichte und Kurzspiele teilen ihn sich, damit keinem etwas fehlt
const neuesDuell=d=>({d,R:neuWertung(),patzer:0,zk:new Set,gesagt:new Set,hilf:new Set,hilfW:new Set,selbstN:0,selbstGut:0});
const BRIEFE=['Ist da wer? Ich hab hier ein altes Radio. Es rauscht so freundlich.','Ich hatte mal ein Mädchen mit einer orangen Jacke. Die war ihr viel zu groß.','Sie sollte reinwachsen. Das hat sie bestimmt längst.','Abends leuchtet etwas auf eurer Seite. Ganz klein. Seid ihr das?','Ich hab das Lied nicht vergessen. Ich summe es beim Abwasch. Falsch, wie immer.','Die Fähre fährt schon lange nicht mehr. Ich geh trotzdem jeden Abend ans Ufer.','Siehst du den kleinen Stern? Ich hab doch gesagt: Ich guck auch.'];
/* Mitten im Kampf meldet sich die Stimme vom anderen Ufer: Sie hört mit */
const FUNK=['Da bellt doch einer. Den kenn ich. Der hat immer an meinem Ärmel gezogen.','Ist das die Brücke? Da hab ich mal ein Lächeln bezahlt. Es war gar nicht mein bestes.','Die Lampen sieht man bis hierher. Nachts zähle ich sie. Eine blinzelt neuerdings.','Da redet wieder der mit den Witzen dazwischen. Einmal hab ich gelacht. Das hat er nicht gehört.','Da klappert Geschirr. So klappert nur eine Küche auf der Welt. Da wär ich jetzt gern.','Es flattert im Radio. Passt auf eure Blicke auf. Ich hab meinen noch, ich spar ihn für euch.','Jetzt ist es ganz still bei euch. Ich halt die Luft an. Ich guck hin, versprochen.'];
/* Nach jedem Brief schickt man ein Gesicht zurück. Ob es ankommt, hört man erst im nächsten: Sie merkt es am Radio */
const ZWISCHEN=['Zwischen zwei Sendern spricht jemand. Ganz leise.','Da ist sie wieder, die Stimme im Rauschen.','Es knistert. Dann räuspert sich jemand.','Zwischen zwei Sendern, wie jeden Abend um diese Zeit.'],
  ECHO={freundlich:'Eben war es kurz warm im Lautsprecher. Hat da wer gelächelt?',boese:'Das Radio hat geknurrt. Recht so. Ich bin auch manchmal böse auf den Fluss.',staunen:'Es hat gepiepst, ganz hoch. Als würde einer staunen. Doch nicht über mich?',mund:'Da hat einer gegähnt oder gesungen. Bei uns in der Familie ist das dasselbe.',zu:'Kurz war alles still. Nicht leer. Still wie bei einem, der zuhört.',ruhig:'Keine Antwort. Macht nichts. Ich rede einfach weiter, das kann ich gut.'};
async function brief(n){Musik.spiele('knister');fx.aus();G.p.rausch=ruhe?.15:.9;await warte(.7);await K.sag('',ZWISCHEN[n?1+(n-1)%3:0]);if(n&&ECHO[G.held.post])await K.sag('Eine Stimme',ECHO[G.held.post]);await K.sag('Eine Stimme',BRIEFE[n]);
  setze('',n?'Schick ihr ein Gesicht.':'Schick ihr ein Gesicht. Vielleicht kommt es drüben an.');G.held.post=await zeigen();fx.an();await warte(.5)}
/* Ohne Eile: eine Miene oder Richtung halten, bis sie sitzt. Kein Falsch. Erst muss man selbst hinschauen, nach einer Weile zeigt die Ansage, was gemeint ist,
   und wer gar nichts tut, kommt trotzdem weiter. o.falsch: was als „andersrum“ zählt, dann sagt Mina einmal o.mina */
async function gib(w,o={}){w=ersatz(w);const falsch=(o.falsch||[]).filter(q=>q!==w),spaet=o.hilfe??9,sek=lang(w,o.sek||.6);let h=0,x=0,t=0,fehl=0,frei=false;G.flug=false;fx.ansage();
  await bis(dt=>{if(!Z.da)return false;t+=dt;const hilf=t>spaet||fehl>1,da=echtDa(w);if(!da&&!falsch.some(echtDa))frei=true;
    h=da&&(frei||t>3)?h+dt:0;x=!da&&frei&&falsch.some(echtDa)?x+dt:0;
    banner(hilf?w:'ruhig',Math.min(1,h/sek),true,da,hilf?null:o.text||'Schau genau hin ...');G.soll=w;if(!hilf)markiere(null);
    if(x>.7){x=-1.5;fx.klick();if(!fehl++&&o.mina)setze('Mina',o.mina)}return h>sek||t>spaet+12});
  const gut=h>.3;banner();if(gut)fx.gut();if(gut&&w.includes('zu')){fx.gong();await augenAuf()}return{gut,fehl}}
/* Etwas im Bild weich bewegen, auch in verschachtelten Werten */
const zieh=(o,k,nach,s=.6)=>{const von=o[k]||0;let q=0;return bis(dt=>{q=Math.min(1,q+dt/s);o[k]=von+(nach-von)*q*q*(3-2*q);return q>=1})};
/* Morsen mit dem Lidschlag, ohne Eile: kurz ist ein Blinzeln, lang sind geschlossene Augen, bis es klingelt. Wer „Augen zu“ nicht kann, nimmt den Mund, mit Tasten zählt jede Taste.
   Erst zeigt das Licht am anderen Ufer das Muster ('kk' oder 'l'), dann antwortet der Fernseher. Ein Blinzeln zu viel schadet nie, und wer nichts schickt, kommt nach kurzer Zeit trotzdem weiter */
async function morsen(muster){const p=G.p,zu=geht('zu'),an=()=>!Z.da?false:mitGesicht()?zu?lid()>.55:F.mund>.5:!!Z.taste&&Z.taste!=='ruhig',lang=muster.includes('l');G.flug=false;
  for(const c of muster){p.drueben=1;fx.note(c==='l'?1:3);await warte(c==='l'?1.2:.22);p.drueben=.12;await warte(.3)}
  const text=()=>mitGesicht()?zu?lang?'Augen zu, bis es klingelt':'Zweimal kurz blinzeln':lang?'Mund auf, bis es klingelt':'Mund zweimal kurz auf':lang?'Eine Taste halten, bis es klingelt':'Zweimal kurz tippen';
  let war=false,dauer=0,pause=0,t=0,still=0,k=0,l=0,fehl=0,gut=false,geklingelt=false;fx.ansage();
  await bis(dt=>{if(!Z.da)return false;t+=dt;const a=an();p.hier=a?1:Math.max(0,(p.hier||0)-dt*5);
    if(a){dauer+=dt;pause=0;still=0;if(dauer>.8&&!geklingelt){geklingelt=true;fx.gong()}}
    else{if(war){if(geklingelt)l++;else if(dauer>.04){k++;fx.note(3)}}dauer=0;geklingelt=false;pause+=dt;still+=dt}
    war=a;banner(mitGesicht()?zu?'zu':'mund':'zu',lang?Math.min(1,dauer/.8):Math.min(1,k/2),true,a,text());G.soll=!mitGesicht()?(lang?!geklingelt&&!l:k<2&&t%1.1<.45)?'zu':'ruhig':null;if(mitGesicht())markiere(null);
    if(!a&&pause>(lang?.3:1.1)&&(k||l)){const ok=lang?l>0:k>=2&&!l||fehl>1;if(ok){gut=true;return true}
      if(lang||l){fehl++;setze('Mina',lang?'Das war kurz. Lass zu, bis es klingelt.':'Das war lang. Sie meint: kurz, kurz.');k=l=0}else if(pause>2.4){fehl++;setze('Mina','Einmal reicht nicht. Zweimal kurz!');k=0}}
    return still>13||t>32});
  banner();p.hier=0;if(mitGesicht()&&zu&&lid()>.55)await augenAuf();
  if(gut){fx.gut();for(let i=0;i<3;i++){p.drueben=1;await warte(.12);p.drueben=.2;await warte(.1)}p.drueben=.6}return gut}
/* Leuchten: den Schein des Fernsehers auf dem Boot halten, mit dem Kopf oder den Pfeiltasten. Nur im Licht kommt es voran. Verlieren geht nicht: Mina sagt, wohin, und zur Not reißt der Nebel auf */
async function leuchten(sek=9){const p=G.p,mix=(a,b,k)=>a+(b-a)*k;let t=0,weg=0,gesagt=0,ton=0;p.boot=0;p.schein=128;p.licht=0;G.flug=false;fx.ansage();
  await bis(dt=>{if(!Z.da)return false;t+=dt;const k=p.boot,bx=p.bx=mix(150,194,k)+Math.sin(t*.5)*46*(1-k)*(1-k);
    p.schein=mitGesicht()?p.schein+(Math.max(40,Math.min(216,128+F.steer*150))-p.schein)*Math.min(1,dt*6):Math.max(40,Math.min(216,p.schein+((ist('rechts')?1:0)-(ist('links')?1:0))*95*dt));
    const d=bx-p.schein,drauf=Math.abs(d)<20||t>38;p.licht=Math.max(0,Math.min(1,p.licht+(drauf?dt*3:-dt*3)));weg=drauf?0:weg+dt;
    if(drauf){p.boot=Math.min(1,k+dt/sek);if((ton+=dt)>.8){ton=0;fx.laden(k)}}
    if(weg>6&&gesagt<2){gesagt++;weg=0;setze('Mina',d<0?'Weiter links! Da, wo es knarrt.':'Weiter rechts! Da, wo es knarrt.')}
    p.nebel=1-k*.8;p.hier=.5+.5*p.licht;const w=Math.abs(d)<9?'ruhig':d<0?'links':'rechts';banner(w,k,true,drauf,'Halt das Licht auf dem Boot');G.soll=w;if(mitGesicht())markiere(null);return p.boot>=1});
  banner();p.schein=null;p.licht=1;fx.gong()}
async function duell(d){
  G.imDuell=true;G.still=!!d.sanft;if(zweite&&!G.dauer)d=stumm(d);
  G.flug=false;$('vor').hidden=true;const N=d.schritte.length,D=neuesDuell(d),lachAb=G.lacher;G.p.hp=1;signal(100);Musik.spiele(d.musik);anzeige(D.R);let nieder=0;D.mina=d.sanft?0:2;helferAnzeige(D);
  const scharf=!G.dauer&&G.kap>=3&&stufe>0&&!Gross.an&&!d.sanft;if(scharf)G.haerte=1.4;if(scharf&&G.kap>=4)D.eng=.92; // ab Kapitel 4 steht mehr auf dem Spiel. „Sanft“ und „Große Schrift, mehr Zeit“ bleiben, wie sie sind
  // Umgeschaltet wird, wenn man nicht damit rechnet: einmal zwischen zwei Aufgaben, einmal mitten in einer. Bei Oma Edda bleibt es ruhig
  const ernst=d.name==='Das Auge',erstes=!enden.length&&!G.dauer,wo=d.sanft||erstes&&G.kap<3?-1:1+zufall([...Array(Math.max(0,N-2)).keys()]);D.ueber=d.sanft||ernst||erstes?0:1; /* Beim ersten Mal lernt man die Gegner erst kennen: falsche Kanäle ab Kapitel 4, höchstens einer je Kampf */ // im Finale gibt es keine Scherzkanäle, nur Kanal 0
  $('stufen').innerHTML=d.schritte.map(()=>'<i></i>').join('');$('stufen').hidden=G.still;
  for(let i=0;i<N;i++){
    D.st=Math.min(D.st??stufe,stufe); // es zählt die leichteste Stufe, die im Kampf an war
    const st=d.schritte[i],neu=typeof st[1]==='string',saetze=[].concat(neu?st[1]:st[2]);
    const mina=saetze[0].startsWith('Mina: ');if(mina)saetze[0]=saetze[0].slice(6);
    if(neu&&mina&&st[0]==='parade'&&st[2].m.some(x=>ersatz(x)!==x))saetze[0]='Mach die Miene, die unten steht, wenn der Ring zugeht!';
    const wer=d.name==='Motten'||mina?'Mina':/^(Rost |Wuff)/.test(saetze[0])?'':d.name;
    if(d.laut)fx[d.laut]();fx.ansage();if(neu)banner();else{const w=ersatz(st[0]),q=rate(w,D);banner(q?'ruhig':w,0,false,false,q);if(q){G.soll=w;G.p.zeichen=zeigt(w,D);markiere(null)}}
    if(st[0]==='lenken'&&D.lenkMal)saetze[0]=st[2].art==='auge'?'NOCH EINMAL.':'Da sind sie wieder!'; // beim Wiederholen nicht denselben langen Satz
    let reden=tippe(wer,saetze[0],true),teil=0;
    await warte(neu?Math.max(1.9,Ü(saetze[0]).length*.045):sanft||d.sanft?1.9:1.3);
    D.fort=k=>{G.p.hp=1-(i+k)/N;Musik.druck((i+k)/N)};D.zeile=q=>{if(saetze[teil+1]&&q>.42){teil++;reden=tippe(wer,saetze[teil],true)}};
    if(D.dran!==i){D.dran=i;D.gelernt=false}
    const tr=D.R.perfekt+D.R.gut,ve=D.R.daneben;let aus=neu?await MODI[st[0]](st[2],D):await halten(st[0],st[1],D);
    if(await nachsehen(D)&&aus==='tot'){aufraeumen();D.harmlos=false;await reden;i--;continue} // am falschen Messen verliert keiner
    // Geschafft ist eine Aufgabe erst, wenn mindestens die Hälfte sitzt. Sonst wehrt sich der Gegner und es geht noch mal los
    if(aus!=='tot'&&!d.sanft&&['parade','ampel','blinzeln','spucken','lesen'].includes(st[0])&&D.R.perfekt+D.R.gut-tr<D.R.daneben-ve&&!hilft(D)){signal(G.signal-20*S.schaden);
      if(G.signal>0){aufraeumen();D.harmlos=false;await reden;banner();fx.knurr();D.R.kombo=0;anzeige(D.R);await tippe('Mina','Der steht noch! Das meiste ging daneben. Noch mal!',true);await warte(.7);i--;continue}aus='tot'}
    aufraeumen();D.harmlos=false;await reden;
    // Zweimal im Kampf springt Mina ein, gut sichtbar. Aber nur für Leute, die selbst schon etwas geschafft haben
    if(aus==='tot'&&D.mina>0&&D.R.tat>0){
      D.mina--;D.patzer++;if(liest(D))D.sagt=1;D.R.hilfe++;D.R.kombo=0;anzeige(D.R);banner();helferAnzeige(D);G.p.helfer=1;fx.stufe(3);pop('Mina springt ein!','#f0a062');G.p.wackel=.6;await warte(.5);fx.konter();funken('#f0a062',50);signal(70);
      await tippe('Mina',D.mina?'Finger weg von meinem Fernseher! Einmal kann ich noch.':'Das war mein letzter Trick. Jetzt musst du gucken!',true);await warte(.9);G.p.helfer=0;i--;continue}
    if(aus==='tot'){
      nieder++;D.patzer++;if(liest(D))D.sagt=1;D.R.kombo=0;anzeige(D.R);banner();if(!G.dauer&&!d.sanft){const neuer=!G.held.kratzer;G.held.kratzer=Math.min(4,(G.held.kratzer||0)+1);if(neuer)G.ersterKratzer=true}fx.aus();G.aus=1;G.p.rausch=ruhe?.15:1;await warte(.8);
      await tippe('Mina',['Bild weg! Moment, ich hau mal drauf.','Komm schon, du alte Kiste. Noch mal!','Gleich hast du ihn. Ich drück dir die Daumen, hab ja welche.','Oma sagt, einmal mehr aufstehen als umfallen reicht.','Deine Antenne war schief. So. Jetzt aber.','Wir haben Zeit. Die Halde läuft nicht weg.','Kurz durchatmen. Du hast keine Lunge? Dann brumm.','Ich zähl das gar nicht mit. Ehrlich.'][nieder<4?nieder-1:3+(nieder-4)%5]);await warte(.9);
      G.aus=0;fx.an();signal(100);if(G.ersterKratzer){G.ersterKratzer=false;await tippe('Mina','Oh. Jetzt hast du einen Kratzer in der Scheibe. Steht dir.');await warte(1)}
      if(D.patzer>=2&&nieder%2===0){ // festgefahren: selbst entscheiden, statt durchgewinkt zu werden
        const leichter=stufe>0,klemmt=!leichter&&mitGesicht()&&klemme(st),a=await wahl('Das Bild will nicht. Was jetzt?','Noch mal',leichter?'Leichter machen':klemmt?Ü('Ohne „{0}“ weiter',name(klemmt)):'Zum Titel');if(a===1){if(klemmt){ohneMiene.push(klemmt);merke('ohne',JSON.stringify(ohneMiene))}else if(leichter){stufe--;merke('stufe',stufe);S=STUFEN[stufe];sanft=stufe===0;pop(Ü('Schwierigkeit: {0}',Ü(S.n)),'#b4e6c6')}else{titel();return bis(()=>false)}}}
      if(nieder>=4&&!sanft&&!G.dauer){S=STUFEN[0];sanft=true;D.st=0;pop('Mina stellt leiser','#b4e6c6')} // nur für diesen Kampf, die gewählte Stufe bleibt
      i--;continue;
    }
    if(zweite&&!G.dauer&&FUNK[G.kap-1]&&i===(N-1>>1)&&!D.funkte){D.funkte=1;banner();G.p.rausch=ruhe?.15:.7;fx.aus();await tippe('Eine Stimme',FUNK[G.kap-1]);await warte(2.4);fx.an()}
    D.patzer=0;D.tatS=0;if(G.still){G.p.nah=1;fx.note(i%4)}else{G.p.hit=1;fx.treffer()}$('stufen').children[i].className='weg';signal(G.signal+(scharf&&!sanft?6:12));banner();await warte(.7);
    if(aus==='sprung'&&i<N-2&&d.schritte[i+1][0]!=='schein'){ // „ICH SEHE NICHTS MEHR“ gehört zur Geschichte und fällt nie weg
     i++;$('stufen').children[i].className='weg';D.fort(1)} // die mutige Antwort erspart den nächsten Schritt, nie den letzten
    if(i===wo)await zapp(D,ernst?'auge':undefined);
  }
  if(!G.dauer&&!d.sanft)G.held.vorgesagt=D.sagt?1:0;G.imDuell=G.still=false;if(scharf)G.haerte=1;S=STUFEN[stufe];sanft=stufe===0;G.p.hp=0;$('stufen').hidden=true;$('kombo').hidden=true;signal(100);helferAnzeige();
  // Rang: Anteil der sauberen Aktionen, Niederlagen kosten
  const genau=D.R.genN?D.R.gen/D.R.genN:1,R=D.R,q=(R.perfekt+R.gut*.6)/Math.max(1,R.perfekt+R.gut+R.daneben);let r=Math.max(0,nieder?Math.min(2,(q>.75?2:q>.5?1:0)):R.daneben===0&&R.gut<=(R.frueh||0)&&genau>=.55?4:q>=.85?3:q>=.65?2:1);const k=G.kap,zuschauer=R.tat<2;
  if(R.hilfe)r=Math.min(r,R.hilfe>1?2:3);if(zuschauer)r=0; // Gewinnen darf jeder, einen guten Rang gibt es nur fürs Mitspielen
  G.p.deko=[]; // die Scherz-Aufkleber fallen ab, bevor es ernst wird
  const karte=()=>{fx.rang(r);return rangkarte(RANG[r],`${zuschauer?Ü('Nur zugeschaut? Mach mit für mehr!')+'\n':''}${Ü('{0} Punkte',zahl(R.punkte))}\n${Ü('Perfekt {0}, Gut {1}, Daneben {2}',R.perfekt,R.gut,R.daneben)}\n${Ü('Bester Verstärker x{0}',Math.max(1,R.max))}${r===3&&!R.daneben&&enden.length?'\n'+Ü('Für S: noch genauer auf den Ring!'):''}${lachtext(lachAb)}`,2.8,D.fr)};if(!d.sanft&&d.name!=='Das Auge'&&k>0)await karte();
  if(!d.sanft&&d.name!=='Das Auge'&&k>0&&!kurz&&D.selbstN>1){const n=D.selbstN,g=D.selbstGut; // was man selbst gelesen hat, ohne dass es dastand
    await tippe('Mina',g>=n?SIEG[d.name]||'Kein Zeichen verpasst. So genau guckt sonst keiner hin.':g>=n*.6?Ü('{0} von {1} Zeichen hast du selbst gelesen. Ich hab fast nichts vorgesagt.',g,n):g>0?Ü('{0} von {1} Zeichen hast du selbst gelesen. Der Rest kommt vom Hingucken.',g,n):'Heute hab ich viel vorgesagt. Macht nichts. Guck beim nächsten Mal ins Gesicht, nicht auf die Schrift.');await warte(1.6)} // gleich nach dem Kampf. Danach gehört das Kapitel der Geschichte, und beim Auge wartet eine Entscheidung
  if(k>0&&RANG.indexOf(raenge[rk(k,D.st)])<r){raenge[rk(k,D.st)]=RANG[r];merke('raenge',JSON.stringify(raenge))}
  if(r===4)erfolg('rangs');if([1,2,3,4,5,6,7].every(i=>raenge[rk(i)]==='S'))erfolg('alles');
  if(!R.daneben&&!nieder){if(d.name==='Argus 7')erfolg('wimper');if(d.name==='Onkel Funk')erfolg('poker')}
  G.blitz=false; // nach dem ersten Kampf wird auch beim Schnellstart erzählt
  $('vor').hidden=false;$('punkte').textContent='';Musik.spiele(d.musik==='oma'?'oma':'weg');return nieder;
}
async function rangkarte(r,text,s=2.8,fr=null){const k=$('kapitel'),b=document.createElement('b'),m=document.createElement('small');b.textContent=r;b.className=r;if(r.length>2)b.style.fontSize='clamp(64px,20vw,110px)';m.textContent=text;m.style.whiteSpace='pre-line';const c=streifen(fr);k.replaceChildren(...[b,m,c].filter(Boolean));if(c)s+=1.6;k.hidden=false;setze('','');await warte(s);k.hidden=true}

/* ---------- Dauerglotzen, Tagesglotzen ---------- */
const ORTE=[['tor','Rost'],['bruecke','Frau Krall'],['treppe','Motten'],['sender','Onkel Funk'],['laterne','Argus 7'],['auge','Das Auge']];
const heute=()=>{const d=new Date();return{nr:d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate(),text:`${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}`}};
const heutiges=()=>{try{const t=JSON.parse(lese('tag','null'));return t?.nr===heute().nr?t:null}catch{return null}};
function mische(l){l=[...l];for(let i=l.length-1;i>0;i--){const j=wuerfel()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l}
/* Nach jeder Runde eine von zwei Röhren einsetzen, das ist zugleich die Atempause fürs Gesicht */
async function roehre(D){
  const frei=mische(Object.keys(ROEHREN).filter(k=>!(k in L)));
  if(frei.length<2){ // Alle Röhren drin: durchatmen und entscheiden
    const sicher=[['Flicken','Signal flicken'],['Abschirmen','Der nächste Treffer prallt ab']],gierig=[['Risiko','Eine Runde: Punkte x2, Treffer x3'],['Überladen','Für immer: 25 % mehr Punkte, alles schneller']],a=sicher[!L.schild&&(D.runde||0)%7===0?1:0],b=gierig[(L.ueber||0)<6?wuerfel()*2|0:0];
    const k=[a,b][await wahl(Ü('Durchatmen! Gesicht locker.\nLinks: {0}\nRechts: {1}',Ü(a[1]),Ü(b[1])),a[0],b[0])][0];
    if(k==='Flicken')signal(G.signal+35/Math.sqrt(G.haerte||1));else if(k==='Abschirmen')L.schild=true;else if(k==='Risiko')L.risiko=true;else L.ueber=(L.ueber||0)+1;pop(Ü(k)+'!',b[0]===k?'#f0443c':'#b4e6c6');
    fx.stufe(3);setze('','');await warte(.5);return}
  const[a,b]=frei,r=await wahl(Ü('Neue Röhre!\nLinks: {0}\nRechts: {1}',Ü(ROEHREN[a][1]),Ü(ROEHREN[b][1])),ROEHREN[a][0],ROEHREN[b][0]),k=[a,b][r];
  L[k]=true;pop(Ü(ROEHREN[k][0])+'!','#fbd28a');fx.stufe(3);setze('','');signal(G.signal+20/(G.haerte||1)**2);if(Object.keys(ROEHREN).filter(k=>k in L).length>=4)erfolg('roehre');await warte(.5);
}
/* Ab Runde 7 gilt jede Runde eine Sonderregel, die Gegner kommen gemischt, und Fehler tun mehr weh */
const REGELN={atem:['Kein Durchatmen','Die Angriffe kommen direkt hintereinander'],finte:['Lügentag','Fast alles ist angetäuscht'],welt:['Verkehrte Welt','Steht da „Gegenteil“, mach das Gegenteil'],blind:['Sendestörung','Kein Text, nur das kleine Gesicht'],zapp:['Zappwahn','Nach jeder Aufgabe wird umgeschaltet'],strom:['Stromausfall','Der Ring geht mittendrin aus. Achte auf das, was fliegt'],boss:['Sendeschluss','Das ganze Finale, alle Punkte mal 2'],doppel:['Doppelschicht','Immer zwei Sachen auf einmal']};
const mischeOrte=()=>{const l=mische(ORTE);if(l[0]===ORTE[5])l.push(l.shift());return l}; // nie gleich mit dem Gegenteil anfangen
async function runden(D,{orte=ORTE,ende=Infinity,start=null,sammeln=true,sek=0}){
  const ab=G.zeit;let runde=0,aus,regel=null;const noten=[];if(sek)G.uhr=ab+sek;
  for(;runde<ende;runde++){
    if(sek&&runde&&G.zeit-ab>sek){aus='zeit';break}
    if(start!==null)saat(start+runde*1000);
    const tief=Math.max(0,runde-5);if(tief&&runde%6===0){const zuvor=orte[5];orte=mische(orte);if(orte[0]===zuvor)orte.push(orte.shift())}
    const boss=(runde+1)%10===0&&!sek,[ort,name]=boss?ORTE[5]:orte[runde%6],schnell=Math.max(.5,1-runde*.055),boden=Math.max(.45,1-tief*.03-Math.max(0,tief-6)*.01),neu=!runde&&start===null&&!sek&&lese('schon','')!=='1',vor=D.R.daneben;K.szene(ort);D.d.name=name;Musik.spiele(ort==='auge'?'auge':'kampf');Musik.eile(G.eile=1+Math.min(.35,runde*.03));Musik.druck(Math.min(1,runde/8));G.haerte=1+tief*.1+Math.max(0,tief-4)**2*.04;G.eng=Math.max(.3,1-tief*.02);G.enge=Math.min(.22,Math.max(0,tief-13)*.012); // Es wird immer enger, ohne Deckel
   
    L.boss=boss;regel=boss?'boss':tief?zufall(Object.keys(REGELN).filter(k=>k!=='boss'&&k!==regel&&!(k==='welt'&&['bruecke','auge'].includes(ort))&&!(['finte','doppel'].includes(k)&&['bruecke','auge'].includes(ort)))):null;G.regel=regel;const blindAlt=L.blind;if(regel==='blind')L.blind=true;
    const gegner=Ü(name)+(ort==='auge'?'. '+Ü('Achtung, Gegenteil'):!regel&&runde===2?'. '+Ü('Ab jetzt mit Finten'):'');await titelkarte(Ü('Runde {0}',runde+1),regel?`${gegner}\n${Ü(REGELN[regel][0])}: ${Ü(REGELN[regel][1])}`:gegner,regel?2:sek?.8:1.1);
    if(!runde)merke('schon','1');if(!runde&&!['bruecke','laterne'].includes(ort)){setze('Mina','Mach die Miene genau dann, wenn der Ring zugeht!');await warte(1.6)}
    const viel=['boese','freundlich','staunen','mund'],P=(n,m,tempo,x={})=>()=>parade({n:n+(tief>4?1:0)+(tief>8?1:0),m,tempo:Math.max(boden,tempo*schnell*(regel==='welt'?1.3:regel==='doppel'?1.25:1))*(neu?1.35:1),finte:runde>1?.35:0,...x,...(regel==='finte'?{finte:m[0].includes('+')?0:.7}:{}),...(regel==='doppel'&&!x.gegen?{finte:0,m:['links+boese','rechts+boese','links+freundlich','rechts+freundlich','links+mund','rechts+mund','mund+staunen']}:{}),...(regel==='welt'&&m.some(w=>GEGEN[w])&&!x.gegen?{gegen:1,m:m.filter(w=>GEGEN[w])}:{})},D);
    const plan={
      tor:[P(2,['boese','staunen'],1.6),P(3,['links+boese','rechts+boese'],2.1,{finte:0}),()=>spucken({n:2},D)],
      bruecke:[()=>ampel({n:3,tempo:.7},D),P(3,['links+freundlich','rechts+freundlich'],2.1,{finte:0}),()=>spucken({n:2},D)],
      treppe:[P(4,['links','rechts','zu'],1.5),()=>spucken({n:3},D)],
      sender:[P(3,['mund','staunen','boese'],1.5),()=>echo({n:Math.min(4,2+(runde/6|0)),rueck:regel==='welt'},D),P(2,['mund+staunen','links+mund'],2,{finte:0})],
      laterne:[()=>blinzeln({n:2,tempo:.8},D),P(3,viel,1.5),()=>kraft({m:['boese','staunen']},D)],
      auge:[P(3,['boese','freundlich','links','rechts'],2.2,{gegen:1}),()=>spucken({n:2},D),()=>kraft({m:viel,lang:runde>6||boss},D)]}[ort];
    aus=null;
    for(const[i,f]of plan.entries()){
      if(sek&&G.zeit-ab>sek){aus='zeit';break}
      if(start!==null)saat(start+runde*1000+i+1);if(!runde&&i)setze('','');aus=await f();if(await nachsehen(D)&&aus==='tot')aus=null;
      if(aus==='tot'&&L.leben===true){L.leben=false;aus=null;aufraeumen();banner();G.p.rausch=ruhe?.15:1;fx.an();signal(60);pop('Ersatzröhre!','#fbd28a');await warte(.9)}
      if(aus==='tot')break;await warte(.3);
      if(start!==null)saat(start+runde*1000+i+500);if(i<plan.length-1&&(regel==='zapp'||(sek?runde===0&&i===1:!D.zappt&&wuerfel()<.6))){D.zappt=true;await zapp(D)}}
    D.zappt=false;if(regel==='blind'&&!blindAlt)delete L.blind;if(aus==='zeit')break;if(aus!=='tot'&&!sek&&wuerfel()<.22)await kuh({},D);
    const f=D.R.daneben-vor;noten.push(aus==='tot'?2:f?1:0);L.boss=false;if(boss&&aus!=='tot')signal(G.signal+30/Math.sqrt(G.haerte));D.runde=runde+1;G.sichere?.();delete L.risiko;if(D.R.punkte>=1e4&&G.dauer==='dauer')erfolg('dauer');
    if(aus==='tot')break;fx.treffer();await warte(.4);
    if(sammeln&&runde+1<ende){if(start!==null)saat(start+runde*1000+99);await roehre(D)}
  }
  G.regel=null;G.haerte=1;G.eng=1;G.enge=0;G.uhr=null;G.spurt=false;delete L.risiko;delete L.boss;const tot=aus==='tot';aufraeumen();banner();if(tot){fx.aus();G.aus=1;G.p.rausch=ruhe?.15:1;await warte(1);G.aus=0}else fx.sieg();$('kombo').hidden=true;return{runde:tot?runde+1:runde,noten,tot};
}
/* Herausforderung aus einer Blickpost: dieselbe Minute mit denselben Gegnern */
let forderung=null;
/* Tagesglotzen an mehreren Tagen nacheinander */
const tagZahl=nr=>Math.round(Date.UTC(nr/1e4|0,(nr/100|0)%100-1,nr%100)/864e5),serieRoh=()=>{try{const q=JSON.parse(lese('serie','null'));return q&&q.nr>0&&q.tage>0?q:null}catch{return null}},serie=()=>{const q=serieRoh();return q&&tagZahl(heute().nr)-tagZahl(q.nr)<=1?q.tage:0};
function serieWeiter(nr){const q=serieRoh();if(q?.nr===nr)return;merke('serie',JSON.stringify({nr,tage:q&&tagZahl(nr)-tagZahl(q.nr)===1?(+q.tage|0)+1:1}))}
/* Freiwilliger Probelauf nach dem Einrichten: jede Miene zweimal, in bunter Folge. Am Ende stehen nur Zahlen da, zum Kopieren für alle, die uns beim Testen helfen. Nie ein Bild, und gesendet wird nichts */
/* Ein Ergebnis als Text weitergeben: auf dem Handy auf Wunsch gleich teilen, sonst kopieren, notfalls zum Markieren hinlegen */
function gibText(wort,was,gleich){const f=$('fotoKnopf');f.textContent=Ü(wort);f.hidden=false;f.onclick=async()=>{let ab=false;const text=typeof was==='function'?was():was;const teile=async()=>{try{await navigator.share({text});return true}catch(e){ab=e.name==='AbortError';return ab}};
  if(gleich&&navigator.share&&matchMedia('(pointer:coarse)').matches&&await teile())return;
  try{await navigator.clipboard.writeText(text)}catch{if(await teile()){if(ab)return}else{const x=document.createElement('textarea');x.readOnly=true;x.value=text;x.rows=5;x.style.cssText='width:100%;font:18px VT323,monospace;user-select:text;-webkit-user-select:text';x.setAttribute('aria-label',Ü('Ergebnis kopieren'));f.after(x);x.select();setTimeout(()=>x.remove(),30000);return}}f.textContent=Ü('Kopiert')};return f}
async function probelauf(){
  const id=G.lauf,dran=['boese','freundlich','staunen','mund','zu','links','rechts'].filter(geht),misch=()=>dran.map(k=>[Math.random(),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),erste=misch();let zweite2=misch();if(dran.length>1)while(zweite2[0]===erste.at(-1))zweite2=misch();
  const reihe=[...erste,...zweite2],erg=Object.fromEntries(dran.map(k=>[k,[]]));let vertauscht=0,grundlos=0,neu=0,sehzeit=0,dunkel=0;const bilder0=Z.bilder,sieht=dt=>{sehzeit+=dt;if(Eingabe.licht()>1)dunkel+=dt};
  setze('Mina','Ich sag eine Miene an, du machst sie. Dazwischen guckst du ganz normal.');await warte(3.4);
  for(const[i,w]of reihe.entries()){
    let war=false;const pause=.7+Math.random()*.8;
    // Bleibt ohne Ansage eine Miene an, passt das gemerkte Ruhegesicht nicht zu dem Menschen, der hier sitzt. Dann neu einmessen, statt alles als verwechselt zu zählen
    for(;;){let t=0,ruhig=0,an=0;banner('ruhig',i/reihe.length);
      await bis(dt=>{if(!Z.da)return false;sieht(dt);t+=dt;const x=dran.some(ist);if(x&&ruhig>.4&&!war){war=true;grundlos++}ruhig=x?0:ruhig+dt;an=x?an+dt:0;banner('ruhig',i/reihe.length,true,!x);return ruhig>pause||an>2&&neu<3||t>6});
      if(ruhig>pause||an<=2||neu>2||id!==G.lauf)break;neu++;await messend(normal)();setze('Mina','Ich sag eine Miene an, du machst sie. Dazwischen guckst du ganz normal.')}
    // Was vor der Ansage schon an war, ist weder Treffer noch Verwechslung, bis es einmal ausging
    const vorher=new Set(dran.filter(ist));if(vorher.size&&!war)grundlos++;const ja=q=>{const an=ist(q);if(!an)vorher.delete(q);return an&&!vorher.has(q)};
    let u=0,da=0,wann=0,fremd=0,falsch=false;fx.ansage();
    await bis(dt=>{if(!Z.da)return false;sieht(dt);u+=dt;const g=ja(w),f=dran.filter(q=>q!==w&&ja(q)).length;if(g&&!da)wann=u;da=g?da+dt:0;fremd=!g&&f?fremd+dt:0;if(fremd>.3)falsch=true;banner(w,i/reihe.length,true,g);return da>.12||u>4});
    const gut=da>.12;erg[w].push(gut?wann:null);if(falsch)vertauscht++;if(gut){fx.gut();pop('Sitzt!','#fbd28a')}else fx.klick();
    if(w==='zu'){fx.gong();await augenAuf()}await warte(.45)}
  banner();if(id!==G.lauf)return;
  const alle=Object.values(erg).flat(),da=alle.filter(x=>x!==null),schnitt=l=>dez(l.reduce((a,b)=>a+b,0)/l.length,1),satz=da.length?Ü('{0} von {1} erkannt, im Schnitt {2} s nach der Ansage.',da.length,alle.length,schnitt(da)):Ü('Diesmal hab ich nichts erkannt. Das liegt an mir, nicht an deinem Gesicht. Licht von vorn hilft oft.');
  const zeilen=dran.map(k=>{const l=erg[k].filter(x=>x!==null);return`${name(k)}: ${l.length}/${erg[k].length}${l.length?`, ${schnitt(l)} s`:''}`}),rest=Ü('Verwechselt: {0}x. Ohne Ansage ausgelöst: {1}x.',vertauscht,grundlos)+(neu?'\n'+Ü('Ruhegesicht neu gemessen: {0}x.',neu):'');
  const text=['Lidschlag 7.1, '+Ü('Probelauf'),satz,...zeilen,rest,Ü('{0} Bilder in der Sekunde. Licht: {1}.',Math.round((Z.bilder-bilder0)/Math.max(1,sehzeit)),Ü(dunkel>sehzeit/2?'sehr dunkel':'hell genug')),Ü('Brille? Bart? Schreib dazu, was du magst:')+' '].join('\n');
  const k=$('kapitel'),b=document.createElement('b'),s=document.createElement('small');b.textContent=`${da.length}/${alle.length}`;b.style.fontSize='clamp(56px,17cqw,96px)';s.textContent=zeilen.join('\n')+'\n'+rest;s.style.cssText='font-size:clamp(15px,min(5.4cqw,6.6cqh),27px);line-height:1.08;color:#fff3cf';k.replaceChildren(b,s);k.hidden=false;fx.sieg();
  /* Ab hier wählt nur noch der Finger, und der Text bleibt auf dem Gerät liegen, bis die nächste Probe kommt: Wer zu schnell weitergeht, findet ihn unter „Probelauf“ wieder */
  let danach=0;const ganz=()=>danach?text.replace(rest,()=>rest+'\n'+Ü('Nach der Probe: Der Kopf hätte {0}x von selbst gewählt.',danach)):text,lege=()=>merke('probe',ganz());lege();
  probeHand=()=>{danach++;lege()};const f=gibText('Ergebnis kopieren',ganz);
  window.lidschlag.probe={get text(){return ganz()},erg,vertauscht,grundlos,neu};await wahl(satz+'\n'+Ü('Nur Zahlen, kein Bild. Verschickt wird nichts, außer du machst es selbst.'),'Weiter','Noch mal',null,false,probeHand).then(async r=>{k.hidden=true;if(r===1&&id===G.lauf){f.hidden=true;await probelauf()}})}
/* Nach einem Probelauf bleibt „Ergebnis kopieren“ auch bei der nächsten Frage stehen */
let probeHand=null;const gleichLos=async()=>{const h=probeHand;probeHand=null;const id=G.lauf,r=await wahl('Gleich losspielen?','Losspielen','Zum Titel',null,false,h);if(id===G.lauf)$('fotoKnopf').hidden=true;return r===0};
function dauer(art='dauer'){return fange(laufArt(art))}
/* Der Probelauf ohne Einrichten davor, aber immer mit frischem Ruhegesicht, denn oft sitzt hier jemand anderes als sonst: eigener Knopf unter „Mehr Spielarten“, oder die Adresse mit #probe am Ende, für Leute, die uns beim Testen helfen */
let nurProbe=false;const probeAb=()=>{nurProbe=true;gesicht('kali')};
async function laufArt(art){$('anmachen').hidden=true;const probe=nurProbe||art==='kali'&&G.dauer==='kali'&&G.probe;nurProbe=false;probeHand=null;
  wiederMerken();raeume();const id=G.lauf;zuletzt=Z.modus;merke('art',zuletzt);G.kap=0;G.dauer=art;G.starr=0;
  $('start').hidden=true;$('titel').hidden=true;$('pause').hidden=false;$('tasten').hidden=mitGesicht();document.body.classList.toggle('frei',mitGesicht());document.body.classList.toggle('tastend',!mitGesicht());
  G.probe=probe;if(art==='kali'&&probe&&mitGesicht()){const fremd=!Eingabe.messen.hat();K.szene('halde',{an:1,mina:1});Musik.spiele('titel');await messend(normal)();if(id!==G.lauf)return;await probelauf();if(id!==G.lauf)return;
    if(await gleichLos()){G.blitz=true;starte(1,fremd)}else titel();return}
  if(art==='kali'){ // Gesicht einrichten: jeder Befehl wird gezeigt, gemessen und nachgeprüft
    K.szene('halde',{an:1,mina:1});Musik.spiele('titel');G.messen=true;ohneMiene=[];merke('ohne','[]');await messend(einmessen)();if(id!==G.lauf)return; // immer mit allen Mienen, vielleicht sitzt hier jemand Neues
    const weg=['boese','freundlich','staunen','mund','spuck','zu'].filter(k=>!geht(k));fx.sieg();setze('Mina',weg.length?Ü('Fertig! Ohne: {0}. Im Menü kannst du das ändern.',weg.map(name).join(', ')):'Alles sitzt! Dein Gesicht ist eingerichtet.');await warte(weg.length?4:2.6);
    if(mitGesicht()&&await wahl('Noch eine Probe? Eine Minute, jede Miene zweimal. Danach steht da, wie gut ich dich erkenne.','Probe machen','Heute nicht')===0){if(id!==G.lauf)return;await probelauf()}if(id!==G.lauf)return;
    if(await gleichLos()){G.blitz=true;starte(1)}else titel();return}
  if(mitGesicht()&&(!Eingabe.messen.hat()||G.messen)){K.szene('halde',{an:1,mina:1});await messend(einmessen)()}else await messend(begruesse)();if(id!==G.lauf)return;
  const D=Object.assign(neuesDuell({name:''}),{fort(){}}),tag=art==='tag'?heute():null;let orte=ORTE;
  const tagErst=()=>{try{const e=JSON.parse(lese('tagerst','null'));return e?.nr===tag.nr?e:null}catch{return null}},ersterLauf=tag&&!tagErst();if(ersterLauf)merke('tagerst',JSON.stringify({nr:tag.nr,p:0}));
  if(tag){saat(tag.nr);orte=mischeOrte();const k=zufall(Object.keys(ROEHREN));L[k]=true;Musik.spiele('kampf');K.szene('halde',{an:1,mina:1});await titelkarte('Tagesglotzen',`${tag.text}\n${Ü('Röhre des Tages: {0}. {1}',Ü(ROEHREN[k][0]),Ü(ROEHREN[k][1]))}`,3)}
  const mini=art==='minute',rekordAlt=liste(art)[0]?.p||0,nr=Date.now();let mnr=0;if(mini){Post.frisch();mnr=forderung?.nr||1+Math.random()*9e8|0;saat(mnr)}if(mini||!tag&&rekordAlt)orte=mischeOrte();if(art==='dauer')G.sichere=()=>{const P=Math.round(D.R.punkte);if(D.R.tat>1&&P>0)eintrag('dauer',nr,P,D.runde||1)};
  const e=await runden(D,{orte,ende:tag?6:Infinity,start:tag?tag.nr:mini?mnr:null,...(mini?{sek:60,sammeln:false}:{})});Musik.spiele('titel');
  const P=Math.round(D.R.punkte),alt=tag?heutiges()?.punkte||0:rekordAlt,neu=P>alt&&D.R.tat>1;G.sichere=null;
  if(neu||!e.tot)Name.spiele(0,{wann:.7});
  if(tag){if(D.R.tat>1)serieWeiter(tag.nr);if(!e.tot)erfolg('tag');if(ersterLauf)merke('tagerst',JSON.stringify({nr:tag.nr,p:P}));const erst=tagErst()?.p||0;if(neu)merke('tag',JSON.stringify({nr:tag.nr,punkte:P,text:`Lidschlag ${Ü('Tagesglotzen')} ${tag.text}\n${Array.from({length:6},(_,i)=>['🟩','🟨','🟥'][e.noten[i]]||'⬛').join('')} ${Ü('{0} Punkte',zahl(P))} (${Ü(S.n)}${mitGesicht()?'':', '+Ü('mit Tasten')}${ohneMiene.length?', '+Ü('Ohne: {0}',ohneMiene.map(name).join(', ')):''}). ${Ü('Erster Versuch: {0}',zahl(erst))}${LINK?'\n'+LINK:''}`}))}
  else if(D.R.tat>1&&P>0)eintrag(art,nr,P,e.runde);
  if(tag&&heutiges()?.text)gibText('Teilen',heutiges().text+'\n'+Post.seite(),true); // gleich auf der Ergebniskarte
  const platz=tag?0:liste(art).findIndex(x=>x.id===nr)+1;
  await rangkarte(zahl(P),`${neu&&Name.von(0)?Name.von(0)+': ':''}${neu?Ü(tag?'Dein bester Lauf heute!':'Neuer Rekord!'):tag?Ü('Heute am besten: {0}',zahl(alt)):(platz>1?Ü('Platz {0}.',platz)+' ':'')+Ü('Zum Rekord fehlen {0}',zahl(alt-P+1))}\n${mini?Ü(e.tot?'Bild weg vor der Zeit':'Eine Minute geglotzt'):tag&&!e.tot?Ü('Alle 6 Runden geschafft'):Ü('Runde {0}',e.runde)}, ${Ü('Verstärker x{0}',Math.max(1,D.R.max))}${mini&&forderung?'\n'+(P>forderung.punkte?Ü('{0} geschlagen!',forderung.name||Ü('Herausforderung')):Ü('Bis {0} fehlen {1}',forderung.name||Ü('Herausforderung'),zahl(forderung.punkte-P+1))):''}${tag&&serie()>1?'\n'+Ü('{0} Tage hintereinander',serie()):''}\n${Ü('Perfekt {0}, Gut {1}, Daneben {2}',D.R.perfekt,D.R.gut,D.R.daneben)}${art==='dauer'?titelText(e.runde):''}${bilanz(D)}${lachtext(0)}`,4.2,D.fr);await mitnehmen();
  if(mini&&P>0&&D.R.tat>1&&Post.hat()){const f=$('fotoKnopf');f.textContent=Ü('Freunde herausfordern');f.hidden=false;f.onclick=()=>{const q=mnr;titel();void Post.fordern(q,P)}}
  const a=await wahl(Ü(mini?'{0} Punkte. Noch eine Minute?':'{0} Punkte. Noch eine Runde?',zahl(P)),'Noch mal','Zum Titel');if(id!==G.lauf)return;a===0?dauer(art):titel();
}
/* Titel für die erreichte Runde: Es gibt immer einen nächsten */
const TITEL=[[1,'Standbild'],[5,'Flimmerkiste'],[8,'Kabelsalat'],[12,'Farbfernseher'],[16,'Röhrenblick'],[20,'Sendemast'],[25,'Weltempfänger'],[30,'Drittes Auge']];
const titelText=n=>{const i=TITEL.filter(t=>n>=t[0]).length-1,d=TITEL[i+1];return'\n'+Ü('Titel: {0}',Ü(TITEL[Math.max(0,i)][1]))+(d?'\n'+Ü('Nächster ab Runde {0}',d[0]):'')};
/* Woran es lag: die Miene, die am öftesten danebenging, und wie knapp vor dem Ring die anderen saßen */
function bilanz(D){const v=D.vor||[],w=Object.entries(D.weg||{}).sort((a,b)=>b[1]-a[1])[0];
  return(w&&w[1]>1?'\n'+Ü('Wackelt noch: {0} ({1}x)',name(w[0]),w[1]):'')+(v.length>3&&liste('dauer').length+liste('minute').length>2?'\n'+Ü('Im Schnitt {0} s vor dem Ring',dez(v.reduce((a,b)=>a+b,0)/v.length,2)):'')}
/* Zum Schluss ein Satz von Mina, jedes Mal ein anderer */
async function mitnehmen(){const n=+lese('satz',Math.random()*MITNEHMEN.length|0)%MITNEHMEN.length;merke('satz',n+1);await tippe('Mina',MITNEHMEN[n],true);await warte(2.6)}
/* Erwischt: Lächeln, obwohl gerade niemand danach fragt. Zählt nur, wenn das Gesicht vorher ruhig war */
let lachFrei=0,lachZeit=0,lachPause=0;
function erwische(dt){
  lachPause-=dt;if(!mitGesicht()||!Z.da||G.kap<0||G.pause||G.dauer==='kali'||!geht('freundlich')||!Eingabe.messen.hat()||!$('auftrag').hidden||!$('wahl').hidden){lachFrei=lachZeit=0;return}
  if(F.freundlich<.3){lachFrei+=dt;lachZeit=0;return}
  if(lachFrei<.3||!ist('freundlich'))return;if((lachZeit+=dt)<.35)return;
  lachFrei=lachZeit=0;G.lacher++;erfolg('lach');if(lachPause<0){lachPause=9;pop(['Erwischt!','Du lachst ja!','Schon wieder!','Hihi. Selber!'][(G.lacher-1)%4],'#b4e6c6')}
}
const lachtext=ab=>{const n=(G.lacher||0)-ab;return n>0?'\n'+Ü('Echt gelacht: {0}x. Hat keiner verlangt!',n):''};
/* Nicken und Kopfschütteln: Gezählt wird, wie oft der Kopf deutlich hin und her geht, drei Mal in zwei Sekunden. Liest nur mit, an der Mienenerkennung ändert sich nichts.
   Pendel(schwelle) bekommt Werte und sagt, wie viele Schwünge es zuletzt waren */
const Pendel=ab=>{let hoch=null,tief=null,richt=0,zeiten=[],weite=0;return(v,t)=>{
  if(hoch===null)hoch=tief=v;hoch=Math.max(hoch,v);tief=Math.min(tief,v);
  if(richt<=0&&v-tief>ab){richt=1;zeiten.push(t);weite=v-tief;hoch=v}else if(richt>=0&&hoch-v>ab){richt=-1;zeiten.push(t);weite=hoch-v;tief=v}
  if(richt>0)tief=hoch;else if(richt<0)hoch=tief;zeiten=zeiten.filter(z=>t-z<2);return zeiten.length*(weite/ab>6?0:1)}}; // riesige Sprünge sind ein Erkennungsfehler, kein Nicken
/* Der Kiefer zieht das Kinn nach unten, und das sähe aus wie Nicken. Solange sich der Mund bewegt und kurz danach zählt darum kein Ja */
function Kiefer(){let m=null,bis=0;return(r,t)=>{const k=r.m?.[3]||0;if(m===null)m=k;if(Math.abs(k-m)>.1)bis=t+.5;m+=(k-m)*.2;return t<bis}}
function Geste(){const nein=Pendel(.15),redet=Kiefer();let ja=Pendel(.035),t=0,bild=-1;return dt=>{t+=dt;const r=Z.roh;if(!Z.da||!r||Z.bilder===bild&&Z.bilder>0)return null;bild=Z.bilder;const still=!redet(r,t);if(!still)ja=Pendel(.035);const a=still?ja(r.nick||0,t):0,b=nein(r.kopf,t);return b>=3&&b>=a?'nein':a>=3&&b<2?'ja':null}}
const wippe=async(ja)=>{let t=0;await bis(dt=>{t+=dt;G.nick=ja?Math.sin(t*13)*(1-t/.9):0;G.kopf=ja?0:Math.sin(t*13)*(1-t/.9);return t>.9});G.nick=G.kopf=0};
/* Eine Frage von Mina: nicken oder Kopf schütteln, tippen geht auch. true heißt Ja */
async function frage(text,ja='Ja',nein='Nein'){const r=await wahl(text,ja,nein,null,true)===0;await wippe(r);return r}
/* Zwei Antworten: Kopf zur Seite halten oder tippen */
/* Stille ist nie eine Antwort: Nach 40 Sekunden fragt das Spiel noch mal leise nach, nach 65 macht es Pause und wartet */
let antworte=null; // solange eine Frage offen ist: 1 und 2 oder ein kurzer Pfeil antworten
/* hand: Hier wählt nur Finger oder Taste. Der Kopf wird nur mitgezählt, damit man beim Kopieren nicht aus Versehen weitergeht */
async function wahl(frage,a,b,an,jn,hand){let geste=null,art=null,gefragt=false;const MAHNT=hand?170:40;
  G.flug=false;
  setze('',frage);const el=$('wahl'),bs=[...el.children];bs.forEach((x,i)=>{x.firstChild.textContent=Ü([a,b][i]);x.style.setProperty('--k',0)});el.setAttribute('role','group');el.setAttribute('aria-label',$('satz').textContent);el.hidden=false;
  let r=null,k=[0,0],frei=false,n=0,t=0;bs.forEach((x,i)=>x.onclick=()=>r=i);
  /* Die Tastatur steht gleich auf der ersten Antwort. Wer noch vom Weitertippen auf Enter drückt, antwortet damit nicht */
  el.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&(e.repeat||t<.7))e.preventDefault()};bs[0].focus({preventScroll:true});antworte=i=>{if(t>.35)r=i};
  const wink=()=>{art=Z.modus;geste=jn&&mitGesicht()?Geste():null;n=0;gefragt=false;$('wink').textContent=hand?Ü('Hier nur tippen. Dein Gesicht hat Pause.'):geste?Ü('Nicken heißt Ja, Kopfschütteln heißt Nein'):mitGesicht()?Ü('Kopf zur Seite und kurz halten'):matchMedia('(hover:hover) and (pointer:fine)').matches?Ü('Taste 1 oder 2. Pfeile gehen auch.'):''};wink();markiere('wahl');
  await bis(dt=>{t+=dt;if(art!==Z.modus){wink();frei=false}const gs=geste?.(dt);if(gs){r=gs==='ja'?0:1;return true}if(Math.abs(F.steer)<.35)frei=true;[['links',0],['rechts',1]].forEach(([w,i])=>{k[i]=Math.max(0,k[i]+(frei&&ist(w)?dt/1.3:-dt*2));if(hand){if(k[i]>=1){k=[0,0];frei=false;hand(w)}return}bs[i].style.setProperty('--k',Math.min(1,k[i]));if(k[i]>=1)r=i});an?.(k[0]>k[1]?0:k[1]>0?1:-1);if(!hand&&(k[0]||k[1]))n=Math.min(n,30);else if(mitGesicht()&&Z.da)n+=dt;
    if(r===null&&n>MAHNT&&!gefragt){gefragt=true;$('wink').textContent=$('ansage').textContent=Ü('Bist du noch da? Ich warte auf dich.');fx.ansage()}if(r===null&&n>MAHNT+25){wink();pausiere();melde('Lass dir Zeit. Die Frage läuft nicht weg.')}return r!==null});
  antworte=null;el.hidden=true;fx.gong();$('wink').textContent='';return r;
}
/* Entscheidung mit dem Blick selbst */
async function blickwahl(a,b,ta,tb){
  G.flug=false;$('feld').classList.add('blick');
  let r=null,k=[0,0],n=0,still=0,weg=0;
  setze('','Kein Zurück. Schau es an, wie du willst, und bleib dabei.');const el=$('wahl'),bs=[...el.children];
  bs.forEach((x,i)=>{x.firstChild.textContent=Ü([ta,tb][i]);x.style.setProperty('--k',0);x.onclick=()=>r=i});el.hidden=false;$('wink').textContent=mitGesicht()?'':Ü('Gedrückt halten, bis der Balken voll ist.');markiere('wahl');const seite=seiten([a,b]);
  await bis(dt=>{if(!Z.da)return false;n+=dt;seite(dt).forEach((ja,i)=>{k[i]=Math.max(0,k[i]+(n>1&&ja?dt/3.2:-dt*.5));bs[i].style.setProperty('--k',Math.min(1,k[i]));if(k[i]>=1)r=i});{const ruhig=n>1&&ist('ruhig')&&ist('starr')&&(mitGesicht()||Z.taste==='starr');weg=ruhig?0:weg+dt;still=ruhig?still+dt:weg>.5?0:still}G.p.angst=still>2?0:1;if(still>7)r=2;return r!==null});
  $('feld').classList.remove('blick');el.hidden=true;$('wink').textContent='';fx.gong();return r;
}
/* Augen zu, die Musik trägt den Moment */
async function schlaf(sek){
  if(!geht('zu')){Musik.spiele('stille');setze('','Es wird dunkel. Hör einfach zu.');G.name='dunkel';let k=0;await bis(dt=>{k=Math.min(1,k+dt/sek);G.p.prog=k;G.p.augelid=1-k;return k>=1||G.flug});G.p.prog=1;fx.gong();setze('','Und auf.');await warte(1.2);G.p.prog=0;return}
  Musik.spiele('stille');banner('zu',0);setze('','Augen zu. Hör einfach zu. Wenn es zweimal klingelt, darfst du sie öffnen.');
  let k=0,ton=0,n=0,drin=false;
  await bis(dt=>{const g=ist('zu');if(Z.da)n+=dt;k=Math.min(1,k+(g||n>30?dt/sek:0));if(g&&!drin&&k>.08){drin=true;G.name='dunkel'}if(g&&(ton+=dt)>1.1){ton=0;fx.laden(k)}G.p.prog=k;G.p.augelid=1-k;banner('zu',k,true,g);return k>=1});
  G.p.prog=1;banner();fx.gong();setze('','Und auf.');await warte(1.2);await augenAuf();G.p.prog=0;
}
/* ---------- Gedankenkarte ---------- */
async function gedanke(neu,mitte,a,b){
  if(kurz||G.blitz||G.flug){for(const id of neu)G.punkte.push({id,...GEDANKEN[id]});return}
  const zurueck=G.name,alt=G.p;Musik.spiele('titel');G.name='karte';const weit=document.body.classList.contains('weit');document.body.classList.add('weit');
  const punkte=G.punkte;G.p={hp:0,hit:0,talk:0,punkte};
  for(const id of neu){punkte.push({id,...GEDANKEN[id]});G.p.neu=id;beschrifte();fx.faden();await warte(.9)}
  const offen=[a,b];let i=await wahl('Ein neuer Gedanke. Welchem Faden folgst du?',a[0],b[0],n=>G.p.wahl=n<0?null:mitte);
  await sag(offen[i][0],offen[i][1]);
  $('marken').textContent='';G.name=zurueck;G.p=alt;document.body.classList.toggle('weit',weit);
}
function beschrifte(){$('marken').replaceChildren(...G.punkte.map(p=>{const s=document.createElement('span');s.textContent=Ü(p.t);const b=$('bild'),r=b.clientWidth/b.clientHeight/(4/3),am=getComputedStyle($('szene')).objectFit==='contain'?Math.min:Math.max;
  // Das Bild füllt den Rahmen wie object-fit: cover
  s.style.left=50+(p.x-.5)*100*am(1,1/r)+'%';s.style.top=50+(p.y-.5)*100*am(1,r)+'%';return s}))}
addEventListener('resize',()=>{if(G.name==='karte')beschrifte()});

/* ---------- Einmessen ---------- */
/* Macht gerade jemand, was verlangt ist? Nur grob, damit die Messung nicht vor dem Spieler losläuft */
const tut=w=>w==='ruhig'||(w==='links'?F.steer<-.25:w==='rechts'?F.steer>.25:w==='zu'?Math.max(F.lidL,F.lidR)>.5:Eingabe.regung()>.12);
/* „Geht bei mir nicht“: ab 5 Sekunden ohne Erfolg ein Knopf, damit niemand drei Anläufe abwarten muss */
let passe=null;$('passe').onclick=()=>{if(passe)passe.ja=true};
const passt=dt=>{if(!passe)return false;if(Z.da&&(passe.t+=dt)>5)$('passe').hidden=false;return passe.ja};
/* true, wenn etwas zu sehen war. Die Zeit läuft nur, solange jemand mitmacht. Nach 5 Sekunden hilft Mina, nach 9 wird trotzdem gemessen, falls eine Regung zu klein ist */
async function messe(w,sek,streng){
  Eingabe.messen.start();let n=0,wart=0,dran=0,los=w==='ruhig',half=false;
  await bis(dt=>{if(Z.da){const macht=tut(w);wart+=dt;dran=macht?dran+dt:0;
      if(!los&&(dran>.25||wart>9)){los=true;Eingabe.messen.start()}
      if(los&&(macht||wart>9))n+=dt;if(!los&&wart>5&&!half){half=true;$('wink').textContent=Ü('Lass dir Zeit. Ich warte.')}}
    banner(w,los?Math.min(1,n/sek):0,true,Z.da&&los&&tut(w));return passt(dt)||G.flug&&w!=='ruhig'||n>=sek&&Eingabe.messen.anzahl()>=5});
  if(half)$('wink').textContent='';if(passe?.ja){Eingabe.messen.start();Eingabe.messen.ende('ruhig');return false}return Eingabe.messen.ende(w,streng);
}
/* Kontrolle: Miene noch mal zeigen, bis das Spiel sie sicher sieht */
async function zeig(w,sek=8){let h=0,t=0;await bis(dt=>{if(passt(dt))return true;if(!Z.da)return false;t+=dt;const g=ist(w);h=g?h+dt:Math.max(0,h-dt);banner(w,Math.min(1,h/.3),true,g);return h>=.3||t>sek||G.flug});return h>=.3||G.flug}
async function locker(w){let t=0,n=0;banner('ruhig',0);await bis(dt=>{if(passt(dt))return true;if(!Z.da)return false;t+=dt;n=ist(w)?0:n+dt;return n>.7||t>6||G.flug});return n>.7||G.flug}
/* Danach kurz nachsehen: Sieht das Spiel jetzt ohne Ansage schon eine Miene, war das gemessene nicht das Alltagsgesicht (beim Lesen gelacht, Brauen hochgezogen). Dann noch mal */
const schonAn=()=>['boese','freundlich','staunen','mund','spuck','zu'].some(ist);
async function normal(){for(let n=0;n<3;n++){
  setze('Mina',n?'Noch mal, ganz locker. Guck, wie du immer guckst.':'Guck kurz ganz normal.');banner('ruhig',0);await warte(1.5);for(let v=0;v<3&&!await messe('ruhig',.9);v++);
  let ok=0,t=0;await bis(dt=>{if(passt(dt))return true;if(!Z.da)return false;t+=dt;ok=schonAn()?0:ok+dt;return ok>.4||t>1.8});if(ok>.4||passe?.ja)break}fx.klick()}
const darfWeg=w=>w==='spuck'||w==='zu'||['boese','freundlich','staunen','mund'].filter(geht).length>1;
/* Mina bringt eine Miene bei: Tipp, messen, locker lassen, noch mal zeigen. Klappt es nicht, kommt der nächste Tipp. Wer etwas gar nicht kann, spielt ohne */
async function bringbei(w,frage){passe={t:0,ja:false};try{return await lehre(w,frage)}finally{passe=null;$('passe').hidden=true}}
async function lehre(w,frage){
  const tipps=[frage,...TIPPS[w]||[]],ohne=()=>{banner();fx.klick();if(TIPPS[w]&&darfWeg(w)&&geht(w)){ohneMiene.push(w);merke('ohne',JSON.stringify(ohneMiene))}return false};
  for(let v=0;!G.flug;v++){
    if(v&&v%3===0){const weg=TIPPS[w]&&darfWeg(w);banner();$('passe').hidden=true;passe.t=0;
      if(v>5){setze('Mina',Ü('„{0}“ klappt noch nicht. Macht nichts, jedes Gesicht ist anders.',name(w)));await warte(3);return ohne()} // zweimal gefragt ist genug, sonst dreht es sich im Kreis
      if(await wahl(Ü('„{0}“ klappt noch nicht. Macht nichts, jedes Gesicht ist anders.',name(w)),'Weiter üben',weg?'Ohne spielen':'Überspringen')===1)return ohne();
      if(w!=='zu')await normal()}
    setze('Mina',(v?Ü('Noch nicht erkannt.')+' ':'')+Ü(tipps[v%tipps.length]));banner(w,0);if(!v)fx.klick();{let n=v?2.2:1.6;await bis(dt=>(n-=dt)<0||passt(dt))}if(passe.ja)return ohne(); // erst lesen, dann machen
    const da=await messe(w,v?1.3:1.1,v<2);if(passe.ja)return ohne();if(!da){if(G.flug)break;continue}
    if(w==='zu'){$('passe').hidden=true;banner();fx.gong();setze('Mina','Augen wieder auf!');await augenAuf();pop('Sitzt!','#fbd28a');await warte(1.2);return true} // mit geschlossenen Augen liest keiner mit
    setze('Mina','Und locker lassen.');if(!await locker(w)){if(passe.ja)return ohne();await normal();if(passe.ja)return ohne();continue}if(passe.ja)return ohne();
    setze('Mina','Genau so. Noch mal!');const sitzt=await zeig(w);if(passe.ja)return ohne();if(sitzt){$('passe').hidden=true;if(!G.flug)pop('Sitzt!','#fbd28a');fx.gut();banner(w,1,true,true);await warte(1.2);return true}
  }
  return false;
}
/* Werte aus Version 5 gelten weiter. Einmal kurz nachsehen, ob sie noch passen */
async function auffrischen(neu){
  setze('Mina','Moment, ich guck kurz, ob ich dich gut erkenne. Schau ganz normal.');banner('ruhig',0);await warte(1);if(neu||!await locker('boese'))await normal();
  if(geht('boese')){setze('Mina','Und jetzt zeig mir deinen bösen Blick.');banner('boese',0);await warte(.8);if(await zeig('boese',5)){if(!G.flug)pop('Sitzt!','#fbd28a');fx.gut()}else{await normal();await bringbei('boese','Guck jetzt böse, so wie du es gleich im Spiel machst.')}}
  banner();Eingabe.messen.fertig();
}
/* Bei jedem Start ein Blick, den man nicht merkt: Sieht das Spiel schon ohne Miene etwas, sitzt da wohl jemand anderes. Dann kurz neu messen.
   Auch ein Gesicht, das nur deutlich anders ruht als das gemerkte, gilt nicht still weiter: Mina misst es offen neu. FREMD ist gut ein Viertel einer bösen Miene */
const FREMD=.15;
async function begruesse(){
  if(!mitGesicht()||!Eingabe.messen.hat())return;if(Eingabe.messen.alt()){K.szene('halde',{an:1,mina:1});return auffrischen()}
  let ok=0,t=0;Eingabe.messen.start();await bis(dt=>{if(!Z.da)return false;t+=dt;const an=schonAn();if(an)Eingabe.messen.start();ok=an?0:ok+dt;return ok>.4&&Eingabe.messen.anzahl()>=5||t>2.5});const fern=Eingabe.messen.fern();Eingabe.messen.lass();
  if(ok<=.4){K.szene('halde',{an:1,mina:1});await auffrischen(true)}else if(fern>FREMD){K.szene('halde',{an:1,mina:1});await normal();banner();Eingabe.messen.sichere()}
}
async function einmessen(){
  if(mitGesicht()&&Eingabe.messen.hat()&&!G.messen)return begruesse();
  if(!mitGesicht()&&G.dauer!=='kali')return; // mit Tasten lernt man jede Miene, wenn sie drankommt
  if(mitGesicht()?Eingabe.messen.hat()&&!G.messen:kurz||G.blitz||G.flug)return;const extra=G.messen&&Eingabe.messen.hat();G.messen=false;
  let ohne=G.flug||(kurz||G.blitz)&&!extra&&G.dauer!=='kali'; // ohne: nur der kurze Ruheblick, die Story geht danach normal weiter
  if(!ohne&&!extra&&G.dauer!=='kali')ohne=await wahl(mitGesicht()?'Kurz üben? Dauert etwa eine Minute, danach erkennt dich das Spiel besser.':'Kurz die Tasten üben? Dauert etwa eine Minute.','Üben','Überspringen')===1;
  if(mitGesicht())await normal(); // ohne diesen kurzen Blick geht es nicht, alles andere ist freiwillig
  const dran=PROBE.filter(([w])=>w!=='ruhig'&&geht(w)).map(([w])=>w);
  for(const[w,frage]of PROBE){
    if(ohne||G.flug)break;if(w==='ruhig'||!geht(w))continue;
    if(mitGesicht()){ // Schritt für Schritt: Beim Einrichten geht es erst weiter, wenn der Spieler es sagt
      const nr=dran.indexOf(w),dann=dran[nr+1],einr=G.dauer==='kali';let ja;
      do{ja=await bringbei(w,`${nr+1}/${dran.length}: ${Ü(frage)}`);if(G.flug)break;banner()}while(einr&&ja&&dann&&await wahl(Ü('„{0}“ sitzt. Weiter mit „{1}“?',name(w),name(dann)),'Weiter','Noch mal')===1);
      continue}
    setze('Mina',frage);banner(w,0);fx.klick();
    {let k=0,n=0;await bis(dt=>{n+=dt;k=ist(w)?k+dt/.25:0;banner(w,Math.min(1,k),true,k>0);return k>=1||n>25||G.flug});if(!G.flug&&k>=1)pop('Sitzt!','#fbd28a')}
    fx.gut();if(w==='zu')await augenAuf();
  }
  // Sofort loslegen: nur noch der böse Blick, den Rost gleich braucht
  if(ohne&&G.blitz&&mitGesicht()&&geht('boese'))await bringbei('boese','Guck jetzt böse, so wie du es gleich im Spiel machst.');
  banner();if(mitGesicht())Eingabe.messen.fertig();
}

/* ---------- Ablauf ---------- */
/* Ende: ein Foto mit allen. Jede Miene ist richtig */
async function foto(){
  G.flug=false;G.posiert=true;setze('Oma Edda','Guck, wie du willst. Nur nicht wegrennen.');await warte(1.6);
  for(const n of[3,2,1]){pop(String(n),'#fbd28a');fx.tick(n/4);await warte(.9)}
  const f={...F};G.posiert=false;f.lidL=f.lidR=0;G.p.foto=f;G.p.blitz=1.6;fx.perfekt(0);setze('','');await warte(1.4);G.bild=f;
  return f.boese>.5?'boese':f.freundlich>.5?'freundlich':f.mund>.5||f.staunen>.5||f.spuck>.5?'quatsch':'ruhig';
}
/* Das Schlussfoto zum Mitnehmen: nur gemalte Pixel, nie das Kamerabild */
function fotoBild(f){const k=document.createElement('canvas');k.width=256;k.height=192;B.male(k.getContext('2d',{willReadFrequently:true}),'foto',.5,{hp:1,hit:0,talk:0,foto:f,ruhe:true});
  const c=document.createElement('canvas'),g=c.getContext('2d');c.width=1080;c.height=1080;g.fillStyle='#241333';g.fillRect(0,0,1080,1080);g.imageSmoothingEnabled=false;g.drawImage(k,28,60,1024,768);g.textAlign='center';g.fillStyle='#fff3cf';g.font='88px Sixtyfour, monospace';g.fillText('Lidschlag',540,950);g.fillStyle='#f0a062';g.font='46px "Jersey 15", monospace';g.fillText(Ü('Gespielt mit dem eigenen Gesicht'),540,1020);return c}
function fotoKnopf(){const alt=$('fotoKnopf');alt.hidden=!G.bild;if(!G.bild)return;const f=G.bild;alt.textContent=Ü('Foto mitnehmen');alt.onclick=()=>fotoBild(f).toBlob(async b=>{const d=new File([b],'lidschlag.png',{type:'image/png'});
  try{if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[d]})){await navigator.share({files:[d]});return}}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='lidschlag.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9000);alt.textContent=Ü('Gespeichert').replace(/^(Gespei|Opge|Enregis)/,'$1\u00AD')},'image/png')}
/* „Deine Sendung“: nach dem Abspann, später auch unter „Mehr Spielarten“. Läuft über die Uhr des Spiels, hält also bei Pause mit an */
let sendungAus=null;function sendungZu(){sendungAus?.();sendungAus=null}
const filmFoto=()=>{try{const f=G.bild||JSON.parse(lese('filmfoto','null'));return f&&typeof f==='object'?Object.fromEntries(Object.keys(leer()).map(k=>[k,Math.max(-1,Math.min(1,+f[k]||0))])):null}catch{return null}};
async function sendung(kurz=false){
  kurz=kurz===true;if(!Film.da())return;sendungZu();const spur=Musik.spur(),f=document.createElement('div'),c=document.createElement('canvas'),r=document.createElement('div');f.id='sendung';f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.setAttribute('aria-label',Ü('Deine Sendung'));c.width=Film.W;c.height=Film.H;c.setAttribute('role','img');c.setAttribute('aria-label',Ü('Mina: „Guck mal. Das bist du.“'));r.className='reihe';f.append(c,r);document.body.append(f);
  let auf=null,zu=false;void Musik.hole('abspann');let wache=setInterval(()=>{const h=G.pause||document.hidden;const war=f.hidden;f.hidden=!!G.pause;if(war&&!f.hidden)r.lastElementChild?.focus({preventScroll:true});auf?.halt(h)},150);sendungAus=()=>{zu=true;clearInterval(wache);auf?.weg();auf=null;f.remove()};
  f.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')r.lastElementChild.click()};f.onkeyup=e=>e.stopPropagation();
  const ablauf=Film.ablauf(kurz),lang=Film.dauer(ablauf),foto=filmFoto();c.getContext('2d',{willReadFrequently:true});await Promise.all([document.fonts?.load('20px VT323').catch(()=>{}),Film.bereit()]);
  for(;;){
    if(zu)return;let t=0,bild=0,je=1/30,last=0,weiter=false;const weg=knopf('Überspringen',()=>weiter=true);r.replaceChildren(weg);weg.focus({preventScroll:true});Film.male(c,ablauf,0,foto,ruhe);Musik.spiele('stille');Musik.spiele('weg');auf=Film.aufnahme(c);
    await bis(dt=>{t+=dt;if(t>=bild){bild=Math.max(bild+je,t-je/2);const a=performance.now();Film.male(c,ablauf,Math.min(t,lang-.01),foto,ruhe);last+=(performance.now()-a-last)*.1;if(last>18)je=1/20} /* 30 Bilder in der Sekunde, schwache Geräte bekommen 20 gleichmäßige */if(!kurz&&t>lang-6.4&&Musik.spur()==='weg')Musik.spiele('morgen');return weiter||t>=lang});
    if(zu)return;let datei=null;if(weiter){auf?.weg();auf=null;break}if(auf){const a=auf;auf=null;datei=await a.fertig().catch(()=>null);if(zu)return}
    const noch=await new Promise(ok=>{const l=[knopf('Noch mal',()=>ok(true)),knopf('Weiter',()=>ok(false))];if(datei)l.unshift(Object.assign(knopf('Film mitnehmen',e=>gibDatei(datei,e.currentTarget)),{className:'haupt'}));r.replaceChildren(...l);r.firstElementChild.focus({preventScroll:true})});if(!noch)break}
  sendungZu();if(G.kap<0)[...$('mehr').children].find(b=>b.dataset.p==='film')?.focus({preventScroll:true});if(G.kap>=0||spur==='titel')Musik.spiele(spur);postDa()}
/* Auf dem Handy teilen, sonst speichern */
async function gibDatei(d,b){
  try{if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[d]})){await navigator.share({files:[d]});return}}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(d);a.download=d.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);b.textContent=Ü('Gespeichert')}
/* Ende: der Spiegel. Erst das Pixelgesicht, auf Wunsch das echte. Das Bild wird nur gezeigt, nie gespeichert oder verschickt */
const echt=$('echt');
function echtWeg(){echt.hidden=true;$('deckel').hidden=true;$('deckel').className='';const c=$('echtbild');c.width=c.height=1;if(G.leih){G.leih=false;Eingabe.stopp()}}
async function spiegel(){
  G.flug=false;const id=G.lauf;
  /* Hier zählt nur ein Ja, das jemand wirklich gegeben hat: nicken, Kopf halten oder tippen. wahl() nimmt Stille nie als Antwort */
  if(!await frage('Und in echt? Traust du dich, dich selber anzugucken?','Ja, zeig mich','Heute nicht'))return sag('Mina','Auch gut. Im Bad hängt noch einer. Der hat Zeit.');
  const eigene=Eingabe.an();if(!eigene)melde(Ü('Dein Bild bleibt auf diesem Gerät. Es wird nicht gespeichert und nicht verschickt.'));try{await Eingabe.kamera()}catch{return sag('Mina','Die Kamera will nicht. Dann nimm den Spiegel im Bad. Der kann das schon länger.')}
  if(id!==G.lauf){if(!eigene&&!mitGesicht())Eingabe.stopp();return}G.leih=!eigene&&!mitGesicht();
  const v=$('kamera'),c=$('echtbild'),g=c.getContext('2d',{willReadFrequently:true}),tippen=()=>getippt=true;let getippt=false,t=0,zu=0,offenWar=false,satz=0;
  const platz=()=>{const s=$('szene'),w=s.clientWidth,h=s.clientHeight,m=Math.max(w/256,h/192);Object.assign(echt.style,{left:(w-256*m)/2+72*m+'px',top:s.offsetTop+(h-192*m)/2+14*m+'px',width:112*m+'px',height:132*m+'px'})};platz(); // genau über die gemalte Spiegelfläche
  Musik.spiele('stille');setze('','');echt.hidden=false;echt.onclick=tippen;
  const saetze=[[7.5,'Da bist du ja.'],[12,'Guck ruhig. Keiner stoppt die Zeit, keiner gibt Punkte.'],[18,mitGesicht()?'Und wenn du genug gesehen hast, mach kurz die Augen zu.':'Und wenn du genug gesehen hast, tipp auf den Spiegel.']];
  await bis(dt=>{t+=dt;platz();const r=echt.getBoundingClientRect(),q=Math.max(.3,r.width/Math.max(1,r.height));
    // Wird Stufe für Stufe schärfer: 20 Pixel, 40, 80, 160, dann echt
    const n=[20,40,80,160][t/1.6|0]||Math.min(960,v.videoWidth||480),h=Math.round(n/q);if(c.width!==n||c.height!==h){c.width=n;c.height=h;if(n<=160)fx.klick()}
    const b=v.videoWidth,k=v.videoHeight;if(b){const a=Math.min(b,k*q),e=a/q;g.setTransform(-1,0,0,1,n,0);g.drawImage(v,(b-a)/2,(k-e)/2,a,e,0,0,n,h);g.setTransform(1,0,0,1,0,0);if(n<=160)B.raster(g,n,h)}
    if(satz<3&&t>saetze[satz][0])setze('Mina',saetze[satz++][1]);
    if(lid()<.45)offenWar=true;zu=mitGesicht()&&t>13&&offenWar&&ist('zu')?zu+dt:0;
    return id!==G.lauf||v.srcObject?.active===false&&!G.pause||t>8&&(getippt||G.flug)||zu>.35||t>120});
  if(id!==G.lauf)return;
  const d=$('deckel');d.hidden=false;d.className='zu';fx.gong();setze('','');await warte(1.1);echtWeg();G.name='dunkel';G.p.prog=0;await warte(.8);
}
const K={p:null,held:G.held,wecken,vormachen,gib,zieh,morsen,leuchten,kann:k=>geht(k),zauber,frage,zeigen,vertrauen,fernrohr,gleite:(was,nach,s)=>{const von=G.p[was]||0;let k=0;return bis(dt=>{k=Math.min(1,k+dt/s);G.p[was]=von+(nach-von)*k*k*(3-2*k);return k>=1})},auf:augenAuf,tasten:()=>!mitGesicht(),foto,spiegel,sag,lausche,warte,auftrag,duell,wahl,blickwahl,schlaf,gedanke:(...a)=>zweite?null:gedanke(...a),einmessen:messend(einmessen),fx:n=>fx[n](),musik:n=>Musik.spiele(n),
 szene(n,p={}){document.body.classList.toggle('weit',n==='halde');document.body.classList.toggle('zart',n==='kueche');G.name=n;G.p=K.p={hp:1,hit:0,talk:0,...p}},
 async rang(){const f=G.rangSpaeter;G.rangSpaeter=null;if(f&&!kurz)await f()},
 zweite:()=>zweite,
 async abspann(){
  if(G.held.krall)erfolg('seele');
  const m=G.zeit/60|0,s=String(G.zeit%60|0).padStart(2,'0');
  if(!enden.includes(G.held.ende))enden.push(G.held.ende);merke('enden',JSON.stringify(enden));if(enden.length===3)erfolg('enden');await titelkarte('Ende','Bis zum nächsten Lidschlag',4);
  merke('kapitel','0');Film.sichere();if(G.bild)merke('filmfoto',JSON.stringify(G.bild));/* Am Ende der Geschichte hält nichts auf: Klemmt der Film oder der Abspann, geht es ohne weiter */
  for(const f of[sendung,()=>Abspann.zeig()])try{await f()}catch(e){console.error(e);sendungZu();Abspann.zu()}
  setze('',mitGesicht()?Ü('Gespielt {0}. Geblinzelt: {1}x. Längster Blick {2} Sekunden. Gesamtrang {3}. Enden gesehen: {4} von 3.',m+':'+s,G.geblinzelt,dez(G.rekord,1),gesamt(),enden.length):Ü('Gespielt {0}. Gesamtrang {1}. Enden gesehen: {2} von 3.',m+':'+s,gesamt(),enden.length));
  fotoKnopf();await warte(2);const neu=!zweite;merke('zweiteAuf','1');await wahl(neu?Ü('Neu: die Zweite Sendung. Keiner sagt mehr an. Dafür spricht jemand zwischen den Sendern. Code: ZWO'):$('satz').textContent,neu?'Zweite Sendung':'Noch mal von vorn','Zum Titel').then(async r=>{setzeZweite(r===0&&neu);if(r===0)return starte(0);
   /* Zum Abschied darf das Gesicht noch zu jemandem reisen */
   $('fotoKnopf').hidden=true;const id=G.lauf,post=await wahl('Mina: „Sollen wir noch jemandem ein Gesicht schicken?“','Blickpost','Heute nicht')===0;if(id!==G.lauf)return;titel();if(post)void postAb()});
  await bis(()=>false);
 }};
/* Nach jedem Kapitel der Code fürs nächste */
function weitBis(){return Math.max(0,Math.min(7,+lese('weit',0)|0))}
async function codeKarte(n){merke('weit',Math.max(n,weitBis()));setze('','');const k=$('kapitel'),b=document.createElement('b'),o=document.createElement('small'),u=document.createElement('small');o.textContent=Ü('Dein Code für Kapitel {0}',n+1);b.textContent=CODES[n];b.className='S';b.style.fontFamily='VT323,monospace';b.style.fontSize='clamp(84px,28vw,150px)';b.style.letterSpacing='.08em';u.textContent=Ü('Damit geht es hier weiter, auch auf einem anderen Gerät.');k.replaceChildren(o,b,u);k.hidden=false;fx.faden();await warte(3.2);k.hidden=true}
async function titelkarte(gross,klein,s=2.4){setze('','');const k=$('kapitel');k.replaceChildren(Ü(gross),Object.assign(document.createElement('small'),{textContent:Ü(klein)}));k.hidden=false;await warte(s);k.hidden=true}
addEventListener('pagehide',()=>{G.sichere?.();Film.sichere()});
function raeume(){lauscht=null;echoNr++;{const e=$('echo');if(e)e.style.opacity=0}dunkler();Post.zu();Abspann.zu();G.imDuell=G.still=G.misst=G.guckt=false;S=STUFEN[stufe];sanft=stufe===0;codeZu();sendungZu();Film.sichere();$('feld').classList.remove('blick','antwort');helferAnzeige();echtWeg();G.sichere?.();G.sichere=null;G.pausen=0;G.nach=0;G.lacher=0;wuerfel=Math.random;L={};G.regel=null;G.haerte=1;G.eng=1;G.enge=0;G.uhr=null;G.spurt=false;G.eile=1;Musik.eile(1);Eingabe.emp(EMP[emp][1]);if(G.eigen){Eingabe.messen.setze(G.eigen);G.eigen=null}aufraeumen();G.p.ring=null;G.funken=[];G.stopp=0;G.flug=false;$('vor').hidden=true;$('kombo').hidden=true;$('punkte').textContent='';G.lauf++;G.rangSpaeter=null;G.warte=[];G.aus=0;G.nick=G.kopf=0;G.pause=false;for(const i of['wahl','auftrag','stufen','kapitel','fotoKnopf'])$(i).hidden=true;$('marken').textContent='';setze('','');signal(100)}
function starte(n,nurMessen){return fange(laufKapitel(n,nurMessen))}
async function laufKapitel(n,nurMessen){$('anmachen').hidden=true;
  wiederMerken();G.dauer=false;raeume();zuletzt=Z.modus;merke('art',zuletzt);if(zweite)L.blind=true;const id=G.lauf;$('start').hidden=true;$('titel').hidden=true;$('pause').hidden=false;$('tasten').hidden=mitGesicht();document.body.classList.toggle('frei',mitGesicht());document.body.classList.toggle('tastend',!mitGesicht());
  if(n===0)G.blitz=false;const vonVorn=n===0;
  /* Das Label vor der Geschichte, ein Tipp überspringt es. kap steht schon auf 0, sonst hielte start.js das für den Titel und lüde mittendrin eine neue Fassung */
  if(vonVorn&&!kurz&&!nurMessen){G.kap=0;Musik.leiser(0);await new Promise(r=>Tarius.zeig({danach:r}));Musik.leiser(1);if(id!==G.lauf)return}
  if(n===0||G.blitz&&n===1){G.geblinzelt=0;G.zeit=0;G.rekord=0;for(const k in G.held)delete G.held[k];Film.leeren()}
  G.starr=0;
  G.punkte=[];const vorher=[['ich','mina','iris'],['rost'],['krall'],['lampe'],['knister'],['oma']].slice(0,n).flat();for(const i of vorher)G.punkte.push({id:i,...GEDANKEN[i]});
  if(n>0&&(nurMessen||mitGesicht()&&!Eingabe.messen.hat())){G.kap=n;K.szene('halde',{an:1,mina:1});Musik.spiele('titel');G.messen=true;await messend(einmessen)()}
  else if(n>0&&mitGesicht()){G.kap=n;await messend(begruesse)()}
  if(id!==G.lauf)return;G.messen=!!nurMessen&&n===0;
  for(;n<KAPITEL.length&&id===G.lauf;n++){
    G.kap=n;merke('kapitel',n);merke('weit',Math.max(n,weitBis()));
    if(n>0)K.szene(['halde','tor','bruecke','laterne','sender','zelt','nacht','auge'][n],{5:{draussen:1},6:{fahrt:1}}[n]);else K.szene('halde',{an:0});
    Musik.spiele(n?'weg':'titel');
    G.flug=false;const eilig=kurz||G.blitz,nachholen=G.blitz;$('vor').hidden=eilig;await titelkarte(KAPITEL[n].t,G.blitz?'':Ü('Kapitel {0}',n+1),eilig?1:2.4);await KAPITEL[n].lauf(K);if(id!==G.lauf)return;await K.rang();if(id!==G.lauf)return;G.blitz=false;if(id===G.lauf&&(nachholen||vonVorn&&n===1))await ANFANG(K,G.punkte.some(p=>p.id==='mina'));if(id!==G.lauf)return;if(n===1&&Film.da()&&!G.held.gefilmt){G.held.gefilmt=1;G.name==='tor'||K.szene('tor');G.p.hp=0;if(await wahl('Mina: „Ich hab dich gefilmt. Willst du mal gucken?“','Zeig her','Weiter')===0){if(id!==G.lauf)return;await sendung(true)}if(id!==G.lauf)return}if(zweite&&n<7){await brief(n);if(id!==G.lauf)return}if(n<7)await codeKarte(n+1); // der Schnellstart holt nach, wer Mina ist und was das Auge tut
  }
}
function kapitelBau(){const w=weitBis();
  $('kapitelwahl').replaceChildren(...(w>0?KAPITEL.slice(0,Math.min(w,7)+1).map((x,i)=>{const b=knopf(`${i+1} `,()=>{setzeZweite(false);modus(i)});b.setAttribute('aria-label',Ü('Kapitel {0}',i+1)+': '+Ü(x.t)+(raenge[rk(i)]?', '+raenge[rk(i)]:''));b.title=Ü(x.t);const r=document.createElement('b');r.textContent=raenge[rk(i)]||'';b.append(r);return b}):[]));}
let artenAuf=false;
const zeigeMehr=()=>{$('mehrFach').classList.toggle('auf',artenAuf);$('mehrAuf').setAttribute('aria-expanded',artenAuf)};
$('mehrAuf').onclick=()=>{artenAuf=!artenAuf;zeigeMehr();if(artenAuf)$('mehrFach').scrollIntoView({block:'nearest'})};
const zweiteAuf=()=>enden.length>0||lese('zweiteAuf','')==='1',starteZweite=()=>{setzeZweite(true);modus(0)};
function titel(){
  forderung=null;$('toast').hidden=true;
  raeume();document.body.classList.remove('frei','tastend');G.kap=-1;$('einstellungen').hidden=true;K.szene('titel');G.punkte=[];$('start').hidden=false;$('sprachen').hidden=false;$('titel').hidden=false;$('pause').hidden=true;$('tasten').hidden=true;$('worum').hidden=false;
  gewaehlt=false;G.blitz=false;$('mitGesicht').dataset.u=Ü('gleich zum Kettenhund');$('mitStory').dataset.u=Ü('von Anfang an');{$('mitGesicht').textContent=Ü('Sofort loslegen');delete $('mitGesicht').dataset.nur;$('mitGesicht').title='';}$('mitStory').hidden=false;$('mitStory').onclick=()=>{setzeZweite(false);gesicht(0)};$('mitTasten').hidden=false;$('mitTasten').textContent=Ü('Mit Tasten spielen');$('mitGesicht').onclick=()=>{setzeZweite(false);gesicht(1,false,true)};$('mitTasten').onclick=()=>{setzeZweite(false);melde('');Eingabe.stopp();wach();Musik.wecke();Name.spiele(0,{wann:.6});starte(0)};
  $('start').scrollTop=0;$('kapitelwahl').hidden=false;Musik.spiele('titel');const w=weitBis();zeigeMenue();
  $('arten').hidden=false;zeigeMehr();$('weiterKap')?.remove();if(w>0){const b=knopf(Ü('Weiter: {0}',Ü(KAPITEL[Math.min(w,7)].t))+(zweite?' ②':''),()=>modus(Math.min(w,7)));b.id='weiterKap';Pikto(b,'play');b.classList.add('haupt');$('haupt').prepend(b)}
  $('codeKnopf')?.remove();{const b=knopf('Code eingeben',()=>codeAuf());b.id='codeKnopf';$('mehrAuf').after(b)}
  $('mehr').replaceChildren(knopf('Blickpost',postAb),...(zweiteAuf()?[knopf('Zweite Sendung',starteZweite)]:[]),...(Film.da()&&lese('filmfoto','')?[knopf('Deine Sendung',filmAb)]:[]),...(enden.length?[knopf('Mitwirkende',()=>fange(Abspann.zeig(),()=>fange(Abspann.zeig())))]:[]),knopf('Eine Minute',()=>modus('minute')),knopf('Gesicht einrichten',()=>{nurProbe=false;gesicht('kali')}),knopf('Probelauf',()=>probeFrage()),...(probeKopie()),knopf('Dauerglotzen',()=>modus('dauer')),Pikto(knopf(Ü('Tagesglotzen')+(heutiges()?': '+zahl(heutiges().punkte):'')+(serie()>1?' · '+Ü('{0} Tage',serie()):''),()=>modus('tag')),'tag'),...(heutiges()?[knopf('Ergebnis kopieren',async e=>{const b=e.currentTarget,t=heutiges()?.text;try{await navigator.clipboard.writeText(t);b.textContent=Ü('Kopiert')}catch{melde(t)}})]:[]),knopf(Name.von(0)?Ü('Name: {0}',Name.von(0)):'Dein Name',()=>Name.oeffne({auge:NAMENSAUGE,danach:()=>{const y=$('start').scrollTop;titel();$('start').scrollTop=y}})),...(Eingabe.an()?[knopf('Kamera aus',()=>{Eingabe.stopp();titel()})]:[]));
  kapitelBau();
  Eingabe.Z.da=true;postDa();
}
/* Ein Brief, der während eines Spiels ankam, geht auf, sobald nichts anderes mehr offen ist */
/* ---------- Fangnetz ---------- */
/* Reißt mitten im Spiel etwas, bleibt das Bild nicht stumm stehen: Ton und Kamera gehen aus, und eine Karte sagt, was los ist. Das Kapitel ist gemerkt, Entscheidungen bleiben.
   Wer die Runde selbst verlässt, löst hier nichts aus: Dann stimmt die Laufnummer nicht mehr. Klemmt es zweimal an derselben Stelle, gibt es kein drittes „Noch mal“ */
const fange=(p,nochmal)=>{const id=G.lauf;return Promise.resolve(p).catch(e=>{if(id===G.lauf)panne(e,nochmal,true)})},filmAb=()=>fange(sendung(),filmAb),postAb=()=>fange(Post.neu(),postAb);
let pannen={wo:'',n:0,t:-1e9},gemeldet=new Set;
function panne(e,nochmal,fest){
  if(panneFach||e?.name==='AbortError'&&!fest)return;if(G.dauer==='tag'&&/"p":0}/.test(lese('tagerst','')))merke('tagerst','null'); // der erste Versuch des Tages zählt nach einer Panne nicht
 const s=String(e?.stack||e);if(!gemeldet.has(s)){gemeldet.add(s);console.error(e)}
  const kap=G.kap,art=G.dauer,blitz=G.blitz,f=forderung,ges=mitGesicht(),pr=G.probe,fenster=sendungAus?'film':Post.offen()?'post':codeFach?'code':Abspann.offen()?'abspann':'';if(kap<0&&!fenster)return; // am Titel läuft das Menü einfach weiter
  const wo=kap<0?fenster:art||'k'+kap,jetzt=performance.now();pannen={wo,n:pannen.wo===wo&&jetzt-pannen.t<180000?pannen.n+1:1,t:jetzt};
  if(kap>=0)nochmal=()=>{forderung=f;nurProbe=!!pr;if(ges)return gesicht(art||kap,false,blitz);if(art)return dauer(art);G.blitz=blitz;starte(kap)};
  const d=panneFach=document.createElement('div');let ganz=true;try{titel()}catch(x){ganz=false;console.error(x)}try{Eingabe.stopp();Musik.spiele('stille')}catch{}Eingabe.Z.fehler=String(e?.name||'Error');
  const h=document.createElement('h2'),p=document.createElement('p'),r=document.createElement('div'),zu=()=>{d.remove();panneFach=null},raus=()=>{zu();if(!ganz)return location.reload();Musik.spiele('titel');$('mitGesicht').focus({preventScroll:true});postDa()};
  d.id='panne';d.setAttribute('role','alertdialog');d.setAttribute('aria-modal','true');h.id='panneH';d.setAttribute('aria-labelledby','panneH');h.textContent=Ü('Das hat nicht geklappt');p.textContent=Ü(pannen.n>1?'Schon wieder dieselbe Stelle. Die klemmt wirklich. Magst du den Käfer losschicken?':'Bei mir ist eine Leitung gerissen. Das liegt nicht an dir. Deine Geschichte ist noch da.');r.className='reihe';
  if(nochmal&&ganz&&pannen.n<2)r.append(knopf('Noch mal',()=>{zu();nochmal()}));r.append(knopf('Zum Titel',raus));r.firstChild.classList.add('haupt');d.append(h,p,r,Kaefer.knopf(true));
  d.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')raus()};d.onkeyup=e=>e.stopPropagation();document.body.append(d);r.firstChild.focus({preventScroll:true})}
/* Was sonst niemand auffängt, etwa in der Blickpost. Nur Fehler aus unseren eigenen Dateien, nie Absagen des Browsers wie „Teilen abgebrochen“ */
const eigener=e=>e instanceof Error&&!(e instanceof DOMException)&&String(e.stack).includes(new URL('.',location.href).href);
addEventListener('unhandledrejection',e=>{if(eigener(e.reason))panne(e.reason)});addEventListener('error',e=>{if(eigener(e.error))panne(e.error)});
function postDa(){if(Post.wartet())setTimeout(()=>{if(Post.wartet()&&G.kap<0&&!belegt()&&!laeuft&&$('anmachen')?.hidden!==false)Post.oeffne()},400)}
/* Namen mit den Augen morsen: Kamera an, solange das Fenster offen ist. Lief sie vorher schon, bleibt sie an */
let morseNr=0,morseVorher=false;
const NAMENSAUGE={async start(fort){const nr=++morseNr,ab=()=>{if(nr!==morseNr)throw Object.assign(Error('abgebrochen'),{name:'AbortError'})};morseVorher=Eingabe.an();Musik.wecke();wach();await Eingabe.kamera();ab();await Eingabe.lade(fort);ab();while(document.hidden)await new Promise(ok=>document.addEventListener('visibilitychange',ok,{once:true}));ab();await Eingabe.kamera();ab();Z.modus='gesicht'},
  lid:()=>{const r=Z.da&&Z.roh,a=Eingabe.mass().auge;return r?a!=null?[r.lidL,r.lidR][a]:(r.lidL+r.lidR)/2:null},stopp(){morseNr++;if(!morseVorher)Eingabe.stopp()}};
const knopf=(t,f)=>Pikto(Object.assign(document.createElement('button'),{textContent:Ü(t),onclick:f}),t);
const melde=(t,k)=>{const m=$('meldung');if(G.kap<0)$('mitTasten').hidden=false;m.classList.toggle('laedt',k!=null);m.style.setProperty('--k',(k||0)*100+'%');m.hidden=!t;m.textContent=t?Ü(t):'';if(t)m.scrollIntoView({block:'nearest'})};
/* Das Versprechen zum Kamerabild steht groß und für sich, vor jedem Kamerastart */
const verspricht=t=>{const s=document.createElement('strong');s.textContent=Ü(t);$('meldung').append(s);s.scrollIntoView({block:'nearest'})};
/* Nach dem ersten Start merkt sich das Menü, womit gespielt wird */
let zuletzt=null;
function modus(n){if(zuletzt==='tasten'||zuletzt===null&&lese('art','')==='tasten'){Eingabe.stopp();melde('');Name.spiele(0,{wann:.6});typeof n==='string'?dauer(n):starte(n)}else gesicht(n)}
let laeuft=false;
/* Der rettende Knopf steht vor dem Text, sonst liegt er auf kleinen Handys unter dem Rand */
const dannTasten=(n,blitz)=>{if(G.kap>=0||n==='kali')return;$('mitTasten').hidden=true;const b=knopf('Mit Tasten spielen',()=>{Eingabe.stopp();melde('');Musik.wecke();wach();Name.spiele(0,{wann:.6});typeof n==='string'?dauer(n):starte(blitz?0:n)});$('meldung').prepend(b);$('meldung').scrollIntoView({block:'nearest'})};
/* Warum die Kamera gesperrt ist: fremde App, iPhone und iPad, sonst überall derselbe Weg */
const gesperrt=()=>/; wv\)|FBA[NV]|Instagram|TikTok|musical_ly|Line\//.test(navigator.userAgent)?'Diese App lässt keine Kamera zu. Öffne die Seite direkt in deinem Browser.':apfel?navigator.standalone?'Die Kamera ist gesperrt. Schließ das Spiel ganz, öffne es neu und tipp auf Erlauben.':'Die Kamera ist gesperrt. Öffne die Seite in Safari, lade sie neu und tipp auf Erlauben.':'Die Kamera ist gesperrt. Tipp links neben der Adresse auf das Symbol, erlaube sie und lade die Seite neu.';
async function gesicht(n,neu,blitz=false){if(laeuft)return;laeuft=true;try{await verbinde(n,neu,blitz)}finally{laeuft=false}}
/* App gewechselt, während die Kamera startet: warten, bis man zurück ist, dann noch mal fragen */
async function kameraHolen(id){for(;;)try{return await Eingabe.kamera()}catch(e){if(e.name!=='AbortError'||id!==G.lauf)throw e;while(document.hidden)await new Promise(ok=>document.addEventListener('visibilitychange',ok,{once:true}));await new Promise(ok=>setTimeout(ok,60))}}
async function verbinde(n,neu,blitz){
  const id=G.lauf,weg=()=>{if(id===G.lauf)return false;if(Z.modus!=='gesicht')Eingabe.ruh();melde('');return true}; // inzwischen etwas anderes gestartet: Kamera wieder aus, Spiel in Ruhe lassen
  Musik.wecke();wach();melde('Frage nach der Kamera ...');verspricht('Dein Bild bleibt auf diesem Gerät. Es wird nicht gespeichert und nicht verschickt.');
  try{await kameraHolen(id)}catch(e){
    const nein=e.name==='NotAllowedError'||e.name==='SecurityError';
    melde(nein?gesperrt():e.name==='NotFoundError'?'Ich finde keine Kamera an diesem Gerät.':'Die Kamera startet nicht. Vielleicht benutzt sie gerade eine andere App.');if(weg())return;dannTasten(n,blitz);
    $('link').hidden=!nein||!LINK;return}
  if(weg())return;
  try{await Eingabe.lade(k=>id===G.lauf&&melde(Ü('Lade die Gesichtserkennung: {0} Prozent',Math.round(k*100)),k))}catch(e){console.error(e);if(weg())return;Eingabe.stopp();melde('Die Gesichtserkennung konnte nicht geladen werden. Prüf die Verbindung und versuch es noch mal.');dannTasten(n,blitz);return}
  while(document.hidden)await new Promise(ok=>document.addEventListener('visibilitychange',ok,{once:true}));
  if(weg())return;
  try{await kameraHolen(id)}catch{if(weg())return;Eingabe.stopp();melde('Die Kamera ist nicht erreichbar. Tipp bitte noch mal.');return}
  if(weg())return;
  melde('');Z.modus='gesicht';wach();Musik.wecke();if(typeof n==='function')return n();if(n!=='kali')Name.spiele(0,{wann:.6});G.blitz=blitz;if(typeof n==='string')dauer(n);else starte(n,neu);
}
/* ---------- Code eingeben: tippen, mit dem Blick zeigen oder morsen ---------- */
let codeFach=null,codeLauf=0,panneFach=null;const belegt=()=>Name.offen()||!!codeFach||!!sendungAus||Post.offen()||Abspann.offen()||Kaefer.offen()||!!panneFach;
function codeZu(){if(!codeFach)return;codeLauf++;if(codeFach.dataset.kamera)NAMENSAUGE.stopp();codeFach.remove();codeFach=null}
function codeAuf(von=''){
  if(codeFach)return;const el=(art,text,k)=>{const e=document.createElement(art);if(text)e.textContent=text;if(k)e.className=k;return e},f=codeFach=el('div','','');f.id='codeFach';f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.setAttribute('aria-label',Ü('Code eingeben'));
  const h=el('h2',Ü('Code eingeben')),p=el('p',Ü('Drei Buchstaben. Den Code gibt es nach jedem Kapitel und nach jeder Nacht zu zweit.')),aus=el('div','','code'),gitter=el('div','','gitter'),reihe=el('div','','reihe');aus.setAttribute('aria-live','polite');
  let text='',fertig=false,art='';const morse=Object.fromEntries(Object.entries(Name.MORSE).map(([m,c])=>[c,m.replace(/\./g,'·').replace(/-/g,'–')]));
  const zeigeText=()=>aus.replaceChildren(...[0,1,2].map(i=>el('span',text[i]||'_',text[i]?'da':'')));
  const dazu=c=>{if(fertig)return;if(c==='⌫'){text=text.slice(0,-1);fx.klick()}else if(text.length<3){text+=c;fx.perfekt(text.length)}zeigeText();if(text.length===3)pruefe()};
  /* Codes von „Zu zweit“: die Nächte davor gelten als gefahren, dann geht es gleich hinüber */
  function nacht(n){fertig=true;codeLauf++;for(let i=0;i<n%3;i++)if(!+lese('koop-kabel-'+i,0))merke('koop-kabel-'+i,1);Sprung.setze('nacht'+n);fx.sieg();h.textContent=Ü(n>2?'Allein mit Mina':'Zu zweit auf der Rolle');p.textContent=Ü('Nacht {0}',n%3+1);gitter.remove();reihe.remove();setTimeout(()=>{Eingabe.stopp();location.href='koop.html'},1100)}
  function zwo(){fertig=true;codeLauf++;merke('zweiteAuf','1');fx.sieg();h.textContent=Ü('Zweite Sendung');p.textContent=Ü('Dieselbe Geschichte, aber keiner sagt mehr an. Dafür spricht jemand zwischen den Sendern.');gitter.remove();const los=knopf('Losspielen',()=>{codeZu();starteZweite()}),t=knopf('Zum Titel',()=>{codeZu();titel()});los.className='haupt';reihe.replaceChildren(los,t);los.focus({preventScroll:true});if(f.dataset.kamera){NAMENSAUGE.stopp();delete f.dataset.kamera}}
  function pruefe(){const k=CODES.indexOf(text),n=NACHTCODES.indexOf(text);if(n>=0)return nacht(n);if(text==='ZWO')return zwo();if(k<0){fx.autsch();p.textContent=Ü('Den kenne ich nicht. Guck noch mal nach.');aus.classList.add('falsch');setTimeout(()=>{if(codeFach!==f||fertig)return;text='';aus.classList.remove('falsch');zeigeText()},900);return}
    fertig=true;codeLauf++;merke('weit',Math.max(k,weitBis()));fx.sieg();h.textContent=Ü('Kapitel {0}',k+1)+': '+Ü(KAPITEL[k].t);p.textContent=Ü('Alles bis hierhin ist jetzt offen.');gitter.remove();
    const los=knopf('Losspielen',()=>{codeZu();setzeZweite(false);modus(k)}),t=knopf('Zum Titel',()=>{codeZu();artenAuf=true;titel();$('mehrFach').scrollIntoView({block:'nearest'})});los.className='haupt';reihe.replaceChildren(los,t);los.focus({preventScroll:true});if(f.dataset.kamera){NAMENSAUGE.stopp();delete f.dataset.kamera}}
  for(const c of[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ','⌫']){const b=el('button',c);b.type='button';b.dataset.c=c;if(morse[c])b.append(el('small',morse[c]));else b.setAttribute('aria-label',Ü('Löschen'));b.onclick=()=>dazu(c);gitter.append(b)}
  const zurueck=knopf('Zurück',()=>{codeZu();if(von){Eingabe.stopp();location.href=von;return}const y=$('start').scrollTop;titel();$('start').scrollTop=y;$('codeKnopf')?.focus({preventScroll:true})}),blick=knopf('Mit dem Blick',()=>kamera('blick')),mors=knopf('Mit den Augen morsen',()=>kamera('morsen'));reihe.append(blick,mors,zurueck);
  f.addEventListener('pointerdown',()=>Musik.wecke(),{once:true});f.append(h,p,aus,gitter,reihe);document.body.append(f);zeigeText();zurueck.focus({preventScroll:true});
  f.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')zurueck.click();else if(e.key==='Backspace')dazu('⌫');else if(/^[a-z]$/i.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey)dazu(e.key.toUpperCase())};f.onkeyup=e=>e.stopPropagation();
  /* App gewechselt: Die Kamera ist aus, also stehen beide Wege wieder zur Wahl */
  f.kameraWeg=()=>{if(!f.dataset.kamera||fertig)return;codeLauf++;NAMENSAUGE.stopp();delete f.dataset.kamera;f.classList.remove('zeigt','morst','blind');blick.disabled=mors.disabled=false;p.textContent=Ü('Drei Buchstaben. Den Code gibt es nach jedem Kapitel und nach jeder Nacht zu zweit.')};
  async function kamera(wie){
    const ich=++codeLauf;blick.disabled=mors.disabled=true;
    if(!f.dataset.kamera){p.textContent=Ü('Kamera startet')+'. '+Ü('Dein Bild bleibt auf diesem Gerät. Es wird nicht gespeichert und nicht verschickt.');try{f.dataset.kamera=1;await NAMENSAUGE.start(x=>{if(ich===codeLauf)p.textContent=Ü('Gesichtserkennung lädt: {0} %',Math.round(x*100))})}catch(e){if(ich!==codeLauf)return;NAMENSAUGE.stopp();delete f.dataset.kamera;blick.disabled=mors.disabled=false;p.textContent=Ü('Die Kamera will nicht. Tippen geht immer.');return}
      if(ich!==codeLauf)return}
    blick.disabled=wie==='blick';mors.disabled=wie==='morsen';art=wie;f.classList.toggle('zeigt',wie==='blick');f.classList.toggle('morst',wie==='morsen');
    p.textContent=Ü(wie==='blick'?'Schau einen Buchstaben an. Dann beide Augen kurz zu, bis es klickt.':'Punkt: Augen kurz zu. Strich: länger zu. Die Zeichen stehen unter den Buchstaben.');
    const M=Name.morser(),zeiger=Zeiger(),bs=[...gitter.children];let wahlB=null,t=0,zuSeit=null,da=true,altM='',z={x:0,y:0};
    const stand=()=>{for(const b of bs)b.classList.toggle('hin',b===wahlB)};stand();
    await bis(dt=>{if(ich!==codeLauf||codeFach!==f)return true;t+=dt;const sieht=Z.da&&!!Z.roh;f.classList.toggle('blind',!sieht);if(!sieht){if(da){da=false;M.verloren()}zuSeit=null;return false}if(!da){da=true;M.wieder(t)}
      if(wie==='morsen'){const vor=M.text;M.takt(t,(Z.roh.lidL+Z.roh.lidR)/2);if(M.z!==altM){altM=M.z;fx.klick();wahlB=bs.find(b=>Name.MORSE[M.z]===b.dataset.c)||null;stand()}if(M.text.length>vor.length){dazu(M.text.at(-1));wahlB=null;stand()}else if(M.text.length<vor.length)dazu('⌫');return false}
      const l=lid(),q=zeiger(dt);if(!q)return false;
      // Solange die Lider zugehen, bleibt die Auswahl stehen. Normales Blinzeln ist zu kurz und zählt nicht
      if(l>.5){zuSeit??=t;if(wahlB&&t-zuSeit>.28&&!wahlB.classList.contains('fest')){wahlB.classList.add('fest');fx.klick()}}
      else{if(zuSeit!==null){const d=t-zuSeit;zuSeit=null;const b=wahlB;b?.classList.remove('fest');if(b&&d>.28&&d<2.5)dazu(b.dataset.c)}
        if(l<.3){const g=1-Math.exp(-dt*7);z.x+=(q.x-z.x)*g;z.y+=(q.y-z.y)*g;const r=gitter.getBoundingClientRect(),x=r.left+r.width/2+Math.max(-1,Math.min(1,z.x/88))*r.width/2,y=r.top+r.height/2+Math.max(-1,Math.min(1,z.y/52))*r.height/2;
          const weg=b=>{const c=b.getBoundingClientRect();return Math.hypot((c.left+c.width/2-x)/c.width,(c.top+c.height/2-y)/c.height)};const nah=bs.reduce((a,b)=>weg(b)<weg(a)?b:a);if(nah!==wahlB&&(!wahlB||weg(nah)<weg(wahlB)-.28)){wahlB=nah;stand()}}}
      return false})}
}
/* Bildschirm anlassen: beim Spielen mit Gesicht immer, sonst (auch in Menü und Pause) bis 10 Minuten nach dem letzten Tippen. Auf iPhones meldet die Sperre in fremden Apps und vom Home-Bildschirm oft Erfolg, ohne zu wirken. Darum läuft dort immer ein unsichtbares Filmchen mit stiller Tonspur mit. Stummgeschaltet oder mit loop zählt es für iOS nicht, also springt es selbst zurück */
let sperre=null,holt=false;const film=$('wachfilm'),apfel=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
film.addEventListener('timeupdate',()=>{if(film.currentTime>4)film.currentTime=.1});
fetch('wach.mp4').then(r=>r.blob()).then(b=>film.src=URL.createObjectURL(b)).catch(()=>{}); // als Blob, denn Safari spielt Filme aus dem Offline-Speicher sonst nicht
async function wach(){
  if(document.hidden)return;
  if(apfel||!navigator.wakeLock)film.muted=false;
  if(film.paused&&film.src)film.play().catch(()=>{});
  if(!navigator.wakeLock||holt||sperre&&!sperre.released)return;holt=true;
  try{sperre=await navigator.wakeLock.request('screen')}catch{film.muted=false}finally{holt=false}
}
function schlafe(){film.pause();sperre?.release?.().catch(()=>{});sperre=null}
let letzte=0;for(const n of['pointerdown','keydown'])addEventListener(n,()=>letzte=performance.now(),true);
setInterval(()=>{if(document.hidden)return;if(G.kap>=0&&!G.pause&&mitGesicht()||performance.now()-letzte<600000)wach();else if(!laeuft&&(sperre||!film.paused))schlafe()},3000);
for(const n of['pointerup','keydown'])addEventListener(n,()=>wach());
$('link').onclick=async()=>{try{await navigator.clipboard.writeText(LINK);$('link').textContent='Kopiert'}catch{melde(LINK)}};
function pausiere(){
  if(G.kap<0||G.pause)return;G.pause=true;G.pausen=(G.pausen||0)+1;const spur=Musik.spur(),druck=Musik.druck();Musik.spiele('stille');$('start').hidden=false;$('worum').hidden=true;$('start').scrollTop=0;melde(G.kap>0&&!G.dauer?Ü('Pause. Dein Code: {0}',CODES[G.kap]):'Pause');
  if(!echt.hidden){const c=$('echtbild');c.width=c.height=1} // im Spiegel bleibt beim Anhalten kein Standbild stehen
  {$('mitGesicht').textContent=$('mitGesicht').title=Ü('Weiterspielen');$('mitGesicht').dataset.nur='';}$('mitGesicht').onclick=G.weiter=async()=>{const id=G.lauf;if(mitGesicht()||G.leih){try{await Eingabe.kamera();wach()}catch{if(id!==G.lauf||!G.pause)return;melde('Die Kamera ist nicht erreichbar. Tipp noch mal oder spiel mit Tasten weiter.');return}}if(id!==G.lauf||!G.pause){unnoetig();return}melde('');G.pause=false;G.nach=mitGesicht()?2:0;$('start').hidden=true;Musik.spiele(spur);Musik.eile(G.eile||1);Musik.druck(druck);
    if(!$('wahl').hidden&&!$('feld').classList.contains('blick'))$('wahl').firstElementChild.focus({preventScroll:true});else if($('start').contains(document.activeElement))document.activeElement.blur()};
  const n=G.kap,neuN=G.dauer||n;$('mitTasten').hidden=true;$('mitStory').hidden=true;$('sprachen').hidden=true;$('kapitelwahl').hidden=true;zeigeMenue();
  $('mehr').replaceChildren(knopf(G.dauer?'Von vorn':'Kapitel neu',()=>{melde('');G.dauer?dauer(G.dauer):starte(n)}),mitGesicht()?knopf('Gesicht neu einmessen',()=>{melde('');if(G.dauer){G.messen=true;dauer(G.dauer)}else starte(n,true)}):knopf('Mit Gesicht spielen',()=>gesicht(imLauf()?aufGesicht:neuN)),...(mitGesicht()?[knopf('Mit Tasten spielen',aufTasten)]:[]),knopf('Zum Titel',()=>{melde('');titel();$('mitGesicht').focus({preventScroll:true})}));
  $('mitGesicht').focus({preventScroll:true});
}
/* „Kapitel neu“ und „Von vorn“ fragen kurz nach: Der zweite Tipp gilt, nach 5 Sekunden ist die Frage wieder weg */
$('mehr').addEventListener('click',e=>{const b=e.target.closest('[data-p=neu]');if(!b||b.dataset.sicher)return;e.stopImmediatePropagation();
  const t=b.textContent;b.dataset.sicher=1;delete b.dataset.nur;b.textContent=Ü('Wirklich von vorn?');b.classList.add('haupt');fx.klick();
  setTimeout(()=>{delete b.dataset.sicher;b.dataset.nur='';b.textContent=t;b.classList.remove('haupt')},5000)},true);
/* Mitten im Kapitel zwischen Gesicht und Tasten wechseln: Es geht an derselben Stelle weiter, nur der laufende Angriff holt neu aus.
   Beim Einmessen und in Läufen mit Bestenliste beginnt es wie bisher von vorn, denn dort zählt, womit man spielt */
const imLauf=()=>!G.dauer&&!G.misst;
function messend(f){return async(...a)=>{const id=G.lauf;G.misst=true;try{return await f(...a)}finally{if(id===G.lauf)G.misst=false}}}
function zeigeSteuerung(){G.leih=false;zuletzt=Z.modus;merke('art',zuletzt);const g=mitGesicht();$('tasten').hidden=g;document.body.classList.toggle('frei',g);document.body.classList.toggle('tastend',!g);if($('wahl').hidden)$('wink').textContent=G.p.zeiger?Ü(g?'Anschauen, tragen, blinzeln':'Antippen, tragen, loslassen'):!g&&!G.soll&&$('satz').textContent?Ü('Tippen: weiter'):''}
function aufTasten(){const n=G.kap;melde('');Eingabe.stopp();if(!imLauf())return G.dauer==='kali'?titel():G.dauer?dauer(G.dauer):starte(n);zeigeSteuerung();if(G.pause)void G.weiter();else G.pausen=(G.pausen||0)+1}
/* Kennt das Spiel das Gesicht noch nicht, reicht ein ruhiger Blick in der Pause. Den Rest lernt es nebenbei */
async function aufGesicht(){const id=G.lauf,da=()=>id===G.lauf&&G.pause&&!document.hidden;
  // Auch ein gemerktes Gesicht wird verglichen, denn vielleicht hat das Gerät gerade die Hände gewechselt
  const kannte=Eingabe.messen.hat();melde('Guck kurz ganz normal.');for(let ok=false;da()&&!ok;){Eingabe.messen.start();for(let i=0;da()&&(i<12||Eingabe.messen.anzahl()<6);i++)await new Promise(ok=>setTimeout(ok,100));if(kannte&&Eingabe.messen.fern()<=FREMD)break;ok=Eingabe.messen.ende('ruhig')}
  Eingabe.messen.lass();if(Eingabe.messen.hat())Eingabe.messen.sichere()
  if(id!==G.lauf)return;if(!Eingabe.messen.hat())Eingabe.stopp();zeigeSteuerung();if(!G.pause)return;if(!mitGesicht()){melde('Pause');return}await G.weiter()}
$('wegTasten').onclick=aufTasten;
$('pause').onclick=pausiere;$('vor').onclick=()=>{if(!G.pause)G.flug=true};addEventListener('blur',()=>halte(null));document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.kap<0&&!laeuft&&Eingabe.an())Eingabe.stopp();codeFach?.kameraWeg();pausiere();Eingabe.ruh()}else if(G.kap>=0&&G.pause&&(mitGesicht()||G.leih))Eingabe.kamera().then(()=>{wach();unnoetig()}).catch(()=>void wiederDa())});
/* Kamera abgezogen, entzogen, eingefroren oder von einem Anruf unterbrochen: anhalten, sagen, was los ist, und von selbst wieder nach ihr sehen */
Z.beiEnde=grund=>{if(laeuft)return;if(G.kap<0){if(grund!=='weg'||Post.offen())Eingabe.stopp();if(Post.offen())return;if(codeFach)codeFach.kameraWeg();else if(!Name.offen())titel();return}if(!mitGesicht()&&!G.leih)return;pausiere();
  melde(grund==='weg'?'Die Kamera ist nicht erreichbar. Tipp noch mal oder spiel mit Tasten weiter.':'Die Kamera steht gerade still. Vielleicht braucht sie eine andere App. Ich guck immer wieder nach ihr.');void wiederDa()};
/* Immer seltener nachsehen. Hat jemand die Erlaubnis entzogen, fragt das Spiel nicht von selbst noch mal. Weiter geht es erst auf Knopfdruck */
let sucht=0,suchStufe=0,suchZeit=0;async function wiederDa(){if(performance.now()-suchZeit>60000)suchStufe=0;const nr=++sucht,id=G.lauf,gilt=()=>nr===sucht&&id===G.lauf&&G.pause&&!laeuft&&!document.hidden&&(mitGesicht()||G.leih);
  while(suchStufe<10){const s=[1,2,3,4,6,10,15,20,30,60][suchStufe++];suchZeit=performance.now()+s*1000;await new Promise(ok=>setTimeout(ok,s*1000));if(!gilt())return;if(Eingabe.stumm()&&s<4)continue;
    if(!Eingabe.lebt())try{if(Eingabe.an()&&!Eingabe.stumm())Eingabe.ruh();await Eingabe.kamera()}catch(e){if(['NotAllowedError','SecurityError'].includes(e.name))return;continue}
    for(let i=0;i<20&&gilt()&&!Eingabe.lebt();i++)await new Promise(ok=>setTimeout(ok,100));
    if(!gilt()){unnoetig();return}if(Eingabe.lebt()){wach();melde('Da ist dein Bild wieder. Weiter geht es, wann du willst.');return}}}
/* Fenster über dem Spiel: Tab bleibt darin, sonst landet man unsichtbar dahinter */
addEventListener('keydown',e=>{if(e.key!=='Tab')return;const f=[...document.querySelectorAll('[aria-modal="true"]')].filter(x=>x.getClientRects().length).pop();if(!f)return;const l=[...f.querySelectorAll('button,input,a[href],[tabindex="0"]')].filter(x=>!x.disabled&&x.getClientRects().length),i=l.indexOf(document.activeElement);if(!l.length)return;
  if(i<0||i===(e.shiftKey?0:l.length-1)){e.preventDefault();l[e.shiftKey?l.length-1:0].focus()}},true);
/* Kommt die Kamera erst, wenn man schon wieder im Menü ist, geht sie gleich wieder aus */
function unnoetig(){if(G.kap<0&&!laeuft)Eingabe.stopp()}
/* Vollbild und Größe: Auf großen Bildschirmen wachsen Schrift und Knöpfe mit */
const randmass=document.createElement('i');randmass.style.cssText='position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top,0px)';document.body.append(randmass); // wie hoch Uhr und Kerbe ins Bild reichen
const groesse=()=>{const w=innerWidth,h=innerHeight,z=Math.max(1,Math.min(3,w>h?Math.min(h/760,w/1250):Math.min(w/600,h/900)));document.documentElement.style.setProperty('--z',z);$('spiel').style.zoom=z;rand=parseFloat(getComputedStyle(randmass).paddingTop)||0;const d=document.documentElement.style;d.setProperty('--H',$('spiel').clientHeight+'px');
  /* Vom Home-Bildschirm aus endet die Seite auf iPhones manchmal um die Statusleiste zu früh. Der Streifen darunter ist dann schon Abstand genug zum Balken unten */
  const luecke=navigator.standalone&&h>w?screen.height-h:0;luecke>=20&&luecke<80?d.setProperty('--unten','0px'):d.removeProperty('--unten')};
addEventListener('resize',groesse);groesse();
/* Hinweise liegen über dem Spiel, damit die Musik weiterläuft. Umschaltgeräusch beim Öffnen und beim Zurück */
const hinweis=$('hinweis');let hinTxt='';
async function hinweiseAuf(e){e?.preventDefault();Musik.wecke();fx.aus();setTimeout(()=>fx.an(),240);
  hinweis.hidden=false;$('hinText').textContent='';$('hinZu').focus({preventScroll:true});
  try{const d=new DOMParser().parseFromString(hinTxt||=await(await fetch('hinweise.html')).text(),'text/html'),m=d.querySelector('main');m.querySelector('.knopf')?.remove();uebersetze(m);$('hinText').replaceChildren(...document.importNode(m,true).childNodes);hinweis.scrollTop=0;HinweisKnoepfe($('hinText'),Ü)}catch(x){console.error(x);location.href='hinweise.html'}}
function hinweiseZu(){if(hinweis.hidden)return;hinweis.hidden=true;fx.an();setTimeout(()=>fx.klick(),180);$('hinLink').focus({preventScroll:true})}
$('hinLink').onclick=hinweiseAuf;$('hinZu').onclick=hinweiseZu;addEventListener('keydown',e=>{if(e.key==='Escape'&&!hinweis.hidden){e.stopImmediatePropagation();hinweiseZu()}},true);
/* Sprachen: kleine Pixelflaggen */
const flagge=k=>{const c=document.createElement('canvas');c.width=24;c.height=16;const g=c.getContext('2d'),R=(f,x,y,w,h)=>{g.fillStyle=f;g.fillRect(x,y,w,h)},quer=(...f)=>f.forEach((x,i)=>R(x,0,Math.round(i*16/f.length),24,Math.ceil(16/f.length))),hoch=(...f)=>f.forEach((x,i)=>R(x,i*8,0,8,16));
  ({de:()=>quer('#111','#d00','#fc0'),nl:()=>quer('#ae1c28','#fff','#21468b'),pl:()=>quer('#fff','#dc143c'),fr:()=>hoch('#0055a4','#fff','#ef4135'),it:()=>hoch('#009246','#fff','#ce2b37'),ro:()=>hoch('#002b7f','#fcd116','#ce1126'),
   es:()=>{quer('#aa151b','#f1bf00','#f1bf00','#aa151b');R('#aa151b',5,6,4,4);R('#fff',6,7,2,2)},pt:()=>{R('#060',0,0,10,16);R('#f00',10,0,14,16);R('#ff0',7,5,6,6);R('#f00',8,6,4,4);R('#fff',9,7,2,2)},
   en:()=>{R('#012169',0,0,24,16);for(let i=0;i<24;i++){const y=i*15/23|0;for(const q of[y,15-y]){R('#fff',i,q-1,1,3)}}for(let i=0;i<24;i++){const y=i*15/23|0;R('#c8102e',i,y,1,1);R('#c8102e',i,15-y,1,1)}R('#fff',9,0,6,16);R('#fff',0,5,24,6);R('#c8102e',10,0,4,16);R('#c8102e',0,6,24,4)}})[k]();return c};
$('sprachen').replaceChildren(...Object.entries(SPRACHEN).map(([k,n])=>{const b=document.createElement('button');b.append(flagge(k));b.lang=k;b.dataset.k=k;b.title=n;b.setAttribute('aria-label',n);b.onclick=()=>{if(laeuft)return;Sprache(k);fx.weiter();alles()};return b}));
function alles(){document.documentElement.lang=Sprache();for(const b of $('sprachen').children)b.setAttribute('aria-pressed',b.dataset.k===Sprache());uebersetze(document.body);tastenBau();Gross.zeige();Kaefer.neu();for(const b of $('mienenwahl').children)b.textContent=Ü(WAS[b.dataset.k]);zeigeTon();if(G.pause){$('mitGesicht').textContent=$('mitGesicht').title=Ü('Weiterspielen');$('mitGesicht').dataset.nur='';}else titel();zeigeMenue();if($('meldung').querySelector('.haupt'))probeFrage(true)}
const vollAn=()=>document.fullscreenElement||document.webkitFullscreenElement;
const vollbild=async()=>{const d=document,e=d.documentElement;try{vollAn()?await(d.exitFullscreen||d.webkitExitFullscreen).call(d):await(e.requestFullscreen||e.webkitRequestFullscreen).call(e,{navigationUI:'hide'})}catch{}};
$('voll').hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled);$('voll2').hidden=$('voll').hidden;$('voll2').onclick=vollbild;$('voll').onclick=()=>{vollbild();$('voll').blur()};
for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>{$('voll').setAttribute('aria-label',Ü(vollAn()?'Vollbild beenden':'Vollbild'));$('voll2').textContent=Ü(vollAn()?'Vollbild beenden':'Vollbild');groesse()});
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='f'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!$('voll').hidden)vollbild()});
$('vollhinweis').hidden=!($('voll').hidden&&document.querySelector('link[rel=manifest]')&&/iPhone|iPod/.test(navigator.userAgent)&&!navigator.standalone);
/* Der Tonknopf schaltet reihum: beides (ohne Zeichen), nur Musik (Notenschlüssel), nur Geräusche (FX), aus (blass) */
/* nurFx: War noch nichts zu hören, ändern die Hinweise daran nichts. Es kommen nur ihre beiden Umschaltgeräusche, die Musik wartet auf das nächste Tippen im Menü */
let nurFx=false;
const zeigeTon=()=>{const b=$('ton');b.setAttribute('aria-pressed',tonArt>0);b.dataset.art=tonArt;b.setAttribute('aria-label',Ü('Ton')+['','\u00a0♪',' FX',' ♪ + FX'][tonArt]);Musik.ton(nurFx?tonArt&2:tonArt)};Musik.beiWechsel(()=>{zeigeTon();if(Musik.laeuft())$('anmachen').hidden=true});
/* Vor dem ersten Tippen darf kein Browser Musik spielen. Darum schaltet der erste Tipp immer den Fernseher ein, mit Bild und Ton. Danach ändert kein Menü mehr etwas am Ton */
$('anmachen').onclick=()=>{Musik.wecke();$('anmachen').hidden=true;fx.an();($('weiterKap')||$('mitGesicht')).focus({preventScroll:true});probeLink()};
/* Der Link zeigt nur den Knopf. Die Kamera startet erst, wenn jemand selbst darauf tippt, nie durch den Link */
function probeLink(){if(location.hash!=='#probe'||G.kap>=0)return;history.replaceState(null,'',location.pathname+location.search);probeFrage()}
/* Erst das Versprechen, dann der Knopf: Link und Menü zeigen dieselbe Stelle */
const probeKopie=()=>lese('probe','')?[knopf('Letzte Probe kopieren',async e=>{const b=e.currentTarget,t=lese('probe','');try{await navigator.clipboard.writeText(t);b.textContent=Ü('Kopiert')}catch{melde(t)}})]:[];
function probeFrage(still){if(laeuft)return;melde('Probelauf: eine Minute, jede Miene zweimal.');verspricht('Dein Bild bleibt auf deinem Gerät.');const m=$('meldung'),b=knopf('Probe machen',probeAb);b.classList.add('haupt');m.append(Ü('Niemand sieht es, und es wird nicht gespeichert. Am Ende stehen nur Zahlen. Die schickst du nur, wenn du willst.'),b,...probeKopie());if(still)return;const eng=m.getBoundingClientRect().height>Math.min(innerHeight,$('start').getBoundingClientRect().height);(eng?m.querySelector('strong'):m).scrollIntoView({block:eng?'start':'center'});b.focus({preventScroll:true})}
const anmachen=()=>{if(tonArt>0&&!Musik.laeuft()&&G.kap<0&&!Eingabe.an())$('anmachen').hidden=false};
/* Musik ist bei jedem Start an. Der Browser lässt sie oft erst nach dem ersten Antippen spielen: War sie bis dahin still, schaltet der Tonknopf sie ein, nicht aus */
let warStill=true;$('ton').onclick=()=>{tonArt=warStill&&!tonArt?3:warStill?tonArt:[3,2,0,1][tonArt];warStill=false;try{sessionStorage.setItem('tonwahl',tonArt)}catch{}zeigeTon();$('ton').blur()};
$('stufe').onclick=()=>{if(G.kap>=0&&G.dauer&&G.dauer!=='kali'){melde('Mitten im Lauf geht das nicht. Wäre ja geschummelt.');return}stufe=(stufe+1)%3;merke('stufe',stufe);zeigeMenue();kapitelBau()};
$('emp').onclick=()=>{emp=(emp+1)%3;merke('emp',emp);zeigeMenue()};
$('einst').onclick=()=>{$('einstellungen').hidden=!$('einstellungen').hidden;zeigeMenue();if(!$('einstellungen').hidden)$('einstellungen').scrollIntoView({block:'nearest'})};
/* Am Titel öffnet das Zahnrad die Einstellungen anstelle des Menüs */
$('zahn').onclick=e=>{$('einstellungen').hidden=!$('einstellungen').hidden;$('start').scrollTop=0;fx.klick();zeigeMenue();if($('einstellungen').hidden)e?.detail?$('zahn').blur():$('zahn').focus({preventScroll:true});else $('einstZu').focus({preventScroll:true})};$('einstZu').onclick=$('zahn').onclick;addEventListener('keydown',e=>{if(e.key==='Escape'&&G.kap<0&&hinweis.hidden&&!$('einstellungen').hidden&&!belegt())$('zahn').click()});
$('mienen').onclick=()=>{$('mienenwahl').hidden=!$('mienenwahl').hidden;zeigeMenue()};
$('mienenwahl').replaceChildren(...['boese','freundlich','staunen','mund','spuck','zu'].map(k=>{const b=knopf(WAS[k],()=>{
  if(G.kap>=0&&G.dauer&&G.dauer!=='kali'){melde('Mitten im Lauf geht das nicht. Wäre ja geschummelt.');return}
  if(geht(k)){if(!['spuck','zu'].includes(k)&&['boese','freundlich','staunen','mund'].filter(geht).length<2){melde('Eine Miene brauche ich mindestens.');return}ohneMiene.push(k)}else ohneMiene=ohneMiene.filter(x=>x!==k);
  merke('ohne',JSON.stringify(ohneMiene));zeigeMenue()});b.dataset.k=k;return b}));
$('gross').onclick=()=>{Gross.wechsle();zeigeMenue()};
$('rasten').onclick=()=>{rasten=!rasten;merke('rasten',rasten?1:0);halte(null);zeigeMenue()};
$('kurz').onclick=()=>{kurz=!kurz;merke('kurz',kurz?1:0);zeigeMenue()};
for(const[k,s]of[['zuZweit','koop'],['aufsSofa','sofa']])$(k).onclick=()=>{Eingabe.stopp();location.href=s+'.html'};
$('ruhe').onclick=()=>{ruhWahl=!ruhWahl;merke('ruhe',ruhWahl?1:0);ruheNeu();zeigeMenue()};$('licht').onclick=()=>{Nachtlicht.weiter();zeigeMenue()};$('mimik').onclick=()=>{mimik=!mimik;merke('mimik',mimik?1:0);zeigeMenue()};$('krit').onclick=()=>{krit=!krit;merke('krit',krit?'1':'0');zeigeMenue()};
/* Musikfassung und Lautstärken, für Musik und Geräusche getrennt. Bleiben gespeichert */
const prozent=k=>{const v=Math.round(+lese(k,100));return v>=0&&v<=100?v:100},LAUT={M:prozent('lautM'),F:prozent('lautF')};
const laut=()=>{Musik.laut(LAUT.M/100,LAUT.F/100);for(const k in LAUT){$('laut'+k).value=LAUT[k];$('wert'+k).textContent=LAUT[k]+' %'}};
for(const k in LAUT){$('laut'+k).oninput=e=>{LAUT[k]=+e.target.value;laut()};$('laut'+k).onchange=()=>{merke('laut'+k,LAUT[k]);if(k==='F')fx.gut()}}
Musik.klang(['beides','akustik'].includes(lese('klang',''))?lese('klang',''):'synth');laut();
$('klang').onclick=e=>{const k=e.target.dataset.k;if(k){merke('klang',Musik.klang(k));zeigeMenue()}};
function zeigeMenue(){
  for(const b of $('klang').children)b.setAttribute('aria-pressed',b.dataset.k===Musik.klang());
  S=STUFEN[stufe];sanft=stufe===0;Eingabe.emp(EMP[emp][1]*(G.eigen?1.25:1));$('stufe').textContent=Ü('Schwierigkeit: {0}',Ü(S.n));$('emp').textContent=Ü('Erkennung: {0}',Ü(EMP[emp][0]));
  $('mienen').setAttribute('aria-pressed',ohneMiene.length>0);$('mienen').textContent=ohneMiene.length?Ü('Ohne: {0}',ohneMiene.map(name).join(', ')):Ü('Eine Miene geht bei mir nicht');for(const b of $('mienenwahl').children){const weg=!geht(b.dataset.k);b.setAttribute('aria-pressed',weg);b.setAttribute('aria-label',b.textContent+', '+Ü(weg?'ausgeschaltet':'an'))}
  $('kurz').setAttribute('aria-pressed',kurz);$('rasten').setAttribute('aria-pressed',rasten);$('gross').setAttribute('aria-pressed',Gross.an);$('ruhe').setAttribute('aria-pressed',ruhWahl);$('licht').textContent=Nachtlicht.text();$('krit').setAttribute('aria-pressed',krit);$('mimik').setAttribute('aria-pressed',mimik);
  const b=liste('dauer'),m=liste('minute')[0];$('erfolge').textContent=Ü('Erfolge {0} von {1}',erfolge.length,Object.keys(ERFOLGE).length)+(erfolge.length?': '+erfolge.filter(e=>ERFOLGE[e]).map(e=>Ü(ERFOLGE[e][0])).join(', '):'')+'.'+(b.length?`\n${Ü('Dauerglotzen')} (${Ü(S.n)}${artG()?'':', '+Ü('mit Tasten')}): `+b.slice(0,3).map((e,i)=>`${i+1}. ${zahl(e.p)}${e.r?` (${Ü('Runde {0}',e.r)})`:''}`).join(', ')+'.':'')+(m?`\n${Ü('Eine Minute')} (${Ü(S.n)}${artG()?'':', '+Ü('mit Tasten')}): ${zahl(m.p)}.`:'');$('einst').setAttribute('aria-pressed',!$('einstellungen').hidden);$('zahn').setAttribute('aria-expanded',!$('einstellungen').hidden);
}
/* Menü mit dem Gesicht: Kopf zur Seite wechselt den Knopf, Mund offen halten drückt ihn */
let kamRuhe=0,pausRuhe=0;const kameraAus=()=>{const y=$('start').scrollTop;Eingabe.stopp();titel();$('start').scrollTop=y};$('kamAus').onclick=kameraAus;
let sel=0,warZu=true,kopfFrei=true,druecke=0,mundFrei=false,gewaehlt=false; // gewaehlt: Am Titel drückt der Mund erst nach einer Kopfbewegung, sonst startet ein Gähnen das Spiel
function menue(dt){
  const an=G.kap<0&&Eingabe.an()&&!laeuft&&!Name.offen()&&!codeFach;$('kamAus').hidden=!an;kamRuhe=an&&(!Z.da||Math.abs(F.steer)<.45)&&performance.now()-letzte>1000?kamRuhe+dt:0;if(kamRuhe>60){kamRuhe=0;return belegt()?Eingabe.stopp():kameraAus()} // niemand wählt etwas aus: Kamera aus
  pausRuhe=G.pause&&mitGesicht()&&Eingabe.an()&&!laeuft&&performance.now()-letzte>1000&&(!Z.da||Eingabe.regung()<.15)?pausRuhe+dt:0;if(pausRuhe>180){pausRuhe=0;Eingabe.ruh()} // lange Pause: Kamera aus, „Weiterspielen“ holt sie zurück
  offen=F.mund>.55&&mitGesicht()&&Z.da?offen+dt:0;const druck=geht('mund')?'mund':['staunen','freundlich','boese'].find(geht),drueckt=druck==='mund'?F.mund>.55:ist(druck);
  const zu=belegt()||$('start').hidden||!mitGesicht()||laeuft||!hinweis.hidden;$('sehe').hidden=zu;
  if(zu){warZu=true;if(document.querySelector('.sel'))for(const b of document.querySelectorAll('.sel'))b.classList.remove('sel');mundFrei=false;return}
  const l=[...$('start').querySelectorAll('button')].filter(b=>b.offsetParent&&b.id!=='voll2'&&b.parentNode.id!=='sprachen');if(G.kap<0&&$('einstellungen').hidden)l.push($('zahn'));if(warZu){warZu=false;sel=Math.max(0,l.findIndex(b=>b.id==='weiterKap'||b.id==='mitGesicht'))}sel=(sel+l.length)%l.length;
  if(Math.abs(F.steer)<.3)kopfFrei=true;else if(kopfFrei&&Math.abs(F.steer)>.6&&Z.da){kopfFrei=false;gewaehlt=true;sel=(sel+Math.sign(F.steer)+l.length)%l.length;druecke=0;fx.klick();l[sel].scrollIntoView({block:'nearest'})}
  if(druck==='mund'?F.mund<.35:!drueckt)mundFrei=true;druecke=mundFrei&&drueckt&&Z.da&&(gewaehlt||G.kap>=0)?druecke+dt:0;
  l.forEach((b,i)=>{b.classList.toggle('sel',i===sel);b.style.setProperty('--k',i===sel?Math.min(100,druecke/.9*100)+'%':'0%')});
  const sieht=!Z.da?Ü('kein Gesicht'):['boese','freundlich','staunen','mund','spuck','zu','links','rechts'].filter(ist).map(name).join(', ')||Ü('ganz normal gucken');
  const t=Ü('Kopf zur Seite: wählen. {0} halten: drücken. Ich sehe gerade: {1}',druck==='mund'?Ü('Mund offen'):name(druck),sieht);if($('sehe').textContent!==t)$('sehe').textContent=t;
  if(druecke>.9){druecke=0;mundFrei=false;l[sel].click()}
}
for(const n of['pointerdown','keydown'])addEventListener(n,e=>{const still=!Musik.laeuft(),imText=!!e.target.closest?.('#hinLink,#hinweis')||!hinweis.hidden;warStill=still||nurFx;if(nurFx&&!imText||still&&!nurFx&&imText){nurFx=!nurFx;zeigeTon()}},true);
for(const n of['pointerdown','pointerup','click','keydown'])addEventListener(n,Musik.wecke,true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Musik.laeuft()===false)Musik.wecke()});
$('text').onclick=$('szene').onclick=()=>tipp=true;

/* ---------- Tasten statt Gesicht ---------- */
const TASTEN=[['boese','Böse'],['freundlich','Lieb'],['staunen','Brauen'],['mund','Mund'],['spuck','Spucken'],['zu','Augen zu'],['starr','Starren'],['links','Links'],['rechts','Rechts']];
const tastenBau=()=>$('tasten').replaceChildren(...TASTEN.map(([w,t])=>{const b=knopf(t);b.dataset.w=w;const an=e=>{e.preventDefault();halte(w)},aus=()=>halte(null,w);
  b.addEventListener('pointerdown',an);for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,aus);
  b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')e.repeat?e.preventDefault():an(e)});b.addEventListener('keyup',aus);const n=Math.max(...b.textContent.split(' ').map(x=>x.length));if(n>6)b.style.fontSize=n>8?'13px':'15px';return b}));tastenBau();
/* Mehrere Tasten zugleich. Auch mit einem Finger: Bei Kombinationen bleibt die erste Taste an, bis die zweite kommt, höchstens 4 Sekunden. Sitzt beides, klingt es kurz nach.
   Rasten die Tasten ein, schaltet ein Tipp an und der nächste aus. Ist die Aufgabe vorbei, gehen sie von selbst aus */
const gehalten=new Map(),haengt=new Set();let rasten=lese('rasten','0')==='1',seitTipp=0,kurzTipp=0,sollVor=null,kombiTipp=+lese('kombitipp',0)||0;
const lasse=k=>{clearTimeout(gehalten.get(k));gehalten.delete(k);haengt.delete(k)};
function setzTasten(){Z.taste=[...gehalten.keys()].join('+')||null;for(const b of $('tasten').children)b.classList.toggle('rast',gehalten.has(b.dataset.w)&&(rasten||haengt.has(b.dataset.w)))}
function halte(w,nur){
  const teile=G.soll?.includes('+')?G.soll.split('+'):null,bleib=(k,ms)=>{clearTimeout(gehalten.get(k));gehalten.set(k,setTimeout(()=>{lasse(k);setzTasten()},ms));ms>999?haengt.add(k):haengt.delete(k)};
  if(w){seitTipp=performance.now();
    if(rasten&&gehalten.has(w))lasse(w);
    else{for(const g of['links','rechts'])if((w==='links'||w==='rechts')&&g!==w)lasse(g);
      if(rasten&&!teile&&!G.p.ziel)for(const k of[...gehalten.keys()])lasse(k);
      if(!rasten)for(const k of[...haengt])if(k!==w)bleib(k,4000);
      lasse(w);gehalten.set(w,0)}}
  else for(const k of nur?[nur]:[...gehalten.keys()]){if(!gehalten.has(k)||nur&&rasten)continue;
    if(nur&&teile)bleib(k,teile.includes(k)&&!teile.every(x=>gehalten.has(x))?4000:800);else lasse(k);
    if(nur&&!teile&&nur===G.soll&&G.p.ring==null&&!G.p.ziel&&performance.now()-seitTipp<300&&++kurzTipp===2)$('wink').textContent=Ü('Gedrückt halten, bis der Balken voll ist.')}
  setzTasten();
}
/* Jedes Bild: Wechselt die Aufgabe, fällt ab, was nicht mehr dazugehört */
function tastenTakt(){
  const s=$('auftrag').hidden?null:G.soll;if(s===sollVor)return;sollVor=s;kurzTipp=0;if(mitGesicht())return;
  const teile=(s||'').split('+');for(const k of[...gehalten.keys()])if((rasten||haengt.has(k))&&!teile.includes(k))lasse(k);setzTasten();
  if(teile.length>1&&kombiTipp<3){merke('kombitipp',++kombiTipp);$('wink').textContent=Ü('Nacheinander tippen reicht.')}
}
function markiere(w){for(const b of $('tasten').children)b.classList.toggle('an',(w||'').split('+').includes(b.dataset.w))}
const ziffer=e=>+(/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1]??e.key); // nach der Lage der Taste, sonst fehlen auf französischen Tastaturen die Ziffern
addEventListener('keydown',e=>{const n=ziffer(e);if(antworte&&!G.pause&&!belegt()){const i=n===1||e.key==='ArrowLeft'?0:n===2||e.key==='ArrowRight'?1:-1;if(i>=0){e.preventDefault();if(!e.repeat)antworte(i);return}}
  if(n>=1&&n<=9&&!e.repeat)halte(TASTEN[n-1][0]);else if(e.key==='ArrowLeft')e.repeat||halte('links');else if(e.key==='ArrowRight')e.repeat||halte('rechts');else if(e.key==='Escape')G.pause?$('mitGesicht').click():pausiere();else if((e.key===' '||e.key==='Enter')&&e.target===document.body)tipp=true});
addEventListener('keyup',e=>{const n=ziffer(e);if(n>=1&&n<=9)halte(null,TASTEN[n-1][0]);else if(e.key==='ArrowLeft')halte(null,'links');else if(e.key==='ArrowRight')halte(null,'rechts')});

Abspann.binde({danach:()=>postDa(),bis,knopf,ruhe:()=>ruhe,pause:()=>G.pause,gesicht:()=>mitGesicht(),name:()=>Name.von(0),stern:()=>!!G.held.stern});
Post.binde({F,Z,bis,knopf,fx,ruhe:()=>ruhe,titel,frei:()=>G.kap<0&&!belegt()&&!laeuft,annehmen:p=>{forderung=p;modus('minute')},kamera:f=>NAMENSAUGE.start(f),kameraAus:()=>{if(Post.offen())NAMENSAUGE.stopp()},an:()=>Eingabe.an()});
alles();Musik.wecke();zeigeTon();requestAnimationFrame(rahmen);setTimeout(anmachen,250);setTimeout(()=>{if($('anmachen').hidden)probeLink()},900);if(Sprung.hole()==='code')codeAuf('koop.html');
/* Kam jemand über einen Blickpost-Link, geht die Post nach dem ersten Tipp auf */
if(Post.wartet())setTimeout(()=>{const u=setInterval(()=>{if(!$('anmachen').hidden||belegt())return;clearInterval(u);Post.oeffne()},120)},600);
window.lidschlag={belegt:()=>belegt()||Post.wartet(),tonArt:()=>tonArt,zapp,neuWertung,G,dauer,titel,Eingabe,starte,K,auftragJetzt:()=>$('auftrag').hidden?null:$('auftrag').dataset.w}; // zum Prüfen
}
