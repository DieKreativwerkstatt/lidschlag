/* Viele Gesichter, eine Kamera. Im ganzen Bild sind Gesichter aus 2 bis 3 m zu klein, darum:
   suchen in Kacheln, dann je Person ein Ausschnitt, alle Ausschnitte als Mosaik in einem Durchlauf.
   Gerechnet wird möglichst in einem Worker (dieselbe Datei), damit Bild und Musik nicht stocken. Sonst hier auf der Seite */
const VielePunkte=[1,234,454,33,263,10,152];
function VieleRechner(){let such,folg,H,mal=0;return{
  async lade(L,fort){H=L.restlicht;such=await L.lade(4,k=>fort(k*.6),'IMAGE');folg=await L.lade(8,k=>fort(.6+k*.4),'VIDEO')},
  async rechne(a){ // a.such: Kacheln, a.folge: Mosaik, a.zahl: so viele Gesichter sind es ab jetzt
    if(a.zahl){await folg.setOptions({numFaces:a.zahl});return{}}
    const aus=(e,z)=>e.faceLandmarks.map((l,i)=>({k:z,p:VielePunkte.map(n=>[l[n].x,l[n].y]),b:(e.faceBlendshapes[i]?.categories||[]).map(c=>[c.categoryName,c.score])}));
    /* Zu dunkel? Dann jede Kachel und jede Person für sich aufhellen */
    if(a.such){mal++;for(const im of a.such)H(im,[],mal)}
    if(a.such)return{such:a.such.flatMap((im,i)=>aus(such.detect(im),i))};
    let licht=1;for(const[x,y,z]of a.fach)licht=Math.max(licht,H(a.folge,[{x:.5,y:.5,g:1/2.8}],0,[x,y,z,z]));
    return{licht,folge:aus(folg.detectForVideo(a.folge,performance.now()),0)}}}}
