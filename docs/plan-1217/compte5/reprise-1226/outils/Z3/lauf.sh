#!/bin/bash
# lauf.sh <aus> <dist> <gesten> <nur> [args…]
: "${S:?Arbeitsordner setzen}"; cd $S/base22; a=$1; d=$2; g=$3; n=$4; shift 4
BANK_TMP=$S/bank/tmp node scripts/netz-1226/netz.mjs --karte $S/k-61s.tsv --dist $S/bank/tmp/$d --gesten $g --nur $n --tag -3 --bilder $S/netz/h --aus $S/netz/$a.json "$@" > $S/netz/$a.txt 2>&1
