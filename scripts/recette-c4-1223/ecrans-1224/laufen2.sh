S=/tmp/claude-0/s/626725422917/scratchpad; export BANK_TMP=$S/bank-ziel; cd $S
lauf() { node recette/scripts/recette-c4-1223/inventar.mjs --arbre $S/ziel --dist $S/$2/dist --karte $S/$3 --aus $S/aus/$1 --teile 3 --breiten 390,1440 --welt $4 > $S/aus-$1.log 2>&1; echo "$1 fini code $? : $(tail -1 $S/aus-$1.log | cut -c1-160)"; }
lauf z-klein bank-ziel KARTE-Z2.tsv klein
cd $S/ziel; TZ=Europe/Berlin timeout 5400 npx vitest run --reporter=json --outputFile=$S/suite-ziel.json > $S/suite-ziel.log 2>&1; echo "suite fini code $?"
cd $S/r38; node -e 'const j=JSON.parse(require("fs").readFileSync(process.argv[1]));console.log(j.testResults.filter(f=>f.status!=="passed").map(f=>f.name.replace(/^.*\/ziel\//,"")).join("\n"))' $S/suite-ziel.json > $S/rot.txt; echo "rouges : $(wc -l < $S/rot.txt) fichiers"
TZ=Europe/Berlin timeout 3000 npx vitest run --reporter=json --outputFile=$S/suite-basis.json $(cat $S/rot.txt) > $S/suite-basis.log 2>&1; echo "base fini code $?"
cd $S; lauf z-gross bank-ziel KARTE-Z2.tsv gross
lauf a-gross bank-22 KARTE-2212b.tsv gross
lauf z-altcles bank-ziel KARTE-2212b.tsv klein
lauf z-leer bank-ziel KARTE-Z2.tsv leer
lauf a-leer bank-22 KARTE-2212b.tsv leer
