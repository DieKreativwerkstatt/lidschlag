/* Gesichtserkennung im Hintergrund, damit Bild und Musik auch auf schwächeren Handys nicht stocken.
   ort: wo das Gesicht zuletzt war, dem das Spiel gehört. Nur nach ihm richtet sich das Aufhellen.
   Dieselbe Datei läuft auf der Seite (Auftraggeber) und im Worker (Rechner). Geht das hier nicht, liefert lade() null, und die Seite rechnet selbst */
const HelferPunkte=[1,33,234,263,454,10,152];
/* Wer spielt hier? Sind zwei im Bild, gilt das vertraute Gesicht. Wer danebensitzt oder hinten durchläuft, übernimmt nie, auch nicht, wenn man kurz weg ist.
   Erst nach acht Sekunden ohne das vertraute darf jemand anderes auf den Platz. Am Anfang zählt das größte in der Mitte.
   Fremde Gesichter deckt der Helfer vor dem Rechnen ab, dann kostet es nichts extra, wenn jemand danebensitzt. Alle 40 Bilder schaut er nach, ob sie noch da sind. l: Gesichter {x,y,g} von 0 bis 1, zurück kommt die Nummer oder -1 */
function Vertraut(){
  let ich=null,zeit=0,fremd=[],nr=0,offen=true;const fern=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)/Math.max(a.g,b.g)+Math.abs(Math.log(a.g/b.g));
  return{vergiss(){ich=null;fremd=[];nr=0},ort:()=>ich,
   decke(jetzt=performance.now()){offen=!ich||jetzt-zeit>=8000||++nr%40===0;return offen?[]:fremd.filter(f=>Math.abs(f.x-ich.x)>(f.g+ich.g)*.85)},
   wahl(l,jetzt=performance.now()){
    let w=-1,best=1e9;
    if(ich&&jetzt-zeit<8000){const spiel=.9+(jetzt-zeit)/2500; // wer kurz weg war, kann ein Stück weiter wieder auftauchen
      l.forEach((a,i)=>{const m=fern(a,ich),f=fremd.find(f=>fern(a,f)<Math.min(m,1.2));if(f){Object.assign(f,a);return}if(m<best&&m<spiel&&a.g>ich.g*.45){best=m;w=i}})}
    else{fremd=[];l.forEach((a,i)=>{const m=-a.g*(1-.6*Math.hypot(a.x-.5,a.y-.5));if(m<best){best=m;w=i}})}
    if(w>=0){ich={...l[w]};zeit=jetzt;if(offen||l.length>1){const neu=l.filter((a,i)=>i!==w&&fern(a,ich)>.5).map(a=>({...a,fehlt:0}));fremd=neu.concat(fremd.filter(f=>++f.fehlt<3&&fern(f,ich)>.5&&!neu.some(a=>fern(a,f)<1.2)))}}
    return w}}}
