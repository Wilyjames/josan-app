#!/bin/bash
# bank1.sh <banc…> : bancs de l'app montée, l'un après l'autre
S=/tmp/claude-0/s/508676063371/scratchpad; export BANK_TMP=$S/bank; cd /home/user/zug8; D="--karte $S/karte-ruhe.tsv --dist $S/bank/dist18"
for x in "$@"; do case $x in psa) timeout 900 node scripts/zwilling-loest-1224/psa.mjs --drole verwaltung $D;; smart) timeout 900 node scripts/zwilling-loest-1224/smart-tafel.mjs --probe ja $D --bilder $S/ess8/smart;; *) timeout 900 node scripts/zwilling-loest-1224/$x.mjs $D --bilder $S/ess8/$x;; esac > $S/log/e8-$x.log 2>&1; echo "$x $?"; done
