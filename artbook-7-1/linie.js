/* „Linie 9“, das Artbook zur 7.1: eine Fahrt im Nachtbus. Man blättert nicht, man fährt. Jede Scheibe ist erst dunkel und wird hell, wenn man sie anschaut:
   Finger oder Maus darauf ruhen lassen, mit der Tastatur Leertaste halten. Die Bilder kommen aus dem Spiel (bilder-linie.js, stadt.js), die Musik aus fahrt.js.
   Fehlt eine der drei Dateien, springt hier ein Platzhalter ein */
{
const $=i=>document.getElementById(i),W=256,H=192,{R,lin,glow,hash,mix,clamp,schlot}=Bilder.T,bau=(a,k='',t='')=>{const e=document.createElement(a);if(k)e.className=k;if(t)e.textContent=t;return e};
const merke=(k,v)=>{try{localStorage.setItem('lidschlag-linie9-'+k,v)}catch{}},lese=k=>{try{return localStorage.getItem('lidschlag-linie9-'+k)}catch{return null}};

/* ---------- Fahrplan ---------- */
/* n: Haltestelle, s: ein Satz aus dem Spiel, r: ein Satz vom Rand je Scheibe, blick: wohin das Bild im Hochformat rückt (0 links, 1 rechts) */
const PLAN=[
 {n:'Einsteigen',s:'Linie 9. Aussteigen tut keiner. Du schon.',r:['Die Tür steht offen. Das tut sie für jeden, der stehen bleibt.'],blick:.05,voll:1},
 {n:'Der letzte Bus',s:'Vier Leute, vier Paar Knie.',r:['Der Kohlkopf in der Tasche ist der Einzige, der die ganze Fahrt geguckt hat.'],blick:.4,mache:'256 mal 192 Punkte, 32 Farben, kein Foto. Ein Programm malt das Bild immer wieder neu, solange du hinschaust.'},
 {n:'Vier Fenster',s:'Wir klopfen nicht. Wir gucken nur kurz rein.',r:['Unter dem Bett stand nur ein Hausschuh. Der Junge guckt trotzdem jeden Abend nach.','Das Hemd ist schon dreimal glatt. Sie bügelt trotzdem weiter.','Zwei Brüder, ein Salzstreuer. Einer muss ja anfangen.','Hier wohnt keiner mehr. Seit eben guckt wieder wer raus.'],form:'vier'},
 {n:'Das Zelt',s:'Die echten sind alle ein bisschen schief.',r:['Die Zauberin hat noch keins ihrer Herzen gesehen. Sie erkennt sie am Klopfen.'],blick:.85},
 {n:'Ohne Laternen',s:'Das geht nur, wenn einer zieht und einer glaubt, dass er ankommt.',r:['Die Räder singen lauter, wenn keiner hinguckt.'],blick:.45,zu:1},
 {n:'Das Ofenrohr',s:'Der ist auch da, wenn Wolken sind.',r:[''],blick:.5},
 {n:'Zu Besuch',s:'Drei bis acht Leute, eine Kamera, ein Sofa.',r:['Einer blinzelt immer. Das werden die besten Bilder.','Wer zuerst lacht, hat verloren. Böse war deswegen noch keiner.','Einer guckt, einer lenkt. Allein weiß keiner, wo es langgeht.'],form:'drei',tief:[.72,.42,1]},
 {n:'Das Ufer',s:'Drüben bleibt das Licht an.',r:['Der Nebel ist gemalt. Die Stille dahinter nicht.'],blick:.55},
 {n:'Die Fensterbank',s:'Endstation.',r:['Von hier sieht man alles, was hell ist.'],blick:.42},
 {n:'Die Stadt von oben',stadt:1,voll:1,r:[]}];
const ALLE=PLAN.reduce((s,h)=>s+h.r.length,0),ENDE=PLAN.length-1;
let gesehen=new Set;try{const l=JSON.parse(lese('gesehen')||'[]');if(Array.isArray(l))gesehen=new Set(l.filter(x=>{const[h,f]=String(x).split('.');return PLAN[h]?.r[f]!==undefined}))}catch{}
const schon=(h,f=0)=>gesehen.has(h+'.'+f),ganz=h=>PLAN[h].r.every((_,f)=>schon(h,f));
let ruhe=lese('ruhe')!==null?lese('ruhe')==='1':(()=>{try{const r=localStorage.getItem('lidschlag6-ruhe');if(r!==null)return r==='1'}catch{}return matchMedia('(prefers-reduced-motion:reduce)').matches})();

/* ---------- Platzhalter, bis die echten Dateien da sind ---------- */
const LEER={boese:0,freundlich:0,staunen:0,mund:0,spuck:0,lidL:0,lidR:0,steer:0},grund=o=>({hp:1,hit:0,talk:0,steer:0,lid:0,F:LEER,ohneMarke:1,ruhe,...o});
const Ersatz={male(g,h,w,t,o={}){const f=o.fenster||0,F={...LEER,freundlich:w>.9?.7:0,lidL:w<.3?1:0,lidR:w<.3?1:0};
  const[n,p]=[()=>['bus',{aussen:1}],()=>['bus',{fahrt:1,koepfe:[3,1,2,0].map(i=>clamp(w*5-1-i)),froh:w,kind:{w:'freundlich',da:clamp(w*2-1)}}],()=>['stadt',{nr:f,licht:w,hell:[0,0,0,0],F}],()=>['zelt',{herz:w}],
   ()=>['nacht',w>0?{oben:1,stern:1}:{fahrt:1}],()=>['rohr',{klar:w,ziel:clamp(w*2-1),meiner:clamp(w*3-2)}],()=>[['foto','spiegel','bruecke'][f],{foto:{...LEER,freundlich:1}}],()=>['ufer',{drueben:.3+.7*w,hier:.6,nebel:1-w*.8,boot:w*.6,bx:150,schein:150,licht:w}],()=>['heim',{F,blick:w,stern:1}]][h]();
  Bilder.male(g,n,t,grund(p))}};
const ErsatzStadt={male(g,helle,t){const B=g.canvas.width,X=g.canvas.height,h=X*.42;R(g,lin(g,0,0,0,X,'#0b0712','#1a1f45','#2c3a74'),0,0,B,X);for(let i=0;i<90;i++)R(g,hash(i)>.7?'#fff3cf':'#86a5d6',hash(i+9)*B|0,hash(i+50)*h|0,1,1);
  for(let r=0;r<9;r++)for(let i=0;i<Math.ceil(B/22)+1;i++){const k=r*40+i,x=i*22-(r%2)*11,y=h+r*(X-h)/9,z=20+hash(k)*26;R(g,(r+i)%2?'#170d22':'#241333',x,y-z,20,X);for(let a=0;a<2;a++)for(let b=0;b<2;b++){const an=hash(k*4+a*2+b)*ALLE<helle;if(an)glow(g,x+6+a*8,y-z+9+b*11,7,'#fbd28a',.5);R(g,an?'#fbd28a':'#0b0712',x+4+a*8,y-z+6+b*11,4,6)}}
  Bilder.raster(g,B,X)}};
const ECHT=typeof LinieBilder!=='undefined',Maler=ECHT?LinieBilder:Ersatz,Oben=typeof Stadt!=='undefined'?Stadt:ErsatzStadt,Spur=typeof Fahrt!=='undefined'?Fahrt:null;

/* ---------- Ton ---------- */
let ton=lese('ton')!=='0',ac=null,los=false;
function wecke(){if(!los){los=true;Spur?.start?.();Spur?.ton?.(ton);Spur?.halt?.(wo)}if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)}catch{}ac?.state==='suspended'&&ac.resume().catch(()=>{})}
/* Kleine Geräusche: der Gong vom Haltewunsch, die Tür, ein Ton, wenn eine Scheibe hell wird */
function klang(was){if(!ton)return;if(Spur?.klang){Spur.klang(was);return}if(!ac)return;const t=ac.currentTime,ein=(f,wann,d,v)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t+wann);g.gain.linearRampToValueAtTime(v,t+wann+.01);g.gain.exponentialRampToValueAtTime(.0001,t+wann+d);o.connect(g).connect(ac.destination);o.start(t+wann);o.stop(t+wann+d+.05)};
  if(was==='halt'){ein(659,0,.9,.1);ein(523,.28,1.2,.1)}else if(was==='gong')ein(784,0,1.6,.09);else if(was==='tuer'){const n=ac.sampleRate*.7|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2;const q=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();q.buffer=b;f.type='bandpass';f.frequency.value=1600;g.gain.value=.09;q.connect(f).connect(g).connect(ac.destination);q.start()}}

