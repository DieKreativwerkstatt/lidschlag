#!/bin/bash
# Virenfund oder Wunsch "aus": Sendepause. Passt nur die Prüfliste nicht: nichts hochladen, die letzte geprüfte Fassung bleibt online. Regelmäßige Prüfung ohne Problem: nichts anfassen, sonst ginge eine ausgeschaltete Seite wieder an.
set -e
rm -rf _seite; mkdir _seite
if [ "$FUND" = ja ] || [ "$WUNSCH" = aus ]; then tun=pause; cp pruefung/pause.html _seite/index.html; cp pruefung/pause-sw.js _seite/sw.js; mkdir _seite/volle-roehre; cp _seite/*.* _seite/volle-roehre/; cp -r _seite/volle-roehre _seite/volle-roehre-7; for x in koop sofa; do cp pruefung/pause.html _seite/volle-roehre-7/$x.html; done; mkdir _seite/artbook; cp pruefung/pause.html _seite/artbook/index.html; mkdir _seite/artbook-7-1; cp pruefung/pause.html _seite/artbook-7-1/index.html
elif [ "$PRUEFUNG" != success ] || [ "$ANLASS" = schedule ]; then tun=nichts
else tun=spiel; cp -r *.html *.js lizenzen volle-roehre $([ -d volle-roehre-7 ] && echo volle-roehre-7) $([ -d test-7-1 ] && echo test-7-1) $([ -d 7-1 ] && echo 7-1) $([ -d artbook ] && echo artbook) $([ -d artbook-7-1 ] && echo artbook-7-1) $([ -d offline ] && echo offline) _seite/; if [ -d medien/7-1 ]; then mkdir -p _seite/medien; cp -r medien/7-1 _seite/medien/; fi; fi
echo "tun=$tun" | tee -a "${GITHUB_OUTPUT:-/dev/null}"
