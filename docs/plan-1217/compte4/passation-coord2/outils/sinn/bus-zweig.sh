#!/bin/bash
# bus-zweig.sh <commit des Bus> : der Stand von seite/ auf dem Bus als Commit auf dem Zweig „bus“ des kleinen Gits (Arbeitsordner h-bus) ; danach ist ein echtes Zusammenführen möglich
S=/tmp/claude-0/s/431028195639/scratchpad; P=docs/plan-1217/planspiel-direkt-1223/seite; C=$(git -C $S/bus rev-parse --short=11 $1) || exit 1; set -e
[ -d $S/sinn/h-bus ] || git -C $S/sinn/eins worktree add -q -b bus $S/sinn/h-bus a7e8f84
cd $S/sinn/h-bus; T=$(mktemp -d $S/sinn/tmp-bus-XXXX); git -C $S/bus archive $C $P | tar -C $T -xf -
git ls-files -z | while IFS= read -r -d '' f; do [ -e "$T/$P/$f" ] || { rm -f -- "$f"; echo "weg: $f"; }; done
( cd $T/$P && find . -type f ! -path './kern/*' ! -name '*.webp' ! -name '*.woff2' ! -name '*.png' ) | while read -r f; do cmp -s "$T/$P/$f" "$f" || { mkdir -p "$(dirname "$f")"; cp "$T/$P/$f" "$f"; }; done
git add -A .; git -c user.name=COMPTE2 -c user.email=compte2@bus commit -q -m "Bus $C: Stand von seite/" || echo "nichts Neues"; git log --oneline -1; git diff --stat HEAD~1 | tail -1; case $T in $S/sinn/tmp-bus-*) rm -rf -- "$T";; esac