/* ---------- Die Scheibe ---------- */
/* Jede Scheibe hat zwei Leinwände: das Bild und den Beschlag. Der Beschlag weicht vom Finger aus nach außen, Punkt für Punkt im Raster */
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
class Scheibe{
  constructor(h,f,el){this.h=h;this.f=f;this.el=el;this.hell=schon(h,f);this.wach=this.hell?1:0;this.zu=0;this.haelt=false;this.fx=128;this.fy=96;this.blick=this.ziel=PLAN[h].blick??.5;this.alt=-1;this.geklingelt=false;
    this.bild=bau('canvas');this.nebel=bau('canvas');for(const c of[this.bild,this.nebel]){c.width=W;c.height=H;c.setAttribute('aria-hidden','true');el.append(c)}this.nebel.className='nebel';
    this.g=this.bild.getContext('2d',{willReadFrequently:true});this.n=this.nebel.getContext('2d');this.im=this.n.createImageData(W,H);
    el.tabIndex=0;el.setAttribute('role','button');this.sag();
    const ort=this.ort=e=>{const r=this.bild.getBoundingClientRect(),q=el.getBoundingClientRect();this.fx=clamp((e.clientX-r.left)/r.width*W,0,W);this.fy=clamp((e.clientY-r.top)/r.height*H,0,H);this.ziel=clamp(mix(PLAN[this.h].blick??.5,(e.clientX-q.left)/q.width,.55))};
    el.addEventListener('pointerdown',e=>{if(e.button)return;wecke();try{el.setPointerCapture(e.pointerId)}catch{}ort(e);this.haelt=true;this.maus=e.pointerType==='mouse'&&!PLAN[this.h].zu});
    el.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){ort(e);if(!this.haelt&&!PLAN[this.h].zu){this.haelt=true;this.maus=true}}else if(this.haelt)ort(e)});
    for(const n of['pointerup','pointercancel','lostpointercapture','pointerleave'])el.addEventListener(n,e=>{if(n==='pointerup'&&e.pointerType==='mouse'&&!PLAN[this.h].zu)return;if(n==='pointerleave'&&!this.maus)return;this.haelt=false;this.ziel=PLAN[this.h].blick??.5});
    el.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat){wecke();this.haelt=true}}});el.addEventListener('keyup',()=>this.haelt=false);el.addEventListener('blur',()=>{if(!this.maus)this.haelt=false});
    el.addEventListener('click',e=>{if(!e.detail&&e.isTrusted&&!this.haelt){wecke();this.vonSelbst=true}}); // Vorleseprogramme tippen nur: Dann wird die Scheibe von allein hell
    el.addEventListener('contextmenu',e=>e.preventDefault())}
  sag(){const h=PLAN[this.h];this.el.setAttribute('aria-label',this.hell?[Ü(h.n),Ü(h.s),Ü(h.r[this.f])].filter(Boolean).join('. '):Ü('Dunkle Scheibe. Halten, bis es hell wird.'))}
  /* Das Bild wächst nur in ganzen Gerätepunkten, damit jeder Punkt gleich groß bleibt */
  passe(){const r=this.el.getBoundingClientRect(),d=devicePixelRatio||1;if(!r.width)return;this.s=Math.max(1,Math.ceil(Math.max(r.width/W,r.height/H)*d-.08))/d;this.luft=Math.max(0,W*this.s-r.width);this.hoch=Math.max(0,H*this.s-r.height)*(PLAN[this.h].tief?.[this.f]??.5);for(const c of[this.bild,this.nebel]){c.style.width=W*this.s+'px';c.style.height=H*this.s+'px'}}
  takt(dt,t){const anders=PLAN[this.h].zu&&!this.hell,an=this.haelt||this.vonSelbst;
    if(anders){ // Ohne Laternen: zuhalten, warten, loslassen
      if(an){this.zu=Math.min(1,this.zu+dt/2.4);if(this.zu>=1){this.vonSelbst=false;if(!this.geklingelt){this.geklingelt=true;klang('gong');zeigeText('Jetzt.')}}}
      else if(this.geklingelt){this.wach=Math.min(1,this.wach+dt/1.8);this.zu=Math.max(0,1-this.wach*1.4);if(this.wach>=1)this.fertig()}
      else this.zu=Math.max(0,this.zu-dt)}
    else if(!this.hell){this.wach=clamp(this.wach+(an?dt/2:-dt*.7));if(this.wach>=1)this.fertig()}
    const k=ruhe?1:Math.min(1,dt*3.5);this.blick+=(this.ziel-this.blick)*k;const x=-Math.round(this.luft*this.blick*(devicePixelRatio||1))/(devicePixelRatio||1);
    for(const c of[this.bild,this.nebel])c.style.transform=`translate3d(${x}px,${-this.hoch}px,0)`;
    Maler.male(this.g,this.h,this.wach,ruhe?3:t,{fenster:this.f,ruhe,zu:this.zu,ort:[this.fx,this.fy]});this.beschlage()}
  fertig(){this.hell=true;this.wach=1;this.vonSelbst=false;gesehen.add(this.h+'.'+this.f);merke('gesehen',JSON.stringify([...gesehen]));if(!PLAN[this.h].zu)klang('gong');this.sag();erzaehle(this.h,this.f);zeigeLinie()}
  beschlage(){const zu=this.zu,w=this.wach,sig=zu?2+zu:w;if(sig===this.alt)return;this.alt=sig;if(w>=1&&!zu){this.nebel.hidden=true;return}if(ECHT&&!zu){this.nebel.hidden=true;return}this.nebel.hidden=false; // die echten Bilder wachen selbst auf, da braucht es nur noch das Zuhalten
   
    const d=new Uint32Array(this.im.data.buffer),r=w*w*345-12,band=46,umgekehrt=zu>0;let i=0;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++,i++){const q=Math.hypot(x-this.fx,y-this.fy),b=BAYER[(y&3)*4+(x&3)];let v=umgekehrt?1:clamp((q-r)/band);d[i]=v>b?umgekehrt?(Math.min(1,.78+zu*.3)*255<<24|0x12070b)>>>0:0xd012070b:0}
    this.n.putImageData(this.im,0,0)}
}

