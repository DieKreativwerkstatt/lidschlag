/* Nachtlicht: Im Dunkeln spielen strengt die Augen an, und die Kamera sieht kaum etwas. Darum bittet Mina einmal um Licht,
   und der Bildschirmrand leuchtet ruhig und warm, bis es wieder hell ist. Ein Notbehelf, die Lampe im Zimmer bleibt besser.
   Gemessen wird nur bei „Automatisch“ und solange die Kamera ohnehin läuft. Es bleibt eine einzige Zahl, kein Bild */
const Nachtlicht=(()=>{
const WAHL=['auto','an','aus'],NAME={auto:'Automatisch',an:'Immer an',aus:'Aus'},TAKT=2000,B=48,H=36;
/* Helligkeit 0 bis 255. Unter 45 leidet bei körnigem Kamerabild das Lesen der Mienen. Dazwischen ändert sich nichts, damit nichts flattert */
const DUNKEL=45,HELL=65,HOECHSTENS=100;
let wahl='auto',o={},g,ruf,strom=null,letzte=-1,wert=null,zahl=0,dunkel=false,ab=HELL,rueck=0,heller=-1e9,gipfel=0,fort=0,geduld=0,gesagt=false,offen=false,leuchtet=false,ms=0,mal=0;
try{const w=localStorage.getItem('lidschlag6-nachtlicht');if(WAHL.includes(w))wahl=w}catch{}
const video=()=>document.getElementById('kamera');
/* Hell genug ist es, wenn das Gesicht hell ist ODER das ganze Bild. Dunkle Haut in einem hellen Zimmer ist kein dunkles Zimmer,
   und gegen ein helles Fenster im Rücken hilft kein Leuchtrand */
function miss(v){
  g??=Object.assign(document.createElement('canvas'),{width:B,height:H}).getContext('2d',{willReadFrequently:true,alpha:false});
  g.drawImage(v,0,0,B,H);const d=g.getImageData(0,0,B,H).data,hell=(x0,y0,x1,y1)=>{let s=0,n=0;for(let y=Math.max(0,y0|0);y<Math.min(H,y1);y++)for(let x=Math.max(0,x0|0);x<Math.min(B,x1);x++){const i=(y*B+x)*4;s+=d[i]*.3+d[i+1]*.59+d[i+2]*.11;n++}return n?s/n:0};
  let l=[];try{l=(o.gesichter?.()||[]).filter(f=>f&&f.g>0&&f.x>=0&&f.x<=1&&f.y>=0&&f.y<=1)}catch{}
  const q=v.videoWidth/v.videoHeight,ge=l.length?l.reduce((s,f)=>s+hell((f.x-f.g*.4)*B,(f.y-f.g*q*.45)*H,(f.x+f.g*.4)*B,(f.y+f.g*q*.45)*H),0)/l.length:hell(B*.3,H*.2,B*.7,H*.75); // noch kein Gesicht gefunden: die Bildmitte
  return Math.max(ge,hell(0,0,B,H)*.75)}
function urteil(h){
  wert=wert===null?h:wert+(h-wert)*.5;
  if(!dunkel){zahl=wert<DUNKEL?zahl+1:0;if(zahl<2)return;dunkel=true;zahl=0;
    /* Gleich nach dem Ausgehen wieder dunkel: Dann war es der Leuchtrand selbst, der hell gemacht hat. Beim nächsten Mal muss es heller sein, beim dritten bleibt er an */
    if(performance.now()-heller<16000)ab=++rueck>1?999:Math.max(HELL,Math.min(HOECHSTENS,gipfel+15));
    if(!gesagt){offen=true;geduld=4}}
  else{zahl=wert>ab?zahl+1:0;if(zahl<2)return;dunkel=false;zahl=0;offen=false;heller=performance.now();gipfel=wert}
  zeige()}
function vergiss(){strom=null;wert=null;zahl=0;ab=HELL;rueck=0;heller=-1e9;offen=false;if(dunkel){dunkel=false;zeige()}}
function takt(){
  if(document.hidden||wahl!=='auto')return;if(offen)sage();
  const v=video(),s=v?.srcObject;
  if(!s?.active||v.readyState<2||!v.videoWidth){if(++fort===4)vergiss();return} // kurze Kamerapausen ändern nichts
  fort=0;if(s!==strom){strom=s;letzte=-1;return} // die Kamera braucht am Anfang einen Moment für ihre Belichtung
  if(v.currentTime===letzte)return;letzte=v.currentTime;
  const t=performance.now();try{urteil(miss(v))}catch{}ms+=(performance.now()-t-ms)/++mal}
/* ---------- Anzeigen ---------- */
/* Die Seite rückt dabei um 8 % zusammen. So liegt das Licht neben Schrift und Knöpfen und nicht darüber, und es ordnet sich nichts neu an.
   Beide Teile hängen neben body, damit sie nicht mitschrumpfen */
function baue(){
  const s=document.createElement('style'),v=(r,k)=>`linear-gradient(${r},#ffd9a0 calc(${k} + 2.8%),#ffd9a0a8 calc(${k} + 4%),#ffc98030 calc(${k} + 5.6%),#ffc98000 calc(${k} + 8%))`;
  s.textContent=`body{transition:transform 4s ease-in-out}.nachtlicht body{transform:scale(.92)}
#nachtlicht{position:fixed;inset:0;z-index:8;pointer-events:none;opacity:0;visibility:hidden;transition:opacity 4s ease-in-out,visibility 0s 4s;background:${v('to right','env(safe-area-inset-left,0px)')},${v('to left','env(safe-area-inset-right,0px)')},${v('to bottom','0px')},${v('to top','env(safe-area-inset-bottom,0px)')}}.nachtlicht #nachtlicht{opacity:1;visibility:visible;transition:opacity 4s ease-in-out}
#nachtruf{position:fixed;z-index:9;pointer-events:none;transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:min(84vw,30em);padding:.4em .7em;text-align:center;background:#241333f2;color:#fff3cf;border:3px solid #f0a062;font:clamp(20px,3.4vmin,34px)/1.1 VT323,monospace;opacity:0;transition:opacity .6s}#nachtruf.an{opacity:1}`;
  document.head.append(s);
  const rand=document.createElement('div');rand.id='nachtlicht';rand.setAttribute('aria-hidden','true');
  ruf=document.createElement('div');ruf.id='nachtruf';ruf.setAttribute('role','status');document.documentElement.append(rand,ruf)}
/* Nur einmal, und möglichst nicht mitten in eine Aufgabe hinein. Länger als 8 Sekunden wartet Mina aber nicht, denn ohne Licht klappt die Aufgabe vielleicht nie */
function sage(){
  if(o.stoert?.()&&geduld-->0)return;offen=false;gesagt=true;const b=document.getElementById('bild')?.getBoundingClientRect();
  ruf.style.left=(b?b.left+b.width/2:innerWidth/2)+'px';ruf.style.top=`calc(${Math.max(0,b?.top||0)+62}px + env(safe-area-inset-top,0px))`;
  ruf.textContent=Ü(o.viele?.()?'Mina: „Macht uns ein Licht an, ich seh euch kaum.“':'Mina: „Mach uns ein Licht an, ich seh dich kaum.“');ruf.classList.add('an');setTimeout(()=>ruf.classList.remove('an'),7000)}
function zeige(){const an=wahl==='an'||wahl==='auto'&&dunkel;if(ruf)document.documentElement.classList.toggle('nachtlicht',an);if(!an)ruf?.classList.remove('an');if(an!==leuchtet){leuchtet=an;o.beiWechsel?.(an)}}
/* ---------- Für die Seiten ---------- */
/* gesichter: Liste {x,y,g} im Kamerabild, alles 0 bis 1. viele: mehrere Leute. stoert: gerade nicht reinreden. beiWechsel: Leuchten an oder aus */
function start(optionen={}){o=optionen;baue();zeige();setInterval(takt,TAKT)}
const text=()=>Ü('Nachtlicht: {0}',Ü(NAME[wahl]));
function weiter(){wahl=WAHL[(WAHL.indexOf(wahl)+1)%3];if(!window.geloescht)try{localStorage.setItem('lidschlag6-nachtlicht',wahl)}catch{}vergiss();zeige();return wahl}
return{start,weiter,text,leuchtet:()=>leuchtet,zustand:()=>({wahl,wert,dunkel,leuchtet,ab,rueck,gesagt,ms,mal})}; // zustand: zum Prüfen
})();
