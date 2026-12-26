# $1 = Liste, $2 = Schwelle (0 = ohne) ; schon da oder in Arbeit : weiter
S=/tmp/claude-0/s/542888767230/scratchpad; mkdir $S/vm/$1.$2.lock 2>/dev/null || exit 0; cd $S/v; AB=$2 Z=$S/vm/$1.tsv AUS=$S/vm/$1.$2.jsonl npx vitest run src/__tests__/wily-1224/_z0vor.test.js > $S/vm/$1.$2.log 2>&1; tail -6 $S/vm/$1.$2.log