/* ---------- Draußen zieht Grauwasser vorbei ---------- */
const aussen=$('aussen').getContext('2d',{willReadFrequently:true});let weg=0;
function draussen(t){const g=aussen,f=weg;R(g,lin(g,0,0,0,H,'#0b0712','#1a1f45','#3a1c48'),0,0,W,H);for(let i=0;i<50;i++)R(g,hash(i+3)>.7?'#fff3cf':'#86a5d6',hash(i)*W|0,hash(i+50)*90|0,1,1);
  for(const[tief,c,hoch,v]of[[0,'#170d22',66,.16],[1,'#0b0712',34,.5]])for(let i=0;i<11;i++){const x=((i*34-f*v)%374+374)%374-50,h=hoch+hash(i+tief*20)*44;R(g,c,x,176-h,35,h+20);for(let k=0;k<6;k++)if(hash(i*13+k+tief*70)>.84)R(g,'#fbd28a',x+5+k%2*13,186-h+(k/2|0)*17,4,5)}
  for(let i=0;i<3;i++){const x=((i*150-f*1.7)%450+450)%450-60;R(g,'#0b0712',x,44,3,150);R(g,'#0b0712',x,42,16,3);R(g,'#f0443c',x+12,45,5,3);glow(g,x+14,48,34,'#f0443c',.6);glow(g,x+14,140,46,'#d9735a',.2)}R(g,'#0b0712',0,184,W,8);Bilder.raster(g,W,H)}

