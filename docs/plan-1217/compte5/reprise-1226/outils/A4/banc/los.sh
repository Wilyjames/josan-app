S=/tmp/claude-0/s/783197278975/scratchpad; cd $S/ec
( WO=vor ZIEL=vor BREITE=$1 WER=$2 VIEWS=$3 KARTE=$S/werk/karte-2212.tsv DIST=$S/bank/d-vor BANK_TMP=$S/bank TZ=Europe/Berlin timeout 590 node ecrans.mjs > $S/ec/vor-$1.txt 2>&1 ) &
( WO=nach ZIEL=nach BREITE=$1 WER=$2 VIEWS=$3 KARTE=$S/werk/karte-neu.tsv DIST=$S/bank/d-zug6 BANK_TMP=$S/bank TZ=Europe/Berlin timeout 590 node ecrans.mjs > $S/ec/nach-$1.txt 2>&1 ) & wait
