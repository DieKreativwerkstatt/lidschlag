/* Der Einblender von Tarius Games: Er knurrt, er reißt sich los, er kommt. Und dann schleckt er nur.
   Tarius.zeig({danach})            eigener Vollbildrahmen, läuft von selbst, Tippen oder jede Taste überspringt
   Tarius.zeig({singt:false})       die kürzere Fassung ohne Singen, 4 statt 4,7 Sekunden
   Tarius.zeig({canvas,uhr:false})  nichts läuft von selbst: male(sekunde) malt genau dieses Bild (Trailer)
   Tarius.klang(ac,ziel,ab)         nur der Ton, auch für einen OfflineAudioContext. Braucht bilder.js, Ton über musik.js */
const Tarius=(()=>{
const{R,P,E,L,lin,rad,glow,hash,mix,clamp}=Bilder.T,PI=Math.PI,TAU=PI*2;
/* Zeitplan in Sekunden */
const Z={nah:1.05,riss:1.3,los:1.52,schwarz:2.24,schleck:2.5,da:2.98,ende:4,singen:3.3,endeSingen:4.7,ruhe:2.4};
const weich=k=>{k=clamp(k);return k*k*(3-2*k)},von=(t,a,b)=>clamp((t-a)/(b-a));
/* ---------- Fell ---------- */
const GRAU=['#0b0712','#1a1420','#2b2730','#4a4450','#756c76','#a79ca0','#d8cdc6'],TAGKUPFER=['#2b1a22','#56302c','#7a4a3a','#a65a3e','#cf7350','#f0a062'],NACHTKUPFER=['#4a3a34','#6a4a38','#7a5238','#86603c','#a87840','#cf9050'],WEISS=['#756c76','#a79ca0','#d8cdc6','#efe3d0','#fff3cf'];
/* Im Dunkeln kippt Kupfer in die Rottöne der Palette und sähe nach Blut aus. Darum dort ein eigenes Orangebraun in ruhigen Flächen */
let KUPFER=TAGKUPFER,nacht=false;const beiNacht=(n,f)=>{nacht=n;KUPFER=n?NACHTKUPFER:TAGKUPFER;try{f()}finally{nacht=false;KUPFER=TAGKUPFER}};
const aus=(f,v)=>f[clamp(Math.round(v),0,f.length-1)];
const rausch=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=weich(x-a),v=weich(y-b),h=(i,j)=>hash(i*13.7+j*57.3+5);return mix(mix(h(a,b),h(a+1,b),u),mix(h(a,b+1),h(a+1,b+1),u),v)};
/* Gescheckt wie Marmor: große dunkle Flecken, dazwischen helles Grau, darüber Sprenkel */
const marmor=(x,y,h)=>{const n=rausch(x*.06+9,y*.06+3)+.35*(rausch(x*.17,y*.17)-.5);return(n>.56?1.2:n>.47?3:4.4)+(h>.88?2:h<.1?-2:0)};
/* Eine Strähne: Wurzel, Richtung, Länge, halbe Breite, Biegung */
function strich(g,c,x,y,a,l,w,b=0){const p=Math.cos(a),q=Math.sin(a),mx=x+p*l*.5-q*b*l,my=y+q*l*.5+p*b*l;g.fillStyle=c;g.beginPath();g.moveTo(x-q*w,y+p*w);g.quadraticCurveTo(mx-q*w,my+p*w,x+p*l,y+q*l);g.quadraticCurveTo(mx+q*w,my-p*w,x+q*w,y-p*w);g.fill()}
const merk={},teil=(n,f)=>merk[n+(nacht?' nachts':'')]??=f();
const kaemme=(g,s,wind=0,t=0)=>{for(const[x,y,a,l,w,c,b]of s)strich(g,c,x,y,a+(wind?wind*.35*Math.sin(t*23+x*.13+y*.09):0),l*(1+wind*.25),w,b)};
/* Streut Strähnen in eine Fläche. f gibt je Punkt [Richtung, Länge, Breite, Farbe], ord die Reihenfolge von unten nach oben */
function streu(n,sd,x,y,w,h,drin,f,ord){const o=[];for(let i=0;i<n;i++){const a=x+hash(i*1.31+sd)*w,b=y+hash(i*2.17+sd+40)*h;if(!drin(a,b))continue;const r=f(a,b,hash(i*3.7+sd+80),hash(i*5.3+sd+120));o.push([a,b,...r,(hash(i+sd)-.5)*.3,ord(a,b)])}return o.sort((p,q)=>q[7]-p[7])}
/* Ohr oder Rute: eine Kette aus Gliedern, rundum behaart */
function strang(g,x,y,win,l,br,farb,o={}){
  const p=[];for(const a of win){p.push([x,y,a]);x+=Math.cos(a)*l;y+=Math.sin(a)*l}
  for(let i=p.length-1;i>=0;i--){const[a,b,w]=p[i],n=o.n||9;for(let j=0;j<n;j++){const u=((j*.618+i*.37)%1)*2-1,h=hash(i*17+j*3+(o.sd||0)),q=Math.abs(u),v=((i?1:.9)-j/n*(i?1:1.5))*l*.95;strich(g,farb(i/(p.length-1),u,h),a+Math.cos(w)*v-Math.sin(w)*u*br[i],b+Math.sin(w)*v+Math.cos(w)*u*br[i],w+u*(o.auf??.45),(o.lang||14)*(.75+h*.5+q*.25),(o.dick||2.6)+h,u*.12)}}
  return[x,y]}
const schaedel=()=>teil('kopf',()=>streu(1500,1,-50,-54,100,92,(x,y)=>(x/46)**2+((y+8)/43)**2<1,(x,y,h,h2)=>{
  const a=y<-26?Math.atan2(y*.35,x+(x<0?-6:6)):Math.atan2(y+(y>0?16:2),x),li=-y*.014-x*.01,ba=nacht?y>3+h2*1.5&&Math.abs(x)>12:y>1+h2*5&&Math.abs(x)>12;
  return[a+(h-.5)*.35,(ba?9:5.5)+h*3.5,1.15+h2*.6,ba?aus(KUPFER,nacht?2.9+li+(h-.5)*.9:2.7+li+(h-.5)*1.8+(y<9?-.7:0)+(Math.abs(x)>38?-1:0)):aus(GRAU,marmor(x,y,h)+li+(h2-.5)*.9)]},(x,y)=>x*x+(y-2)**2));
/* ---------- Kopf von vorn. o: maul 0 bis 1.6, drohen, flug (Ohren), lieb, zunge, hoch (Kopf im Nacken), neig, wind ---------- */
function auge(g,s,o){
  const x=17*s,y=-9,d=o.drohen||0,zu=o.zu||0;g.save();g.translate(x,y);
  if(zu>.5){E(g,'#a79ca0',0,0,9.5,6.5);g.strokeStyle='#0b0712';g.lineWidth=3;g.lineCap='round';g.beginPath();g.arc(0,5,6.4,PI*1.16,PI*1.84);g.stroke();g.restore();return}
  E(g,'#0b0712',0,0,8,7.2);E(g,d?'#a65a3e':'#56302c',0,.3,6.6,6.3);E(g,d?'#f0a062':'#a65a3e',0,d?2:3.2,4.8,d?4:3);if(d)E(g,'#fbd28a',-.4,2,3.6,2.8);
  E(g,'#0b0712',(o.blick||0)*1.5,.2,d?2.3:4.3,d?2.6:4.5);E(g,'#fff3cf',-2.1,-2.2,d?1.5:2.1,d?1.4:2);if(!d)E(g,'#d8cdc6',2,2.4,1,.9);
  if(d){P(g,'#1a1420',[-9*s,-7,9*s,-11,10*s,-7.5+2*(1-d),-9.5*s,1.6*d-4*(1-d)]);for(let i=0;i<11;i++)strich(g,aus(GRAU,hash(i)*2.6),(-11+i*2)*s,-3-i*.7+hash(i+5)*-4,(s>0?-.5:PI+.5),9,1.5);L(g,'#0b0712',1.8,[-9*s,1.6,9*s,-6.5]);for(let i=0;i<6;i++)strich(g,i%2?'#4a4450':'#2b2730',(-9+i*3.4)*s,-1.5-i*1.5,(s>0?-.6:PI+.6),11,2)}
  else{const h=o.brau||0;for(let i=0;i<5;i++)strich(g,i%2?'#a79ca0':'#756c76',(-5+i*3)*s,-8.5-h-i*.4,(s>0?-.45:PI+.45),7,1.5);L(g,'#0b0712',1.5,[-7*s,-2.5,-3*s,-6.4,3*s,-6.5,7.4*s,-2.2])}
  g.restore()}
function zahn(g,x,y,l,w,b=0){P(g,'#a79ca0',[x-w/2-.5,y,x+b,y+l+(l>0?.8:-.8),x+w/2+.5,y]);P(g,'#fff3cf',[x-w/2,y,x+b,y+l,x+w/2-.9,y])}
function schnauze(g,t,o){
  const m=o.maul||0,k=o.drohen||0,dj=m*27,ho=o.hoch||0,w=(17+m*5+k*3)*(1-ho*.36),u=29+dj+ho*3;
  /* Unterkiefer, Rachen, Zähne */
  P(g,nacht?'#4a4450':'#56302c',[-w-3,20,-w+1,u-3,-8,u+6,8,u+6,w-1,u-3,w+3,20]);if(m>.4)for(const s of[-1,1])for(let i=0;i<14;i++)strich(g,aus(KUPFER,1.4+hash(i+s)*2.2),s*(w-1+hash(i)*2),mix(22,u-4,i/14),s>0?.9:PI-.9,8+hash(i+5)*5,1.8);
  for(let i=0;i<26;i++){const q=i/25*2-1,x=q*(w+1),y=u+5-q*q*(9+dj*.5);strich(g,aus(Math.abs(q)<.5?WEISS:nacht?GRAU:KUPFER,Math.abs(q)<.5?1+hash(i)*1.6:nacht?3.2+hash(i)*1.4:1.2+hash(i)*2),x,y-3,PI/2-q*.5,7+hash(i+4)*4,2)}
  g.fillStyle='#170d22';g.beginPath();g.moveTo(-w,21);g.bezierCurveTo(-w,u-1,-9,u+2,0,u+2);g.bezierCurveTo(9,u+2,w,u-1,w,21);g.fill();
  if(m>.2||k){g.fillStyle='#6e1424';g.beginPath();g.moveTo(-w+2.5,24);g.bezierCurveTo(-w+3,u-4,-8,u-.5,0,u-.5);g.bezierCurveTo(8,u-.5,w-3,u-4,w-2.5,24);g.fill();E(g,'#170d22',0,24+dj*.3,w*.72,3+dj*.34);
    if(!o.zunge){E(g,'#83395f',0,u-3-dj*.05,w*.5,3+dj*.2);E(g,'#b04e5e',0,u-3.6-dj*.07,w*.4,2+dj*.15)}
    if(!o.lieb)for(const s of[-1,1]){zahn(g,s*(w*.52),u-2-dj*.04,-(6+k*3+m*3),4.2,s*.8);if(m>.5||k)zahn(g,s*(w*.74),u-5-dj*.2,-4.5,3.6)}
    if(!o.lieb)for(let i=-2;i<=2;i++)zahn(g,i*2.7,u-.5,-3,2.3)}
  if(k){P(g,'#b04e5e',[-w+1,22,-10,18,0,19,10,18,w-1,22,w-2,28,10,26,0,26,-10,26,-w+2,28])}
  if(m>.25||k){for(let i=-2;i<=2;i++)zahn(g,i*3,24.5-k,4+k,2.7);for(const s of[-1,1]){zahn(g,s*15.4,25-k*1.5,5+k*1.5,4);zahn(g,s*19.2,25-k*.6,4+k,3.6);zahn(g,s*10,24-k*2,o.lieb?8:10+k*5+m*2,o.lieb?4:5.4,-s*.8)}}
  if(o.zunge){const z=o.zunge,y0=u-dj*.45,l=(20+z*13),sx=Math.sin(t*4)*1.2;g.fillStyle='#83395f';g.beginPath();g.moveTo(-9.5,y0);g.bezierCurveTo(-11,y0+l*.6,-10+sx,y0+l+1.5,sx,y0+l+1.5);g.bezierCurveTo(11+sx,y0+l+1.5,11,y0+l*.6,9.5,y0);g.fill();
    g.fillStyle='#c4585f';g.beginPath();g.moveTo(-8.4,y0);g.bezierCurveTo(-9.6,y0+l*.6,-8.6+sx,y0+l,sx,y0+l);g.bezierCurveTo(9.4+sx,y0+l,9.6,y0+l*.6,8.4,y0);g.fill();L(g,'#b04e5e',1.5,[0,y0+1,sx*.5,y0+l*.7]);R(g,'#f0a078',-5.5,y0+l*.45,2,l*.3)}
  /* Nasenrücken und Lefzen: Beim Drohen ziehen sie sich hoch */
  P(g,'#756c76',[-10,-12,10,-12,15,10,17,18,-17,18,-15,10]);
  const e=33-10*k-(m>.5?4:0),c=27-6*k,a=31+1*k;
  for(const s of[-1,1]){g.fillStyle=KUPFER[2];g.beginPath();g.moveTo(0,13);g.bezierCurveTo(s*10,8,s*22,10,s*(23+k*3),22);g.bezierCurveTo(s*(25+k*2),a,s*(20+k*2),a+2*k,s*(19+k*2),a-6*k);g.quadraticCurveTo(s*13,e+2,s*8,e);g.quadraticCurveTo(s*2,c+2,0,c);g.fill()}
  kaemme(g,teil('lefzen'+(k>.5),()=>streu(330,7,-25,-12,50,46,(x,y)=>{const q=Math.abs(x);return y<14?q<11+(y+12)*.28:q<23&&y<(q>16?28-5*(k>.5):q>4?(k>.5?20:30)-Math.abs(q-10)*.4:(k>.5?18:24))},(x,y,h,h2)=>{const q=Math.abs(x),hell=nacht?y<10.5:q<8+h*4&&y<12;return[y<8?PI/2-Math.sign(x)*(-.5-q*.03)*-1+(x>0?-.5:.5):PI/2-x*.045,4+h*2.6,1.3+h2*.5,hell?aus(GRAU,4.4+(h-.5)*1.5-x*.03):aus(y>20&&q<13?WEISS:KUPFER,(y>20&&q<13?1.2:2.9)-x*.02-(y-10)*.02+(h-.5)*(nacht?.8:1.6))]},(x,y)=>y)));
  if(!k){L(g,'#170d22',1.7,[0,19,0,c+.5]);if(o.lieb&&ho<.5)for(const s of[-1,1])L(g,'#170d22',2,[s*19,31-m*3,s*24,26,s*26.5,20.5])}
  else for(const s of[-1,1]){L(g,'#2b1a22',1.7,[s*4,-4,s*12,1,s*17,8]);L(g,'#2b1a22',1.7,[s*5,2,s*12,6.5,s*19,15]);if(m<.8)L(g,'#170d22',1.9,[s*2,c,s*8,e,s*14,e+1,s*21,a-6]);L(g,'#2b1a22',1.3,[s*6,-9,s*10,-6])}
  if(!nacht)for(const s of[-1,1])for(let i=0;i<3;i++)R(g,'#2b1a22',s*(12+i*3)-.6,21-k*3+(i%2)*3,1.3,1.3);
  /* Nase, feucht */
  const ny=12-k*1.6;E(g,'#0b0712',0,ny,10,6.6);P(g,'#0b0712',[-9,ny-2,9,ny-2,3,ny+9,-3,ny+9]);E(g,'#2b2730',0,ny-2,8,3.6);E(g,'#0b0712',-4.6,ny+1.4,2.6,2);E(g,'#0b0712',4.6,ny+1.4,2.6,2);E(g,'#a79ca0',-2.6,ny-3.6,3.4,1.1);R(g,'#fff3cf',-4.4,ny-4.4,2.2,1.2)}
function kopf(g,t,o={}){
  const f=o.flug||0,ho=o.hoch||0;g.save();g.rotate(o.neig||0);
  E(g,'#2b2730',0,-8,44,41);kaemme(g,schaedel(),o.wind||0,t);
  if(ho)for(let i=0;i<60;i++){const q=hash(i)*2-1;strich(g,aus(WEISS,1.4+hash(i+70)*2.4),q*17,mix(6,34,hash(i+30)),PI/2-q*.3,12,2)}
  g.save();g.translate(0,-15*ho);auge(g,-1,o);auge(g,1,o);schnauze(g,t,o);g.restore();
  for(const s of[-1,1]){const w=[.35,1.15,1.46,1.58,1.66].map((a,i)=>{const q=mix(a,-.5-.1*i+Math.sin(t*19+i*.9+(s>0?.7:0))*.3*f,f)+(o.ohr||0)*Math.sin(t*9+i)*.05;return s>0?q:PI-q}),x=s*31,y=-33-ho*2;
    const p=[[x,y]];for(const q of w){const[a,b]=p.at(-1);p.push([a+Math.cos(q)*12.5,b+Math.sin(q)*12.5])}
    for(const[u,c]of[[2,'#0b0712'],[0,'#1a1420']])for(let i=1;i<5;i++)L(g,c,[14,20,21,15,6][i]+u*2,[...p[i],...p[i+1]]);
    strang(g,x,y,w,12.5,[8,11,12,10,7],(i,u,h)=>aus(GRAU,(s<0?2.1:1.4)+(h-.5)*1.9+(i>.7?.9:0)+(h>.93?2:0)),{n:30,lang:18,dick:1,sd:s*50+60,auf:.24})}
  g.restore()}
/* ---------- Der ganze Hund ---------- */
function pfote(g,x,y,s=1,kr=0){g.save();g.translate(x,y);g.scale(s,s);E(g,'#2b1a22',0,2,15.5,9);E(g,KUPFER[3],0,0,14.5,8.6);E(g,KUPFER[4],-1.5,-2.6,11.5,5);for(const q of[-5.6,0,5.6])L(g,'#56302c',1.5,[q*.8,0,q,7]);for(let i=0;i<22;i++){const q=i/21*2-1;strich(g,aus(KUPFER,2.4+hash(i)*2-q*.5),q*11,-7+q*q*4,PI/2+q*-.5,6+hash(i+3)*5,1.7)}if(kr)for(const q of[-9,-3,3,9])P(g,'#0b0712',[q-1.3,6,q+1.3,6,q,10.5]);g.restore()}
const beinFarbe=(x,y,h,ab)=>y>ab+(h-.5)*16?aus(KUPFER,2.8-x*.02+(h-.5)*2):aus(GRAU,marmor(x,y,h)-.3);
/* Er sitzt. Ursprung ist die Kopfmitte, die Pfoten stehen bei y 172 */
function sitzt(g,t,o={}){
  const w=o.wedel||0;E(g,'#0b0712aa',4,173,74,8);
  const a=[-.2,-.95,-1.42,-1.72,-2,-2.35].map((a,i)=>a+w*(.1+i*.085));
  strang(g,38,142,a,22,[8,13,17,19,16,10],(i,u,h)=>i>.72?aus(WEISS,1.4+h*2.4):aus(GRAU,2.6+(h-.5)*3-u*.5),{n:46,lang:25,dick:1.5,sd:300,auf:.8});
  const rumpf=c=>{
  for(const s of[-1,1]){E(c,'#2b2730',s*40,138,25,33);pfote(c,s*50,168,1)}
  E(c,'#2b2730',0,88,52,58);
  kaemme(c,teil('rumpf',()=>streu(2300,21,-72,22,144,152,(x,y)=>(x/55)**2+((y-84)/62)**2<1||((Math.abs(x)-43)/27)**2+((y-138)/32)**2<1,(x,y,h,h2)=>{const q=Math.abs(x),latz=q<31-Math.abs(y-70)*.16+(h-.5)*9&&y<132;return[PI/2-x*.011+(h-.5)*.35,13+h*8,1.5+h2*.8,latz?aus(WEISS,3.1-x*.02-(y-70)*.018+(h-.5)*2.2):aus(GRAU,marmor(x+30,y+7,h)-x*.008-(y-90)*.006+(h2-.5))]},(x,y)=>y)));
  for(const s of[-1,1]){P(c,'#4a4450',[s*9,108,s*30,108,s*27,166,s*12,166]);kaemme(c,teil('bein'+s,()=>streu(230,60+s*9,s>0?8:-31,98,23,66,()=>true,(x,y,h)=>[PI/2+(h-.5)*.35,9+h*4,1.9,beinFarbe(x,y,h,128)],(x,y)=>y)));pfote(c,s*20,168,1.05)}
  /* Halskrause: breit und weich, das macht ihn stattlich */
  kaemme(c,teil('krause',()=>streu(1100,90,-64,-14,128,88,(x,y)=>(x/61)**2+((y-24)/46)**2<1,(x,y,h,h2)=>{const weiss=Math.abs(x)<25+(h-.5)*10&&y>20;return[Math.atan2(y+14,x*1.1)+(h-.5)*.3,16+h*9,1.5+h2*.9,weiss?aus(WEISS,3-x*.02+(h-.5)*2):aus(GRAU,marmor(x-14,y+50,h)-x*.01+(h2-.5))]},(x,y)=>y)))};
  if(o.fest)o.fest(g,rumpf);else rumpf(g);
  g.save();g.translate(0,4+(o.atem||0));g.scale(.88,.88);kopf(g,t,o);g.restore()}
const brust=()=>teil('brust',()=>streu(1300,31,-66,-20,132,114,(x,y)=>(x/58)**2+((y-34)/52)**2<1,(x,y,h,h2)=>{const weiss=Math.abs(x)<27+(h-.5)*10&&y>14;return[Math.atan2(y+8,x*1.3)+(h-.5)*.4,16+h*9,1.6+h2*.9,weiss?aus(WEISS,2.8-x*.02+(h-.5)*2.2):aus(GRAU,marmor(x-14,y+50,h)-x*.01+(h2-.5))]},(x,y)=>x*x+(y+6)**2));
/* Er kommt: von vorn im Sprung. b: 0 gestreckt in der Luft, 1 schwer gelandet */
function stuermt(g,t,b,o){
  const q=1-b;E(g,'#2b2730',0,18,50,46);
  strang(g,8,-22,[-1.5,-1.35,-1.2,-1,-.8].map((a,i)=>a+Math.sin(t*16+i*.7)*.22),14,[8,12,15,13,8],(i,u,h)=>i>.75?aus(WEISS,1+h*2):aus(GRAU,2.4+(h-.5)*3),{n:30,lang:20,dick:1.5,sd:400,auf:.7});
  for(const s of[-1,1]){E(g,'#2b2730',s*34,62+b*12,15,24);pfote(g,s*(50+q*4),80+b*4,.7)}
  E(g,'#2b2730',0,42,50,44);
  kaemme(g,brust(),.8,t);
  /* Vorderbeine: gestreckt kommen die Pfoten groß nach vorn, gelandet stehen sie breit */
  for(const s of[-1,1]){const v=s<0?0:.16,k=clamp(q+v*q),x0=s*29,y0=52,x1=s*mix(33,37,k),y1=mix(118,78,k),n=4,a=Math.atan2(y1-y0,x1-x0),l=Math.hypot(x1-x0,y1-y0)/n;strang(g,x0,y0,Array(n).fill(a),l,[12,11,10,9],(i,u,h)=>i>.45?aus(KUPFER,2.7-u*.6+(h-.5)*2):aus(GRAU,3.4+(h-.5)*3),{n:13,lang:13,dick:2.4,sd:500+s*20,auf:.3});pfote(g,x1,y1+4,mix(1.15,1.75,k),1)}
  kopf(g,t,o)}
/* ---------- Kette ---------- */
function glied(g,x,y,a,l,d,quer,c=['#170d22','#756c76','#d8cdc6']){g.save();g.translate(x,y);g.rotate(a);g.lineCap='round';if(quer){for(const[k,w,o]of[[c[0],d*1.5,0],[c[1],d,0],[c[2],d*.34,-d*.22]])L(g,k,w,[-l*.36,o,l*.36,o])}else for(const[k,w,o]of[[c[0],d*1.5,0],[c[1],d,0],[c[2],d*.3,-d*.24]]){g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.ellipse(0,o,l*.56,l*.31,0,0,TAU);g.stroke()}g.restore()}
function kette(g,x,y,x2,y2,l,beben,t){const n=Math.max(1,Math.round(Math.hypot(x2-x,y2-y)/(l*.84))),a=Math.atan2(y2-y,x2-x);for(const q of[1,0])for(let i=0;i<=n;i++)if(i%2===q){const k=i/n,z=Math.sin(k*PI)*Math.sin(t*95+k*9)*beben;glied(g,mix(x,x2,k)-Math.sin(a)*z,mix(y,y2,k)+Math.cos(a)*z,a,l,l*.2,q)}}
/* ---------- Schrift ---------- */
const woerter={};
function wort(s,px,c){
  const da=document.fonts?.check?.('15px "Jersey 15"')!==false,k=[s,px,c,da].join();if(woerter[k])return woerter[k];
  const o=document.createElement('canvas'),g=o.getContext('2d',{willReadFrequently:true}),f=`${px}px "Jersey 15",monospace`;g.font=f;o.width=Math.ceil(g.measureText(s).width)+2;o.height=px;g.font=f;g.textBaseline='alphabetic';g.fillStyle=c;g.fillText(s,1,Math.round(px*.78));
  const im=g.getImageData(0,0,o.width,px),d=im.data;let a=px,b=0,l=o.width,r=0;for(let i=3;i<d.length;i+=4){d[i]=d[i]>110?255:0;if(d[i]){const x=(i>>2)%o.width,y=(i>>2)/o.width|0;a=Math.min(a,y);b=Math.max(b,y+1);l=Math.min(l,x);r=Math.max(r,x+1)}}g.putImageData(im,0,0);
  return woerter[k]={c:o,x:l,y:a,w:Math.max(1,r-l),h:Math.max(1,b-a)}}
const setz=(g,w,x,y)=>g.drawImage(w.c,w.x,w.y,w.w,w.h,x|0,y|0,w.w,w.h);
function passend(s,breit,hoch){let px=Math.floor(breit/2.2);for(let i=0;i<30;i++){const w=wort(s,px,'#fff');if(w.w<=breit&&w.h<=hoch)break;px=Math.floor(px*Math.min(.97,breit/w.w,hoch/w.h*1))}return px}
/* ---------- Szenen ---------- */
let schicht,bild,lein,koerper;const blatt=(c,w,h)=>{c=c||document.createElement('canvas');if(c.width!==w||c.height!==h){c.width=w;c.height=h}else c.getContext('2d').clearRect(0,0,w,h);return c};
/* Malt f auf eine eigene Schicht, legt Licht nur auf das Gemalte und setzt es ins Bild */
function belichtet(g,w,h,f,licht){schicht=blatt(schicht,w,h);const q=schicht.getContext('2d',{willReadFrequently:true});q.save();f(q);q.restore();q.globalCompositeOperation='source-atop';licht(q);q.globalCompositeOperation='source-over';g.drawImage(schicht,0,0)}
function droht(g,w,h,t,dunkler=0){
  const m=Math.min(w,h),auf=weich(von(t,.05,.6)),z=weich(von(t,.28,.62)),s=m/112*(1+t*.05),zug=Math.sin(t*41)*.8+Math.sin(t*67)*.5,x=w*(w>h?.56:.54)+zug*z*.5,y=h*.47+zug*.4;
  R(g,'#0b0712',0,0,w,h);g.globalAlpha=auf;R(g,rad(g,x+m*.3,y-m*.1,m*1.1,'#3a1c48','#170d22','#0b0712'),0,0,w,h);g.globalAlpha=1;
  belichtet(g,w,h,q=>{q.translate(x,y);q.scale(s,s);E(q,'#170d22',0,66,70,52);kaemme(q,brust(),.1,t);q.rotate(-.05-.03*z);kopf(q,t,{drohen:.35+.65*z,maul:.16*z+.05+.03*Math.sin(t*50)*z,neig:0,ohr:1,wind:.12})},q=>{
    q.globalAlpha=1;R(q,lin(q,0,y-m*.5,0,y+m*.55,'#0b071240','#0b071200','#0b071218','#0b0712d0'),0,0,w,h);R(q,lin(q,x-m*.55,0,x+m*.6,0,'#0b071200','#0b071222','#0b0712b0'),0,0,w,h);q.globalAlpha=1-auf;R(q,'#0b0712',0,0,w,h);q.globalAlpha=1});
  /* Erst sieht man nur die Augen */
  if(auf<1){g.save();g.translate(x,y);g.scale(s,s);g.rotate(-.05);g.globalAlpha=von(t,.02,.2)*(1-auf);auge(g,-1,{drohen:1});auge(g,1,{drohen:1});g.restore();g.globalAlpha=1}
  g.globalAlpha=auf;w>h?kette(g,x-m*.3,y+m*.37,-m*.06,h*.66-m*.16,m*.088,1+z*1.6,t):kette(g,x-m*.2,y+m*.44,-m*.07,h*.94,m*.1,1+z*1.6,t);g.globalAlpha=1}
function reisst(g,w,h,t){
  const m=Math.min(w,h),n=Math.max(w,h),k=von(t,Z.nah,Z.riss),d=Math.max(0,t-Z.riss),l=m*.36,a=w>h?-.13:-.5,cx=w/2,cy=h*.5,ca=Math.cos(a),sa=Math.sin(a),los=d?m*.16+d*m*5.5:0,z=Math.sin(t*120)*m*.006*(.4+k)*(d?0:1);
  R(g,'#0b0712',0,0,w,h);R(g,rad(g,cx,cy,n*.62,'#3a1c48','#241333','#0b0712'),0,0,w,h);
  const warm=d?1:k*k,F=c=>c;
  for(const s of[-1,1])for(const q of[1,0])for(let i=1;i<7;i++)if(i%2===q){const r=s*(i*l*.84+los*(1+i*.02))+s*k*m*.012,bo=d?Math.sin(d*26+i*.9)*m*.08*Math.min(1,d*9)*s:0;glied(g,cx+ca*r-sa*(z+bo),cy+sa*r+ca*(z+bo),a+(d?Math.sin(d*22+i)*.35*Math.min(1,d*8):0),l,l*.2,q)}
  /* Das mittlere Glied wird lang, reißt auf und fliegt auseinander */
  g.save();g.translate(cx-sa*z,cy+ca*z);g.rotate(a);
  for(const s of[-1,1]){g.save();g.translate(s*(los*.8),d*d*m*3*(s>0?1:.5));g.rotate(s*d*7);for(const[c,b,o]of[['#170d22',l*.3,0],['#756c76',l*.2,0],['#d8cdc6',l*.06,-l*.05]]){g.strokeStyle=c;g.lineWidth=b;g.lineCap='butt';g.beginPath();const sp=d?.34:.02+k*.1;g.ellipse(0,o,l*(.56+k*.07),l*(.31-k*.05),0,s>0?-PI/2+sp:PI/2+sp,s>0?PI/2-sp*.4:PI*1.5-sp);g.stroke()}g.restore()}
  if(!d){for(const s of[-1,1]){const y=s*l*(.31-k*.05);L(g,'#0b0712',1+k*m*.012,[-l*.03,y-l*.11,l*.02,y-l*.02,-l*.02,y+l*.03,l*.03,y+l*.11])}}
  g.restore();
  glow(g,cx,cy,m*(.2+.25*warm)*(d?Math.max(.01,1-d*2.2):1),'#d9735a',.35+.4*warm);
  if(d)for(let i=0;i<30;i++){const r=hash(i)*TAU,v=m*(1.2+hash(i+9)*2.6),x=cx+Math.cos(r)*(v*d+l*.1),y=cy+Math.sin(r)*v*d*.8+d*d*m*2.4,q=i<10?m*.016+hash(i+3)*m*.022:m*.008+1;g.save();g.translate(x,y);g.rotate(r+d*12);R(g,i<10?'#a79ca0':i%2?'#fbd28a':'#f0a062',-q/2,-q/2,q*(i<10?1.6:1),q);g.restore()}}
/* Zwei schwere Sprünge. Beim Aufsetzen federt das Bild */
const SATZ=[1.74,2];
function kommt(g,w,h,t){
  const m=Math.min(w,h),p=von(t,Z.los,Z.schwarz),s=m/470*Math.exp(p*2.5)*(1+Math.max(0,p-.75)*3.4),hor=h*.42;let wucht=0,b=0;
  for(const q of SATZ){const d=t-q;if(d>=0&&d<.3)wucht+=Math.exp(-d*14)*Math.cos(d*52)*m*.032*(q>1.9?1.5:1);b=Math.max(b,d<0?clamp(1+d/.06):clamp(1-d/.13))}
  const phase=t<SATZ[0]?von(t,Z.los,SATZ[0]):von(t,SATZ[0],SATZ[1]),hub=t<SATZ[1]?Math.sin(phase*PI)*17:von(t,SATZ[1],Z.schwarz)*16;
  const x=w/2+Math.sin(p*5)*m*.03,y=mix(mix(h*.33,h*.4,p)-hub*s*.6,h*.5-38*s,weich(von(p,.66,.95))),fuss=Math.max(y+128*s,mix(h*.6,h*1.3,p*p)),maul=mix(.35,1.55,weich(von(t,1.84,2.1)));
  g.save();g.translate(0,wucht);
  R(g,'#0b0712',0,-20,w,h+40);R(g,lin(g,0,-20,0,hor,'#0b0712','#241333','#5a2a5a'),0,-20,w,hor+20);glow(g,w/2,hor-m*.1,m*.62,'#83395f',.75);
  E(g,'#d9735a',w/2,hor-m*.12,m*.2);E(g,'#f0a062',w/2,hor-m*.12,m*.165); // tief steht der Mond, damit man ihn als Umriss kommen sieht
  for(let i=-9;i<20;i++){const q=w/2+(i-5)*m*.14;R(g,'#170d22',q,hor-m*.17,m*.012+1,m*.18)}R(g,'#170d22',0,hor-m*.13,w,1.5);R(g,'#170d22',0,hor-m*.06,w,1.5);
  R(g,lin(g,0,hor,0,h+20,'#3a1c48','#170d22','#0b0712'),0,hor,w,h);
  for(let i=0;i<54;i++){const q=(hash(i)+p*(.5+hash(i+5)*.5))%1,z=q*q,yy=hor+z*(h-hor);R(g,i%3?'#5a2a5a':'#0b0712',w/2+(hash(i+20)-.5)*w*(.5+z*2.4),yy,1+z*m*.07,1+z*m*.014)}
  E(g,'#0b0712',x,Math.max(fuss,hor+4),70*s,9*s);
  belichtet(g,w,h,q=>{q.translate(x,y);q.scale(s*(1+b*.05),s*(1-b*.07));stuermt(q,t,b,{drohen:clamp(1-(maul-.9)*.8,.55,1),maul,flug:.55+.45*Math.sin(phase*PI),wind:.9,neig:Math.sin(p*7)*.06})},q=>{q.globalAlpha=.55*(1-p*.75);R(q,lin(q,0,y-60*s,0,y+110*s,'#241333','#0b0712'),0,0,w,h);q.globalAlpha=1});
  /* Staub und Steine */
  for(const q of SATZ){const d=t-q;if(d<0||d>.34)continue;for(let i=0;i<16;i++){const v=hash(i+q*9)-.5,f=1-d/.34;g.globalAlpha=f*.8;E(g,i%3?'#5a2a5a':'#756c76',x+Math.sign(v)*30*s+v*d*620*s,Math.min(h*.97,fuss)-hash(i+7)*d*170*s,(3+d*34*hash(i+2))*s)}g.globalAlpha=1}
  g.restore();
  const f=von(t,2.1,2.2);if(f){const r=f*f*Math.hypot(w,h)*.62;E(g,'#0b0712',w/2,y+38*s+wucht,r*1.05,r)}}
/* Das Schlussbild, t zählt ab dem Schlecker */
function schluss(g,w,h,t,o){
  const quer=w>h*1.1,m=Math.min(w,h),ru=o.ruhe,s=quer?Math.min(h/240,w/430):Math.min(w/172,h*.6/248),x=quer?w-104*s-w*.02:w*.46,y=h-(quer?180:186)*s-(quer?h*.015:h*.03),boden=y+146*s;
  R(g,lin(g,0,0,0,h,'#241333','#5a2a5a','#a84a5c','#d9735a'),0,0,w,h);glow(g,x,y+50*s,m*.95,'#f0a062',.5);
  R(g,lin(g,0,boden,0,h,'#5a2a5a','#3a1c48'),0,boden,w,h-boden);R(g,'#83395f',0,boden,w,1);
  const sing=o.singt&&!ru?weich(von(t,Z.singen,Z.singen+.18))*(1-weich(von(t,4.2,4.4))):0,a=ru?0:Math.sin(t*26);
  g.save();g.translate(x,y);g.scale(s,s);sitzt(g,ru?0:t,{lieb:1,maul:mix(.52+a*.05,.62,sing),zunge:sing>.4?0:.75+a*.25,atem:a*.8,wedel:ru?0:Math.sin(t*(sing?9:17))*1.1,neig:ru?-.07:mix(-.07+Math.sin(t*8.5)*.03,.13,sing),ohr:ru?0:1,zu:sing,hoch:sing,brau:1.5,fest:(c,f)=>{const k=w+'x'+h,z=c.getTransform();if(koerper?.k!==k){const b=blatt(null,w,h),q=b.getContext('2d');q.setTransform(z);f(q);koerper={k,b}}c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(koerper.b,0,0);c.restore()}});g.restore();
  /* Die Scheibe ist noch nass: ein paar Tropfen laufen herunter */
  if(!ru){const f=1-von(t,Z.da+.5,Z.da+.9);if(f){g.globalAlpha=f*.8;for(let i=0;i<9;i++){const a=quer?hash(i+2)*(x-95*s):hash(i+2)*w,b0=hash(i+12)*h*(quer?.75:.2),l=weich((t-2.7)*(.5+hash(i)))*m*.16,q=Math.max(1,m*.008);E(g,'#fff3cf',a+.5,b0+l,q,q*1.5)}g.globalAlpha=1}}
  /* Der Name */
  const bw=quer?x-82*s-w*.07:w*.9,bh=quer?h*.34:y-58*s-h*.1,px=passend('TARIUS',bw,Math.max(20,bh*(quer?1:.66))),A=wort('TARIUS',px,'#fff3cf'),B=wort('TARIUS',px,'#170d22'),p2=Math.round(px*.5),C=wort('GAMES',p2,'#fbd28a'),D=wort('GAMES',p2,'#170d22'),d=Math.max(2,Math.round(px*.05)),lu=Math.round(px*.13),ges=A.h+lu+C.h;
  const nx=quer?w*.045:(w-A.w)/2,ny=quer?h*.47-ges/2:Math.max(h*.055,(y-52*s-ges)/2);
  for(const[i,j]of[[-d,0],[d,0],[0,-d],[0,d],[-d,d],[d,d],[0,d*2],[-d,d*2],[d,d*2]])setz(g,B,nx+i,ny+j);setz(g,A,nx,ny);
  const gx=nx+(A.w-C.w)/2*(quer?0:1),gy=ny+A.h+lu+d;for(const[i,j]of[[-1,0],[1,0],[0,-1],[0,1],[1,2],[0,2],[-1,2]])setz(g,D,gx+i*Math.ceil(d/2),gy+j*Math.ceil(d/2));setz(g,C,gx,gy);
  return{nx,ny,nw:A.w,nh:A.h}}
function schleckt(g,w,h,t,o){
  const m=Math.min(w,h),q=von(t,Z.schleck,Z.da),k=q<.5?2*q*q:1-2*(1-q)**2,tw=Math.max(m*.62,w*.3),x=mix(-tw*.75,w+tw*.85,mix(q,k,.5));
  const nach=Math.max(0,t-Z.schleck);bild=blatt(bild,w,h);const ort=schluss(bild.getContext('2d',{willReadFrequently:true}),w,h,t,o);
  R(g,'#0b0712',0,0,w,h);
  /* Nass: Die frische Spur schwappt noch und beruhigt sich. Die Ruhe beginnt links */
  for(let y=0;y<h;y+=2){const rand=x+Math.sin(y*.11)*m*.02+Math.sin(y*.043+2)*m*.03,nass=Math.exp(-Math.max(0,t-2.72)*7)*m*.03,dx=nass>.4?Math.round(Math.sin(y*.13+t*24)*nass):0;if(rand<=0)continue;if(dx)g.drawImage(bild,0,y,w,2,0,y,w,2);g.drawImage(bild,0,y,w,2,dx,y,w,2);if(rand<w)R(g,'#0b0712',rand,y,w-rand,2)}
  /* Spucke: Glanz und Tropfen laufen langsam herunter */
  if(q<1){const ob=h*.1,n=Math.sin(nach*16)*m*.02,lean=m*.16*Math.cos(q*PI),b=tw/2;
    const form=(c,e)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-b*.8+e-lean,h+9);g.bezierCurveTo(x-b*1.1+e,h*.6,x-b+e+lean*.3,ob+e+b*.1,x+lean+n,ob+e);g.bezierCurveTo(x+b-e+lean*.9,ob+e+b*.1,x+b*1.1-e,h*.6,x+b*.8-e-lean,h+9);g.fill()};
    form('#3a1c48',-m*.018);form('#83395f',0);form('#b04e5e',m*.018);form('#c65f62',m*.05);
    g.save();g.beginPath();g.rect(0,ob,w,h);g.clip();g.strokeStyle='#a84a5c';g.lineWidth=m*.028;g.lineCap='round';g.beginPath();g.moveTo(x-lean,h+9);g.quadraticCurveTo(x+lean*.1,h*.6,x+lean*.8+n,ob+m*.2);g.stroke();
    for(let i=0;i<46;i++){const v=hash(i)*1.5-.75,yy=mix(ob+m*.1,h,hash(i+30)),f=(yy-ob)/(h-ob);if(Math.abs(v)<.1||(f<.15&&Math.abs(v)>.4))continue;E(g,'#b04e5e',x+v*b+mix(lean,-lean,f),yy,m*.008+.4)}
    g.restore();L(g,'#fbd28a',m*.022,[x-b*.62+lean*.7,ob+m*.16,x-b*.74+lean*.2,h*.38,x-b*.76,h*.52]);L(g,'#fff3cf',m*.012,[x-b*.6+lean*.7,ob+m*.16,x-b*.71+lean*.2,h*.33]);
    for(let i=0;i<12;i++){const d=hash(i+3)*.9;E(g,i%2?'#d8cdc6':'#67bfa6',x-b-d*m*.25+hash(i)*9,hash(i+8)*h+nach*m*.3,m*.006+hash(i+6)*m*.009)}}}
