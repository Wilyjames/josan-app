#!/bin/bash
# von-bus.sh <commit…> : nimmt die Änderung eines Commits des Busses an seite/ in die Arbeitskopie bau-eins (nur, wenn sie ganz passt)
S=/tmp/claude-0/s/431028195639/scratchpad; P=docs/plan-1217/planspiel-direkt-1223/seite; Z=$S/sinn/bau-eins
for c in "$@"; do
  f=$S/sinn/von-bus-$c.patch
  git -C "$S/bus" show --format= --binary "$c" -- "$P" > "$f"
  if [ ! -s "$f" ]; then echo "$c: keine Änderung an seite/"; continue; fi
  echo "== $c · $(git -C "$S/bus" log -1 --format=%s "$c" | cut -c1-120)"
  git -C "$S/bus" show --format= --stat "$c" -- "$P" | sed 's#.*/seite/##' | cut -c1-90
  if (cd "$Z" && git apply --check -p5 "$f") ; then (cd "$Z" && git apply -p5 "$f") && echo "übernommen"; else echo "PASST NICHT: $f von Hand ansehen"; exit 1; fi
done
