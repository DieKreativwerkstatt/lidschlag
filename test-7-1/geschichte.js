/* Die Geschichte. Jedes Kapitel ist ein Ablauf aus sag, duell, wahl und gedanke (siehe spiel.js). */
const GEDANKEN={
 ich:{t:'Ich',x:.5,y:.46,zu:[],c:'#67bfa6'},
 mina:{t:'Mina',x:.27,y:.32,zu:['ich'],c:'#f0a062'},
 iris:{t:'Iris AG',x:.74,y:.28,zu:['ich'],c:'#f0443c'},
 rost:{t:'Rost',x:.14,y:.6,zu:['mina'],c:'#756c76'},
 krall:{t:'Das Lächeln',x:.86,y:.54,zu:['iris'],c:'#b3202f'},
 lampe:{t:'Die Lampen',x:.52,y:.13,zu:['iris','mina'],c:'#fbd28a'},
 knister:{t:'Radio Grauwasser',x:.7,y:.76,zu:['krall','ich'],c:'#d9735a'},
 oma:{t:'Oma Edda',x:.3,y:.78,zu:['mina','rost','ich'],c:'#35908a'}};

/* Was Mina sagt, wenn du beim Zuhören eine Miene machst. Jede Antwort kommt nur einmal, keine ist Pflicht */
const HORCH={halde:{freundlich:['Mina','Du lächelst ja! Das hab ich gesehen.'],boese:['Mina','Guck nicht so. Ich tu dir nichts.'],staunen:['Mina','Ja, staun ruhig. Ich bin auch neu hier.']},
 zelt:{freundlich:['Mina','Du magst sie, oder? Ich auch.'],staunen:['Mina','Ich weiß. Ich staune auch.'],boese:['Zauberin','Böse gucken hilft hier nicht. Hier hilft nur gucken.']},
 kueche:k=>({freundlich:['Mina','Lächel ruhig weiter. Vielleicht merkt sie es.',()=>{k.p.nah=1;setTimeout(()=>{k.p.nah=0},1800)}],staunen:['Mina','Ja. So still ist es hier immer.'],boese:['Mina','Nicht böse sein. Sie kann nichts dafür.']}),
 danach:{freundlich:['Mina','Jetzt lächeln wir alle drei.'],staunen:['Oma Edda','Guck nicht so groß. Ich bin ja wieder da.']},
 tor:{freundlich:['Mina','Lächeln? Bei dem? Du bist mutig.'],boese:['Mina','Ja, genau so. Heb dir das auf.'],staunen:['Mina','Groß, oder? Der war mal ein Auto.']},
 zahm:{freundlich:['Mina','Er mag dich. Das hört man am Schnaufen.'],staunen:['Mina','Ja. So still war der noch nie.']},
 bruecke:{freundlich:['Frau Krall','Das zählt noch nicht. Erst bei mir am Schalter.'],boese:['Mina','Nicht böse gucken! Das kostet extra.'],staunen:['Mina','Ja. Die meint das ernst.']},
 sender:{freundlich:['Mina','Pst! Noch nicht lachen. Der guckt schon.'],boese:['Mina','Ja, so. Genau so bleibst du.'],staunen:['Onkel Funk','Ah, er staunt! Das Publikum ist wach!']},
 fahrt:{freundlich:['Mina','Hörst du die Räder? Die mögen dich.'],staunen:['Mina','Ja, gleich wird es dunkel. Ich bin ja da.']},
 sterne:{freundlich:['Mina','Ja. Darum hab ich dich hergezogen.'],staunen:['Mina','Ich zähl sie nie. Sonst werden es weniger.']}};
