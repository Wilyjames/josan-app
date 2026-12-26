#!/bin/bash
# bau.sh [pose] : construit la page depuis $X/seite avec le moteur de l'app /home/user/josan-app ; « pose » copie dans public/planspiel-fassung
set -e; X=/tmp/claude-0/s/992484331454/scratchpad; B=$X/ruhe; A=/home/user/josan-app; W=$X/rbr; rm -rf $W; mkdir -p $W/o; cp -r $B/docs/plan-1217/planspiel-direkt-1223/seite $W/seite
cd $A; node scripts/planspiel-fassung/kern-bauen.mjs $W/kern.js > $W/kern.log 2>&1; cmp -s $W/kern.js $W/seite/kern/kern.js && echo "kern identique" || echo "kern différent"; cp $W/kern.js $W/seite/kern/kern.js
mkdir -p $W/seite/echt/bau; cd $W/seite/echt/bau; echo '{}' > haeuser.json; echo '{}' > rest.json; echo '{"jetzt":29967531}' > zusatz-kern.json; echo '{"kern":{"jetzt":29967531}}' > zusatz.json
cd $W/seite; echo '{}' > $W/leer.json; python3 bauen.py probe-h96.html > $W/bauen.log 2>&1; python3 bauen-app.py probe-h96.html $W/o $W/leer.json >> $W/bauen.log 2>&1; python3 direkt-bauen.py $W/o >> $W/bauen.log 2>&1; ls $W/o
[ "$1" = pose ] || exit 0
P=$A/public/planspiel-fassung; css=$(grep -o 'ps-[0-9a-f]*\.css' $W/o/stadt.html | head -1); kern=$(grep -oh 'kern-[0-9a-f]*\.js' $W/o/stadt.html $W/o/direkt.html $W/o/direkt-*.js $W/o/buehne-*.js | sort -u)
cd $P; for f in *; do case $f in index.html|version.json) ;; *) grep -q "$f" index.html || git rm -q --cached "$f" 2>/dev/null; grep -q "$f" index.html || rm -f "$f";; esac; done
cd $W/o; cp direkt-*.js direkt-*.css buehne-*.js stadt.html direkt.html stadt-*.webp umland-*.webp $css $kern $P/; cd $A; git add -A public/planspiel-fassung; git status --short public