/* ---------- Fahren ---------- */
let wo=0,scheiben=[],faehrt=null,nurMusik=false,stadtG=null,stadtFrei=0;
function setzeHalt(h){wo=h;const p=PLAN[h],b=$('scheiben'),fokus=b.contains(document.activeElement);scheiben=[];b.replaceChildren();stadtG=null;document.body.dataset.halt=h;document.body.classList.toggle('voll',!!p.voll);document.body.classList.toggle('oben',!!p.stadt);b.className=p.form||'';
  if(p.stadt){const c=bau('canvas','stadt');c.setAttribute('role','img');c.setAttribute('aria-label',Ü(p.n));b.append(c);stadtG=c.getContext('2d',{willReadFrequently:true})}
  else scheiben=p.r.map((_,f)=>{const e=bau('div','scheibe');b.append(e);return new Scheibe(h,f,e)});
  passe();fokus&&(scheiben[0]?.el||$('weiter')).focus({preventScroll:true});zeigeLinie();beschrifte()}
/* Hochkant bekommt der Text genau so viel Platz, wie der längste Satz der Reise braucht. Den Rest bekommt das Fenster, und nichts springt */
function messe(){const w=document.documentElement.style;w.removeProperty('--unten');if(innerWidth>=innerHeight)return;const t=$('text'),p=t.cloneNode(true),[s,r,m]=p.children;p.className='';p.style.cssText=`position:absolute;visibility:hidden;left:0;width:${innerWidth-32}px`;t.parentNode.append(p);let max=0;
  const mass=(a,b='',c='')=>{s.textContent=a&&Ü(a);r.textContent=b&&Ü(b);m.textContent=c&&Ü(c);max=Math.max(max,p.offsetHeight)};
  for(const h of PLAN)for(const x of h.r)mass(h.s,x||'',h.mache||'');mass(PLAN[0].s,FAHRER);for(const x of['Leg den Finger auf die Scheibe. Und lass ihn da.','Lass die Maus auf der Scheibe ruhen.'])mass(x,FAHRER);mass('Hier ist es andersherum: Halt die Scheibe zu, bis es klingelt. Dann lass los.');p.remove();w.setProperty('--unten',Math.ceil(max)+98+'px')}
