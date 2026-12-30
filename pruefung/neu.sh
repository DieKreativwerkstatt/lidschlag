#!/bin/bash
# Nach jeder gewollten Änderung: Fassung für installierte Handys hochzählen und Prüfsummen neu schreiben
set -e
python3 - <<'P'
import re,json,hashlib,os
X={'.nojekyll','sw.js','README.md','.gitignore'}
f=sorted(os.path.relpath(os.path.join(d,x),'.')for d,_,xs in os.walk('.')if not re.match(r'\./(\.git|pruefung|lizenzen|_seite)',d)for x in xs if x not in X)
h=hashlib.sha1(b''.join(open(x,'rb').read()for x in f)).hexdigest()[:8]
w=open('sw.js').read();w=re.sub(r'lidschlag-[0-9a-f]{8}','lidschlag-'+h,w,count=1);open('sw.js','w').write(re.sub(r'D=\[.*?\];','D='+json.dumps(['./']+f)+';',w,count=1))
P
python3 pruefung/pruefen.py neu; python3 pruefung/pruefen.py
