/* Lebt die Kamera noch? Echte Bilder rauschen immer, zwei gleiche hintereinander gibt es nicht. Ein Anruf oder eine andere App schaltet die Spur stumm.
   schau() sagt einmal 'stumm' oder 'steht', sonst nichts. da: Ist gerade ein Gesicht zu sehen? Ohne Gesicht kann auch jemand die Linse zuhalten, das meldet das Spiel schon selbst */
function Bildwache(){let strom=null,stumm=0,gesagt=false,geguckt=0,gleich=0,alt='',g=null,frisch=0;return{
  an(s){strom=s;stumm=geguckt=frisch=0;gesagt=false;alt='';const t=s.getVideoTracks()[0];t.onmute=()=>{if(strom===s)stumm=performance.now()};t.onunmute=()=>{if(strom===s){stumm=0;gesagt=false}}},
  stumm:()=>stumm>0,lebt:()=>!stumm&&frisch>2,
  schau(video,da){const jetzt=performance.now();if(stumm)return!gesagt&&jetzt-stumm>1200&&(gesagt=true)?'stumm':'';
    if(jetzt-geguckt<450)return'';if(jetzt-geguckt>2500)gleich=jetzt;geguckt=jetzt;if(video.paused&&strom?.active)video.play().catch(()=>{});if(video.readyState<2)return'';
    if(!g){const c=document.createElement('canvas');c.width=24;c.height=18;g=c.getContext('2d',{willReadFrequently:true})}
    g.drawImage(video,0,0,24,18);const neu=g.getImageData(0,0,24,18).data.join();if(neu!==alt){alt=neu;gleich=jetzt;frisch++;return''}return da&&jetzt-gleich>2500?'steht':''}}}