function passe(){for(const s of scheiben)s.passe();if(stadtG){const c=stadtG.canvas,d=devicePixelRatio||1,w=innerWidth,h=innerHeight-(innerHeight>innerWidth?Math.max(0,$('unten').offsetHeight-130):0), // hochkant bleibt unten Platz für den Text
    s=Math.max(1,Math.round(Math.min(w,h)/192*d))/d;c.width=Math.ceil(w/s);c.height=Math.ceil(h/s);c.style.width=c.width*s+'px';c.style.height=c.height*s+'px';const l=$('linie').getBoundingClientRect();stadtFrei=Math.ceil(Math.max((l.top+l.bottom)/2+12,$('schildkasten').getBoundingClientRect().bottom)/s)}
  const r=$('rahmen').getBoundingClientRect(),d=devicePixelRatio||1,s=Math.ceil(Math.max(r.width/W,r.height/H)*d)/d;Object.assign($('aussen').style,{width:W*s+'px',height:H*s+'px'})}
function fahre(h){if(faehrt||h===wo||h<0||h>ENDE)return;wecke();for(const s of scheiben)s.haelt=false;faehrt={nach:h,t:0,dir:h>wo?1:-1,da:false};$('satz').textContent=$('rand').textContent=$('mache').textContent='';document.body.classList.add('unterwegs');
  klang(wo===0||h===ENDE?'tuer':'halt');$('schild').textContent=h===ENDE?Ü('Alles aussteigen, bitte.'):h===0?Ü('Linie 9'):Ü('Nächster Halt: {0}',Ü(PLAN[h].n));Spur?.halt?.(h);zeigeLinie()}
const weich=k=>k*k*(3-2*k);
function rolle(dt,t){const f=faehrt,b=$('scheiben');f.t+=dt;const AB=ruhe?.35:.9,FAHRT=ruhe?.2:f.nach===ENDE||wo===0&&!f.da?.9:1.5,AN=ruhe?.35:1.2;
  if(f.t<AB){const k=f.t/AB;if(ruhe||PLAN[wo].voll)b.style.opacity=1-k;else b.style.transform=`translate3d(${-f.dir*k*k*104}%,0,0)`;weg+=f.dir*k*230*dt}
  else if(f.t<AB+FAHRT){if(!f.da){f.da=true;setzeHalt(f.nach);b.style.opacity=0}weg+=f.dir*230*dt}
  else{if(!f.da){f.da=true;setzeHalt(f.nach)}const k=Math.min(1,(f.t-AB-FAHRT)/AN),q=1-(1-k)**3;if(ruhe||PLAN[wo].voll){b.style.opacity=k;b.style.transform=''}else{b.style.opacity=1;b.style.transform=`translate3d(${f.dir*(1-q)*104}%,0,0)`}weg+=f.dir*(1-k)*230*dt;
    if(k>=1){b.style.transform=b.style.opacity='';faehrt=null;document.body.classList.remove('unterwegs');ankommen()}}}
