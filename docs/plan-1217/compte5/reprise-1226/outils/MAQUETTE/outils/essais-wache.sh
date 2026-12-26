#!/usr/bin/env bash
# essais-wache.sh <liste> <sortie> [parts] — essais.sh sous garde-mémoire : moins de 1,3 Go libres → MES essais s'arrêtent (la construction passe d'abord), un mot dans <sortie>.wache.
S=/tmp/claude-0/s/752535486673/scratchpad; L=$1; O=$2; N=${3:-2}; echo "début $(date +%H:%M:%S)" > "$O.wache"
setsid $S/outils/essais.sh "$L" "$O" "$N" > "$O.log" 2>&1 & P=$!
min=99999; while kill -0 $P 2>/dev/null; do a=$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo); [ $a -lt $min ] && min=$a; if [ $a -lt 1300 ]; then kill -TERM -- -$P; echo "arrêté $(date +%H:%M:%S) : $a Mo libres" >> "$O.wache"; exit 3; fi; sleep 1; done
echo "fin $(date +%H:%M:%S) · mémoire libre au plus bas $min Mo" >> "$O.wache"; cat "$O.wache"; tail -80 "$O.log" | cut -c1-420
