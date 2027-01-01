/* Zu zweit und Sofa: Vor dem ersten Tippen darf kein Browser Musik spielen. Darum schaltet der erste Tipp immer den Fernseher ein, mit Ton. Läuft die Musik schon, kommt die Tafel nicht */
(()=>{
const satz='Antippen: Fernseher an';for(const[k,t]of Object.entries({en:'Tap to switch on the telly',fr:'Touche pour allumer la télé',nl:'Tik om de tv aan te zetten',pl:'Dotknij, żeby włączyć telewizor',ro:'Atinge ca să pornești televizorul',it:'Tocca per accendere il televisore',es:'Toca para encender la tele',pt:'Toca para ligar a televisão'}))TEXTE[k][satz]??=t;
let stumm=false;try{stumm=sessionStorage.getItem('tonwahl')==='0'}catch{}if(stumm)return;
setTimeout(()=>{if(Musik.laeuft())return;
  const s=document.createElement('style');s.textContent=`#anmachen{position:fixed;inset:0;z-index:30;width:100%;height:100%;border:0;border-radius:0;box-shadow:none;margin:0;padding:0 16px;background:#170d22f4;display:grid;place-content:center;justify-items:center;font:400 clamp(28px,7.5vw,46px)/1.1 "Jersey 15",monospace;color:#fff3cf;text-align:center;cursor:pointer}#anmachen:focus-visible{outline:0}#anmachen span::before{content:"▶";display:block;font-size:1.7em;line-height:1;color:#f0a062;margin-bottom:.15em}@media(prefers-reduced-motion:no-preference){#anmachen span{animation:atmen 2.6s ease-in-out infinite}}@keyframes atmen{50%{opacity:.55}}`;document.head.append(s);
  const vorher=document.activeElement,b=document.createElement('button');b.id='anmachen';b.type='button';const t=document.createElement('span');t.textContent=Ü(satz);b.append(t);document.body.append(b);b.focus({preventScroll:true});
  const weg=()=>{clearInterval(uhr);b.remove();vorher?.focus?.({preventScroll:true})},uhr=setInterval(()=>{if(Musik.laeuft())weg()},200);
  b.addEventListener('keydown',e=>{if(e.key!=='Tab')e.stopPropagation()});
  b.onclick=()=>{Musik.wecke();Musik.fx.an();weg()}},250);
})();
