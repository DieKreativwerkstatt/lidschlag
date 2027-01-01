/* „Deine Sendung“: der kleine Film am Ende der Geschichte. Aus jeder Szene bleiben die ausdrucksstärksten zwei Sekunden der eigenen Mienen,
   nur als Zahlen von 0 bis 35, nie als Bild. Daraus wird am Schluss ein Film aus gemalten Pixeln. Er entsteht auf dem Gerät */
const Film=(()=>{
  const N=22,W=256,H=448,Z=3,FELD=['boese','freundlich','staunen','mund','lidL','lidR','steer','nick'],B=Bilder,{R,P,E,L,glow}=B.T;
  /* Szene: [Titel, feste Werte für das Bild, was hier besonders zählt] */
  const SZENEN={halde:['Halde 9',{an:1,mina:1}],tor:['Der Kettenhund',{ohneMarke:1}],bruecke:['Die Brücke',{hp:.5}],bus:['Der letzte Bus',{fahrt:1,koepfe:[1,1,1,1],froh:1,kind:{w:'freundlich',da:1}}],laterne:['Argus Sieben',{hp:.5}],stadt:['Vier Fenster',{nr:1,hell:[1,1,1,1]}],sender:['Radio Grauwasser',{hp:.5}],zelt:['Nur mit dem Blick',{herz:1,zwei:0}],kueche:['Oma Edda',{hp:.4}],nacht:['Augen zu und los',{fahrt:1},'zu'],rohr:['Ein Auge für den Mond',{klar:1},'eins'],treppe:['Der Schlot',{}],auge:['Das Auge',{hp:.5}]};
  const hoechst=9;let clips={},puffer=[],wo='',takt=0,neu=false,spar=0,zaehl=0;
  const pack=l=>l.map(f=>FELD.map(k=>{const v=k==='steer'||k==='nick'?((f[k]||0)+1)/2:f[k]||0;return Math.round(Math.max(0,Math.min(1,v))*35).toString(36)}).join('')).join('');
  /* Kleine Mienen reichen auch hier: Ist der stärkste Moment einer Szene zart, zeigt der Film ihn deutlicher */
  const kraft=new Map,staerker=s=>{if(!kraft.has(s)){let m=0;for(let i=0;i<s.length/8;i++)for(let j=0;j<4;j++)m=Math.max(m,parseInt(s[i*8+j],36)/35);kraft.set(s,m>.15?Math.min(2.4,Math.max(1,.85/m)):1)}return kraft.get(s)};
  const aus=(s,t)=>{const o={spuck:0},n0=s.length/8,x=Math.max(0,Math.min(n0-1.001,t*10)),i=x|0,k=x-i;FELD.forEach((n,j)=>{const a=parseInt(s[i*8+j],36)/35,b=parseInt(s[Math.min(n0-1,i+1)*8+j],36)/35,v=a+(b-a)*k;o[n]=j<4?Math.min(1,v*staerker(s)):n==='steer'||n==='nick'?v*2-1:v});return o};
  const wert=(l,was)=>{const e=l.map(f=>Math.max(f.boese,f.freundlich,f.staunen,f.mund)),sp=a=>Math.max(...a)-Math.min(...a);let w=sp(e)+e.reduce((a,b)=>a+b)/N+sp(l.map(f=>f.steer))*.3;
    if(was==='zu')w+=3*sp(l.map(f=>Math.min(f.lidL,f.lidR)));if(was==='eins')w+=3*Math.max(...l.map(f=>Math.abs(f.lidL-f.lidR)));return w};
  const sichere=()=>{if(neu)merkeF();neu=false};const lies=()=>{try{const o=JSON.parse(localStorage.getItem('lidschlag6-film')||'{}');for(const k in o)if(SZENEN[k]&&Array.isArray(o[k])&&typeof o[k][1]==='string'&&o[k][1].length===N*8&&/^[0-9a-z]+$/.test(o[k][1]))clips[k]=[+o[k][0]||0,o[k][1]]}catch{}};
  const merkeF=()=>{if(window.geloescht)return;try{localStorage.setItem('lidschlag6-film',JSON.stringify(clips))}catch{}};lies();
  /* Zehnmal in der Sekunde eine Miene, jede halbe Sekunde prüfen, ob die letzten zwei besser waren als die gemerkten */
  function merk(dt,name,f,da){if(!SZENEN[name]||!da){puffer=[];return}if(wo!==name){wo=name;puffer=[];sichere()}takt+=dt;spar+=dt;if(takt<.1)return;takt=Math.min(.1,takt-.1);puffer.push({...f});if(puffer.length>N)puffer.shift();
    if(++zaehl%5===0&&puffer.length===N){const w=wert(puffer,SZENEN[name][2]);if(w>(clips[name]?.[0]??-1)+.02){clips[name]=[+w.toFixed(2),pack(puffer)];neu=true}}if(spar>5){spar=0;sichere()}}
  const liste=()=>{const l=Object.keys(SZENEN).filter(k=>clips[k]);if(l.length<=hoechst)return l;const weg=l.filter(k=>!['tor','rohr','auge'].includes(k)).sort((a,b)=>clips[a][0]-clips[b][0]).slice(0,l.length-hoechst);return l.filter(k=>!weg.includes(k))}; // Rost, der Mond und das Auge fallen nie heraus
  /* Der Fernseher mit dem eigenen Gesicht, unten im Bild */
  const gk=document.createElement('canvas');gk.width=150;gk.height=124;const gg=gk.getContext('2d',{willReadFrequently:true});
  function apparat(g,f,t,weg,ruhe){const x=34,y=272;E(g,'#0b0712',128,443,104,5);L(g,'#a79ca0',2.4,[116,y,90,y-17]);L(g,'#a79ca0',2.4,[126,y,156,y-19]);E(g,'#a79ca0',90,y-17,3);E(g,'#a79ca0',156,y-19,3);
    R(g,'#83395f',x-2,y+2,192,142);R(g,'#b04e5e',x-4,y-2,192,142);R(g,'#d9735a',x-4,y-2,192,4);R(g,'#170d22',x+3,y+5,156,130);
    B.gesicht(gg,150,124,f,t,100,weg,ruhe);g.drawImage(gk,x+6,y+8);for(const[i,c]of['#fbd28a','#a79ca0','#a79ca0'].entries())E(g,c,x+174,y+20+i*18,5.5);for(let i=0;i<5;i++)R(g,'#83395f',x+167,y+78+i*8,14,3);
    R(g,'#7a4a3a',18,y+140,220,18);R(g,'#b04e5e',18,y+140,220,3);for(const k of[52,204]){E(g,'#0b0712',k,y+162,11);E(g,'#756c76',k,y+162,4.5)}}
  const bild=document.createElement('canvas');bild.width=W;bild.height=192;const sz=bild.getContext('2d',{willReadFrequently:true}),klein=document.createElement('canvas');klein.width=W;klein.height=H;const g=klein.getContext('2d',{willReadFrequently:true});
  /* Der Ablauf als Liste: [Art, Dauer, Szene] */
  const ablauf=kurz=>[['an',2.8],...liste().map(k=>['clip',2.2,k]),...(kurz?[]:[['foto',3.4]]),['ende',kurz?2.4:3]];
  const dauer=l=>l.reduce((s,a)=>s+a[1],0);
  function male(ziel,l,t,foto,ruhe){
    let i=0,s=t;while(i<l.length-1&&s>=l[i][1])s-=l[i++][1];const[art,d,name]=l[i],h=ziel.getContext('2d'),T=(txt,x,y,gr,c,f='VT323',b=W*Z-60)=>{h.font=`${gr}px ${f==='S'?'Sixtyfour':f==='J'?'"Jersey 15"':'VT323'}, monospace`;const m=h.measureText(txt).width;if(m>b)h.font=h.font.replace(/^\d+(\.\d+)?px/,Math.floor(gr*b/m)+'px');h.fillStyle=c;h.fillText(txt,x,y)};
    g.fillStyle='#170d22';g.fillRect(0,0,W,H);glow(g,128,350,170,'#5a2a5a',.5);let schild='',satz='',f={...leer0},weg=false,wechsel=s<.2&&i>0&&art!=='ende';
    if(art==='an'){weg=s<1;const erste=l[1]?.[2];if(!weg&&erste&&clips[erste])f=aus(clips[erste][1],s-1);B.male(sz,'halde',t,{hp:1,hit:0,talk:0,an:weg?0:1,mina:1,F:f,steer:f.steer,ruhe});satz=s>1.1?Ü('Mina: „Guck mal. Das bist du.“'):''}
    else if(art==='clip'){f=aus(clips[name][1],s);const[titel,p]=SZENEN[name],lid=(f.lidL+f.lidR)/2,kr=Math.max(f.boese,f.freundlich),b=['tor','bruecke','laterne','sender','auge'].includes(name)&&kr>.45;
      B.male(sz,name,t,{hp:1,hit:0,talk:0,...p,...(name==='tor'?{hp:f.boese>.45?.35:0}:{}),F:f,steer:f.steer,lid,ruhe,...(b?{strahl:kr,strahlfarbe:f.boese>f.freundlich?'#f0443c':'#fbd28a'}:{})});schild=Ü(titel)}
    else{f=foto||leer0;f={...f,lidL:0,lidR:0};B.male(sz,'foto',t,{hp:1,hit:0,talk:0,foto:f,F:f,ruhe,blitz:art==='foto'&&!ruhe?Math.max(0,1.2-s*3):0});satz=art==='foto'&&s>.7?Ü('Mina: „Die Sendung heb ich auf.“'):''}
    if(wechsel&&!ruhe)for(let k=0;k<260;k++)R(sz,['#67bfa6','#14444c','#b4e6c6','#0b0712'][k%4],Math.random()*W|0,Math.random()*192|0,3+Math.random()*12,1);
    g.drawImage(bild,0,34);R(g,'#5a2a5a',0,32,W,2);R(g,'#5a2a5a',0,226,W,2);apparat(g,f,t,weg||wechsel&&!ruhe,ruhe);
    h.imageSmoothingEnabled=false;h.drawImage(klein,0,0,W*Z,H*Z);h.textBaseline='middle';h.textAlign='left';
    T('PLAY ▶ SP 0:'+String(t/60|0).padStart(2,'0')+':'+String(t%60|0).padStart(2,'0'),24,52,40,'#fffbe8');
    if(schild){h.font='52px "Jersey 15", monospace';const b=Math.min(W*Z-60,h.measureText(schild).width+36);h.save();h.translate(W*Z-24-b/2,628);h.rotate(-.035);h.fillStyle='#f0a062';h.fillRect(-b/2,-34,b,68);h.textAlign='center';T(schild,0,0,52,'#241333','J',b-24);h.restore()}
    h.textAlign='center';if(satz)T(satz,W*Z/2,709,46,'#fff3cf');
    if(art==='ende'){const a=Math.min(1,s/.5);h.fillStyle=`rgba(23,13,34,${.94*a})`;h.fillRect(0,0,W*Z,H*Z);if(a>.6){h.globalAlpha=(a-.6)/.4;T('LIDSCHLAG',W*Z/2,560,84,'#fffbe8','S');T(Ü('Gespielt mit dem eigenen Gesicht'),W*Z/2,670,48,'#f0a062','J');T('diekreativwerkstatt.github.io/lidschlag',W*Z/2,760,34,'#b4e6c6');h.globalAlpha=1}}
  }
  const leer0={boese:0,freundlich:0,staunen:0,mund:0,spuck:0,lidL:0,lidR:0,steer:0,nick:0};
  /* Eine einzelne Tafel für die Blickpost: Szene oben, Gesicht im Fernseher, Schild und Satz */
  function tafel(ziel,t,{szene,p={},f=leer0,weg=false,schild='',satz=''},ruhe){const h=ziel.getContext('2d'),q={...leer0,...f};B.male(sz,szene,t,{hp:1,hit:0,talk:0,F:q,steer:(p.F||q).steer,lid:(q.lidL+q.lidR)/2,...p,ruhe});g.fillStyle='#170d22';g.fillRect(0,0,W,H);glow(g,128,350,170,'#5a2a5a',.5);g.drawImage(bild,0,34);R(g,'#5a2a5a',0,32,W,2);R(g,'#5a2a5a',0,226,W,2);apparat(g,q,t,weg,ruhe);
    h.imageSmoothingEnabled=false;h.drawImage(klein,0,0,W*Z,H*Z);h.textBaseline='middle';h.textAlign='left';h.fillStyle='#fffbe8';h.font='40px VT323, monospace';h.fillText('PLAY ▶ SP 0:00:'+String(t%60|0).padStart(2,'0'),24,52);
    if(schild){h.font='52px "Jersey 15", monospace';const b=Math.min(W*Z-60,h.measureText(schild).width+36);h.save();h.translate(W*Z-24-b/2,628);h.rotate(-.035);h.fillStyle='#f0a062';h.fillRect(-b/2,-34,b,68);h.textAlign='center';h.fillStyle='#241333';h.fillText(schild,0,0,b-24);h.restore()}
    if(satz){h.textAlign='center';h.font='46px VT323, monospace';const l=[''];for(const w of satz.split(' ')){const n=(l.at(-1)+' '+w).trim();if(h.measureText(n).width>W*Z-60&&l.at(-1))l.push(w);else l[l.length-1]=n}const y=l.length>1?100:709;if(l.length>1){h.fillStyle='#170d22e0';h.fillRect(0,y-8,W*Z,l.length*48+16)}h.fillStyle='#fff3cf';l.forEach((z,i)=>h.fillText(z,W*Z/2,l.length>1?y+24+i*48:y))}}
  /* Aufnahme: Bild und Ton zusammen. Kann der Browser das nicht, bleibt es beim Ansehen */
  function aufnahme(c){if(!window.MediaRecorder||!c.captureStream)return null;const art=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(a=>{try{return MediaRecorder.isTypeSupported(a)}catch{return false}});if(!art)return null;
    let ton=null;try{const s=c.captureStream(30);ton=Musik.mitschnitt();if(ton)for(const x of ton.strom.getAudioTracks())s.addTrack(x);const r=new MediaRecorder(s,{mimeType:art,videoBitsPerSecond:4e6}),teile=[];r.ondataavailable=e=>e.data.size&&teile.push(e.data);r.start(1000);
      const zu=()=>{ton?.weg();s.getTracks().forEach(x=>x.stop())};
      return{halt:h=>{try{if(h&&r.state==='recording')r.pause();else if(!h&&r.state==='paused')r.resume()}catch{}},weg(){try{r.ondataavailable=null;r.stop()}catch{}zu()},fertig:()=>new Promise(ok=>{const ende=()=>{zu();const typ=art.split(';')[0];ok(teile.length?new File(teile,'lidschlag-sendung.'+(typ==='video/mp4'?'mp4':'webm'),{type:typ}):null)};r.onstop=ende;r.onerror=ende;try{r.stop()}catch{ende()}})}
    }catch{ton?.weg();return null}}
  return{merk,sichere,tafel,packe:pack,miene:aus,get leer(){return leer0},da:()=>liste().length>0,leeren(){clips={};puffer=[];neu=false;merkeF()},ablauf,dauer,male,aufnahme,W:W*Z,H:H*Z,clips:()=>clips};
})();