const KAPITEL=[
{t:'Halde 9',async lauf(k){
  k.szene('halde',{an:0});k.musik('titel');
  const stadt='Grauwasser. Eine Stadt am Fluss, die nach Schwefel riecht und nie ganz dunkel wird.',halde='Auf Halde 9 liegt ein alter Fernseher. Kein Stecker, kein Programm, seit elf Jahren.',tasten=k.tasten();
  if(tasten){ // Mit Tasten gibt es kein Einmessen. Darum spielt man hier gleich los, die Stadt kommt danach
    await k.sag('',halde);k.szene('nah',{an:0});await k.wecken();k.gleite('mina',1,.5);
    await k.sag('Mina','Da ist wer drin! Du hast ja ein Gesicht.');await k.vormachen();k.lausche(HORCH.halde);
  }else{
    await k.sag('',stadt);await k.sag('',halde);await k.sag('','Heute Nacht geht er an.');
    k.p.an=1;k.fx('an');await k.warte(1.2);k.p.mina=1;k.lausche(HORCH.halde);
    await k.sag('Mina','Da ist wer drin! Du hast ja ein Gesicht.');
  }
  if(await k.frage('Mina beugt sich ganz nah an die Scheibe. Hast du mich verstanden?'))await k.sag('Mina','Er nickt! Ein Fernseher, der nickt.');else await k.sag('Mina','Du schüttelst den Kopf? Dann hast du mich ja verstanden.');
  if(tasten){k.szene('halde',{an:1,mina:1});await k.sag('',stadt)}
  await k.sag('Mina','Keine Arme, keine Beine. Macht nichts. Ich hab einen Bollerwagen.');
  if(!k.tasten()){await k.sag('Mina','Aber erst mal gucken, ob du noch gucken kannst.');await k.einmessen();await k.sag('Mina','Gucken kannst du. Beim Starren einfach die Augen offen lassen, bis der Balken voll ist.')}
  await k.sag('Mina','Du bist der Einzige, der noch schauen kann. Also kommst du mit.');k.lausche(null);
}},
{t:'Der Kettenhund',async lauf(k){
  k.szene('tor');k.musik('weg');k.lausche(HORCH.tor);
  await k.sag('','Das Tor der Raffinerie. Dahinter rasselt etwas, das mal ein Hund war und mal ein Auto.');
  await k.sag('Mina','Das ist Rost. Der frisst Fahrräder.');
  await k.sag('Mina','Weglaufen geht nicht, du hast ja keine Beine. Also guck böser als er!');
  k.lausche(null);
  const n=await k.duell({name:'Rost',musik:'kampf',laut:'knurr',schritte:[
   ['boese',1.5,'GRRRRRRR.'],
   ['parade','Mina: Er schnappt! Guck böse, wenn der Ring zugeht, dann fliegt sein Gebiss zurück!',{n:3,m:['boese'],tempo:1.8}],
   ['lesen','Mina: Guck auf seine Ohren, nicht auf die Zähne. Ohren lügen nicht.',{n:4,z:[
     {z:'drohen',w:'boese',lern:'Ohren nach vorn, Augen rot: Er droht. Droh zurück!',war:'Ohren nach vorn heißt: Er droht.'},
     {z:'angst',w:'freundlich',lern:'Ohren ganz hinten: Er hat Angst. Guck lieb!',war:'Ohren hinten heißt: Er hat Angst.'},
     {z:'schiefL',w:'links',lern:'Kopf schief: Er will wissen, wer du bist. Mach es ihm nach, zur selben Seite!',war:'Kopf schief heißt: Mach mit, zur selben Seite.'}]}],
   ['starr',4,'Rost starrt. Wer zuerst blinzelt, wird gefressen.'],
   ['parade','Mina: Jetzt von der Seite! Kopf weg und dabei böse gucken!',{n:3,m:['links+boese','rechts+boese'],tempo:2.2}],
   ['spucken','Mina: Ha, er hat sein Gebiss verloren! Ziel mit dem Kopf und spuck drauf!',{n:3}],
   ['freundlich',2,'Wuff? Er legt die Ohren an. Jetzt lieb gucken.']
  ]});
  k.lausche(HORCH.zahm);
  await k.sag('','Rost legt den Kopf auf den Bollerwagen und schnauft. Es riecht nach altem Öl und ein bisschen nach Glück.');
  await k.sag('Mina','Den hat bestimmt seit Jahren keiner angeguckt.');
  if(n)await k.sag('','Er hat dich ausgeknipst. Jetzt leckt er dir die Scheibe sauber, sehr gründlich und sehr nass.');
  k.lausche(null);
  await k.gedanke(['rost'],'rost',
   ['Hatte er Angst?','Ja. Wer am lautesten bellt, wartet am längsten darauf, dass einer hinschaut.'],
   ['Wem gehört er?','Auf dem Halsband steht hinten ein Name, halb weggerostet: E D D A. Und vorne einer, blank wie am ersten Tag: BUSTER.']);
}},
{t:'Die Brücke',async lauf(k){
  k.szene('bruecke');k.musik('weg');k.lausche(HORCH.bruecke);
  await k.sag('','Über den Fluss führt eine Brücke. Über die Brücke führt nur Frau Krall.');
  await k.sag('Frau Krall','Guten Abend. Die Überfahrt kostet ein Lächeln. Ein echtes, bitte. Kein so billiges.');
  await k.sag('Mina','Mir hat sie meins letzten Winter abgenommen. Das kam nie zurück.');
  k.lausche(null);
  const n=await k.duell({name:'Frau Krall',musik:'kampf',schritte:[
   ['freundlich',1.5,'Na los. Schön freundlich.'],
   ['ampel','Lächeln, wenn ich hinsehe. Sehe ich weg, sparen wir Strom.',{n:6,tempo:.8}],
   ['antwort','Mina: Sie droht mit dem Stempel. Böse ist sicher. Aber kurz geht ihre Hand auf: Ein Lächeln ist mutig.',{a:'boese',b:'freundlich',ra:'So kenne ich das. Der Nächste, bitte.',rb:'Jetzt habe ich vergessen zu stempeln. Das ist mir seit Jahren nicht passiert.'}],
   ['parade','Oh! Schauen Sie mal, da fliegt eine Kuh! Oder doch nicht?',{n:3,m:['staunen','freundlich','boese'],tempo:1.7,finte:.3,sicher:1}],
   ['kuh','Sehen Sie? Aber mir glaubt ja keiner.',{}],
   ['boese',2,'Und nun geben Sie es her, Ihr Lächeln. Ganz.']
  ]});
  await k.sag('Frau Krall','Das ... das hat mir noch nie einer verweigert.');
  if(n)await k.sag('Frau Krall','Den Kratzer in Ihrer Scheibe habe ich notiert. Sie bekommen ein Formular. Und ein Taschentuch.');
  await k.sag('Frau Krall','Wissen Sie, ich habe eine Schublade voll. Achthundert Stück. Und keins davon war für mich.');
  const w=await k.wahl('Frau Krall schaut auf den Tresen.','Schenk ihr eins','Fahr einfach weiter');
  if(w===0){k.held.krall=1;await k.auftrag('freundlich',2,'Nur für sie.');await k.sag('Frau Krall','Danke. Das behalte ich. Das kommt nicht in die Schublade.')}
  else await k.sag('','Die Räder rattern über die Bohlen. Hinter euch geht eine Schublade auf und wieder zu.');
  await k.gedanke(['krall'],'krall',
   ['Ein echtes Lächeln','Man kann es nicht abgeben. Man kann nur aufhören, es zu benutzen.'],
   ['Achthundert Stück','Eins davon ist klein und hat eine Zahnlücke. Mina erkennt es durch die Scheibe.']);
  // Der letzte Bus: kein Gegner, kein Falsch. Erst der Fahrer im Spiegel, dann das Kind über der Lehne. Mit jedem Gesicht hebt einer den Kopf
  k.szene('bus',{aussen:1});k.musik('weg');
  await k.sag('','Am anderen Ende der Brücke wartet ein Nachtbus. Die Tür steht offen. Der Motor summt, als hätte er Geduld.');
  await k.sag('Mina','Linie 9. Die fährt immer dieselbe Runde. Aussteigen tut keiner, da müsste man ja aufgucken.');
  await k.sag('Mina','Komm, ein Stück fahren wir mit. Meine Arme sind schon ganz lang vom Ziehen.');
  const koepfe=[0,0,0,0],kind={w:'freundlich',da:0};k.szene('bus',{fahrt:1,koepfe});k.fx('an');
  await k.sag('','Vier Leute, vier Paar Knie. Der Fahrer schaut nie nach hinten.');
  let hilfe=9; // wer einmal gar nichts tut, bekommt die Hilfe danach sofort
  if(!k.zweite()){ // die Zweite Sendung ist gestrafft: Hier fällt das Spiegelspiel weg
  await k.sag('Mina','Er sucht dich! Aber im Spiegel ist alles verdreht. Schaut er nach links, guckst du nach rechts.');
  const s0=Math.random()<.5?-1:1;
  for(const[i,s]of[s0,-s0,s0].entries()){k.p.spiegel=s;if(!(await k.gib(s<0?'rechts':'links',{hilfe,text:'Der Fahrer schaut in den Spiegel',falsch:[s<0?'links':'rechts'],mina:'Andersrum! Im Spiegel ist links rechts.'})).gut)hilfe=2;await k.gleite('froh',(i+1)/3,.4);k.p.spiegel=0;await k.warte(.5)}
  await k.sag('','Im Spiegel gehen zwei Augenbrauen hoch. Mehr nicht. Aber der Bus fährt jetzt ein bisschen weicher.');
  }else k.p.froh=1;
  k.musik('oma');k.p.kind=kind;await k.zieh(kind,'da',1,.5);
  await k.sag('','Ein Kind. Es zieht eine Grimasse und wartet.');
  await k.sag('Mina','Die will wissen, ob du das auch kannst. Mach es ihr nach!');
  const mienen=['mund','staunen','boese','freundlich'].filter(k.kann);
  for(const[i,[wer,satz]]of[[3,'In ihrer Tasche liegt ein Kohlkopf. Der guckt schon die ganze Fahrt.'],[1,'Er hatte vergessen, dass der Bus Fenster hat.'],[2,'Er guckt streng zurück. Dann muss er grinsen und ärgert sich darüber.'],[0,'Sie lächelt schon, bevor sie aufsieht. Sie hat nur auf einen Grund gewartet.']].entries()){
    if(mienen.length){kind.w=mienen[i%mienen.length];await k.zieh(kind,'da',1,.35);if(!(await k.gib(kind.w,{text:'Mach es nach!',hilfe:Math.min(7,hilfe)})).gut)hilfe=2;k.zieh(kind,'da',.45,.5)}
    await k.zieh(koepfe,wer,1,.6);await k.sag('',satz)}
  kind.w='freundlich';await k.zieh(kind,'da',1,.4);k.held.bus=1;
  await k.sag('','Draußen liegt Grauwasser. Es war die ganze Zeit da.');
  k.p.fahrt=0;await k.sag('Der Fahrer','Nächster Halt: Lampenallee.');
  if(await k.frage('Der Bus wird langsamer. Aussteigen?'))await k.sag('Mina','Ja. Da müssen wir durch. Auch wenn ich die Lampen nicht mag.');
  else{k.p.fahrt=1;await k.sag('Mina','Noch eine Runde? Na gut. Eine.');await k.sag('','Der Bus fährt noch einmal um den Block. Das Kind winkt jedem Haus einzeln.');k.p.fahrt=0;await k.sag('','Beim zweiten Mal hält er von allein. Manche Türen gehen erst auf, wenn man so weit ist.')}
  k.p.dreht=1;k.fx('gong');await k.warte(.8);
  await k.sag('','Zum ersten Mal, seit er diese Linie fährt.');
  await k.sag('Der Fahrer','Ich hab euch die ganze Zeit gesehen. Im Spiegel zählt das nur halb, ich weiß.');
  await k.sag('Mina','Halb ist schon viel. Tschüss!');
  k.szene('bus',{aussen:2,ab:0});k.gleite('ab',1,5);
  await k.sag('','An jedem Fenster klebt jetzt eine Nase.');
}},
{t:'Argus Sieben',async lauf(k){
  k.szene('laterne');k.musik('weg');
  await k.sag('','Hinter der Brücke stehen die Lampen. Sie machen es nicht hell. Sie schauen nur.');
  await k.sag('Mina','Nicht blinzeln! Wenn du blinzelst, greifen sie zu. Dann ist dein Blick weg.');
  await k.sag('Argus 7','OBJEKT: FERNSEHER. STATUS: SCHAUT ZURÜCK. DAS IST NICHT VORGESEHEN.');
  const n=await k.duell({name:'Argus 7',musik:'kampf',schritte:[
   ['blinzeln','Mina: Nur blinzeln, wenn seine Klappe zugeht!',{n:4,tempo:.8}],
   ['lesen','Mina: Der tut nur so streng. Guck ihm in die Linse!',{n:4,z:[
     {z:'wach',w:'boese',lern:'Linse rot und eng: Er sucht Streit. Halt dagegen!',war:'Rot und eng heißt: Er sucht Streit.'},
     {z:'muede',w:'zu',lern:'Klappe halb unten: Er ist müde. Zeig ihm, wie man die Augen zumacht!',war:'Klappe halb unten heißt: Er ist müde.'},
     {z:'blickL',w:'links',lern:'Er schielt zur Seite: Da ist was. Guck mit ihm hin!',war:'Er hat zur Seite geschielt. Mitgucken!'},
     {z:'blickR',w:'rechts',lern:'Und dasselbe auf der anderen Seite.',war:'Er hat zur Seite geschielt. Mitgucken!'}]}],
   ['parade','BLENDUNG WIRD ERHÖHT.',{n:3,m:['links+zu','rechts+zu','staunen'],tempo:2.1,blend:1}],
   ['antwort','Mina: Er flackert. Was bleibt, ist sicher. Was nur kurz aufblitzt, ist mutig.',{a:'boese',b:'zu',ra:'WIDERSTAND VERMERKT.',rb:'OBJEKT SCHLIESST DIE AUGEN. VOR MIR. DAS IST NICHT VORGESEHEN.'}],
   ['starr',5,'NUR EIN KLEINES BISSCHEN BLINZELN. KEINER SIEHT ES.'],
   ['kraft','OBJEKT LEISTET WIDERSTAND.',{m:['boese','staunen']}]
  ]});
  await k.sag('','Eine Klappe senkt sich über die Linse. Nach elf Jahren blinzelt Argus 7 zum ersten Mal.');
  await k.sag('Argus 7','OH. ES IST SCHÖN DUNKEL HIER DRIN.');
  if(n)await k.sag('Argus 7','SCHADEN AN FERNSEHER FESTGESTELLT. URSACHE: ICH. DAS TUT MIR ... GIBT ES DAFÜR EIN WORT?');
  await k.gedanke(['lampe'],'lampe',
   ['Warum blinzelt man?','Damit die Welt kurz weg ist und danach wieder da. Wer nie blinzelt, merkt nicht, dass sie wiederkommt.'],
   ['Wer schaut da durch?','Alle Kabel laufen den Hang hinauf. Alle in dasselbe Auge.']);
  // Die schlafende Stadt: vier Fenster, kein Gegner, kein Falsch. Was man zeigt, entscheidet, was dahinter passiert
  const hell=[0,0,0,0];k.szene('stadt',{nr:0,hell});k.musik('oma');
  await k.sag('','Hinter den Lampen liegt die Stadt. Alle sind zu Hause. Keiner guckt raus.');
  await k.sag('Mina','Wir klopfen nicht. Wir gucken nur kurz rein. Zeig ihnen irgendein Gesicht, sie haben so lange keins gesehen.');
  let an=0;
  for(const[i,f]of FENSTER.entries()){if(k.zweite()&&(i===1||i===2)){hell[i]=1;an++;continue} // in der Zweiten Sendung nur das erste und das letzte Fenster
    k.p.nr=i;k.p.licht=0;await k.sag('',f.s);const w=await k.zeigen();
    if(w!=='ruhig'){hell[i]=1;an++}await k.sag('',f[w]||(w==='zu'?'Du machst die Augen zu und bleibst trotzdem da. Das merkt man auch durch Glas.':'Du schaust einfach nur. Nach einer Weile schaut jemand zurück.'));hell[i]=1}
  k.held.fenster=an;
  await k.sag('Mina','Guck mal hinter uns. Vier Lichter.');
}},
{t:'Radio Grauwasser',async lauf(k){
  k.szene('sender');k.musik('knister');k.lausche(HORCH.sender);
  await k.sag('Onkel Funk','Willkommen, willkommen bei Radio Grauwasser! Heute zu Gast: ein Fernseher! Die Konkurrenz!');
  await k.sag('Mina','Der lacht die ganze Zeit. Wer mitlacht, kommt hier nicht mehr raus.');
  await k.sag('Mina','Verzieh keine Miene. Egal, wie schlecht der Witz ist.');
  k.lausche(null);
  await k.duell({name:'Onkel Funk',musik:'knister',schritte:[
   ['ruhig',6,['Was macht ein Pirat am Computer?','Er drückt die Enter-Taste! Haha!']],
   ['parade','Musik! Und alle machen mit!',{n:4,m:['mund','staunen','boese'],tempo:1.5,finte:.3}],
   ['echo','Jetzt das Publikum! Sing mir nach!',{n:3}],
   ['antwort','Mina: Er schielt zu dir rüber. Da blitzt was auf. Siehst du das auch?',{a:'boese',b:'mund',ra:'Schwieriges Publikum heute! Kenn ich.',rb:'Da lacht einer! Ein echter! Äh ... wo war ich?'}],
   ['ruhig',6,['Treffen sich zwei Magneten. Sagt der eine:','Was soll ich heute bloß anziehen?']],
   ['lesen','Mina: Hör nicht auf die Witze. Guck auf sein Gesicht!',{n:4,z:[
     {z:'lacht',w:'mund',lern:'Augen zugekniffen: Der lacht wirklich. Lach laut mit!',war:'Zugekniffene Augen: Das war echtes Lachen.'},
     {z:'traurig',w:'freundlich',lern:'Mund nach unten: Da hinten ist er traurig. Guck lieb!',war:'Mund nach unten heißt: Er ist traurig.'},
     {z:'staunt',w:'staunen',lern:'Augen wie Teller: Er hat was gehört. Staun mit!',war:'Augen wie Teller: Er hat gestaunt.'}]}],
   ['ruhig',7,['Was ist grün und klopft an die Tür?','Klopfsalat! Haha! Ha. Na?']],
   ['echo','Zugabe! Dasselbe Lied, aber von hinten nach vorn!',{n:3,rueck:1}]
  ]});
  await k.sag('Onkel Funk','Tja. Das war dann wohl die letzte Sendung.');
  await k.sag('Onkel Funk','Unter uns: Mir hört seit elf Jahren keiner zu. Ich lache, damit es nicht so still ist.');
  const w=await k.wahl('Das Rauschen wird leiser.','Lach mit ihm','Bleib bei ihm sitzen');
  if(w===0){await k.auftrag('freundlich',2.5,'Der mit den Magneten war gar nicht so schlecht.');await k.sag('Onkel Funk','Ha. Haha. Das klingt ja ganz anders, wenn man es zu zweit macht.')}
  else{await k.auftrag('starr',4,'Einfach da sein. Hinschauen.');await k.sag('Onkel Funk','...'); await k.sag('Onkel Funk','Danke. So still war es noch nie schön.')}
  k.held.knister=1;
  await k.gedanke(['knister'],'knister',
   ['Elf Jahre','Elf Jahre Lampen. Elf Jahre Radio ohne Hörer. Elf Jahre Halde. Damals ist etwas passiert.'],
   ['Das Rauschen','Zwischen zwei Sendern sagt eine Frauenstimme: Mina, bist du das? Dann ist sie weg.']);
}},
{t:'Nur mit dem Blick',async lauf(k){
  // Das Zelt der Zauberin: nehmen, tragen und loslassen, nur mit dem Blick
  if(k.zweite()){k.szene('zelt',{draussen:2});k.musik('titel');await k.sag('','Zwischen den zwei Häusern hängt nur noch das Plakat mit dem Herz. So ein Zelt kommt nicht zweimal.')}else{
  k.szene('zelt',{draussen:1});k.musik('titel');
  await k.sag('','Zwischen zwei Häusern steht ein Zelt. Gestern war da noch keins.');
  await k.sag('Mina','Da drin ist Licht. Nur kurz gucken, ja?');
  k.szene('zelt');k.lausche(HORCH.zelt);
  await k.sag('Zauberin','Kommt rein. Anfassen kann jeder. Aber kannst du auch angucken?');
  await k.sag('Mina','Deine Augen sind ja zu.');
  await k.sag('Zauberin','Schon lange. Darum weiß ich, was ein Blick wert ist.');
  await k.sag('Zauberin',k.tasten()?'Nimm dir ein Licht. Trag es zum Plakat und lass es los.':'Schau ein Licht an, bis es abhebt. Trag es mit dem Blick zum Plakat. Ein Lidschlag, und du lässt los.');
  await k.zauber();
  await k.sag('','Ein Herz. Ein bisschen schief. Aber es schlägt.');
  await k.sag('Zauberin',await k.frage('Ist es schön geworden? Ich kann es ja nicht sehen.')?'Dacht ich mir. Man hört es, wenn einer lächelt.':'Dann ist es ein echtes. Die echten sind alle ein bisschen schief.');
  await k.sag('Mina','Was kostet das?');
  await k.sag('Zauberin','Nichts. Ihr habt schon bezahlt. Mit Hinschauen.');
  k.szene('zelt',{draussen:2});
  await k.sag('','Als ihr euch umdreht, steht da nur noch eine Mauer. Und daran hängt ein Plakat mit einem Herz.');
  }
  k.szene('kueche');k.musik('oma');k.lausche(HORCH.kueche(k));
  await k.sag('','Eine Küche. Der Tee ist heiß, die Uhr steht. Am Tisch sitzt eine Frau und schaut ins Leere.');
  await k.sag('Mina','Oma? Ich hab wen mitgebracht.');
  await k.sag('Oma Edda','Zieht es hier? Mir war, als wäre jemand hereingekommen.');
  await k.sag('Mina','Siehst du. Durch mich durch.');
  await k.sag('Mina','Früher haben wir Gesichter gespielt. Sie macht eins, ich mach es nach. Vielleicht kennt sie das noch.');
  k.lausche(null);
  await k.duell({name:'Oma Edda',musik:'oma',sanft:1,schritte:[
   ['freundlich',2.5,'Ein Lächeln ... wo habe ich das schon gesehen?'],
   ['echo','Erst so, dann so. Schau zu und mach es nach.',{n:2}],
   ['erinnern','Ich weiß nur noch die Tage. Die Gesichter musst du mir geben.',{l:[
     ['Einmal kam ein Wal den Fluss herauf. Mina stand am Ufer, und ihr Gesicht ...',['staunen','mund'],'Ja! So groß waren ihre Augen. Es war dann ein Schleppkahn.'],
     ['Der Hund hatte den Sonntagsbraten geholt. Vom Tisch. Und sie sah ihn an, so ...',['boese'],'So, ja. Er hat ihn zurückgebracht. Also, den Knochen.'],
     ['Im Winter hat sie Lieder gesungen, die sie gar nicht kannte. Dabei hat sie immer ...',['mund'],'Laut und falsch. Ich habe nie etwas Schöneres gehört.'],
     ['Und abends auf meinem Schoß. Sie wollte nie ins Bett. Und dann auf einmal ...',['zu'],'Eingeschlafen, mitten im Satz. Ich habe mich eine Stunde nicht bewegt.']]}],
   ['freundlich',3,'Mina?']
  ]});
  k.lausche(HORCH.danach);await k.sag('Oma Edda','Mina. Du bist ja ein ganzes Stück gewachsen.');
  await k.sag('','Eine Weile sagt keiner etwas. Sie schauen sich nur an. Das reicht.');
  if(k.held.kratzer){await k.sag('Oma Edda','Und du hast einen Sprung in der Scheibe. Halt mal still.');k.held.pflaster=1;k.fx('faden');await k.sag('','Sie klebt dir ein Pflaster drauf. Es hält nichts zusammen. Es hilft trotzdem.');await k.sag('Mina','Kratzer sind bloß Stellen, an denen schon mal was war.')}
  else await k.sag('Oma Edda','Und deine Scheibe, kein einziger Kratzer. Auf dich hat aber jemand gut aufgepasst.');
  await k.sag('Oma Edda','Das Auge da oben. Ich habe die Linse geschliffen, vor elf Jahren. Es sollte auf euch aufpassen.');
  await k.sag('Oma Edda','Wir haben ihm alles beigebracht. Suchen, zählen, nicht blinzeln. Nur angeschaut hat es nie einer.');
  k.lausche(null);
  await k.gedanke(['oma'],'oma',
   ['Rost war ihr Hund','Früher hieß er Buster. Er hat elf Jahre am Tor gewartet. Heute Abend liegt er vor dem Ofen und taut.'],
   ['Nie angeschaut','Ein Auge, das alles sieht und das keiner sieht. Vielleicht frisst es deshalb.']);
}},
{t:'Augen zu und los',async lauf(k){
  // Vertrauen: das Stück ohne Laternen. Man sieht nichts und hört, dass man nicht allein ist
  k.szene('nacht',{fahrt:1});k.musik('oma');k.lausche(HORCH.fahrt);
  await k.sag('','Es ist noch ein Stück bis zum Schlot. Mina zieht. Die Räder singen ein bisschen.');
  await k.sag('Mina','Jetzt kommt die Stelle, die ich nicht mag. Da ist gar kein Licht.');
  await k.sag('Mina',await k.frage('Mina bleibt stehen. Vertraust du mir?')?'Gut. Ich dir auch.':'Musst du auch nicht gleich. Ich halt trotzdem fest.');
  await k.sag('Mina','Mach die Augen zu. Ich zieh dich, und Rost läuft neben dir. Wenn es klingelt, sind wir durch.');
  k.lausche(null);k.musik('stille');const geguckt=await k.vertrauen();
  k.szene('nacht',{oben:1});k.fx('gong');k.musik('morgen');await k.auf();await k.warte(2.2);
  k.lausche(HORCH.sterne);
  await k.sag('','Ihr steht oben am Hang. Unten liegt der Fluss, und der ganze Fluss ist voller Sterne.');
  await k.sag('Mina',geguckt?'Beim ersten Mal hab ich auch geblinzelt. Das hier wollte ich dir zeigen.':'Und du hast kein einziges Mal geguckt. Das hier wollte ich dir zeigen.');
  await k.sag('Mina','Das geht nur, wenn einer zieht und einer glaubt, dass er ankommt.');
  await k.sag('','Rost lehnt sich an das Rad. Eine Weile fährt keiner weiter.');
  // Das Fernrohr: ein Auge zu. Wen man da oben sucht, weiß nur, wer davor sitzt. Das Spiel fragt nicht nach
  await k.sag('Mina','Guck mal, was ich hab. Ein Fernrohr. Na gut, ein Ofenrohr mit zwei Gläsern drin.');
  k.lausche(null);k.szene('rohr',{klar:0});k.musik('stille');
  await k.sag('Mina','Ein Auge zu. Mit beiden siehst du alles doppelt.');
  await k.fernrohr(2.6);
  await k.sag('Mina','Das ist der Mond. Und jetzt ein Stück daneben. Der kleine da.');
  await k.gleite('ziel',1,2.6);
  await k.sag('Mina','Den hat Mama mir gezeigt. Sie hat gesagt: Wenn du mich mal nicht findest, guck da hoch. Ich guck auch.');
  await k.sag('','Mina putzt das Glas mit dem Ärmel. Es war gar nicht schmutzig.');
  if(await k.frage('Vermisst du auch jemanden?')){
    k.held.stern=1;await k.sag('Mina','Dann such dir einen Stern aus. Ich guck so lange weg.');
    await k.fernrohr(8,'meiner');await k.warte(2.5);
    await k.sag('Mina','Der gehört jetzt dir. Der ist auch da, wenn Wolken sind.')}
  else{await k.sag('Mina','Dann guck bei meinem mit. Der reicht für zwei.');await k.fernrohr(4,'meiner');await k.warte(1)}
  k.szene('nacht',{oben:1,stern:1});k.musik('oma');await k.warte(1.5);
  await k.sag('','Rost schaut auch nach oben, lange. Dann wedelt er, als hätte jemand gepfiffen.');
  await k.warte(2.5);
  k.szene('treppe');k.musik('weg');
  await k.sag('','Dreihundert Stufen. Mina zieht, Rost schiebt. Oben glüht es.');
  await k.sag('Mina','Motten! Die sammeln verlorene Blicke. Und du leuchtest wie ein Schaufenster.');
  await k.sag('Mina','Dreh den Kopf weg, dann fliegen sie dahin, wo du hinschaust!');
  await k.duell({name:'Motten',musik:'kampf',schritte:[
   ['lenken','Die fliegen dahin, wo du hinschaust! Führ sie zum Licht, dann sind sie weg von dir!',{art:'motten',n:5}],
   ['spuck',2,'Spitz den Mund und puste sie weg!'],
   ['starr',4,'Die Dicken starren dich an. Starr zurück, bis sie abdrehen!'],
   ['parade','Ich seh gar nichts mehr! Schau selbst, woher sie kommen, und dreh dich weg!',{n:5,m:['links','rechts'],tempo:1.5,stumm:1}]
  ]});
  k.p.fort=1;
  await k.sag('','Der Schwarm steigt durch den Schacht nach oben und ist fort. Ein paar Motten bleiben auf der Antenne sitzen.');
  await k.sag('Mina','Noch zehn Stufen. Hast du Angst? Ich hab ein bisschen.');
  const w=await k.frage('Mina wartet.','Ein bisschen schon','Mit dir nicht');
  await k.sag('Mina',w?'Gut. Dann sind wir zu zweit. Zu zweit ist es nur halb so viel.':'Hm. Du bist echt ein komischer Fernseher.');
}},
{t:'Das Auge',async lauf(k){
  k.szene('auge');k.musik('auge');
  await k.sag('Das Auge','DU BIST KLEIN. DU HAST NICHTS. KEINE HÄNDE. KEINE FÜSSE.');
  await k.sag('Das Auge','WAS WILLST DU TUN? MICH ANSCHAUEN?');
  await k.sag('Mina','Ja! Genau das!');
  await k.duell({name:'Das Auge',musik:'auge',schritte:[
   ['boese',2,'ICH HABE ZEHNTAUSEND BLICKE GEFRESSEN.'],
   ['blinzeln','ICH KANN NICHT BLINZELN. DU MUSST.',{n:2,tempo:.85}],
   ['parade','ICH LÜGE. TU IMMER DAS GEGENTEIL.',{n:4,m:['boese','freundlich','links','rechts'],tempo:2.2,gegen:1}],
   ['lesen','Mina: Guck nicht auf das, was es sagt. Guck, wie es guckt!',{n:5,tempo:2.9,z:[
     {z:'gier',w:'boese',lern:'Pupille riesig: Es hat Hunger. Lass es nicht rein!',war:'Pupille riesig heißt: Hunger.'},
     {z:'angst',w:'freundlich',lern:'Pupille winzig, und es zittert. Das ist Angst. Guck lieb, auch wenn es schwerfällt.',war:'Winzig und zittrig heißt: Angst.'},
     {z:'muede',w:'zu',lern:'Der Deckel sackt ab. Es kann nicht mehr. Mach ihm vor, wie es geht.',war:'Deckel unten heißt: Es ist müde.'},
     {z:'suchtL',w:'links',lern:'Es sucht jemanden. Geh dahin, wo es hinschaut.',war:'Es hat gesucht. Geh dahin, wo es hinschaut.'}]}],
   ['lenken','ALLES, WAS DU TUST, TUE ICH AUCH. ABER ANSEHEN WILL ICH SIE.',{art:'auge',n:4}],
   ['antwort','Mina: Es zögert! Da war was, ganz kurz. Ich würd mich trauen.',{a:'boese',b:'freundlich',ra:'SO SEHEN MICH ALLE AN.',rb:'DAS KENNE ICH NICHT. HÖR AUF DAMIT.'}],
   ['spucken','Mina: Spuck ihm ins Auge!',{n:4}],
   ['schein','ICH ... SEHE ... NICHTS MEHR ...',{}],
   ['lesen','Mina: Du bist nicht allein hier oben. Guck, wer da ist!',{n:5,tempo:3.4,los:'Du kennst sie alle. Guck sie an wie damals.',z:[
     {n:'tor',z:'angst',w:'freundlich',war:'Ohren hinten, das war Angst. Weißt du noch?',dank:'Rost hat dreihundert Stufen gekeucht. Jetzt wedelt er.'},
     {n:'tor',z:'schiefL',w:'links',war:'Kopf schief, das hieß: Mach mit!',dank:'Rost bellt. Es klingt wie: Da bist du ja.'},
     {n:'laterne',z:'muede',w:'zu',war:'Klappe halb unten, das hieß: müde.',wer:'Argus 7',dank:'ICH BLINZLE JETZT JEDEN TAG. ZUR SICHERHEIT ZWEIMAL.'},
     {n:'sender',z:'lacht',w:'mund',war:'Zugekniffene Augen, das war echtes Lachen.',wer:'Onkel Funk',dank:'Wir sind live! Und stellt euch vor: Jemand hört zu!'},
     {n:'sender',z:'staunt',w:'staunen',war:'Augen wie Teller, das hieß: staunen.',wer:'Onkel Funk',dank:'Alle Antennen auf den kleinen Fernseher! Gebt ihm euren Blick!'}]}],
   ['starr',5,'WARUM ... SCHAUST DU ... IMMER NOCH ...'],
   ['kraft','DANN BRENNE!',{m:['boese','freundlich','staunen','mund'],lang:1}]
  ]});
  k.p.angst=1;k.p.traene=1;k.p.hp=.35;k.musik('stille');
  await k.sag('Das Auge','Bitte. Es tut weh. Ich kann nicht zumachen. Keiner hat mir gezeigt, wie das geht.');
  await k.sag('Mina','Jetzt liegt es an dir. Ich sag nichts. Ich halt nur deine Antenne.');
  const e=await k.blickwahl('boese','freundlich','Böse: Zerbrich es','Freundlich: Schau es an');
  if(e===2){k.held.ende='blick';k.p.gut=1;k.p.traene=0;await k.sag('','Du guckst nicht böse. Du guckst nicht lieb. Du guckst einfach.');await k.sag('Das Auge','DU WILLST GAR NICHTS VON MIR.');await k.sag('Das Auge','Das hat noch nie jemand nicht gewollt.');await k.sag('Mina','Ich glaub, es will auch mal blinzeln. Mach du zuerst.')}
  else if(e===0){k.held.ende='bruch';k.p.bruch=1;k.p.traene=0;k.fx('aus');await k.warte(1.5);await k.sag('','Ein Riss läuft durch die Linse. Dann noch einer. Zehntausend Blicke wollen gleichzeitig hinaus.');await k.sag('Mina','Mach die Augen zu! Mach sie zu, bis es vorbei ist!')}
  else{k.held.ende='schlaf';k.p.gut=1;k.p.traene=0;await k.sag('Das Auge','Oh. So ist das also.');await k.sag('Das Auge','Zeig mir noch, wie man schläft.');await k.sag('Mina','Mach die Augen zu. Es macht es dir nach.')}
  await k.schlaf(9);
  k.szene('morgen',{bruch:e===0,offen:e===2});k.musik('morgen');
  await k.warte(2.5);
  if(e===2){await k.sag('','Das Auge bleibt offen. Aber es sucht nichts mehr. Es schaut der Sonne zu, wie alle anderen auch.');await k.sag('Oma Edda','Es zählt gar nicht mehr. Es guckt nur.');await k.sag('Mina','Das können wir ihm ja beibringen. Darin sind wir gut.')}
  else if(e===0){await k.sag('','Es regnet Blicke. Sie fallen auf die Dächer, in den Fluss, in offene Fenster. Jeder sucht nach seinem Gesicht.');await k.sag('Oma Edda','Das gibt ein Durcheinander. Bis Weihnachten schauen die Leute noch mit fremden Augen.');await k.sag('Mina','Besser als gar nicht.')}
  else{await k.sag('','Das Auge schläft. Unten in der Stadt gehen die Lampen aus, eine nach der anderen. Dann gehen die Vorhänge auf.');await k.sag('Oma Edda','Es schnarcht. Hört ihr das?');await k.sag('Mina','Morgen früh sag ich ihm Hallo. Einer muss ja.')}
  if(k.held.krall){await k.sag('','Auf der Brücke steht Frau Krall und gibt Leuten ihr Lächeln zurück. Sie irrt sich oft. Keiner beschwert sich.');await k.sag('','Ein ganz kleines hält sie bis zum Schluss fest, eins mit Zahnlücke. Mina setzt es auf. Es passt noch.')}
  if(k.held.fenster>2)await k.sag('','Vier Fenster in der Stadt stehen offen. Aus einem hängt ein Hemd. Aus einem riecht es nach Suppe.');
  if(k.held.bus)await k.sag('','An der Endhaltestelle steht die Neun, leer. Alle sind irgendwo ausgestiegen. Der Fahrer auch.');
  await k.sag('Mina','Und du? Zurück auf die Halde? Oder kommst du mit nach Hause?');
  await k.sag('','Mina schaut dich an. Und du schaust zurück.');
  const mit=await k.frage('Kommst du mit?');k.held.heim=mit?1:0;
  if(mit)await k.sag('','Mina nickt auch. Zweimal, damit es gilt.');else await k.sag('Mina','Dann komm ich eben jeden Abend zu dir. Das war gar keine richtige Frage.');
  k.szene('foto');k.musik('morgen');
  await k.sag('Oma Edda','Halt! Erst ein Foto. Alle hinstellen. Rost, der Auslöser ist kein Knochen.');
  const m=await k.foto(),bild=k.p.foto;
  await k.sag('Mina',{boese:'Du guckst ja böse! Super. Das hängen wir genau so auf.',freundlich:'Du lächelst ja. Das hat gar keiner verlangt.',quatsch:'Was ist das denn für ein Gesicht? Das behalten wir!',ruhig:'Ganz normal geguckt. Das kann auch nicht jeder.'}[m]);
  if(!k.zweite()){
  k.szene('spiegel');k.musik('oma');
  await k.sag('','Bei Oma Edda im Flur hängt ein Spiegel. Mina schiebt den Bollerwagen davor.');
  await k.sag('Mina','Du hast heute alle angeguckt. Rost, Frau Krall, sogar das Auge. Einen hast du ausgelassen.');
  const s=await k.wahl('Wen siehst du da?','Einen alten Fernseher','Einen, der hinguckt');k.p.glanz=1;
  await k.sag('Mina',s===0?'Stimmt. Aber einen, der an ist.':'Den seh ich auch. Schon die ganze Zeit.');
  await k.spiegel();
  }
  k.szene('foto',{foto:bild});k.musik('morgen');
  await k.sag('Mina',mit?'Das Foto kommt an die Wand. Gleich neben die Uhr, die steht.':'Das Foto kleb ich dir hinten drauf. Dann weißt du, wer alles zu dir gehört.');
  // Das Schlussbild richtet sich nach der Antwort: zu Hause auf der Fensterbank oder auf der Halde, mit Besuch
  if(mit){k.szene('heim',{stern:k.held.stern});k.musik('stille');k.fx('an');await k.warte(1.4);
    await k.sag('','Abends stellt Mina dich auf die Fensterbank. Von hier sieht man die Halde, den Schlot und das Auge, das schläft.');
    await k.sag('','Rost liegt vor dem Ofen. Im Traum läuft er noch ein Stück weiter.')}
  else{k.szene('halde',{an:1,ruht:1,stern:k.held.stern,mina:1,rost:1});k.musik('stille');k.fx('an');await k.warte(1.4);
    await k.sag('','Abends liegst du wieder auf Halde 9. Nur ist es jetzt ein Platz mit Aussicht. Und mit Besuch.');
    await k.sag('','Rost ist mitgekommen. Er bewacht jetzt die Halde, sagt er. Er schläft dabei.')}
  // Wer mitten im Kampf mutig war, bekommt abends Besuch, vom letzten, bei dem er sich getraut hat
  {const l=k.held.mut||[],wer=l.filter(x=>BESUCH[x]).at(-1);if(wer){k.p.besuch=wer;await k.sag('',BESUCH[wer]);await k.sag('Mina','Der Besuch ist für dich. Weil du dich getraut hast.')}
   else if(l.length)await k.sag('Mina','Mitten im Kampf hast du das Auge lieb angeguckt. Das erzähl ich allen.')}
  if(k.held.stern){await k.sag('','Über der Halde steht ein kleiner Stern. Du weißt, welcher.');await k.sag('Oma Edda','Wer gegangen ist, passt von da oben weiter auf. Hat meine Mutter immer gesagt.');await k.warte(1.5)}
  await k.sag('Mina','Ich bleib noch ein bisschen bei dir.');
  await k.warte(1.2);k.p.blick=1;
  await k.sag('',mit?'Dann dreht sie sich um. Sie schaut nicht den Fernseher an. Sie schaut dich an.':'Dann schaut sie in die Scheibe. Nicht auf den Fernseher. Auf dich.');
  await k.sag('Mina','Mach es gut. War ja nur ein Lidschlag.');
  k.p.blick=0;await k.warte(1);
  await k.sag('','Später, als alle schlafen, rauscht es in dir. Ganz leise, zwischen zwei Sendern.');
  await k.sag('','Mina? Bist du das? Ich kann euer Licht sehen. Ich bin auf der anderen Seite vom Fluss.');
  if(k.zweite()){await k.sag('Mina','Das ist Mama. Ich hab sie die ganze Zeit gehört. Jeden Abend ein Stück.');await k.sag('','Drüben am Ufer geht ein Licht an. Und gleich darauf noch eins, auf unserer Seite.');
    // Das Ufer: morsen mit dem Lidschlag, dem Boot durch den Nebel leuchten, dann nur noch hinschauen. Hier kann nichts schiefgehen
    k.szene('ufer',{drueben:.6});k.musik('oma');await k.warte(1.2);
    await k.sag('','Mina zieht dich mitten in der Nacht ans Wasser. Rost trägt die Taschenlampe. Sie hat immer noch keine Batterie.');
    await k.sag('Mina','Du bist das einzige Licht, das wir haben. Also musst du antworten.');
    await k.sag('Mina','Zweimal kurz heißt: Ich bin da. Das haben wir früher mit der Nachttischlampe gemacht. Sag es ihr zurück!');
    await k.morsen('kk');
    await k.sag('','Drüben bleibt es einen Atemzug lang dunkel. Dann leuchtet es lang.');
    await k.sag('Mina','Lang heißt: Ich komme. Sag ihr: Wir warten. Das ist auch lang.');
    await k.morsen('l');
    k.gleite('nebel',1,3);await k.sag('','Nebel steigt vom Fluss herauf. Irgendwo darin knarrt ein Ruder.');
    await k.sag('Mina','Sie sieht das Ufer nicht! Leuchte ihr. Halt dein Licht auf das Boot, dann findet sie her.');
    await k.leuchten();
    await k.gleite('nebel',0,2);k.p.boot=null;k.p.da=1;k.p.drueben=.6;
    await k.sag('','Das Boot stößt an den Steg. Eine Frau steigt aus. Ihre Jacke ist orange und passt genau.');
    k.p.nah=1;k.fx('an');
    await k.sag('Mama','Du bist ja reingewachsen.');
    await k.sag('Mina','Nicht ganz. Die Ärmel sind noch zu lang.');
    await k.sag('Mama','Rudern hat mir keiner verboten. Ich wusste bloß nicht, wohin. Bis bei euch ein Licht anging.');
    k.gleite('froh',1,3);await k.auftrag('starr',4,'Nicht blinzeln. Das hier willst du ganz sehen.');
    await k.sag('Mama','Und du bist der, der hingeschaut hat.');
    k.p.zwinker=1;await k.sag('','Sie kneift ein Auge zu. Jetzt weißt du, von wem Mina das hat.');
    await k.fernrohr(1.6,'zurueck');k.p.zwinker=0;await k.warte(.8);
    k.p.nah=0;
    await k.sag('','Rost kennt sie noch. Er tut, als müsste er erst überlegen. Dann wedelt er mit dem ganzen Hund.');
    await k.sag('Mina','Komm. Oma hat Tee. Der ist immer heiß.');
    await k.sag('','Drüben bleibt das Licht an. Falls noch jemand herüber will.')}
  await k.rang();
  await k.abspann();
}}];

