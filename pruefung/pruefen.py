#!/usr/bin/env python3
"""Prüft, ob das Spiel unverändert ist und nichts Privates enthält. Neu festschreiben: pruefen.py neu"""
import hashlib,os,re,sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
LISTE='pruefung/summen.txt';FREI={LISTE,'pruefung/pruefen.py','pruefung/pause.html','pruefung/plan.sh','README.md','.nojekyll','.gitignore','.github/workflows/seite.yml'}
MUSTER={'E-Mail-Adresse':r'(?<![\w.+/-])[\w.+-]+@[\w-]+\.(?:de|net|com|org|eu|io)\b(?!\w)','Zugangsschlüssel':r'gh[pousr]_\w{30,}|github_pat_\w{30,}|sk-[\w-]{30,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY'}
dateien=sorted(os.path.relpath(os.path.join(d,f),'.').replace(os.sep,'/') for d,u,fs in os.walk('.') if not d.startswith('./.git/') and d!='./.git' or d.startswith('./.github') for f in fs)
summe=lambda f:hashlib.sha256(open(f,'rb').read()).hexdigest();spiel=[f for f in dateien if f not in FREI and not f.startswith(('.git/','_seite/'))]
if sys.argv[1:]==['neu']:open(LISTE,'w').write(''.join(f'{summe(f)}  {f}\n' for f in spiel));print(len(spiel),'Dateien festgeschrieben');sys.exit()
soll=dict(z.strip().split('  ',1)[::-1] for z in open(LISTE));fehler=[]
for f in spiel:
    if f not in soll:fehler.append(f'fremde Datei: {f}')
    elif summe(f)!=soll[f]:fehler.append(f'verändert: {f}')
fehler+=[f'fehlt: {f}' for f in soll if f not in spiel]
for f in spiel+['README.md','pruefung/pause.html']:
    if f.endswith(('.js','.html','.md','.webmanifest')) and 'gesicht/' not in f:
        t=open(f,encoding='utf-8').read();t=re.sub(r'data:[\w/+.-]+;base64,[\w+/=]+','',t)
        for n,m in MUSTER.items():
            if re.search(m,t):fehler.append(f'{n} in {f}')
        for h in set(re.findall(r'(?:src\s*=|<link[^>]*href\s*=|\bfetch\()\s*["\'`](?:https?:)?//([^/"\'`]+)',t)):fehler.append(f'lädt fremde Adresse {h} in {f}')
for o in('','volle-roehre/','volle-roehre-7/'):
    if 'odml.pa' in open(o+'gesicht/vision_bundle.js').read():fehler.append('Statistik von Google ist wieder drin: '+o)
    for n in('index.html','koop.html','sofa.html'):
        if os.path.exists(o+n)and"connect-src 'self';" not in open(o+n).read():fehler.append('Netzsperre fehlt: '+o+n)
print('\n'.join('PROBLEM '+f for f in fehler) or f'Alles in Ordnung, {len(spiel)} Dateien geprüft');sys.exit(bool(fehler))
