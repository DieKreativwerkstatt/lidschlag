/* Eingabe: Kamera-Gesicht oder Tasten. Beides liefert dieselben Werte:
   boese, freundlich, staunen, mund (0 bis 1), lidL und lidR (1 = zu), steer (-1 links bis 1 rechts, aus Sicht des Spielers) */
const Eingabe=(()=>{
const F={boese:0,freundlich:0,staunen:0,mund:0,spuck:0,lidL:0,lidR:0,steer:0},FG={...F}; // FG: nur nach dem Eingemessenen, wie in Version 5
const Z={modus:'tasten',da:true,taste:null,roh:null,bilder:0};
const M=['boese','freundlich','staunen','mund','spuck'];
/* Merkmale eines Gesichts, aus den Mimikwerten von MediaPipe */
const MERK=[['browDownLeft','browDownRight'],['browInnerUp'],['browOuterUpLeft','browOuterUpRight'],['jawOpen'],['mouthSmileLeft','mouthSmileRight'],['mouthFrownLeft','mouthFrownRight'],['mouthPressLeft','mouthPressRight'],['eyeSquintLeft','eyeSquintRight'],['mouthPucker'],['mouthShrugLower','mouthShrugUpper'],['noseSneerLeft','noseSneerRight']];
/* Vorgabe, bis der Spieler sein eigenes Gesicht gezeigt hat */
const STD={boese:[.45,-.05,-.05,0,0,.1,.12,.2,.05,.1,.02],freundlich:[0,0,0,.02,.7,0,0,.15,0,0,0],staunen:[0,.6,.5,.05,0,0,0,0,0,0,0],mund:[0,0,0,.45,0,0,0,0,0,0,0],spuck:[0,0,0,0,0,0,0,0,.6,0,0]};
let mass={ruhe:null,lidAuf:[.1,.1],lidZu:[.6,.6],auge:null,kopf:0,drehL:.22,drehR:.22,muster:{...STD}},proben=null;
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),kl=(v,a=0,b=1)=>v<a?a:v>b?b:v,laenge=v=>Math.sqrt(dot(v,v));
/* Wer schon in Ruhe sehr tiefe Brauen hat (1 = halb zugezogen), kann sie für Böse kaum noch tiefer ziehen. Dann zählt beim Dazulernen auch ein kleiner Ruck. Alle anderen merken davon nichts */
const tief=()=>mass.ruhe0?kl((mass.ruhe0[0]-.35)/.15):0;
const klein=(v,k)=>{const l=laenge(v),u={mund:.22,spuck:.25}[k]||(k==='boese'?.15-.05*tief():.15);return l>0&&l<u?v.map(x=>x*u/l):v};
/* fest: so wie eingemessen, daran ändert das Dazulernen nie etwas. ruhe0: der eingemessene Ruhewert */
const festige=m=>{m.fest={...m.muster};m.ruhe0=m.ruhe;return m};festige(mass);
const gut=v=>v?.length===MERK.length&&v.every(Number.isFinite),brauchbar=v=>gut(v)&&laenge(v)>.05;
/* Gut Gelerntes bleibt: erst die eigene Messung, sonst die aus Version 5. Was 6.0 und 6.1 gelernt haben, war zu ungenau und zählt nicht mehr */
for(const k of['lidschlag6-gesicht3','lidschlag5-gesicht'])try{const m=JSON.parse(localStorage.getItem(k)||'null');if(gut(m?.ruhe)){
  for(const[l,v]of[['lidAuf',.1],['lidZu',.6]]){const a=Array.isArray(m[l])?m[l]:[m[l],m[l]];m[l]=[0,1].map(i=>a[i]>0?a[i]:v)}
  for(const l of['drehL','drehR'])if(!(m[l]>0))m[l]=.22;if(!Number.isFinite(m.kopf))m.kopf=0;if(m.auge!==0&&m.auge!==1)m.auge=null;
  const u=m.muster||{},e=m.fest||u;m.muster=Object.fromEntries(M.map(q=>[q,brauchbar(u[q])?u[q]:STD[q]]));m.fest=Object.fromEntries(M.map(q=>[q,brauchbar(e[q])?e[q]:STD[q]]));if(!gut(m.ruhe0))m.ruhe0=m.ruhe;m.seite=[0,1].map(i=>{const q=m.seite?.[i];return q&&gut(q.d)&&q.h>.05?q:null});mass=m;break}}catch{}
const mittel=l=>l[0].map((_,i)=>l.reduce((s,r)=>s+r[i],0)/l.length);
const vertraut=Vertraut();
function lies(res){
  const l0=res.faceLandmarks||[],nr=vertraut.wahl(l0.map(p=>({x:p[1].x,y:p[1].y,g:Math.abs(p[454].x-p[234].x)}))),b=res.faceBlendshapes?.[nr]?.categories,p=l0[nr];if(!b||!p)return null;
  const w={};for(const c of b)w[c.categoryName]=c.score;
  // Kopf: Drehen und Neigen zählen beide. Das Kamerabild ist ungespiegelt, links vom Spieler liegt im Bild rechts.
  const l=p[234],r=p[454],br=r.x-l.x||.01,dreh=(p[1].x-(l.x+r.x)/2)/Math.abs(br);
  const neig=Math.atan2((p[263].y-p[33].y)*Z.hoch,(p[263].x-p[33].x)*Z.breit);
  return{m:MERK.map(k=>k.reduce((s,n)=>s+(w[n]||0),0)/k.length),lidL:w.eyeBlinkLeft||0,lidR:w.eyeBlinkRight||0,kopf:-(dreh*1.5+neig*.9),nick:p[10]&&p[152]?(p[1].y-(p[10].y+p[152].y)/2)/(Math.abs(p[152].y-p[10].y)||.01):0,blickX:((w.eyeLookInLeft||0)+(w.eyeLookOutRight||0)-(w.eyeLookOutLeft||0)-(w.eyeLookInRight||0))/2,blickY:((w.eyeLookDownLeft||0)+(w.eyeLookDownRight||0)-(w.eyeLookUpLeft||0)-(w.eyeLookUpRight||0))/2,x:p[1].x,y:p[1].y,g:Math.abs(br)};
}
/* Beim Kopfdrehen sieht die Kamera Brauen und Mund anders, auch ohne Miene. seite merkt sich das für links und rechts, hier wird es herausgerechnet */
function regt(r,ruh=mass.ruhe){
  const h=r.kopf-mass.kopf,q=mass.seite?.[h<0?0:1],k=q?kl(Math.abs(h)/q.h):0;return r.m.map((v,i)=>v-(ruh?ruh[i]:0)-(k?q.d[i]*k:0));
}
// Höchstens so viel abziehen, dass eine echte Miene zur Seite sicher übrig bleibt
const kappe=(d,g)=>{let f=1;for(const k of M){const t=mass.fest[k],p=dot(d,t)/dot(t,t);if(p>g)f=Math.min(f,g/p);if(p<-.25)f=Math.min(f,-.25/p)}return d.map(v=>v*f)};
function merkSeite(i,h,d,g){(mass.seite??=[null,null])[i]={h,d:kappe(d,g),fest:g>.3}}
function werte(r,muster=mass.muster,ruh=mass.ruhe){
  const d=regt(r,ruh),z={};
  for(const k of M){if(!mass.ruhe){z[k]=0;continue}const t=muster[k];z[k]=kl(dot(d,t)/dot(t,t),0,1.3)}
  const lid=(v,i)=>kl((v-mass.lidAuf[i])/Math.max(.15,mass.lidZu[i]-mass.lidAuf[i]));
  z.lidL=lid(r.lidL,0);z.lidR=lid(r.lidR,1); // Left ist das linke Auge des Spielers
  const h=r.kopf-mass.kopf;z.steer=kl(h/(h<0?mass.drehL:mass.drehR),-1,1);return z;
}
const TASTE={boese:{boese:1},freundlich:{freundlich:1},staunen:{staunen:1},mund:{mund:1},spuck:{spuck:1},zu:{lidL:1,lidR:1},starr:{staunen:.3},links:{steer:-1},rechts:{steer:1}};
let blinzel=0;
let video,strom,lm,hilf=null,versucht=false,letzte=-1,weg=0,stumm=0,naechste=0;
/* Steht die Kamera oder ist sie stumm, sagt es die Bildwache (lader.js), statt dass die letzte Miene ewig weiterzählt */
const bildwache=Bildwache();
function wache(){if(!strom||!video)return;const was=bildwache.schau(video,Z.da);if(was==='steht'){const s=strom;strom=null;s.getTracks().forEach(t=>t.stop())}if(was)Z.beiEnde?.(was)}
function takt(dt){
  if(Z.modus==='tasten'){
    Z.da=true;const z=Object.assign({},...String(Z.taste).split('+').map(k=>TASTE[k]||{}));
    // Ohne Kamera blinzelt der Fernseher von selbst. "Starren" gedrückt halten hält die Augen offen.
    blinzel=Z.taste==='starr'||Z.taste==='zu'?0:blinzel+dt;const auto=blinzel>1.6?1:0;if(blinzel>1.75)blinzel=0;
    for(const k in F){const ziel=k.startsWith('lid')?Math.max(z[k]||0,auto):z[k]||0;F[k]+=(ziel-F[k])*Math.min(1,dt*(k.startsWith('lid')?40:14))}
    return;
  }
  stumm+=dt;if(stumm>1.5){Z.da=false;Z.roh=null}
  const start=performance.now();wache();if(!(lm||hilf)||hilf?.busy||video.readyState<2||video.currentTime===letzte||start<naechste)return;letzte=video.currentTime;if(!hilf)stumm=0;
  Z.breit=video.videoWidth;Z.hoch=video.videoHeight;
  if(hilf){const nr=runde;naechste=start+38;hilf.frage(video,vertraut.ort(),vertraut.decke()).then(e=>{if(nr!==runde||Z.modus!=='gesicht')return;stumm=0;Z.bilder++;nimm(lies(e))}).catch(e=>{Z.fehler=String(e);if(hilf?.tot){hilf=null;lade(()=>{}).catch(()=>{})}});return} // fällt der Helfer aus, rechnet die Seite selbst weiter
  let r=null;try{r=lies(lm.detectForVideo(video,performance.now()))}catch(e){Z.fehler=String(e)}
  Z.bilder++;const ende=performance.now();naechste=ende+(ende-start)*.4;nimm(r);
}
/* Ein kurzer Lidschlag ist bei 20 Bildern je Sekunde nur zwei, drei Bilder lang und kommt hinter einer Brille gedämpft an. Halb zu und gleich wieder sichtbar weiter offen als eben reicht darum, wenn ausdrücklich ein Blinzeln verlangt ist. Gemessen wird gegen die Lider der letzten Augenblicke, nicht gegen einen festen Wert */
let lidSpur=[],schlagZeit=-1e9;
function lidschlag(r){const i=mass.auge,v=i!=null?[r.lidL,r.lidR][i]:(r.lidL+r.lidR)/2,auf=i!=null?mass.lidAuf[i]:(mass.lidAuf[0]+mass.lidAuf[1])/2,zu=i!=null?mass.lidZu[i]:(mass.lidZu[0]+mass.lidZu[1])/2,j=performance.now();
  lidSpur=lidSpur.filter(x=>j-x[0]<900);if(lidSpur.length>3){const l=lidSpur.map(x=>x[1]).sort((a,b)=>a-b),offen=l[l.length>>1];if(v-offen>Math.max(.1,Math.min(.2,(zu-auf)*.35)))schlagZeit=j}lidSpur.push([j,v])}
const blinzelt=(ms=150)=>Z.modus==='gesicht'&&Z.da&&performance.now()-schlagZeit<ms;
function nimm(r){
  if(!r){if(++weg>6){Z.da=false;Z.roh=null}return}
  weg=0;Z.da=true;Z.roh=r;lidschlag(r);if(proben)proben.push(r);
  for(const[f,z]of[[F,werte(r)],[FG,werte(r,mass.fest,mass.ruhe0)]])for(const k in f)f[k]+=(z[k]-f[k])*(k.startsWith('lid')?.85:.5);
}
/* Laden mit Fortschritt. Die Modelldatei besteht aus vier Teilen und wird im Speicher zusammengesetzt. */
async function hole(url,mehr){const a=await fetch(url);if(!a.ok)throw Error('Laden: '+url+' '+a.status);if(!a.body)return new Uint8Array(await a.arrayBuffer());const l=a.body.getReader(),t=[];let n=0;for(;;){const{done,value}=await l.read();if(done)break;t.push(value);n+=value.length;mehr(value.length)}const o=new Uint8Array(n);let i=0;for(const x of t){o.set(x,i);i+=x.length}return o}
function crc(b){let c=-1;for(let i=0;i<b.length;i++){c^=b[i];for(let k=0;k<8;k++)c=c>>>1^(c&1?0xEDB88320:0)}return(c^-1)>>>0}
function packe(teile){ // unkomprimiertes Paket, Daten auf 4 Byte ausgerichtet
  const en=new TextEncoder(),out=[],zentral=[];let at=0;const w=b=>{out.push(b);at+=b.length};
  for(const[name,d]of teile){const n=en.encode(name),c=crc(d),fuell=(4-(at+30+n.length)%4)%4,start=at;
    const h=(sig,z)=>{const v=new DataView(new ArrayBuffer(z?46:30));let o=0;const s=x=>{v.setUint16(o,x,true);o+=2},l=x=>{v.setUint32(o,x,true);o+=4};l(sig);if(z)s(20);s(20);s(0);s(0);s(0);s(33);l(c);l(d.length);l(d.length);s(n.length);s(z?0:fuell);if(z){s(0);s(0);s(0);l(0);l(start)}return new Uint8Array(v.buffer)};
    w(h(0x04034b50,false));w(n);w(new Uint8Array(fuell));w(d);zentral.push(h(0x02014b50,true),n)}
  const z0=at;zentral.forEach(w);const v=new DataView(new ArrayBuffer(22));v.setUint32(0,0x06054b50,true);v.setUint16(8,teile.length,true);v.setUint16(10,teile.length,true);v.setUint32(12,at-z0,true);v.setUint32(16,z0,true);w(new Uint8Array(v.buffer));
  const o=new Uint8Array(at);let i=0;for(const b of out){o.set(b,i);i+=b.length}return o;
}
/* Echtheitsprüfung: Jede Datei muss genau der Prüfsumme aus echt.js entsprechen, sonst wird sie nicht benutzt und auch nicht behalten */
const weg2=async u=>{try{for(const n of await caches.keys())await(await caches.open(n)).delete(new URL(u,document.baseURI).href)}catch{}};
async function pruefe(u,b){if(!crypto.subtle)return b;const h=new Uint8Array(await crypto.subtle.digest('SHA-256',b));if('sha256-'+btoa(String.fromCharCode(...h))===ECHT[u])return b;await weg2(u);throw Error('Nicht echt: '+u)}
async function lade(fort){
  if(lm||hilf)return;if(!versucht){versucht=true;hilf=typeof Lader!=="undefined"?await Helfer.lade(1,fort):null;if(hilf)return}const ges=19.8e6;let n=0;const mehr=k=>{n+=k;fort(Math.min(.98,n/ges))};
  const skript=(n,gross=0)=>new Promise((ok,nein)=>{const s=document.createElement('script');s.src=`gesicht/${n}.js`;s.integrity=ECHT[`gesicht/${n}.js`];s.onload=()=>{mehr(gross);ok()};s.onerror=()=>{weg2(`gesicht/${n}.js`);nein(Error('Laden: '+n))};document.head.append(s)});
  // Modellteile liegen als Base64 in Skriptdateien, damit sie auch über einen öffentlichen Link geladen werden
  const teil=async(n,gross)=>{if(!window.MODELL?.[n])await skript(n,gross);const t=atob(MODELL[n]),o=new Uint8Array(t.length);for(let i=0;i<t.length;i++)o[i]=t.charCodeAt(i);delete MODELL[n];return o};
  const[a,b,c,d]=await Promise.all([teil('face_detector',.3e6),teil('face_landmarks_detector',3.4e6),teil('geometry_pipeline_metadata_landmarks',3e4),teil('face_blendshapes',1.27e6),skript('vision_bundle'),...['wasm','js'].map(e=>`gesicht/vision_wasm_internal.${e}`).map(async u=>pruefe(u,await hole(u,mehr)))]);
  const modell=packe([['face_detector.tflite',a],['face_landmarks_detector.tflite',b],['geometry_pipeline_metadata_landmarks.binarypb',c],['face_blendshapes.tflite',d]]);
  const o={baseOptions:{modelAssetBuffer:modell,delegate:'CPU'},runningMode:'VIDEO',numFaces:1,outputFaceBlendshapes:true};
  lm=await Vision.FaceLandmarker.createFromOptions({wasmLoaderPath:new URL('gesicht/vision_wasm_internal.js',document.baseURI).href,wasmBinaryPath:new URL('gesicht/vision_wasm_internal.wasm',document.baseURI).href},o);
  fort(1);
}
/* Immer nur eine Kamera-Anfrage zugleich. Wurde inzwischen gestoppt, geht ein spät eintreffendes Kamerabild sofort wieder aus */
let anfrage=null,runde=0;
function kamera(){if(anfrage?.runde===runde)return anfrage;const a=oeffne(runde);a.runde=runde;anfrage=a;const f=()=>{if(anfrage===a)anfrage=null};a.then(f,f);return a}
async function oeffne(nr){
  if(!bildwache.stumm()&&strom?.active&&strom.getVideoTracks()[0]?.readyState==='live'){if(video.paused)await video.play();return}
  strom?.getTracks().forEach(t=>t.stop());stumm=0;
  if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(Error('keine Kamera'),{name:'NotAllowedError'});
  const neu=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:480},height:{ideal:360},frameRate:{ideal:30}}});
  if(nr!==runde){neu.getTracks().forEach(t=>t.stop());throw Object.assign(Error('abgebrochen'),{name:'AbortError'})}
  strom=neu;bildwache.an(neu);neu.getVideoTracks()[0].onended=()=>{if(strom===neu){strom=null;Z.beiEnde?.('weg')}};video=document.getElementById('kamera');if(!/iPhone|iPad|iPod|Mac/.test(navigator.userAgent))video.style.opacity=0; // ganz unsichtbar spart außerhalb von Apple-Geräten viel Rechenzeit
  video.srcObject=strom;await video.play();
}
function ruh(){runde++;strom?.getTracks().forEach(t=>t.stop());strom=null} // Kamera aus, Steuerung bleibt auf Gesicht
function stopp(){Z.roh=null;runde++;strom?.getTracks().forEach(t=>t.stop());strom=null;vertraut.vergiss();Z.modus='tasten';Z.taste=null;Z.da=true}
/* Einmessen: Proben sammeln, daraus Ruhewert oder persönliches Muster ableiten */
const messen={
 start(){proben=[];ruheVor=mitte=null},anzahl:()=>proben?.length||0,
 ende(was,streng){
  const p=proben||[];proben=null;if(p.length<4||was!=='ruhig'&&!mass.ruhe)return false;
  const lider=[p.map(r=>r.lidL),p.map(r=>r.lidR)].map(l=>l.sort((a,b)=>a-b)),q=(l,k)=>l[Math.min(l.length-1,l.length*k|0)];
  mass.ur=undefined;if(was==='ruhig'){mass.ruhe=mass.ruhe0=mittel(p.map(r=>r.m));mass.lidAuf=lider.map(l=>q(l,.5));mass.lidZu=mass.lidAuf.map(v=>Math.max(.6,Math.min(.9,v+.3)));const[l,r]=mass.lidAuf;mass.auge=l>.5&&r<.35?1:r>.5&&l<.35?0:null;mass.kopf=p.map(r=>r.kopf).sort((a,b)=>a-b)[p.length>>1];return true}
  if(was==='zu'){ // Schließt nur ein Auge, zählt ab jetzt nur dieses
   const z=lider.map(l=>q(l,.8)),d=z.map((v,i)=>v-mass.lidAuf[i]);if(Math.max(...d)<.12)return false;
   mass.auge=d[0]<.12||d[0]<d[1]*.35?1:d[1]<.12||d[1]<d[0]*.35?0:null;mass.lidZu=z.map((v,i)=>d[i]<.12?mass.lidZu[i]:v);return true}
  if(was==='links'||was==='rechts'){const k=p.map(r=>(r.kopf-mass.kopf)*(was==='links'?-1:1)).sort((a,b)=>a-b),z=q(k,.8);if(z<.08)return false;
   const w=p.filter(r=>(r.kopf-mass.kopf)*(was==='links'?-1:1)>=z*.8);merkSeite(was==='links'?0:1,z,mittel(w.map(r=>r.m)).map((v,i)=>v-mass.ruhe[i]),.5);mass[was==='links'?'drehL':'drehR']=kl(z*.8,.07,.5);return true}
  // Miene: das stärkste Drittel zählt. Jede deutliche Regung gilt, auch eine kleine oder einseitige.
  const d=p.map(r=>regt(r)),nur={mund:[3],staunen:[1,2],freundlich:[4,7,3],spuck:[8]}[was];
  const kraft=v=>nur?nur.reduce((s,i)=>s+Math.max(0,v[i]),0):Math.sqrt(dot(v,v));
  d.sort((a,b)=>kraft(b)-kraft(a));const m=mittel(d.slice(0,Math.max(3,d.length/3|0))).map((v,i)=>nur&&!nur.includes(i)?v*.25:v);
  // Streng heißt nur: Es darf nicht eher eine andere Miene sein. Böse gucken darf jeder auf seine Art
  // Dieselbe Miene gilt nicht für zwei Befehle, sonst reicht am Ende ein Lächeln für alles
  if(M.some(q=>q!==was&&mass.fest[q].some((v,i)=>v!==STD[q][i])&&aehnlich(m,mass.fest[q])>.93))return false;
  if(laenge(m)<.09||streng&&M.some(q=>q!==was&&aehnlich(m,STD[q])>Math.max(.5,aehnlich(m,STD[was]))))return false;mass.fest[was]=mass.muster[was]=m.map(v=>v*.85);return true;
 },
 sichere(){if(window.geloescht)return;try{localStorage.setItem('lidschlag6-gesicht3',JSON.stringify(mass))}catch{}},fertig(){mass.geprueft=true;messen.sichere()},hat:()=>!!mass.ruhe,alt:()=>!!mass.ruhe&&!mass.geprueft,
 lass(){proben=null},
 /* Wie weit liegt das eben Gesehene vom gemerkten Ruhegesicht weg? Ändert nichts */
 fern(){return proben?.length&&mass.ruhe?abstand(mittel(proben.map(r=>r.m)),mass.ruhe0):0},
 /* Mitten im Kampf: Sieht das Spiel im ganz normalen Gesicht eine Miene, lag es am Messen, nicht am Menschen. Dann gilt das neue Ruhegesicht, und zurück kommt der Name der Miene. Sonst bleibt alles, wie es war. War es doch nur Spaß, kommt das alte nach einer halben Sekunde Loslassen wieder, siehe dauernd */
 neu(vor=mass.ruhe){const p=proben;if(!mass.ruhe||!p||p.length<4)return null;const r=mittel(p.map(x=>x.m)),wie=(k,ab)=>Math.max(...[mass.fest[k],mass.muster[k]].map(t=>dot(r.map((v,i)=>v-ab[i]),t)/dot(t,t))),k=M.reduce((a,b)=>wie(b,vor)>wie(a,vor)?b:a);
  if(wie(k,vor)<.3){proben=null;return null}if(wie(k,mass.ruhe)<.3){proben=null;return k} // vor: das Ruhegesicht, mit dem falsch gelesen wurde. Inzwischen kann dauernd() es schon geradegerückt haben
  const alt=mass.ruhe0,u=mass.ur??{r:alt,f:{...mass.fest}};messen.ende('ruhig');mass.ur=u;neueRuhe(mass.ruhe);ruheVor=alt;messen.sichere();return k},
 /* Für das Duell zu zweit: neutrale Vorlagen für jede Person, danach zurück zum eigenen Gesicht */
 leihe(){geliehen=true;vertraut.vergiss();const alt=mass;mass=festige({ruhe:null,lidAuf:[.1,.1],lidZu:[.6,.6],auge:null,kopf:0,drehL:.22,drehR:.22,muster:{...STD}});return alt},setze(m){mass=m;geliehen=false}};
