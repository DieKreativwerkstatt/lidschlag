/* Ton: eigener kleiner Synthesizer. Flächen, Bass, Arpeggio, Melodie, Glocken, Schlagzeug, Echo und Hall. */
const Musik=(()=>{
let ac,aus,mu,fx,muTor,fxTor,gl,echoF,hallF,art=3,syn,or,klang='synth',lautM=1,lautF=1,leiser=1,orLauf=null,echo,hall,noise,welle,spur=null,pos=0,due=0,an=true,druck=0,eile=1,wechsel=null,mi=null; // mi: Mienen für die freiwillige Zusatzstimme, sonst null
const hz=n=>440*2**((n-69)/12);
const NOTE={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11};
/* Melodie: "Note Länge", Länge in Sechzehnteln, | trennt Takte, - ist Pause */
const mel=s=>{const o={};let at=0;for(const m of s.split('|')){const k=m.trim().split(/\s+/);for(let i=0;i<k.length;i+=2){if(k[i]!=='-')o[at]=[NOTE[k[i].slice(0,-1)]+12*(+k[i].slice(-1)+1),+k[i+1]];at+=+k[i+1]}}return{o,n:at}};
const A={Dm:[38,0,3,7,14],Bb:[34,0,4,7,11],Gm:[31,0,3,7,14],A7:[33,0,5,7,10],F:[29,0,4,7,14],C:[36,0,4,7,14],Am:[33,0,3,7,10],Eb:[39,0,4,7,11],Bbm:[34,0,3,7,14],D:[38,0,4,7,14],G:[31,0,4,7,11],Bm:[35,0,3,7,10],A:[33,0,4,7,14]};
/* Das Blick-Motiv (A D E F, dann E C D) zieht sich durch alle Stücke */
const STUECK={
 titel:{bpm:74,ak:'Dm Dm Bb Bb Gm Gm A7 A7',flaeche:.12,bass:'lang',arp:.05,glocke:mel('A4 4 D5 4 E5 2 F5 6 | - 16 | E5 4 C5 4 D5 8 | - 16 | A#4 4 D5 4 F5 2 G5 6 | - 16 | E5 6 D5 2 C#5 8 | - 16')},
 weg:{bpm:88,ak:'Dm F C Gm Dm F Bb A7',flaeche:.09,bass:'puls',arp:.07,hut:1,lead:mel('- 16 | - 16 | - 16 | - 16 | A4 3 D5 3 E5 2 F5 8 | E5 3 C5 3 A4 2 C5 8 | D5 3 F5 3 G5 2 A5 8 | G5 4 E5 4 C#5 8')},
 kampf:{bpm:116,ak:'Dm Dm Eb Eb Dm Dm C A7',flaeche:.05,bass:'trieb',arp:.07,schlag:1,hut:1,lead:mel('A4 2 D5 2 E5 2 F5 4 E5 2 D5 4 | - 8 F5 2 E5 2 C5 2 D5 2 | A#4 2 D#5 2 F5 2 G5 6 F5 4 | - 8 G5 4 D#5 4 | A5 6 F5 2 E5 2 D5 6 | - 4 D5 2 E5 2 F5 4 A5 4 | G5 6 E5 2 C5 8 | C#5 4 E5 4 G5 4 A5 4')},
 knister:{bpm:148,ak:'Dm A7 Dm A7 Gm Dm A7 Dm',flaeche:.02,bass:'umpa',arp:0,schlag:.5,hut:1,quak:mel('D5 2 F5 2 A5 2 F5 2 D5 2 F5 2 A5 4 | C#5 2 E5 2 G5 2 E5 2 C#5 2 E5 2 G5 4 | D5 2 F5 2 A5 2 D6 2 A5 4 F5 4 | E5 2 G5 2 E5 2 C#5 2 A4 8 | G5 2 A#5 2 D6 2 A#5 2 G5 4 D5 4 | F5 2 A5 2 F5 2 D5 2 A4 4 D5 4 | E5 2 F5 2 E5 2 C#5 2 A4 2 A#4 2 C#5 4 | D5 4 A5 4 D5 8')},
 oma:{bpm:66,ak:'F Am Bb C F Am Gm C',flaeche:.09,bass:'lang',arp:0,glocke:mel('A5 4 C6 4 F5 8 | E5 4 G5 4 C5 8 | D5 4 F5 4 A5 4 A#5 4 | G5 12 E5 4 | A5 4 C6 4 F6 8 | E6 4 C6 4 A5 8 | A#5 4 A5 4 G5 4 D5 4 | C5 16')},
 auge:{bpm:126,ak:'Dm Dm Bbm Bbm Dm Dm Eb A7',flaeche:.08,bass:'trieb',arp:.08,schlag:1.2,hut:1,lead:mel('A4 4 D5 4 E5 4 F5 4 | F5 8 E5 4 C5 4 | A#4 4 C#5 4 F5 4 G#5 4 | G#5 8 F5 8 | A5 6 F5 2 D5 4 E5 4 | F5 8 D6 8 | D#6 6 A#5 2 G5 8 | A5 4 G5 4 E5 4 C#5 4')},
 stille:{bpm:60,ak:'Dm Dm Bb Bb',flaeche:.07,bass:'herz',arp:0},
 morgen:{bpm:80,ak:'D D G G Bm Bm A A',flaeche:.12,bass:'lang',arp:.06,hut:.5,glocke:mel('A4 4 D5 4 E5 2 F#5 6 | - 16 | E5 4 D5 4 B4 8 | - 16 | F#5 4 A5 4 B5 2 A5 6 | - 16 | E5 4 F#5 4 E5 8 | - 16'),lead:mel('- 16 | A5 8 F#5 8 | - 16 | G5 8 B5 8 | - 16 | D6 8 C#6 8 | - 16 | E5 4 A5 12')}};
function wecke(){
  try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch{}
  try{
    if(!ac){
      ac=new(window.AudioContext||window.webkitAudioContext)();ac.onstatechange=()=>wechsel?.();
      const k=ac.createDynamicsCompressor();k.threshold.value=-16;aus=ac.createGain();aus.gain.value=an?.9:0;aus.connect(k);k.connect(ac.destination);presse=k;
      muTor=ac.createGain();muTor.gain.value=(art&1)*lautM*leiser;muTor.connect(aus);fxTor=ac.createGain();fxTor.gain.value=(art>>1)*lautF;fxTor.connect(aus);
      mu=ac.createGain();mu.gain.value=0;syn=ac.createGain();mu.connect(syn);syn.connect(muTor);or=ac.createGain();or.connect(muTor);mische();fx=ac.createGain();fx.gain.value=.9;fx.connect(fxTor);gl=ac.createGain();gl.gain.value=.62;gl.connect(fxTor); // gl: der Gong, gehört zu den Geräuschen
      noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      echo=ac.createDelay(1.5);echo.delayTime.value=.38;const r=ac.createGain(),f=ac.createBiquadFilter();r.gain.value=.42;f.type='lowpass';f.frequency.value=2200;echo.connect(f);f.connect(r);r.connect(echo);f.connect(mu);
      echoF=ac.createDelay(1.5);echoF.delayTime.value=.38;const rF=ac.createGain();rF.gain.value=.42;echoF.connect(rF);rF.connect(echoF);rF.connect(gl);
      const ir=ac.createBuffer(2,ac.sampleRate*2.6,ac.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*(1-i/q.length)**2.6}
      hall=ac.createConvolver();hall.buffer=ir;const hg=ac.createGain();hg.gain.value=.5;hall.connect(hg);hg.connect(mu);
      hallF=ac.createConvolver();hallF.buffer=ir;const hF=ac.createGain();hF.gain.value=.5;hallF.connect(hF);hF.connect(gl);
      const c=new Float32Array(32),z=new Float32Array(32);for(let n=1;n<32;n++)c[n]=Math.sin(n*Math.PI*.25)/n;welle=ac.createPeriodicWave(c,z);
    }
    if(ac.state!=='running')ac.resume()?.catch(()=>{});
  }catch{}
}
/* Der Anfangswert steht vorab: Sonst rutscht ein einziger Abtastwert mit voller Lautstärke durch und knackt */
function huelle(t,d,v,ziel,at=.006){const a=ac.createGain();a.gain.value=.0001;a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(v,t+at);a.gain.setValueAtTime(v,Math.max(t+at,t+d*.55));a.gain.linearRampToValueAtTime(.0001,t+d);for(const z of ziel)a.connect(z);return a}
function stimme(t,d,f,typ,v,ziel,o={}){
  const s=ac.createOscillator();if(typ==='puls')s.setPeriodicWave(welle);else s.type=typ;s.frequency.setValueAtTime(f,t);if(o.det)s.detune.value=o.det;
  if(o.nach)s.frequency.exponentialRampToValueAtTime(o.nach,t+(o.in||d));
  let e=huelle(t,d,v,ziel,o.at);
  if(o.cut){const q=ac.createBiquadFilter();q.type='lowpass';q.Q.value=o.q||4;q.frequency.setValueAtTime(o.cut,t);q.frequency.exponentialRampToValueAtTime(o.cut2||o.cut*.3,t+(o.cutIn||d));q.connect(e);e=q}
  if(o.vib){const l=ac.createOscillator(),g=ac.createGain();l.frequency.value=5.2;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.vib,t+Math.min(.4,d));l.connect(g);g.connect(s.detune);l.start(t);l.stop(t+d+.05)}
  s.connect(e);s.start(t);s.stop(t+d+.05);return s;
}
function zisch(t,d,v,cut,typ='highpass',ziel=[mu]){const b=ac.createBufferSource(),q=ac.createBiquadFilter();b.buffer=noise;q.type=typ;q.frequency.value=cut;b.connect(q);q.connect(huelle(t,d,v,ziel,.002));b.start(t,Math.random()*.5);b.stop(t+d+.02)}
function glocke(t,f,v,ziel=[mu,echo,hall]){const a=ac.createOscillator(),m=ac.createOscillator(),g=ac.createGain(),e=ac.createGain();a.frequency.value=f;m.frequency.value=f*3.01;g.gain.setValueAtTime(f*1.6,t);g.gain.exponentialRampToValueAtTime(1,t+.9);e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(v,t+.004);e.gain.exponentialRampToValueAtTime(.0004,t+1.9);m.connect(g);g.connect(a.frequency);a.connect(e);for(const z of ziel)e.connect(z);for(const o of[a,m]){o.start(t);o.stop(t+2)}}
function schritt(s,t,p){
  const S=60/s.bpm/4/eile,ak=s.ak.split(' '),i=p%16,takt=(p/16|0)%ak.length,[root,...iv]=A[ak[takt]],lauf=p%(ak.length*16);
  if(i===0&&s.flaeche)for(const [k,n]of iv.entries())for(const d of[-9,8])stimme(t,S*17,hz(root+24+n%12+(k===3?12:0)),'sawtooth',s.flaeche*.42,[mu,hall],{det:d,at:S*4,cut:420+druck*900,cut2:900+druck*1400,q:1});
  const b=(n,l,v=.3,c=700)=>stimme(t,S*l,hz(root+n),'sawtooth',v,[mu],{cut:c,cut2:110,cutIn:S*l*.8,q:7});
  if(s.bass==='lang'){if(i===0)b(0,14,.26,380);if(i===12&&takt%2)b(7,4,.2,380)}
  if(s.bass==='puls'&&[0,3,6,10,12].includes(i))b(i===10?12:0,2.4,.26,620);
  if(s.bass==='trieb')b([0,0,12,0,0,7,0,12,0,0,12,0,7,0,10,12][i],1,.24,600+druck*1600+(i%4===0?500:0));
  if(s.bass==='umpa'){if(i%8===0)b(i?7:0,2.5,.34,800);if(i%8===4)for(const n of iv.slice(0,3))stimme(t,S*1.6,hz(root+24+n),'puls',.06,[mu,hall])}
  if(s.bass==='herz'&&(i===0||i===3||i===8||i===11))stimme(t,.22,72,'sine',i%8?.3:.5,[mu],{nach:36,in:.18});
  if(s.arp){const n=iv[[0,2,1,3,2,1,3,2][(p+(takt&1)*3)%8]]+(i%8>4?12:0);stimme(t,S*1.3,hz(root+36+n),'puls',s.arp*(i%4===0?1.2:.75)*(1+druck*.5),[mu,echo],{cut:900+800*Math.sin(p*.05)**2+druck*2200,cut2:500,q:5})}
  const spiel=(m,f)=>{const x=m?.o[lauf%m.n];if(x)f(x[0],x[1]*S)};
  spiel(s.glocke,(n)=>glocke(t,hz(n),.17));
  spiel(s.lead,(n,d)=>{for(const q of[-6,6])stimme(t,d*.96,hz(n),'sawtooth',.075,[mu,echo,hall],{det:q,vib:14,at:.03,cut:2600,cut2:1300,q:2})});
  spiel(s.quak,(n,d)=>stimme(t,d*.8,hz(n),'puls',.13,[mu,echo],{vib:20,cut:2500,cut2:1200,q:6}));
  if(s.schlag){if(i%8===0||(i===14&&takt%2))stimme(t,.24,160,'sine',.62*s.schlag,[mu],{nach:40,in:.12});if(i%8===4){zisch(t,.16,.24*s.schlag,1700,'highpass',[mu,hall]);stimme(t,.1,210,'triangle',.2,[mu],{nach:120})}}
  if(s.hut&&i%2===0)zisch(t,i%4===2?.07:.025,.055*s.hut,7500);
  if(mi){ // leise Zusatzstimme zum Gesicht, immer im laufenden Akkord. Ausgeschaltet bleibt alles, wie es war
    if(mi.boese>.5&&[0,3,8,11].includes(i))stimme(t,S*2.4,hz(root+12),'sawtooth',.12,[mu],{cut:520,cut2:110,q:9,det:-14});
    if(mi.freundlich>.5&&i%4===0)glocke(t,hz(root+48+iv[(p>>2)%3]),.075);
    if(mi.staunen>.5&&i%2===0)stimme(t,S*1.2,hz(root+60+iv[(p>>1)%4]),'puls',.04,[mu,echo],{cut:4200,q:2});
    if((mi.mund>.5||mi.spuck>.5)&&i%8===0)stimme(t,S*8,hz(root+36),'sawtooth',.06,[mu,hall],{cut:620,cut2:1050,q:8,vib:18,at:.08});
    if(mi.zu>.6&&i%8===0)stimme(t,S*7,hz(root+12),'sine',.17,[mu],{at:.12});
  }
}
/* Akustikfassung: ein eingespieltes Orchester (ton/*.mp3), lädt nur auf Wunsch. Es startet genau auf einem Schritt des Synthesizers und bleibt darum im Takt.
   Bis es geladen ist und bei stark beschleunigter Musik spielt der Synthesizer allein */
const TAKTE={titel:40,weg:48,kampf:64,knister:80,oma:36,auge:64,stille:32,morgen:44},orch=new Map(),holt=new Set(),gescheitert=new Map();
/* Lautheit angleichen, gemessen: SYNDB je Stück für den Synthesizer, ORDB je Abschnitt für das Orchester (gleich lange Abschnitte über die ganze Schleife), in Dezibel.
   Kämpfe bleiben etwas lauter, die Stille leiser, aber kein Wechsel springt mehr */
const SYNDB={titel:0,weg:.6,oma:.5,morgen:-.4,knister:-2.3,kampf:-1.8,auge:-3,stille:2};
const ORDB={titel:[15.5,15.1,6.7,4.3,3.2,2,-.9,-1.7,6.2,11.7],weg:[1.4,10.9,.3,6.9,1.4,2.3,4.2,-1.2,.2,-1.6,8.4,2.8],kampf:[14.1,1.7,.3,-1.3,3.3,8.7,-2.6,7],knister:[12,-1,-1.4,.6,8.3,1.8,-3.4,-.1,-3.8,6.2],oma:[16,16,7.2,6.7,1,.1,1.3,.3,9.1],auge:[8.3,1.6,.3,3.6,3.1,-2.2,-3,5.1],stille:[13.9,12.5,5.6,2.3,1.1,-1.3,7.3,10.4],morgen:[11.6,6.5,5.7,3.5,3,0,-.6,-.9,-2.6,5.2,10.3]};
const orPegel=p=>{const b=ORDB[spur],T=TAKTE[spur];return 10**(b[(p/16|0)%T*b.length/T|0]/20)};
const mische=()=>{if(!ac)return;const t=ac.currentTime;syn.gain.setTargetAtTime(klang==='beides'?.8:1,t,.1);or.gain.setTargetAtTime(klang==='beides'?.8:1,t,.1)};
async function hole(n){
  if(orch.has(n)||holt.has(n)||performance.now()-(gescheitert.get(n)??-1e9)<20000)return;holt.add(n);
  try{const u=`ton/${n}.mp3`,a=await fetch(u);if(!a.ok)throw Error(u+' '+a.status);const b=await a.arrayBuffer();
    if(window.crypto?.subtle&&'sha256-'+btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',b))))!==ECHT[u])throw Error('Nicht echt: '+u);
    const p=await new Promise((ok,nein)=>{const v=ac.decodeAudioData(b,ok,nein);v?.catch?.(nein)}),d=p.getChannelData(0);
    let m=0;for(let i=0,e=p.sampleRate*.095;i<e;i++)if(Math.abs(d[i])>Math.abs(d[m]))m=i; // die Marke liegt 70 ms vor dem ersten Ton
    if(TAKTE[n]&&p.numberOfChannels>1){const r=p.getChannelData(1);for(let i=Math.ceil(p.sampleRate*.095);i<r.length;i++)r[i]=-r[i]} // Beim Einspielen wurde der rechte Kanal verpolt: Über einen einzelnen Lautsprecher löschten sich links und rechts fast aus. Erst nach der Marke drehen, sie steht auf beiden Seiten richtig. Der Abspann ist in Ordnung
    orch.set(n,{p,ab:m/p.sampleRate+.07});while(orch.size>2)orch.delete(orch.keys().next().value)
  }catch(e){console.error(e);gescheitert.set(n,performance.now())}finally{holt.delete(n)}
}
function orStopp(){if(!orLauf)return;const{q,g}=orLauf,t=ac.currentTime;orLauf=null;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.05);try{q.stop(t+.35)}catch{}}
function orTakt(s){ // vor jedem Schritt: starten, Tempo nachziehen oder anhalten
  if(klang==='synth'||eile>1.4||eile!==1&&klang==='beides')return orStopp();
  const S=60/s.bpm/4,lang=TAKTE[spur]*16*S;
  if(!orLauf){const o=orch.get(spur);if(!o){hole(spur);return}orch.delete(spur);orch.set(spur,o);
    const q=ac.createBufferSource(),g=ac.createGain(),l=ac.createGain(),v=orPegel(pos);l.gain.value=v;g.gain.value=0;q.buffer=o.p;q.loop=true;q.loopStart=o.ab;q.loopEnd=o.ab+lang;q.playbackRate.value=eile;g.gain.setValueAtTime(0,due);g.gain.linearRampToValueAtTime(1,due+.04);q.connect(l);l.connect(g);g.connect(or);q.start(due,o.ab+pos*S%lang);orLauf={q,g,eile,l,v}}
  else if(orLauf.eile!==eile){orLauf.q.playbackRate.setValueAtTime(eile,due);orLauf.eile=eile}
  if(pos%16===0){const v=Math.min(orPegel(pos),orPegel(pos+16));if(v!==orLauf.v){orLauf.l.gain.setValueAtTime(orLauf.v,due);orLauf.l.gain.linearRampToValueAtTime(v,due+14*S/eile);orLauf.v=v}} // über einen Takt: leiser vor der lauten Stelle, lauter erst nach der leisen
}
/* Ein eingespieltes Stück genau einmal, ohne Takt und Schleife: der Abspann. ab ist die Startsekunde */
let einzeln=null;
function einmalAus(){if(!einzeln)return;const{q,g}=einzeln,t=ac.currentTime;einzeln=null;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.08);try{q.stop(t+.5)}catch{}}
async function einmal(n,ab=0){
  if(!ac||ac.state!=='running')return false;if(!orch.has(n))await hole(n);const o=orch.get(n);if(!o)return false;if(ab>=o.p.duration)return true;
  einmalAus();const q=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+.04;q.buffer=o.p;g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+(ab?.25:.02));q.connect(g);g.connect(or);q.start(t,ab);einzeln={q,g};return true}
