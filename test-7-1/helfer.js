/* Gesichtserkennung im Hintergrund, damit Bild und Musik auch auf schwächeren Handys nicht stocken.
   Dieselbe Datei läuft auf der Seite (Auftraggeber) und im Worker (Rechner). Geht das hier nicht, liefert lade() null, und die Seite rechnet selbst */
const HelferPunkte=[1,33,234,263,454,10,152];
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
    async frage(video){const s=Math.min(1,640/Math.max(video.videoWidth,video.videoHeight)),b=Math.round(video.videoWidth*s),c=Math.round(video.videoHeight*s);
      if(!g||g.canvas.width!==b||g.canvas.height!==c){const l=document.createElement('canvas');l.width=b;l.height=c;g=l.getContext('2d',{willReadFrequently:true})}
      g.drawImage(video,0,0,b,c);const bild=g.getImageData(0,0,b,c);h.busy=true;
      try{const d=await new Promise((ok,nein)=>{if(tot)return nein(Error('Worker weg'));const z=setTimeout(()=>ende('Worker schweigt'),8000);antwort=d=>{clearTimeout(z);antwort=null;d.fehler?nein(Error(d.fehler)):ok(d)};w.postMessage({bild},[bild.data.buffer])});
        h.licht=d.licht;fehl=0;return{faceLandmarks:d.l.map(p=>Object.fromEntries(p)),faceBlendshapes:d.b.map(categories=>({categories}))}}catch(e){if(++fehl>2&&!tot)ende('Worker rechnet nicht');throw e}finally{h.busy=false}}}; // manche Geräte laden im Worker alles, können dort aber nicht rechnen
  return h}
return{lade,aus:false,fehler:null}})();
if(typeof document==='undefined'){ // im Worker. Auch hier muss jede Datei ihrer Prüfsumme entsprechen
  let lm,zeit=0,kette=Promise.resolve(),L,orte=[],versuch=0;
  onmessage=e=>{const a=e.data;kette=kette.then(async()=>{try{
    if(a.bild){zeit=Math.max(zeit+1,performance.now());const licht=L.restlicht(a.bild,orte,versuch++),r=lm.detectForVideo(a.bild,zeit);orte=r.faceLandmarks.map(l=>({x:l[1].x,y:l[1].y,g:Math.abs(l[454].x-l[234].x)}));return void postMessage({licht,l:r.faceLandmarks.map(l=>HelferPunkte.map(n=>[n,{x:l[n].x,y:l[n].y}])),b:r.faceLandmarks.map((_,i)=>(r.faceBlendshapes[i]?.categories||[]).map(({categoryName,score})=>({categoryName,score})))})}
    const hole=async(u,sri)=>{const r=await fetch(u);if(!r.ok)throw Error('Laden: '+u);const b=await r.arrayBuffer();if(sri&&'sha256-'+btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',b))))!==sri)throw Error('Nicht echt: '+u);return new TextDecoder().decode(b)};
    const seite={get Vision(){return self.Vision}},papier={baseURI:location.href,createElement:()=>({}),head:{append(s){hole(s.src,s.integrity).then(t=>{if(s.src.includes('vision_bundle'))(0,eval)(t);else new Function('window',t)(self);s.onload()}).catch(s.onerror)}}};
    L=new Function('document','window','ECHT',await hole(a.lade[0],a.lade[1])+';return Lader')(papier,seite,a.echt);
    lm=await L.lade(a.gesichter,k=>postMessage({fort:k}));postMessage({bereit:1})}catch(x){postMessage({fehler:String(x)})}})};
}
