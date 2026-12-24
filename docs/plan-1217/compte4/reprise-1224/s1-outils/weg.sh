# weg.sh <alt|neu> <name> <WEGE json> <breite>
S=/tmp/claude-0/s/027200569487/scratchpad; cd /home/user/josan-app; mkdir -p $S/weg
[ $1 = alt ] && D=$S/banks/distalt K=$S/kalt.tsv || { D=${DIST:-$S/banks/distprod}; K=${KARTE:-$S/kneu.tsv}; }
BANK_TMP=$S/banks WEGE="$3" BREITE=$4 REITER=${REITER:-0} timeout 1500 node scripts/planspiel-abnahme-1222/_weg.mjs $D $K $S/weg/$2.json ${AUS:--} </dev/null 2>&1 | grep -v "^\[bank\]" | tail -5