/* Die Codes der acht Kapitel. Nur Buchstaben: So bleiben die Tasten groß, und man kann sie auch morsen */
const CODES=['NEU','WUF','KUH','LUX','HIT','TEE','MUT','SEH'];
/* Womit Mina das Einmessen begleitet: Miene und Aufforderung */
/* Zum Beibringen, falls eine Miene nicht gleich klappt */
/* Wer mit „Sofort loslegen“ kommt, erfährt nach Rost, worum es geht */
const FENSTER=[
 {s:'Erstes Fenster. Ein Junge sitzt im Bett, die Decke bis zur Nase. Unter dem Bett ist etwas, sagt er.',
  boese:'Du guckst so böse unters Bett, dass sogar der Staub auszieht. Der Junge kichert und legt sich hin.',
  freundlich:'Er lässt die Decke sinken. Da unten ist nur ein Hausschuh. Der guckt jetzt auch ganz freundlich.',
  staunen:'Du staunst. Er staunt zurück. Dann schaut er selber nach. Es war ein Hausschuh.',
  mund:'Du reißt den Mund auf wie ein Ungeheuer. Er auch. Bei zwei Ungeheuern traut sich keins mehr raus.'},
 {s:'Zweites Fenster. Eine Frau bügelt ein Hemd, das niemand mehr trägt. Sie sieht kurz her und gleich wieder weg.',
  boese:'Sie nickt. Manchmal ist sie auch böse auf ihn. Danach bügelt es sich leichter.',
  freundlich:'Sie stellt das Bügeleisen hin. Dann hängt sie das Hemd ans Fenster, damit du es auch siehst.',
  staunen:'Ja, sagt sie, er war wirklich so groß. Sie hält die Ärmel hoch und lacht ein bisschen.',
  mund:'Als wolltest du singen. Sie summt die ersten Takte. Das Hemd schaukelt mit.'},
 {s:'Drittes Fenster. Zwei Brüder essen Suppe. Seit elf Jahren reden sie nicht. Warum, weiß keiner mehr.',
  boese:'Beide zeigen auf dich: Guckt der uns etwa böse an? So einig waren sie sich seit elf Jahren nicht.',
  freundlich:'Der eine schiebt das Salz rüber. Der andere sagt danke. Dann erschrecken sie beide.',
  staunen:'Sie gucken sich an, um zu sehen, was es da zu staunen gibt. Na ja. Sie sind alt geworden. Beide.',
  mund:'Der eine macht dich nach und verschluckt sich. Der andere klopft ihm auf den Rücken. Länger als nötig.'},
 {s:'Letztes Fenster. Dahinter ist es dunkel. Mina bleibt stehen. Hier haben wir mal gewohnt, sagt sie.',
  boese:'Du guckst die Scheibe böse an. Mina auch. Das tut gut. Danach ist es nur noch ein Fenster.',
  freundlich:'Du lächelst in die dunkle Scheibe. Sie lächelt zurück. Mina sieht es und sagt eine Weile nichts.',
  staunen:'Im Glas spiegelt sich die ganze Stadt. Von hier aus hat Mina sie noch nie gesehen.',
  mund:'Du hauchst die Scheibe an. Mina malt zwei Punkte und einen Strich hinein. Jetzt wohnt wieder wer da.'}];