/* Ruht die Maus schon dort, wo die neue Scheibe ankommt, zählt das auch ohne Bewegung */
let maus=null;addEventListener('pointermove',e=>maus=e.pointerType==='mouse'?e:null,{capture:true,passive:true});addEventListener('pointerdown',e=>maus=e.pointerType==='mouse'?e:null,{capture:true});document.documentElement.addEventListener('pointerleave',()=>maus=null);
function ruhtMaus(){if(!maus||PLAN[wo].zu)return;const e=document.elementFromPoint(maus.clientX,maus.clientY),s=scheiben.find(s=>s.el.contains(e));if(s&&!s.hell){s.ort(maus);s.haelt=s.maus=true}}
function ankommen(){if(scheiben.some(s=>s.hell!==schon(wo,s.f)))setzeHalt(wo); // unterwegs wieder dunkel gemacht
  ruhtMaus();
  const p=PLAN[wo];$('schild').textContent=wo?Ü(p.n):Ü('Linie 9');if(p.stadt){const n=gesehen.size;zeigeText(n>=ALLE?'Alle sind wach. Bleib ruhig noch ein bisschen.':n>1?Ü('{0} Fenster sind hell. Das warst du.',n):n?'Ein Fenster ist hell. Das warst du.':'Noch ist alles dunkel. Der Bus fährt die Runde gern noch mal.')}
  else{const f=p.r.findIndex((_,i)=>schon(wo,i));if(f>=0)erzaehle(wo,f,true);else tipp()}}