if(typeof document==='undefined'){ // im Worker. Auch hier muss jede Datei ihrer Prüfsumme entsprechen
  const R=VieleRechner();let kette=Promise.resolve();
  onmessage=e=>{const a=e.data;kette=kette.then(async()=>{try{
    if(!a.lade){const t=performance.now(),r=await R.rechne(a);return void postMessage({...r,ms:performance.now()-t})}
    const hole=async(u,sri)=>{const r=await fetch(u);if(!r.ok)throw Error('Laden: '+u);const b=await r.arrayBuffer();if(sri&&'sha256-'+btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',b))))!==sri)throw Error('Nicht echt: '+u);return new TextDecoder().decode(b)};
    const seite={get Vision(){return self.Vision}},papier={baseURI:location.href,createElement:()=>({}),head:{append(s){hole(s.src,s.integrity).then(t=>{if(s.src.includes('vision_bundle'))(0,eval)(t);else new Function('window',t)(self);s.onload()}).catch(s.onerror)}}};
    const L=new Function('document','window','ECHT',await hole(a.lade[0],a.lade[1])+';return Lader')(papier,seite,a.echt);
    await R.lade(L,k=>postMessage({fort:k}));postMessage({bereit:1})}catch(x){postMessage({fehler:String(x)})}})};
}
const Viele=typeof document==='undefined'?null:(()=>{
const{MERK,STD}=Lader,M=['boese','freundlich','staunen'],HIER=document.currentScript?.src,MAX=8,S=256,FAKTOR=2.8,KACHEL=256;
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),kl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mittel=l=>l[0].map((_,i)=>l.reduce((s,r)=>s+r[i],0)/l.length),med=l=>l.slice().sort((a,b)=>a-b)[l.length>>1];
const leer=()=>({boese:0,freundlich:0,staunen:0,mund:0,spuck:0,lidL:0,lidR:0,steer:0}),fern=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const flaeche=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';return g};
const V={P:[],fest:false,an:false,hell:255,dunkel:false,ms:0,rate:4,durchgang:0,worker:null,fehler:null,seite:'user',beiWerten:null,beiEnde:null};
const wache=Bildwache();let video,strom,lauf=0,rahmen,mosaik,kachel,letzte=-1,naechste=0,busy=false,leute=[],raus=[],raster=[],rast=0,dran=0,lose=0,plan=null,uhr=0,arbeiter,rechner,antwort,bereit=null,fertig=false,nr=0,messe=false,zahl=MAX;
/* ---------- Laden ---------- */
function lade(fort=()=>{}){return bereit??=(async()=>{
  const skript=[...document.scripts].find(s=>/(^|\/)lader\.js/.test(s.getAttribute('src')||''));
  if(HIER&&skript&&window.Worker&&window.OffscreenCanvas&&!V.ohneWorker)try{await new Promise((ok,nein)=>{
      const w=arbeiter=new Worker(HIER);let uhrwerk;const warte=()=>{clearTimeout(uhrwerk);uhrwerk=setTimeout(()=>nein(Error('Worker schweigt')),90000)};warte();
      w.onerror=e=>{e.preventDefault?.();nein(Error('Worker: '+e.message))};
      w.onmessage=({data:d})=>{warte();if(d.fort!=null)fort(d.fort);else if(d.bereit){clearTimeout(uhrwerk);ok()}else nein(Error(d.fehler))};
      w.postMessage({lade:[skript.src,skript.integrity],echt:ECHT})});
    arbeiter.onmessage=({data:d})=>antwort?.(d);arbeiter.onerror=()=>antwort?.({fehler:'Worker'});V.worker=true;return}catch(e){arbeiter?.terminate();arbeiter=null;V.fehler=String(e)}
  V.worker=false;const r=VieleRechner();await r.lade(Lader,fort);rechner=r})().then(()=>{fertig=true},e=>{bereit=null;throw e})}
function rechne(a,weg=[]){return arbeiter?new Promise((ok,nein)=>{antwort=d=>{antwort=null;d.fehler?nein(Error(d.fehler)):ok(d)};arbeiter.postMessage(a,weg)}):(async()=>{const t=performance.now(),r=await rechner.rechne(a);return{...r,ms:performance.now()-t}})()}
/* ---------- Kamera ---------- */
function stopp(){lauf++;ruht=false;strom?.getTracks().forEach(t=>{t.onended=null;t.stop()});strom=null;if(video)video.srcObject=null;V.an=false}
/* Auf iPhones bricht das Abspielen manchmal ab, wenn kurz vorher noch ein anderes Bild lief: dann zweimal kurz warten und noch mal */
async function spielAb(v,gilt){for(let i=0;;i++)try{return await v.play()}catch(e){if(!gilt())return;if(i>1||e.name!=='AbortError')throw e;await new Promise(ok=>setTimeout(ok,250))}}
async function kamera(wunsch={facingMode:{ideal:V.seite}}){
  if(!navigator.mediaDevices?.getUserMedia)throw Error('keine Kamera');stopp();const ich=lauf;
  const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{...wunsch,width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}}});
  if(ich!==lauf){s.getTracks().forEach(t=>t.stop());return false}
  if(document.hidden){s.getTracks().forEach(t=>t.stop());await new Promise(ok=>document.addEventListener('visibilitychange',ok,{once:true}));return ich===lauf?kamera(wunsch):false} // App gewechselt, während gefragt wurde: erst beim Zurückkommen an
  strom=s;wache.an(s);const t=s.getVideoTracks()[0];t.onended=()=>{stopp();V.beiEnde?.()};const f=t.getSettings?.().facingMode;if(f)V.seite=f;V.geraet=t.getSettings?.().deviceId;
  video=document.getElementById('kamera');video.srcObject=s;await spielAb(video,()=>ich===lauf);if(ich!==lauf)return false;neu();V.an=true;return true}
/* App gewechselt: Die Kamera geht wirklich aus, die Leute und ihre Plätze bleiben gemerkt. weiter() holt sie wieder */
let ruht=false,ruhNr=0;function ruh(){if(!V.an)return;ruht=true;ruhNr++;strom?.getTracks().forEach(t=>{t.onended=null;t.stop()});strom=null;if(video)video.srcObject=null}
async function weiter(){if(!ruht)return false;ruht=false;const ich=lauf,nr=ruhNr,alt=()=>ich!==lauf||nr!==ruhNr,s=await navigator.mediaDevices.getUserMedia({audio:false,video:{...(V.geraet?{deviceId:{ideal:V.geraet}}:{facingMode:{ideal:V.seite}}),width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}}});
  if(alt()){s.getTracks().forEach(t=>t.stop());return false}strom=s;wache.an(s);s.getVideoTracks()[0].onended=()=>{stopp();V.beiEnde?.()};video.srcObject=s;await spielAb(video,()=>!alt());if(alt())return false;letzte=-1;return true}