const ANFANG=async(k,kennt)=>{k.szene('halde',{an:1,mina:1});k.musik('titel');
  for(const s of['Weißt du, hier schaut keiner mehr keinen an. Seit die Iris AG die Lampen aufgehängt hat.','Siehst du das Auge auf dem Schlot? Das saugt die Blicke ein. Damit heizen die.','Meine Oma guckt durch mich durch wie durch ein Fenster. Ich will, dass sie mich wieder sieht.','Du bist der Einzige, der noch schauen kann. Also kommst du mit.'].slice(0,kennt?4:3))await k.sag('Mina',s);
  if(!kennt)await k.gedanke(['ich','mina','iris'],'iris',
   ['Wer ist Mina?','Neun Jahre alt, orange Jacke, Taschenlampe ohne Batterie. Sie redet viel, weil sonst keiner mit ihr redet.'],
   ['Was will das Auge?','Blicke brennen lange und sauber, steht auf den Plakaten. Woher sie kommen, steht nicht da.'])};
const TIPPS={
 boese:['Zieh die Augenbrauen runter und zusammen, als ob dich die Sonne blendet.','Kneif die Augen ein bisschen zu und press die Lippen zusammen.','Stell dir vor, jemand klaut dir gerade dein Eis.'],
 freundlich:['Zieh beide Mundwinkel hoch. Zähne zeigen ist erlaubt.','Sag mal ganz lang „Spaghettiii“.'],
 staunen:['Zieh die Augenbrauen hoch, bis die Stirn Falten kriegt.','Mach ein Gesicht wie bei einer riesigen Überraschung.'],
 mund:['Lass den Unterkiefer fallen, wie beim Zahnarzt.','Sag ganz lang „Aaah“.'],
 spuck:['Mach einen Kussmund.','Tu so, als pustest du eine Kerze aus.'],
 zu:['Mach die Augen richtig zu, bis es klingelt.','Geht nur ein Auge? Dann nimm nur das eine.']};
