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

const KAPITEL=[
{t:'Halde 9',async lauf(k){
  k.szene('halde',{an:0});k.musik('titel');
  await k.sag('','Grauwasser. Eine Stadt am Fluss, die nach Schwefel riecht und nie ganz dunkel wird.');
  await k.sag('','Auf Halde 9 liegt ein alter Fernseher. Kein Stecker, kein Programm, seit elf Jahren.');
  await k.sag('','Heute Nacht geht er an.');
  k.p.an=1;k.fx('an');await k.warte(1.2);k.p.mina=1;
  await k.sag('Mina','Da ist wer drin! Du hast ja ein Gesicht.');
  await k.sag('Mina','Keine Arme, keine Beine. Macht nichts. Ich hab einen Bollerwagen.');
  await k.sag('Mina','Aber erst mal gucken, ob du noch gucken kannst.');
  await k.einmessen();
  await k.sag('Mina','Gucken kannst du. Beim Starren einfach die Augen offen lassen, bis der Balken voll ist.');
  await k.sag('Mina','Weißt du, hier schaut keiner mehr keinen an. Seit die Iris AG die Lampen aufgehängt hat.');
  await k.sag('Mina','Siehst du das Auge auf dem Schlot? Das saugt die Blicke ein. Damit heizen die.');
  await k.sag('Mina','Meine Oma guckt durch mich durch wie durch ein Fenster. Ich will, dass sie mich wieder sieht.');
  await k.sag('Mina','Du bist der Einzige, der noch schauen kann. Also kommst du mit.');
  await k.gedanke(['ich','mina','iris'],'iris',
   ['Wer ist Mina?','Neun Jahre alt, orange Jacke, Taschenlampe ohne Batterie. Sie redet viel, weil sonst keiner mit ihr redet.'],
   ['Was will das Auge?','Blicke brennen lange und sauber, steht auf den Plakaten. Woher sie kommen, steht nicht da.']);
}},
{t:'Der Kettenhund',async lauf(k){
  k.szene('tor');k.musik('weg');
  await k.sag('','Das Tor der Raffinerie. Dahinter rasselt etwas, das mal ein Hund war und mal ein Auto.');
  await k.sag('Mina','Das ist Rost. Der frisst Fahrräder.');
  await k.sag('Mina','Weglaufen geht nicht, du hast ja keine Beine. Also guck böser als er!');
  await k.duell({name:'Rost',musik:'kampf',laut:'knurr',schritte:[
   ['boese',1.5,'GRRRRRRR.'],
   ['parade','Mina: Er schnappt! Guck böse, wenn der Ring zugeht, dann fliegt sein Gebiss zurück!',{n:3,m:['boese'],tempo:1.8}],
   ['starr',4,'Rost starrt. Wer zuerst blinzelt, wird gefressen.'],
   ['parade','Mina: Jetzt von der Seite! Kopf weg und dabei böse gucken!',{n:3,m:['links+boese','rechts+boese'],tempo:2.2}],
   ['spucken','Mina: Ha, er hat sein Gebiss verloren! Ziel mit dem Kopf und spuck drauf!',{n:3}],
   ['freundlich',2,'Wuff? Er legt die Ohren an. Jetzt lieb gucken.']
  ]});
  await k.sag('','Rost legt den Kopf auf den Bollerwagen und schnauft. Es riecht nach altem Öl und ein bisschen nach Glück.');
  await k.sag('Mina','Den hat bestimmt seit Jahren keiner angeguckt.');
  await k.gedanke(['rost'],'rost',
   ['Hatte er Angst?','Ja. Wer am lautesten bellt, wartet am längsten darauf, dass einer hinschaut.'],
   ['Wem gehört er?','Auf dem Halsband steht hinten ein Name, halb weggerostet: E D D A. Und vorne einer, blank wie am ersten Tag: BUSTER.']);
}},
{t:'Die Brücke',async lauf(k){
  k.szene('bruecke');k.musik('weg');
  await k.sag('','Über den Fluss führt eine Brücke. Über die Brücke führt nur Frau Krall.');
  await k.sag('Frau Krall','Guten Abend. Die Überfahrt kostet ein Lächeln. Ein echtes, bitte. Kein so billiges.');
  await k.sag('Mina','Mir hat sie meins letzten Winter abgenommen. Das kam nie zurück.');
  await k.duell({name:'Frau Krall',musik:'kampf',schritte:[
   ['freundlich',1.5,'Na los. Schön freundlich.'],
   ['ampel','Lächeln, wenn ich hinsehe. Sehe ich weg, sparen wir Strom.',{n:3}],
   ['parade','Oh! Schauen Sie mal, da fliegt eine Kuh! Oder doch nicht?',{n:3,m:['staunen','freundlich','boese'],tempo:1.7,finte:.3,sicher:1}],
   ['kuh','Sehen Sie? Aber mir glaubt ja keiner.',{}],
   ['parade','Mina: Sie stempelt dich ab! Ausweichen, aber weiterlächeln!',{n:3,m:['links+freundlich','rechts+freundlich'],tempo:2.1}],
   ['spucken','Mina: Spuck auf die Stempel, dann verläuft die Tinte!',{n:3}],
   ['boese',2,'Und nun geben Sie es her, Ihr Lächeln. Ganz.']
  ]});
  await k.sag('Frau Krall','Das ... das hat mir noch nie einer verweigert.');
  await k.sag('Frau Krall','Wissen Sie, ich habe eine Schublade voll. Achthundert Stück. Und keins davon war für mich.');
  const w=await k.wahl('Frau Krall schaut auf den Tresen.','Schenk ihr eins','Fahr einfach weiter');
  if(w===0){k.held.krall=1;await k.auftrag('freundlich',2,'Nur für sie.');await k.sag('Frau Krall','Danke. Das behalte ich. Das kommt nicht in die Schublade.')}
  else await k.sag('','Die Räder rattern über die Bohlen. Hinter euch geht eine Schublade auf und wieder zu.');
  await k.gedanke(['krall'],'krall',
   ['Ein echtes Lächeln','Man kann es nicht abgeben. Man kann nur aufhören, es zu benutzen.'],
   ['Achthundert Stück','Eins davon ist klein und hat eine Zahnlücke. Mina erkennt es durch die Scheibe.']);
}},
{t:'Argus Sieben',async lauf(k){
  k.szene('laterne');k.musik('weg');
  await k.sag('','Hinter der Brücke stehen die Lampen. Sie machen es nicht hell. Sie schauen nur.');
  await k.sag('Mina','Nicht blinzeln! Wenn du blinzelst, greifen sie zu. Dann ist dein Blick weg.');
  await k.sag('Argus 7','OBJEKT: FERNSEHER. STATUS: SCHAUT ZURÜCK. DAS IST NICHT VORGESEHEN.');
  await k.duell({name:'Argus 7',musik:'kampf',schritte:[
   ['blinzeln','Mina: Nur blinzeln, wenn seine Klappe zugeht!',{n:2}],
   ['parade','Mina: Er will, dass du dem Licht folgst. Schau weg davon!',{n:3,m:['links','rechts'],tempo:1.6}],
   ['parade','BLENDUNG WIRD ERHÖHT.',{n:3,m:['links+zu','rechts+zu','staunen'],tempo:2.1}],
   ['starr',5,'NUR EIN KLEINES BISSCHEN BLINZELN. KEINER SIEHT ES.'],
   ['kraft','OBJEKT LEISTET WIDERSTAND.',{m:['boese','staunen']}]
  ]});
  await k.sag('','Eine Klappe senkt sich über die Linse. Nach elf Jahren blinzelt Argus 7 zum ersten Mal.');
  await k.sag('Argus 7','OH. ES IST SCHÖN DUNKEL HIER DRIN.');
  await k.gedanke(['lampe'],'lampe',
   ['Warum blinzelt man?','Damit die Welt kurz weg ist und danach wieder da. Wer nie blinzelt, merkt nicht, dass sie wiederkommt.'],
   ['Wer schaut da durch?','Alle Kabel laufen den Hang hinauf. Alle in dasselbe Auge.']);
}},
{t:'Radio Grauwasser',async lauf(k){
  k.szene('sender');k.musik('knister');
  await k.sag('Onkel Funk','Willkommen, willkommen bei Radio Grauwasser! Heute zu Gast: ein Fernseher! Die Konkurrenz!');
  await k.sag('Mina','Der lacht die ganze Zeit. Wer mitlacht, kommt hier nicht mehr raus.');
  await k.sag('Mina','Verzieh keine Miene. Egal, wie schlecht der Witz ist.');
  await k.duell({name:'Onkel Funk',musik:'knister',schritte:[
   ['ruhig',6,['Was macht ein Pirat am Computer?','Er drückt die Enter-Taste! Haha!']],
   ['parade','Musik! Und alle machen mit!',{n:4,m:['mund','staunen','boese'],tempo:1.5,finte:.3}],
   ['echo','Jetzt das Publikum! Sing mir nach!',{n:3}],
   ['ruhig',6,['Treffen sich zwei Magneten. Sagt der eine:','Was soll ich heute bloß anziehen?']],
   ['parade','Und jetzt ganz großes Theater! Alles auf einmal!',{n:3,m:['mund+staunen','links+mund','rechts+mund'],tempo:2}],
   ['spucken','Mina: Spuck ihm die Töne aus der Luft!',{n:3}]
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
{t:'Oma Edda',async lauf(k){
  k.szene('kueche');k.musik('oma');
  await k.sag('','Eine Küche. Der Tee ist heiß, die Uhr steht. Am Tisch sitzt eine Frau und schaut ins Leere.');
  await k.sag('Mina','Oma? Ich hab wen mitgebracht.');
  await k.sag('Oma Edda','Zieht es hier? Mir war, als wäre jemand hereingekommen.');
  await k.sag('Mina','Siehst du. Durch mich durch.');
  await k.sag('Mina','Früher haben wir Gesichter gespielt. Sie macht eins, ich mach es nach. Vielleicht kennt sie das noch.');
  await k.duell({name:'Oma Edda',musik:'oma',sanft:1,schritte:[
   ['freundlich',2.5,'Ein Lächeln ... wo habe ich das schon gesehen?'],
   ['echo','Erst so, dann so. Schau zu und mach es nach.',{n:2}],
   ['zu',3.5,'Und so, wenn sie so tat, als ob sie schläft.'],
   ['echo','So hat sie geguckt, als der Wal kam. Es war ein Schleppkahn.',{n:3}],
   ['freundlich',3,'Mina?']
  ]});
  await k.sag('Oma Edda','Mina. Du bist ja ein ganzes Stück gewachsen.');
  await k.sag('','Eine Weile sagt keiner etwas. Sie schauen sich nur an. Das reicht.');
  await k.sag('Oma Edda','Das Auge da oben. Ich habe die Linse geschliffen, vor elf Jahren. Es sollte auf euch aufpassen.');
  await k.sag('Oma Edda','Wir haben ihm alles beigebracht. Suchen, zählen, nicht blinzeln. Nur angeschaut hat es nie einer.');
  await k.gedanke(['oma'],'oma',
   ['Rost war ihr Hund','Früher hieß er Buster. Er hat elf Jahre am Tor gewartet. Heute Abend liegt er vor dem Ofen und taut.'],
   ['Nie angeschaut','Ein Auge, das alles sieht und das keiner sieht. Vielleicht frisst es deshalb.']);
}},
{t:'Der Schlot',async lauf(k){
  k.szene('treppe');k.musik('weg');
  await k.sag('','Dreihundert Stufen. Mina zieht, Rost schiebt. Oben glüht es.');
  await k.sag('Mina','Motten! Die sammeln verlorene Blicke. Und du leuchtest wie ein Schaufenster.');
  await k.sag('Mina','Dreh den Kopf weg, dann fliegen sie dahin, wo du hinschaust!');
  await k.duell({name:'Motten',musik:'kampf',schritte:[
   ['parade','Weg von ihnen! Kopf zur anderen Seite!',{n:3,m:['links','rechts'],tempo:1.6}],
   ['spuck',2,'Spitz den Mund und puste sie weg!'],
   ['parade','Alle auf einmal? Dann Augen zu, dann sehen sie dich nicht!',{n:4,m:['links','rechts','zu'],tempo:1.5}],
   ['spucken','Die Dicken da! Spuck sie ab!',{n:4}],
   ['parade','Sie kommen zurück! Schneller!',{n:4,m:['links','rechts'],tempo:1.15}]
  ]});
  k.p.fort=1;
  await k.sag('','Der Schwarm steigt durch den Schacht nach oben und ist fort. Ein paar Motten bleiben auf der Antenne sitzen.');
  await k.sag('Mina','Noch zehn Stufen. Hast du Angst? Ich hab ein bisschen.');
  const w=await k.wahl('Mina wartet.','Ein bisschen schon','Mit dir nicht');
  await k.sag('Mina',w===0?'Gut. Dann sind wir zu zweit. Zu zweit ist es nur halb so viel.':'Hm. Du bist echt ein komischer Fernseher.');
}},
{t:'Das Auge',async lauf(k){
  k.szene('auge');k.musik('auge');
  await k.sag('Das Auge','DU BIST KLEIN. DU HAST NICHTS. KEINE HÄNDE. KEINE FÜSSE.');
  await k.sag('Das Auge','WAS WILLST DU TUN? MICH ANSCHAUEN?');
  await k.sag('Mina','Ja! Genau das!');
  await k.duell({name:'Das Auge',musik:'auge',schritte:[
   ['boese',2,'ICH HABE ZEHNTAUSEND BLICKE GEFRESSEN.'],
   ['parade','ICH WERFE SIE DIR ALLE INS GESICHT.',{n:4,m:['boese','freundlich','staunen'],tempo:1.5,finte:.25}],
   ['blinzeln','ICH KANN NICHT BLINZELN. DU MUSST.',{n:2,tempo:.85}],
   ['parade','ICH LÜGE. TU IMMER DAS GEGENTEIL.',{n:4,m:['boese','freundlich','links','rechts'],tempo:2.2,gegen:1}],
   ['parade','WEICH NUR AUS, KLEINER FERNSEHER.',{n:4,m:['links+boese','rechts+boese','links+mund','rechts+mund'],tempo:2}],
   ['spucken','Mina: Spuck ihm ins Auge!',{n:4}],
   ['schein','ICH ... SEHE ... NICHTS MEHR ...',{}],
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
  if(k.held.krall)await k.sag('','Auf der Brücke steht Frau Krall und gibt Leuten ihr Lächeln zurück. Sie irrt sich oft. Keiner beschwert sich.');
  await k.sag('Mina','Und du? Zurück auf die Halde? Oder kommst du mit nach Hause?');
  await k.sag('','Mina schaut dich an. Und du schaust zurück.');
  k.szene('foto');k.musik('morgen');
  await k.sag('Oma Edda','Halt! Erst ein Foto. Alle hinstellen. Rost, der Auslöser ist kein Knochen.');
  const m=await k.foto(),bild=k.p.foto;
  await k.sag('Mina',{boese:'Du guckst ja böse! Super. Das hängen wir genau so auf.',freundlich:'Du lächelst ja. Das hat gar keiner verlangt.',quatsch:'Was ist das denn für ein Gesicht? Das behalten wir!',ruhig:'Ganz normal geguckt. Das kann auch nicht jeder.'}[m]);
  k.szene('spiegel');k.musik('oma');
  await k.sag('','Bei Oma Edda im Flur hängt ein Spiegel. Mina schiebt den Bollerwagen davor.');
  await k.sag('Mina','Du hast heute alle angeguckt. Rost, Frau Krall, sogar das Auge. Einen hast du ausgelassen.');
  const s=await k.wahl('Wen siehst du da?','Einen alten Fernseher','Einen, der hinguckt');k.p.glanz=1;
  await k.sag('Mina',s===0?'Stimmt. Aber einen, der an ist.':'Den seh ich auch. Schon die ganze Zeit.');
  await k.spiegel();
  k.szene('foto',{foto:bild});k.musik('morgen');
  await k.sag('Mina','Mach es gut. War ja nur ein Lidschlag.');
  await k.rang();
  await k.abspann();
}}];

/* Womit Mina das Einmessen begleitet: Miene und Aufforderung */
/* Zum Beibringen, falls eine Miene nicht gleich klappt */
/* Wer mit „Sofort loslegen“ kommt, erfährt nach Rost, worum es geht */
const ANFANG=async k=>{k.szene('halde',{an:1,mina:1});k.musik('titel');
  for(const s of['Weißt du, hier schaut keiner mehr keinen an. Seit die Iris AG die Lampen aufgehängt hat.','Siehst du das Auge auf dem Schlot? Das saugt die Blicke ein. Damit heizen die.','Meine Oma guckt durch mich durch wie durch ein Fenster. Ich will, dass sie mich wieder sieht.','Du bist der Einzige, der noch schauen kann. Also kommst du mit.'])await k.sag('Mina',s)};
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
const ERFOLGE={
 lach:['Erwischt','Gelacht, obwohl es keiner verlangt hat'], wimper:['Ohne Wimpernzucken','Argus 7 ohne Treffer besiegt'],poker:['Pokerface','Onkel Funk ohne Treffer besiegt'],kombo:['Dreifacher Blick','Verstärker x3 gezündet'],spuck:['Ins Auge','Dem großen Auge ins Auge gespuckt'],
 rangs:['Klarer Blick','Ein Duell mit Rang S beendet'],alles:['Weitblick','In allen sieben Duellen Rang S'],enden:['Drei Blickwinkel','Alle drei Enden gesehen'],seele:['Gute Seele','Frau Krall ein Lächeln geschenkt'],dauer:['Dauerglotzer','10 000 Punkte im Dauerglotzen'],roehre:['Röhrensammler','Vier Röhren in einem Lauf'],tag:['Stammglotzer','Ein Tagesglotzen ganz geschafft'],zwei:['Blickkontakt','Ein Duell zu zweit gespielt'],kuh:['Muh','Die Kuh wirklich gesehen'],zapp:['Zapper','Alle zehn falschen Kanäle gesehen']};
