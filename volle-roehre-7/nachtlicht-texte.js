/* Übersetzungen für das Nachtlicht. Reihenfolge: Deutsch, dann en, fr, nl, pl, ro, it, es, pt */
for(const[d,...u]of[
["Nachtlicht: {0}","Night light: {0}","Veilleuse : {0}","Nachtlampje: {0}","Lampka nocna: {0}","Lampă de veghe: {0}","Luce notturna: {0}","Luz de noche: {0}","Luz de presença: {0}"],
["Automatisch","Automatic","Automatique","Automatisch","Automatycznie","Automat","Automatica","Automática","Automática"],
["Immer an","Always on","Toujours allumée","Altijd aan","Zawsze włączona","Mereu aprinsă","Sempre accesa","Siempre encendida","Sempre ligada"],
["Aus","Off","Éteinte","Uit","Wyłączona","Stinsă","Spenta","Apagada","Desligada"],
["Mina: „Mach uns ein Licht an, ich seh dich kaum.“","Mina: “Turn a light on for us, I can hardly see you.”","Mina : « Allume-nous une lumière, je te vois à peine. »","Mina: “Doe een lichtje voor ons aan, ik zie je haast niet.”","Mina: „Zapal nam światło, ledwo cię widzę.”","Mina: „Aprinde-ne o lumină, abia te văd.”","Mina: «Accendici una luce, ti vedo appena.»","Mina: «Enciéndenos una luz, apenas te veo.»","Mina: «Acende-nos uma luz, mal te vejo.»"],
["Mina: „Macht uns ein Licht an, ich seh euch kaum.“","Mina: “Turn a light on for us, I can hardly see you all.”","Mina : « Allumez-nous une lumière, je vous vois à peine. »","Mina: “Doen jullie een lichtje aan? Ik zie jullie haast niet.”","Mina: „Zapalcie nam światło, ledwo was widzę.”","Mina: „Aprindeți-ne o lumină, abia vă văd.”","Mina: «Accendeteci una luce, vi vedo appena.»","Mina: «Encendednos una luz, apenas os veo.»","Mina: «Acendam-nos uma luz, mal vos vejo.»"]
])["en","fr","nl","pl","ro","it","es","pt"].forEach((l,i)=>{TEXTE[l][d]??=u[i]});
