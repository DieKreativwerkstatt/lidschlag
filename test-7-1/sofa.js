/* Das ganze Sofa: 2 bis 8 Leute, eine Kamera. Zuerst die Spielregeln (ohne Bild, auch zum Prüfen), darunter die Seite.
   Jede Messung kommt über melde(). Gezählt wird, was die Erkennung zuletzt gesehen hat, eine Miene gilt rund eine Sekunde nach.
   Ein Abend besteht aus Auftritten: Oma Edda fängt an, in der Mitte wechseln sich die anderen ab, das Auge kommt zum Schluss */
const Sofa=(()=>{
const POSE=['freundlich','boese','staunen','mund','links','rechts'],MERKE=1.05,WEG=1.6,BALL=1.8,TAKT=.75;
const TUN={freundlich:'Lieb gucken!',boese:'Böse gucken!',staunen:'Brauen hoch!',mund:'Mund auf!',links:'Kopf nach links!',rechts:'Kopf nach rechts!'};
const GEGEN={freundlich:'boese',boese:'freundlich',links:'rechts',rechts:'links'};
/* Wer welche Aufgaben stellt */
const AKT={oma:['kuchen','halb','staunen'],rost:['rost','tennis','boese','leckerli'],krall:['ampel','pass','ernst'],funk:['witz','kuh','welle','echo'],argus:['zeig','anders','licht'],auge:['luege','wechsel']};
const MOTIVE=['freundlich',...Object.values(AKT).flat(),'bunt','geheim','finale','schluss'],WITZE=4;
let zuf=Math.random;const saat=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const leer=()=>({boese:0,freundlich:0,staunen:0,mund:0,spuck:0,lidL:0,lidR:0,steer:0}),wuerfel=l=>l[zuf()*l.length|0];
const misch=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const k=zuf()*(i+1)|0;[l[i],l[k]]=[l[k],l[i]]}return l};
/* Der Ablauf des Abends. Was ihr noch nicht im Album habt, kommt zuerst dran. Wer eine Revanche will, drängelt sich vor */
/* Zwei weitere Filme aus denselben Bausteinen. Der Krimi sucht den Keksdieb und gipfelt im Geheimnis, die Nacht ohne Strom spielt im Dunkeln */
const FILME={krimi:o=>[{h:'argus',l:['zeig',...(o.lang?['licht']:[])]},{h:'krall',l:['pass','ernst']},...(o.lang?[{h:'argus',l:['anders']}]:[]),...(o.n>2?[{h:'geheim',l:['geheim']}]:[]),{h:'auge',l:['luege','finale','schluss']}],
 grusel:o=>[{h:'dunkel',l:['bunt']},{h:'rost',l:['boese','rost',...(o.lang?['tennis']:[])]},{h:'funk',l:['echo',...(o.lang?['welle','kuh']:[])]},...(o.lang?[{h:'dunkel',l:['staunen']}]:[]),{h:'auge',l:['wechsel','finale','schluss']}]};
function plan(o){if(FILME[o.film])return FILME[o.film](o);const kennt=new Set(o.kennt||[]),nimm=(h,k)=>misch(AKT[h].filter(a=>o.n>3||a!=='halb')).sort((a,b)=>kennt.has(a)-kennt.has(b)).slice(0,k);
 let m=misch(['rost','krall','funk','argus']);if(m.includes(o.revanche))m=[o.revanche,...m.filter(h=>h!==o.revanche)];if(!o.lang)m=m.slice(0,2);
 const l=[{h:'oma',l:['freundlich',...(o.lang?nimm('oma',1):[])]},...m.map(h=>({h,l:nimm(h,2)}))];if(o.lang)l.splice(3+(zuf()*2|0),0,{h:'dunkel',l:['bunt']});
 if(o.n>2)l.push({h:'geheim',l:['geheim']}); // kurz vor dem Auge: die Runde mit dem Geheimnis
 return[...l,{h:'auge',l:[...nimm('auge',o.lang?2:1),'finale','schluss']}]}
function neu(o={}){zuf=o.saat?saat(o.saat):Math.random;const n=o.n??4,w={lang:false,frech:false,rate:4,aus:.1,bot:'gut',...o,n};
 if(w.reihen===undefined)w.reihen=n>4?[Math.ceil(n/2),n>>1]:null;const akte=plan(w);
 return{o:w,uhr:0,t:0,strom:60,fotos:0,punkte:0,serie:0,fehl:0,nr:0,auf:null,ende:null,blitz:0,wackel:0,pause:false,akte,akt:-1,schritt:0,host:'oma',buehne:null,kerze:0,alle:akte.reduce((s,a)=>s+a.l.length,0),bilanz:{},
  P:Array.from({length:n},(_,i)=>({i,W:leer(),zeit:{},weg:0,ernst:true,sw:{},schw:{},mit:0,will:'',naechst:zuf()*.4,fort:0,bot:null,st:{freundlich:0,boese:0,staunen:0,mund:0,dreh:0,ernst:0,schnell:0,eigen:0,weg:0,n:0}}))}}
const wert=(W,w)=>w==='links'?-W.steer*1.1:w==='rechts'?W.steer*1.1:W[w];
/* Eine Messung für Person i. In der zweiten Hälfte einer Aufgabe wird das Auge milder */
function melde(G,i,F){const p=G.P[i],A=G.auf;if(!p)return;p.weg=0;Object.assign(p.W,F);const m=A&&!A.fertig?A.t/A.frist:0,mild=m>.7?.55:m>.5?.75:1;
 for(const w of POSE){const v=wert(p.W,w);if(v>(p.sw[w]??.5)*mild)p.zeit[w]=G.uhr;if(A&&!A.fertig)A.spitze[i][w]=Math.max(A.spitze[i][w]||0,v)}
 p.ernst=['freundlich','boese','staunen','mund'].every(w=>p.W[w]<.5);if(A&&!A.fertig){const z=zeigtWas(p);p.st.n++;p.st[z==='links'||z==='rechts'?'dreh':z]++}}
const da=G=>G.P.filter(p=>p.weg<WEG);
const zeigt=(G,p,w)=>p.weg<WEG&&G.uhr-(p.zeit[w]??-9)<Math.max(MERKE,2.2/G.o.rate);
/* Was man dem Gesicht gerade am deutlichsten ansieht */
const zeigtWas=p=>{let b='ernst',v=.5;for(const w of POSE){const x=wert(p.W,w);if(x>=v){v=x;b=w}}return b};
const quote=k=>k<2?k:Math.max(2,Math.ceil(k*.6));
/* Wer eine Miene zweimal nicht hinbekommt (oder wessen Gesicht das Auge schlecht liest), zählt bei ihr nicht mehr mit. Die Hälfte muss es aber immer schaffen */
const noetig=(G,l,w)=>{const k=l.filter(p=>!(p.schw[w]>1)||zeigt(G,p,w)).length;return Math.min(quote(l.length),Math.max(Math.ceil(l.length/2),quote(k)))};
function waehle(G,w){let l=da(G);const g=l.filter(p=>!p.schw[w]&&p.i!==G.zuletzt);if(g.length)l=g;if(G.o.bot==='mit'&&zuf()<.35&&l.some(p=>p.i===0))return G.zuletzt=0;return G.zuletzt=l.length?wuerfel(l).i:0}
/* Zu dritt oder zu viert zählt jeder Einzelne viel mehr. Darum haben kleine Gruppen etwas mehr Zeit und Luft */
const klein=G=>G.o.n<5;
const kette=(l,n)=>{const o=[];while(o.length<n){const w=wuerfel(l);if(w!==o[o.length-1])o.push(w)}return o};
/* Jede Aufgabe besteht aus Teilen: welche Miene, wie lange halten, wie lange der Teil mindestens dauert */
function auftrag(G,a){const n=G.o.n,f=G.o.frech,eng=Math.max(.86,1-G.nr*.01)*(f?.68:1)*(klein(G)&&f?1.14:1);G.nr++;
 const H=(l,s)=>l.map(w=>({w,s})),dreh=zuf()<.5,LR=dreh?['links','rechts','links','rechts']:['rechts','links','rechts','links'];
 const[teile,frist]={freundlich:()=>[H(['freundlich'],1.1),8],leckerli:()=>[H(['freundlich'],1.1),7.5],rettung:()=>[H(['freundlich'],1.6),8.5],boese:()=>[H(['boese'],1.1),7.5],staunen:()=>[H(['staunen'],1.1),7.5],kuh:()=>[H(['mund'],1.1),7.5],
  rost:()=>[H(kette(['boese','freundlich','mund'],3),.6),12.5],licht:()=>[H(LR.slice(0,3),.45),10.5],
  ampel:()=>[[{w:'freundlich',s:.8,min:1.4},{w:'ernst',s:.9,min:1.2},{w:'freundlich',s:.7}],13],pass:()=>[[{w:'ernst',s:2.3,min:3}],8.5],
  witz:()=>[[{w:'ernst',s:1.5,min:3},{w:'freundlich',s:.9}],11.5],echo:()=>[[{w:null,min:3.3},...H(kette(['freundlich','boese','staunen','mund'],3),.45)],15],
  luege:()=>[H(wuerfel([['freundlich','links'],['boese','rechts'],['links','boese'],['rechts','freundlich']]),.8),11.5],wechsel:()=>[H(wuerfel([['freundlich','boese'],['boese','freundlich'],['staunen','boese'],['links','rechts'],['mund','freundlich'],['boese','staunen']]),.8),11],
  finale:()=>[H(kette(POSE,5),.3),14],schluss:()=>[H(['freundlich'],1.5),9],halb:()=>[H(['halb'],1.1),9],anders:()=>[H(['anders'],1.1),8.5],ernst:()=>[[{w:'ernst1',s:1.6,min:4.5}],11.5],zeig:()=>[H(['zeig'],1),9],bunt:()=>[H(['bunt'],.7),10],
  welle:()=>[[{}],0],kuchen:()=>[[{}],0],tennis:()=>[[{}],0],geheim:()=>[[{}],0]}[a]();
 const reihe=a==='welle'||a==='kuchen',A={a,k:0,t:0,frist:reihe?1.8+n*TAKT+(klein(G)?1.2:.8):a==='tennis'?1.4+4*BALL:a==='geheim'?40:frist*(['finale','echo','pass','witz','ernst','licht'].includes(a)?f?.8:1:eng),teile,teil:0,seit:0,fest:new Set,spitze:Array.from({length:n},()=>({})),dreh};
 if(reihe)A.mi=a==='kuchen'?'mund':'staunen';if(['anders','ernst','zeig'].includes(a))A.wer=waehle(G,a==='anders'?'staunen':a==='zeig'?'freundlich':'');
 if(a==='witz')A.witz=G.witz=((G.witz??(zuf()*WITZE|0))+1)%WITZE;if(a==='bunt')A.ziel=n<6?Math.min(3,n):4;
 if(a==='geheim'){A.gw=wuerfel(['mund','boese']);A.wer=waehle(G,A.gw);const kann=['mund','boese','staunen'].filter(w=>!G.P[A.wer].schw[w]);if(kann.length&&!kann.includes(A.gw))A.gw=kann[0];A.ph='zu';A.dran=-1;A.stimmen={}} // nur eine Miene, die die Kamera bei diesem Kissen auch erkennt
 if(a==='tennis'){A.start=dreh?0:1;A.seite=A.start?'rechts':'links';A.punkte=0;A.ball=-1;A.finte=2+(zuf()*2|0)}
 G.auf=A;for(const p of G.P)p.bot=null;return A}
const halbe=(G,A,p)=>(p.i<Math.ceil(G.o.n/2))!==A.dreh?'freundlich':'boese';
const licht=A=>Math.floor((A.t-1.8)/TAKT);
/* Wo sitzt jemand in der Reihe, von 0 links bis 1 rechts? Danach richtet sich, wohin man gucken muss */
const lage=(G,i)=>{const r=G.o.reihen,n=G.o.n;if(!r||n<5)return n<2?.5:i/(n-1);const v=i>=r[0];return((v?i-r[0]:i)+.5)/r[v?1:0]};
const richtung=(G,i,z)=>{const d=lage(G,z)-lage(G,i);return Math.abs(d)<.09?'quer':d>0?'rechts':'links'};
/* Was diese Person jetzt tun soll: eine Miene, 'ernst', 'egal' (irgendeine), 'quer' (irgendwohin) oder nichts */
function will(G,p,A=G.auf){if(!A)return null;const ich=A.wer===p.i;switch(A.a){case'anders':return ich?'staunen':'freundlich';case'ernst':return ich?'ernst':'egal';case'zeig':return ich?'freundlich':richtung(G,p.i,A.wer);case'halb':return halbe(G,A,p);case'bunt':return'egal';case'welle':case'kuchen':return A.mi;case'tennis':return A.seite;case'geheim':return A.ph==='foto'?(ich?A.gw:'freundlich'):null}return A.teile[A.teil].w}
const soll=A=>A.a==='tennis'?A.seite:A.mi||A.teile[A.teil].w;
/* Wer gerade richtig liegt */
function passt(G,p){const A=G.auf;if(!A||A.a==='geheim')return false;if(A.mi)return A.fest.has(p.i);const w=will(G,p);if(!w)return false;
 if(w==='ernst')return p.weg<WEG&&p.ernst&&A.t-A.seit>.5;if(w==='egal')return POSE.some(w=>zeigt(G,p,w));if(w==='quer')return zeigt(G,p,'links')||zeigt(G,p,'rechts');
 if(A.a==='anders'&&A.wer===p.i&&p.W.freundlich>Math.max(.5,p.W.staunen))return false;return zeigt(G,p,w)}
const bunt=G=>new Set(da(G).map(zeigtWas)).size;
/* Probe ohne Kamera: Kissen 1 ist der Mensch und hält den Auslöser. Ohne sein Gesicht gibt es kein Foto */
const mensch=G=>G.o.bot==='mit',ausloeser=G=>!mensch(G)||G.auf.a==='tennis'&&G.auf.ball<0||passt(G,G.P[0]);
/* Gespielte Leute zum Probieren und Prüfen */
function bots(G){const b=G.o.bot;if(b==='echt')return;const A=G.auf,gut=b!=='mittel';
  G.starrt=mensch(G)&&!!A&&!A.fertig&&!A.mi&&A.a!=='bunt'&&A.a!=='tennis'&&A.a!=='geheim'&&A.t-A.seit>2.6&&!!will(G,G.P[0])&&!passt(G,G.P[0]); // alle gucken zu dem, der den Auslöser hat
  for(const p of G.P){if(b==='hand'||mensch(G)&&p.i===0)continue;if(!A||A.fertig||b==='faul'){p.will='';continue}
  if(!p.bot)p.bot={r:gut?.5+zuf()*.7:1+zuf()*1.8,ok:zuf()<(gut?.93:.66),f:zuf()};const r=p.bot.r*(A.teil?.7:1),t=A.t-A.seit;let z='';
  if(A.a==='geheim'){p.will=A.ph==='foto'&&A.t-A.seit>p.bot.r*.8?(p.i===A.wer?A.gw:'freundlich'):A.ph==='rat'&&p.i!==A.wer&&A.licht===(p.bot.f<.62?A.wer:(p.i+1+(p.bot.f*7|0))%G.o.n)?'staunen':'';continue}
  if(A.mi){const w=(A.t-1.8)/TAKT-p.i-(p.bot.r-.5)*(gut?.4:.9);z=w>-.1&&w<1.2?A.mi:''}
  else if(A.a==='tennis'){const k=(A.t-1.4-(p.bot.r-.5)*.8)/BALL;z=k>0?(Math.floor(k)+A.start)%2?'rechts':'links':''}
  else if(t>r){z=will(G,p)||'';if(z==='ernst')z='';else if(z==='quer')z='links';else if(z==='egal')z=A.a==='bunt'?[...POSE,''][(p.i*2+(p.bot.f<.25?2:0)+(A.dreh?1:0))%7]:POSE[p.bot.f*6|0]}
  if(!p.bot.ok&&A.t<p.bot.r+2.5)z=will(G,p)==='ernst'?'freundlich':A.mi?'':p.bot.f<.5?'':'mund';p.will=z}}
function gespielt(G,dt){if(G.o.bot==='echt')return;for(const p of G.P){p.fort-=dt;p.naechst-=dt;if(p.naechst>0)continue;p.naechst+=1/G.o.rate;const selbst=mensch(G)&&p.i===0;
  if(!selbst){if(p.fort<=0&&zuf()<G.o.aus*.35)p.fort=.3+zuf()*1.4;if(p.fort>0||zuf()<G.o.aus*.5)continue}
  const F=leer(),w=!selbst&&zuf()<.03?'':p.will;if(G.starrt&&!selbst){F.steer=richtung(G,p.i,0)==='links'?-1:.6;F.staunen=.8}else if(w==='links')F.steer=-1;else if(w==='rechts')F.steer=1;else if(w)F[w]=1;if(p.taub&&w===p.taub)F[w]=.3;melde(G,p.i,F)}}
function fertig(G,gut){const A=G.auf;A.fertig=G.uhr;A.gut=gut;const l=da(G),w=A.wer==null&&!A.mi&&A.a!=='halb'&&A.a!=='bunt'?soll(A):'';
 if(POSE.includes(w))for(const p of l){const s=A.spitze[p.i][w]||0;if(zeigt(G,p,w))p.schw[w]=0;else if(s>.18&&s<.6)p.sw[w]=Math.max(.24,s*.8);else p.schw[w]=(p.schw[w]||0)+1}
 A.ab=G.P.filter(p=>!passt(G,p)).map(p=>({i:p.i,w:p.weg<WEG?zeigtWas(p):'weg'}));A.alle=gut&&!A.ab.length&&!A.lacht;if(A.a==='geheim'){A.ab=[];A.alle=!!A.tat}if(G.P.some(p=>p.weg>=.9))A.alle=false; // wer auf dem Bild nur ein Kissen ist, ist nicht drauf
  const b=G.bilanz[G.host]??=[0,0];b[gut?0:1]++;
 if(gut){for(const p of l)if(passt(G,p))p.mit++;else p.st.eigen++;
  G.fotos++;G.serie++;A.wert=100+Math.max(0,Math.round((1-A.t/A.frist)*10))*5+(A.alle?50:0)+Math.min(5,G.serie-1)*10;if(A.a==='finale')A.wert+=100;G.punkte+=A.wert;G.strom=Math.min(100,G.strom+(A.a==='rettung'?40:G.o.lang?7:8));G.blitz=1}
 else{G.fehl++;G.serie=0;G.strom=Math.max(0,G.strom-(G.o.frech?26:20)*(G.o.lang&&!mensch(G)?.8:1));G.wackel=.5}}