const PROBE=[
 ['ruhig','Guck ganz normal. Einfach nur schauen.'],
 ['zu','Augen zu, bis es klingelt.'],
 ['boese','Jetzt böse. So, wie es dir leichtfällt.'],
 ['freundlich','Und jetzt freundlich.'],
 ['staunen','Brauen hoch! Als käme ein Wal den Fluss rauf.'],
 ['mund','Mund auf!'],
 ['spuck','Mund spitz, als würdest du spucken!'],
 ['links','Guck ganz normal und dreh den Kopf nach links.'],
 ['rechts','Und nach rechts, wieder ohne Miene.']];

/* Röhren: Verstärkungen, von denen man nach jeder Runde eine wählt */
const ROEHREN={
 glas:['Panzerglas','Treffer tun nur halb so weh.'],zeit:['Zeitlupe','Alles kommt langsamer.'],gold:['Goldröhre','Viel mehr goldene Angriffe.'],weit:['Weitwinkel','Perfekt wird leichter.'],
 leben:['Ersatzröhre','Einmal wieder aufstehen.'],riesen:['Riesenspucke','Trifft immer, zählt doppelt.'],blind:['Blindflug','Ohne Text, aber Punkte mal 1,5.'],turbo:['Turbo','Schneller, aber Punkte mal 1,5.']};
