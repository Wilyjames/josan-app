S=/tmp/claude-0/s/903804984296/scratchpad; export TZ=Europe/Berlin PLAYWRIGHT_BROWSERS_PATH=$S/pw; rm -f $S/w/h[1-9].json; cd $S/tb2
r(){ n=$1; shift; npx vitest run "$@" --reporter=json --outputFile.json=$S/w/h$n.json >$S/w/h$n.log 2>&1; python3 -I $S/w/rote.py $S/w/h$n.json | cut -c1-400; }
r 1 src/modules/kraftstoff src/modules/durchfuehrung src/modules/planenSmart src/modules/zwillingNeu src/modules/zwillingRegler src/modules/maDesign2 --maxWorkers=3
r 2 src/lib --maxWorkers=3
r 3 src/__tests__ --exclude '**/lauf4/**' --exclude '**/serie-1224/**' --exclude '**/c2-parcours-1222/**' --exclude '**/c2-cycles*' --maxWorkers=3
r 4 src/__tests__/lauf4 --exclude '**/lauf4/liens.test.js' --exclude '**/lauf4/liens-format.test.js' --maxWorkers=3
r 5 src/__tests__/lauf4/liens.test.js src/__tests__/lauf4/liens-format.test.js --no-file-parallelism --maxWorkers=1
node $S/w/nie-gelaufen.mjs $S/w/h[1-5].json | tail -8