/* Der nächste Programmpunkt: Aufgabe, neuer Auftritt, Rettung mit Kerze oder Schluss */
function weiter(G){const A=G.auf;G.auf=null;if(A?.a==='schluss')return void(G.ende='ziel');if(A?.a==='rettung'&&!A.gut)return void(G.ende='aus');
 if(G.strom<=0){if(G.kerze)return void(G.ende='aus');G.kerze=1;G.host='kerze';G.buehne={h:'kerze',t:0,d:3,l:['rettung']};return}
 const k=G.akte[G.akt];if(k&&G.schritt<k.l.length){G.host=k.h;auftrag(G,k.l[G.schritt++]);return}
 const q=G.akte[++G.akt];G.schritt=0;G.host=q.h;G.buehne={h:q.h,t:0,d:G.akt?3:3.6}}
function schritt(G,dt){if(G.ende)return;G.uhr+=dt;G.blitz=Math.max(0,G.blitz-dt*2.5);G.wackel=Math.max(0,G.wackel-dt);for(const p of G.P)p.weg+=dt;bots(G);gespielt(G,dt);
 const l=da(G);G.pause=!l.length;if(G.pause)return;G.t+=dt;for(const p of G.P)if(p.weg>WEG)p.st.weg+=dt;
 const B=G.buehne;if(B){B.t+=dt;if(B.t<B.d)return;G.buehne=null;if(B.l)auftrag(G,B.l[0]);else weiter(G);return}
 const A=G.auf;if(!A||A.fertig&&G.uhr-A.fertig>(A.a==='schluss'?2.8:A.a==='geheim'?3.4:1.6))return weiter(G);
 if(A.fertig)return;A.t+=dt;const T=A.teile[A.teil],s=A.t-A.seit;
 if(A.wer!=null&&A.a!=='geheim'&&G.P[A.wer].weg>=WEG&&A.k<.3){A.wer=waehle(G,A.a==='anders'?'staunen':'');A.t=Math.min(A.t,1)} // die Person ist weg: jemand anderes ist dran
 if(!A.erst&&!A.mi)for(const p of l)if(will(G,p)!=='ernst'&&passt(G,p)){A.erst=true;p.st.schnell++;break}
 const n=quote(l.length);
 if(A.mi){const m=licht(A);for(const p of G.P)if(!A.fest.has(p.i)&&m>=p.i&&m<=p.i+1+(1/G.o.rate>.3||klein(G)?1:0)&&G.uhr-(p.zeit[A.mi]??-9)<.45)A.fest.add(p.i);const z=l.length<3?1:n;A.k=Math.min(1,A.fest.size/z);if(A.t>=A.frist)fertig(G,A.fest.size>=z&&ausloeser(G));return}
 if(A.a==='geheim')return geheim(G,A,l,dt);
 if(A.a==='tennis'){const b=Math.floor((A.t-1.4)/BALL);if(b!==A.ball&&b>=0&&b<4){A.ball=b;A.seite=(b+A.start)%2?'rechts':'links';A.traf=false}
  if(A.ball>=0&&!A.traf&&A.t-1.4-A.ball*BALL>.2&&l.filter(p=>zeigt(G,p,A.seite)).length>=noetig(G,l,A.seite)&&ausloeser(G)){A.traf=true;A.punkte++}A.k=Math.min(1,A.punkte/3);if(A.k>=1)fertig(G,true);else if(A.t>=A.frist)fertig(G,false);return}
 if(T.w===null){if(s>=T.min){A.teil++;A.seit=A.t;A.umschalt=true}return}
 /* Eine Person soll ernst bleiben, alle anderen bringen sie zum Lachen. Lacht sie, ist genau das das Foto */
 if(A.a==='ernst'){const p=G.P[A.wer];A.lach=s>1.2&&p.weg<WEG&&p.W.freundlich>(p.sw.freundlich??.5)?(A.lach||0)+dt:0;if(A.lach>.35){A.lacht=true;return fertig(G,true)}}
 let ok;if(A.a==='bunt')ok=bunt(G)>=Math.min(A.ziel,l.length)&&(!mensch(G)||zeigtWas(G.P[0])!=='ernst');
 else{const and=l.filter(p=>p.i!==A.wer),k=and.filter(p=>passt(G,p)).length,w=POSE.includes(T.w)?T.w:A.a==='anders'?'freundlich':'';
  ok=k>=(A.wer!=null?Math.max(1,Math.ceil(and.length*.6)-(klein(G)&&A.t>A.frist*.55?1:0)):w?noetig(G,l,w):n)&&ausloeser(G);
  if(A.wer!=null)ok=ok&&(passt(G,G.P[A.wer])||!mensch(G)&&A.t>A.frist*.68); // klappt es bei der einen Person nicht, macht das Auge irgendwann trotzdem das Foto
  if(A.a==='halb')ok=ok&&['freundlich','boese'].every(w=>!l.some(p=>halbe(G,A,p)===w)||l.some(p=>halbe(G,A,p)===w&&passt(G,p)))}
 A.k=Math.max(0,Math.min(1,A.k+(ok?dt/T.s:-dt*.3)));if(T.min&&s<T.min)A.k=Math.min(A.k,s/T.min);
 if(A.k>=1&&A.teil<A.teile.length-1){A.teil++;A.seit=A.t;A.k=0;A.umschalt=true;if(A.a==='finale')G.blitz=.6}else if(A.k>=1)fertig(G,true);else if(A.t>=A.frist)fertig(G,A.a==='finale'&&A.teil>2)} // im Finale reichen drei von fünf Bildern
/* Die Runde mit dem Geheimnis: Alle machen die Augen zu, nur ein Kissen guckt weiter und liest, was es beim Foto heimlich anders machen soll.
   Danach raten alle, wer es war: Ein Pfeil wandert über das Sofa, Brauen hoch beim Verdächtigen. Ob die Augen wirklich zu sind, prüft niemand. Verlieren kann keiner */
const GEHEIM=[2.6,2.5,1.3,.7]; // Augen zu, je Kissen ein ruhiger Blick, Augen auf, Raten je Kissen
function geheim(G,A,l,dt){const n=G.o.n,t=A.t,[a,b,c,d]=GEHEIM,T2=a+n*b,T3=T2+c,ph=A.ph,dran=A.dran;
 // Alle Augen zu. Dann guckt bei jedem Ton ein Kissen kurz allein: Nur eins liest „Du!“, alle anderen „Du nicht“. So weiß keiner, wer es ist
 if(t<a){A.ph='zu';A.dran=-1}else if(t<T2){A.ph='reihe';A.dran=Math.min(n-1,Math.floor((t-a)/b))}else if(t<T3){A.ph='auf';A.dran=-1}
 else if(!A.schnapp){A.ph='foto';if(ph!=='foto')A.seit=t;const and=l.filter(p=>p.i!==A.wer),ok=and.filter(p=>zeigt(G,p,'freundlich')).length>=Math.max(1,Math.ceil(and.length*.6))&&zeigt(G,G.P[A.wer],A.gw);A.k=Math.max(0,Math.min(1,A.k+(ok?dt/.8:-dt*.3)));
  // Das Foto kommt auf jeden Fall. Hat das Kissen sein Geheimnis vergessen, war es eben besonders gut getarnt
  if(A.k>=1||t>T3+7){A.schnapp=G.P.map(p=>({...p.W}));A.tat=A.k>=1;A.tv=t;A.ab0=G.uhr;A.k=0;G.blitz=1}}
 else if(t<A.tv+1+n*d+.4){A.ph='rat';const m=Math.floor((t-A.tv-1)/d);A.licht=m>=0&&m<n?m:-1;A.k=Math.max(0,Math.min(1,(t-A.tv-1)/(n*d)));if(A.licht>=0)for(const p of l)if(p.i!==A.wer&&A.stimmen[p.i]==null&&(p.zeit.staunen??-9)>A.ab0+.8&&G.uhr-p.zeit.staunen<.45)A.stimmen[p.i]=A.licht}
 else{const z=Array(n).fill(0);for(const i in A.stimmen)z[A.stimmen[i]]++;const max=Math.max(...z);A.tipp=max?z.indexOf(max):null;A.richtig=A.tipp===A.wer;A.licht=-1;fertig(G,true)}
 if(A.ph!==ph||A.dran!==dran)A.umschalt=true}
/* Zum Schluss bekommt jeder einen Orden, jeden nur einmal. Es zählt, was wirklich zu sehen war */
const ORDEN=['freundlich','boese','staunen','mund','dreh','ernst','fleiss','schnell','eigen','weg'];
function orden(G){const v=(p,o)=>{const a=p.st;return o==='fleiss'?p.mit/Math.max(1,G.fotos)*.9:o==='schnell'?a.schnell/3:o==='eigen'?a.eigen/Math.max(2,G.fotos)*1.6:o==='weg'?a.weg/12:a[o]/Math.max(8,a.n)*(o==='ernst'?.9:2.2)};
 const mit=o=>G.P.reduce((s,p)=>s+v(p,o),0)/G.P.length,l=[];for(const p of G.P)for(const o of ORDEN)l.push([v(p,o)-mit(o)*.8+(o==='weg'&&v(p,o)<.3?-9:0),p.i,o]);l.sort((a,b)=>b[0]-a[0]);const wer={},weg=new Set;
 for(const[,i,o]of l)if(!wer[i]&&!weg.has(o)){wer[i]=o;weg.add(o)}return G.P.map(p=>wer[p.i])}
/* Wer am öftesten verwackelt hat, will beim nächsten Mal eine Revanche */
const revanche=G=>Object.entries(G.bilanz).filter(([h,b])=>['rost','krall','funk','argus'].includes(h)&&b[1]).sort((a,b)=>b[1][1]-a[1][1])[0]?.[0];
function sim(o){const G=neu(o),z={};if(o.immer)G.o.bot='hand';for(const p of G.P){if(o.immer)p.will=o.immer;if(o.taub&&p.i<o.taub[1])p.taub=o.taub[0]}for(let i=0;i<20000&&!G.ende;i++){const f=G.fotos+G.fehl;o.tu?.(G);schritt(G,.02);if(G.fotos+G.fehl>f){const a=z[G.auf.a]??=[0,0];a[G.auf.gut?0:1]++}}return{ende:G.ende,t:+G.t.toFixed(1),fotos:G.fotos,fehl:G.fehl,strom:G.strom,punkte:G.punkte,kerze:G.kerze,z,orden:orden(G)}}
return{neu,schritt,sim,GEHEIM,FILME,passt,da,melde,auftrag,zeigt,zeigtWas,soll,will,halbe,noetig,richtung,orden,revanche,TUN,GEGEN,POSE,AKT,MOTIVE,ORDEN,licht,WEG,BALL,TAKT}})();