/* Vorne oder hinten. Webcams am Rechner kennen kein vorne und hinten, dort geht es reihum */
async function wechsel(){
  const l=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput');if(l.length<2)return'eine';
  const mitSeite=strom?.getVideoTracks()[0]?.getSettings?.().facingMode;
  if(mitSeite){V.seite=mitSeite==='user'?'environment':'user';return kamera()}
  const i=l.findIndex(d=>d.deviceId===V.geraet);return kamera({deviceId:{exact:l[(i+1)%l.length].deviceId}})}
function neu(){messe=false;plan=MAX;leute=[];V.P=[];V.fest=false;raus=[];raster=[];rast=0;V.durchgang=0;letzte=-1;V.dunkel=false;V.hell=255;V.reihen=null;rahmen=null}
/* ---------- Suchen ---------- */
function kacheln(W,H){ // viertelbreite Kacheln, halb überlappend, dazu große Quadrate für Leute, die nah sitzen
  const o=[],nimm=(q)=>{for(let y=0;;y+=q/2){const yy=Math.min(y,H-q);for(let x=0;;x+=q/2){const xx=Math.min(x,W-q);o.push([xx,yy,q]);if(xx>=W-q-1)break}if(yy>=H-q-1)break}};
  nimm(Math.max(W,H)/4);const klein=o.splice(0),mitte=H/2;klein.sort((a,b)=>Math.abs(a[1]+a[2]/2-mitte)-Math.abs(b[1]+b[2]/2-mitte)||a[0]-b[0]);nimm(Math.min(W,H));return klein.concat(o)}
function schneide(g,x,y,q,zx,zy,z){const c=rahmen.canvas;g.fillStyle='#777';g.fillRect(zx,zy,z,z);const a=Math.max(0,x),b=Math.max(0,y),e=Math.min(c.width,x+q),f=Math.min(c.height,y+q);if(e>a&&f>b)g.drawImage(c,a,b,e-a,f-b,zx+(a-x)/q*z,zy+(b-y)/q*z,(e-a)/q*z,(f-b)/q*z)}
function lies(r,x0,y0,q){ // Punkte im Ausschnitt -> Ort im Kamerabild und Mienenwerte
  const[n,l,re,aL,aR,oben,kinn]=r.p,w=Object.fromEntries(r.b),br=re[0]-l[0]||.01,hoch=Math.hypot(oben[0]-kinn[0],oben[1]-kinn[1]);
  const dreh=(n[0]-(l[0]+re[0])/2)/Math.abs(br),neig=Math.atan2(aR[1]-aL[1],aR[0]-aL[0]);
  return{m:MERK.map(k=>k.reduce((s,a)=>s+(w[a]||0),0)/k.length),lidL:w.eyeBlinkLeft||0,lidR:w.eyeBlinkRight||0,kopf:-(dreh*1.5+neig*.9),x:x0+(l[0]+re[0])/2*q,y:y0+(oben[1]+kinn[1])/2*q,g:Math.max(Math.abs(br),hoch*.78)*q}}
function fund(f,durch){ // ein Gesicht aus einer Suchkachel
  if(f.g<12||raus.some(r=>fern(r,f)<r.g*.9))return;
  const bek=leute.find(p=>fern(p,f)<Math.max(p.g,f.g)*.7);
  if(V.fest){if(bek&&bek.weg<.5)return;const l=leute.filter(p=>p.weg>=.4&&f.g>p.g*.5&&f.g<p.g*2&&(fern(p.heim,f)<p.g*3||p.weg>1.2)).sort((a,b)=>fern(a.heim,f)-fern(b.heim,f));if(l[0]){const p=l[0];p.x=f.x;p.y=f.y;p.neuDa=true}return}
  if(bek){bek.durch.add(durch);if(bek.weg>.3){bek.x=f.x;bek.y=f.y;bek.g=f.g}return}
  if(leute.length>=MAX){const k=leute.reduce((a,b)=>b.g<a.g?b:a);if(k.g>=f.g*.8)return;leute.splice(leute.indexOf(k),1)}
  const platz=[0,1,2,3,4,5,6,7].find(i=>!leute.some(p=>p.platz===i));
  leute.push({nr:++nr,platz,x:f.x,y:f.y,g:f.g,weg:0,seit:uhr,durch:new Set([durch]),mal:0,F:leer(),ruhe:null,kopf:0,lid:.1,muster:{...STD},proben:null,heim:{x:f.x,y:f.y}})}
