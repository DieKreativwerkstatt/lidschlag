/* „Käfer melden“: Wenn etwas klemmt, krabbelt unten ein Käfer. Wer ihn antippt, sagt mit einem Bild, wo es zwickt, und er fliegt mit der Meldung los.
   Es gibt keinen Server: Die Meldung ist ein Text, den man vorher ganz sieht. Teilen, kopieren oder im GitHub-Projekt absenden macht jeder selbst.
   Hängt sich allein ein: Startseite, Pause, die Startkarten von „Zu zweit“ und Sofa und jede Karte „Das hat nicht geklappt“ */
const Kaefer=(()=>{
  const FASSUNG=document.getElementById('version')?.textContent.match(/\d+\.\d+/)?.[0]||'7.1',{R,lin,glow,mix,hash,minaKopf}=Bilder.T,$=i=>document.getElementById(i);
  const ARTEN=[['kamera','kamera','Die Kamera sieht mich nicht'],['miene','gesicht','Falsche Miene erkannt'],['haengt','uhr','Es hängt, nichts geht weiter'],['ton','ohr','Mit dem Ton stimmt was nicht'],['idee','name','Etwas anderes oder eine Idee']];
  const lese=k=>{try{return localStorage.getItem('lidschlag6-'+k)}catch{return null}},still=()=>lese('ruhe')==='1'||lese('ruhe')===null&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* Nur der Name des Kamerafehlers bleibt stehen, sonst nichts */
  let kam='Nicht benutzt',probeText='';const M=navigator.mediaDevices;
  if(M?.getUserMedia)try{const alt=M.getUserMedia.bind(M);M.getUserMedia=async(...a)=>{try{const s=await alt(...a);kam='Läuft';return s}catch(e){kam={NotAllowedError:'Nicht erlaubt',SecurityError:'Nicht erlaubt',NotFoundError:'Keine gefunden',OverconstrainedError:'Keine gefunden',NotReadableError:'Gerade belegt',AbortError:'Gerade belegt'}[e?.name]||'Startet nicht';throw e}}}catch{}
  const geraet=()=>{const u=navigator.userAgent,pad=/iPad/.test(u)||/Mac/.test(u)&&navigator.maxTouchPoints>1,sys=pad||/iPhone|iPod/.test(u)?'iOS':/Android/.test(u)?'Android':/Windows/.test(u)?'Windows':/Mac/.test(u)?'macOS':/Linux|CrOS/.test(u)?'Linux':'?';
    return Ü(pad||/Android(?!.*Mobile)/.test(u)?'Tablet':/iPhone|iPod|Mobile/.test(u)?'Handy':'Computer')+', '+sys+', '+(/Firefox|FxiOS/.test(u)?'Firefox':/Edg/.test(u)?'Edge':/OPR|Opera/.test(u)?'Opera':/SamsungBrowser/.test(u)?'Samsung':/Chrome|CriOS/.test(u)?'Chrome':/Safari/.test(u)?'Safari':'?')};
  const wo=()=>{const l=window.lidschlag,G=l?.G;if(!l)return Ü(typeof Zwei!=='undefined'?'Zu zweit auf der Rolle':'Das ganze Sofa');return G.kap<0?Ü('Startseite'):G.dauer?Ü({minute:'Eine Minute',dauer:'Dauerglotzen',tag:'Tagesglotzen',kali:'Gesicht einrichten'}[G.dauer]||'Mehr Spielarten'):Ü('Kapitel {0}',G.kap+1)};
  const womit=()=>{const m=window.lidschlag?lidschlag.Eingabe.Z.modus:typeof Zwei!=='undefined'?Zwei.Z.modus:typeof Viele!=='undefined'&&Viele.V.an?'gesicht':'tasten';return Ü(m==='gesicht'||m==='kamera'?'Mit Gesicht':'Mit Tasten')};
  /* Von technischen Fehlern gehen nur bekannte Fachwörter mit. Alles andere könnte einen Namen oder Pfad enthalten */
  const technik=()=>{let f='';try{f=(window.lidschlag&&lidschlag.Eingabe.Z.fehler)||(typeof Zwei!=='undefined'&&Zwei.Z.fehler)||(typeof Viele!=='undefined'&&Viele.V.fehler)||(typeof Helfer!=='undefined'&&Helfer.fehler)||''}catch{}if(!f)return'';const l=String(f).match(/\b(?:[A-Z][A-Za-z]{2,24}Error|WebGL2?|GPU|WASM|wasm|memory|Worker|timeout|detectForVideo|importScripts)\b/g);return l?[...new Set(l)].slice(0,4).join(', '):'?'};
  const meldung=(art,mehr)=>{const p=probeText||window.lidschlag?.probe?.text?.split('\n').slice(1,-1).join('\n')||'',f=technik();
    return[`Lidschlag ${FASSUNG} [${art[0]}]`,Ü(art[2]),...(mehr?['„'+mehr+'“']:[]),'',Ü('Wo: {0}',wo()),Ü('Gespielt: {0}',womit()),Ü('Gerät: {0}',geraet()),Ü('Kamera: {0}',Ü(kam)),Ü('Sprache: {0}',Sprache()),...(f?[Ü('Technik: {0}',f)]:[]),...(p?['',Ü('Probelauf')+':',p]:[])].join('\n')};
  /* Dieselbe Adresse wie auf der Hinweisseite */
  const projekt=()=>(location.hostname.endsWith('.github.io')?'https://github.com/'+location.hostname.split('.')[0]+'/'+location.pathname.split('/')[1]:'https://github.com/DieKreativwerkstatt/lidschlag')+'/issues/new';

  /* Der Käfer, 15 mal 10 Pixel, mit Zimmerantenne. o: bein, tasche, flug, licht, schreck, links */
  function male(g,x,y,s,t,o={}){const p=(c,a,b,w=1,h=1)=>R(g,c,x+(o.links?15-a-w:a)*s,y+b*s,w*s,h*s),z=o.bein?t*9|0:0;
    if(o.licht)glow(g,x+(o.links?14:1)*s,y+6*s,s*(5+Math.sin(t*3)),'#fbd28a',.8);
    if(!o.flug)for(const[i,a]of[3,6,9].entries())p('#0b0712',a+((z+i)%2?1:0),8,1,2);
    if(o.flug){const auf=(t*16|0)%2;p('#fff3cf',3,auf?-3:1,5,auf?5:2);p('#b4e6c6',7,auf?-2:1,4,auf?4:2)}
    p('#67bfa6',4,2,5);p('#67bfa6',2,3,8);p('#67bfa6',1,4,10,4);p('#35908a',1,7,10);p('#b4e6c6',4,3,3);p('#1f666a',4,5,2);p('#1f666a',8,5,2);p(o.licht?'#fbd28a':'#35908a',0,5,1,2);
    p('#83395f',11,4,3,4);p('#fff3cf',12,o.schreck?4:5,2,o.schreck?3:2);p('#0b0712',13,5);
    p('#a79ca0',11,3);p('#a79ca0',10,2);p('#a79ca0',9,o.schreck?0:1);p('#a79ca0',13,3);p('#a79ca0',14,2);p('#f0a062',o.schreck?9:8,o.schreck?-1:0);p('#f0a062',o.schreck?14:15,o.schreck?0:1);
    if(o.tasche){p('#fff3cf',5,3,1,2);p('#fff3cf',4,4,4);p('#b04e5e',3,5,6,4);p('#d9735a',3,5,6);p('#fbd28a',6,6)}}

  /* ---------- Unten im Menü krabbeln ---------- */
  const pfade=new Set();
  function knopf(klein){const b=document.createElement('button'),c=document.createElement('canvas'),s=document.createElement('span');b.type='button';b.className='kaefer'+(klein?' klein':'');c.height=18;c.width=klein?20:170;c.setAttribute('aria-hidden','true');s.textContent=Ü('Käfer melden');b.append(c,s);b.onclick=e=>{e.stopPropagation();oeffne()};
    pfade.add({b,g:c.getContext('2d'),c,klein,x:20+Math.random()*90,z:1,halt:0});return b}
  let uhr=0;setInterval(()=>{uhr+=.11;if(document.hidden)return;const ruhe=still(),licht=lese('kaefer')==='1';
    for(const k of pfade){if(!k.b.isConnected){if(k.da)pfade.delete(k);continue}k.da=1;if(!k.b.getClientRects().length||fach&&k.gemalt)continue;
      const geht=!ruhe&&!k.klein&&k.halt<=0;if(k.halt>0)k.halt-=.11;if(ruhe&&k.gemalt===licht+1)continue;k.gemalt=licht+1;
      if(geht){k.x+=k.z*1.6;if(k.x>k.c.width-18||k.x<2){k.z=k.x<2?1:-1;k.halt=1}else if(Math.random()<.012)k.halt=.6+Math.random()*2}
      k.g.clearRect(0,0,k.c.width,18);male(k.g,k.klein?2:Math.round(k.x),6,1,uhr,{bein:geht,licht,links:k.z<0})}},110);

  /* ---------- Das Fenster ---------- */
  let fach=null,lauf=0;
  function zu(){if(!fach)return;lauf++;const v=fach.vorher;fach.remove();fach=null;if(v?.isConnected)v.focus({preventScroll:true})}
  function oeffne(){if(fach)return;const el=(a,t,k)=>{const e=document.createElement(a);if(t)e.textContent=Ü(t);if(k)e.className=k;return e},ich=++lauf,ruhe=still(),licht=lese('kaefer')==='1',fx=Musik.fx;
    const f=el('div'),c=el('canvas'),h=el('h2'),in_=el('div','','inhalt'),g=c.getContext('2d',{willReadFrequently:true});f.vorher=document.activeElement;f.id='kaeferFach';f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.setAttribute('aria-label',Ü('Käfer melden'));h.setAttribute('aria-live','polite');h.tabIndex=-1;
    c.width=256;c.height=104;c.setAttribute('aria-hidden','true');f.append(c,h,in_);document.body.append(f);fach=f;fx.klick();
    f.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();zu()}else if(e.key==='Tab'){const l=[...f.querySelectorAll('button,a[href],textarea')].filter(x=>x.getClientRects().length),i=l.indexOf(document.activeElement);if(l.length&&(e.shiftKey?i<=0:i===l.length-1)){e.preventDefault();l[e.shiftKey?l.length-1:0].focus()}}};f.onkeyup=e=>e.stopPropagation();
    let phase='schreck',t=0,seit=0,vor=performance.now();const setz=p=>{phase=p;seit=t};
    const bild=()=>{if(ich!==lauf)return;const j=performance.now();t+=Math.min(.1,(j-vor)/1000);vor=j;const q=t-seit;
      R(g,lin(g,0,0,0,104,'#0b0712','#1a1f45','#3a1c48'),0,0,256,104);for(let i=0;i<34;i++)R(g,hash(i+3)>.7?'#fff3cf':'#86a5d6',hash(i)*256|0,hash(i+50)*58|0,1,1);
      for(let i=0;i<26;i++)R(g,['#2b2730','#4a4450','#5a2a5a','#7a4a3a','#0e2a33'][i%5],hash(i)*256-10|0,82+hash(i+7)*16|0,8+hash(i+3)*18,5+hash(i+9)*7);R(g,'#170d22',0,94,256,10);
      const n=phase==='flug'?Math.min(1,q/2.3):0,da={boese:0,freundlich:phase==='danke'||phase==='flug'?1:.3,staunen:phase==='schreck'&&q<1.2?1:0,mund:0,lidL:t%4.1<.13?1:0,lidR:t%4.1<.13?1:0,steer:.6};
      R(g,lin(g,30,0,98,0,'#f0a062','#d9735a','#83395f'),36,78,56,26);R(g,'#fbd28a',63,80,2,24);minaKopf(g,64,ruhe?56:56+Math.sin(t*1.8),27,da,t);
      if(phase!=='danke'){const s=n>.7?2:n>.35?3:4,hoch=phase==='schreck'&&!ruhe&&q<.35?-Math.sin(q/.35*Math.PI)*12:0;let x=mix(146,262,n*n),y=mix(56,-14,n)+Math.sin(n*9)*7+hoch;if(ruhe&&phase==='flug'){x=170;y=22}
        male(g,x|0,y|0,s,t,{schreck:phase==='schreck',flug:phase==='flug',tasche:phase!=='schreck'&&phase!=='wahl',licht});if(phase==='schreck'&&q<1.6){R(g,'#fbd28a',214,26,4,15);R(g,'#fbd28a',214,45,4,4)}}
      else{male(g,150,56,4,t,{licht:true,bein:false});}
      Bilder.raster(g,256,104);setTimeout(bild,ruhe?400:60)};bild();
    const schritt=(text,...l)=>{h.textContent=Ü(text);in_.replaceChildren(...l);f.scrollTop=0;h.focus({preventScroll:true})};
    const kn=(t,z,tun,k)=>{const b=Pikto(el('button',t,k),z);delete b.dataset.nur;b.removeAttribute('title');b.type='button';b.onclick=tun;return b},zurueck=()=>kn('Lieber nicht','zurueck',zu,'leise');
    const los=text=>{setz('flug');fx.perfekt(3);schritt(text);setTimeout(()=>{if(ich!==lauf)return;setz('danke');try{if(!window.geloescht)localStorage.setItem('lidschlag6-kaefer','1')}catch{}fx.sieg();const b=kn('Gern geschehen','herz',zu,'haupt');schritt('Mina: „Da ist er wieder. Guck, er leuchtet. Das macht er nur, wenn einer hilft.“',b);b.focus({preventScroll:true})},ruhe?1600:2500)};
    const brief=art=>{setz('tasche');fx.weiter();const feld=el('textarea'),vorschau=el('pre'),git=el('a','Direkt an uns','kn haupt'),text=()=>meldung(art,feld.value.trim().replace(/\s+/g,' ')),neu=()=>{const t=text();vorschau.textContent=t;git.href=projekt()+'?title='+encodeURIComponent(`[${art[0]}] ${Ü(art[2])}`)+'&body='+encodeURIComponent(t)};
      feld.maxLength=400;feld.rows=2;feld.placeholder=Ü('Magst du mehr erzählen? Muss nicht sein.');feld.setAttribute('aria-label',Ü('Magst du mehr erzählen? Muss nicht sein.'));feld.oninput=neu;neu();vorschau.tabIndex=0;vorschau.setAttribute('aria-label',Ü('Das steht im Brief, mehr nicht:'));
      git.target='_blank';git.rel='noopener noreferrer';Pikto(git,'brief');git.onclick=()=>setTimeout(()=>{if(ich===lauf)los('Mina: „Auf GitHub noch auf Absenden tippen, dann ist er da.“')},60);
      const kopie=kn('Kopieren','name',async()=>{try{await navigator.clipboard.writeText(vorschau.textContent);los('Kopiert. Füg es ein, wo du uns schreibst.')}catch{const r=document.createRange();r.selectNodeContents(vorschau);const s=getSelection();s.removeAllRanges();s.addRange(r);vorschau.focus();h.textContent=Ü('Der Text ist markiert. Jetzt noch kopieren.')}}),
        teil=navigator.share&&matchMedia('(pointer:coarse)').matches?[kn('Teilen','teilen',async()=>{try{await navigator.share({title:'Lidschlag',text:vorschau.textContent});los('Mina: „Und ab die Post!“')}catch(e){if(e?.name!=='AbortError')kopie.click()}})]:[],r=el('div','','reihe');r.append(git,...teil,kopie,zurueck());
      schritt('Mina: „Ich pack ihm die Posttasche.“',feld,el('p','Auf GitHub kann das jeder lesen. Schreib keine Namen, Adressen oder Telefonnummern hinein. Wenn du noch ein Kind bist, lass deine Eltern abschicken.','leise'),el('p','Das steht im Brief, mehr nicht:','leise'),vorschau,r,el('p','„Direkt an uns“ öffnet GitHub mit diesem Text. Dort brauchst du ein Konto. Beim Teilen suchst du selbst aus, wer es bekommt.','leise'))};
    setTimeout(()=>{if(ich===lauf&&phase==='schreck')setz('wahl')},1700);const wahl=el('div','','wahl');wahl.append(...ARTEN.map(a=>kn(a[2],a[1],()=>brief(a))),zurueck());schritt('Mina: „Ein Käfer! Wo hat er dich gezwickt?“',wahl)}

  /* ---------- Einhängen ---------- */
  const st=document.createElement('style');st.textContent=`
button.kaefer:not(#a#b){display:flex;flex-direction:column;align-items:center;justify-content:end;gap:1px;width:100%;max-width:560px;min-height:58px;margin:4px 0 0;padding:2px 0 4px;background:none;box-shadow:none;border:0;color:#d8cdc6;font:400 17px/1 "Jersey 15",monospace;cursor:pointer}button.kaefer canvas{width:min(100%,340px);height:36px;object-fit:contain;image-rendering:pixelated}button.kaefer:not(.klein) canvas{width:100%;object-position:50% 100%;border-bottom:3px dotted #5a2a5a;margin-bottom:5px}button.kaefer:focus-visible{outline:3px solid #f0a062}
button.kaefer.klein:not(#a#b){flex-direction:row;width:auto;justify-self:center;align-self:center;border:0;gap:8px;min-height:44px;padding:2px 10px}button.kaefer.klein canvas{width:40px}
#kaeferFach{position:fixed;inset:0;z-index:21;overflow:auto;background:#170d22;color:#fff3cf;display:flex;flex-direction:column;align-items:center;gap:10px;padding:0 0 max(16px,env(safe-area-inset-bottom));text-align:center;font:22px/1.1 VT323,monospace}#kaeferFach>canvas{flex:none;width:min(100%,720px,calc(36dvh*256/104));aspect-ratio:256/104;image-rendering:pixelated;background:#0b0712;border-bottom:4px solid #5a2a5a}
#kaeferFach h2{margin:4px 0 0;padding:0 14px;max-width:24em;font:400 clamp(23px,6.4vw,30px)/1.08 "Jersey 15",monospace;color:#fbd28a;text-wrap:balance;outline:0}#kaeferFach .inhalt{width:min(100%,560px);padding:0 16px;display:flex;flex-direction:column;gap:9px}
#kaeferFach :is(button,.kn):not(#a){display:flex;align-items:center;justify-content:flex-start;gap:14px;min-height:52px;padding:8px 14px;margin:0;border:0;background:#5a2a5a;color:#fff3cf;box-shadow:inset 0 -4px 0 #0006;font:400 21px/1.05 "Jersey 15",VT323,monospace;text-align:left;text-decoration:none;cursor:pointer;overflow-wrap:anywhere}#kaeferFach :is(button,.kn).haupt:not(#a){background:#f0a062;color:#241333}#kaeferFach button.leise:not(#a){background:#3a1c48}#kaeferFach :is(button,.kn,textarea,pre):focus-visible{outline:3px solid #f0a062;outline-offset:2px}
#kaeferFach .kn[data-p]::before{content:"";flex:none;height:22px;width:calc(22px*var(--pw));background:currentColor;-webkit-mask:var(--p) center/contain no-repeat;mask:var(--p) center/contain no-repeat}
#kaeferFach .wahl{display:grid;gap:8px}#kaeferFach .reihe{display:grid;grid-template-columns:1fr 1fr;gap:8px}#kaeferFach .reihe .haupt{grid-column:1/-1;justify-content:center}#kaeferFach .reihe>:last-child:nth-child(even){grid-column:auto}#kaeferFach .reihe>:last-child:nth-child(4){grid-column:1/-1}
#kaeferFach textarea{width:100%;box-sizing:border-box;resize:none;border:3px solid #5a2a5a;background:#0b0712;color:#fff3cf;font:22px/1.15 VT323,monospace;padding:8px;user-select:text;-webkit-user-select:text}#kaeferFach textarea::placeholder{color:#a79ca0;opacity:1}#kaeferFach pre{margin:0;padding:10px;background:#241333;color:#d8cdc6;font:18px/1.15 VT323,monospace;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text}#kaeferFach p{margin:0}#kaeferFach p.leise{font-size:18px;color:#d8cdc6}.gross #kaeferFach :is(pre,p.leise){font-size:22px}
@media(orientation:landscape) and (max-height:480px){#kaeferFach .wahl{grid-template-columns:1fr 1fr}#kaeferFach button:not(#a){min-height:46px;font-size:19px}}
@media(min-width:721px){#kaeferFach{justify-content:safe center}}`;document.head.append(st);
  const start=$('start'),karte=$('karte');
  if(start){const b=knopf();b.id='kaeferKnopf';start.append(b)}
  if(karte){const guck=()=>{if(karte.hidden||karte.querySelector('.kaefer'))return;const feld=karte.querySelector(':scope>.feld');if(karte.classList.contains('start')&&feld)feld.append(knopf());else if([...karte.querySelectorAll('h2')].some(h=>h.textContent===Ü('Das hat nicht geklappt')))karte.append(knopf(true))};new MutationObserver(guck).observe(karte,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class']});guck()}
  return{oeffne,zu,knopf,offen:()=>!!fach,meldung,ARTEN,probe:t=>probeText=String(t).slice(0,900),neu:()=>{for(const k of pfade)k.b.lastChild.textContent=Ü('Käfer melden')}};
})();