if(typeof document!=='undefined')(()=>{
const {R,P,E,L,lin,rad,glow,augeGross,kuh,werk,sterne,rauch,schlot,hund,hash,mix,clamp}=Bilder.T,{V}=Viele,$=i=>document.getElementById(i),c=$('c'),g=c.getContext('2d',{willReadFrequently:true}),fx=Musik.fx,TAU=Math.PI*2;
const lese=(k,d)=>{try{return localStorage.getItem('lidschlag6-'+k)??d}catch{return d}},merke=(k,v)=>{try{localStorage.setItem('lidschlag6-'+k,v)}catch{}};
const TAST=[['KeyQ','freundlich','Lieb'],['KeyW','boese','Böse'],['KeyE','staunen','Brauen'],['KeyR','mund','Mund'],['KeyA','links','Links'],['KeyD','rechts','Rechts']];
let ruhe=lese('ruhe',matchMedia('(prefers-reduced-motion:reduce)').matches?'1':'0')==='1',ton=3,lang=lese('sofa-lang','1')==='1',frech=lese('sofa-frech','')==='1',zustand='titel',G=Sofa.neu(),zahl=4,bilder=[],letzt=0,uhr=0,gang=0,haelt=false,probe=false,F=[],plaetze=[],alt='',tonT=0,hinweis='',vorT=0,rache='';
const leer=()=>({boese:0,freundlich:0,staunen:0,mund:0,spuck:0,lidL:0,lidR:0,steer:0}),setze=(e,t)=>{if(e.textContent!==t)e.textContent=t},warte=s=>new Promise(r=>setTimeout(r,s*1000));
const el=(n,t,o={})=>{const e=document.createElement(n);if(t)e.textContent=t;for(const k in o)k.startsWith('on')?e[k]=o[k]:e.setAttribute(k,o[k]);return e};
/* ---------- Bildgröße: Das Sofa bleibt immer 256 Punkte breit und 192 hoch. Ist mehr Platz, wird das Zimmer größer, nicht der Punkt ---------- */
let BW=256,BH=192,quer=true;
function masse(){const b=$('buehne'),r=$('alles'),hoch=innerHeight>innerWidth;quer=!hoch;let w=b.clientWidth,h;if(!w)return;
  if(hoch){const a=$('rand'),rest=a.hidden?0:Math.min(a.scrollHeight,innerHeight*.5);h=Math.max(w*.75,Math.min(w*1.68,innerHeight-rest-$('ruf').offsetHeight-(a.hidden?24:6)));BW=256;BH=Math.round(256*h/w);h=w*BH/256}
  else{const H=r.clientHeight;w=b.parentNode===r&&!$('rand').hidden?w:r.clientWidth;const a=clamp(w/H,4/3,16/9);h=Math.min(H,w/a);w=h*a;BH=192;BW=Math.round(192*a)}
  const s=$('bild').style,W=Math.round(w)+'px',Hh=Math.round(h)+'px';if(s.width!==W||s.height!==Hh){s.width=W;s.height=Hh;$('ruf').style.setProperty('--b',W)}if(c.width!==BW||c.height!==BH){c.width=BW;c.height=BH}if(plaetze.length&&plaetze.hoch!==BH>235)setzeHin(...plaetze.wie);else schilder()}
/* ---------- Sitzplätze: bis 4 eine Reihe, sonst zwei. Sitzen alle in einer Reihe, rutschen die Kissen versetzt zusammen ---------- */
/* Am Handy hochkant ist mehr Höhe da, dort sitzen alle größer und die hintere Reihe höher. oben: wie weit das Sofa dafür wächst */
function setzeHin(n,reihen){const hoch=BH>235,wie=[n,reihen];
  if(n>4&&reihen===undefined)reihen=[Math.ceil(n/2),n>>1];
  plaetze=Array.from({length:n},(_,i)=>{
    if(n<=4)return{dx:(i-(n-1)/2)*(n>3?58:62),y:111,h:51,vorn:false};
    if(!reihen){const s=Math.min(36,182/(n-1)),v=i%2===1;return{dx:(i-(n-1)/2)*s,y:v?144:96,h:v?36:35,vorn:v}}
    const v=i>=reihen[0],m=reihen[v?1:0],k=v?i-reihen[0]:i,s=Math.min(hoch?68:54,232/m),h=Math.min(hoch?50:38,s*(hoch?.86:1.15));return{dx:(k-(m-1)/2)*s+(reihen[0]===reihen[1]?(v?6:-6):0),y:v?hoch?131:143:hoch?78:95,h,vorn:v}});
  Object.assign(plaetze,{hoch,wie,oben:n>4&&reihen&&hoch?15:0});
  const k=$('nummern');k.innerHTML='';plaetze.forEach((q,i)=>{const b=el(zustand==='suche'?'button':'b',String(i+1),{class:'nr'});if(zustand==='suche'){b.setAttribute('aria-label',Ü('Kissen {0} weglassen',i+1));b.onclick=()=>{Viele.lassWeg(i);fx.klick()}}k.append(b)});schilder()}
const breit=W=>W>300?1.16:1;
function schilder(){const k=$('nummern').children;plaetze.forEach((q,i)=>{const b=k[i];if(!b)return;b.style.left=(BW/2+q.dx*breit(BW))/BW*100+'%';b.style.top=(BH-192+Math.min(181,q.y+q.h+(q.vorn?1:n4()?7:-1)))/BH*100+'%'})}
const n4=()=>plaetze.length<=4;
/* ---------- Das Zimmer: Tapete, Fenster zur Halde, Dielen. Einmal gemalt, dann behalten ---------- */
const fenster=(W,H)=>W>300?{x:112,y:9,w:W-150,h:90}:H>215?{x:30,y:30,w:196,h:H-118}:{x:84,y:8,w:150,h:88};
const waende=new Map();
function wand(W,H){const k=W+'|'+H;let b=waende.get(k);if(b)return b;if(waende.size>5)waende.clear();b=el('canvas');b.width=W;b.height=H;waende.set(k,b);const h=b.getContext('2d'),boden=H-50,f=fenster(W,H);
  R(h,lin(h,0,0,0,boden,'#170d22','#3a1c48','#5a2a5a'),0,0,W,boden);
  for(let x=0;x<W;x+=22){R(h,'#24133377',x,0,10,boden);for(let y=(x/22%2)*13+6;y<boden;y+=26){P(h,'#83395f88',[x+16,y-5,x+19,y,x+16,y+5,x+13,y]);R(h,'#b04e5e66',x+15.5,y-.5,1,1)}}
  // draußen
  h.save();h.beginPath();h.rect(f.x,f.y,f.w,f.h);h.clip();R(h,lin(h,0,f.y,0,f.y+f.h,'#0b0712','#1a1f45','#3a1c48','#83395f','#d9735a'),f.x,f.y,f.w,f.h);
  for(let i=0;i<f.w*f.h/260;i++)R(h,hash(i)>.7?'#fff3cf':'#86a5d6',f.x+hash(i+9)*f.w|0,f.y+hash(i+50)*f.h*.62|0,1,1);
  const mx=f.x+f.w*(W>300?.1:.2),my=f.y+(H>215?26:17);glow(h,mx,my,34,'#fbd28a',.5);E(h,'#fff3cf',mx,my,9);E(h,'#d8cdc6',mx-3,my-2,2);E(h,'#d8cdc6',mx+3,my+3,1.5);E(h,'#1a1f45',mx+5,my-3,7.5);
  const g0=f.y+f.h;h.save();h.translate(f.x-20,0);werk(h,g0-10,77,'#3a1c48',.8);h.translate(20,0);if(f.w>200){h.translate(150,0);werk(h,g0-10,31,'#3a1c48',.8);h.translate(-150,0)}h.restore();
  P(h,lin(h,0,g0-26,0,g0,'#4a4450','#170d22'),[f.x,g0,f.x,g0-9,f.x+f.w*.15,g0-17,f.x+f.w*.28,g0-12,f.x+f.w*.45,g0-25,f.x+f.w*.58,g0-15,f.x+f.w*.8,g0-10,f.x+f.w,g0-19,f.x+f.w,g0]);
  for(let i=0;i<46;i++){const x=f.x+hash(i)*f.w,y=g0-2-hash(i+7)*13,s=2+hash(i+3)*5;h.save();h.translate(x,y);h.rotate(hash(i+20)*3);R(h,['#2b2730','#756c76','#5a2a5a','#7a4a3a','#0e2a33'][i%5],-s/2,-s/2,s,s*.7);h.restore()}h.restore();
  // Rahmen, Sprossen, Vorhang
  const w='#7a4a3a';R(h,'#170d22',f.x-5,f.y-5,f.w+10,4);for(const[x,y,a,z]of[[f.x-4,f.y-4,f.w+8,4],[f.x-4,f.y,4,f.h],[f.x+f.w,f.y,4,f.h],[f.x-9,f.y+f.h,f.w+18,5]])R(h,w,x,y,a,z);R(h,'#d9735a',f.x-9,f.y+f.h,f.w+18,1);
  for(let k=1,n=Math.round(f.w/72);k<n;k++)R(h,w,f.x+f.w*k/n-1,f.y,2.4,f.h);if(H>215)R(h,w,f.x,f.y+f.h*.3,f.w,2.4);
  R(h,'#fbd28a',f.x-16,f.y-6,f.w+32,2);for(const s of[-1,1]){E(h,'#fbd28a',s<0?f.x-16:f.x+f.w+16,f.y-5,3);const a=s<0?f.x-14:f.x+f.w+14,y=f.y+f.h+14;P(h,lin(h,a,0,a-s*24,0,'#6e1424','#b3202f','#6e1424','#b04e5e','#6e1424'),[a,f.y-5,a-s*27,f.y-5,a-s*21,f.y+f.h*.45,a-s*6,f.y+f.h*.68,a-s*13,y,a,y]);R(h,'#fbd28a',Math.min(a,a-s*9),f.y+f.h*.68,9,2)}
  // Bilder an der Wand: Hund, Wal, leerer Nagel
  const bild=(x,y,a,z,m)=>{R(h,'#0b0712',x-1,y,a+3,z+2);R(h,'#fbd28a',x-1,y-1,a+2,z+2);R(h,'#14444c',x+1,y+1,a-2,z-2);h.save();h.beginPath();h.rect(x+1,y+1,a-2,z-2);h.clip();m(x+a/2,y+z-2);h.restore()};
  if(W>300){bild(13,20,18,15,(x,y)=>{h.save();h.translate(x-1,y);h.scale(.36,.36);hund(h,0,0,0);h.restore()});bild(78,14,16,20,(x,y)=>{E(h,'#4b66a8',x,y-3,7,5);P(h,'#4b66a8',[x+5,y-4,x+8,y-10,x+2,y-7]);E(h,'#fff3cf',x-4,y-4,.8)})}
  // Dielen und Teppich
  R(h,lin(h,0,boden,0,H,'#7a4a3a','#3a1c48','#170d22'),0,boden,W,50);for(let x=-W;x<W*2;x+=26)L(h,'#24133388',1,[W/2+(x-W/2)*.62,boden,x,H]);for(let i=0;i<14;i++)R(h,'#d9735a33',hash(i)*W,boden+4+hash(i+4)*42,8+hash(i+2)*18,1);
  R(h,'#241333',0,boden-5,W,5);R(h,'#83395f',0,boden-6,W,1);E(h,'#14444c',W/2,H-7,W*.47,21);E(h,'#1f666a',W/2,H-7,W*.44,18);E(h,'#14444c',W/2,H-7,W*.4,15.5);for(let i=0;i<44;i++){const a=i/44*TAU;E(h,i%2?'#fbd28a':'#d9735a',W/2+Math.cos(a)*W*.42,H-7+Math.sin(a)*16.7,1.5,1)}
  return b}
/* ---------- Die Ansager. Gemalt von bilder.js, hier ohne Hintergrund mitten ins Zimmer gestellt ---------- */
const NAME={oma:'Oma Edda',rost:'Rost',krall:'Frau Krall',funk:'Onkel Funk',argus:'Argus 7',auge:'Das Auge',dunkel:'Mina',kerze:'Oma Edda'},GELB=['Argus 7','Das Auge'];
const WIRT={oma:{s:'kueche',k:[82,45,164,156],c:'#f0a062'},rost:{s:'tor',k:[56,20,200,149],c:'#f0443c'},krall:{s:'bruecke',k:[74,36,182,150],c:'#fbd28a'},funk:{s:'sender',k:[60,8,198,150],c:'#f0443c'},argus:{s:'laterne',k:[58,30,196,148],c:'#fbd28a'},auge:{s:'auge',k:[30,8,226,142],c:'#f0443c'}};
const NICHTS={data:new Uint8ClampedArray(0)},fuell=CanvasRenderingContext2D.prototype.fillRect;
function figur(h,wer,x,y,s,t,p){const w=WIRT[wer],[a,b,r,u]=w.k;h.save();h.translate(x,y);h.scale(s,s);h.translate(-128,-u);h.beginPath();h.rect(a,b,r-a,u-b);h.clip();
  h.drawImage=h.putImageData=()=>{};h.getImageData=()=>NICHTS;h.fillRect=function(x,y,w,z){if(w>130&&z>130||z===104||w===1&&z===4)return;fuell.call(h,x,y,w,z)}; // kein Hintergrund, kein Regen, keine Scheibe im Wohnzimmer
  try{Bilder.male(h,w.s,t,{hit:0,steer:0,talk:0,hp:.5,lid:0,ruhe:true,...p})}finally{for(const k of['drawImage','putImageData','getImageData','fillRect'])delete h[k];h.restore()}}
/* Was der Ansager gerade für ein Gesicht macht. Bei Rost und Frau Krall ist das die Aufgabe */
function laune(G,t){const A=G.auf,B=G.buehne,red=B?B.t<2.4:A&&!A.fertig&&A.t<1.8,p={hp:.45,talk:red?.35+.35*Math.sin(t*13):0};if(!A)return p;
  if(A.fertig){p.hp=A.gut?0:.7;p.hit=A.gut?0:Math.max(0,.6-(G.uhr-A.fertig))*.8;p.gut=A.gut;return p}
  const w=Sofa.soll(A);if(A.a==='rost'){p.hp=w==='boese'?1:w==='mund'?.4:0;p.talk=w==='mund'?1.7+.15*Math.sin(t*9):0}else if(A.a==='ampel'){p.weg=w==='ernst';p.hp=w==='ernst'?.9:0;p.talk=0}else if(A.a==='leckerli')p.hp=.5*(1-A.k);else if(A.a==='boese')p.hp=.6+.4*A.k;else if(A.a==='luege')p.talk=0;
  if(G.host==='argus')p.steer=A.wer!=null?clamp(plaetze[A.wer].dx/70,-1.4,1.4):A.a==='licht'?(w==='links'?-1.4:1.4):Math.sin(t)*.6;return p}
/* ---------- Die Leute: acht Köpfe, acht Eigenarten. Mienen wie im Fernseher, nur größer ---------- */
const LEUTE=[{haut:['#fff3cf','#fbd28a','#d9735a'],haar:'#7a4a3a',kleid:['#d9735a','#6e1424'],art:'muetze'},{haut:['#fbd28a','#f0a062','#b04e5e'],haar:'#d8cdc6',kleid:['#35908a','#14444c'],art:'dutt'},
 {haut:['#fff3cf','#fbd28a','#f0a062'],haar:'#b3202f',kleid:['#4b66a8','#1a1f45'],art:'locken'},{haut:['#d9905a','#a8643f','#5a2a3a'],haar:'#170d22',kleid:['#86a5d6','#2c3a74'],art:'hoerer'},
 {haut:['#fff3cf','#fbd28a','#d9735a'],haar:'#4b66a8',kleid:['#9fd53a','#1f666a'],art:'topf'},{haut:['#f0a062','#d9735a','#83395f'],haar:'#241333',kleid:['#83395f','#3a1c48'],art:'kappe'},
 {haut:['#fbd28a','#f0a062','#d9735a'],haar:'#7a4a3a',kleid:['#f0443c','#6e1424'],art:'zoepfe'},{haut:['#e0a070','#b87048','#6e3a3a'],haar:'#0b0712',kleid:['#67bfa6','#14444c'],art:'hut'}];
function kopf(g,x,y,h,f,i,t){const p=LEUTE[i%8],u=h/56,a=p.art,k=f.steer||0,q=k*6*u,H=p.haar,D='#0b0712';g.save();g.translate(x+k*4*u,y);g.rotate(k*.17);
  const e=(c,x,y,a,b=a,r=0)=>E(g,c,x*u,y*u,a*u,b*u,r),l=(c,w,...p)=>L(g,c,Math.max(1,w*u),p.map(v=>v*u)),v=(c,...p)=>P(g,c,p.map(v=>v*u)),d=k*3;
  // hinten
  if(a==='locken')for(let j=0;j<11;j++){const w=Math.PI*(.78+j*.144);e(j%2?'#b3202f':'#d9735a',Math.cos(w)*23,Math.sin(w)*23-1,8.5)}
  if(a==='dutt'){e('#a79ca0',-d,-31,9,8);e('#d8cdc6',-d-1,-32,6,5);e(H,0,-5,23.5,24)}
  if(a==='topf'||a==='zoepfe'||a==='hoerer'||a==='kappe')e(H,0,-4,23.5,24.5);if(a==='topf')v(H,-23,-6,23,-6,22,9,-22,9);
  if(a==='zoepfe')for(const s of[-1,1]){for(let j=0;j<4;j++)e(j%2?'#7a4a3a':'#d9735a',s*(23+j*1.2),4+j*7,5-j*.6,4.4);e('#67bfa6',s*27,31,3)}
  for(const s of[-1,1])e(p.haut[2],s*21-d*.6,2,4,5.5);
  E(g,lin(g,-18*u,-22*u,16*u,28*u,...p.haut),0,0,21*u,26*u);
  g.save();g.beginPath();g.ellipse(0,0,21*u,26*u,0,0,TAU);g.clip();
  if(f.boese>.25){g.globalAlpha=Math.min(.45,f.boese*.42);e('#f0443c',0,-8,24,20)}g.globalAlpha=Math.max(.16,Math.min(.6,f.freundlich*.6));for(const s of[-1,1])e('#f0443c',s*14+d,8,5.5,4);g.globalAlpha=.3;e(p.haut[2],0,31,22,10);g.globalAlpha=1;g.restore();
  // Augen und Brauen
  const br=a==='dutt'?'#756c76':H==='#4b66a8'?'#1a1f45':'#170d22';
  for(const s of[-1,1]){const zu=clamp(1-(s<0?f.lidL:f.lidR)),gr=5.4*(1+f.staunen*.4)*(1-f.boese*.35)*(1-Math.min(1,f.freundlich)*.18)*zu,x=s*8.8+d*1.5;
   if(zu>.3){e(D,x,-3,6.2,gr+1.2);e('#fffbe8',x,-3,5,gr);e(D,x+d*.9,-2.7,2.5,Math.min(gr,3.3));e('#fffbe8',x+d*.9-.9,-4,.9)}else l(D,2.2,x-5,-3.5,x,-1.5,x+5,-3.5);
   const b=-12.5-f.staunen*5.5;l(br,3.2,s*3.4+d*1.5,b+f.boese*6.5,s*14.5+d*1.5,b-f.boese*1.8+f.staunen*1.2)}
  if(a==='dutt'){for(const s of[-1,1]){g.strokeStyle='#6e1424';g.lineWidth=Math.max(1,1.3*u);g.beginPath();g.ellipse((s*8.8+d*1.5)*u,-3*u,7.6*u,7.4*u,0,0,TAU);g.stroke()}l('#6e1424',1.3,-1.5+d*1.5,-4,1.5+d*1.5,-4)}
  l(p.haut[2],1.8,d*1.9,1,d*2.1-1.5,6,d*1.9+1.5,6.6);if(a==='topf')for(const s of[-1,1])for(let j=0;j<3;j++)e('#d9735a',s*(11+j*2.4)+d,5+j%2*2.4,.8);
  // Mund
  const m=f.mund*9.5,z=(f.freundlich-f.boese*.7)*6.4,b=8+f.freundlich*4.5,x0=d*1.6,s=u,pfad=()=>{g.beginPath();g.moveTo((x0-b)*s,(14-z*.55)*s);g.quadraticCurveTo(x0*s,(14+z-m*.35)*s,(x0+b)*s,(14-z*.55)*s);g.quadraticCurveTo(x0*s,(14+z*(f.freundlich>.5?1.9:1)+m*2.2)*s,(x0-b)*s,(14-z*.55)*s)};
  if(f.staunen>.5&&f.mund<.4)e(D,x0,15.5,3.4,4.2);else{g.fillStyle=g.strokeStyle=D;g.lineWidth=Math.max(1.4,2.2*u);g.lineJoin='round';pfad();g.fill();g.stroke();if(f.mund>.4||f.freundlich>.5){g.save();pfad();g.clip();if(f.mund>.4)e('#b04e5e',x0,16+m*.95,6,3.6);if(f.freundlich>.5)R(g,'#fffbe8',(x0-b)*s,(13-z*.6)*s,b*2*s,4.6*s);else R(g,'#fffbe8',(x0-5)*s,(13.4-m*.3)*s,10*s,2.6*s);g.restore()}}
  // vorne
  const oben=(c,r,bis)=>{g.fillStyle=c;g.beginPath();g.ellipse(0,bis*u,r*u,(27+bis)*u+2*u,0,Math.PI,TAU);g.fill()};
  if(a==='muetze'){oben('#d9735a',23,-15);for(const s of[-12,0,12])l('#b04e5e',1.4,s,-18,s*.6,-27);R(g,'#f0a062',-23.5*u,-20*u,47*u,6*u);for(let j=-3;j<4;j++)R(g,'#d9735a',j*6.6*u,-20*u,1.2*u,6*u);e('#fff3cf',0,-30,5.5)}
  else if(a==='dutt')v(H,-21,-9,-15,-22,0,-27,15,-22,21,-9,11,-18,0,-20.5,-11,-18);
  else if(a==='locken')for(let j=0;j<6;j++)e(j%2?'#d9735a':'#b3202f',-15+j*6,-21-Math.sin(j/5*Math.PI)*4,6)
  else if(a==='hoerer'){for(let j=0;j<7;j++)e(H,-15+j*5,-21-Math.sin(j/6*Math.PI)*3,4.5);g.strokeStyle='#35908a';g.lineWidth=3*u;g.beginPath();g.ellipse(0,-3*u,24.5*u,26*u,0,Math.PI*1.03,Math.PI*1.97);g.stroke();for(const s of[-1,1]){e('#14444c',s*23.5,1,5,8);e('#67bfa6',s*25,1,2.8,5.5)}}
  else if(a==='topf'){oben(H,23,-17);R(g,H,-22*u,-19*u,44*u,2.4*u);l('#86a5d6',1.4,-12,-24,-3,-26.5)}
  else if(a==='kappe'){oben('#35908a',23,-16);l('#14444c',1.2,0,-29,0,-17);v('#1f666a',-22+d*2,-18,22+d*2,-18,17+d*4,-13.5,-17+d*4,-13.5);e('#fbd28a',d*2,-21,3.4)}
  else if(a==='zoepfe'){v(H,-22,-6,-19,-20,0,-28.5,19,-20,22,-6,13,-17.5,0,-23,-13,-17.5);l('#d9735a',1,0,-27,0,-22)}
  else if(a==='hut'){for(const s of[-1,1])e(H,s*17,-16,6,7);e(H,0,-21,16,5.5);v('#4b66a8',-11,-22,11,-22,1,-43);v('#fbd28a',-7.5,-29,6.5,-32,4,-37,-5,-34);e('#f0443c',1,-43,3.6);for(let j=-2;j<3;j++)e('#fff3cf',j*5,-21.5,2)}
  g.restore()}
/* Ist jemand nicht zu sehen, liegt da eben ein Kissen */
function kissenbild(g,x,y,h,i,t){const u=h/56,a=LEUTE[i%8].kleid;g.save();g.translate(x,y+5*u);g.rotate(Math.sin(i*5)*.14);const s=21*u;P(g,a[1],[-s-2,-s-1,0,-s+3*u,s+2,-s-1,s-2*u,0,s+2,s+2,0,s-2*u,-s-2,s+2,-s+2*u,0]);P(g,a[0],[-s,-s-1,0,-s+2*u,s,-s-1,s-4*u,0,s,s-1,0,s-4*u,-s,s-1,-s+4*u,0]);E(g,a[1],0,-1,2.6*u);for(const k of[-1,1])for(const l of[-1,1])L(g,a[1],1,[k*5*u,l*5*u,k*11*u,l*11*u]);g.restore()}
const KREIS={freundlich:'#fbd28a',boese:'#f0443c',ernst:'#a79ca0',staunen:'#67bfa6',mund:'#67bfa6'};
function vorbild(h,w,x,y,r){ // so soll es aussehen, auch vom Sofa aus zu erkennen
  if(w==='ernst1')w='ernst';if(w==='halb'||w==='zeig'||w==='bunt'||!w)return;R(h,'#7a4a3a',x-1.5,y+r,3,r*1.2);E(h,'#0b0712',x,y,r+2);
  if(w==='links'||w==='rechts'){const k=w==='links'?-1:1;E(h,'#67bfa6',x,y,r);P(h,'#0b0712',[x+k*r*.75,y,x,y-r*.6,x,y-r*.2,x-k*r*.7,y-r*.2,x-k*r*.7,y+r*.2,x,y+r*.2,x,y+r*.6]);return}
  E(h,KREIS[w],x,y,r);
  for(const k of[-1,1]){E(h,'#0b0712',x+k*r*.38,y-r*.05,r*.13,w==='staunen'?r*.24:r*.15);L(h,'#0b0712',Math.max(1,r*.14),w==='boese'?[x+k*r*.15,y-r*.28,x+k*r*.62,y-r*.52]:w==='staunen'?[x+k*r*.18,y-r*.62,x+k*r*.6,y-r*.66]:[x+k*r*.2,y-r*.42,x+k*r*.6,y-r*.42])}
  if(w==='mund')E(h,'#0b0712',x,y+r*.48,r*.3,r*.34);else if(w==='staunen')E(h,'#0b0712',x,y+r*.5,r*.16,r*.2);else{const u=w==='freundlich'?1:w==='ernst'?0:-1;L(h,'#0b0712',Math.max(1,r*.14),[x-r*.4,y+r*(.5-u*.1),x,y+r*(.5+u*.12),x+r*.4,y+r*(.5-u*.1)])}}
function fuehl(i){const p=G.P[i],f=F[i]||(F[i]=leer());if(!p)return f;if(p.weg>=.9)for(const k in f)f[k]*=.9;else for(const k in f)f[k]+=(p.W[k]-f[k])*(k==='lidL'||k==='lidR'?.8:.35);if(V.modus!=='kamera'&&(uhr+i*1.3)%4<.13)f.lidL=f.lidR=1;return f}
function leib(h,i,x,y,q){const p=LEUTE[i%8],w=q.h*.42,u=q.h/56;P(h,lin(h,0,y+q.h*.8,0,y+q.h+24,...p.kleid),[x-w*.5,y+q.h*.84,x+w*.5,y+q.h*.84,x+w*1.25,y+q.h*1.04,x+w*1.42,y+q.h+(n4()?18:34),x-w*1.42,y+q.h+(n4()?18:34),x-w*1.25,y+q.h*1.04]);R(h,p.haut[2],x-5*u,y+q.h*.82,10*u,8*u);
  const a=y+q.h+5;if(i%4===0)for(let k=0;k<3;k++)R(h,p.kleid[1],x-w*1.2,a+k*7,w*2.4,2);else if(i%4===1){for(let k=0;k<3;k++)E(h,'#fbd28a',x,a+k*7,1.2);L(h,p.kleid[1],1,[x-3,a-4,x-4,a+20])}else if(i%4===2)P(h,'#fff3cf',[x-6*u,y+q.h*.9,x,a+4,x+6*u,y+q.h*.9,x+2,y+q.h*.96,x-2,y+q.h*.96]);else E(h,p.kleid[1],x,a+6,5*u,4*u)}
function mensch(h,i,S){const p=G.P[i],q=plaetze[i];if(!p||!q)return;const A=S.A,still=A?.a==='geheim'&&!A.fertig&&!S.foto,f=S.foto?S.f[i]:still?{...leer(),...((A.ph==='zu'||A.ph==='reihe')&&A.dran!==i?{lidL:1,lidR:1}:A.ph==='rat'?{staunen:fuehl(i).staunen}:{})}:fuehl(i),weg=p.weg>=.9,x=128+q.dx*S.br,laeuft=A&&!A.fertig&&!S.foto,ok=laeuft&&Sofa.passt(G,p),dran=laeuft&&(A.a==='geheim'?(A.ph==='rat'?A.licht===i:A.ph==='reihe'&&A.dran===i):A.wer===i||A.mi&&Sofa.licht(A)===i),hop=ok&&!ruhe?Math.abs(Math.sin(uhr*6+i))*-2.5:0,y=q.y+(ruhe?0:Math.sin(uhr*1.9+i*1.7)*.8)+hop,m=y+q.h/2;
  E(h,'#17092288',x+3,m+4,q.h*.45,q.h*.5);
  if(weg){kissenbild(h,x,m+q.h*.18,q.h,i,uhr);return}
  leib(h,i,x,y,q);
  if(A?.a==='halb'&&laeuft){const r=Sofa.halbe(G,A,p)==='boese'?'#f0443c':'#fbd28a';E(h,r,x,m,q.h*.45,q.h*.53)}
  if(dran){glow(h,x,m,q.h*.95,'#fbd28a',.9);const z=y-12-(LEUTE[i%8].art==='hut'?q.h*.3:3)+Math.sin(uhr*7)*1.5;P(h,'#0b0712',[x-8,z-2,x+8,z-2,x,z+9]);P(h,'#fbd28a',[x-5.5,z-.5,x+5.5,z-.5,x,z+6.5])}
  if(ok){glow(h,x,m,q.h*.8,'#9fd53a',.55);E(h,'#9fd53a',x,m,q.h*.43,q.h*.52)}
  kopf(h,x,m,q.h,f,i,uhr);
  if(ok){const a=x+q.h*.42,b=y+q.h*.9;E(h,'#0b0712',a,b,5.5);E(h,'#9fd53a',a,b,4.5);L(h,'#0b0712',1.4,[a-2,b,a-.5,b+1.8,a+2.4,b-2])}
  if(laeuft&&A.wer===i&&(A.a==='anders'||A.a==='ernst'||A.a==='zeig'))vorbild(h,A.a==='anders'?'staunen':A.a==='ernst'?'ernst':'freundlich',x+(q.dx>90?-1:1)*q.h*.62,y+2,7.5)}
function sofa(h,eins,br,vorne){const w=(eins?118:120)*br,y=eins?120:106-(plaetze.oben||0),a='#b04e5e',b='#83395f',d='#3a1c48';
  if(!vorne){E(h,'#0b071299',128,187,w+10,9);P(h,lin(h,0,y-14,0,y+50,'#d9735a',a,b,d),[128-w+14,y-8,128-w+34,y-15,128,y-18,128+w-34,y-15,128+w-14,y-8,128+w-6,y+56,128-w+6,y+56]);L(h,'#f0a062',1.4,[128-w+15,y-8,128-w+34,y-15,128,y-18,128+w-34,y-15,128+w-15,y-8]);
    for(let r=0;r<2;r++)for(let x=-w+30+r*13;x<w-20;x+=26){const yy=y+2+r*14;L(h,'#5a2a5a88',1,[128+x-13,yy-9,128+x,yy,128+x+13,yy-9]);E(h,'#fbd28a',128+x,yy,1.3)}return}
  R(h,lin(h,0,y+36,0,y+72,a,b,d),128-w+8,y+40,w*2-16,eins?26:30+(plaetze.oben||0));R(h,'#d9735a',128-w+8,y+40,w*2-16,1.5);for(const k of[-.33,.33])R(h,'#5a2a5a',128+k*w,y+42,1.5,eins?13:16);R(h,'#24133355',128-w+8,y+(eins?54:58),w*2-16,1.5);
  for(const k of[-1,1]){const x=128+k*(w-2);R(h,'#170d22',x-9,182,6,6);P(h,lin(h,x-12,0,x+12,0,b,a,d),[x-11,y+12,x+11,y+12,x+12,184,x-12,184]);E(h,lin(h,0,y+2,0,y+22,'#d9735a',b),x,y+12,13,10);E(h,d,x,y+13,5.5,4);E(h,a,x,y+12.5,3.4,2.4)}
  // Häkeldecke und Keksteller auf den Lehnen
  const x=128+w-2;for(let i=0;i<3;i++)for(let j=0;j<4;j++)R(h,['#67bfa6','#fbd28a','#f0443c','#86a5d6','#fff3cf'][(i*2+j)%5],x-10+i*7,y+5+j*7,6,6);const z=128-w+2;E(h,'#d8cdc6',z,y+4,9,2.6);for(const[i,j]of[[-4,1],[1,2],[4,.5]])E(h,'#7a4a3a',z+i,y+j,3,1.8)}
/* ---------- Ein ganzes Bild. S: Größe und was zu sehen sein soll. Fürs Album immer im selben Ausschnitt, egal auf welchem Gerät ---------- */
const eck=(k)=>k*k*(3-2*k);
const ball=A=>{const s=k=>k%2?236:20,b=(A.t-1.4)/Sofa.BALL,n=Math.max(0,Math.floor(b)),q=clamp(b-n),von=n?s(n+A.start+1):128,zu=s(n+A.start);if(b<0)return 128;if(n===A.finte&&q<.3)return von+((n?von<128?-14:14:0))*Math.sin(q/.3*Math.PI)+(n?0:0);const k=n===A.finte?Math.min(1,(q-.3)*2.2):Math.min(1,q*1.7);return von+(zu-von)*eck(Math.max(0,k))};
function zimmer(h,S){const{W,H,A}=S,f=fenster(W,H),t=uhr,auge=G.host==='auge'&&zustand==='spiel';h.drawImage(wand(W,H),0,0);if(film==='grusel'&&zustand!=='titel'){h.fillStyle='#0a0f33a6';h.fillRect(0,0,W,H)} // die Nacht ohne Strom: das Zimmer liegt im Blauen
  h.save();h.beginPath();h.rect(f.x,f.y,f.w,f.h);h.clip();const sx=f.x+f.w*.74,g0=f.y+f.h;rauch(h,f.x+f.w*.12,g0-34,t,'#83395f',.7);
  schlot(h,sx,g0-6,W>300||H<216?S.foto?30:15:Math.min(58,f.h*.38),t,auge||A?.fertig&&G.uhr-A.fertig<.16?0:1);for(let i=0;i<9;i++)if(Math.sin(t*(.6+hash(i))+i*3)>.2)R(h,'#fbd28a',f.x+hash(i+2)*f.w|0,g0-9-hash(i+5)*18|0,1,1);
  if(A?.a==='pass'&&!S.foto){const k=(A.t-1.2)/5;if(k>0&&k<1)kuh(h,f.x-20+k*(f.w+50),f.y+f.h*.45+Math.sin(k*9)*8,.75,t)}
  if(t%23<2.4)kuh(h,f.x+f.w+20-(t%23)/2.4*(f.w+40),f.y+(S.quer&&!S.foto?f.h*.72:14),.22,t);h.restore();
  const lx=W-(W>300?17:13),ly=H-(W>300?138:H>215?142:136),an=G.host!=='dunkel'&&G.host!=='kerze';L(h,'#170d22',2.4,[lx,ly+14,lx,H-34]);E(h,'#170d22',lx,H-33,9,3);P(h,an?'#f0a062':'#5a2a5a',[lx-7,ly,lx+7,ly,lx+13,ly+17,lx-13,ly+17]);if(an){R(h,'#fff3cf',lx-12,ly+15,24,2);glow(h,lx,ly+14,62,'#f0a062',.5+.03*Math.sin(t*7))}}
function leine(h,S){if(S.foto)return;const{W,H}=S,x0=W>300?106:8,x1=W>300?W-40:W-8,y=W>300||H<216?15:22,n=Math.min(bilder.length,Math.floor((x1-x0)/26));L(h,'#a79ca0',1,[x0-6,y-3,(x0+x1)/2,y+2,x1+6,y-3]);
  for(let i=0;i<n;i++){const b=bilder[bilder.length-n+i],x=x0+14+i*26,neu=uhr-b.seit,k=neu<.5?eck(neu/.5):1,yy=y+1-(1-k)*26;h.save();h.translate(x,yy);h.rotate((ruhe?0:Math.sin(uhr*1.4+i*2)*.05)+(b.gut?0:.14));R(h,b.gut?'#fff3cf':'#756c76',-11,0,22,18);h.imageSmoothingEnabled=true;h.drawImage(b.klein,-10,1,20,14);R(h,'#d9735a',-1.5,-3,3,5);h.restore()}}
function wirt(h,S){const{W,H,A,eins}=S,wer=S.host,w=WIRT[wer];if(!w)return;const eng=!S.foto&&S.quer,hoehe=w.k[3]-w.k[1],unten=H-192+(eins?110:95-(plaetze.oben||0)),x=eng?W>300?58:45:W/2,s=eng?Math.min(.82,(unten-4)/hoehe):Math.min(S.foto?1:1.45,(unten-(H>215?46:4))/hoehe),t=uhr,rein=S.foto||A||!G.buehne?1:eck(clamp((G.buehne.t-G.buehne.d+.45)/.45)),y=unten+(1-rein)*90;
  glow(h,x,y-hoehe*s*.5,hoehe*s*.9,w.c,.32);if(wer==='argus'&&!S.foto){L(h,'#170d22',4,[x,0,x+Math.sin(t*.5)*5*s,y-hoehe*s+4])}
  const p=S.foto?{...laune(G,t),talk:0}:laune(G,t);if(S.foto&&A?.gut&&A.a!=='boese'&&A.a!=='rost')p.hp=0;figur(h,wer,x,y,s,t,p)}
/* Beim letzten Foto wollen alle mit drauf */
function alle(h,S){const{W,H,eins}=S,y=H-192+(eins?110:95-(plaetze.oben||0)),l=['krall','funk','argus','oma','rost'],eng=!S.foto&&S.quer,k=S.foto||S.A.fertig?1:clamp(S.A.t/1.6),x0=W/2,hoch=H>215;
  const s=eng?.66:hoch?.86:.6,ax=eng?52:x0,ay=eng?y-22:hoch?y-58:y-34;glow(h,ax,ay-40*s,110*s,'#fbd28a',.5);figur(h,'auge',ax,ay+(1-eck(k))*60,s,uhr,{hp:0,gut:true,augelid:S.foto&&!S.fehl?.75:1,steer:0});
  l.forEach((n,i)=>{const q=eck(clamp(S.foto||S.A.fertig?1:(S.A.t-.25-i*.22)/.6)),x=x0+(i-2)*(W>300?62:50);figur(h,n,x,y+(1-q)*70+(ruhe?0:Math.sin(uhr*3+i)*1.2),n==='argus'?.4:n==='rost'?.5:.46,uhr,{hp:0})})}
function szene(h,S){const{W,H,A}=S,oy=H-192,t=uhr,br=S.br=breit(W),ox=(W-256)/2,n=G.o.n,eins=S.eins=n<=4,spiel=zustand==='spiel'||S.foto;S.host=spiel&&!(G.buehne&&G.buehne.t<G.buehne.d-.45)?G.host:'';S.quer=W>H;
  h.save();if(G.wackel>0&&!ruhe&&!S.foto)h.translate(Math.sin(t*60)*G.wackel*4,0);zimmer(h,S);leine(h,S);const gross=spiel&&A?.a==='schluss';gross?alle(h,S):wirt(h,S);
  glow(h,W/2,H+14,W*.62,'#35908a',.3+(ruhe?0:.05*Math.sin(t*11)*Math.sin(t*3.1)));
  h.save();h.translate(ox,oy);sofa(h,eins,br,false);
  if(spiel&&G.host==='argus'&&A&&!A.fertig&&!S.foto){const x=A.wer!=null?128+plaetze[A.wer].dx*br:A.a==='licht'?(Sofa.soll(A)==='links'?20:236):128,von=S.quer?58-ox:128;h.save();h.globalCompositeOperation='lighter';h.globalAlpha=.34;h.fillStyle=lin(h,0,40,0,190,'#fbd28a','#f0a06222');h.beginPath();h.moveTo(von-8,42);h.lineTo(von+8,42);h.lineTo(x+30,190);h.lineTo(x-30,190);h.fill();h.restore()}
  for(let i=0;i<n;i++)if(!plaetze[i]?.vorn)mensch(h,i,S);sofa(h,eins,br,true);for(let i=0;i<n;i++)if(plaetze[i]?.vorn)mensch(h,i,S);
  if(W>300&&G.host!=='rost'&&!gross){h.save();h.translate(-26,189);h.scale(.95,.95);hund(h,0,0,ruhe?0:t);h.restore()}
  if(spiel&&A&&!S.foto)requisiten(h,S,A);h.restore();
  if(S.foto&&A){if(A.a==='kuh')kuh(h,W*.72,H-192+70,1.15,t);if(A.a==='kuchen')kuchen(h,W*.8,H-192+82,1.1,.4)}
  if(spiel&&(G.host==='dunkel'||G.host==='kerze')&&!S.foto)finster(h,S,A);
  h.restore();
  const v=h.createRadialGradient(W/2,H-80,60,W/2,H-90,Math.max(W,H)*.72);v.addColorStop(0,'#0b071200');v.addColorStop(1,'#0b0712b0');h.fillStyle=v;h.fillRect(0,0,W,H);if(spiel&&A&&!A.fertig&&!S.foto)schild(h,S,A);
  if(G.blitz>0&&!ruhe&&!S.foto&&!S.rein){h.globalAlpha=G.blitz*.55;R(h,'#fff3cf',0,0,W,H);h.globalAlpha=1}}
function kuchen(h,x,y,s,weg=0){h.save();h.translate(x,y);h.scale(s,s);E(h,'#d8cdc6',0,9,17,4);E(h,'#a79ca0',0,10,12,2.4);const w=14-weg*14;P(h,'#7a4a3a',[-13,-6,-13+w*2,-6,-13+w*2,8,-13,8]);R(h,'#fff3cf',-13,0,w*2,2);P(h,'#d9735a',[-14,-10,-12+w*2,-10,-12+w*2,-5,-14,-4]);for(let i=0;i<w/3.5;i++)E(h,'#b3202f',-10+i*7,-11,2.4);h.restore()}
function knochen(h,x,y,r){h.save();h.translate(x,y);h.rotate(r);for(const[c,k]of[['#0b0712',1.6],['#fff3cf',0]]){R(h,c,-9-k,-2.6-k,18+2*k,5.2+2*k);for(const a of[-1,1])for(const b of[-1,1])E(h,c,a*9.5,b*3,3.7+k)}h.restore()}
function requisiten(h,S,A){const t=uhr,z=A.fertig?G.uhr-A.fertig:0,n=G.o.n;
  if(A.a==='kuh'){const k=Math.min(1.15,A.t/2.2-.1);kuh(h,-30+k*92+z*230,(S.quer?84:62)-z*30,S.quer?.85:1.2,t)}
  if(A.a==='kuchen'){const k=clamp((A.t-1.8)/Sofa.TAKT,-1.6,n),i=Math.min(n-1,Math.max(0,Math.floor(k))),q=plaetze[i],r=plaetze[Math.min(n-1,i+1)],m=k<0?0:clamp((k-i-.55)/.45);if(k<n){const u=k<0?-110-k*-40:mix(q.dx,r.dx,eck(m)),y=(k<0?q.y:mix(q.y,r.y,eck(m)))+q.h*.5;glow(h,128+u*S.br,y,24,'#fbd28a',.5);kuchen(h,128+(k<0?mix(q.dx,-170,clamp(-k)):u)*S.br+(k<0?0:q.h*.34),y,.8,A.fest.size/n*.85)}}
  if(A.a==='tennis'&&!A.fertig){const x=ball(A),B=Sofa.BALL,b=(A.t-1.4)/B,k=b<0?0:b-Math.floor(b),y=(S.quer?92:78)-Math.sin(Math.min(1,k*1.7)*Math.PI)*16;glow(h,x,y,20,'#fbd28a',.6);knochen(h,x,y,ruhe?.4:t*7)}
  if(A.a==='zeig'&&!A.fertig){const q=plaetze[A.wer],x=128+q.dx*S.br-q.h*.5,y=q.y+q.h*.9;E(h,'#0b0712',x,y,6);E(h,'#d9735a',x,y,5);for(const[a,b]of[[-2,-1],[1,2],[2,-2]])E(h,'#241333',x+a,y+b,1);E(h,'#0b0712',x+5,y-4,2.6)}
  if(A.a==='leckerli'){for(let i=0;i<6;i++){const k=(t*.5+i/6)%1,x=(S.quer?58-(S.W-256)/2:128)+Math.sin(i*4+t)*34,y=86-k*70;if(A.k>i/9||A.gut){E(h,'#f0443c',x-2,y,2.5);E(h,'#f0443c',x+2,y,2.5);P(h,'#f0443c',[x-4.4,y+1,x+4.4,y+1,x,y+6.5])}}}
  if(A.a==='witz'&&A.teil)for(let i=0;i<5;i++){const k=(t*.8+i/5)%1;h.globalAlpha=1-k;L(h,'#fbd28a',1.6,[20+i*54,90-k*40,26+i*54,84-k*40]);h.globalAlpha=1}
  if(A.gut&&A.alle&&z<1.5&&!ruhe)for(let i=0;i<40;i++){const a=hash(i)*256,b=40+z*120*(.5+hash(i+4))-20*hash(i+7);R(h,['#fbd28a','#f0443c','#67bfa6','#86a5d6','#9fd53a'][i%5],a+Math.sin(z*7+i)*5,b,2.4,2.4)}}
/* Das Schild mit dem Vorbild */
function schild(h,S,A){const y=S.quer?76:S.H-192+44,r=S.quer?12:17,x=S.quer?S.W>300?16:13:28,wi=ruhe?0:Math.sin(uhr*5)*1.2,zwei=!S.quer;let a=A.teile[A.teil]?.w;if(A.a==='tennis')return;if(A.a==='geheim'){if(A.ph==='reihe'){ // groß in der Mitte: die geheime Miene oder ein ruhiger Strich für „du nicht“
    const X=S.quer?58:S.W/2,Y=S.quer?52:y-16,Q=S.quer?26:34;if(A.dran===A.wer)vorbild(h,A.gw,X,Y,Q);else{E(h,'#0b0712',X,Y,Q+2);E(h,'#4a4450',X,Y,Q);L(h,'#d8cdc6',Math.max(3,Q*.16),[X-Q*.5,Y,X+Q*.5,Y])}return}
    if(A.ph==='foto')a='freundlich';else if(A.ph==='rat')a='staunen';else return}
  if(A.mi)a=A.mi;if(A.a==='anders')a='freundlich';if(A.a==='ernst')a=Math.floor(uhr)%2?'mund':'boese';if(A.a==='halb'){vorbild(h,A.dreh?'boese':'freundlich',x,y+wi,r);vorbild(h,A.dreh?'freundlich':'boese',S.W-x,y-wi,r);return}
  if(A.a==='echo'){const k=A.teil?A.teil:Math.floor((A.t-.3)/1);if(!A.teil){if(k>=0&&k<3)vorbild(h,A.teile[k+1].w,S.quer?58:S.W/2,S.quer?52:y-16,S.quer?26:34);return}if(A.t-A.seit<2.4)return}
  if((A.a==='rost'||A.a==='ampel')&&A.t-A.seit<2.2)return; // erst selbst hinsehen, dann hilft das Schild
  if(A.a==='luege'&&A.t-A.seit<3.4){const q=Sofa.GEGEN[a];vorbild(h,q,x,y+wi,r);if(zwei)vorbild(h,q,S.W-x,y-wi,r);for(const z of zwei?[x,S.W-x]:[x]){L(h,'#f0443c',3,[z-r,y+r,z+r,y-r])}return}
  vorbild(h,a,x,y+wi,r);if(zwei)vorbild(h,a,S.W-x,y-wi,r)}
/* Strom weg: Man sieht nur noch Augen. Und wenn es gut läuft, eine Kerze */
function finster(h,S,A){const{W,H}=S,ox=(W-256)/2,oy=H-192,z=A?.fertig?G.uhr-A.fertig:0,hell=A?.fertig&&A.gut?clamp(z*3):0,x=W/2,y=oy+(S.eins?92:84);
  if(G.host==='kerze'){const r=26+(A?A.k:0)*120+(ruhe?0:Math.sin(uhr*9)*2)+hell*200;const v=h.createRadialGradient(x,y,4,x,y,r);v.addColorStop(0,'#0b071200');v.addColorStop(1,`rgba(8,5,14,${.9*(1-hell)})`);h.fillStyle=v;h.fillRect(0,0,W,H);R(h,'#fff3cf',x-3,y+2,6,15);E(h,'#a79ca0',x,y+17,9,2.6);if(!A||A.k>.05||!A.fertig){glow(h,x,y-3,24,'#fbd28a',.8);E(h,'#fbd28a',x,y-3,2.6,5+Math.sin(uhr*12));E(h,'#fff3cf',x,y-1.6,1.3,2.6)}}
  else{h.fillStyle=`rgba(8,5,14,${.87*(1-hell)})`;h.fillRect(0,0,W,H)}
  if(hell>.5)return;plaetze.forEach((q,i)=>{if(!G.P[i]||G.P[i].weg>=.9||(uhr+i*1.3)%4<.15)return;const f=F[i]||leer(),u=q.h/56,a=ox+128+q.dx*S.br+f.steer*6*u,b=oy+q.y+q.h/2-3*u;for(const s of[-1,1]){E(h,'#fffbe8',a+s*8.8*u,b,5*u,5.6*u);E(h,'#0b0712',a+s*8.8*u+Math.sin(uhr*1.3+i)*1.2,b,2.4*u,3*u)}})}
/* Der große Auftritt: Die Figur füllt das ganze Bild, in ihrer eigenen Szene */
function auftritt(h,W,H){const B=G.buehne,w=WIRT[B.h],t=uhr;if(!w){szene(h,{W,H,A:null});return}
  const hoch=H>W,oben=hoch?B.h==='krall'||B.h==='oma'?20:4:B.h==='krall'||B.h==='oma'?26:8,s=Math.max(W/256,(hoch?1:.8)*H/(146-oben))*(1+.25*(1-eck(clamp(B.t/.35)))+.1*(1-eck(clamp(B.t/2))));h.save();h.translate(W/2,-oben*s);h.scale(s,s);h.translate(-128,0);
  h.putImageData=()=>{};h.getImageData=()=>NICHTS;h.imageSmoothingEnabled=true;try{Bilder.male(h,w.s,t,{hit:ruhe?0:Math.max(0,.5-B.t),steer:Math.sin(t*1.3)*.5,talk:B.t<2.3?.4+.4*Math.sin(t*13):0,hp:B.h==='oma'?.2:B.h==='rost'?.9:.5,lid:0,ruhe})}finally{delete h.putImageData;delete h.getImageData}h.restore();
  const a=hoch?H:H*.8;h.fillStyle=lin(h,0,a-18*s,0,a,'#0b071200',hoch?'#170d22':'#0b0712');h.fillRect(0,a-18*s,W,18*s+1);if(!hoch)R(h,'#0b0712',0,a,W,H-a)} // unten ist Platz für die Ansage
function male(){const A=zustand==='spiel'?G.auf:null;if(zustand==='spiel'&&G.buehne&&WIRT[G.buehne.h]&&G.buehne.t<G.buehne.d-.45)auftritt(g,BW,BH);else szene(g,{W:BW,H:BH,A});Bilder.raster(g,BW,BH)}
/* ---------- Ansage: groß, was zu tun ist. Klein, was die Figur dazu sagt ---------- */
const nenne=i=>!probe&&Name.von(AB+i)||Ü('Kissen {0}',i+1),wer=i=>probe?i+1:kissen(i);
const stimme=(w,t,...a)=>{t=Ü(t,...a);if(GELB.includes(w)&&G.auf?.a!=='schluss')t=t.toLocaleUpperCase(Sprache());return Ü(w)+': '+Ü('„{0}“',t)};
const AUFTRITT={oma:['Oma Edda will ein Familienfoto.',['Oma Edda','Seht nett aus. Ich weiß, dass ihr es könnt.']],rost:['Rost hat die Kamera im Maul.',['Mina','Macht, was er will. Dann gibt er sie wieder her.']],krall:['Frau Krall prüft eure Gesichter.',['Frau Krall','Jede Miene kostet. Ich schreibe mit.']],
 funk:['Onkel Funk geht auf Sendung!',['Onkel Funk','Live aus eurem Wohnzimmer! Wer hat aufgeräumt? Keiner!']],argus:['Argus 7 übernimmt.',['Argus 7','Ich sehe {0} Objekte und einen Krümel.']],dunkel:['Stromausfall!',['Mina','Ich hab eine Taschenlampe. Ohne Batterie.']],
 kerze:['Die Sicherung ist raus!',['Oma Edda','Ruhig bleiben. Ich hab noch eine Kerze.']],geheim:['Mina hat ein Geheimnis.',['Mina','Einer von euch spielt gleich falsch. Mit Absicht.']],auge:['Das Auge steht am Fenster.',['Das Auge','Ich schaue schon die ganze Zeit zu. Darf ich auch mal?']]};
const SPRUCH={freundlich:[['Oma Edda','Es gibt Kuchen. Vielleicht.'],['Oma Edda','Tut so, als mögt ihr euch.']],kuchen:[['Oma Edda','Ein Stück für jeden. Abbeißen, nicht einatmen.']],halb:[['Oma Edda','Wie an Weihnachten.']],staunen:[['Oma Edda','Ich habe im Lotto gewonnen. Einen Toaster.']],
 rost:[['Mina','Er kann drei Gesichter. Gut hingucken!']],tennis:[['Mina','Achtung, er täuscht gern an.']],boese:[['Mina','Er meint es nicht so. Ihr schon.'],['Mina','Denkt an den Abwasch.']],leckerli:[['Mina','Liebe ist das schönste Leckerli. Macht auch nicht dick.']],
 ampel:[['Frau Krall','Sehe ich weg, sparen wir Strom.']],pass:[['Frau Krall','Für den Ausweis wird nicht gelacht.'],['Frau Krall','Da fliegt nichts. Gucken Sie geradeaus.']],ernst:[['Frau Krall','Wer lacht, spült.']],
 kuh:[['Onkel Funk','Eine Kuh! Auf Kanal 4!']],welle:[['Onkel Funk','Das Sofa macht die Welle. Kissen 1 fängt an.']],zeig:[['Argus 7','Ein Keks fehlt.'],['Argus 7','Ich weiß es. Ich sage es nicht.']],anders:[['Argus 7','Abweichung gefunden. Sie gefällt mir.']],licht:[['Argus 7','Bewegen Sie sich unauffällig.']],
 bunt:[['Mina','Sieht ja keiner. Also traut euch!']],luege:[['Das Auge','Ich lüge. Tut das Gegenteil.']],finale:[['Das Auge','Nur noch fünf Bilder auf dem Film!']],schluss:[['Das Auge','Darf ich mit drauf?'],['Oma Edda','Rutscht mal. Das Auge kommt mit drauf.']],rettung:[['Oma Edda','Strom ist auch nur Liebe mit Kabel.']],geheim:[['Mina','Nicht linsen. Ich seh das.']]};
/* Jeder Film hat seinen Titel, seine Auftritte und seinen Schlusssatz. '' ist das Familienalbum */
const FILM={'':{titel:'Das Familienalbum'},
 krimi:{titel:'Der Fall Keks',ende:'Fall gelöst!',bilanz:['1 Beweisfoto, {1} Punkte. Der Keks bleibt verschwunden.','{0} Beweisfotos, {1} Punkte. Der Keks bleibt verschwunden.'],auftritt:{argus:['Der Fall Keks. Regie: Argus 7.',['Argus 7','Ein Keks fehlt. Niemand verlässt das Sofa.']],krall:['Frau Krall führt das Verhör.',['Frau Krall','Ich frage nur einmal. Dann frage ich noch mal.']],geheim:['Einer von euch war es.',['Mina','Ich weiß, wer. Ich sag es nur dem Täter.']],auge:['Das Auge sagt aus.',['Das Auge','Ich habe alles gesehen. Ich sehe ja sonst nichts.']]}},
 grusel:{titel:'Die Nacht ohne Strom',ende:'Licht an!',bilanz:['1 Foto, {1} Punkte. Gegruselt hat sich nur das Auge.','{0} Fotos, {1} Punkte. Gegruselt hat sich nur das Auge.'],auftritt:{dunkel:['Die Nacht ohne Strom. Regie: die Sicherung.',['Mina','Nicht erschrecken. Das bin nur ich. Glaub ich.']],rost:['Im Flur knurrt etwas.',['Mina','Das ist Rost. Oder der Kühlschrank.']],funk:['Onkel Funk erzählt vom Rauschen.',['Onkel Funk','Es war einmal ein Sender. Der sendete nur nachts.']],auge:['Am Fenster leuchtet etwas.',['Das Auge','Keine Angst. Ich hab selber welche.']]}}},FOLGE={'':'krimi',krimi:'grusel',grusel:''};
let film='';
const WITZ=[['Was macht ein Pirat am Computer?','Er drückt die Enter-Taste! Haha!'],['Treffen sich zwei Magneten. Sagt der eine:','Was soll ich heute bloß anziehen?'],['Ich hab mit dem Kühlschrank geredet.','Er war ganz offen zu mir.'],['Mein Arzt sagt, ich brauche eine Brille.','Komisch. Ich sehe hier gar keinen Arzt.']];
const DAZU=[['Frau Krall','Halt. So geht das nicht.'],['Onkel Funk','Werbepause! Anderes Gesicht!'],['Das Auge','Ich kann mich nicht entscheiden.']];
const GUT={oma:['Oma Edda','Das kommt in den Flur.'],rost:['Mina','Er wedelt. Das heißt: noch mal!'],krall:['Frau Krall','Genehmigt. Mit Stempel.'],funk:['Onkel Funk','Applaus! Vom Band, aber ehrlich!'],argus:['Argus 7','Objekte erfasst. Objekte sind nett.'],dunkel:['Mina','Ihr habt ja Gesichter da drunter!'],geheim:['Mina','Ich hab nichts verraten. Fast nichts.'],auge:['Das Auge','Noch eins. Bitte.'],kerze:['Oma Edda','Na also. Geht doch.']};
const FEHL={oma:['Oma Edda','Hier seid ihr nur Farbe. Aber schöne Farbe.'],rost:['Mina','Er hat auf den Auslöser gesabbert.'],krall:['Frau Krall','Abgelehnt. Kommen Sie gleich wieder.'],funk:['Onkel Funk','Das schneiden wir raus! Ach nein, wir sind live!'],argus:['Argus 7','Bild unscharf. Ich habe geblinzelt.'],dunkel:['Mina','Zu dunkel. Man sieht nur Zähne.'],geheim:['Mina','Ich hab nichts verraten. Fast nichts.'],auge:['Das Auge','Meine Hand hat gezittert. Ich habe keine Hand.'],kerze:['Oma Edda','Dann eben gute Nacht, ihr Lieben.']};
function ansage(A){const h=Math.ceil(G.o.n/2),T=w=>Ü(Sofa.TUN[w]),w=A.teile[A.teil]?.w;return{leckerli:()=>Ü('Guckt Rost lieb an!'),rettung:()=>Ü('Lieb gucken, dann wird es wieder hell!'),kuchen:()=>Ü('Mund auf, wenn der Kuchen kommt!'),rost:()=>Ü('Macht, was Rost macht!'),tennis:()=>Ü('Köpfe zum Knochen!'),ampel:()=>Ü('Lieb, solange sie hinsieht. Sonst keine Miene!'),
  witz:()=>Ü(A.teil?'Jetzt lachen!':'Noch nicht lachen!'),echo:()=>Ü(A.teil?'Und jetzt ihr!':'Merkt euch das!')+(A.teil?` ${A.teil}/3`:''),zeig:()=>Ü('Wer war am Keks? Alle gucken zu Kissen {0}!',wer(A.wer)),licht:()=>Ü('Köpfe zum Licht!'),bunt:()=>Ü('Jeder ein anderes Gesicht!'),luege:()=>T(Sofa.GEGEN[w]),finale:()=>`${A.teil+1}/5  ${T(w)}`,
  anders:()=>Ü('Alle lieb. Nur Kissen {0}: Brauen hoch!',wer(A.wer)),ernst:()=>Ü('Kissen {0} bleibt ernst. Alle anderen: Grimassen!',wer(A.wer))+'  '+Math.max(1,Math.ceil((1-A.k)*4.5)),welle:()=>Ü('Welle! Brauen hoch, wenn das Licht kommt.'),kuh:()=>Ü('Mund auf für die Kuh!'),pass:()=>Ü('Passfoto! Keine Miene.'),
  geheim:()=>({zu:Ü('Alle Augen zu! Bei jedem Ton guckt ein Kissen kurz: erst 1, dann 2, dann 3 …'),reihe:A.dran===A.wer?Ü('Kissen {0}: Du! Beim Foto heimlich: {1}',wer(A.dran),T(A.gw)):Ü('Kissen {0}: Du nicht.',wer(A.dran)),auf:Ü('Augen auf!'),foto:Ü('Alle lieb gucken!'),rat:Ü('Wer war anders? Brauen hoch, wenn der Pfeil dort ist!')})[A.ph],wechsel:()=>Ü(A.teil?'Und jetzt: {0}':'Erst mal: {0}',T(w)),halb:()=>Ü(A.dreh?'Kissen 1 bis {0} böse. Der Rest lieb!':'Kissen 1 bis {0} lieb. Der Rest böse!',h),schluss:()=>Ü('Letztes Foto! Alle lieb gucken!')}[A.a]?.()??T(A.a)}
function dazu(A){if(A.a==='witz')return stimme('Onkel Funk',WITZ[A.witz][A.teil]);if(A.a==='wechsel')return stimme(...DAZU[A.teil?G.nr%2:2]);if(A.a==='echo')return stimme('Onkel Funk','Das Publikum singt nach. Das Publikum seid ihr.');if(A.a==='zeig'&&A.t>2)return Ü('Kissen {0} lächelt ganz unschuldig.',wer(A.wer));
  const l=SPRUCH[A.a];return stimme(...l[G.nr%l.length])}
/* In der Probe hängt alles an Kissen 1. Das sagt das Spiel auch */
const verpennt=A=>probe&&A.ab?.some(x=>x.i===0);
let zeitbalken;function ruf(gross,klein='',zeit=null){const k=gross+'|'+klein+'|'+(zeit!=null),r=$('ruf');if(k!==alt){alt=k;r.innerHTML='';r.classList.toggle('lang',gross.length>27);r.append(gross);if(klein)r.append(el('small',klein));zeitbalken=null;if(zeit!=null){const z=el('div','',{id:'zeit'});z.append(zeitbalken=el('i'));r.append(z)}}if(zeitbalken)zeitbalken.style.transform=`scaleX(${zeit})`}
function anzeige(){const A=G.auf,B=G.buehne,sp=zustand==='spiel';$('oben').style.visibility=sp?'':'hidden';$('alles').classList.toggle('auftritt',sp&&!!B&&!!WIRT[B.h]&&B.t<B.d-.45);$('alles').classList.toggle('mitte',!sp||!A&&!B);
  if(sp){setze($('pkt'),G.punkte.toLocaleString(Sprache()));$('strom').style.transform=`scaleX(${G.strom/100})`;$('strom').style.background=G.strom<30?'#f0443c':'';setze($('uhr'),Math.min(G.alle,G.nr)+'/'+G.alle);
    if(G.pause)ruf(Ü('Ist da wer?'),Ü('Das Auge sieht nur Kissen.'));else if(B){B.erst??=!(G.gez??=new Set).has(B.h)&&!!G.gez.add(B.h);const[a,[w,t]]=B.erst&&FILM[film].auftritt?.[B.h]||AUFTRITT[B.h];ruf(Ü(a),stimme(w,t,G.o.n))}else if(!A)ruf(Ü('Gleich geht es los.'),Ü('Macht einfach, was hier steht.'));
    else if(A.fertig&&A.a==='geheim')ruf(Ü(!A.tat?'Kissen {0} hatte das Geheimnis. Es blieb eins.':A.richtig?'Erwischt! Es war Kissen {0}.':'Es war Kissen {0}. Keiner hat es gemerkt!',wer(A.wer)),stimme(...GUT.geheim));
    else if(A.fertig){const[w,t]=A.lacht?['Frau Krall','Gelacht. Na gut. Dann spüle ich.']:(A.gut?GUT:FEHL)[G.host];ruf(A.gut?Ü(A.alle?'Klick! Alle drauf!':'Klick! Fürs Album.')+' +'+A.wert:Ü('Verwackelt!'),!A.gut&&verpennt(A)?Ü('Kissen 1 hält den Auslöser. Kissen 1 bist du.'):stimme(w,t))}
    else ruf(ansage(A),A.a==='geheim'&&(A.ph==='zu'||A.ph==='reihe')?(ton?'':Ü('Ohne Ton: Zählt mit, wie oft es hell wird.')):G.starrt?Ü('Alle gucken zu dir. Du hältst den Auslöser!'):dazu(A),Math.max(0,1-A.t/A.frist))}
  [...$('nummern').children].forEach((b,i)=>{b.style.visibility=sp&&B&&WIRT[B.h]&&B.t<B.d-.45?'hidden':'';b.classList.toggle('dran',sp&&!!A&&!A.fertig&&(A.a==='geheim'?(A.ph==='rat'?A.licht===i:A.ph==='reihe'&&A.dran===i):A.wer===i||A.mi&&Sofa.licht(A)===i));b.classList.toggle('weg',(G.P[i]?.weg||0)>.9)})}
/* ---------- Ablauf ---------- */
const MUSIK={geheim:'stille',oma:'oma',rost:'knister',krall:'weg',funk:'knister',argus:'kampf',dunkel:'stille',kerze:'stille',auge:'auge'};
/* Augen wieder auf: Der Schirm wird einmal weich warm und hell, das merkt man durch die Lider. Dazu auf Android ein kurzes Brummen. Höchstens alle 1,5 Sekunden, mit „Ohne Wackeln und Blitze“ schwächer */
let hellT=-9;function hell(lang){const jetzt=performance.now()/1000;if(jetzt-hellT<1.5)return;hellT=jetzt;let e=document.getElementById('hell');if(!e){e=document.createElement('div');e.id='hell';e.setAttribute('aria-hidden','true');e.style.cssText='position:fixed;inset:0;background:#ffdca8;opacity:0;pointer-events:none;z-index:9;transition:opacity .45s ease';document.body.append(e)}e.style.opacity=ruhe?.3:.8;setTimeout(()=>{e.style.opacity=0},lang?900:520);try{navigator.vibrate?.(lang?[70,60,70]:70)}catch{}}
function klang(vor){const A=G.auf,B=G.buehne;if(G.fotos>vor.fotos){fx.klick();A.alle?fx.stufe(3):fx.perfekt(Math.min(7,G.serie-1));foto(true);if(A.a==='rettung')Musik.spiele(MUSIK.oma)}else if(G.fehl>vor.fehl){fx.autsch();foto(false)}
  else if(B&&B!==vor.B){({rost:fx.knurr,funk:fx.an,dunkel:fx.aus,kerze:fx.aus}[B.h]||fx.gong)();Musik.spiele(MUSIK[B.h])}
  else if(A&&!A.fertig){if(A.umschalt){A.umschalt=false;A.a==='finale'?fx.klick():A.a==='geheim'?(A.ph==='auf'?(fx.gong(),hell(true)):A.ph==='reihe'?(fx.perfekt(Math.min(7,A.dran)),hell()):A.ph==='rat'?fx.klick():fx.tick(.3)):fx.gut()}if(A.a==='tennis'&&A.ball!==vor.ball&&A.ball>=0)fx.klick();if(A.mi&&A.fest.size>vor.fest)fx.perfekt(Math.min(7,A.fest.size-1));if(A.k>vor.k&&uhr>tonT&&!A.mi){tonT=uhr+.22;fx.laden(Math.min(1,A.k))}}
  Musik.druck(Math.min(1,G.nr/G.alle));Musik.eile(A?.a==='finale'?1.18:A&&!A.fertig&&A.t>A.frist*.7?1.08:1)}
/* ---------- Unterschriften: Sie erzählen, was auf dem Bild wirklich los war. Über Leute wird nur nett geredet ---------- */
const BILD={freundlich:['So seht ihr aus, wenn keiner Hunger hat.','Lächeln in Arbeit.'],kuchen:['Von diesem Kuchen gibt es nur noch dieses Foto.','Der Kuchen ist einfach weitergeflogen.'],halb:['Die eine Hälfte hat beim Würfeln gewonnen.','Am Ende wusste keiner mehr, auf welcher Seite er ist.'],staunen:['In diesem Moment kam die Stromrechnung.','Die Überraschung kam zu früh.'],
 rost:['{0} Hunde auf einem Sofa. Einer davon ist echt.','Rost übt das noch mal mit euch.'],tennis:['Der Knochen liegt jetzt hinter dem Sofa.','Alle gucken. Jeder woandershin.'],boese:['Einer hat das letzte Stück Käse genommen.','Böse gucken wollte hier keiner. Auch schön.'],leckerli:['Liebe ist das schönste Leckerli. Rost hat zwei genommen.','Rost hat sich sein Leckerli selbst geholt.'],
 ampel:['Frau Krall hat auch gelächelt. Das Foto davon ist verschwunden.','Im falschen Moment gelächelt. Strafzettel mit Herzchen.'],pass:['Damit kommt ihr über jede Grenze. Zurück vielleicht nicht.','Ausweis abgelehnt. Grund: gute Laune.'],ernst:['{0} hat nicht gelacht. Innen schon.','{0} gegen alle. Unentschieden.'],
 witz:['Der Witz war alt. Ihr wart gut.','Die Pointe kam an. Nur nicht bei allen gleichzeitig.'],kuh:['Die Kuh hat zurückgewinkt.','Die Kuh kommt wieder, wenn ihr so weit seid.'],welle:['Die Welle ist bis zur Brücke gerollt.','Ebbe. Kommt ja wieder.'],echo:['Nachgemacht wie gedruckt.','Jeder hat etwas anderes gesungen. So entsteht Jazz.'],
 zeig:['{0} war es nicht. Sagt {0}.','Der Keks bleibt ein ungelöster Fall.'],anders:['{0} hat etwas gesehen. Wir fragen nicht.','Eine Person sollte anders sein. Es waren dann alle.'],licht:['Synchronschwimmen, nur trocken.','Das Licht war links. Oder rechts. Es war ein Licht.'],bunt:['Als das Licht anging, war das hier los.','Im Dunkeln seht ihr euch alle ähnlich.'],
 luege:['Das Auge hat gelogen. Ihr habt es gemerkt.','Reingefallen. Das Auge kichert. Ohne Mund.'],wechsel:['Erst so, dann so. Erwischt beim So.','Genau zwischen zwei Gesichtern erwischt.'],finale:['Fünf Gesichter in zehn Sekunden. Ab jetzt ist das ein Beruf.','Der Film war schneller.'],schluss:['Alle drauf. Das Auge wollte schon immer mal vor die Kamera.','Das Auge war so aufgeregt, dass es gewackelt hat.'],rettung:['Eine Kerze und {0} Gesichter. Das reicht.','Dunkel. Aber gemütlich.'],geheim:['Einer war anders.','Einer war anders.']};
const EIGEN={freundlich:'{0} kann gar nicht anders als nett.',boese:'{0} denkt an den Abwasch.',staunen:'{0} hat die Rechnung gesehen.',mund:'{0} singt schon die zweite Strophe.',links:'{0} hat nebenan Kuchen gehört.',rechts:'{0} hat nebenan Kuchen gehört.',ernst:'{0} ist innerlich voll dabei.',weg:'{0} ist nur kurz Kuchen holen.'};
const KNAPP='In der letzten Sekunde. Wie jedes Jahr.';
function unterschrift(A,gut){const da=bilder.map(b=>b.t[0]),n=G.o.n,x=A.ab;if(A.a==='geheim')return[!A.tat?'{0} hatte ein Geheimnis. Es ist bis heute eins.':A.richtig?'{0} hat heimlich etwas anderes gemacht. Ihr habt es gemerkt.':'{0} hat heimlich etwas anderes gemacht. Keiner hat es gemerkt.',nenne(A.wer)];if(A.lacht)return['{0} hat gelacht. Endlich.',nenne(A.wer)];if(gut&&x.length===1&&A.wer==null&&!(probe&&x[0].i===0)&&!da.includes(EIGEN[x[0].w])&&da.filter(t=>Object.values(EIGEN).includes(t)).length<3)return[EIGEN[x[0].w],nenne(x[0].i)];
  if(gut&&A.t>A.frist*.85&&!A.mi&&A.a!=='schluss'&&!da.includes(KNAPP))return[KNAPP];return[BILD[A.a][gut?0:1],A.wer!=null?nenne(A.wer):A.a==='rost'?n+1:n]}
function foto(gut){const A=G.auf,k=el('canvas');k.width=256;k.height=200;const h=k.getContext('2d',{willReadFrequently:true}),f=plaetze.map((_,i)=>{const o={...fuehl(i)},w=A.schnapp?.[i]||G.P[i].W;for(const q in o)o[q]=q.startsWith('lid')?Math.random()<.08?1:0:w[q];return o});
  h.imageSmoothingEnabled=false;szene(h,{W:256,H:200,A,foto:true,f,fehl:!gut});
  if(!gut){const z=el('canvas');z.width=256;z.height=200;z.getContext('2d').drawImage(k,0,0);h.globalAlpha=.5;h.drawImage(z,9,-3);h.globalAlpha=.34;h.drawImage(z,-8,4);h.globalAlpha=1}
  Bilder.raster(h,256,200);const m=el('canvas');m.width=40;m.height=28;const q=m.getContext('2d');q.imageSmoothingEnabled=true;q.drawImage(k,8,22,240,168,0,0,40,28);
  bilder.push({bild:k,klein:m,gut,a:A.a,alle:A.alle,t:unterschrift(A,gut),seit:uhr})}
let malT=0;function tick(z){requestAnimationFrame(tick);try{takt(z)}catch(e){riss(e)}}
function takt(z){const dt=Math.min(.05,(z-letzt)/1000||0);letzt=z;uhr+=dt;Viele.takt(dt);if(haelt)return;
  if(zustand==='titel'&&titelbild?.isConnected&&uhr>=malT){malT=uhr+.05;titelMalen()}if(zustand==='suche')suchbild();if(zustand==='messen')staende();
  if(zustand==='spiel'){if(!probe)G.o.rate=Math.max(1.5,V.rate);else G.P[0].will=[...taste].pop()||'';const A=G.auf,vor={fotos:G.fotos,fehl:G.fehl,k:A?.k||0,B:G.buehne,fest:A?.fest.size||0,ball:A?.ball};Sofa.schritt(G,dt);if(!G.ende)klang(vor);else return schluss()}
  if(zustand==='suche'||zustand==='spiel'){anzeige();if(uhr>=malT||malT>uhr+1){malT=uhr+(BW*BH>62000?.03:0);male()}}}
/* ---------- Karten ---------- */
function reihe(knoepfe){const r=el('div','',{class:'reihe'});for(const[t,tun,leise]of knoepfe)r.append(Pikto(el('button',Ü(t),{onclick:tun,...(leise?{class:'leise'}:{})}),t));$('karte').append(r);return r}
function karte(teile,...knoepfe){echtWeg();const k=$('karte');k.hidden=false;k.innerHTML='';k.className='';for(const t of teile)k.append(Array.isArray(t)?el(t[0],t[1]):t);if(knoepfe.length)reihe(knoepfe).querySelector('button').focus({preventScroll:true});k.scrollTop=0;return k}
/* ruhWahl ist die gespeicherte Wahl, ruhe gilt gerade: Solange das Nachtlicht leuchtet, sind Blitze und Wackeln gedämpft */
let ruhWahl=ruhe;const ruheNeu=()=>{ruhe=ruhWahl||Nachtlicht.leuchtet()};
Nachtlicht.start({gesichter:()=>{const v=$('kamera');return V.P.filter(p=>p.weg<1).map(p=>({x:p.x/v.videoWidth,y:p.y/v.videoHeight,g:p.g/v.videoWidth}))},viele:()=>true,beiWechsel:ruheNeu});
const einstellungen=()=>({titel:'Einstellungen',zu:true,knoepfe:[['Ohne Wackeln und Blitze',()=>{ruhWahl=!ruhWahl;merke('ruhe',ruhWahl?'1':'0');ruheNeu()},'still',()=>ruhWahl],['ASMR-Geräusche',()=>Asmr.setze(!Asmr.an()),'still',()=>Asmr.an()],[NACHTLICHT,()=>Nachtlicht.weiter(),'still breit']]});
function rand(...teile){const a=$('rand');a.innerHTML='';a.hidden=!teile.length;$('alles').classList.toggle('seite',!!teile.length);a.append(...teile);masse()}
function stelle(z){echtWeg();zustand=z;haelt=false;$('halt').hidden=z!=='spiel';$('alles').classList.toggle('suche',z==='suche');eng()}
const eng=()=>{masse();$('alles').classList.toggle('eng',innerWidth-$('bild').getBoundingClientRect().right<104)};
addEventListener('resize',eng);document.fonts?.ready.then(eng);
function titel(){gang++;film='';stelle('titel');Viele.stopp();V.modus='';lass();rand();ruf('');Musik.eile(1);Musik.spiele('titel');
  V.modus='';besetze(6);
  const wahl=(t,k,v)=>[t,()=>{if(k==='lang')lang=v;else frech=v;merke('sofa-'+k,v?1:'')},'still',()=>(k==='lang'?lang:frech)===v];
  titelbild=startkarte($('karte'),{schild:'Das ganze Sofa',zeile:Ü('3 bis 8 Leute, eine Kamera'),text:'Das Auge möchte ein Familienfoto. Macht alle, was auf dem Bildschirm steht. Die Mehrheit zählt, keiner muss perfekt sein.',achtung:'Achtung: Bildrauschen und Flackern. Bei Epilepsie bitte nicht ohne ärztlichen Rat spielen.',
  gruppen:[{knoepfe:[['Los, alle aufs Sofa',()=>suche(),'haupt'],['Probieren ohne Kamera',probieren,'gift'],['Zurück zum Hauptmenü',()=>location.href='./','still']]},
  {titel:'Dauer und Laune',knoepfe:[wahl('Kurz','lang',false),wahl('Lang','lang',true),wahl('Gemütlich','frech',false),wahl('Frech','frech',true)]},
  einstellungen()],
  fuss:['Lang dauert knapp drei Minuten, kurz knapp zwei.','Nur filmen, wer einverstanden ist. Bei Kindern fragt ihr die Eltern. Die Bilder bleiben auf dem Gerät und werden nicht gespeichert, außer ihr nehmt am Ende das Schlussfoto selbst mit.','Ab 6 Jahren (Angabe des Anbieters): leichter Grusel und Zeitdruck.']})}
let titelbild=null;
/* Leute fürs Titelbild: jeder mit eigener Miene */
function besetze(n){G=Sofa.neu({n,bot:'echt',reihen:null});G.akt=0;F=[];setzeHin(n);G.P.forEach((p,i)=>{p.weg=0;Object.assign(p.W,leer(),[{freundlich:.9},{staunen:.8},{freundlich:.7,mund:.5},{boese:.8},{freundlich:1},{staunen:.9,mund:.6},{boese:.5},{freundlich:.8}][i%8])})}
function titelMalen(){const h=titelbild.getContext('2d',{willReadFrequently:true});h.imageSmoothingEnabled=false;szene(h,{W:256,H:192,A:null});Bilder.raster(h,256,192)}
/* Vorbereitung: Kamera, dann füllen sich die Kissen */
async function suche(){
  const ich=++gang,p=el('p',Ü('Einen Moment.'));stelle('laden');probe=false;Musik.wecke();wach();karte([['h2',Ü('Kamera startet')],p],['Zurück',titel,1]);
  try{await Viele.kamera();if(ich!==gang)return;await Viele.lade(k=>p.textContent=Ü('Gesichtserkennung lädt: {0} %',Math.round(k*100)));if(ich!==gang)return}catch(e){if(ich===gang)panne(e);return}
  bereite()}
function panne(e){gang++;Viele.stopp();V.modus='';stelle('panne');rand();const n=e?.name;karte([['h2',Ü('Das hat nicht geklappt')],['p',Ü(n==='NotAllowedError'||n==='SecurityError'?'Die Kamera ist nicht erlaubt. Erlaubt sie im Browser und versucht es noch mal.':n==='NotFoundError'||n==='OverconstrainedError'?'Hier ist keine Kamera zu finden.':n==='NotReadableError'||n==='AbortError'?'Die Kamera ist gerade woanders beschäftigt. Schließt andere Programme mit Kamera.':'Kamera oder Gesichtserkennung lassen sich nicht starten.')]],['Noch mal',()=>suche()],['Probieren ohne Kamera',probieren,1],['Zurück',titel,1])}
/* Reißt etwas mitten in der Runde, siehe fangnetz.js. Die Kamera geht aus, aber wer wo sitzt, bleibt gemerkt. Am Titel läuft das Menü einfach weiter */
function riss(e){if(!Fangnetz.zaehlt(e)||zustand==='titel'||zustand==='panne')return;const wo=zustand,ohne=probe,runde=wo==='spiel'||wo==='album',sitzen=!ohne&&runde&&V.an;
  gang++;if(sitzen)Viele.ruh();else Viele.stopp();V.fehler=String(e?.name||'Error');try{stelle('panne');rand();ruf('');lass()}catch(x){console.error(x)}Musik.eile(1);Musik.spiele('stille');
  Fangnetz.zeige(wo+(ohne?' probe':''),karte,async()=>{if(!runde)return suche();if(ohne)return start(true);if(!sitzen)return suche();const ich=++gang;try{stelle('laden');wach();await Viele.weiter();if(ich===gang)start(false)}catch(x){if(ich===gang)panne(x)}},titel)}
Fangnetz.spanne(riss);
let vor,anzahl,los,knopf,gezeigt='',gleich=0,gleichN=0,viele=-99; // gleich: So lange haben alle Zeit, sich nach dem Tippen wieder hinzusetzen
/* Spitznamen für die Kissen liegen auf den Plätzen 2 bis 9, damit der Name aus der Geschichte bleibt */
const AB=2,kissen=i=>Name.mit(String(i+1),AB+i);
function bereite(){gang++;stelle('suche');V.modus='kamera';hinweis=gezeigt=alt='';Musik.spiele('oma');$('karte').hidden=true;G=Sofa.neu({n:0,bot:'echt',reihen:null});G.akt=0;F=[];setzeHin(0);
  vor=el('canvas','',{id:'vor',role:'img','aria-label':Ü('Vorschau zum Ausrichten')});vor.width=320;vor.height=180;anzahl=el('h2',Ü('Das Auge sucht …'));
  los=el('button',Ü('Alle da? Los!'),{onclick:()=>{if(gleich)einrichten();else{gleich=uhr+6;gleichN=0}}});gleich=0;viele=-99;knopf=el('button',Ü('Kamera wechseln'),{class:'leise',onclick:kamerawechsel});los.disabled=true;
  rand(anzahl,los,el('button',Ü('Eure Namen'),{class:'leise',onclick:()=>{const n=V.P.length;if(n)Name.oeffne({ab:AB,plaetze:Array.from({length:n},(_,i)=>Ü('Kissen {0}',i+1))})}}),vor,knopf,el('p',Ü('Handy quer aufs Stativ, 2 bis 3 m weg, Licht an.')),el('small',Ü('Mit der Rückkamera das Bild auf den Fernseher spiegeln.')),el('small',Ü('Ein Bild an der Wand hat auch ein Kissen? Nummer antippen, dann fliegt es raus.')),el('button',Ü('Zurück'),{class:'leise',onclick:titel}))}
async function kamerawechsel(){const ich=gang;knopf.disabled=true;hinweis='';try{if(await Viele.wechsel()==='eine')hinweis=Ü('Dieses Gerät hat nur eine Kamera.')}catch{if(ich!==gang)return;try{V.seite=V.seite==='user'?'environment':'user';await Viele.kamera();hinweis=Ü('Die andere Kamera will nicht.')}catch(e){if(ich===gang)panne(e);return}}if(ich===gang)knopf.disabled=false}
function suchbild(){const n=V.P.length,k=n+'|'+V.reihen;if(k!==gezeigt){if(n>G.o.n)fx.gut();gezeigt=k;G.o.n=n;setzeHin(n,V.reihen)}
  G.P=V.P.map((p,i)=>({i,W:p.F,weg:p.weg,zeit:{},schw:{},sw:{}}));if(uhr>vorT){vorT=uhr+.08;const v=$('kamera'),h=v.videoHeight>v.videoWidth;if(h!==(vor.height>vor.width)){vor.width=h?180:320;vor.height=h?320:180}Viele.vorschau(vor.getContext('2d'))}
  setze(anzahl,n?Ü(n===1?'1 Gesicht gefunden':'{0} Gesichter gefunden',n):Ü('Das Auge sucht …'));if(n>1)viele=uhr;los.disabled=!gleich&&uhr-viele>8;
  if(gleich){if(n!==gleichN){gleichN=n;gleich=Math.max(gleich,uhr+3)}const r=Math.ceil(gleich-uhr);setze(los,Ü('Setzt euch! Los in {0}',Math.max(1,r)));if(r<=0&&n>1)return einrichten();if(uhr-gleich>12){gleich=0;setze(los,Ü('Alle da? Los!'))}}
  ruf(Ü('Wer sitzt da?'),hinweis||Ü(V.pannen>4?'Die Erkennung stolpert. Ladet die Seite neu.':V.hell<60?'Es ist ziemlich dunkel. Licht an!':n===1?'Einer allein ist kein Familienfoto.':n?'Fehlt jemand? Näher rücken und zur Kamera schauen.':'Alle hinsetzen und zur Kamera schauen.'))}
/* Einrichten: eine Miene nach der anderen, wie bei „Zu zweit“. Die Zeit läuft erst, wenn eine Person wirklich mitmacht, jede bekommt ihren eigenen Haken */
const SCHRITTE=[['ruhig','Guckt ganz normal.'],['freundlich','Lächelt, als gäbe es Kuchen.'],['boese','Guckt böse. Richtig böse.'],['staunen','Brauen hoch, als käme eine Kuh geflogen.']];
let chips=[];/* Ohne Nummer das neutrale Vorbild, mit Nummer der Kopf, den diese Person gleich auf dem Sofa hat */
function gesichtchen(k,f,weg,i){const h=k.getContext('2d',{willReadFrequently:true}),w=k.width,z=k.height;if(i===undefined)Bilder.gesicht(h,w,z,f,1,100,weg,true);else{R(h,rad(h,w/2,z/2,w*.7,'#1f666a','#14444c','#08161c'),0,0,w,z);weg?kissenbild(h,w/2,z*.55,z*.7,i,0):kopf(h,w/2,z*.56,z*.76,f,i,1)}Bilder.raster(h,w,z)}
function staende(){chips.forEach((s,i)=>{const p=V.P[i];if(p&&uhr>s.t){s.t=uhr+.1;gesichtchen(s.k,p.F,p.weg>1,i)}})}
async function einrichten(){if(V.P.length<2)return;const ich=++gang,n=Viele.festhalten(),alle=[...Array(n).keys()];stelle('messen');rand();ruf('');fx.klick();V.beiWerten=null;
  for(const[nr,[was,text]]of SCHRITTE.entries()){
    const h=el('h2',`${nr+1}/${SCHRITTE.length}  ${Ü(text)}`),p=el('p',Ü(nr?'Lasst euch Zeit. Es geht erst los, wenn ihr es macht.':'Kurz so bleiben. Keine Eile.')),st=el('div','',{class:'stand'}),v=el('canvas','',{class:'vorbild',role:'img','aria-label':Ü('So soll es aussehen')});v.width=72;v.height=60;gesichtchen(v,{...leer(),...(nr?{[was]:1}:{})},false);
    chips=alle.map(i=>{const s=el('span'),k=el('canvas'),b=el('b',`${kissen(i)} …`);z=el('i'),w=el('div','',{class:'balken'});w.append(z);k.width=48;k.height=40;s.append(k,b,w);st.append(s);return{s,k,b,z,t:0}});karte([h,p,v,st],['Zurück',titel,1]);$('karte').classList.add('messen');
    const fertig=alle.map(()=>false),ohne=alle.map(()=>false),zeit=alle.map(()=>0),an=alle.map(()=>0);let t=0,mehr=null;await warte(1.4);if(ich!==gang)return;
    while(!alle.every(i=>fertig[i]||ohne[i])){await warte(.1);if(ich!==gang)return;if(document.hidden)continue;t+=.1;
      for(const i of alle){chips[i].z.style.transform=`scaleX(${fertig[i]?1:Math.min(1,zeit[i]/1.1)})`;if(fertig[i]||ohne[i]||V.P[i].weg>.7)continue;
        if(nr&&!(Viele.regung(i)>.14)){if(an[i]>=.25&&zeit[i]>.15)setze(p,Ü('Gut! Noch kurz halten.'));an[i]=0;zeit[i]=Math.max(0,zeit[i]-.02);continue}
        if((an[i]+=.1)<.25)continue;if(!zeit[i])Viele.messen.start(i);zeit[i]+=.1;
        if(zeit[i]>=1.1&&Viele.messen.anzahl(i)>=5){if(Viele.messen.ende(was,i)){fertig[i]=true;chips[i].z.style.transform='none';t=Math.min(t,6);fx.gut();chips[i].b.textContent=`${kissen(i)} ✓`;chips[i].s.className='ja'}else{zeit[i]=an[i]=0;setze(p,Ü('Fast! Noch ein bisschen deutlicher.'))}}}
      if(t>12&&!mehr)mehr=reihe([['Ohne diese Übung weiter',()=>{for(const i of alle)if(!fertig[i]){ohne[i]=true;chips[i].s.className='ohne'}},1]])}
    mehr?.remove();if(nr){setze(h,Ü(fertig.some(Boolean)?'Sitzt! Und locker lassen.':'Und jetzt locker lassen.'));setze(p,'\u00a0');let r=0,m=0;while(r<1&&m<6){await warte(.1);if(ich!==gang)return;m+=.1;r=alle.every(i=>V.P[i].weg>.7||Viele.regung(i)<.16)?r+.1:0}await warte(.6)}else{setze(h,Ü('Sitzt!'));await warte(.9)}if(ich!==gang)return;
    if(!nr)Viele.messen.schluss()}
  Viele.messen.schluss();
  /* Jeder mit Namen stellt sich kurz mit seiner Melodie vor */
  const da=alle.filter(i=>Name.von(AB+i));if(da.length){let weiter=false;const h=el('h2',Ü('Das seid ihr')),k=el('canvas','',{class:'vorbild'}),w=el('h2','\u00a0');k.width=72;k.height=60;karte([h,k,w],[Ü('Los!'),()=>{weiter=true}]);$('karte').classList.add('messen');chips=[];
    for(const i of da){w.textContent=Name.von(AB+i);const d=Math.min(2.6,Name.spiele(AB+i,{seite:alle.length>1?i/(alle.length-1)*1.2-.6:0})||1.5);for(let t=0;t<d&&!weiter;t+=.1){gesichtchen(k,V.P[i].F,V.P[i].weg>1,i);await warte(.1);if(ich!==gang)return}if(weiter)break}}
  start(false)}
/* Probieren ohne Kamera */
function probieren(){gang++;stelle('titel');Musik.wecke();besetze(zahl); // nur im Zustand titel wird das Bild oben gemalt, sonst bliebe es nach einer Panne schwarz
  titelbild=startkarte($('karte'),{schild:'Das ganze Sofa',zeile:Ü('Wie viele sitzen auf dem Sofa?'),gruppen:[{spalten:6,knoepfe:[3,4,5,6,7,8].map(i=>[()=>String(i),()=>{zahl=i;besetze(i)},'still',()=>i===zahl])},{knoepfe:[['Hinsetzen',()=>start(true),'haupt'],['Zurück',titel]]}],fuss:['Du bist Kissen 1 und hältst den Auslöser: Ohne dein Gesicht gibt es kein Foto. Die anderen spielt das Spiel.']})}
const taste=new Set;function knoepfe(){const m=el('div','',{id:'mienen'});for(const[,w,n]of TAST){const b=el('button','',{'data-w':w}),k=el('canvas','',{'aria-hidden':'true'});k.width=22;k.height=22;const h=k.getContext('2d');h.save();vorbild(h,w,11,11,9);h.restore();h.clearRect(9,20.5,4,2);b.append(k,Ü(n));b.onpointerdown=e=>{try{b.setPointerCapture(e.pointerId)}catch{}mt(w,true)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>mt(w,false);b.oncontextmenu=e=>e.preventDefault();m.append(b)}
  rand(el('h2',Ü('Du bist Kissen 1')),m,el('small',Ü('Knopf halten oder Tasten Q W E R A D.')))}
const mt=(w,an)=>{taste[an?'add':'delete'](w);$('mienen')?.querySelector(`[data-w=${w}]`)?.classList.toggle('an',an)};
addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='Escape'||e.code==='KeyP'){if(zustand==='spiel')haelt?weiter():pause();return}const t=TAST.find(x=>x[0]===e.code);if(t&&probe&&zustand==='spiel'&&!e.ctrlKey&&!e.metaKey)mt(t[1],true)});addEventListener('keyup',e=>{const t=TAST.find(x=>x[0]===e.code);if(t)mt(t[1],false)});addEventListener('blur',()=>TAST.forEach(t=>mt(t[1],false)));
/* Wer den Auftritt schon kennt, tippt ihn weg */
$('bild').onclick=()=>{const B=G.buehne;if(zustand==='spiel'&&!haelt&&B&&B.t>.6&&B.t<B.d-.5)B.t=B.d-.45};
const motive=()=>{try{const l=JSON.parse(lese('sofa-motive','[]'));return Array.isArray(l)?l.filter(a=>Sofa.MOTIVE.includes(a)):[]}catch{return[]}};
function start(ohne,f=film){gang++;film=f;probe=ohne;stelle('spiel');bilder=[];F=[];alt='';taste.clear();Musik.wecke();wach();const n=ohne?zahl:V.P.length;if(ohne){Viele.stopp();V.modus='probe'}
  G=Sofa.neu({n,lang,frech,film,bot:ohne?'mit':'echt',saat:window.SAAT,kennt:motive(),revanche:rache,...(ohne?{}:{reihen:V.reihen})});if(!ohne){V.P.forEach((p,i)=>{G.P[i].weg=p.weg});V.beiWerten=(i,w)=>{if(zustand==='spiel'&&!haelt)Sofa.melde(G,i,w)}}$('karte').hidden=true;setzeHin(n,ohne?undefined:V.reihen);ohne?knoepfe():rand();eng();requestAnimationFrame(eng);Musik.spiele('oma')}