const stelle=()=>{if(klang==='synth'||!TAKTE[spur])return pos;const p=pos%(TAKTE[spur]*16);return spur==='morgen'&&p>=64?p-64:p}; // gleiche Reihenfolge der Akkorde wie das Orchester
setInterval(()=>{
  if(!ac||ac.state!=='running')return;const t=ac.currentTime;
  if(!spur||document.hidden){mu.gain.setTargetAtTime(0,t,.05);due=0;orStopp();return}
  if(due<t){due=t+.08;orStopp();mu.gain.setTargetAtTime(.62*10**((SYNDB[spur]||0)/20),t,.25)}
  const s=STUECK[spur];while(due<t+.22){orTakt(s);schritt(klang==='akustik'&&orLauf?{bpm:s.bpm,ak:s.ak}:s,due,stelle());pos++;due+=60/s.bpm/4/eile}
},35);
const F=(f1,f2,d,typ='triangle',v=.16,w=0)=>{if(!ac)return;const t=ac.currentTime+.01+w;stimme(t,d,f1,typ,v,[fx],{nach:f2})};
const lauf=(n,d,typ='puls',v=.1)=>n.forEach((k,i)=>F(hz(k),hz(k),d*1.7,typ,v,i*d));
let presse;
return{wecke,einmal,einmalAus,hole:n=>ac?hole(n):Promise.resolve(),/* Für den Film am Ende: derselbe Ton noch einmal als Strom */mitschnitt(){if(!presse||!ac.createMediaStreamDestination)return null;const d=ac.createMediaStreamDestination();presse.connect(d);return{strom:d.stream,weg(){try{presse.disconnect(d)}catch{}}}},laeuft:()=>ac?.state==='running',beiWechsel:f=>wechsel=f,spur:()=>spur,druck:v=>v===undefined?druck:druck=v,eile:v=>eile=v,mimik:v=>mi=v,
 /* Sekunden bis zum ersten Viertelschlag, der frühestens in min Sekunden kommt */
 schlag(min){if(!ac||ac.state!=='running'||!spur||!due)return null;const st=60/STUECK[spur].bpm/4/eile;let p=Math.ceil(pos/4)*4,t=due+(p-pos)*st-ac.currentTime;while(t-4*st>=min)t-=4*st;while(t<min)t+=4*st;return t},/* 0 aus, 1 nur Musik, 2 nur Geräusche, 3 beides */
 ton:v=>{art=v;an=v>0;if(!ac)return;const t=ac.currentTime;aus.gain.setTargetAtTime(an?.9:0,t,.05);if(an){muTor.gain.setTargetAtTime((v&1)*lautM*leiser,t,.05);fxTor.gain.setTargetAtTime((v>>1)*lautF,t,.05)}},
 /* Fassung der Musik: 'synth', 'beides' oder 'akustik'. Lautstärken von 0 bis 1 */
 klang(v){if(v&&v!==klang){klang=v;mische()}return klang},laut(m,f){lautM=m*m;lautF=f*f;if(ac){const t=ac.currentTime;muTor.gain.setTargetAtTime((art&1)*lautM*leiser,t,.05);fxTor.gain.setTargetAtTime((art>>1)*lautF,t,.05)}},orchester:()=>!!orLauf,
 /* Für asmr.js: Musik dämpfen, ohne die Regler anzufassen, und der Anschluss hinter dem Geräuschregler */
 leiser(v){leiser=v;if(ac)muTor.gain.setTargetAtTime((art&1)*lautM*leiser,ac.currentTime,.15)},anschluss:()=>ac&&{ac,ziel:fxTor},
 spiele(n){if(n===spur)return;if(ac)orStopp();spur=n;pos=klang!=='synth'&&['kampf','auge','knister'].includes(n)?128:0;druck=0;eile=1; // mit Orchester beginnen Kämpfe gleich beim kräftigen Teil
 if(ac&&STUECK[n]){echo.delayTime.value=60/STUECK[n].bpm*.75;mu.gain.setTargetAtTime(0,ac.currentTime,.08);due=0}},
 fx:{spuck:()=>{F(700,180,.12,'triangle',.2);if(ac)zisch(ac.currentTime+.01,.09,.3,2600,'bandpass',[fx])},platsch:()=>{F(300,70,.16,'triangle',.25);if(ac)zisch(ac.currentTime+.01,.14,.3,900,'lowpass',[fx])},konter:()=>{F(180,1300,.16,'sawtooth',.1);if(ac)zisch(ac.currentTime+.01,.12,.2,2500,'highpass',[fx])},stufe:i=>lauf(i>2?[74,81,86,93]:[69,74,81],.06,'puls',.14),perfekt:k=>{const n=74+[0,3,5,7,10,12,15,17][Math.min(7,k)];lauf([n,n+12],.05,'puls',.13);if(ac)zisch(ac.currentTime+.01,.14,.2,1200,'highpass',[fx])},gut:()=>lauf([69],.08,'puls',.1),tick:k=>F(420+k*500,420+k*500,.04,'square',.06),rang:i=>lauf([[62,65,69],[62,65,69,74],[62,69,74,77],[62,69,74,77,81],[62,69,74,77,81,86]][i],.1,'puls',.13),note:i=>{if(ac)glocke(ac.currentTime+.01,hz([69,72,74,77,81][i%5]),.35,[gl,echoF,hallF])},tipp:h=>F(300+h*9,260+h*9,.03,'square',.044),weiter:()=>F(520,780,.07,'triangle',.12),ansage:()=>lauf([62,69],.09),treffer:()=>{lauf([62,69,74,81],.055,'puls',.12);if(ac)zisch(ac.currentTime+.01,.2,.18,900,'highpass',[fx])},
  autsch:()=>{F(220,55,.32,'sawtooth',.2);if(ac)zisch(ac.currentTime+.01,.25,.22,600,'bandpass',[fx])},klick:()=>F(900,500,.05,'square',.07),sieg:()=>lauf([62,65,69,74,77,81],.09,'puls',.12),gong:()=>{if(ac){const z=[gl,echoF,hallF];glocke(ac.currentTime+.01,hz(74),.4,z);glocke(ac.currentTime+.2,hz(81),.3,z)}},
  aus:()=>F(900,30,.7,'sawtooth',.16),an:()=>{F(40,1400,.5,'sawtooth',.09);if(ac)zisch(ac.currentTime,.5,.12,3000,'highpass',[fx])},faden:()=>lauf([69,74,76],.12,'triangle',.14),rad:()=>{if(ac){zisch(ac.currentTime+.01,.11,.16,420,'lowpass',[fx]);F(74,58,.09,'triangle',.1)}},pfote:()=>{F(170,110,.04,'sine',.07);F(160,100,.04,'sine',.05,.13)},laden:k=>F(180+k*500,190+k*520,.09,'triangle',.07),knurr:()=>{F(90,60,.5,'sawtooth',.22);F(97,58,.5,'square',.08)}}};
})();
