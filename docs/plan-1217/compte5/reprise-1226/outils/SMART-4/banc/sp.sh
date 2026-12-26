S=/tmp/claude-0/s/387654291483/scratchpad; cd /home/user/wt/zs4
BANK_TMP=$S/bank timeout 1500 node scripts/wily-fehlt-1225/spielen.mjs --karte /home/user/wt/bus/docs/plan-1217/controle/CLES-PROD-1223-H96.tsv --dist $S/bank/${DIST:-dist50} "$@" 2>&1 | grep -v "^\[bank\]"
