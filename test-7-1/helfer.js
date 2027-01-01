/* Gesichtserkennung im Hintergrund, damit Bild und Musik auch auf schwächeren Handys nicht stocken.
   ort: wo das Gesicht zuletzt war, dem das Spiel gehört. Nur nach ihm richtet sich das Aufhellen.
   Dieselbe Datei läuft auf der Seite (Auftraggeber) und im Worker (Rechner). Geht das hier nicht, liefert lade() null, und die Seite rechnet selbst */
const HelferPunkte=[1,33,234,263,454,10,152];
/* Wer spielt hier? Das vertraute Gesicht behält das Spiel. Wer danebensitzt oder hinten durchläuft, übernimmt nie, auch nicht, wenn man kurz weg ist.
   Erst nach acht Sekunden ohne das vertraute darf jemand anderes auf den Platz. Am Anfang zählt das größte in der Mitte.
   Die Erkennung sucht weiter nur ein Gesicht, denn nur dann glättet sie, und mehr kostet Zeit. Darum deckt decke() ab, was sie nicht sehen soll:
   beim Start kurz das erste Gesicht, um zu sehen, ob noch ein größeres da ist, und später Fremde, solange das vertraute fehlt.
   l: Gesichter {x,y,g} von 0 bis 1, zurück kommt die Nummer oder -1 */
function Vertraut(){
  let ich=null,zeit=0,fremd=[],schau=0,nr=0,fehlt=false;const fern=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)/Math.max(a.g,b.g)+Math.abs(Math.log(a.g/b.g)),punkt=a=>a.g*(1-.6*Math.hypot(a.x-.5,a.y-.5));
  return{vergiss(){ich=null;fremd=[];schau=0},ort:()=>ich,
   decke(jetzt=performance.now()){const weg=jetzt-zeit;if(!ich||!schau&&(!fehlt||weg>=8000||++nr%12===0))return[];const breit=(f,platz)=>({...f,b:Math.min(f.g*.8,platz)});if(schau)return[breit(ich,1)];
     return fremd.map(f=>breit(f,Math.abs(f.y-ich.y)>(f.g+ich.g)*1.1?1:Math.abs(f.x-ich.x)-ich.g*.5)).filter(f=>f.b>f.g*.3)}, // der eigene Platz bleibt frei
   wahl(l,jetzt=performance.now()){
    if(ich&&schau){const b=l.find(a=>fern(a,ich)>.5);if(l.length&&(!b||l.length>1))schau=0;
      else{schau--;zeit=jetzt;if(!b)return-1;schau=0;const alt=ich,besser=punkt(b)>punkt(ich)*1.15;if(besser)ich={...b};fremd=[{...(besser?alt:b),t:jetzt}];fehlt=true;return besser?0:-1}}
    let w=-1,best=1e9,neu=false;const weg=jetzt-zeit;
    if(ich&&weg<8000)l.forEach((a,i)=>{const m=fern(a,ich),f=fremd.find(f=>fern(a,f)<Math.min(m,1.2));
      if(f){Object.assign(f,a,{t:jetzt});if(weg<(f.frist||8000))return}
      else if(m>1.2&&l.length<2&&weg<1000){fremd.push({...a,t:jetzt,frist:Math.abs(Math.log(a.g/ich.g))<.35?4000:8000});return} // kaum bin ich weg, ist woanders ein Gesicht: das war schon vorher da
      if(m<best&&(f||m<1.2+weg/2500)&&a.g>ich.g*.45){best=m;w=i}}) // wer länger weg war, darf weiter weg wieder auftauchen
    else{fremd=[];neu=true;l.forEach((a,i)=>{if(-punkt(a)<best){best=-punkt(a);w=i}})}
    if(w>=0){ich={...l[w]};zeit=jetzt;fremd=(l.length>1?l.filter((a,i)=>i!==w).map(a=>({...a,t:jetzt})):fremd).filter(f=>jetzt-f.t<30000&&fern(f,ich)>.5);if(neu&&l.length<2)schau=4}
    fehlt=w<0;return w}}}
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
      g.drawImage(video,0,0,b,c);g.fillStyle='#6b6560';for(const f of decke){const r=f.g*b;g.fillRect((f.x-f.b)*b,f.y*c-r,f.b*b*2,r*2)}const bild=g.getImageData(0,0,b,c);h.busy=true;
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
