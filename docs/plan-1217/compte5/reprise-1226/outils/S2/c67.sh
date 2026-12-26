# c67.sh <arbre> <nom> <largeur> <liste> : rejoue une liste dans l'app bâtie de cet arbre
S=/tmp/claude-0/s/123241729032/scratchpad; cd $S/$1; rm -f $S/ex/$2.jsonl $S/ex/$2.ende
BANK_TMP=$S/bankh-$2 TZ=Europe/Berlin node scripts/josan-handeln-1223/saetze-hoeren.mjs --karte $S/v/prod1226.tsv --saetze $4 --aus $S/ex/$2.jsonl --stufen bdca9bbecc --welt rest $([ $3 = 390 ] && echo --breite 390) --an lohn:pfaendung_1224,lohn:azk_abbau_monatsende_1224,projekte:nachtrag_tracker,material:papierkorb_1224,tagesbericht:datenschutz ${5:+--dist $5} > $S/ex/$2.log 2>&1; echo $? > $S/ex/$2.ende
