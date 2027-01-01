/* Blickpost: vier Sekunden vom eigenen Pixelgesicht als Link verschicken. Der andere sieht es im Fernseher und guckt zurück.
   Alles steckt im Link selbst, hinter dem #, und das schickt kein Browser an einen Server. Nur Zahlen, nie ein Bild. Sätze gibt es nur zur Auswahl,
   und verschickt wird ihre Nummer: So liest jeder sie in seiner Sprache */
const Post=(()=>{
  const SAETZE=['Ich guck dich an. Von hier aus.','Ich hab an dich gedacht.','Du fehlst mir.','Nicht lachen. Wer lacht, antwortet.','Danke. Einfach so.','Tut mir leid.','Guten Morgen. Oder wann immer du guckst.','Gute Nacht. Ich mach die Augen zuerst zu.'],ANTWORT='Ich hab zurückgeguckt.',FORDERN='{0} Punkte in einer Minute. Und du?';
  const N=40,alle=[...SAETZE,ANTWORT,FORDERN],satzVon=p=>p.satz===9?Ü(FORDERN,p.punkte.toLocaleString(Sprache())):Ü(alle[p.satz]);let H,fach=null,lauf=0,brief=null;
  const lies=h=>{const m=/^#post=1\.(\d)\.([^.]{0,110})\.([0-9a-z]{320})(?:\.(\d{1,9})x(\d{1,7}))?$/.exec(h);if(!m||!alle[+m[1]]||+m[1]===9&&!m[4])return null;let n='';try{n=Name.sauber(decodeURIComponent(m[2]))}catch{}return{satz:+m[1],name:n,daten:m[3],...(m[4]?{nr:+m[4],punkte:+m[5]}:{})}};
  const link=p=>(/^https?:$/.test(location.protocol)?location.href.split('#')[0].split('?')[0]:'https://diekreativwerkstatt.github.io/lidschlag/volle-roehre-7/')+`#post=1.${p.satz}.${encodeURIComponent(p.name).replace(/\./g,'')}.${p.daten}${p.nr?`.${p.nr}x${p.punkte}`:''}`;
  function zu(){if(!fach)return;lauf++;H.kameraAus();H.Z.taste=null;fach.remove();fach=null}
  function auf(){zu();const f=fach=document.createElement('div'),c=document.createElement('canvas'),r=document.createElement('div');f.id='post';f.className='film';f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.setAttribute('aria-label',Ü('Blickpost'));c.width=Film.W;c.height=Film.H;c.setAttribute('aria-hidden','true');const s=document.createElement('p');s.setAttribute('role','status');s.className='unsichtbar';r.className='reihe';f.append(c,s,r);document.body.append(f);
    f.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')r.querySelector('[data-p=ausgang]')?.click()};f.onkeyup=e=>e.stopPropagation();return{c,s,r,id:++lauf}}
  const raus=()=>{zu();H.titel()};
  /* Ein Bild nach dem anderen, bis tun() wahr wird */
  const zeige=(b,bild,tun)=>{let t=0,alt=-1,text='';return H.bis(dt=>{if(b.id!==lauf)return true;t+=dt;const o=bild(t,dt);if(t-alt>=.045){alt=t;Film.tafel(b.c,t,o,H.ruhe());const l=[o.schild,o.satz].filter(Boolean).join('. ');if(l!==text)b.s.textContent=text=l}return tun(t)}).then(()=>b.id===lauf)};
  const knoepfe=(b,...l)=>{b.r.replaceChildren(...l);b.r.querySelector('.haupt')?.focus({preventScroll:true})};
  const gross=(t,f)=>Object.assign(H.knopf(t,f),{className:'haupt'});
  /* Kamera an oder Tasten zum Halten. Gibt false, wenn jemand rausgeht */
  async function gesicht(b,tafel){
    let wahl=0;knoepfe(b,gross('Mit Gesicht',()=>wahl=1),H.knopf('Mit Tasten',()=>wahl=2),H.knopf('Zum Titel',raus));if(!await zeige(b,tafel,()=>wahl>0))return false;
    if(wahl===1){let fertig=0,satz='Kamera startet';b.r.replaceChildren(H.knopf('Zum Titel',raus),Object.assign(document.createElement('p'),{textContent:Ü('Dein Bild bleibt auf diesem Gerät. Es wird nicht gespeichert und nicht verschickt.'),style:'margin:0;flex-basis:100%;grid-column:1/-1;text-align:center;font:22px/1.1 VT323,monospace;color:#fff3cf'}));H.kamera(k=>satz=Ü('Gesichtserkennung lädt: {0} %',Math.round(k*100))).then(()=>fertig=1,()=>fertig=2);if(!await zeige(b,t=>({...tafel(t),satz:Ü(satz)}),()=>fertig>0))return false;
      if(fertig===2){H.kameraAus();if(!await zeige(b,t=>({...tafel(t),satz:Ü('Die Kamera will nicht. Dann eben mit Tasten.')}),t=>t>2.4))return false;wahl=2}}
    b.tasten=wahl===2;return true}
  const TAST=[['boese','Böse'],['freundlich','Lieb'],['staunen','Brauen'],['mund','Mund'],['zu','Augen zu'],['links','Links'],['rechts','Rechts']];
  function tasten(b){const an=new Set,setz=()=>H.Z.taste=[...an].join('+')||null,l=TAST.map(([w,t])=>{const k=H.knopf(t);k.onclick=null;k.onpointerdown=e=>{try{k.setPointerCapture(e.pointerId)}catch{}an.add(w);setz()};k.onpointerup=k.onpointercancel=()=>{an.delete(w);setz()};k.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){an.add(w);setz();e.preventDefault()}};k.onkeyup=()=>{an.delete(w);setz()};return k});b.r.classList.add('tast');b.r.replaceChildren(...l)}
  /* Aufnehmen: Gesicht finden, drei, zwei, eins, vier Sekunden */
  async function aufnehmen(b,tafel,vorher){
    for(;;){
    if(!b.tasten&&!H.an()&&!await gesicht(b,tafel))return null; // die Kamera geht aus, wenn man die App wechselt: dann neu fragen
    const weg=()=>!b.tasten&&!H.an();
    if(b.tasten)tasten(b);else b.r.replaceChildren(H.knopf('Zum Titel',raus));
    if(!b.tasten&&!await zeige(b,t=>({...tafel(t),satz:H.Z.da?'':Ü('Ich sehe dein Gesicht nicht. Rück ins Bild oder mach Licht an.')}),t=>weg()||H.Z.da&&t>.8))return null;if(weg())continue;
    let n=4;if(!await zeige(b,t=>{const k=3-Math.floor(t/.9);if(k<n&&k>0){n=k;H.fx.tick(k/3)}return{...tafel(t),satz:vorher+' '+Math.max(1,k)}},t=>weg()||t>2.7))return null;if(weg())continue;
    const l=[];let rest=0;H.fx.perfekt(0);if(!await zeige(b,(t,dt)=>{if(H.Z.da){rest+=dt;while(rest>=.1&&l.length<N){rest-=.1;l.push({...H.F})}}return{...tafel(t),schild:Ü('Aufnahme'),satz:H.Z.da?'●'.repeat(1+Math.floor(l.length/10)):Ü('Ich sehe dein Gesicht nicht. Rück ins Bild oder mach Licht an.')}},()=>weg()||l.length>=N))return null;if(weg())continue;
    H.Z.taste=null;b.r.classList.remove('tast');H.fx.gong();return Film.packe(l)}}
  /* Ansehen, einen Satz aussuchen, schicken */
  async function schicken(b,daten,satz,mehr={}){H.kameraAus(); // ab hier braucht niemand mehr die Kamera
    for(;;){let was='';const p={satz,name:Name.von(0),daten,...mehr},w=document.createElement('div'),hin=d=>{const l=satz===8?[8]:null;satz=l?0:(satz+d+SAETZE.length)%SAETZE.length;p.satz=satz;H.fx.klick()};w.className='satzwahl';const vor=H.knopf('Links',()=>hin(-1)),nach=H.knopf('Rechts',()=>hin(1));vor.setAttribute('aria-label',Ü('Anderer Satz'));nach.setAttribute('aria-label',Ü('Anderer Satz'));
      const s=gross('Abschicken',async()=>{const url=link(p),text=mehr.nr?satzVon(p):Ü('Ich hab dir mein Gesicht geschickt. Guck mal.');try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title:'Lidschlag',text,url});was='weg';return}}catch(e){if(e.name==='AbortError')return}
        try{await navigator.clipboard.writeText(text+' '+url);s.textContent=Ü('Link kopiert')}catch{const i=document.createElement('input');i.readOnly=true;i.value=url;i.setAttribute('aria-label',Ü('Link kopieren'));w.replaceChildren(i);if(!w.isConnected)b.r.prepend(w);i.focus();i.select()}});
      w.append(vor,nach);knoepfe(b,...(mehr.nr?[s]:[w,s,H.knopf('Noch mal',()=>was='neu')]),H.knopf('Zum Titel',raus));
      if(!await zeige(b,t=>({szene:'nacht',p:{oben:1,stern:1},f:Film.miene(daten,t%4.6),schild:p.name||Ü('Blickpost'),satz:satzVon(p)}),()=>was))return;
      if(was==='neu'){b.r.replaceChildren();const q=await aufnehmen(b,ich,Ü('Guck, wie du magst.'));if(!q)return;daten=q;continue}
      if(!await zeige(b,t=>({szene:'halde',p:{an:1,mina:1},f:Film.miene(daten,3.9),satz:Ü('Mina: „Ist unterwegs. Jetzt warten wir.“')}),t=>t>3))return;raus();return}}
  const ich=()=>({szene:'halde',p:{an:1,mina:1},f:H.F,weg:!H.Z.da});
  async function neu(){const b=auf();Musik.spiele('titel');if(!await gesicht(b,t=>({szene:'halde',p:{an:1,mina:1},f:Film.leer,weg:t<.8,satz:Ü('Mina: „Wen hast du lange nicht angeguckt?“')})))return;const d=await aufnehmen(b,ich,Ü('Guck, wie du magst.'));if(d)await schicken(b,d,0)}
  async function empfangen(p){const b=auf();Musik.spiele('oma');let los=false;b.r.replaceChildren(H.knopf('Zum Titel',raus));
    if(!await zeige(b,t=>({szene:'halde',p:{an:1,mina:1},f:Film.leer,weg:true,satz:Ü('Mina: „Post für dich. Da guckt dich jemand an.“')}),t=>t>2.8))return;H.fx.an();
    const er=t=>({szene:'nacht',p:{oben:1,stern:1},f:Film.miene(p.daten,t%4.8),schild:p.name||Ü('Blickpost'),satz:satzVon(p)});
    knoepfe(b,...(p.nr?[gross('Annehmen',()=>{zu();H.annehmen(p)})]:[]),p.nr?H.knopf('Zurückgucken',()=>los=true):gross('Zurückgucken',()=>los=true),H.knopf('Zum Titel',raus));if(!await zeige(b,er,()=>los))return;if(!await gesicht(b,er))return;
    const d=await aufnehmen(b,t=>({...er(t),szene:'halde',p:{an:1,mina:1,F:H.F}}),Ü('Guck einfach zurück.'));if(!d)return;
    if(!await zeige(b,t=>({szene:'halde',p:{an:1,mina:1},f:Film.miene(d,t%4.6),satz:Ü('Mina: „Dein Gesicht dabei hab ich aufgehoben.“')}),t=>t>3.2))return;await schicken(b,d,8)}
  /* Während der Minute läuft ein Band mit. Die bewegtesten vier Sekunden kommen in die Herausforderung */
  let band=[],bestes=null,wert=0,rest=0;
  function merk(dt){if(!H.Z.da)return;rest+=dt;if(rest<.1)return;rest=Math.min(.1,rest-.1);band.push({...H.F});if(band.length>N)band.shift();if(band.length<N)return;const w=['boese','freundlich','staunen','mund','steer'].reduce((s,k)=>{const l=band.map(f=>f[k]);return s+Math.max(...l)-Math.min(...l)},0);if(w>wert+.05){wert=w;bestes=Film.packe(band)}}
  async function fordern(nr,punkte){const d=bestes||(band.length===N?Film.packe(band):null);if(!d)return;const b=auf();Musik.spiele('titel');await schicken(b,d,9,{nr,punkte})}
  function hole(){const p=lies(location.hash);if(p){brief=p;history.replaceState(null,'',location.pathname+location.search)}return p}
  return{binde(h){H=h;hole();addEventListener('hashchange',()=>{if(hole()&&H.frei())this.oeffne()})},oeffne(){const p=brief;brief=null;if(p)void empfangen(p)},wartet:()=>!!brief,merk,frisch(){band=[];bestes=null;wert=0},hat:()=>!!bestes||band.length===N,fordern,neu,zu,offen:()=>!!fach,lies,link,SAETZE};
})();