function pause(){if(zustand!=='spiel'||haelt)return;haelt=true;TAST.forEach(t=>mt(t[1],false));Musik.spiele('stille');titelbild=startkarte($('karte'),{schild:'Pause',gruppen:[{spalten:3,knoepfe:[['Weiterspielen',weiter,'haupt breit'],['Von vorn',()=>start(probe)],['Zum Titel',titel]]},einstellungen()]});const c=$('c'),h=Math.min(c.height,c.width*.75);titelbild.getContext('2d').drawImage(c,0,c.height-h,c.width,h,0,0,256,192)}
function weiter(){haelt=false;$('karte').hidden=true;Musik.wecke();Musik.spiele(MUSIK[G.host]||'knister');wach()}
/* ---------- Das Album ---------- */
const TITEL={freundlich:'Sonnenschein vom Dienst',boese:'Bester Wachhund nach Rost',staunen:'Goldene Augenbraue',mund:'Oberste Kuchenwache',dreh:'Schnellster Hals der Stadt',ernst:'Gesicht aus Granit. Muss nicht spülen.',fleiss:'Fleißigstes Gesicht des Abends',schnell:'War fertig, bevor es losging',eigen:'Eigenes Programm, guter Empfang',weg:'War beim Kuchen. Gute Wahl.'};
/* Welche Bilder kleben im Album? Das Gruppenbild zuerst, dann der Reihe nach. Von den verwackelten nur die zwei letzten, mehr wären geprahlt */
function auswahl(){const gut=bilder.filter(b=>b.gut&&b.a!=='schluss'),fehl=bilder.filter(b=>!b.gut),max=lang?9:7,k=new Set([...gut.sort((a,b)=>b.alle-a.alle).slice(0,max-Math.min(2,fehl.length)),...fehl.slice(-(gut.length?2:4))]);return[...bilder.filter(b=>b.a==='schluss'&&b.gut),...bilder.filter(b=>k.has(b))]}
function schluss(){stelle('album');const ziel=G.ende==='ziel',ich=++gang,S=Sprache();Musik.eile(1);ziel?fx.sieg():fx.aus();Musik.spiele(ziel?'oma':'stille');rand();ruf('');const pkt=G.punkte.toLocaleString(S);
  const b=auswahl(),f=el('div','',{id:'fotos'});b.forEach((x,i)=>{const o=el('figure','',{class:(x.a==='schluss'&&x.gut?'gross ':'')+(x.gut?x.alle?'gold':'':'fehl'),style:`--r:${((i*37%7)-3)*.55}deg;--n:${i}`}),t=Ü(...x.t);o.append(el('img','',{src:x.bild.toDataURL(),alt:Ü('Familienfoto')+': '+t}),el('figcaption',t));f.append(o)});
  const t=[['h2',Ü(ziel?FILM[film].ende||'Album voll!':'Sendeschluss')],['p',ziel?Ü(FILM[film].bilanz?.[G.fotos===1?0:1]||(G.fotos===1?'1 Foto, {1} Punkte. Oma Edda hängt es in den Flur.':'{0} Fotos, {1} Punkte. Oma Edda hängt sie alle in den Flur.'),G.fotos,pkt):G.fotos?Ü(G.fotos===1?'1 Foto ist trotzdem was geworden. {1} Punkte.':'{0} Fotos sind trotzdem was geworden. {1} Punkte.',G.fotos,pkt):Ü('Das Auge hat nur Sofa fotografiert. Es war ein schönes Sofa.')]];
  if(!ziel&&probe)t.push(['p',Ü('Kissen 1 hält den Auslöser. Kissen 1 bist du.')]);
  if(ziel){const gold=bilder.filter(x=>x.gut&&x.alle).length,p=el('p',gold<G.alle?Ü('{0} von {1} Fotos mit allen drauf. Schafft ihr {1}?',gold,G.alle):Ü('Alle {0} Fotos mit allen drauf. Jedes bekommt einen Goldrand.',gold),{class:'gold'});t.push(p)}
  if(ziel){const k=`sofa-best-${G.o.n}-${lang?1:0}${frech?1:0}${probe?'p':''}${film}`,alt=+lese(k,0);if(G.punkte>alt)merke(k,G.punkte);if(G.punkte>alt&&alt)t.push(['p',Ü('Neuer Rekord!')]);else if(alt)t.push(['p',Ü('Rekord: {0}',alt.toLocaleString(S))])}
  if(b.length)t.push(f);
  const o=ziel?Sofa.orden(G):[],orden1=(a,i)=>{const z=el('div'),k=el('canvas');k.width=44;k.height=46;const q={...leer(),...(Sofa.POSE.includes(a)?{[a]:1}:a==='dreh'?{steer:.9}:a==='fleiss'||a==='schnell'?{freundlich:1}:a==='eigen'?{staunen:1}:{})};gesichtchen(k,q,a==='weg',i);const s=el('span');s.append(el('b',nenne(i)),' '+Ü(TITEL[a]));z.append(k,s);return z};
  if(ziel){const l=el('div','',{id:'orden'});l.append(el('h2',Ü('Orden des Abends')));o.forEach((a,i)=>l.append(orden1(a,i)));t.push(l)}
  const neu=new Set(motive()),vorher=neu.size;for(const x of bilder)if(x.gut&&Sofa.MOTIVE.includes(x.a))neu.add(x.a);merke('sofa-motive',JSON.stringify([...neu]));const fehlt=Sofa.MOTIVE.length-neu.size;rache=Sofa.revanche(G)||'';
  const mehr=[];if(rache)mehr.push(Ü('{0} will eine Revanche.',Ü(NAME[rache])));if(neu.size)mehr.push(fehlt?Ü('Motive im Album: {0} von {1}.',neu.size,Sofa.MOTIVE.length):neu.size>vorher?Ü('Alle {0} Motive gesammelt! Das Auge weint ein bisschen.',neu.size):'');if(mehr.some(Boolean))t.push(['p',mehr.filter(Boolean).join(' ')]);
  /* Ein echtes Foto gibt es nur, wenn die Kamera läuft und jemand ausdrücklich darauf tippt */
  const kann=ziel&&!probe&&V.an&&$('kamera')?.videoWidth>0;if(kann){const z=el('div','',{id:'echtfrage'});z.append(el('p',Ü('Mina: „Darf es noch ein echtes Foto sein? Nur wenn alle wollen.“')),Pikto(el('button',Ü('Echtes Schlussfoto'),{class:'leise',onclick:()=>echtFoto(album)}),'Echtes Schlussfoto'));t.push(z)}
  const album=(still)=>{if(still)f.classList.add('still');karte(t,...(ziel&&(probe||V.an)?[[Ü('Noch ein Film: {0}',Ü(FILM[FOLGE[film]].titel)),()=>start(probe,FOLGE[film])]]:[]),['Noch mal',()=>probe?start(true):V.an?start(false):suche(),...(ziel&&(probe||V.an)?[1]:[])],...(probe?[]:[['Andere Leute',()=>{for(let i=0;i<8;i++)Name.setze(AB+i,'');if(!V.an)return suche();Viele.neu();bereite()},1]]),['Zum Titel',titel,1]).classList.add('album');if(!still)(async()=>{const ich=++gang;for(let i=0;i<b.length;i++){await warte(i?.28:.5);if(ich!==gang)return;fx.klick()}})()};
  if(ziel&&b.length)feier(b,o,orden1,()=>album(true));else album()}