/* Ein Bild zur Sekunde t auf die kleine Leinwand */
function klein(g,w,h,t,o={}){o={singt:true,...o};g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
  if(o.ruhe)schluss(g,w,h,0,o);else if(t<Z.nah)beiNacht(true,()=>droht(g,w,h,Math.max(0,t)));else if(t<Z.los)reisst(g,w,h,t);else if(t<Z.schwarz)beiNacht(true,()=>kommt(g,w,h,t));else if(t<Z.schleck)R(g,'#0b0712',0,0,w,h);else schleckt(g,w,h,t,o);
  g.restore();Bilder.raster(g,w,h)}
/* ---------- Ton ---------- */
/* HIER kommt später eine echte Aufnahme hinein: Diese eine Funktion ersetzen, oder von außen Tarius.eigenesSingen((ac,ziel,zeit)=>{…}).
   Sie spielt ab der Sekunde zeit rund 0,95 s lang nach ziel. Kopf und Maul bewegen sich von Z.singen bis 4,2 s */
let singen=(ac,bus,t)=>{const fi=(f,q)=>{const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;return b};
  const g=ac.createGain(),v=ac.createOscillator(),vt=ac.createGain();g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.34,t+.14);g.gain.setValueAtTime(.34,t+.55);g.gain.linearRampToValueAtTime(0,t+.95);v.frequency.value=5.4;vt.gain.setValueAtTime(0,t);vt.gain.linearRampToValueAtTime(5,t+.5);v.connect(vt);v.start(t);v.stop(t+1);
  const q=ac.createOscillator();q.type='triangle';q.frequency.setValueAtTime(220,t);q.frequency.exponentialRampToValueAtTime(370,t+.2);q.frequency.setValueAtTime(370,t+.6);q.frequency.exponentialRampToValueAtTime(294,t+.9);vt.connect(q.frequency);const b=fi(400,1.3),b2=fi(1050,5),l=ac.createGain();l.gain.value=.35;q.connect(b);q.connect(b2);b.connect(g);b2.connect(l);l.connect(g);g.connect(bus);q.start(t);q.stop(t+1)};
