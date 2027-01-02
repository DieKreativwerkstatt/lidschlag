/* Fahrtmusik für die Linie 9. Je Haltestelle ein Stück aus dem Spiel, gewechselt wird immer auf einem Taktanfang.
   Die Stücke selbst bleiben unberührt: Hier stehen nur Tempo, Akkorde und ein Ausgleich der Lautheit je Abschnitt.
   Fahrt.start()      erst beim ersten Tippen, darf bei jedem Tippen wieder kommen
   Fahrt.halt(i)      0 Einsteigen, 1 Bus, 2 Vier Fenster, 3 Zelt, 4 Ohne Laternen, 5 Ofenrohr, 6 Zu Besuch, 7 Ufer, 8 Endstation, 9 Stadt von oben
   Fahrt.nurMusik(an) ohne Fahrgeräusche, die Stücke der Reihe nach, egal wo man ist. Der Abspann kommt an der Endstation und danach in die Reihe
   Fahrt.ton(an)      an oder aus. Ohne Angabe schalten beide um, zurück kommt der neue Stand
   Fahrt.klang(was)   'halt' Haltewunsch, 'gong' eine Scheibe wird hell, 'tuer' die Bustür. Die Glocken nehmen ihre Töne aus dem Akkord, der gerade läuft
   Geladen wird nur, was man auch hört: Ist der Ton aus, kommt nichts aus dem Netz
   Fahrt.zeit()       {stueck,sek,dauer} oder null, Fahrt.beiWechsel(f) meldet jedes neue Stück */
