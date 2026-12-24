#!/bin/bash
# migs-reihe.sh <ref> <ordner> <version…> : Migrationen eine nach der anderen, Halt beim ersten Fehler
S=/tmp/claude-0/s/500686123543/scratchpad; O=$S/bus/docs/plan-1217/outils; R=$1; M=$2; shift 2
for v in "$@"; do f=$(ls $M/${v}_*.sql 2>/dev/null | head -1); [ -n "$f" ] || { echo "FEHLT $v"; exit 1; }; n=$(basename $f .sql); n=${n#*_}
 a=$(date +%s.%N); out=$(timeout 240 node $O/mig.mjs $R $f $v $n 2>&1); c=$?; b=$(date +%s.%N)
 if [ $c -ne 0 ] || ! echo "$out" | grep -q "^record 20"; then echo "$v $n FEHLER $(echo "$out" | cut -c1-700)"; exit 1; fi
 echo "$(date +%H:%M:%S) $v $n ok $(python3 -c "print(round($b-$a,1))") s"; done