let emp=1;
/* Ohne Üben lernt das Spiel nebenbei: Bleibt bei „Augen zu“ ein Auge offen und das andere länger geschlossen, gilt nur noch dieses */
let einseitig=0,geliehen=false;
/* Dazulernen beim Spielen: Zeigt jemand die verlangte Miene erkennbar, aber schwächer als erwartet, wird das Muster passend gemacht */
let bildNr=0,sammeln=[],fuer='',speichern=0,spitze=0,still=0,lang=MERK.map(()=>0);
const aehnlich=(a,b)=>dot(a,b)/(laenge(a)*laenge(b)||1);
const passt=(d,k)=>{const c=q=>Math.max(aehnlich(d,STD[q]),aehnlich(d,mass.muster[q])),e=c(k);return e>.55&&M.every(q=>q===k||c(q)<e-.05)};
/* Wie kräftig die Miene gerade ist, 1 = so wie gelernt. Nur für die freiwilligen Volltreffer */
const staerke=w=>{const l=String(w).split('+').filter(k=>M.includes(k));if(!l.length||!Z.roh||!mass.ruhe||Z.modus!=='gesicht')return 0;const d=regt(Z.roh);return Math.min(...l.map(k=>{const t=mass.muster[k],n=laenge(t);return dot(d,t)/(n*Math.max(n,.2))}))};
const regung=()=>Z.roh&&mass.ruhe?laenge(regt(Z.roh)):0;
/* Der Ruhewert darf wandern, aber nie so weit, dass eine eingemessene Miene verschwindet. Sonst wird aus einem ernsten Blick „normal“ und Böse geht nicht mehr */
function ruheNach(d,g){const neu=mass.ruhe.map((v,i)=>v+d[i]*g),weg=neu.map((v,i)=>v-mass.ruhe0[i]),alt=mass.ruhe.map((v,i)=>v-mass.ruhe0[i]);
  if(M.every(k=>{const t=mass.fest[k],n=dot(t,t);return dot(weg,t)/n<=Math.max(.15,dot(alt,t)/n)}))mass.ruhe=neu}
