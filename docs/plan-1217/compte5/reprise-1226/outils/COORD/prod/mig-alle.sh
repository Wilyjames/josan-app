#!/bin/bash
# mig-alle.sh <ref> : die Änderungen von h96 der Reihe nach, jede mit Eintrag ; hält beim ersten Fehler. Ausgelassen: 20261223030000 (die Funktion gibt es schon, mit anderer Form ; die App liest sie so)
S=/tmp/claude-0/s/982755148180/scratchpad; R=$1; n=0
for f in $(ls $S/prod/mig-h96/*.sql | sort); do b=$(basename $f .sql); v=${b%%_*}; [ $v = 20261223030000 ] && { echo "ausgelassen $b"; continue; }
  a=$(node $S/bus/docs/plan-1217/outils/mig.mjs $R $f $v ${b#*_} 2>&1); if echo "$a" | grep -qE "^apply 20[01]" && echo "$a" | grep -qE "^record 20[01]"; then n=$((n+1)); echo "ok $b"; else echo "FEHLER $b"; echo "$a" | cut -c1-300; exit 1; fi; done; echo "FERTIG $n"
