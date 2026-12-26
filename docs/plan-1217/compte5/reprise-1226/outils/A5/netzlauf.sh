# netzlauf.sh <dist> <drole> <name> [plus…]
S=/tmp/claude-0/s/687637655732/scratchpad; cd $S/w-prod; export BANK_TMP=$S/bank; d=$1 r=$2 n=$3; shift 3
timeout 1500 node scripts/netz-schwach-1225/messen.mjs --dist $S/bank/$d --karte /tmp/claude-0/s/687637655732/scratchpad/karte.tsv --drole $r --geduld 500 --bild $S/bild/$n.png --json $S/$n.json "$@" > $S/$n.log 2>&1; echo "ENDE $n $?"