/* Manche Gesichter sehen in Ruhe ernst aus: tiefe Brauen, ein Brillenrand, der Blick nach unten aufs Handy. Passt das gemessene Ruhegesicht nicht, zeigt der Fernseher dauernd eine Miene, die keiner macht.
   Verlangt gerade niemand etwas und das Gesicht bleibt drei Sekunden lang gleich, ist das die neue Ruhe. Wer nur aus Spaß böse geguckt hat und loslässt, bekommt nach einer halben Sekunde die alte zurück */
let dauerZeit=0,mitte=null,gleich=0,ruheVor=null,naeher=0;
const abstand=(a,b)=>laenge(a.map((v,i)=>v-b[i]));
function neueRuhe(r){const u=mass.ur??={r:mass.ruhe0,f:{...mass.fest}},s=r.map((v,i)=>v-u.r[i]);mass.ruhe=mass.ruhe0=r;
  // Selbst eingemessene Mienen galten ab der alten Ruhe. Der Weg von der neuen aus ist kürzer
  for(const k of M){const t=u.f[k];if(t.some((v,i)=>v!==STD[k][i]))mass.fest[k]=mass.muster[k]=t.map(v=>v*(1-kl(dot(s,t)/dot(t,t),0,.5)))}
  mitte=null;gleich=naeher=0;merken()}