/* Knurren, Kette, Sprünge, Schlecker, ein warmer Akkord. Alles selbst erzeugt, alles hinter dem Geräuschregler des Spiels */
function klang(ac,ziel,ab=ac.currentTime,o={}){
  o={singt:true,...o};  const bus=ac.createGain();bus.gain.value=.7;bus.connect(ziel);const sr=ac.sampleRate,nb=ac.createBuffer(1,sr*2,sr),nd=nb.getChannelData(0);let z=7;for(let i=0;i<nd.length;i++){z=z*16807%2147483647;nd[i]=z/1073741823.5-1}
  const fi=(typ,f,q=1)=>{const b=ac.createBiquadFilter();b.type=typ;b.frequency.value=f;b.Q.value=q;return b},
  h=(t,d,v,an=.005,wo=bus)=>{const g=ac.createGain();g.gain.value=0;g.gain.setValueAtTime(0,ab+t);g.gain.linearRampToValueAtTime(v,ab+t+an);g.gain.exponentialRampToValueAtTime(Math.max(1e-4,v*.002),ab+t+d);g.gain.linearRampToValueAtTime(0,ab+t+d+.02);g.connect(wo);return g},
  osz=(typ,t,d,f,wo,f2)=>{const q=ac.createOscillator();q.type=typ;q.frequency.setValueAtTime(f,ab+t);if(f2)q.frequency.exponentialRampToValueAtTime(f2,ab+t+d);q.connect(wo);q.start(ab+t);q.stop(ab+t+d+.03);return q},
  luft=(t,d,wo,von=0)=>{const q=ac.createBufferSource();q.buffer=nb;q.loop=true;q.connect(wo);q.start(ab+t,von);q.stop(ab+t+d+.03);return q},
  blech=(t,f,v,d)=>{[1,1.51,2.19,2.94].forEach((m,i)=>osz('sine',t,d/(1+i*.4),f*m,h(t,d/(1+i*.4),v/(1+i*.5),.001)));const b=fi('highpass',3000);b.connect(h(t,.03,v*.8,.001));luft(t,.03,b,t%1)};
  if(!o.ruhe){
    /* Knurren: eine raue Stimme, die in Stößen rollt, durch Brust und Rachen gefiltert */
    const roll=ac.createGain(),laut=ac.createGain(),form=ac.createWaveShaper(),kurve=new Float32Array(257);for(let i=0;i<257;i++)kurve[i]=Math.tanh((i/128-1)*3.2);form.curve=kurve;
    const G=laut.gain;G.value=0;G.setValueAtTime(0,ab);for(const[t,v]of[[.06,.06],[.4,.75],[.95,.95],[1.27,1.05],[1.34,.3],[1.6,.55],[2.02,1.1],[2.2,1.25]])G.linearRampToValueAtTime(v,ab+t);G.linearRampToValueAtTime(0,ab+Z.schwarz);
    roll.gain.value=.55;for(const[f,v]of[[23,.3],[31.7,.16]]){const a=ac.createGain();a.gain.value=v;a.connect(roll.gain);osz('triangle',0,Z.schwarz,f,a,f*1.25)}
    for(const[f,f2,v]of[[61,92,.5],[63.3,97,.4],[122,190,.16]]){const a=ac.createGain();a.gain.value=v;a.connect(form);osz('sawtooth',0,Z.schwarz,f,a,f2)}
    const atem=ac.createGain();atem.gain.value=.3;atem.connect(form);luft(0,Z.schwarz,atem);form.connect(roll);
    for(const[f,f2,q,v]of[[170,230,1,.55],[420,640,3.5,.6],[900,1350,5,.34],[2300,2700,5,.1]]){const b=fi('bandpass',f,q),a=ac.createGain();a.gain.value=v;b.frequency.setValueAtTime(f,ab+1.5);b.frequency.linearRampToValueAtTime(f2,ab+2.1);roll.connect(b);b.connect(a);a.connect(laut)}laut.connect(bus);
    /* Die Kette klirrt, ächzt und reißt */
    [[.16,2050,.03],[.34,2380,.04],[.52,1890,.05],[.66,2540,.05],[.8,2120,.07],[.9,1760,.07],[1,2310,.08]].forEach(([t,f,v])=>blech(t,f,v,.12));
    {const g=ac.createGain(),b=fi('bandpass',700,14);g.gain.value=0;g.gain.setValueAtTime(0,ab+Z.nah);g.gain.linearRampToValueAtTime(.9,ab+Z.riss-.01);g.gain.linearRampToValueAtTime(0,ab+Z.riss+.01);b.frequency.setValueAtTime(700,ab+Z.nah);b.frequency.exponentialRampToValueAtTime(2600,ab+Z.riss);b.connect(g);g.connect(bus);luft(Z.nah,.27,b,.3);const k=ac.createGain();k.gain.value=.25;k.connect(b);osz('sawtooth',Z.nah,.26,140,k,330)}
    blech(Z.riss,980,.26,.42);blech(Z.riss+.006,1730,.18,.3);osz('sine',Z.riss,.2,170,h(Z.riss,.2,.7),45);{const b=fi('bandpass',1800,.6);b.connect(h(Z.riss,.13,.6,.001));luft(Z.riss,.13,b,.7)}
    [[1.38,2700,.07],[1.43,3300,.06],[1.49,2450,.05],[1.56,3050,.03]].forEach(([t,f,v])=>blech(t,f,v,.1));
    /* Schwere Pfoten */
    SATZ.forEach((t,i)=>{osz('sine',t,.24,105,h(t,.24,.8+i*.15,.004),36);const b=fi('lowpass',650);b.connect(h(t,.12,.65,.002));luft(t,.12,b,i*.4)});
    /* Der Schlecker: nass, von dunkel nach hell und zurück */
    {const g=ac.createGain(),b=fi('bandpass',420,2.2),b2=fi('bandpass',900,4),w=ac.createGain(),a=ac.createGain();const t=Z.schleck+.02,d=Z.da-Z.schleck;
     for(const[f,m]of[[b,1],[b2,2.3]]){f.frequency.setValueAtTime(420*m,ab+t);f.frequency.exponentialRampToValueAtTime(1500*m,ab+t+d*.72);f.frequency.exponentialRampToValueAtTime(520*m,ab+t+d);f.connect(w)}
     g.gain.value=0;g.gain.setValueAtTime(0,ab+t);g.gain.linearRampToValueAtTime(.55,ab+t+.08);g.gain.linearRampToValueAtTime(.7,ab+t+d*.7);g.gain.linearRampToValueAtTime(0,ab+t+d+.03);
     w.gain.value=.6;a.gain.value=.4;a.connect(w.gain);osz('triangle',t,d,38,a,24);w.connect(g);g.connect(bus);luft(t,d+.04,b,.9);luft(t,d+.04,b2,.2);osz('sine',t+.04,d-.06,190,h(t+.04,d-.06,.16,.1),520);osz('sine',Z.da+.01,.07,420,h(Z.da+.01,.07,.2,.004),1050)}
    /* Hecheln und die Rute, die auf den Boden klopft */
    for(let i=0,t=3.06;t<(o.singt?3.24:3.95);i++,t+=.121){const b=fi('bandpass',i%2?900:1500,1.4);b.connect(h(t,.11,i%2?.05:.07,.035));luft(t,.12,b,i*.13%1)}
    for(let t=3.1;t<3.95;t+=.185){const b=fi('lowpass',420);b.connect(h(t,.07,.16,.004));luft(t,.08,b,t%1)}
    if(o.singt)singen(ac,bus,ab+Z.singen+.05);
  }
  /* Der Akkord: D-Dur mit None, weich wie das Abendlicht */
  const a=o.ruhe?.1:2.82,lg=o.singt?2.1:1.75,w=fi('lowpass',1500,.5);w.connect(bus);
  for(const[n,v]of[[146.83,.13],[220,.1],[293.66,.09],[369.99,.08],[659.26,.022]])for(const d of[-3,3]){const g=ac.createGain();g.gain.value=0;g.gain.setValueAtTime(0,ab+a);g.gain.linearRampToValueAtTime(v,ab+a+.16);g.gain.setTargetAtTime(v*.55,ab+a+.2,.4);g.gain.linearRampToValueAtTime(0,ab+a+lg);g.connect(w);osz('triangle',a,lg,n,g).detune.value=d}
  [[a+.14,880],[a+.3,1174.66]].forEach(([t,f])=>{osz('sine',t,.9,f,h(t,.9,.085,.004));osz('sine',t,.4,f*2.76,h(t,.4,.018,.002))});
  return{aus(){const t=ac.currentTime;bus.gain.cancelScheduledValues(t);bus.gain.setTargetAtTime(0,t,.03);setTimeout(()=>bus.disconnect(),400)}}}