/* Bestätigt ist, wer in zwei Durchgängen gefunden oder nach dem ersten Fund dreimal verfolgt wurde. Die Größe muss zu den anderen passen */
function pruefe(){
  leute=leute.filter(p=>p.weg<(p.mal>2?2.5:1.6));const gut=leute.filter(p=>p.mal&&(p.durch.size>1||p.mal>2)),g=gut.length?med(gut.map(p=>p.g)):0;
  const l=gut.filter(p=>p.g>g*.4&&p.g<g*2.6);V.P=ordne(l)}
/* Spiegelbildlich: Wer vor dem Gerät links sitzt, bekommt links ein Kissen. Zwei Reihen nur, wenn wirklich jemand davor sitzt */
function ordne(l){
  const x=(a,b)=>b.x-a.x;V.reihen=null;if(l.length<5)return l.sort(x);
  const y=l.slice().sort((a,b)=>a.y-b.y),g=med(l.map(p=>p.g));let wo=0,luecke=0;for(let i=1;i<y.length;i++){const d=y[i].y-y[i-1].y;if(d>luecke){luecke=d;wo=i}}
  if(luecke>g*.95&&wo<=6&&y.length-wo<=6){V.reihen=[wo,y.length-wo];return[...y.slice(0,wo).sort(x),...y.slice(wo).sort(x)]}return l.sort(x)}
function lassWeg(i){const p=V.P[i];if(!p||V.fest)return;raus.push({x:p.x,y:p.y,g:p.g});leute=leute.filter(q=>q!==p);pruefe()}
/* ---------- Mienen ---------- */
function werte(p,r){
  const f=leer(),ruhe=p.ruhe||MERK.map(()=>0),d=r.m.map((v,i)=>v-ruhe[i]);
  for(const k of M){const t=p.muster[k];f[k]=kl(dot(d,t)/dot(t,t)*1.2,0,1.3)};
  const best=M.reduce((a,b)=>f[b]>f[a]?b:a);for(const k of M)if(k!==best)f[k]*=.6;
  f.mund=kl(d[3]/.4);f.lidL=kl((r.lidL-p.lid)/.5);f.lidR=kl((r.lidR-p.lid)/.5);f.steer=kl((r.kopf-p.kopf)/.24,-1,1);return f}
function gesehen(p,r){
  p.x=r.x;p.y=r.y;p.g+=(r.g-p.g)*.2;p.weg=0;p.neuDa=false;p.mal++;p.heim.x+=(r.x-p.heim.x)*.1;p.heim.y+=(r.y-p.heim.y)*.1;p.roh=r;p.proben?.push(r);
  const z=werte(p,r);for(const k in p.F)p.F[k]+=(z[k]-p.F[k])*(k.startsWith('lid')?.9:.75);if(V.fest)V.beiWerten?.(V.P.indexOf(p),p.F)}
/* ---------- Verfolgen ---------- */
function baueMosaik(){
  const l=leute,sp=l.reduce((a,p)=>Math.max(a,p.platz),0)<4?2:3,z=sp*S;if(!mosaik||mosaik.canvas.width!==z)mosaik=flaeche(z,z);mosaik.fillStyle='#777';mosaik.fillRect(0,0,z,z);
  const orte=l.map(p=>{const q=p.g*FAKTOR,x=p.x-q/2,y=p.y-q/2,zx=p.platz%sp*S,zy=(p.platz/sp|0)*S;schneide(mosaik,x,y,q,zx,zy,S);
    mosaik.fillStyle='#777';for(const n of l){if(n===p||n.weg>.5)continue;const k=n.g*1.15,a=Math.max(0,(n.x-k/2-x)/q),b=Math.max(0,(n.y-k*.65-y)/q),e=Math.min(1,(n.x+k/2-x)/q),f=Math.min(1,(n.y+k*.65-y)/q);if(e>a&&f>b&&Math.abs(n.x-p.x)+Math.abs(n.y-p.y)>p.g*.9){const li=n.x>p.x?Math.max(a,.72):a,re=n.x>p.x?e:Math.min(e,.28);if(re>li)mosaik.fillRect(zx+li*S,zy+b*S,(re-li)*S,(f-b)*S)}} // Nachbarn abdecken
    return{p,x,y,q}});return{sp,z,orte}}
