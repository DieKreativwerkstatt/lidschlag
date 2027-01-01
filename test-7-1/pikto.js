/* Bildzeichen für Knöpfe, selbst gepixelt. Was jeder kennt (Abspielen, Neustart, Ausgang, Pfeile, Zahnrad), steht ohne Wort da.
   Der Name bleibt im Knopf, nur unsichtbar: Vorleseprogramme lesen ihn weiter vor */
/* „Große Schrift, mehr Zeit“: Text ein Fünftel größer, doppelte Lesezeit, und jedes Bildzeichen zeigt sein Wort. Gilt für alle drei Seiten */
const Gross={an:false,worte:{zahn:'Einstellungen',ton:'Ton',voll:'Vollbild',vor:'Überspringen',pause:'Pause',halt:'Pause'},
  zeige(an=Gross.an){Gross.an=an;document.body.classList.toggle('gross',an);for(const k in Gross.worte){const b=document.getElementById(k);if(b)b.dataset.wort=Ü(Gross.worte[k])}},
  wechsle(){Gross.zeige(!Gross.an);if(!window.geloescht)try{localStorage.setItem('lidschlag6-gross',Gross.an?1:0)}catch{}}};
try{Gross.an=localStorage.getItem('lidschlag6-gross')==='1'}catch{}Gross.zeige();
const GROSSCSS=`
.gross :is(#zahn,#leiste button,#knoepfe button):not(#a#b){width:auto;min-width:44px;padding:5px 6px 6px}.gross :is(#zahn,#leiste button,#knoepfe button)::after{content:attr(data-wort);display:block;margin-top:3px;font:400 15px/1 "Jersey 15",monospace}.gross :is(#leiste,#knoepfe) svg:not(.note),.gross #zahn svg{margin:auto}
.gross #titel:not([hidden])~:is(#zahn,#leiste) :is(svg,i){margin:0}.gross #titel:not([hidden])~#zahn:not(#a#b),.gross #titel:not([hidden])~#leiste #ton:not(#a#b){display:flex;align-items:center;gap:6px}.gross #titel:not([hidden])~#zahn::after,.gross #titel:not([hidden])~#leiste #ton::after{margin:0}.gross .start .gitter button[data-nur]:not(#a#b){flex-direction:column;gap:5px;font-size:18px!important;overflow-wrap:normal}.gross :is(#tasten,.tasten) button[data-nur]:not(#a#b){flex-direction:column;gap:1px;font-size:15px!important}.gross :is(#tasten,.tasten) button[data-nur]:not(#a#b)::before{height:17px;width:calc(17px*var(--pw))}
.gross #titel span{padding-left:calc(44px + 13ch)}@media(max-width:1000px){.gross #titel span{visibility:hidden}}
.gross :is(#text,#start>p,#einstellungen>p,#mehrFach>p){zoom:1.2}.gross :is(#karte,#codeFach) p{zoom:1.15}`;
const Pikto=(()=>{
  const B={
  play:['..##........','..####......','..######....','..########..','..##########','..##########','..########..','..######....','..####......','..##........'],
  neu:['....#####.#.','..##.....##.','.##.....###.','.#..........','#...........','#..........#','#..........#','.#........#.','.##......##.','..##....##..','....####....'],
  ausgang:['..............########','........###...#......#','........###...#......#','.#.#....###...#......#','..#....####...#......#','#####.######..#......#','#...###.##.##.#......#','#...#...##....#....#.#','#####..####...#......#','######.##.##..#......#','.#..#.##...##.#......#','.#..#.#.......#......#'],
  zurueck:['.....#......','....##......','...###......','..##########','.###########','..##########','...###......','....##......','.....#......'],
  links:['.....#......','....##......','...###......','..##########','.###########','..##########','...###......','....##......','.....#......'],
  rechts:['......#.....','......##....','......###...','##########..','###########.','##########..','......###...','......##....','......#.....'],
  hoch:['.....#.....','....###....','...#####...','..#######..','.#########.','....###....','....###....','....###....','....###....'],
  runter:['....###....','....###....','....###....','....###....','.#########.','..#######..','...#####...','....###....','.....#.....'],
  rad:['....###....','.#..###..#.','###########','.####.####.','..##...##..','###.....###','###.....###','..##...##..','.####.####.','###########','.#..###..#.','....###....'],
  gesicht:['..########..','.#........#.','#..........#','#..##..##..#','#..##..##..#','#..........#','#..#....#..#','#...####...#','.#........#.','..########..'],
  zwei:['.###....###.','#####..#####','#.#.#..#.#.#','#####..#####','#...#..#...#','.###....###.','............','####....####','#####..#####'],
  sofa:['..########..','.##########.','.##########.','##.######.##','##.######.##','############','############','.#........#.'],
  tasten:['############','#..........#','#.#.#.#.#..#','#..........#','#.#.#.#.#..#','#..........#','#..######..#','############'],
  mehr:['####..####','####..####','####..####','####..####','..........','..........','####..####','####..####','####..####','####..####'],
  code:['..####......','.##..##.....','.#....#.....','.#....######','.##..###.#.#','..####...#.#'],
  buch:['####....####','#...#..#...#','#....##....#','#.##.##.##.#','#....##....#','#.##.##.##.#','#....##....#','####.##.####','...######...'],
  zelt:['.....##.....','.....####...','.....#......','....###.....','...##.##....','..##...##...','..#..#..#...','.##..#..##..','.#..###..#..','##..###..##.','#...###...#.'],
  ruhe:['............','............','..##....##..','.#..#..#..#.','#....##....#','............','############','............','............'],
  ohr:['...#####....','..##...##...','.##.....##..','.#..###..#..','.#.##.#..#..','....#.#..#..','....##..##..','...#...##...','...#..##....','...####.....'],
  mond:['....###...#.','..###....###','.###......#.','.##.........','###.........','###.........','###......#..','.###....##..','.#########..','...#####....'],
  name:['.........##.','........####','.......####.','......####..','.....####...','....####....','...####.....','..####......','..##........','............','############'],
  uhr:['...######...','..#......#..','.#...#....#.','#....#.....#','#....#.....#','#....####..#','#..........#','.#........#.','..#......#..','...######...'],
  tausch:['.......##...','.#########..','##########..','.......##...','............','...##.......','..##########','..#########.','...##.......'],
  herz:['.##...##.','####.####','#########','#########','.#######.','..#####..','...###...','....#....'],
  film:['############','#.#.#..#.#.#','############','#..........#','#...##.....#','#...####...#','#...####...#','#...##.....#','#..........#','############','#.#.#..#.#.#','############'],
  teilen:['....##....','...####...','..######..','....##....','....##....','###.##.###','#...##...#','#...##...#','#........#','#........#','##########'],
  funk:['.#........#.','#..#....#..#','#.#......#.#','#.#..##..#.#','#.#..##..#.#','#.#......#.#','#..#.##.#..#','.#...##...#.','.....##.....','....####....'],
  brief:['############','##........##','#.#......#.#','#..#....#..#','#...####...#','#..........#','#..........#','############'],
  auge:['....####....','..##....##..','.#...##...#.','#...####...#','#...####...#','.#...##...#.','..##....##..','....####....'],
  tag:['..#......#..','..#......#..','############','#..........#','############','#..........#','#.##.##.##.#','#..........#','#.##.##.##.#','#..........#','############'],
  kamera:['.........#..','#######.##..','#######.###.','###########.','###########.','#######.###.','#######.##..','.........#..']};
  /* Text auf dem Knopf (deutsch) → [Zeichen, 1 = Zeichen reicht allein] */
  const ZU={'Weiterspielen':['play',1],'Von vorn':['neu',1],'Kapitel neu':['neu',1],'Noch mal':['neu',1],'Zum Titel':['ausgang',1],'Zurück zum Hauptmenü':['ausgang',1],'Zurück':['zurueck',1],'Links':['links',1],'Rechts':['rechts',1],'Hoch':['hoch',1],'Runter':['runter',1],'Einstellungen':['rad',1],
  'Zu zweit mit Gesicht':['zwei'],'Allein mit Mina':['gesicht'],'Mit Gesicht spielen':['gesicht'],'Gesicht neu einmessen':['gesicht'],'Gesicht einrichten':['gesicht'],'Probelauf':['gesicht'],'Zu zweit mit Tasten':['tasten'],'Allein mit Tasten':['tasten'],'Mit Tasten spielen':['tasten'],'Probieren ohne Kamera':['tasten'],'Code eingeben':['code'],'Los, alle aufs Sofa':['sofa'],'Hinsetzen':['sofa'],'Andere Leute':['tausch'],'Rollen tauschen':['tausch'],
  'Ohne Wackeln und Blitze':['ruhe'],'ASMR-Geräusche':['ohr'],'Eure Namen':['name'],'Dein Name':['name'],'Losfahren':['play'],'Losspielen':['play'],'Zum Zelt':['zelt'],'Ins Zelt':['zelt'],'Weiterfahren':['play'],'Noch ein Herz':['herz'],'Neu einrichten':['gesicht'],'Kamera aus':['kamera'],'Deine Sendung':['film'],'Zweite Sendung':['funk'],'Blickpost':['brief'],'Annehmen':['uhr'],'Abschicken':['teilen'],'Zurückgucken':['gesicht'],'Mit Gesicht':['gesicht'],'Mit Tasten':['tasten'],'Film mitnehmen':['teilen'],'Überspringen':['rechts'],'Weiter':['rechts',1],'Eine Minute':['uhr'],'Blickduell':['zwei'],'Dauerglotzen':['auge'],'Mitwirkende':['herz']};
  let css='';for(const[n,z]of Object.entries(B)){const w=Math.max(...z.map(r=>r.length)),h=z.length;let d='';z.forEach((r,y)=>{for(const m of r.matchAll(/#+/g))d+=`M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`});
    const u=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' shape-rendering='crispEdges'><path d='${d}'/></svg>`)}")`;css+=`[data-p=${n}]{--p:${u};--pw:${w/Math.max(h,10)}}`}
  const s=document.createElement('style');s.textContent=css+GROSSCSS+`
button[data-p]{display:inline-flex;align-items:center;justify-content:center;gap:9px}button[data-p][hidden]{display:none}button[data-p]:not(#a#b)::before{content:"";opacity:1;margin:0;flex:none;height:22px;width:calc(22px*var(--pw));background:currentColor;-webkit-mask:var(--p) center/contain no-repeat;mask:var(--p) center/contain no-repeat}
body:not(.gross) button[data-nur]:not(#a#b){font-size:0!important;gap:0}body:not(.gross) button[data-nur]:not(#a#b)::before{height:28px;width:calc(28px*var(--pw))}button[data-nur] kbd{font-size:18px;order:2;margin:0 0 0 8px}button[data-p=ausgang]:not(#a#b)::before{background:#9be0b8;height:36px;width:calc(36px*var(--pw))}
@media(forced-colors:active){button[data-p]:not(#a#b)::before{background:ButtonText}}`;document.head.append(s);
  /* Hängt das Zeichen an einen Knopf. t ist der deutsche Text */
  return(b,t)=>{const z=ZU[t]||(B[t]?[t]:null);if(!z)return b;b.dataset.p=z[0];if(z[1]){b.dataset.nur='';b.title=Ü(t)}return b};
})();
