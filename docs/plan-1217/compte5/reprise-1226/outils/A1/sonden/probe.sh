# probe.sh datei [frag] : Sätze durch die Türen
S=/tmp/claude-0/s/265598599156/scratchpad; cd $S/leicht; T=src/__tests__/wily-1224/_a1probe$$.test.js; cp $S/park/_a1probe-${2:-run}.js $T; P=$1 timeout 300 npx vitest run $T 2>&1 | grep -E "Tests|Error" ; rm -f $T; cut -c1-${3:-420} $1.out