/* Falsche Programme. art: halten, still (durchhalten), folge (im richtigen Moment) */
const KANAELE={
 wetter:{nr:7,t:'Das Wetter mit Rost',s:'Heute bewölkt. Puste die Wolken weg!',w:'spuck',tun:'Pusten!',art:'halten',sek:1.1,d:'wolke'},
 kochen:{nr:12,t:'Krall kocht',s:'Mund auf für den Kloß! Aber nicht für den Stempel.',art:'folge',folge:['mund','mund','!mund'],misch:1,T:1.35,d:'muetze'},
 huhn:{nr:3,t:'Natur hautnah',s:'Das Huhn starrt. Starr zurück!',w:'starr',tun:'Nicht blinzeln!',art:'still',sek:4,d:'ei'},
 shop:{nr:99,t:'Glotzshop',s:'Ein gebrauchtes Gebiss! Tu begeistert!',w:'staunen',tun:'Brauen hoch! Wahnsinn!',art:'halten',sek:1.4,d:'preis'},
 news:{nr:1,t:'Nachrichten mit Onkel Funk',s:'Sein Bart rutscht. Bleib ernst!',w:'ruhig',tun:'Keine Miene verziehen!',art:'still',sek:4,d:'bart'},
 fit:{nr:24,t:'Fit mit Edda',s:'Und links! Und rechts! Mitmachen!',art:'folge',folge:['links','rechts','links','rechts'],T:1.05,d:'band'},
 grusel:{nr:13,t:'Schloss Schauder',s:'Gleich kommt was. Augen zu, wenn die Tür aufgeht!',art:'folge',folge:['zu'],T:2.6,d:'schleife'},
 werbung:{nr:5,t:'Werbung',s:'Guck sie böse weg!',w:'boese',tun:'Böse gucken: überspringen',art:'halten',sek:1.6,d:'dose'},
 liebe:{nr:18,t:'Biss der Liebe',s:'Er will dich küssen! Dreh den Kopf weg!',art:'folge',folge:['weg'],T:2.4,d:'kuss'},
 auge:{nr:0,t:'...',s:'ICH SEHE DICH. Schnell, stell dich aus!',w:'zu',tun:'Augen zu, tu wie aus!',art:'halten',sek:1.5}};
