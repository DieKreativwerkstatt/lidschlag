#!/bin/bash
# Nach jeder gewollten Änderung: Fassung für installierte Handys hochzählen und Prüfsummen neu schreiben
set -e
python3 - <<'P'
import re,json,hashlib,os
for ort,kopf in(('.','lidschlag'),('volle-roehre','lidschlag6')):
    X={'.nojekyll','sw.js','README.md','.gitignore'}
    f=sorted(os.path.relpath(os.path.join(d,x),ort)for d,_,xs in os.walk(ort)if not re.match(r'\./(\.git|pruefung|lizenzen|_seite|medien|volle-roehre)',d)for x in xs if x not in X)
    h=hashlib.sha1(b''.join(open(os.path.join(ort,x),'rb').read()for x in f)).hexdigest()[:8]
    n=os.path.join(ort,'sw.js');w=open(n).read()
    g=hashlib.sha1(b''.join(open(os.path.join(ort,x),'rb').read()for x in f if x.startswith('gesicht/'))).hexdigest()[:8];w=re.sub(kopf+r'-modell-[0-9a-f]{8}',kopf+'-modell-'+g,w);w=re.sub(kopf+r'-[0-9a-f]{8}',kopf+'-'+h,w,count=1);open(n,'w').write(re.sub(r'D=\[.*?\];',lambda m:'D='+json.dumps(['./']+f)+';',w,count=1))
P
python3 pruefung/pruefen.py neu; python3 pruefung/pruefen.py
# Trailer und Bilder in medien/ gehören zur Versionsnummer. Nach dem Erneuern dort stand.txt anpassen
while read -r ort v; do grep -q "Version $v," "$ort/index.html" || echo "WARNUNG: Trailer und Bilder in medien/ sind noch von Version $v, im Spiel ($ort) steht eine andere"; done < medien/stand.txt