function verfolgt(erg,{sp,orte}){
  const neu=[];for(const r of erg){const cx=(r.p[1][0]+r.p[2][0])/2*sp,cy=(r.p[5][1]+r.p[6][1])/2*sp,o=orte.find(o=>o.p.platz===(cy|0)*sp+(cx|0));if(!o||!leute.includes(o.p))continue;
    const sx=o.p.platz%sp,sy=o.p.platz/sp|0,f=lies({b:r.b,p:r.p.map(([x,y])=>[x*sp-sx,y*sp-sy])},o.x,o.y,o.q),ab=Math.hypot(cx-sx-.5,cy-sy-.5);
    if(f.g<o.p.g*.45||f.g>o.p.g*2.2)continue;const alt=neu.find(n=>n.p===o.p);if(alt){if(ab<alt.ab){alt.f=f;alt.ab=ab}}else neu.push({p:o.p,f,ab})}
  // Zwei Ausschnitte auf demselben Gesicht: Es bleibt bei dem, der es schon hatte
  neu.sort((a,b)=>a.p.weg-b.p.weg||a.ab-b.ab);const da=[];for(const n of neu){if(da.some(d=>fern(d.f,n.f)<Math.max(d.f.g,n.f.g)*.6)){if(!V.fest)leute=leute.filter(p=>p!==n.p);else n.p.weg=Math.max(n.p.weg,.5);continue}da.push(n);gesehen(n.p,n.f)}}
/* ---------- Takt ---------- */
function helligkeit(d){let s=0,n=0;for(let i=0;i<d.length;i+=4*97){s+=d[i]*.3+d[i+1]*.59+d[i+2]*.11;n++}const h=s/n;V.hell+=(h-V.hell)*(V.hell===255?1:.2);V.dunkel=V.hell<(V.dunkel?72:60)}
function bildHolen(){
  const W=video.videoWidth,H=video.videoHeight;if(!rahmen||rahmen.canvas.width!==W||rahmen.canvas.height!==H){rahmen=flaeche(W,H);raster=kacheln(W,H)}
  rahmen.globalAlpha=V.dunkel?.4:1;rahmen.drawImage(video,0,0);rahmen.globalAlpha=1} // bei wenig Licht gleitend rund 4 Bilder mitteln
function takt(dt){
  uhr+=dt;for(const p of leute)p.weg+=dt;if(V.an&&strom&&wache.schau(video,leute.some(p=>p.weg<.5))){stopp();return void V.beiEnde?.()}if(!fertig||!V.an||!video||video.readyState<2||!video.videoWidth)return;
  const frisch=video.currentTime!==letzte;if(!frisch)return;const jetzt=performance.now();if((busy||jetzt<naechste)&&!V.dunkel)return;letzte=video.currentTime;bildHolen();if(busy||jetzt<naechste)return;schritt(jetzt)}
async function schritt(t0){
  busy=true;const ich=lauf;try{
    if(plan){const n=zahl=plan;plan=null;await rechne({zahl:n});return}
    const fehlt=leute.filter(p=>p.weg>.4),suche=!leute.length||(V.fest?fehlt.length&&dran%2:!messe&&dran%2);dran++;
    if(suche){
      const l=[],g=raster;kachel??=flaeche(KACHEL,KACHEL);
      if(V.fest){const p=fehlt[lose++%fehlt.length],q=p.g*5,c=rahmen.canvas;l.push([kl(p.heim.x-q/2,0,Math.max(0,c.width-q)),kl(p.heim.y-q/2,0,Math.max(0,c.height-q)),q])}
      for(let i=V.fest?1:0;i<3;i++){l.push(g[rast]);if(++rast>=g.length){rast=0;V.durchgang++}}const durch=V.durchgang;
      const b=l.map(([x,y,q])=>{schneide(kachel,x,y,q,0,0,KACHEL);return kachel.getImageData(0,0,KACHEL,KACHEL)});if(!leute.length)helligkeit(b[0].data);
      const e=await rechne({such:b},arbeiter?b.map(i=>i.data.buffer):[]);if(ich!==lauf)return;
      for(const r of e.such){const[x,y,q]=l[r.k],f=lies(r,x,y,q),c=rahmen.canvas,h=f.g*.5;if(f.x-h<x&&x>1||f.x+h>x+q&&x+q<c.width-1||f.y-h<y&&y>1||f.y+h>y+q&&y+q<c.height-1)continue;fund(f,durch)}
    }else{
      const m=baueMosaik(),b=mosaik.getImageData(0,0,m.z,m.z);helligkeit(b.data);const e=await rechne({folge:b,fach:m.orte.map(o=>[o.p.platz%m.sp*S,(o.p.platz/m.sp|0)*S,S])},arbeiter?[b.data.buffer]:[]);if(ich!==lauf)return;
      V.licht=e.licht;verfolgt(e.folge,m);V.ms+=(e.ms-V.ms)*(V.ms?.2:1);const jetzt=performance.now();if(V.zuletzt)V.rate+=(1000/kl(jetzt-V.zuletzt,20,1500)-V.rate)*.2;V.zuletzt=jetzt}
    if(!V.fest)pruefe();V.pannen=0;
  }catch(e){V.fehler=String(e);V.pannen=(V.pannen||0)+1;
    /* Lädt der Worker, kann aber nicht rechnen, übernimmt die Seite selbst */
    if(V.pannen>2&&arbeiter&&ich===lauf){arbeiter.terminate();arbeiter=null;V.worker=false;V.pannen=0;plan=zahl;try{const r=VieleRechner();await r.lade(Lader,()=>{});rechner=r}catch(x){V.fehler=String(x)}}}finally{busy=false;const t=performance.now();naechste=arbeiter?(V.fest?t0+110:t):t+(t-t0)*.35}} // mehr als 9 Messungen je Sekunde bringen nichts, nur Wärme