/* ---------- Vorführen ---------- */
const lese=k=>{try{return localStorage.getItem('lidschlag6-'+k)}catch{return null}},still=()=>lese('ruhe')==='1'||lese('ruhe')===null&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function zeig(o={}){
  const ruhe=o.ruhe??still(),singt=o.singt!==false,dauer=ruhe?Z.ruhe:singt?Z.endeSingen:Z.ende,q={ruhe,singt},eigen=!o.canvas,vorher=document.activeElement;
  let rahmen=null,c=o.canvas,g,aus=false,ton=null,wecker=0;
  if(eigen){
    rahmen=document.createElement('div');rahmen.tabIndex=-1;Object.assign(rahmen.style,{position:'fixed',inset:'0',zIndex:'40',background:'#0b0712',overflow:'hidden',touchAction:'none',outline:'none',cursor:'pointer',opacity:'1',transition:ruhe?'none':'opacity .25s linear'});
    c=document.createElement('canvas');Object.assign(c.style,{position:'absolute',left:'0',top:'0',imageRendering:'pixelated',display:'block'});rahmen.append(c);document.body.append(rahmen)}
  const schild=rahmen||c;schild.setAttribute('role','img');schild.setAttribute('aria-label','Tarius Games');
  /* Klein malen, ganzzahlig vergrößern: Die kurze Seite hat immer rund 180 Bildpunkte */
  const mass=()=>{if(!eigen){const k=Math.max(1,Math.round(Math.min(c.width,c.height)/180)),w=Math.ceil(c.width/k),h=Math.ceil(c.height/k);if(!lein||lein.width!==w||lein.height!==h){lein=document.createElement('canvas');lein.width=w;lein.height=h}return[lein,k]}
    const d=window.devicePixelRatio||1,pw=Math.max(1,innerWidth*d),ph=Math.max(1,innerHeight*d),k=Math.max(1,Math.round(Math.min(pw,ph)/180)),w=Math.ceil(pw/k),h=Math.ceil(ph/k);if(c.width!==w||c.height!==h){c.width=w;c.height=h;c.style.width=w*k/d+'px';c.style.height=h*k/d+'px'}return[c,k]};
  const male=t=>{const[l,k]=mass();klein(l.getContext('2d',{willReadFrequently:true}),l.width,l.height,t,q);if(!eigen){g=g||c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(l,0,0,l.width*k,l.height*k)}};
  const taste=e=>{e.preventDefault();e.stopImmediatePropagation();if(e.type==='keydown'&&!e.repeat)ende()},tipp=e=>{if(eigen||e.target===c)ende()};
  const weg=()=>{for(const n of['keydown','keyup'])removeEventListener(n,taste,true);removeEventListener('pointerdown',tipp,true);rahmen?.remove()};
  /* Endet genau einmal, auch wenn etwas schiefgeht: Das Spiel darf nie warten */
  function ende(natur){if(aus)return;aus=true;clearTimeout(wecker);if(natur!==true)ton?.aus();if(rahmen){rahmen.style.opacity='0';if(document.activeElement===rahmen)vorher?.focus?.({preventScroll:true})}setTimeout(weg,ruhe?60:280);o.danach?.()}
  if(o.uhr===false){if(!eigen)return{male,dauer,ende(){}};}
  else{
    for(const n of['keydown','keyup'])addEventListener(n,taste,true);addEventListener('pointerdown',tipp,true);rahmen?.focus({preventScroll:true});
    try{male(Z.da);male(0)}catch(e){console.error(e)} // alles einmal malen, solange es noch dunkel ist, dann ruckelt später nichts
    let t0=null,letzt=-1;const uhr=o.uhr||(()=>{const n=performance.now()/1000;t0??=n;return n-t0});
    /* Ton nur, wenn das Spiel schon klingen darf. Geweckt wird hier nichts */
    try{const m=typeof Musik!=='undefined'&&Musik.laeuft()&&Musik.anschluss();if(m&&o.ton!==false)ton=klang(m.ac,m.ziel,m.ac.currentTime+.03,q)}catch(e){console.error(e)}
    const lauf=()=>{if(aus)return;try{const t=uhr();if(t>=dauer)return ende(true);if(t-letzt>.028||t<letzt){letzt=t;male(t)}requestAnimationFrame(lauf)}catch(e){console.error(e);ende()}};
    wecker=setTimeout(()=>ende(true),dauer*1000+600);lauf()}
  return{male,dauer,ende}}
return{zeig,klang,klein,dauer:Z.endeSingen,dauerKurz:Z.ende,eigenesSingen(f){singen=f}};
})();
