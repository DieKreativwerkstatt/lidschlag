/* Der Abspann: erst vier Karten zur leisen Nachtfahrt, beim großen Einsatz der Musik der Titel, dann rollen alle Mitwirkenden durch.
   Spielt nach „Deine Sendung“ und liegt danach unter „Mehr Spielarten“. Überspringen geht immer */
const Abspann=(()=>{
  const B=Bilder;let H={},fach=null,wache=0,lauf=0;
  /* Sekunden im Musikstück: großer Einsatz, Wechsel nach Dur, letzter Ton, Ende */
  const Z={titel:30.7,hell:41.3,schluss:63.6,ende:78.6};
  /* Was das ganze Projekt bis zur 7.1 verbraucht hat: Tokens gezählt und gerundet, der Strom ist nur geschätzt, möglich sind 20 bis 210 */
  const VERBRAUCH=[2e9,100];
  const karten=()=>[['','Das war eine Sendung von Halde 9.'],['In der Hauptrolle',H.name()||'du',H.gesicht()?'Gespielt mit dem eigenen Gesicht':'Gespielt mit den eigenen Fingern'],['Mit','Mina, Rost und Oma Edda'],['Mastermind','Die Kreativwerkstatt','Idee und Herz']];
  const rolle=()=>[
    ['Es spielten',[['Mina','zieht den Bollerwagen'],['Rost','bellt, meint es aber nicht so'],['Oma Edda','klebt Pflaster auf Scheiben'],['Frau Krall','hat das Formular noch'],['Argus Sieben','hat alles gesehen'],['Onkel Funk','redet noch'],['Das Auge','blinzelt jetzt auch'],['Eine Kuh','Wirklich.']]],
    ['Gebaut von','Claude, einer KI von Anthropic, in vielen Rollen: Koordination, Geschichte, Zu zweit und Sofa, Technik, leichter Einstieg, Sprachen, Gegenprüfung, Trailer und Musik'],
    ['Streng geprüft von','einem Scout, der selten lächelt, und einer Jury mit frischen Augen, beides Rollen von Claude'],
    ['Getestet von','der Kreativwerkstatt, mit echtem Gesicht. Und von dir.'],
    ['Danke an','MediaPipe von Google, die Schriften Jersey 15, VT323 und Sixtyfour und das Orchester aus FluidR3 GM'],
    ...(VERBRAUCH?[['Verbraucht wurden',Ü('rund {0} Tokens und ungefähr {1} Kilowattstunden Strom. Danke, ihr Tokens. Ihr wart viele.',...VERBRAUCH.map(z=>z.toLocaleString(Sprache())))]]:[]),
    ['Nicht gespeichert wurde','in dieser Geschichte auch nur ein einziges Kamerabild.']];
  const el=(a,t,k)=>{const e=document.createElement(a);if(t)e.textContent=Ü(t);if(k)e.className=k;return e};
  const zu=()=>{lauf++;clearInterval(wache);Musik.einmalAus();fach?.remove();fach=null};
  async function zeig(){
    zu();const id=lauf,spur=Musik.spur(),ruhe=H.ruhe(),f=fach=el('div');f.id='abspann';f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.setAttribute('aria-label',Ü('Mitwirkende'));
    const c=el('canvas');c.width=256;c.height=192;c.setAttribute('aria-hidden','true');const g=c.getContext('2d',{willReadFrequently:true}),himmel=el('div','','himmel'),rolleEl=el('div','','rolle'),karte=el('div','','karte'),reihe=el('div','','reihe');
    for(const[h,t]of rolle()){const s=el('section');s.append(el('h3',h));if(typeof t==='string')s.append(el('p',t));else for(const[a,b]of t){const z=el('p','','wer');z.append(el('b',a),el('span',b));s.append(z)}rolleEl.append(s)}
    himmel.append(rolleEl,karte);let weiter=false;const weg=H.knopf('Überspringen',()=>weiter=true);weg.dataset.nur='';weg.title=Ü('Überspringen');reihe.append(weg);f.append(c,himmel,reihe);document.body.append(f);weg.focus({preventScroll:true});
    f.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')weg.click()};f.onkeyup=e=>e.stopPropagation();
    /* Musik: das eingespielte Stück. Lädt es nicht, spielt der Synthesizer */
    let t=0,an=false,halt=false;Musik.spiele('stille');
    const spiele=async()=>{const ok=await Musik.einmal('abspann',t);if(id!==lauf||halt)return Musik.einmalAus();an=ok;if(ok)Musik.spiele(null);else Musik.spiele('morgen')};
    await Promise.race([Musik.hole('abspann'),new Promise(ok=>setTimeout(ok,2500))]);if(id!==lauf)return;await spiele();if(id!==lauf)return;
    wache=setInterval(()=>{const h=H.pause()||document.hidden;f.hidden=H.pause();if(h===halt)return;halt=h;if(h)Musik.einmalAus();else{void spiele();weg.focus({preventScroll:true})}},150);
    const K=karten(),S=[...rolleEl.children];let bild=-1,nr=-2,strecke=0;
    const setz=n=>{if(n===nr)return;nr=n;karte.classList.remove('da');karte.classList.toggle('titel',n===4);karte.classList.toggle('letzte',n===5);
      if(n<0||n===-1){karte.replaceChildren();return}
      const l=n<4?K[n]:n===4?['','LIDSCHLAG','Gespielt mit dem eigenen Gesicht']:['','Und für einen sehr guten Hund.'];if(n===4&&!H.gesicht())l[2]='Gespielt mit den eigenen Fingern';
      karte.replaceChildren(...l.map((x,i)=>x?el(i===1?'strong':'small',x):null).filter(Boolean));void karte.offsetWidth;karte.classList.add('da')};
    await H.bis(dt=>{t+=dt;
      setz(t<1.5?-1:t<Z.titel-.4?(x=>x%1<.9?Math.min(3,x|0):-1)((t-1.5)/((Z.titel-2)/4)):t<Z.titel?-1:t<Z.titel+3.8?4:t<Z.schluss?-1:t<Z.ende-1.5?5:-1);
      const a=Z.titel+3.6,e=Z.schluss-.6,x=Math.max(0,Math.min(1,(t-a)/(e-a)));rolleEl.hidden=t<a||t>=e;
      if(!rolleEl.hidden){if(ruhe){const n=Math.min(S.length-1,x*S.length|0);S.forEach((s,i)=>s.hidden=i!==n);rolleEl.classList.add('steht')}
        else{strecke=himmel.clientHeight+rolleEl.scrollHeight;rolleEl.style.transform=`translateY(${Math.round(himmel.clientHeight-x*strecke)}px)`}}
      if(t-bild>=.045){bild=t;const[n,p]=t<Z.titel?['nacht',{fahrt:1}]:t<Z.schluss?['nacht',{oben:1,stern:H.stern()}]:['halde',{an:1,ruht:1,mina:1,rost:1,stern:H.stern()}];B.male(g,n,t,{hp:1,hit:0,talk:0,F:Film.leer,ruhe,...p})}
      f.classList.toggle('hell',t>Z.hell&&t<Z.schluss);f.classList.toggle('aus',t>Z.ende-1.4);return weiter||t>=Z.ende});
    if(id!==lauf)return;zu();if(spur)Musik.spiele(spur);H.danach?.()}
  return{binde(h){H=h},zeig,zu,offen:()=>!!fach,Z}})();