const Fahrt=(()=>{
const ORT='../test-7-1/ton/',PEGEL=.8;
const AK={Dm:[2,5,9],Bb:[10,2,5],Gm:[7,10,2],A7:[9,1,4],F:[5,9,0],C:[0,4,7],Am:[9,0,4],D:[2,6,9],G:[7,11,2],Bm:[11,2,6],A:[9,1,4]};
/* takte: Länge der Schleife. vor: so viele Takte Vorspiel vor der Akkordfolge. db: Ausgleich je Block */
const STUECK={
 weg:{bpm:88,takte:48,block:4,ak:'Dm F C Gm Dm F Bb A7',db:[.6,10.1,-.5,6,.7,1.5,3.4,-2,-.6,-2.3,7.6,2.1]},
 oma:{bpm:66,takte:36,block:4,ak:'F Am Bb C F Am Gm C',db:[16,16,6.3,5.8,.2,-.7,.6,-.5,8.2]},
 knister:{bpm:148,takte:80,block:8,ak:'Dm A7 Dm A7 Gm Dm A7 Dm',db:[11.8,-1,-1.4,.6,8,1.8,-3.4,-.1,-3.8,6]},
 morgen:{bpm:80,takte:44,block:4,vor:4,ak:'D D G G Bm Bm A A',db:[10.3,5.3,3.9,2.4,1.9,-1,-1.7,-2,-3.7,3.5,9.2]},
 stille:{bpm:60,takte:32,block:4,ak:'Dm Dm Bb Bb',db:[15,13.6,6.7,3.2,2.1,-.4,8.4,11.6]},
 abspann:{}
};
const PLAN=['weg','weg','oma','oma',null,null,'morgen','knister','abspann','abspann'],GRUND=[.5,1,.75,.65,0,0,.4,.3,0,0],REIHE=['weg','oma','morgen','stille','knister'];
let ac,aus,mu,grund,schritte,echo,hall,rausch,motor,an=true,nur=false,i=0,war8=false,lauf=null,plan=null,wunsch=0,stern=null,tritt=0,tritte=0,melde=null,offen=false; // offen: die Haltestelle hat sich geändert, während der Ton aus war
const puffer=new Map(),merk={},hz=n=>440*2**((n-69)/12),takt=n=>240/STUECK[n].bpm,akkord=(n,b)=>{const s=STUECK[n],a=s.ak.split(' '),v=s.vor||0;return AK[a[(b<v?b:b-v)%a.length]]};
const zt=(l,b)=>l.t0+(b-l.ab)*takt(l.n),beiTakt=(l,t)=>l.ab+(t-l.t0)/takt(l.n); // Takt zählt über die Schleife hinaus weiter
function baue(){
  try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch{}
  ac=new(window.AudioContext||window.webkitAudioContext)();const g=(v,z)=>{const q=ac.createGain();q.gain.value=v;q.connect(z);return q},R=ac.sampleRate;
  aus=g(0,ac.destination);mu=g(1,aus);grund=g(0,aus);schritte=g(0,aus);
  rausch=ac.createBuffer(2,R*3.7|0,R);const ir=ac.createBuffer(2,R*2.6|0,R);
  for(let c=0;c<2;c++){const d=rausch.getChannelData(c),h=ir.getChannelData(c);for(let k=0;k<d.length;k++)d[k]=Math.random()*2-1;for(let k=0;k<h.length;k++)h[k]=(Math.random()*2-1)*(1-k/h.length)**2.6}
  hall=ac.createConvolver();hall.buffer=ir;hall.connect(g(.5,aus));
  echo=ac.createDelay(1.5);echo.delayTime.value=.57;const f=ac.createBiquadFilter(),r=g(.4,echo);f.type='lowpass';f.frequency.value=2200;echo.connect(f);f.connect(r);f.connect(aus);
  // Der Bus: zwei leicht verstimmte Grundtöne, dazu Rollen und ein Hauch Fahrtwind. Weißes Rauschen hat keine Naht
  const tief=ac.createBiquadFilter();tief.type='lowpass';tief.frequency.value=150;tief.connect(g(.022,grund));motor=[38,38.7,76.4].map((h,k)=>{const o=ac.createOscillator();o.type=k<2?'sawtooth':'triangle';o.frequency.value=h;o.connect(tief);o.start();return o});
  const wieg=ac.createOscillator(),w=ac.createGain();wieg.frequency.value=.11;w.gain.value=45;wieg.connect(w);motor.forEach(o=>w.connect(o.detune));wieg.start();
  for(const[typ,h,v]of[['lowpass',260,.032],['bandpass',620,.010]]){const b=ac.createBufferSource(),q=ac.createBiquadFilter();b.buffer=rausch;b.loop=true;q.type=typ;q.frequency.value=h;q.Q.value=.5;b.connect(q);q.connect(g(v,grund));b.start(0,h/300)}
}
const zu=(p,v,z=.3,t=ac.currentTime)=>{p.cancelScheduledValues(t);p.setTargetAtTime(v,t,z)};
/* Beim Einspielen wurde der rechte Kanal verpolt: Über einen einzelnen Lautsprecher löschten sich links und rechts fast aus. Erst nach der Marke drehen, sie steht auf beiden Seiten richtig, genau wie in musik.js */
const VERPOLT=new Set(['titel','weg','kampf','knister','oma','auge','stille','morgen']);
/* Laden: höchstens drei entpackte Stücke zugleich, sonst wird es einem Handy zu viel */
function lade(n){
  if(!puffer.has(n)){const p=(async()=>{const a=await fetch(ORT+n+'.mp3');if(!a.ok)throw Error(n+' '+a.status);const b=await a.arrayBuffer(),u=await new Promise((ok,nein)=>{const v=ac.decodeAudioData(b,ok,nein);v?.catch?.(nein)});
    let m=0;if(STUECK[n].bpm){const d=u.getChannelData(0);for(let k=0,e=u.sampleRate*.095;k<e;k++)if(Math.abs(d[k])>Math.abs(d[m]))m=k;m=m/u.sampleRate+.07}
    if(VERPOLT.has(n)&&u.numberOfChannels>1){const r=u.getChannelData(1);for(let k=Math.ceil(u.sampleRate*.095);k<r.length;k++)r[k]=-r[k]}return{u,ab:m}})(); // die Marke liegt 70 ms vor dem ersten Ton
    p.catch(()=>puffer.delete(n));puffer.set(n,p)}
  const p=puffer.get(n);puffer.delete(n);puffer.set(n,p);for(const k of[...puffer.keys()])if(puffer.size>3&&k!==lauf?.n&&k!==n)puffer.delete(k);return p;
}
/* Der beste der nächsten Taktanfänge: möglichst viele gemeinsame Töne, möglichst keine Reibung, nicht zu lange warten */
function beste(l,n,b0){
  const jetzt=ac.currentTime+.4,T=takt(l.n);let g=-99,wann=0;
  for(let b=Math.ceil(beiTakt(l,jetzt)),e=b;b<e+3&&zt(l,b)<jetzt+5.5;b++){const x=akkord(l.n,b%STUECK[l.n].takte),y=STUECK[n].bpm?akkord(n,b0):x;let p=-(zt(l,b)-jetzt)*.25;for(const u of x)for(const v of y){const d=Math.min((u-v+12)%12,(v-u+12)%12);p+=d===0?1:d===1?-.7:0}if(p>g){g=p;wann=zt(l,b)}}
  return wann;
}
const schlag=()=>{const t=ac.currentTime+.4;if(!STUECK[lauf.n].bpm)return t;const T=takt(lauf.n)/4;return lauf.t0+Math.ceil((t-lauf.t0)/T)*T};
async function will(n,ab){
  if(!an){offen=true;return}const id=++wunsch;plan=null;
  if(lauf?.n===n&&!(ab>=0)){lauf.folge=null;return}
  if(!n){if(lauf)plan={n,t:schlag()};return}
  let p;try{p=await lade(n)}catch(e){console.warn('Fahrtmusik lädt nicht:',e.message);return void setTimeout(()=>{if(id===wunsch)will(n,ab)},6000)}
  if(id!==wunsch)return;const b=ab??(merk[n]||0);plan={n,p,b,t:lauf?lauf.t0>ac.currentTime?ac.currentTime+.15:STUECK[lauf.n].bpm?n==='abspann'?schlag():beste(lauf,n,b):ac.currentTime+.4:ac.currentTime+.15};
}
function weg(l,t){ // ausklingen: drei Schläge lang leiser und dumpfer, der nächste Taktanfang ist schon frei
  const jetzt=ac.currentTime;if(l.t0>jetzt){try{l.q.stop()}catch{}l.g.disconnect();return}
  const T=STUECK[l.n].bpm?takt(l.n):2;t=Math.max(t,jetzt+.02);if(STUECK[l.n].bpm)merk[l.n]=Math.floor(beiTakt(l,t)/4)*4%STUECK[l.n].takte;
  l.weg.gain.setValueAtTime(1,t);for(let k=1;k<=8;k++)l.weg.gain.linearRampToValueAtTime(Math.cos(k/8*Math.PI/2),t+T*k/8*.9);
  l.f.frequency.setValueAtTime(18000,t);l.f.frequency.exponentialRampToValueAtTime(900,t+T*.9);l.q.stop(t+T);
}
function spiel({n,p,b,t}){
  const s=STUECK[n],q=ac.createBufferSource(),g=ac.createGain(),w=ac.createGain(),f=ac.createBiquadFilter(),l={n,q,g,weg:w,f,t0:t,ab:b,block:0,dauer:p.u.duration};
  q.buffer=p.u;f.type='lowpass';f.frequency.value=18000;f.Q.value=.5;const ein=ac.createGain();q.connect(f);f.connect(g);g.connect(w);w.connect(ein);ein.connect(mu);ein.gain.value=0;ein.gain.setValueAtTime(0,t);ein.gain.linearRampToValueAtTime(1,t+(s.bpm?b?.35:.03:.01));
  if(s.bpm){const T=takt(n);q.loop=true;q.loopStart=p.ab;q.loopEnd=p.ab+s.takte*T;q.start(t,p.ab+b*T);l.block=Math.floor(b/s.block);g.gain.setValueAtTime(10**(s.db[l.block%s.db.length]/20),t)}
  else{q.start(t);q.onended=()=>{if(lauf===l){lauf=null;melde?.(null);if(nur||document.hidden)naechstes(n)}}}
  if('mediaSession'in navigator)try{navigator.mediaSession.metadata=new MediaMetadata({title:'Linie 9',artist:'DieKreativwerkstatt',album:'Lidschlag 7.1'})}catch{}
  lauf=l;if(melde)setTimeout(()=>lauf===l&&melde(n),Math.max(0,t-ac.currentTime)*1000);
}
function regle(l,bis){ // Lautheit je Block: leiser werden vor der lauten Stelle, lauter werden erst nach ihr
  const s=STUECK[l.n];if(!s.bpm)return;const T=takt(l.n);
  for(;;){const t=zt(l,(l.block+1)*s.block);if(t>bis)return;const a=10**(s.db[l.block%s.db.length]/20),z=10**(s.db[(l.block+1)%s.db.length]/20),r=Math.min(1.5,s.block/2)*T;if(a!==z){const v=Math.max(l.t0+.01,z<a?t-r:t);l.g.gain.setValueAtTime(a,v);l.g.gain.linearRampToValueAtTime(z,v+r)}l.block++}
}
function folge(){ // was nach diesem Stück kommt: am Ufer geht das Knistern in Omas Lied über, sonst nur bei „Nur Musik“
  if(!lauf||lauf.folge||!STUECK[lauf.n].bpm)return;
  const T=STUECK[lauf.n].takte;if(nur)lauf.folge={n:nachbar(lauf.n),b:(Math.floor(Math.max(lauf.ab,beiTakt(lauf,ac.currentTime))/T)+1)*T};else if(i===7&&lauf.n==='knister')lauf.folge={n:'oma',b:lauf.ab+16};
}
const nachbar=n=>{const r=war8?[...REIHE,'abspann']:REIHE;return r[(r.indexOf(n)+1)%r.length]},naechstes=n=>will(nachbar(n),0);
function tick(){
  if(!ac||ac.state!=='running')return;const t=ac.currentTime;
  if(lauf){regle(lauf,t+90);folge();const f=lauf.folge;if(f){const w=zt(lauf,f.b);if(w-t<25&&!f.da){f.da=1;lade(f.n).catch(()=>f.da=0)}if(w-t<1.2&&!plan&&!f.los){f.los=1;const l=lauf,id=++wunsch;lade(f.n).then(p=>{if(id===wunsch&&lauf===l)plan={n:f.n,p,b:0,t:w>ac.currentTime+.05?w:beste(l,f.n,0)}},()=>f.los=0)}}}
  if(plan&&plan.t-t<.35){const q=plan;plan=null;
    if(q.n&&lauf&&lauf.t0<=t&&q.t<t+.03)q.t=STUECK[lauf.n].bpm?beste(lauf,q.n,q.b):t+.1; // zu spät dran, etwa nach einer Pause
    if(q.t-t>=.35)plan=q;else{const alt=lauf;if(alt){weg(alt,q.t);lauf=null}if(q.n){if(q.n==='abspann')q.t=alt&&alt.t0<=t?q.t+(STUECK[alt.n].bpm?takt(alt.n):2)+.9:t+1.2;q.t=Math.max(q.t,t+.02);spiel(q)}else melde?.(null)}}
  if(i===4&&!nur)gehe(t)
}
/* Ohne Laternen: die Räder vom Bollerwagen und vier Pfoten. Manchmal bleibt jemand kurz stehen und schnuppert */
const stups=(t,d,h1,h2,v,typ='sine',pan=0)=>{const o=ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner?.();o.type=typ;o.frequency.setValueAtTime(h1,t);o.frequency.exponentialRampToValueAtTime(h2,t+d);g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);if(p){p.pan.value=pan;g.connect(p);p.connect(schritte)}else g.connect(schritte);o.start(t);o.stop(t+d+.02)};
const roll=(t,d,v)=>{const b=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();b.buffer=rausch;q.type='lowpass';q.frequency.value=420;g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.3);g.gain.linearRampToValueAtTime(0,t+d);b.connect(q);q.connect(g);g.connect(schritte);b.start(t,Math.random()*2);b.stop(t+d+.02)};
function gehe(t){
  if(tritt<t)tritt=t+.1;
  while(tritt<t+.5){const k=tritte++%22,T=.62,z=()=>(Math.random()-.5)*.03,pf=(s,v=1)=>{const a=tritt+s*T+z();stups(a,.05,210,120,.16*v,'sine',.3+z()*4);stups(a+.004,.02,900,500,.018*v,'triangle',.3)};
    roll(tritt,T*1.25,.26+z()*2);if(k%2===0){stups(tritt+.02,.09,96,64,.2,'triangle',-.25);roll(tritt+.02,.08,.3)}else stups(tritt+.03,.07,120,84,.09,'triangle',-.25);
    if(k<17){pf(0);pf(.21,.8);pf(.5);pf(.71,.8)}else if(k>19)for(const s of[0,.14,.33,.47,.66,.8])pf(s,.9); // zwei Schritte Schnuppern, dann schnell hinterher
    tritt+=T+z()*.6}
}
/* Am Ofenrohr: erst nichts, dann vier einzelne Töne, die Glocke aus dem Spiel */
function toene(){
  const t=ac.currentTime,g=stern=ac.createGain();for(const z of[aus,echo,hall])g.connect(z);
  [69,74,76,78].forEach((n,k)=>glocke(t+(lauf||plan?5:2.6)+k*2.1+(k===3?.5:0),n,[.14,.125,.12,.105][k],g));
}
function glocke(s,n,v,g){const a=ac.createOscillator(),m=ac.createOscillator(),q=ac.createGain(),e=ac.createGain(),f=hz(n);a.frequency.value=f;m.frequency.value=f*3.01;q.gain.setValueAtTime(f*1.6,s);q.gain.exponentialRampToValueAtTime(1,s+.9);e.gain.value=0;e.gain.setValueAtTime(0,s);e.gain.linearRampToValueAtTime(v,s+.004);e.gain.exponentialRampToValueAtTime(.0004,s+2.6);e.gain.linearRampToValueAtTime(0,s+2.65);m.connect(q);q.connect(a.frequency);a.connect(e);e.connect(g);for(const o of[a,m]){o.start(s);o.stop(s+2.7)}}
function klang(was){
  if(!ac||!an||nur||ac.state!=='running')return;const t=ac.currentTime+.03,g=ac.createGain();g.connect(aus);g.connect(echo);g.connect(hall);setTimeout(()=>g.disconnect(),9000);
  if(was==='tuer'){const b=ac.createBufferSource(),q=ac.createBiquadFilter(),e=ac.createGain();b.buffer=rausch;q.type='bandpass';q.Q.value=.7;q.frequency.setValueAtTime(2400,t);q.frequency.exponentialRampToValueAtTime(700,t+.7);e.gain.value=0;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.1,t+.05);e.gain.setTargetAtTime(0,t+.3,.14);b.connect(q);q.connect(e);e.connect(aus);b.start(t,1);b.stop(t+1.5);return}
  const x=lauf&&lauf.t0<=t&&STUECK[lauf.n].bpm?akkord(lauf.n,Math.floor(beiTakt(lauf,t))%STUECK[lauf.n].takte):[2,6,9],hoch=(p,ab)=>{while(p<ab)p+=12;return p};
  if(was==='gong')glocke(t,hoch(x[0]+60,74),.1,g);else{const a=hoch(x[2]+60,74);glocke(t,a,.075,g);glocke(t+.3,hoch(x[0]+48,a-9),.075,g)}
}
const sternAus=()=>{if(stern){const g=stern;stern=null;zu(g.gain,0,.15);setTimeout(()=>g.disconnect(),1200)}};
function stelle(){ // alles auf die aktuelle Haltestelle einstellen
  if(!ac)return;const t=ac.currentTime;
  zu(grund.gain,nur?0:GRUND[i],i===1?1.4:.7);zu(schritte.gain,i===4&&!nur?1:0,i===4?.5:.2);
  if(motor)motor.forEach((o,k)=>{const h=[38,38.7,76.4][k],r=i===0?.82:1;o.frequency.cancelScheduledValues(t);o.frequency.setTargetAtTime(h*(nur?1:r*.8),t,.35);o.frequency.setTargetAtTime(h*r,t+1.1,1.1)}); // kurz vom Gas, dann wieder an
  sternAus();if(!an){offen=true;return}if(nur){offen=false;if(!lauf||plan&&!plan.n)will(PLAN[i]||'weg');return}if(i===5)toene();
  offen=false;const n=PLAN[i];if(i===7){if(lauf?.n!=='knister')will('knister',72)}else will(n);
  const d=PLAN.slice(i+1).find(x=>x&&x!==n);setTimeout(()=>{if(an&&PLAN[i]===n&&d&&ac.state==='running')lade(d).catch(()=>{})},2500); // das nächste Stück schon holen
}
/* Auch wenn die Seite nicht zu sehen ist, fährt die Musik weiter, wie im ersten Artbook: minimieren, etwas anderes tun, zuhören. Aus geht sie nur mit dem Tonknopf */
const hoerbar=()=>an;
function schalte(){ // leise und wieder laut ohne Knacken, danach schläft der Ton ganz
  if(!ac)return;if(hoerbar()){ac.resume()?.catch?.(()=>{});zu(aus.gain,PEGEL,.12)}else{zu(aus.gain,0,.04);setTimeout(()=>{if(!hoerbar())ac.suspend()?.catch?.(()=>{})},280)}
}
document.addEventListener('visibilitychange',schalte);
return{
  start(){try{if(!ac){baue();setInterval(tick,90);schalte();setTimeout(stelle)}else if(hoerbar()&&ac.state!=='running')schalte()}catch(e){console.warn('Fahrtmusik:',e.message)}},
  halt(k){k=Math.max(0,Math.min(PLAN.length-1,k|0));if(k===i&&ac&&k!==5)return;const vor=i;i=k;if(i>=8){war8=true;if(nur&&ac&&vor<8)return void will('abspann')}if(nur&&ac)return;stelle()},
  nurMusik(v=!nur){v=!!v;if(v!==nur){nur=v;if(ac){if(lauf)lauf.folge=null;stelle();schalte()}}return nur},
  ton(v=!an){an=!!v;schalte();if(an&&offen&&ac)stelle();return an},
  zeit(){if(!lauf||!ac||lauf.t0>ac.currentTime)return null;const s=STUECK[lauf.n],d=s.bpm?s.takte*takt(lauf.n):lauf.dauer;return{stueck:lauf.n,sek:s.bpm?(beiTakt(lauf,ac.currentTime)%s.takte)*takt(lauf.n):ac.currentTime-lauf.t0,dauer:d}},
  klang,beiWechsel:f=>melde=f
};
})();
