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
return{MERK,STD,lade};
})();
