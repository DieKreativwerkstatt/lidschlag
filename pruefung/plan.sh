#!/bin/bash
# Problem oder Wunsch "aus": Sendepause. Regelmäßige Prüfung ohne Problem: nichts anfassen, sonst ginge eine ausgeschaltete Seite wieder an.
set -e
rm -rf _seite; mkdir _seite
if [ "$PRUEFUNG" != success ] || [ "$WUNSCH" = aus ]; then tun=pause; cp pruefung/pause.html _seite/index.html; cp pruefung/pause-sw.js _seite/sw.js; mkdir _seite/volle-roehre; cp _seite/*.* _seite/volle-roehre/; cp -r _seite/volle-roehre _seite/volle-roehre-7; for x in koop sofa; do cp pruefung/pause.html _seite/volle-roehre-7/$x.html; done; mkdir _seite/artbook; cp pruefung/pause.html _seite/artbook/index.html
elif [ "$ANLASS" = schedule ]; then tun=nichts
else tun=spiel; cp -r *.html *.js *.png *.webmanifest gesicht schriften lizenzen volle-roehre $([ -d volle-roehre-7 ] && echo volle-roehre-7) $([ -d artbook ] && echo artbook) $([ -d offline ] && echo offline) _seite/; fi
echo "tun=$tun" | tee -a "${GITHUB_OUTPUT:-/dev/null}"