/* Die Feier: jedes Foto einzeln groß, das Gruppenbild zuletzt, dann jeder Orden für sich. Tippen geht einen Schritt weiter */
async function feier(b,o,orden1,album){const ich=++gang,k=karte([]),gr=el('div','',{id:'gross'}),wo=el('p','',{class:'wo','aria-hidden':'true'});k.className='feier';k.append(gr,wo);let jetzt=()=>{};
  const halt=s=>new Promise(r=>{const t=setTimeout(r,s*1000);jetzt=()=>{clearTimeout(t);r()}});gr.onclick=()=>jetzt();k.append(el('button',Ü('Zum Album'),{class:'leise ueber',onclick:()=>{if(ich===gang){gang++;album()}}}));
  const gruppe=b.filter(x=>x.a==='schluss'&&x.gut).slice(0,1),l=b.filter(x=>!gruppe.includes(x)).slice(0,6),n=l.length+o.length+gruppe.length;let nr=0;
  const zeig=async(x,g)=>{const fig=el('figure','',{class:(x.gut?x.alle?'gold':'':'fehl')+(g?' gruppe':''),style:`--r:${g?-1:((nr*37%7)-3)*.5}deg`}),t=Ü(...x.t);fig.append(el('img','',{src:x.bild.toDataURL(),alt:Ü('Familienfoto')+': '+t}),el('figcaption',t));gr.replaceChildren(fig);
    if(g&&!ruhe)for(let i=0;i<28;i++)gr.append(el('i','',{class:'konfetti',style:`left:${(i*37+11)%100}%;background:${['#fbd28a','#f0a062','#67bfa6','#b04e5e','#fff3cf'][i%5]};animation-delay:${(i*.13%1.6).toFixed(2)}s;animation-duration:${(1.9+i%4*.3).toFixed(1)}s`}));setze(wo,++nr+'/'+n);g?fx.sieg():fx.klick();await halt(g?4:1.7)};
  for(const x of l){await zeig(x);if(ich!==gang)return}
  for(const[i,a]of o.entries()){const z=orden1(a,i);z.className='orden1';gr.replaceChildren(el('h2',Ü('Orden des Abends')),z);setze(wo,++nr+'/'+n);fx.perfekt(Math.min(7,i));await halt(o.length>5?1.3:1.7);if(ich!==gang)return}
  // Zum Schluss das Bild, auf dem alle sind, auch das Auge
  for(const x of gruppe){await zeig(x,true);if(ich!==gang)return}
  gang++;album()}
