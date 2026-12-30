/* Eingabe: Kamera-Gesicht oder Tasten. Beides liefert dieselben Werte:
   boese, freundlich, staunen, mund (0 bis 1), lidL und lidR (1 = zu), steer (-1 links bis 1 rechts, aus Sicht des Spielers) */
const Eingabe=(()=>{
const F={boese:0,freundlich:0,staunen:0,mund:0,spuck:0,lidL:0,lidR:0,steer:0};
const Z={modus:'tasten',da:true,taste:null,roh:null,bilder:0};
const M=['boese','freundlich','staunen','mund','spuck'];
/* Merkmale eines Gesichts, aus den Mimikwerten von MediaPipe */
const MERK=[['browDownLeft','browDownRight'],['browInnerUp'],['browOuterUpLeft','browOuterUpRight'],['jawOpen'],['mouthSmileLeft','mouthSmileRight'],['mouthFrownLeft','mouthFrownRight'],['mouthPressLeft','mouthPressRight'],['eyeSquintLeft','eyeSquintRight'],['mouthPucker'],['mouthShrugLower','mouthShrugUpper'],['noseSneerLeft','noseSneerRight']];
/* Vorgabe, bis der Spieler sein eigenes Gesicht gezeigt hat */
const STD={boese:[.45,-.05,-.05,0,0,.1,.12,.2,.05,.1,.02],freundlich:[0,0,0,.02,.7,0,0,.15,0,0,0],staunen:[0,.6,.5,.05,0,0,0,0,0,0,0],mund:[0,0,0,.45,0,0,0,0,0,0,0],spuck:[0,0,0,0,0,0,0,0,.6,0,0]};
let mass={ruhe:null,lidAuf:[.1,.1],lidZu:[.6,.6],auge:null,kopf:0,drehL:.22,drehR:.22,muster:{...STD}},proben=null;
try{const m=JSON.parse(localStorage.getItem('lidschlag6-gesicht')||'null');if(m?.ruhe?.length===MERK.length&&Array.isArray(m.lidAuf)&&m.drehL&&m.muster.spuck)mass=m}catch{}
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),kl=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const mittel=l=>l[0].map((_,i)=>l.reduce((s,r)=>s+r[i],0)/l.length);
function lies(res){
  const b=res.faceBlendshapes?.[0]?.categories,p=res.faceLandmarks?.[0];if(!b||!p)return null;
  const w={};for(const c of b)w[c.categoryName]=c.score;
  // Kopf: Drehen und Neigen zählen beide. Das Kamerabild ist ungespiegelt, links vom Spieler liegt im Bild rechts.
  const l=p[234],r=p[454],br=r.x-l.x||.01,dreh=(p[1].x-(l.x+r.x)/2)/Math.abs(br);
  const neig=Math.atan2((p[263].y-p[33].y)*Z.hoch,(p[263].x-p[33].x)*Z.breit);
  return{m:MERK.map(k=>k.reduce((s,n)=>s+(w[n]||0),0)/k.length),lidL:w.eyeBlinkLeft||0,lidR:w.eyeBlinkRight||0,kopf:-(dreh*1.5+neig*.9)};
}
function werte(r){
  const ruhe=mass.ruhe||r.m.map(()=>0),d=r.m.map((v,i)=>v-ruhe[i]),z={};
  for(const k of M){if(!mass.ruhe){z[k]=0;continue}const t=mass.muster[k];z[k]=kl(dot(d,t)/dot(t,t),0,1.3)}
  const lid=(v,i)=>kl((v-mass.lidAuf[i])/Math.max(.15,mass.lidZu[i]-mass.lidAuf[i]));
  z.lidL=lid(r.lidL,0);z.lidR=lid(r.lidR,1); // Left ist das linke Auge des Spielers
  const h=r.kopf-mass.kopf;z.steer=kl(h/(h<0?mass.drehL:mass.drehR),-1,1);return z;
}
const TASTE={boese:{boese:1},freundlich:{freundlich:1},staunen:{staunen:1},mund:{mund:1},spuck:{spuck:1},zu:{lidL:1,lidR:1},starr:{staunen:.3},links:{steer:-1},rechts:{steer:1}};
let blinzel=0;
let video,strom,lm,letzte=-1,weg=0,stumm=0,naechste=0;
function takt(dt){
  if(Z.modus==='tasten'){
    Z.da=true;const z=Object.assign({},...String(Z.taste).split('+').map(k=>TASTE[k]||{}));
    // Ohne Kamera blinzelt der Fernseher von selbst. "Starren" gedrückt halten hält die Augen offen.
    blinzel=Z.taste==='starr'||Z.taste==='zu'?0:blinzel+dt;const auto=blinzel>1.6?1:0;if(blinzel>1.75)blinzel=0;
    for(const k in F){const ziel=k.startsWith('lid')?Math.max(z[k]||0,auto):z[k]||0;F[k]+=(ziel-F[k])*Math.min(1,dt*(k.startsWith('lid')?40:14))}
    return;
  }
  stumm+=dt;if(stumm>1.5){Z.da=false;Z.roh=null}
  const start=performance.now();if(!lm||video.readyState<2||video.currentTime===letzte||start<naechste)return;letzte=video.currentTime;stumm=0;
  Z.breit=video.videoWidth;Z.hoch=video.videoHeight;
  let r=null;try{r=lies(lm.detectForVideo(video,performance.now()))}catch(e){Z.fehler=String(e)}
  Z.bilder++;const ende=performance.now();naechste=ende+(ende-start)*.4;
  if(!r){if(++weg>6){Z.da=false;Z.roh=null}return}
  weg=0;Z.da=true;Z.roh=r;if(proben)proben.push(r);
  const z=werte(r);for(const k in F)F[k]+=(z[k]-F[k])*(k.startsWith('lid')?.85:.5);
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
async function lade(fort){
  if(lm)return;const ges=19.8e6;let n=0;const mehr=k=>{n+=k;fort(Math.min(.98,n/ges))};
  const skript=(n,gross=0)=>new Promise((ok,nein)=>{const s=document.createElement('script');s.src=`gesicht/${n}.js`;s.onload=()=>{mehr(gross);ok()};s.onerror=()=>nein(Error('Laden: '+n));document.head.append(s)});
  // Modellteile liegen als Base64 in Skriptdateien, damit sie auch über einen öffentlichen Link geladen werden
  const teil=async(n,gross)=>{if(!window.MODELL?.[n])await skript(n,gross);const t=atob(MODELL[n]),o=new Uint8Array(t.length);for(let i=0;i<t.length;i++)o[i]=t.charCodeAt(i);delete MODELL[n];return o};
  const[a,b,c,d]=await Promise.all([teil('face_detector',.3e6),teil('face_landmarks_detector',3.4e6),teil('geometry_pipeline_metadata_landmarks',3e4),teil('face_blendshapes',1.27e6),skript('vision_bundle'),hole('gesicht/vision_wasm_internal.wasm',mehr)]);
  const modell=packe([['face_detector.tflite',a],['face_landmarks_detector.tflite',b],['geometry_pipeline_metadata_landmarks.binarypb',c],['face_blendshapes.tflite',d]]);
  const o={baseOptions:{modelAssetBuffer:modell,delegate:'CPU'},runningMode:'VIDEO',numFaces:1,outputFaceBlendshapes:true};
  lm=await Vision.FaceLandmarker.createFromOptions({wasmLoaderPath:new URL('gesicht/vision_wasm_internal.js',document.baseURI).href,wasmBinaryPath:new URL('gesicht/vision_wasm_internal.wasm',document.baseURI).href},o);
  fort(1);
}
async function kamera(){
  if(strom?.active&&strom.getVideoTracks()[0]?.readyState==='live'){if(video.paused)await video.play();return}
  strom?.getTracks().forEach(t=>t.stop());stumm=0;
  if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(Error('keine Kamera'),{name:'NotAllowedError'});
  strom=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:480},height:{ideal:360},frameRate:{ideal:30}}});
  video=document.getElementById('kamera');video.srcObject=strom;await video.play();
}
function ruh(){strom?.getTracks().forEach(t=>t.stop());strom=null} // Kamera aus, Steuerung bleibt auf Gesicht
function stopp(){strom?.getTracks().forEach(t=>t.stop());strom=null;Z.modus='tasten';Z.taste=null;Z.da=true}
/* Einmessen: Proben sammeln, daraus Ruhewert oder persönliches Muster ableiten */
const messen={
 start(){proben=[]},anzahl:()=>proben?.length||0,
 ende(was){
  const p=proben||[];proben=null;if(p.length<4)return false;
  const lider=[p.map(r=>r.lidL),p.map(r=>r.lidR)].map(l=>l.sort((a,b)=>a-b)),q=(l,k)=>l[Math.min(l.length-1,l.length*k|0)];
  if(was==='ruhig'){mass.ruhe=mittel(p.map(r=>r.m));mass.lidAuf=lider.map(l=>q(l,.5));mass.lidZu=mass.lidAuf.map(v=>Math.max(.6,Math.min(.9,v+.3)));const[l,r]=mass.lidAuf;mass.auge=l>.5&&r<.35?1:r>.5&&l<.35?0:null;mass.kopf=p.map(r=>r.kopf).sort((a,b)=>a-b)[p.length>>1];return true}
  if(was==='zu'){ // Schließt nur ein Auge, zählt ab jetzt nur dieses
   const z=lider.map(l=>q(l,.8)),d=z.map((v,i)=>v-mass.lidAuf[i]);if(Math.max(...d)<.12)return false;
   mass.auge=d[0]<.12||d[0]<d[1]*.35?1:d[1]<.12||d[1]<d[0]*.35?0:null;mass.lidZu=z.map((v,i)=>d[i]<.12?mass.lidZu[i]:v);return true}
  if(was==='links'||was==='rechts'){const k=p.map(r=>(r.kopf-mass.kopf)*(was==='links'?-1:1)).sort((a,b)=>a-b),z=q(k,.8);if(z<.08)return false;mass[was==='links'?'drehL':'drehR']=kl(z*.8,.07,.5);return true}
  // Miene: das stärkste Drittel zählt. Jede deutliche Regung gilt, auch eine kleine oder einseitige.
  const d=p.map(r=>r.m.map((v,i)=>v-mass.ruhe[i])),nur={mund:[3],staunen:[1,2],freundlich:[4,7,3],spuck:[8]}[was];
  const kraft=v=>nur?nur.reduce((s,i)=>s+Math.max(0,v[i]),0):Math.sqrt(dot(v,v));
  d.sort((a,b)=>kraft(b)-kraft(a));const m=mittel(d.slice(0,Math.max(3,d.length/3|0))).map((v,i)=>nur&&!nur.includes(i)?v*.25:v);
  if(Math.sqrt(dot(m,m))<.09)return false;mass.muster[was]=m.map(v=>v*.85);return true;
 },
 fertig(){try{localStorage.setItem('lidschlag6-gesicht',JSON.stringify(mass))}catch{}},hat:()=>!!mass.ruhe,
 /* Für das Duell zu zweit: neutrale Vorlagen für jede Person, danach zurück zum eigenen Gesicht */
 leihe(){geliehen=true;const alt=mass;mass={ruhe:null,lidAuf:[.1,.1],lidZu:[.6,.6],auge:null,kopf:0,drehL:.22,drehR:.22,muster:{...STD}};return alt},setze(m){mass=m;geliehen=false}};
