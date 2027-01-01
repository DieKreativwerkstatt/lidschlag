/* Zwei Gesichter gleichzeitig. Wer links sitzt, ist der Fernseher, wer rechts sitzt, ist Mina. Gleiche Bausteine wie in „Volle Röhre“, nur für zwei Personen */
const Zwei=(()=>{
const M=['boese','freundlich','staunen'];
const{MERK,STD}=Lader;
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),kl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lg=v=>Math.sqrt(dot(v,v)),mittel=l=>l[0].map((_,i)=>l.reduce((s,r)=>s+r[i],0)/l.length);
const leer=()=>({boese:0,freundlich:0,staunen:0,mund:0,spuck:0,lidL:0,lidR:0,steer:0});
const person=()=>({F:leer(),da:false,weg:9,ort:null,roh:null,ruhe:null,kopf:0,lid:.1,muster:{...STD},proben:null});
const Z={modus:'tasten',P:[person(),person()],solo:false,bilder:0,ms:0,fehler:null};
let lm,hilf=null,video,strom,letzte=-1,naechste=0,runde=0,laedt=null;
function lies(b,p,breit,hoch){
  const w={};for(const c of b)w[c.categoryName]=c.score;const l=p[234],r=p[454],br=r.x-l.x||.01;
  const dreh=(p[1].x-(l.x+r.x)/2)/Math.abs(br),neig=Math.atan2((p[263].y-p[33].y)*hoch,(p[263].x-p[33].x)*breit);
  return{m:MERK.map(k=>k.reduce((s,n)=>s+(w[n]||0),0)/k.length),lidL:w.eyeBlinkLeft||0,lidR:w.eyeBlinkRight||0,kopf:-(dreh*1.5+neig*.9),nick:p[10]&&p[152]?(p[1].y-(p[10].y+p[152].y)/2)/(Math.abs(p[152].y-p[10].y)||.01):0,blickX:((w.eyeLookInLeft||0)+(w.eyeLookOutRight||0)-(w.eyeLookOutLeft||0)-(w.eyeLookInRight||0))/2,blickY:((w.eyeLookDownLeft||0)+(w.eyeLookDownRight||0)-(w.eyeLookUpLeft||0)-(w.eyeLookUpRight||0))/2,x:p[1].x,y:p[1].y,g:Math.abs(br)};
}
/* Wer ist wer? Jedes Gesicht gehört zu dem Platz, an dem es zuletzt war. Beim Start entscheidet die Seite. Das Kamerabild ist ungespiegelt: links vor dem Gerät ist im Bild rechts */
function ordne(g){
  const alt=Z.P.map(p=>p.weg<1?p.ort:null);g=g.slice().sort((a,b)=>b.x-a.x);
  if(!alt[0]&&!alt[1])return g.length>1?[g[0],g[1]]:g.length?(g[0].x>=.5?[g[0],null]:[null,g[0]]):[null,null];
  const ab=(a,o,i)=>!a?0:o?Math.hypot(a.x-o.x,a.y-o.y):Math.abs(a.x-(i?.25:.75));
  const wege=g.length>1?[[g[0],g[1]],[g[1],g[0]]]:g.length?[[g[0],null],[null,g[0]]]:[[null,null]];
  return wege.map(w=>[w,ab(w[0],alt[0],0)+ab(w[1],alt[1],1)]).sort((a,b)=>a[1]-b[1])[0][0];
}
/* Allein zählt nur ein Gesicht: das vertraute. Wer hinten durchs Bild läuft oder danebensitzt, stört nicht, siehe helfer.js */
const wache=Bildwache(),vertraut=Vertraut(),allein=g=>[g[vertraut.wahl(g)]||null,null];
function werte(p,r){
  const f=leer();if(!p.ruhe)return f;const d=r.m.map((v,i)=>v-p.ruhe[i]);
  for(const k of M){const t=p.muster[k];f[k]=kl(dot(d,t)/dot(t,t)*1.2,0,1.3)}
  // Es gilt immer nur die deutlichste Miene, so stören sich ähnliche nicht
  const best=M.reduce((a,b)=>f[b]>f[a]?b:a);for(const k of M)if(k!==best)f[k]*=.6;
  f.mund=kl((r.m[3]-p.ruhe[3])/.45);f.lidL=kl((r.lidL-p.lid)/.5);f.lidR=kl((r.lidR-p.lid)/.5);f.steer=kl((r.kopf-p.kopf)/.24,-1,1);return f;
}
function nimm(g,dt){ // g: gelesene Gesichter eines Bildes
  const wer=Z.solo?allein(g):ordne(g);Z.P.forEach((p,i)=>{const r=wer[i];if(!r)return;p.weg=0;p.da=true;p.ort={x:r.x,y:r.y,g:r.g};p.roh=r;p.proben?.push(r);
    const z=werte(p,r);for(const k in p.F)p.F[k]+=(z[k]-p.F[k])*(k.startsWith('lid')?.85:.5)});
}
const TASTE={boese:{boese:1},freundlich:{freundlich:1},staunen:{staunen:1},links:{steer:-1},rechts:{steer:1},zu:{lidL:1,lidR:1}};
const taste=[new Set,new Set];
function takt(dt,ki){ // ki: Person 1 spielt das Spiel selbst, dann hier nicht anfassen
  if(Z.modus!=='kamera'){Z.P.forEach((p,i)=>{p.da=true;if(i&&ki)return;const z=Object.assign(leer(),...[...taste[i]].map(k=>TASTE[k]));p.blink=(p.blink||i)+dt;const zu=p.blink>2.9?1:0;if(p.blink>3.02)p.blink=0;if(zu)z.lidL=z.lidR=1;for(const k in p.F)p.F[k]+=(z[k]-p.F[k])*Math.min(1,dt*(k.startsWith('lid')?40:14))});return}
  for(const p of Z.P){p.weg+=dt;if(p.weg>.7)p.da=false}
  if(strom&&video&&wache.schau(video,Z.P.some(p=>p.da))){stopp();return void Z.beiEnde?.()}
  const t0=performance.now();if(!video||hilf?.busy||!(lm||hilf)||video.readyState<2||video.currentTime===letzte||t0<naechste)return;letzte=video.currentTime;const aus=e=>nimm((e.faceBlendshapes||[]).map((b,i)=>lies(b.categories,e.faceLandmarks[i],video.videoWidth,video.videoHeight)));
  const gezaehlt=()=>{const t1=performance.now();Z.bilder++;Z.ms+=(t1-t0-Z.ms)*(Z.bilder<4?1:.1);return t1};
  if(hilf){const r=runde;naechste=t0+38;hilf.frage(video,...(Z.solo?[vertraut.ort()||undefined,vertraut.decke()]:[])).then(e=>{if(r===runde&&Z.modus==='kamera'){aus(e);gezaehlt()}}).catch(e=>{Z.fehler=String(e);if(hilf?.tot){hilf=null;laedt=null;lade().catch(()=>{})}});return} // fällt der Helfer aus, rechnet die Seite selbst weiter
  try{aus(lm.detectForVideo(video,t0))}catch(e){Z.fehler=String(e)}
  const t1=gezaehlt();naechste=t1+(t1-t0)*.3;
}
/* Einmessen, jede Person für sich. ruhig zuerst, danach Mienen */
const regung=i=>{const p=Z.P[i];return p.ruhe&&p.roh&&p.weg<.5?lg(p.roh.m.map((v,j)=>v-p.ruhe[j])):0};
const messen={start(i){Z.P.forEach((p,j)=>{if(i===undefined||i===j)p.proben=[]})},anzahl:()=>Z.P.map(p=>p.proben?.length||0),
 ende(was,nur){return Z.P.map((p,j)=>{if(nur!==undefined&&nur!==j)return false;const l=p.proben||[];p.proben=null;if(l.length<4)return false;
  if(was==='ruhig'){p.ruhe=mittel(l.map(r=>r.m));const s=l.map(r=>r.kopf).sort((a,b)=>a-b);p.kopf=s[s.length>>1];p.lid=l.map(r=>(r.lidL+r.lidR)/2).sort((a,b)=>a-b)[l.length>>1];return true}
  const d=l.map(r=>r.m.map((v,i)=>v-p.ruhe[i])).sort((a,b)=>lg(b)-lg(a)),m=mittel(d.slice(0,Math.max(3,d.length/3|0)));
  if(lg(m)<.09||M.some(q=>q!==was&&dot(m,STD[q])/(lg(m)*lg(STD[q]))>Math.max(.6,dot(m,STD[was])/(lg(m)*lg(STD[was])))))return false;p.muster[was]=m.map(v=>v*.85);return true})}};
let versucht=false;const lade=fort=>laedt??=(async()=>{if(!versucht){versucht=true;hilf=await Helfer.lade(2,fort)}if(!hilf)lm??=await Lader.lade(2,fort)})().catch(e=>{laedt=null;throw e});
/* Auf iPhones bricht das Abspielen manchmal ab, wenn kurz vorher noch ein anderes Bild lief: dann zweimal kurz warten und noch mal */
async function spielAb(v,gilt){for(let i=0;;i++)try{return await v.play()}catch(e){if(!gilt())return;if(i>1||e.name!=='AbortError')throw e;await new Promise(ok=>setTimeout(ok,250))}}
async function kamera(){
  if(!navigator.mediaDevices?.getUserMedia)throw Error('keine Kamera');
  stopp();const r=runde,s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}}});
  // Inzwischen abgebrochen oder neu gestartet? Dann geht ein spät eintreffendes Kamerabild sofort wieder aus
  if(r!==runde){s.getTracks().forEach(t=>t.stop());return false}
  if(document.hidden){s.getTracks().forEach(t=>t.stop());await new Promise(ok=>document.addEventListener('visibilitychange',ok,{once:true}));return r===runde?kamera():false} // App gewechselt, während gefragt wurde
  strom=s;wache.an(s);s.getVideoTracks()[0].onended=()=>{if(strom===s){stopp();Z.beiEnde?.()}};
  video=document.getElementById('kamera');video.srcObject=strom;await spielAb(video,()=>r===runde);if(r!==runde)return false;Z.modus='kamera';return true
}
function stopp(){runde++;strom?.getTracks().forEach(t=>{t.onended=null;t.stop()});strom=null;vertraut.vergiss();if(video)video.srcObject=null;Z.modus='tasten'}
return{Z,M,taste,helfer:()=>!!hilf,takt,nimm,ordne,lade,kamera,stopp,messen,lm:()=>lm,lies,regung};
})();
