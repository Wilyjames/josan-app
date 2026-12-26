#!/bin/bash
# spiel.sh <saetze.json> <aus.jsonl> <profil> [breite]
S=/tmp/claude-0/s/169143086338/scratchpad; cd $S/zahl; cp $S/_warte.mjs scripts/josan-handeln-1223/_warte.mjs; rm -f $S/$2
BANK_TMP=$S/bt timeout 590 node scripts/josan-handeln-1223/_warte.mjs --karte $S/karte-neu2.tsv --dist $S/dist-w --drole $3 --saetze $S/$1 --aus $S/$2 --bilder $S/wbild ${4:+--breite $4} 2>&1 | grep -E "projekte|rror" | cut -c1-600
rm -f scripts/josan-handeln-1223/_warte.mjs; node $S/zeig.mjs $S/$2 | grep -v "^   rest: $" | cut -c1-720
