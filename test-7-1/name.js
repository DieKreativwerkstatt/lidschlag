/* Spitznamen: tippen, mit der Tastatur einsprechen oder mit den Augen morsen. Aus jedem Namen wird eine eigene kleine Melodie.
   Namen bleiben auf diesem Gerät und werden immer als reiner Text angezeigt */
const Name=(()=>{
const LEITER=[62,65,67,69,72,74,77,79,81]; // d-Moll ohne schiefe Nachbarn, passt zur Musik des Spiels
const sauber=s=>String(s??'').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} _'-]/gu,'').replace(/\s+/g,' ').trim().slice(0,12).replace(/[\uD800-\uDBFF]$/,'').trim();
const zahl=s=>{let h=2166136261;for(const c of s){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0};
let namen=[];try{const l=JSON.parse(localStorage.getItem('lidschlag6-namen')||'[]');if(Array.isArray(l))namen=l.slice(0,10).map(sauber)}catch{}
const von=i=>namen[i]||'';
function setze(i,n){namen[i]=sauber(n);for(let k=0;k<10;k++)namen[k]??='';if(!window.geloescht)try{localStorage.setItem('lidschlag6-namen',JSON.stringify(namen))}catch{}}
/* Jeder Buchstabe eine Note, immer gleich. Der ganze Name bestimmt den Rhythmus, der Schluss landet auf dem Grundton */
function melodie(name){const n=sauber(name).toLowerCase(),b=[...n].filter(c=>/[\p{L}\p{N}]/u.test(c));if(!b.length)return[];const h=zahl(n),l=b.slice(0,8),o=[];let t=0,vor=4;
  l.forEach((c,i)=>{let k=zahl(c+'!')%LEITER.length;if(Math.abs(k-vor)>4)k+=k>vor?-4:4;vor=k;const d=[.18,.27,.18,.36][(h>>>(i*2%24))&3];o.push({n:LEITER[k],t,d});t+=d});
  while(o.length<4){const e=o[o.length%l.length];o.push({n:e.n,t,d:.18});t+=.18}
  o.push({n:h&1?74:62,t,d:.7});return o}
const hz=n=>440*2**((n-69)/12);let welle=null,wAc=null;
function ton(m,wann,n,d,seite,v){const{ac,ziel}=m;if(wAc!==ac){wAc=ac;welle=ac.createPeriodicWave(new Float32Array(6),new Float32Array([0,1,.35,.26,0,.12]))}
  for(const[laut,spaet]of[[1,0],[.28,.23],[.12,.46]]){const t=ac.currentTime+.04+wann+spaet,o=ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner?.(),e=t+d+1;o.setPeriodicWave(welle);o.frequency.value=hz(n);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*laut,t+.008);g.gain.setTargetAtTime(0,t+.02,.3);g.gain.setValueAtTime(v*laut*.02,e-.05);g.gain.linearRampToValueAtTime(0,e);
    o.connect(g);if(p){p.pan.value=seite;g.connect(p);p.connect(ziel)}else g.connect(ziel);o.start(t);o.stop(e+.02);o.onended=()=>{g.disconnect();p?.disconnect()}}}
/* Spielt die Melodie, gibt ihre Dauer in Sekunden zurück */
function spiele(i,{seite=0,tiefer=0,wann=0,laut=.13}={}){const l=melodie(typeof i==='string'?i:von(i)),m=Musik.anschluss?.();if(!l.length)return 0;if(m&&m.ac.state==='running')for(const e of l)ton(m,wann+e.t,e.n-tiefer,e.d,seite,laut);return l[l.length-1].t+.7}
/* Zwei Melodien zusammen: der eine links, die andere rechts und eine Oktave tiefer */
const duo=(a=0,b=1,w=0)=>von(a)&&von(b)?Math.max(spiele(a,{seite:-.5,wann:w}),spiele(b,{seite:.5,tiefer:12,wann:w})):spiele(von(a)?a:b,{wann:w});
/* ---------- Morsen ---------- */
const MORSE={'.-':'A','-...':'B','-.-.':'C','-..':'D','.':'E','..-.':'F','--.':'G','....':'H','..':'I','.---':'J','-.-':'K','.-..':'L','--':'M','-.':'N','---':'O','.--.':'P','--.-':'Q','.-.':'R','...':'S','-':'T','..-':'U','...-':'V','.--':'W','-..-':'X','-.--':'Y','--..':'Z'};
const KURZ=.28,LANG=.75,PAUSE=1.1,WEG=2.2;
/* lid: roher Wert 0 bis 1. Wie weit offen das Auge normal ist, lernt der Morser nebenher. Normales Blinzeln ist kürzer als KURZ und zählt nicht */
function morser(){let zu=false,seit=0,vorher=0,z='',text='',offen=null;return{get text(){return text},get z(){return z},get zu(){return zu},stufe:t=>zu?t-seit>=WEG?3:t-seit>=LANG?2:t-seit>=KURZ?1:0:0,
  takt(t,lid){offen=offen===null?Math.min(lid,.35):offen+(lid-offen)*(lid<offen?.3:zu?0:.01);const h=lid-offen,jetzt=zu?h>.2:h>.32;
    if(jetzt!==zu){const d=t-seit;if(zu&&d>=KURZ){if(d>=WEG){if(z)z='';else text=text.slice(0,-1)}else if(z.length<4)z+=d<LANG?'.':'-'}const blinzler=zu&&d<KURZ;if(!zu)vorher=seit;zu=jetzt;seit=blinzler?vorher:t} // ein Blinzeln unterbricht die Buchstabenpause nicht
    else if(!zu&&z&&t-seit>PAUSE){if(text.length<12)text+=MORSE[z]||'';z=''}return text},
  verloren(){zu=false;seit=vorher=1e9;z=''},wieder(t){seit=t}}}
/* ---------- Fenster ---------- */
const el=(art,text,o={})=>{const e=document.createElement(art);if(text)e.textContent=text;for(const k in o)e.setAttribute(k,o[k]);return e};
let feld=null,lauf=0,zurueck=null;
function stil(){if(document.getElementById('namenstil'))return;const s=el('style','',{id:'namenstil'});s.textContent=`#namen{position:fixed;inset:0;z-index:20;background:#170d22f7;color:#fff3cf;overflow:auto;display:grid;align-content:safe center;justify-items:center;gap:12px;text-align:center;font:clamp(20px,3vmin,34px)/1.15 VT323,monospace;padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left))}
#namen h2{font:clamp(28px,5vmin,52px)/1 'Jersey 15',monospace;margin:0;color:#fbd28a}#namen p{margin:0;max-width:32em}#namen small{font-size:.88em;color:#d8cdc6;max-width:32em}
#namen .zeile{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 8px;width:min(100%,24em);text-align:left}#namen label{grid-column:1/3;color:#67bfa6;font-family:'Jersey 15',monospace}
#namen input{font:max(20px,1.1em)/1 VT323,monospace;color:#fff3cf;background:#0b0712;border:3px solid #5a2a5a;border-radius:0;padding:8px 10px;min-height:48px;width:100%;user-select:text;-webkit-user-select:text;-webkit-appearance:none}#namen input:focus{outline:0;border-color:#fbd28a}
#namen button{font:1.05em/1 'Jersey 15',monospace;color:#fff3cf;background:#5a2a5a;border:0;padding:10px 14px;min-height:48px;cursor:pointer}#namen button.haupt{background:#f0a062;color:#241333}#namen button:focus-visible{outline:3px solid #fff3cf;outline-offset:2px}#namen .knoepfe{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}#namen .augen{grid-column:1/3}
#morsetext{font:clamp(34px,9vmin,80px)/1 'Jersey 15',monospace;min-height:1em;color:#fff3cf;overflow-wrap:anywhere}#morsezeichen{font:clamp(34px,8vmin,70px)/.8 'Jersey 15',monospace;min-height:.8em;letter-spacing:.2em;color:#fbd28a}
#morselicht{width:min(70vw,14em);height:16px;background:#0b0712;border:3px solid #5a2a5a}#morselicht i{display:block;height:100%;background:#67bfa6;transform:scaleX(0);transform-origin:0 0}#morselicht.s2 i{background:#fbd28a}#morselicht.s3 i{background:#f0443c}
#morseblatt{display:grid;grid-template-columns:repeat(auto-fill,minmax(4.6em,1fr));gap:2px 10px;width:min(100%,34em);text-align:left}#morseblatt b{color:#67bfa6;font-weight:400;display:inline-block;width:1.1em}`;document.head.append(s)}
/* Liegt der Fokus neben dem Fenster, bekommt das Spiel dahinter trotzdem keine Tasten */
for(const a of['keydown','keyup'])addEventListener(a,e=>{if(feld&&!feld.contains(e.target)){e.stopImmediatePropagation();if(a==='keydown'){if(e.key==='Escape')feld.onkeydown?.(e);else if(e.key==='Tab'){e.preventDefault();feld.querySelector('button')?.focus()}}}},true);
function schliesse(){if(!feld)return;lauf++;feld.remove();feld=null;zurueck?.focus?.({preventScroll:true})}
/* plaetze: Beschriftungen, je Platz ein Name. auge: {start(fort),lid(),stopp()}, fehlt es, gibt es kein Morsen. danach: wird beim Schließen gerufen */
function oeffne({plaetze=[''],ab=0,auge=null,danach=()=>{}}={}){
  if(feld)return;stil();zurueck=document.activeElement;feld=el('div','',{id:'namen',role:'dialog','aria-modal':'true','aria-label':Ü('Spitzname')});
  /* Tasten gehören jetzt dem Fenster, nicht dem Spiel dahinter */
  for(const a of['keydown','keyup','keypress'])feld.addEventListener(a,e=>{e.stopPropagation();if(a==='keydown'&&e.key==='Tab'){const l=[...feld.querySelectorAll('button,input')].filter(x=>x.offsetParent),i=l.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===l.length-1){e.preventDefault();l[e.shiftKey?l.length-1:0]?.focus()}}});
  document.body.append(feld);liste();
  function fertig(){for(const e of feld.querySelectorAll('input'))setze(+e.dataset.i,e.value);schliesse();danach()}
  function liste(fokus=-1){lauf++;const viele=plaetze.length>1,teile=[el('h2',Ü(viele?'Wie heißt ihr?':'Wie heißt du?')),el('p',Ü('Ein Spitzname reicht. Jeder Name hat seine eigene kleine Melodie.'))];
    plaetze.forEach((p,j)=>{const i=ab+j,z=el('div','',{class:'zeile'}),e=el('input','',{id:'name'+i,maxlength:12,autocomplete:'off',autocapitalize:'words',autocorrect:'off',spellcheck:'false',enterkeyhint:'done','data-i':i,'aria-label':p||Ü('Spitzname')}),h=el('button',Ü('Anhören'));e.value=von(i);e.placeholder=Ü('Spitzname');
      h.onclick=()=>{Musik.wecke();const n=sauber(e.value);e.value=n;if(n){const w=Musik.anschluss()?.ac;w?.state==='running'?spiele(n):setTimeout(()=>spiele(n),250)}else e.focus()};e.onkeydown=x=>{if(x.key==='Enter'){h.focus({preventScroll:true});h.click();x.preventDefault()}};
      if(p)z.append(el('label',p,{for:'name'+i}));z.append(e,h);if(auge){const m=el('button',Ü('Mit den Augen morsen'),{class:'augen'});m.onclick=()=>{for(const x of feld.querySelectorAll('input'))setze(+x.dataset.i,x.value);morsen(i)};z.append(m)}teile.push(z)});
    const k=el('div','',{class:'knoepfe'}),f=el('button',Ü('Fertig'),{class:'haupt'});f.onclick=fertig;k.append(f);
    teile.push(k,el('small',Ü('Einsprechen geht mit dem Mikrofon auf deiner Tastatur. Das macht dein Gerät, nicht das Spiel. Der Name bleibt hier, außer du verschickst eine Blickpost.')));feld.replaceChildren(...teile);feld.scrollTop=0;feld.onkeydown=e=>{if(e.key==='Escape')fertig()};(fokus<0?f:feld.querySelector(`#name${fokus}`)).focus({preventScroll:true})}
  async function morsen(i){const ich=++lauf,h=el('h2',Ü('Kamera startet')),p=el('p',Ü('Dein Bild bleibt auf diesem Gerät. Es wird nicht gespeichert und nicht verschickt.')),k=el('div','',{class:'knoepfe'}),ab=el('button',Ü('Zurück'));let an=false;
    const aus=()=>{summ(0);if(an){an=false;auge.stopp()}};ab.onclick=()=>{aus();liste(i)};feld.onkeydown=e=>{if(e.key==='Escape')ab.click()};k.append(ab);feld.replaceChildren(h,p,k);ab.focus({preventScroll:true});
    try{an=true;await auge.start(x=>{if(ich===lauf)p.textContent=Ü('Gesichtserkennung lädt: {0} %',Math.round(x*100))})}catch(e){if(ich!==lauf)return;aus();h.textContent=Ü('Das hat nicht geklappt');p.textContent=Ü(e?.name==='NotAllowedError'||e?.name==='SecurityError'?'Die Kamera ist nicht erlaubt.':'Kamera oder Gesichtserkennung lassen sich nicht starten.');return}
    if(ich!==lauf){auge.stopp();return} // inzwischen zurückgegangen: Kamera sofort wieder aus
    const M=morser(),t=el('div','',{id:'morsetext','aria-live':'polite'}),z=el('div','',{id:'morsezeichen','aria-hidden':'true'}),l=el('div','',{id:'morselicht','aria-hidden':'true'}),b=el('i'),blatt=el('div','',{id:'morseblatt'}),ok=el('button',Ü('Übernehmen'),{class:'haupt'});ok.disabled=true;l.append(b);
    for(const[m,c]of Object.entries(MORSE).sort((a,b)=>a[1]<b[1]?-1:1)){const s=el('span');s.append(el('b',c),m.replace(/\./g,'·').replace(/-/g,'–'));blatt.append(s)}
    h.textContent=Ü('Morse deinen Namen');p.textContent=Ü('Augen kurz zu ist ein Punkt. Wird der Ton höher, ist es ein Strich. Bleiben sie ganz lange zu, wird gelöscht.');ok.onclick=()=>{setze(i,M.text.charAt(0)+M.text.slice(1).toLowerCase());aus();liste(i);spiele(i)};k.prepend(ok);feld.replaceChildren(h,t,z,l,p,k,blatt);
    let da=true;const t0=performance.now();(function takt(){if(ich!==lauf||!feld){aus();return}requestAnimationFrame(takt);const jetzt=(performance.now()-t0)/1000,v=document.hidden?null:auge.lid();
      if(v===null){if(da){da=false;M.verloren();summ(0);h.textContent=Ü('Ich sehe dich nicht. Rück ins Bild!')}return}if(!da){da=true;M.wieder(jetzt);h.textContent=Ü('Morse deinen Namen')}
      M.takt(jetzt,v);const s=M.stufe(jetzt);summ(s);l.className='s'+s;b.style.transform=`scaleX(${s/3})`;const x=M.text||'…',y=M.z.replace(/\./g,'·').replace(/-/g,'–');if(t.textContent!==x)t.textContent=x;if(z.textContent!==y)z.textContent=y;ok.disabled=!M.text})()}
}
/* Der Ton, solange die Augen zu sind: Punkt tief, Strich hoch, Löschen ganz tief */
let summer=null,summt=0;
function summ(s){if(s===summt)return;summt=s;const m=Musik.anschluss?.();if(!m)return;const{ac,ziel}=m,t=ac.currentTime;if(!s){summer?.g.gain.setTargetAtTime(0,t,.015);summer?.o.stop(t+.15);summer=null;return}
  if(!summer){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';g.gain.value=0;o.connect(g);g.connect(ziel);o.start();o.onended=()=>g.disconnect();g.gain.setTargetAtTime(.16,t,.012);summer={o,g}}summer.o.frequency.setTargetAtTime(hz([0,62,74,45][s]),t,.008)}
/* Beschriftung mit Namen, sonst nur das Übliche */
const mit=(text,i)=>von(i)?`${text} (${von(i)})`:text;
return{von,mit,setze,sauber,melodie,spiele,duo,morser,oeffne,offen:()=>!!feld,MORSE,wer:(a,b)=>[a,b].filter(i=>i!==undefined).map(von).filter(Boolean).join(' & ')};
})();