/* Gesichtserkennung für mehrere Personen laden. Jede Datei muss ihrer Prüfsumme in echt.js entsprechen */
const Lader=(()=>{
const MERK=[['browDownLeft','browDownRight'],['browInnerUp'],['browOuterUpLeft','browOuterUpRight'],['jawOpen'],['mouthSmileLeft','mouthSmileRight'],['mouthFrownLeft','mouthFrownRight'],['mouthPressLeft','mouthPressRight'],['eyeSquintLeft','eyeSquintRight'],['mouthPucker'],['mouthShrugLower','mouthShrugUpper'],['noseSneerLeft','noseSneerRight']];
const STD={boese:[.45,-.05,-.05,0,0,.1,.12,.2,.05,.1,.02],freundlich:[0,0,0,.02,.7,0,0,.15,0,0,0],staunen:[0,.6,.5,.05,0,0,0,0,0,0,0]};

function crc(b){let c=-1;for(let i=0;i<b.length;i++){c^=b[i];for(let k=0;k<8;k++)c=c>>>1^(c&1?0xEDB88320:0)}return(c^-1)>>>0}
function packe(teile){const en=new TextEncoder(),out=[],zentral=[];let at=0;const w=b=>{out.push(b);at+=b.length};
  for(const[name,d]of teile){const n=en.encode(name),c=crc(d),fuell=(4-(at+30+n.length)%4)%4,start=at;
    const h=(sig,z)=>{const v=new DataView(new ArrayBuffer(z?46:30));let o=0;const s=x=>{v.setUint16(o,x,true);o+=2},l=x=>{v.setUint32(o,x,true);o+=4};l(sig);if(z)s(20);s(20);s(0);s(0);s(0);s(33);l(c);l(d.length);l(d.length);s(n.length);s(z?0:fuell);if(z){s(0);s(0);s(0);l(0);l(start)}return new Uint8Array(v.buffer)};
    w(h(0x04034b50,false));w(n);w(new Uint8Array(fuell));w(d);zentral.push(h(0x02014b50,true),n)}
  const z0=at;zentral.forEach(w);const v=new DataView(new ArrayBuffer(22));v.setUint32(0,0x06054b50,true);v.setUint16(8,teile.length,true);v.setUint16(10,teile.length,true);v.setUint32(12,at-z0,true);v.setUint32(16,z0,true);w(new Uint8Array(v.buffer));
  const o=new Uint8Array(at);let i=0;for(const b of out){o.set(b,i);i+=b.length}return o}
async function lade(gesichter,fort=()=>{},art='VIDEO'){
  let n=0;const mehr=()=>fort(Math.min(.95,++n/7));
  const skript=k=>k==='vision_bundle'&&window.Vision?(mehr(),Promise.resolve()):new Promise((ok,nein)=>{const s=document.createElement('script');s.src=`gesicht/${k}.js`;s.integrity=ECHT[`gesicht/${k}.js`];s.onload=()=>{mehr();ok()};s.onerror=()=>nein(Error('Laden: '+k));document.head.append(s)});
  const teil=async k=>{await skript(k);const t=atob(MODELL[k]),o=new Uint8Array(t.length);for(let i=0;i<t.length;i++)o[i]=t.charCodeAt(i);delete MODELL[k];return o};
  const datei=async k=>{const a=await fetch(k);if(!a.ok)throw Error('Laden: '+k);const b=new Uint8Array(await a.arrayBuffer());if(crypto.subtle&&'sha256-'+btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',b))))!==ECHT[k])throw Error('Nicht echt: '+k);mehr()};
  const[a,b,c,d]=await Promise.all([teil('face_detector'),teil('face_landmarks_detector'),teil('geometry_pipeline_metadata_landmarks'),teil('face_blendshapes'),skript('vision_bundle'),datei('gesicht/vision_wasm_internal.js'),datei('gesicht/vision_wasm_internal.wasm')]);
  const modell=packe([['face_detector.tflite',a],['face_landmarks_detector.tflite',b],['geometry_pipeline_metadata_landmarks.binarypb',c],['face_blendshapes.tflite',d]]),u=k=>new URL('gesicht/'+k,document.baseURI).href;
  const lm=await Vision.FaceLandmarker.createFromOptions({wasmLoaderPath:u('vision_wasm_internal.js'),wasmBinaryPath:u('vision_wasm_internal.wasm')},{baseOptions:{modelAssetBuffer:modell,delegate:'CPU'},runningMode:art,numFaces:gesichter,outputFaceBlendshapes:true});fort(1);return lm;
}
/* Restlicht: Ist das Gesicht sehr dunkel, wird das Bild nur für die Erkennung geglättet und aufgehellt. Ab DUNKEL aufwärts bleibt jeder Bildpunkt, wie er ist.
   Jedes Bild für sich, denn über mehrere Bilder gemittelt zieht es bei Bewegung nach.
   im: Bilddaten. orte: wo Gesichter sind, {x,y,g} von 0 bis 1. fach: nur dieses Stück [x,y,breit,hoch]. Gibt die Verstärkung zurück */
const DUNKEL=24;
function restlicht(im,orte=[],versuch=0,fach=[0,0,im.width,im.height]){
  const d=im.data,W=im.width,[x0,y0,b,h]=fach,L=i=>d[i]*.3+d[i+1]*.59+d[i+2]*.11;let m=255,R=2;
  if(orte.length)for(const f of orte){let s=0,n=0;const w=f.g*.38*b,k=f.g*.42*b;for(let y=Math.max(0,f.y*h-k|0);y<Math.min(h,f.y*h+k);y+=4)for(let x=Math.max(0,f.x*b-w|0);x<Math.min(b,f.x*b+w);x+=4){s+=L(((y0+y)*W+x0+x)*4);n++}if(n)m=Math.min(m,s/n);if(f.g*b<70)R=1} // das dunkelste Gesicht zählt, kleine vertragen weniger Glätten
  else{const H=new Uint32Array(256);let n=0,s=0;for(let y=2;y<h;y+=6)for(let x=2;x<b;x+=6){H[L(((y0+y)*W+x0+x)*4)|0]++;n++}m=0;for(const z=n*(versuch%6<3?.8:.45);m<255&&(s+=H[m])<z;m++);} // noch keines: abwechselnd nach hellen und mittleren Stellen richten, das hilft bei Gegenlicht
  if(m>=DUNKEL)return 1;const v=Math.min(9,105/Math.max(1,m)),T=new Uint8ClampedArray(256*16);for(let i=0;i<T.length;i++){const x=i/16*v;T[i]=x<170?x:170+85*(1-Math.exp((170-x)/85))}
  const z=new Uint16Array(b*h),q=2*R+1,f=16/q/q,S=new Uint32Array(b),P=(x,y)=>((y0+y)*W+x0+x)*4;
  for(let c=0;c<3;c++){
    for(let y=0,r=0;y<h;y++,r+=b){const o=P(0,y)+c;let s=d[o]*R;for(let x=0;x<=R;x++)s+=d[o+x*4];for(let x=0;x<b;x++){z[r+x]=s;s+=d[o+(x+R+1<b?x+R+1:b-1)*4]-d[o+(x>R?x-R:0)*4]}}
    for(let x=0;x<b;x++){S[x]=z[x]*R;for(let y=0;y<=R;y++)S[x]+=z[y*b+x]}
    for(let y=0;y<h;y++){const a=P(0,y)+c,u=(y+R+1<h?y+R+1:h-1)*b,o=(y>R?y-R:0)*b;for(let x=0;x<b;x++){d[a+x*4]=T[S[x]*f|0];S[x]+=z[u+x]-z[o+x]}}}
  return v}
return{MERK,STD,lade,restlicht};
})();
