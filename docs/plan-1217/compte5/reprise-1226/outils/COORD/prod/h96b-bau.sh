#!/bin/bash
# h96b-bau.sh : die Seite aus dem Bus neu bauen (Arbeitskopie seite-bau-h96b), mit dem Rechenkern des Worktree, OHNE sie in public/ zu legen
S=/tmp/claude-0/s/982755148180/scratchpad; W=$S/wt-h94; B=${1:-$S/prod/seite-bau-h96b}; Q=$S/bus/docs/plan-1217/planspiel-direkt-1223/seite; set -e
[ -d $B ] || { mkdir -p $B; cp -a $S/prod/seite-bau-h96/. $B/; rm -rf $B/oeff; }
for f in $(cd $Q && find . -type f | grep -v "^./kern/kern.js$\|__pycache__\|.rej$"); do cmp -s $Q/$f $B/$f || { mkdir -p $B/$(dirname $f); cp $Q/$f $B/$f; echo "neu: $f"; }; done
( cd $W && node scripts/planspiel-fassung/kern-bauen.mjs $B/kern/kern.js )
cd $B && node kern/vorab.mjs 2>&1 | tail -1 | cut -c1-160; python3 bauen.py probe-h96.html > /tmp/bau-h96.txt; tail -2 /tmp/bau-h96.txt | cut -c1-200
rm -rf oeff && mkdir oeff && python3 bauen-app.py probe-h96.html oeff daten-h96.json > /tmp/bau-h96a.txt; python3 direkt-bauen.py oeff > /tmp/bau-h96b.txt; tail -3 /tmp/bau-h96b.txt | cut -c1-200; ls oeff | tr '\n' ' '
