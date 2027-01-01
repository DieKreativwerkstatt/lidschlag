#!/bin/bash
# Nach jeder gewollten Änderung: Fassung für installierte Handys hochzählen und Prüfsummen neu schreiben
set -e
# Echtheitsprüfung für Volle Röhre: Prüfsummen in echt.js und an jedes Skript. ?v= sorgt dafür, dass nie alte und neue Dateien gemischt werden
python3 - <<'P'
import re,json,hashlib,os,base64
for o in('volle-roehre/','volle-roehre-7/'):
    s=lambda f:'sha256-'+base64.b64encode(hashlib.sha256(open(o+f,'rb').read()).digest()).decode()
    open(o+'echt.js','w').write('/* Prüfsummen der Gesichtserkennung und des Orchesters, geschrieben von pruefung/neu.sh */\nconst ECHT='+json.dumps({d+f:s(d+f)for d in('gesicht/','ton/')for f in sorted(os.listdir(o+d))},indent=0)+';\n')
    for seite in('index.html','koop.html','sofa.html'):
        if not os.path.exists(o+seite):continue
        t=open(o+seite,encoding='utf-8').read()
        t=re.sub(r'<script src="([\w-]+\.js)[^>]*></script>',lambda m:f'<script src="{m[1]}?v={hashlib.sha256(open(o+m[1],"rb").read()).hexdigest()[:8]}" integrity="{s(m[1])}"></script>',t)
        open(o+seite,'w',encoding='utf-8').write(t)
if os.path.exists('artbook/index.html'):
    o='artbook/'
    for seite in('index.html','hinweise.html'):
        if not os.path.exists(o+seite):continue
        t=open(o+seite,encoding='utf-8').read()
        t=re.sub(r'<script src="([\w-]+\.js)[^>]*></script>',lambda m:f'<script src="{m[1]}?v={hashlib.sha256(open(o+m[1],"rb").read()).hexdigest()[:8]}" integrity="{s(m[1])}"></script>',t)
        t=re.sub(r'(<link rel="stylesheet" href=")(\w+\.css)[^>]*>',lambda m:f'{m[1]}{m[2]}?v={hashlib.sha256(open(o+m[2],"rb").read()).hexdigest()[:8]}" integrity="{s(m[2])}">',t)
        open(o+seite,'w',encoding='utf-8').write(t)
P
python3 - <<'P'
import re,json,hashlib,os
for ort,kopf in(('.','lidschlag'),('volle-roehre','lidschlag6'),('volle-roehre-7','lidschlag7')):
    X={'.nojekyll','sw.js','README.md','.gitignore','CLAUDE.md'}
    f=sorted(os.path.relpath(os.path.join(d,x),ort)for d,_,xs in os.walk(ort)if not re.match(r'\./(\.git|\.claude|pruefung|lizenzen|_seite|medien|volle-roehre|artbook|offline)',d)for x in xs if x not in X)
    h=hashlib.sha1(b''.join(open(os.path.join(ort,x),'rb').read()for x in f)).hexdigest()[:8]
    n=os.path.join(ort,'sw.js');w=open(n).read()
    g=hashlib.sha1(b''.join(open(os.path.join(ort,x),'rb').read()for x in f if x.startswith('gesicht/'))).hexdigest()[:8];w=re.sub(kopf+r'-modell-[0-9a-f]{8}',kopf+'-modell-'+g,w);t=hashlib.sha1(b''.join(open(os.path.join(ort,x),'rb').read()for x in f if x.startswith('ton/'))).hexdigest()[:8];w=re.sub(kopf+r'-ton-[0-9a-f]{8}',kopf+'-ton-'+t,w);w=re.sub(kopf+r'-[0-9a-f]{8}',kopf+'-'+h,w,count=1);w=re.sub(r'(?m)^const P=\{.*?\};',lambda m:'const P='+json.dumps({x:hashlib.sha256(open(os.path.join(ort,x),'rb').read()).hexdigest()for x in f})+';',w,count=1);open(n,'w').write(re.sub(r'D=\[.*?\];',lambda m:'D='+json.dumps(['./']+f)+';',w,count=1))
P
python3 pruefung/pruefen.py neu; python3 pruefung/pruefen.py
# Trailer und Bilder in medien/ gehören zur Versionsnummer. Nach dem Erneuern dort stand.txt anpassen
while read -r ort v; do grep -q "Version $v," "$ort/index.html" || echo "WARNUNG: Trailer und Bilder in medien/ sind noch von Version $v, im Spiel ($ort) steht eine andere"; done < medien/stand.txt