/* Was der Gegner zu dem sagt, was an ihm klebt */
const KLEBT={wolke:'Warum regnet es nur bei mir?',muetze:'Bin ich jetzt der Nachtisch?',ei:'Ist das Frühstück oder ein Hut?',preis:'9,99? Ich war mal zehn wert!',bart:'Steht mir. Leider.',band:'Ich hatte ein Attest!',schleife:'Mach das weg. Nein. Lass es.',dose:'Ich bin kein Getränkehalter!',kuss:'Wer war das?'};
const PLEITE={wetter:'Alles nass!',huhn:'Huhn gewinnt!',kochen:'Schmeckt nach Amt!',shop:'Gebiss beleidigt!',news:'Bart ab!',fit:'Muskelkater!',grusel:'Buh!',werbung:'Abo abgeschlossen!',liebe:'Schmatz!',auge:'Gesehen!'};
/* Was Mina einem am Ende mitgibt */
const MITNEHMEN=['Dein Gesicht sehen alle. Außer dir.','Böse gucken kostet Kraft. Manche machen das den ganzen Tag umsonst.','Du hast gerade einen Bildschirm angelächelt. Der Mensch an der Kasse wär auch noch dran.','Wen hast du heute länger als drei Sekunden angeguckt? Handy zählt nicht.','Keine Arme, keine Beine, trotzdem mitgemacht. Und was ist deine Ausrede?','Starren ist unhöflich. Weggucken auch. Blöd, oder?','Oma sagt, Falten sind gespeicherte Lacher. Du hast noch Platz.','Rost guckt gar nicht böse. Der sieht nur so aus. Kennst du auch so wen?','Wenn zwei sich angucken: Wer fängt eigentlich an?','Vor lauter Blinzeln verpasst du jeden Tag eine Menge. War was?','Ein Spiegel lügt nie. Er fragt aber auch nie nach.','Geh mal raus und guck wen an. Ist wie hier, nur mit besserer Grafik.'];
const BESUCH={bruecke:'Unten am Weg steht Frau Krall. Den Stempel hat sie zu Hause gelassen.',laterne:'Unten am Weg steht Argus 7. Er hat die Augen zu. Vor euch traut er sich das.',sender:'Unten am Weg steht Onkel Funk. Er hat seinen Text vergessen und lacht trotzdem.'};
const ERFOLGE={
 lach:['Erwischt','Gelacht, obwohl es keiner verlangt hat'], wimper:['Ohne Wimpernzucken','Argus 7 ohne Treffer besiegt'],poker:['Pokerface','Onkel Funk ohne Treffer besiegt'],kombo:['Dreifacher Blick','Verstärker x3 gezündet'],spuck:['Ins Auge','Dem großen Auge ins Auge gespuckt'],
 rangs:['Klarer Blick','Ein Duell mit Rang S beendet'],alles:['Weitblick','In allen sieben Duellen Rang S'],enden:['Drei Blickwinkel','Alle drei Enden gesehen'],seele:['Gute Seele','Frau Krall ein Lächeln geschenkt'],dauer:['Dauerglotzer','10 000 Punkte im Dauerglotzen'],roehre:['Röhrensammler','Vier Röhren in einem Lauf'],tag:['Stammglotzer','Ein Tagesglotzen ganz geschafft'],zwei:['Blickkontakt','Ein Duell zu zweit gespielt'],kuh:['Muh','Die Kuh wirklich gesehen'],zapp:['Zapper','Alle zehn falschen Kanäle gesehen']};