/* ---------- Echtes Schlussfoto: nur auf Knopfdruck, ein einziges Standbild, nur im Arbeitsspeicher ----------
   Das scharfe Original liegt allein in echtO. Gezeigt und mitgenommen wird nur das grob verpixelte Bild mit Pixelgesichtern. Echt wird ein Gesicht erst, wenn es selbst angetippt wird.
   Beim Verlassen der Karte, bei jedem Neustart und beim Schließen der Seite wird das Original geleert */
let echtO=null;const echtWeg=()=>{if(!echtO)return;for(const c of[echtO.bild,echtO.grob,echtO.schau])if(c)c.width=c.height=1;echtO=null};addEventListener('pagehide',echtWeg);
function echtMale(){const{bild:o,grob:k,schau:c,koepfe}=echtO,W=o.width,H=o.height,g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(k,0,0,W,H);
  for(const q of koepfe)if(q.echt){g.save();g.beginPath();g.ellipse(q.x,q.y,q.g*.6,q.g*.78,0,0,7);g.clip();g.drawImage(o,0,0);g.restore()}
  // Zugedeckte zuletzt: Sie gewinnen immer, auch wenn der Nachbar sich zeigt
  for(const q of koepfe)if(!q.echt){const h=q.g*1.5;g.save();g.beginPath();g.ellipse(q.x,q.y,q.g*.8,q.g,0,0,7);g.clip();g.drawImage(k,0,0,W,H);g.restore();kopf(g,q.x,q.y+h*.04,h,{...leer(),freundlich:.8},q.i,1)}}