function dauernd(dt,w,d){
  if(proben||lid()>.6||Math.abs(F.steer)>.6){gleich=0;return}
  const r=d.map((v,i)=>v+mass.ruhe[i]);
  if(ruheVor){const a=abstand(r,ruheVor);naeher=a<.15&&a<laenge(d)*.5?naeher+dt:0;if(naeher>.5){const alt=ruheVor;ruheVor=null;neueRuhe(alt);return}}
  if(w&&w!=='ruhig'){gleich=0;mitte=null;return}
  mitte=mitte?mitte.map((v,i)=>v+(r[i]-v)*.1):r;const m=mitte.map((v,i)=>v-mass.ruhe[i]);
  if(!M.some(k=>Math.abs(dot(m,mass.fest[k])/dot(mass.fest[k],mass.fest[k]))>.22)){gleich=0;return}
  gleich=abstand(r,mitte)<.12?gleich+dt:Math.max(0,gleich-dt*3);if(gleich>3){if(!ruheVor||abstand(mitte,ruheVor)<.15||abstand(mass.ruhe0,ruheVor)>.3)ruheVor=mass.ruhe0;neueRuhe(mitte)}
}
function lerne(dt,w){ // Die Messlatte sinkt nur, sie steigt nie
  if(Z.modus!=='gesicht'||!Z.da||!Z.roh||!mass.ruhe){einseitig=0;return}
  if(w==='zu'&&mass.auge==null){einseitig=Math.max(0,einseitig+(Math.abs(F.lidL-F.lidR)>.55&&Math.max(F.lidL,F.lidR)>.75?dt:-dt*.1));if(einseitig>.5){mass.auge=F.lidL>F.lidR?0:1;einseitig=0;merken()}}
  if(bildNr===Z.bilder)return;bildNr=Z.bilder;
  // Nur Kopf drehen verlangt, keine Miene: nebenbei merken, wie das Gesicht dabei aussieht. Vorsichtiger als beim Einrichten
  if(w==='links'||w==='rechts'||w==='wahl'){
    const h=Z.roh.kopf-mass.kopf,i=h<0?0:1;if(Math.abs(F.steer)<.7||w!=='wahl'&&i!==(w==='links'?0:1))return;
    const alt=mass.seite?.[i];if(alt?.fest)return;const a=Math.abs(h),roh=Z.roh.m.map((v,j)=>v-mass.ruhe[j]);
    merkSeite(i,alt?alt.h+(a-alt.h)*.05:a,roh.map((v,j)=>alt?alt.d[j]+(v-alt.d[j])*.05:v*.3),.3);merken();return}
  // War beim Drehen doch eine Miene im Gesicht, wurde zu viel gemerkt: Kommt eine klar gezeigte Miene zur Seite nicht an, wird weniger abgezogen
  const teile=String(w).split('+'),zur=teile.find(k=>k==='links'||k==='rechts'),q=zur&&mass.seite?.[zur==='links'?0:1];
  if(q)for(const k of teile)if(M.includes(k)&&!ist(k)){const t=mass.fest[k],voll=Z.roh.m.map((v,i)=>v-mass.ruhe0[i]);if(dot(voll,t)/dot(t,t)>.65&&passt(voll,k)){q.d=q.d.map(v=>v*.88);merken()}}
  {const j=performance.now();if(dt>0)dauernd(Math.min(.15,(j-dauerZeit)/1000),w,regt(Z.roh));dauerZeit=j}
  const d=regt(Z.roh);
  // Ruhewert langsam nachführen, solange nichts verlangt ist und das Gesicht ruhig bleibt
  // Hält jemand still, obwohl eine Miene anschlägt (Licht, Brille, Haltung), ist das nach 2,5 Sekunden Pause der neue Ruhewert
  if(!w&&laenge(d)<.25&&lid()<.6){
    still=laenge(d.map((v,i)=>v-lang[i]))<.09?still+dt:Math.max(0,still-dt*4);lang=lang.map((v,i)=>v+(d[i]-v)*.1);
    if(M.every(k=>F[k]<.3)||still>2.5){ruheNach(d,.012);if(Math.abs(F.steer)<.6)mass.kopf+=(Z.roh.kopf-mass.kopf)*.012}
  }
  if(w!==fuer){fuer=w;sammeln=[];spitze=0}
  if(!M.includes(w)||laenge(d)<(w==='boese'?.11-.035*tief():.11)||!passt(d,w)){if(sammeln.length)sammeln.pop();return}
  // Nur die gehaltene Miene zählt, nicht der Weg dorthin oder zurück
  sammeln.push(d);if(sammeln.length<6)return;
  const a=laenge(mittel(sammeln.slice(0,3))),b=laenge(mittel(sammeln.slice(3)));spitze=Math.max(spitze,b);
  if(Math.abs(b-a)>Math.max(.025,b*.1)||b<spitze*.85){sammeln.shift();return}
  const m=mittel(sammeln),t=mass.muster[w],k=dot(m,t)/dot(t,t),g=k<.95?.6:0;sammeln=[];
  if(g){let n=klein(t.map((v,i)=>v*(1-g)+m[i]*.85*g),w);
    // Eigens Eingemessenes sitzt schon: höchstens ein Fünftel leichter, sonst reicht irgendwann ein ernster Blick
    const e=mass.fest[w],u=laenge(e)*.8,l=laenge(n);if(e.some((v,i)=>v!==STD[w][i])&&l<u)n=n.map(v=>v*u/l);mass.muster[w]=n;merken()}
}
function merken(){if(!geliehen&&performance.now()-speichern>1500){speichern=performance.now();messen.sichere()}}
const lid=()=>Z.modus==='gesicht'&&mass.auge!=null?[F.lidL,F.lidR][mass.auge]:(F.lidL+F.lidR)/2;
function ist(w){
  if(!Z.da)return false;
  // Zwei Dinge gleichzeitig sind schwerer zu erkennen, darum reicht dort weniger
  const teile=w.split('+'),e=emp*(teile.length>1?1.25:1),F2={...F};for(const k of M)F2[k]=F[k]*e;F2.steer=F.steer*e;if(Z.modus!=='gesicht')return teile.every(k=>pruef(k,F2));
  // Was Version 5 erkannt hätte, gilt immer. Das Dazugelernte kommt nur obendrauf
  const G2={...F2};for(const k of M)G2[k]=FG[k]*e;return teile.every(k=>pruef(k,G2)||pruef(k,F2));
}
function pruef(w,F){
  const re=F.boese>.5&&F.boese>F.freundlich&&F.boese>F.staunen*.9;
  switch(w){
   case'boese':return re;case'freundlich':return F.freundlich>.5&&F.freundlich>F.boese*.8;case'staunen':return F.staunen>.5;case'mund':return F.mund>.55;case'spuck':return F.spuck>.5&&F.mund<.8;
   case'zu':return lid()>.6;case'starr':return lid()<.55;case'links':return F.steer<-.55;case'rechts':return F.steer>.55;
   case'ruhig':return!re&&F.freundlich<.45&&F.staunen<.6&&F.mund<.45&&F.spuck<.6&&Math.abs(F.steer)<.6}
}
return{F,Z,licht:()=>hilf?.licht||1,emp:v=>emp=v,an:()=>!!strom?.active&&!!(lm||hilf),helfer:()=>!!hilf,stumm:bildwache.stumm,lebt:()=>!!strom?.active&&bildwache.lebt(), /* es kommen wirklich neue Bilder */ takt,lade,kamera,ruh,stopp,messen,lerne,blinzelt,regung,staerke,ist,lid,mass:()=>mass};
})();
/* Texte rund um Kamera und Stille. Reihenfolge: Deutsch, en, fr, nl, pl, ro, it, es, pt */
for(const[d,...u]of[
["Bist du noch da? Ich warte auf dich.","Still there? I'm waiting for you.","Tu es encore là ? Je t'attends.","Ben je er nog? Ik wacht op je.","Jesteś tam jeszcze? Czekam na ciebie.","Mai ești acolo? Te aștept.","Ci sei ancora? Ti aspetto.","¿Sigues ahí? Te espero.","Ainda estás aí? Eu espero por ti."],
["Lass dir Zeit. Die Frage läuft nicht weg.","Take your time. The question won't run away.","Prends ton temps. La question ne va pas s'envoler.","Neem de tijd. De vraag loopt niet weg.","Nie spiesz się. Pytanie nie ucieknie.","Nu te grăbi. Întrebarea nu fuge.","Fai con calma. La domanda non scappa.","Tómate tu tiempo. La pregunta no se va a escapar.","Leva o teu tempo. A pergunta não foge."],
["Die Kamera steht gerade still. Vielleicht braucht sie eine andere App. Ich guck immer wieder nach ihr.","The camera has frozen. Maybe another app needs it. I'll keep checking on it.","La caméra est figée. Une autre appli en a peut-être besoin. Je vais la voir de temps en temps.","De camera staat even stil. Misschien heeft een andere app haar nodig. Ik blijf naar haar kijken.","Kamera na chwilę zamarła. Może potrzebuje jej inna aplikacja. Będę do niej zaglądać.","Camera a înghețat puțin. Poate are nevoie de ea altă aplicație. Tot mă uit după ea.","La fotocamera si è fermata. Forse serve a un'altra app. Ogni tanto vado a vedere come sta.","La cámara se ha quedado quieta. Quizá la necesita otra app. Iré a verla de vez en cuando.","A câmara parou por agora. Talvez outra app precise dela. Vou espreitando como ela está."],
["Da ist dein Bild wieder. Weiter geht es, wann du willst.","Your picture's back. We carry on whenever you like.","Ton image est revenue. On continue quand tu veux.","Daar is je beeld weer. We gaan verder wanneer jij wilt.","Twój obraz wrócił. Gramy dalej, kiedy zechcesz.","Imaginea ta s-a întors. Continuăm când vrei tu.","Ecco di nuovo la tua immagine. Si continua quando vuoi.","Ya ha vuelto tu imagen. Seguimos cuando quieras.","A tua imagem voltou. Continuamos quando quiseres."],
["Noch eine Probe? Eine Minute, jede Miene zweimal. Danach steht da, wie gut ich dich erkenne.","One more test? One minute, every face twice. Then you'll see how well I can read you.","Encore un essai ? Une minute, chaque mimique deux fois. Ensuite, tu sauras si je te reconnais bien.","Nog een proef? Eén minuut, elk gezicht twee keer. Daarna zie je hoe goed ik je herken.","Jeszcze próba? Minuta, każda mina dwa razy. Potem zobaczysz, jak dobrze cię rozpoznaję.","Încă o probă? Un minut, fiecare expresie de două ori. Apoi vezi cât de bine te recunosc.","Ancora una prova? Un minuto, ogni espressione due volte. Poi vedrai quanto ti riconosco bene.","¿Otra prueba? Un minuto, cada gesto dos veces. Después verás lo bien que te reconozco.","Mais um teste? Um minuto, cada expressão duas vezes. Depois vês se te reconheço bem."],
["Bei mir ist eine Leitung gerissen. Das liegt nicht an dir. Deine Geschichte ist noch da.","One of my wires has snapped. It's not your fault. Your story is still here.","Un de mes fils a lâché. Ce n'est pas ta faute. Ton histoire est toujours là.","Bij mij is een draadje gebroken. Dat ligt niet aan jou. Je verhaal is er nog.","Zerwał mi się kabel. To nie twoja wina. Twoja historia wciąż tu jest.","Mi s-a rupt un fir. Nu e vina ta. Povestea ta e tot aici.","Mi si è spezzato un filo. Non è colpa tua. La tua storia è ancora qui.","Se me ha roto un cable. No es culpa tuya. Tu historia sigue aquí.","Rebentou-me um fio. A culpa não é tua. A tua história ainda está aqui."],
["Schon wieder dieselbe Stelle. Die klemmt wirklich. Magst du den Käfer losschicken?","The same spot again. It really is stuck. Would you like to send the bug?","Encore au même endroit. Là, ça coince vraiment. Tu veux envoyer le bug ?","Weer dezelfde plek. Die klemt echt. Wil je de kever op pad sturen?","Znowu to samo miejsce. Naprawdę się zacięło. Wyślesz robaka?","Iar același loc. Chiar s-a blocat. Vrei să trimiți gândăcelul?","Di nuovo lo stesso punto. È proprio bloccato. Vuoi mandare il baco?","Otra vez el mismo sitio. Está atascado de verdad. ¿Quieres enviar el bicho?","Outra vez o mesmo sítio. Está mesmo encravado. Queres enviar o bicho?"],
["Probe machen","Take the test","Faire l'essai","Proef doen","Zrób próbę","Fă proba","Fai la prova","Hacer la prueba","Fazer o teste"],
["Ich sag eine Miene an, du machst sie. Dazwischen guckst du ganz normal.","I call out a face, you make it. In between, just look normal.","J'annonce une mimique, tu la fais. Entre deux, tu regardes normalement.","Ik noem een gezicht, jij trekt het. Daartussen kijk je heel gewoon.","Ja podaję minę, ty ją robisz. Pomiędzy patrzysz całkiem zwyczajnie.","Eu spun o expresie, tu o faci. Între ele te uiți normal.","Io dico un'espressione, tu la fai. Tra una e l'altra guardi normalmente.","Yo digo un gesto y tú lo haces. Entre medias miras normal.","Eu digo uma expressão, tu fazes. Pelo meio, olhas normalmente."],
["{0} von {1} erkannt, im Schnitt {2} s nach der Ansage.","{0} of {1} recognised, on average {2} s after the cue.","{0} sur {1} reconnues, en moyenne {2} s après l'annonce.","{0} van {1} herkend, gemiddeld {2} s na de aankondiging.","Rozpoznano {0} z {1}, średnio {2} s po zapowiedzi.","{0} din {1} recunoscute, în medie la {2} s după anunț.","{0} su {1} riconosciute, in media {2} s dopo l'annuncio.","{0} de {1} reconocidos, de media {2} s después del aviso.","{0} de {1} reconhecidas, em média {2} s depois do aviso."],
["Diesmal hab ich nichts erkannt. Das liegt an mir, nicht an deinem Gesicht. Licht von vorn hilft oft.","I didn't recognise anything this time. That's me, not your face. Light from the front often helps.","Cette fois, je n'ai rien reconnu. C'est ma faute, pas celle de ton visage. Une lumière de face aide souvent.","Dit keer heb ik niets herkend. Dat ligt aan mij, niet aan je gezicht. Licht van voren helpt vaak.","Tym razem nic nie udało mi się rozpoznać. To moja wina, nie twojej twarzy. Światło z przodu często pomaga.","De data asta n-am recunoscut nimic. E din cauza mea, nu a feței tale. Lumina din față ajută des.","Stavolta non ho riconosciuto niente. Dipende da me, non dal tuo viso. La luce di fronte spesso aiuta.","Esta vez no he reconocido nada. Es culpa mía, no de tu cara. La luz de frente suele ayudar.","Desta vez não reconheci nada. A culpa é minha, não da tua cara. Luz de frente costuma ajudar."],
["Nur Zahlen, kein Bild. Verschickt wird nichts, außer du machst es selbst.","Just numbers, no picture. Nothing is sent unless you send it yourself.","Que des chiffres, pas d'image. Rien n'est envoyé, sauf si tu le fais toi-même.","Alleen getallen, geen beeld. Er wordt niets verstuurd, tenzij je het zelf doet.","Same liczby, żadnego obrazu. Nic nie jest wysyłane, chyba że zrobisz to osobiście.","Doar numere, nicio imagine. Nu se trimite nimic, decât dacă o faci tu.","Solo numeri, nessuna immagine. Non viene inviato niente, a meno che non lo faccia tu.","Solo números, ninguna imagen. No se envía nada, salvo que lo hagas tú.","Só números, nenhuma imagem. Nada é enviado, a não ser que o faças tu."],
["Probelauf","Test run","Essai","Proefronde","Próba","Probă","Prova","Prueba","Teste"],
["Lass sie ruhig länger zu. Ich warte auf dich.","Keep them shut a bit longer if you like. I'll wait for you.","Garde-les fermés plus longtemps si tu veux. Je t'attends.","Houd ze gerust wat langer dicht. Ik wacht op je.","Możesz je zamknąć na dłużej. Poczekam na ciebie.","Poți să-i ții închiși mai mult. Te aștept.","Tienili pure chiusi più a lungo. Ti aspetto.","Puedes dejarlos cerrados más tiempo. Te espero.","Podes deixá-los fechados mais tempo. Eu espero por ti."],
["Noch mal, ganz locker. Guck, wie du immer guckst.","Once more, nice and loose. Just look the way you always look.","Encore une fois, bien détendu. Regarde comme d'habitude.","Nog een keer, heel ontspannen. Kijk zoals je altijd kijkt.","Jeszcze raz, na luzie. Patrz tak jak zawsze.","Încă o dată, relaxat. Uită-te cum te uiți mereu.","Ancora una volta, senza sforzo. Guarda come guardi sempre.","Otra vez, sin forzar. Mira como miras siempre.","Mais uma vez, com calma. Olha como olhas sempre."],
["Moment. Guck kurz ganz normal.","One moment. Just look normal.","Un instant. Regarde normalement.","Momentje. Kijk even heel normaal.","Chwileczkę. Popatrz całkiem zwyczajnie.","O clipă. Uită-te normal.","Un attimo. Guarda normalmente.","Un momento. Mira normal.","Um momento. Olha normalmente."],
["Das lag an mir, nicht an dir. Jetzt erkenn ich dich besser.","That was me, not you. Now I can read you better.","C'était ma faute, pas la tienne. Maintenant, je te reconnais mieux.","Dat lag aan mij, niet aan jou. Nu herken ik je beter.","To moja wina, nie twoja. Teraz lepiej cię rozpoznaję.","A fost vina mea, nu a ta. Acum te recunosc mai bine.","È colpa mia, non tua. Ora ti riconosco meglio.","Ha sido culpa mía, no tuya. Ahora te reconozco mejor.","A culpa foi minha, não tua. Agora reconheço-te melhor."],
["Alles gut. Weiter geht es.","All good. On we go.","Tout va bien. On continue.","Alles goed. We gaan verder.","Wszystko dobrze. Gramy dalej.","Totul e bine. Mergem mai departe.","Tutto bene. Si continua.","Todo bien. Seguimos.","Está tudo bem. Continuamos."],
["Ruhegesicht neu gemessen: {0}x.","Resting face measured again: {0}x.","Visage au repos remesuré : {0}x.","Rustig gezicht opnieuw gemeten: {0}x.","Twarz w spoczynku zmierzona ponownie: {0}x.","Fața relaxată măsurată din nou: {0}x.","Viso a riposo misurato di nuovo: {0}x.","Cara en reposo medida de nuevo: {0}x.","Cara em repouso medida de novo: {0}x."],
["Verwechselt: {0}x. Ohne Ansage ausgelöst: {1}x.","Mixed up: {0}x. Set off without a cue: {1}x.","Confondues : {0}x. Déclenchées sans annonce : {1}x.","Verwisseld: {0}x. Zonder aankondiging afgegaan: {1}x.","Pomylone: {0}x. Wywołane bez zapowiedzi: {1}x.","Confundate: {0}x. Declanșate fără anunț: {1}x.","Confuse: {0}x. Scattate senza annuncio: {1}x.","Confundidos: {0}x. Activados sin aviso: {1}x.","Trocadas: {0}x. Ativadas sem aviso: {1}x."],
["{0} Bilder in der Sekunde. Licht: {1}.","{0} pictures per second. Light: {1}.","{0} images par seconde. Lumière : {1}.","{0} beelden per seconde. Licht: {1}.","{0} obrazów na sekundę. Światło: {1}.","{0} imagini pe secundă. Lumină: {1}.","{0} immagini al secondo. Luce: {1}.","{0} imágenes por segundo. Luz: {1}.","{0} imagens por segundo. Luz: {1}."],
["hell genug","bright enough","suffisante","licht genoeg","wystarczające","destulă","sufficiente","suficiente","suficiente"],["sehr dunkel","very dark","très faible","heel donker","bardzo słabe","foarte slabă","molto scarsa","muy poca","muito fraca"],
["Brille? Bart? Schreib dazu, was du magst:","Glasses? Beard? Add whatever you like:","Lunettes ? Barbe ? Ajoute ce que tu veux :","Bril? Baard? Schrijf erbij wat je wilt:","Okulary? Broda? Dopisz, co chcesz:","Ochelari? Barbă? Adaugă ce vrei:","Occhiali? Barba? Aggiungi quello che vuoi:","¿Gafas? ¿Barba? Añade lo que quieras:","Óculos? Barba? Acrescenta o que quiseres:"],
["Mina: „Sollen wir noch jemandem ein Gesicht schicken?“","Mina: “Shall we send someone else a face?”","Mina : « On envoie encore un visage à quelqu'un ? »","Mina: “Zullen we nog iemand een gezicht sturen?”","Mina: „Wyślemy jeszcze komuś twarz?”","Mina: „Mai trimitem cuiva o față?”","Mina: «Mandiamo ancora una faccia a qualcuno?»","Mina: «¿Le mandamos una cara a alguien más?»","Mina: «Mandamos ainda uma cara a alguém?»"]
])["en","fr","nl","pl","ro","it","es","pt"].forEach((k,i)=>TEXTE[k][d]??=u[i]);
