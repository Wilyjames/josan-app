# mess.sh <Liste> <AB> <FR> : Liste in 2 Hälften, nebeneinander ; Ergebnis vm/<Liste>.x<AB>-<FR>.jsonl
S=/tmp/claude-0/s/129357222990/scratchpad; cd $S/x; N=$1.x$2-$3; T=$(mktemp -d $S/m.XXXX); split -n l/2 -d $S/vm/$1.tsv $T/t
for i in 0 1; do AB=$2 FR=$3 Z=$T/t0$i AUS=$T/a$i npx vitest run src/__tests__/wily-1224/_z0vor.test.js > $T/l$i 2>&1 & done; wait
for i in 0 1; do cat $T/a$i; echo; done > $S/vm/$N.jsonl; echo "$N $(grep -c . $S/vm/$N.jsonl)" $(grep -ho '"stand":"[a-z]*"' $S/vm/$N.jsonl | sort | uniq -c)