const Helfer=typeof document==='undefined'?null:(()=>{
const HIER=document.currentScript?.src;
async function lade(gesichter,fort=()=>{}){
  const skript=[...document.scripts].find(s=>/(^|\/)lader\.js/.test(s.getAttribute('src')||''));if(!HIER||!skript||!window.Worker||!window.OffscreenCanvas||Helfer.aus)return null;
  let w,uhr,antwort=null,tot=false;
  try{w=new Worker(HIER);await new Promise((ok,nein)=>{const warte=()=>{clearTimeout(uhr);uhr=setTimeout(()=>nein(Error('Worker schweigt')),90000)};warte();
      w.onerror=e=>{e.preventDefault?.();nein(Error('Worker: '+e.message))};
      w.onmessage=({data:d})=>{warte();if(d.fort!=null)fort(d.fort);else if(d.bereit)ok();else nein(Error(d.fehler))};
      w.postMessage({lade:[skript.src,skript.integrity],echt:ECHT,gesichter})})}
  catch(e){w?.terminate();Helfer.fehler=String(e);return null}finally{clearTimeout(uhr)}
  const ende=e=>{tot=true;w.terminate();antwort?.({fehler:String(e)})};
  w.onmessage=({data:d})=>antwort?.(d);w.onerror=e=>{e.preventDefault?.();ende('Worker: '+e.message)};
  let g,fehl=0;const h={busy:false,licht:1,get tot(){return tot},schluss:()=>ende('Ende'),
    /* Ein Kamerabild auswerten. Höchstens 640 Punkte breit, mehr braucht die Erkennung nicht */
    async frage(video,ort,decke=[]){const s=Math.min(1,640/Math.max(video.videoWidth,video.videoHeight)),b=Math.round(video.videoWidth*s),c=Math.round(video.videoHeight*s);
      if(!g||g.canvas.width!==b||g.canvas.height!==c){const l=document.createElement('canvas');l.width=b;l.height=c;g=l.getContext('2d',{willReadFrequently:true})}
      g.drawImage(video,0,0,b,c);g.fillStyle='#6b6560';for(const f of decke){const r=f.g*b;g.fillRect(f.x*b-r*.8,f.y*c-r,r*1.6,r*2)}const bild=g.getImageData(0,0,b,c);h.busy=true;
      try{const d=await new Promise((ok,nein)=>{if(tot)return nein(Error('Worker weg'));const z=setTimeout(()=>ende('Worker schweigt'),8000);antwort=d=>{clearTimeout(z);antwort=null;d.fehler?nein(Error(d.fehler)):ok(d)};w.postMessage({bild,ort},[bild.data.buffer])});
        h.licht=d.licht;fehl=0;return{faceLandmarks:d.l.map(p=>Object.fromEntries(p)),faceBlendshapes:d.b.map(categories=>({categories}))}}catch(e){if(++fehl>2&&!tot)ende('Worker rechnet nicht');throw e}finally{h.busy=false}}}; // manche Geräte laden im Worker alles, können dort aber nicht rechnen
  return h}
return{lade,aus:false,fehler:null}})();
if(typeof document==='undefined'){ // im Worker. Auch hier muss jede Datei ihrer Prüfsumme entsprechen
  let lm,zeit=0,kette=Promise.resolve(),L,orte=[],versuch=0;
  onmessage=e=>{const a=e.data;kette=kette.then(async()=>{try{
    if(a.bild){zeit=Math.max(zeit+1,performance.now());const licht=L.restlicht(a.bild,a.ort?orte.filter(o=>Math.hypot(o.x-a.ort.x,o.y-a.ort.y)<a.ort.g):orte,versuch++),r=lm.detectForVideo(a.bild,zeit);orte=r.faceLandmarks.map(l=>({x:l[1].x,y:l[1].y,g:Math.abs(l[454].x-l[234].x)}));return void postMessage({licht,l:r.faceLandmarks.map(l=>HelferPunkte.map(n=>[n,{x:l[n].x,y:l[n].y}])),b:r.faceLandmarks.map((_,i)=>(r.faceBlendshapes[i]?.categories||[]).map(({categoryName,score})=>({categoryName,score})))})}
    const hole=async(u,sri)=>{const r=await fetch(u);if(!r.ok)throw Error('Laden: '+u);const b=await r.arrayBuffer();if(sri&&'sha256-'+btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',b))))!==sri)throw Error('Nicht echt: '+u);return new TextDecoder().decode(b)};
    const seite={get Vision(){return self.Vision}},papier={baseURI:location.href,createElement:()=>({}),head:{append(s){hole(s.src,s.integrity).then(t=>{if(s.src.includes('vision_bundle'))(0,eval)(t);else new Function('window',t)(self);s.onload()}).catch(s.onerror)}}};
    L=new Function('document','window','ECHT',await hole(a.lade[0],a.lade[1])+';return Lader')(papier,seite,a.echt);
    lm=await L.lade(a.gesichter,k=>postMessage({fort:k}));postMessage({bereit:1})}catch(x){postMessage({fehler:String(x)})}})};
}
