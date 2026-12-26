# recette-bau.sh <arbre page> <arbre app> : la recette de S2, construit et pose dans public/planspiel-fassung
set -e; S=/tmp/claude-0/s/414782769455/scratchpad; B=$1; A=$2; W=$S/rbr; rm -rf $W; mkdir -p $W/o; cp -r $B/docs/plan-1217/planspiel-direkt-1223/seite $W/seite
cd $A; node scripts/planspiel-fassung/kern-bauen.mjs $W/kern.js > $W/kern.log 2>&1; cmp -s $W/kern.js $W/seite/kern/kern.js && echo "kern identique" || echo "kern différent"; cp $W/kern.js $W/seite/kern/kern.js
mkdir -p $W/seite/echt/bau; cd $W/seite/echt/bau; echo '{}' > haeuser.json; echo '{}' > rest.json; echo '{"jetzt":29967531}' > zusatz-kern.json; echo '{"kern":{"jetzt":29967531}}' > zusatz.json
cd $W/seite; echo '{}' > $W/leer.json; [ -f /tmp/daten-leer.json ] && cp /tmp/daten-leer.json $W/leer.json; python3 bauen.py probe-h96.html; python3 bauen-app.py probe-h96.html $W/o $W/leer.json; python3 direkt-bauen.py $W/o; ls $W/o
P=$A/public/planspiel-fassung; css=$(grep -o 'ps-[0-9a-f]*\.css' $W/o/stadt.html | head -1); kern=$(grep -oh 'kern-[0-9a-f]*\.js' $W/o/stadt.html $W/o/direkt.html $W/o/direkt-*.js $W/o/buehne-*.js | sort -u)
cd $P; for f in *; do case $f in index.html|version.json) ;; *) grep -q "$f" index.html || git rm -q --cached "$f" 2>/dev/null; grep -q "$f" index.html || rm -f "$f";; esac; done
cd $W/o; cp direkt-*.js direkt-*.css buehne-*.js stadt.html direkt.html stadt-*.webp umland-*.webp $(ls stadtklein-*.webp umlandklein-*.webp 2>/dev/null) $css $kern $P/; cd $A; git add -A public/planspiel-fassung; git status --short public