/* Was zu tun ist, steht nur da, solange es neu ist */
const FAHRER='Der Fahrer ist müde, aber fair: Er fährt bis ans Ende der Geschichte. Wer erst spielen will, den holt er morgen ab.';
/* Solange noch niemand mitgefahren ist, sagt der Fahrer an der ersten Haltestelle Bescheid, wohin es geht */
const neuHier=()=>![...gesehen].some(x=>!x.startsWith('0.'));
function tipp(){const p=PLAN[wo];if(p.zu)zeigeText('Hier ist es andersherum: Halt die Scheibe zu, bis es klingelt. Dann lass los.',1);else if(!gesehen.size)zeigeText(matchMedia('(hover:hover) and (pointer:fine)').matches?'Lass die Maus auf der Scheibe ruhen.':'Leg den Finger auf die Scheibe. Und lass ihn da.',1);if(!wo&&!p.zu&&neuHier())$('rand').textContent=Ü(FAHRER)}
function zeigeText(t,leise){$('satz').textContent=Ü(t);$('satz').className=leise?'leise':'';$('rand').textContent=$('mache').textContent='';blende()}
function erzaehle(h,f,still){if(h!==wo)return;const p=PLAN[h];$('satz').className='';$('satz').textContent=Ü(p.s);$('rand').textContent=!h&&neuHier()?Ü(FAHRER):p.r[f]?Ü(p.r[f]):'';$('mache').textContent=p.mache?Ü(p.mache):'';if(!still)blende()}
const blende=()=>{const e=$('text');e.classList.remove('neu');void e.offsetWidth;e.classList.add('neu')};
function beschrifte(){document.title='Lidschlag: '+Ü('Linie 9');const b=$('weiter');b.lastElementChild.textContent=Ü(wo===0?'Einsteigen':wo===ENDE?'Noch eine Runde':wo===ENDE-1?'Aussteigen':'Weiter');b.classList.toggle('reif',wo===ENDE||ganz(wo));$('zurueck').hidden=!wo}
function zeigeLinie(){const l=$('linie');if(!l.children.length)l.append(...PLAN.map((p,i)=>{const b=bau('button');b.type='button';b.append(bau('i'));b.onclick=()=>fahre(i);return b}));const z=faehrt?faehrt.nach:wo;
  for(const[i,b]of[...l.children].entries()){b.setAttribute('aria-label',Ü(PLAN[i].n)+(PLAN[i].r.length?', '+Ü(ganz(i)?'hell':'dunkel'):''));b.classList.toggle('hell',i<ENDE?ganz(i):gesehen.size>=ALLE);b.classList.toggle('halb',i<ENDE&&!ganz(i)&&PLAN[i].r.some((_,f)=>schon(i,f)));i===z?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')}
  l.style.setProperty('--z',z);if(!faehrt)beschrifte()}

/* ---------- Die Wand im Bus: Haltestangen, Schlaufen, Lehnen. Sie schaukelt mit ---------- */
const wand=$('wand').getContext('2d',{willReadFrequently:true});
function maleWand(t){const c=wand.canvas,B=c.width,X=c.height,g=wand,sch=faehrt&&!ruhe?Math.sin(t*6)*2.4:ruhe?0:Math.sin(t*1.1)*.7;R(g,lin(g,0,0,0,X,'#08161c','#0e2a33','#14444c','#0e2a33','#08161c'),0,0,B,X);
  const o=(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kopf'))||96)/WS;R(g,'#a79ca0',0,o-7,B,1);R(g,'#4a4450',0,o-6,B,1);for(let x=14,i=0;x<B;x+=31,i++){const w=sch*(.7+hash(i)*.6);Bilder.T.L(g,'#756c76',1,[x,o-6,x+w,o+1]);g.strokeStyle='#d9735a';g.lineWidth=1.4;g.beginPath();g.arc(x+w*1.2,o+4,2.6,0,7);g.stroke()}
  glow(g,B/2,X*.45,B*.9,'#67bfa6',.10);for(let x=-6,i=0;x<B;x+=46,i++){R(g,'#0b0712',x,X-26,40,30);R(g,'#1f666a',x+1,X-25,38,2);R(g,'#14444c',x+1,X-23,38,30)}Bilder.raster(g,B,X)}
let WS=3;const passeWand=()=>{const d=devicePixelRatio||1;WS=Math.max(2,Math.round(Math.min(innerWidth,innerHeight)/150*d)/d);const c=wand.canvas;c.width=Math.ceil(innerWidth/WS);c.height=Math.ceil(innerHeight/WS);c.style.width=c.width*WS+'px';c.style.height=c.height*WS+'px'};

/* ---------- Takt ---------- */
let vor=0,bild=0,wandZeit=-9;
function takt(j){requestAnimationFrame(takt);const dt=Math.min(.1,(j-vor)/1000);if(document.hidden||$('einst').open){vor=j;return}const viele=scheiben.length>2&&!faehrt;if(dt<(viele?.06:.038))return;vor=j;bild+=dt;
  if(nurMusik){weg+=ruhe?0:90*dt;draussen(bild)}
  else if(faehrt){rolle(dt,bild);draussen(bild)}
  if(!nurMusik)for(const s of scheiben)s.takt(faehrt?0:dt,bild);
  if(stadtG&&!nurMusik)Oben.male(stadtG,gesehen.size,ruhe?3:bild,{ruhe,alle:ALLE,frei:stadtFrei});
  if(!PLAN[wo].voll||nurMusik){const ab=faehrt?.08:ruhe?9:.25;if(bild-wandZeit>ab){wandZeit=bild;maleWand(bild)}}}

/* ---------- Bedienung ---------- */
$('weiter').onclick=()=>fahre(wo===ENDE?0:wo+1);$('zurueck').onclick=()=>fahre(wo-1);
addEventListener('pointerdown',wecke,{once:true,capture:true});addEventListener('pointerup',()=>wecke(),{capture:true});
addEventListener('keydown',e=>{if($('einst').open||e.ctrlKey||e.metaKey||e.altKey)return;if(nurMusik&&e.key==='Escape')return musikNur(false);if(nurMusik)return;const r=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(r&&!faehrt){fahre(wo+r);if(faehrt&&$('linie').contains(document.activeElement))$('linie').children[faehrt.nach].focus()}});
/* Wischen neben der Scheibe fährt weiter oder zurück. Auf der Scheibe schaut man */
{let x=null,y=0;$('unten').addEventListener('pointerdown',e=>{x=e.clientX;y=e.clientY});addEventListener('pointerup',e=>{if(x===null)return;const d=e.clientX-x,q=Math.abs(e.clientY-y);x=null;if(Math.abs(d)>56&&q<60)fahre(wo+(d<0?1:-1))})}
function musikNur(an){nurMusik=an;wecke();document.body.classList.toggle('nurmusik',an);$('musikaus').hidden=!an;Spur?.nurMusik?.(an);if(an){passe();$('musikaus').focus({preventScroll:true})}else{Spur?.halt?.(faehrt?faehrt.nach:wo);passe();$('weiter').focus({preventScroll:true})}}
$('musikaus').onclick=()=>musikNur(false);
const zeigeTon=()=>{$('ton').setAttribute('aria-pressed',ton);$('ton').setAttribute('aria-label',Ü('Ton'))};
$('ton').onclick=()=>{ton=!ton;merke('ton',ton?1:0);zeigeTon();Spur?.ton?.(ton)};
/* Einstellungen */
const zeigeEinst=()=>{$('ruhe').setAttribute('aria-pressed',ruhe);for(const b of $('sprachen').children)b.setAttribute('aria-pressed',b.lang===Sprache())};
$('rad').onclick=()=>{zeigeEinst();$('einst').showModal()};$('einstZu').onclick=()=>$('einst').close();$('einst').addEventListener('click',e=>{if(e.target===$('einst'))$('einst').close()});
/* Die Hinweise legen sich über das Artbook, statt es zu verlassen: So fährt die Musik weiter. Hin zischt die Bustür, zurück klingelt es. In der Offline-Datei gibt es nur eine Seite, dort wird wie bisher gewechselt */
{const a=document.querySelector('.wege a');let d=null;const zu=()=>{if(!d)return;const x=d;d=null;x.close();x.remove();klang('halt');a.focus({preventScroll:true})};
  if(a&&!a.hash&&window.HTMLDialogElement)a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||d)return;e.preventDefault();wecke();klang('tuer');d=bau('dialog');d.id='hinweise';d.setAttribute('aria-label',a.textContent);const f=bau('iframe');f.title=a.textContent;f.src=a.href;
    f.onload=()=>{const w=f.contentDocument;if(!w||!d)return;for(const l of w.querySelectorAll('a')){if(l.getAttribute('href')==='./')l.onclick=e=>{e.preventDefault();history.back()};else l.target='_blank'}w.addEventListener('keydown',e=>{if(e.key==='Escape')history.back()});w.querySelector('a')?.focus({preventScroll:true})};
    d.append(f);d.addEventListener('cancel',e=>{e.preventDefault();history.back()});document.body.append(d);d.showModal();history.pushState({hinweise:1},'')});
  addEventListener('popstate',zu)}