async function echtFoto(zurueck){const ich=++gang,v=$('kamera'),h=el('h2','3',{class:'zahl'});karte([['p',Ü('Echtes Schlussfoto')],h],['Zurück zum Album',()=>{gang++;zurueck(true)},1]);
  for(const n of[3,2,1]){setze(h,String(n));fx.tick(.2);await warte(.9);if(ich!==gang)return}
  if(!V.an||!v?.videoWidth)return zurueck(true);fx.klick();const W=v.videoWidth,H=v.videoHeight,fl=(w,h)=>{const c=el('canvas');c.width=w;c.height=h;return c},o=fl(W,H),og=o.getContext('2d');og.translate(W,0);og.scale(-1,1);og.drawImage(v,0,0); // wie im Spiegel
  // Immer nur 12 Felder breit, egal was erkannt wurde: So bleibt auch ein übersehenes Gesicht ganz nah an der Kamera nur ein paar Farbflecken
  const kw=12,kh=Math.max(1,Math.round(kw*H/W)),mitte=fl(kw*4,kh*4),grob=fl(kw,kh);mitte.getContext('2d').drawImage(o,0,0,kw*4,kh*4);grob.getContext('2d').drawImage(mitte,0,0,kw,kh);mitte.width=mitte.height=1;
  // Zugedeckt wird jeder bekannte Platz, aufdecken lässt sich nur, wer genau jetzt dort zu sehen ist
  const koepfe=V.P.map((p,i)=>p&&{i,x:W-p.x,y:p.y,g:p.g,echt:false,frisch:p.weg<.4}).filter(Boolean),c=fl(W,H);c.id='echt';c.setAttribute('role','img');c.setAttribute('aria-label',Ü('Echtes Schlussfoto'));
  const wahl=el('div','',{id:'echtwahl'}),kn=koepfe.map(q=>{const b=el('button','',{class:'leise','aria-pressed':'false'});b.disabled=!q.frisch;b.onclick=()=>{q.echt=!q.echt;zeige()};wahl.append(b);return b}),zeige=()=>{if(!echtO)return;echtMale();koepfe.forEach((q,j)=>{kn[j].textContent=Ü(q.echt?'{0}, echt':'{0}, zugedeckt',nenne(q.i));kn[j].setAttribute('aria-pressed',q.echt)})};
  c.onclick=e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H,q=koepfe.map(q=>[Math.hypot(q.x-x,q.y-y)/q.g,q]).sort((a,b)=>a[0]-b[0])[0];if(q&&q[0]<1.1&&q[1].frisch){q[1].echt=!q[1].echt;fx.klick();zeige()}};
  const nimm=()=>c.toBlob(b=>{if(!b)return;const f=new File([b],'lidschlag-sofa.png',{type:'image/png'}),laden=()=>{const a=el('a','',{href:URL.createObjectURL(b),download:'lidschlag-sofa.png'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};if(navigator.canShare?.({files:[f]}))navigator.share({files:[f]}).catch(e=>{if(e.name!=='AbortError')laden()});else laden()},'image/png');
  karte([['h2',Ü('Echtes Schlussfoto')],c,['p',Ü('Wer echt drauf will, tippt auf den eigenen Kopf. Kinder nur, wenn die Eltern Ja sagen.')],wahl,['small',Ü('Das Bild liegt nur auf diesem Bildschirm und verschwindet, sobald ihr weitergeht. Mitgenommen wird es genau so, wie es gerade zu sehen ist.')],['small',Ü('Teilt das Schlussfoto nur, wenn alle einverstanden sind, die darauf echt zu sehen sind.')]],['Foto mitnehmen',nimm],['Zurück zum Album',()=>{gang++;zurueck(true)},1]).classList.add('echt');
  echtO={bild:o,grob,schau:c,koepfe};zeige();kn.find(b=>!b.disabled)?.focus({preventScroll:true})}
/* ---------- Ton, Bildschirm anlassen, Tab gewechselt, Kamera weg ---------- */
$('halt').onclick=()=>haelt?weiter():pause();$('ton').onclick=()=>{ton=ton?0:3;Musik.wecke();Musik.ton(ton);$('ton').setAttribute('aria-pressed',!!ton);try{sessionStorage.setItem('tonwahl',ton)}catch{}};try{if(sessionStorage.getItem('tonwahl')==='0'){ton=0;Musik.ton(0);$('ton').setAttribute('aria-pressed',false)}}catch{}
{const z=k=>{const v=+lese(k,100);return v>=0&&v<=100?v/100:1};Musik.laut(z('lautM'),z('lautF'));const k=lese('klang','synth');Musik.klang(['beides','akustik'].includes(k)?k:'synth')}
const wach=()=>Wach.an(),lass=()=>Wach.aus();
/* App gewechselt: Pause, und die Kamera geht wirklich aus. Beim Zurückkommen geht sie wieder an, die Plätze bleiben */
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();Viele.ruh()}else{if(zustand==='panne')return;if(zustand!=='titel')wach();if(V.an)Viele.weiter().catch(()=>V.beiEnde?.())}});
/* Stört die Kamera mitten im Spiel, gibt es eine Pause und sie wird einmal still neu verbunden. Die Plätze bleiben. Hilft das nicht, kommt die Karte */
let kamNeu=-99;V.beiEnde=async()=>{if(zustand==='titel'||zustand==='panne')return;if(zustand!=='spiel'||uhr-kamNeu<15)return panne({name:'AbortError'});kamNeu=uhr;pause();
  try{V.an=true;Viele.ruh();await Viele.weiter()}catch(e){if(zustand==='spiel')panne(e)}};
document.documentElement.lang=Sprache();document.title='Lidschlag: '+Ü('Das ganze Sofa');uebersetze(document.body);
window.sofa={g:()=>G,bilder:()=>bilder,plaetze:()=>plaetze,masse:()=>[BW,BH],Viele,Sofa,start,titel,suche,einrichten,pause,weiter,taste,zustand:()=>({zustand,haelt,probe,ruhe,uhr}),setze:n=>{zahl=n},schluss};titel();requestAnimationFrame(tick)})();