let emp=1;
const lid=()=>Z.modus==='gesicht'&&mass.auge!=null?[F.lidL,F.lidR][mass.auge]:(F.lidL+F.lidR)/2;
/* Ohne Üben lernt das Spiel nebenbei: Bleibt bei „Augen zu“ ein Auge offen und das andere länger geschlossen, gilt nur noch dieses */
let einseitig=0,geliehen=false;
function lerne(dt,zu){if(Z.modus!=='gesicht'||mass.auge!=null){einseitig=0;return}if(!zu||!Z.da)return;
  einseitig=Math.max(0,einseitig+(Math.abs(F.lidL-F.lidR)>.55&&Math.max(F.lidL,F.lidR)>.75?dt:-dt*.1));if(einseitig>.5){mass.auge=F.lidL>F.lidR?0:1;einseitig=0;if(mass.ruhe&&!geliehen)messen.fertig()}}
function ist(w){
  if(!Z.da)return false;
  // Zwei Dinge gleichzeitig sind schwerer zu erkennen, darum reicht dort weniger
  const teile=w.split('+'),e=emp*(teile.length>1?1.25:1),F2={...F};for(const k of M)F2[k]=F[k]*e;F2.steer=F.steer*e;return teile.every(k=>pruef(k,F2));
}
function pruef(w,F){
  const re=F.boese>.5&&F.boese>F.freundlich&&F.boese>F.staunen*.9;
  switch(w){
   case'boese':return re;case'freundlich':return F.freundlich>.5&&F.freundlich>F.boese*.8;case'staunen':return F.staunen>.5;case'mund':return F.mund>.55;case'spuck':return F.spuck>.5&&F.mund<.8;
   case'zu':return lid()>.6;case'starr':return lid()<.55;case'links':return F.steer<-.55;case'rechts':return F.steer>.55;
   case'ruhig':return!re&&F.freundlich<.45&&F.staunen<.6&&F.mund<.45&&F.spuck<.6&&Math.abs(F.steer)<.6}
}
return{F,Z,emp:v=>emp=v,an:()=>!!strom?.active&&!!lm,takt,lade,kamera,ruh,stopp,messen,lerne,ist,lid,mass:()=>mass};
})();