/* ---------- Vorbereitung ---------- */
function festhalten(){leute=V.P.slice();V.fest=true;for(const p of leute){p.heim={x:p.x,y:p.y}}plan=leute.length;return leute.length}
const lg=v=>Math.sqrt(dot(v,v)),regung=i=>{const p=V.P[i];return p?.ruhe&&p.roh&&p.weg<.6?lg(p.roh.m.map((v,j)=>v-p.ruhe[j])):0};
/* Einmessen, jede Person für sich: zuerst ruhig, danach Mienen. Eine Miene zählt nur, wenn sie der verlangten am ähnlichsten ist */
const messen={start(i){messe=true;V.P[i].proben=[]},anzahl:i=>V.P[i].proben?.length||0,
  ende(was,i){const p=V.P[i],l=p.proben||[];p.proben=null;if(l.length<4)return false;
    if(was==='ruhig'){p.ruhe=MERK.map((_,k)=>med(l.map(r=>r.m[k])));p.kopf=med(l.map(r=>r.kopf));p.lid=med(l.map(r=>(r.lidL+r.lidR)/2));p.F=leer();return true}
    const d=l.map(r=>r.m.map((v,k)=>v-p.ruhe[k])).sort((a,b)=>lg(b)-lg(a)),m=mittel(d.slice(0,Math.max(3,d.length/3|0))),nah=q=>dot(m,STD[q])/((lg(m)||1)*lg(STD[q]));
    if(lg(m)<.09||M.some(q=>q!==was&&nah(q)>Math.max(.6,nah(was))))return false;p.muster[was]=m.map(v=>v*.85);return true},
  schluss(){messe=false;for(const p of V.P)p.proben=null;const da=V.P.filter(p=>p.ruhe);if(da.length)for(const p of V.P)p.ruhe??=mittel(da.map(q=>q.ruhe))}}; // wer fehlte, bekommt den Durchschnitt der anderen
/* Kleine Vorschau zum Ausrichten, gespiegelt, nur auf diesem Bildschirm */
function vorschau(g){const{width:w,height:h}=g.canvas;g.fillStyle='#08161c';g.fillRect(0,0,w,h);if(!V.an||!video?.videoWidth)return;const vw=video.videoWidth,vh=video.videoHeight,s=Math.min(w/vw,h/vh);
  g.save();g.translate(w/2+vw*s/2,h/2-vh*s/2);g.scale(-s,s);g.drawImage(video,0,0);g.restore();g.lineWidth=2;g.textAlign='center';g.textBaseline='middle';g.font="22px 'Jersey 15',monospace";
  V.P.forEach((p,i)=>{const x=w/2+vw*s/2-p.x*s,y=h/2-vh*s/2+p.y*s,r=Math.max(9,p.g*s*.8);g.strokeStyle='#9fd53a';g.strokeRect(x-r,y-r*1.2,r*2,r*2.4);g.fillStyle='#241333';g.fillRect(x-8,y+r*1.2,16,18);g.fillStyle='#fff3cf';g.fillText(i+1,x,y+r*1.2+10)})}
return{V,lade,kamera,wechsel,stopp,ruh,weiter,takt,festhalten,messen,vorschau,lassWeg,neu,werte,regung,leute:()=>leute};
})();
