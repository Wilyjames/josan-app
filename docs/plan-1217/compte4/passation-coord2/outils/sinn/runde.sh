#!/bin/bash
# runde.sh : Bus holen, in h-zwei zusammenführen (nur wenn ohne Streit), bauen, öffnen ; dann ist auf-den-bus.sh dran
S=/tmp/claude-0/s/431028195639/scratchpad; git -C $S/bus fetch -q origin reprise/plan-1217; bash $S/sinn/bus-zweig.sh origin/reprise/plan-1217 2>&1 | tail -2; cd $S/sinn/h-zwei || exit 1
git -c user.name=COMPTE2 -c user.email=compte2@bus merge --no-ff --no-commit bus > $S/sinn/runde.txt 2>&1; U=$(git diff --name-only --diff-filter=U); if [ -n "$U" ]; then echo "STREIT: $U"; python3 $S/sinn/feinmerge.py $(echo "$U" | grep -vE "test-29-leiste") 2>&1 | cut -c1-900; exit 2; fi
rm -f stil-zz1-leiste.css; for f in $(git diff --cached --name-only --diff-filter=d HEAD | grep -E '\.m?js$'); do node --check $f || { echo "SYNTAX $f"; exit 3; }; done; R=$(grep -rnE '\(\?<[=!]' --include=*.js . | cut -c1-120); [ -z "$R" ] || echo "RÜCKBLICK IM MUSTER: $R"
git add -A . ; git -c user.name=COMPTE2 -c user.email=compte2@bus commit -q -m "$(git log -1 --format=%s bus | cut -d: -f1) vereint" || true; bash $S/sinn/aus-eins.sh h-zwei $S/sinn/bau-zwei; node $S/sinn/auf-fehler.mjs $S/sinn/bau-zwei h96im 1440 2>&1 | grep -v 404 | head -5; git log --oneline -1