$('ruhe').onclick=()=>{ruhe=!ruhe;merke('ruhe',ruhe?1:0);zeigeEinst()};$('nurmusik').onclick=()=>{$('einst').close();musikNur(true)};
$('dunkel').onclick=()=>{gesehen.clear();merke('gesehen','[]');$('einst').close();if(!faehrt){setzeHalt(wo);$('satz').textContent=$('rand').textContent=$('mache').textContent='';ankommen()}};
$('sprachen').append(...Object.entries(SPRACHEN).map(([k,n])=>{const b=bau('button','',n);b.type='button';b.lang=k;b.onclick=()=>{Sprache(k);alles();zeigeEinst()};return b}));
function alles(){document.documentElement.lang=Sprache();uebersetze();zeigeTon();$('linie').replaceChildren();zeigeLinie();for(const s of scheiben)s.sag();messe();passe();if(!faehrt)ankommen()}
addEventListener('resize',()=>{passeWand();messe();passe();wandZeit=-9});
passeWand();setzeHalt(0);alles();document.fonts?.ready.then(()=>{passeWand();messe();passe();document.body.classList.add('da')});requestAnimationFrame(takt);
window.Linie={halt:fahre,wo:()=>wo,gesehen,ALLE,scheiben:()=>scheiben,ruhig:()=>ruhe}; // zum Prüfen und für die Musik
}
