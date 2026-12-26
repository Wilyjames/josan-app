# une file : prend le module suivant libre, jusqu'à la fin
S=/tmp/claude-0/s/911395055093/scratchpad; cd $S/stand
for m in Z2 A4a K7a A1b K7b SMART-1 Z1a A1a MA-3a A4b MA-3b A6 Z1b; do mkdir $S/rw-l67/$m.prend 2>/dev/null || continue
LESER=an WILY_REDEWEISEN=an NUR=$m BERICHT=$S/rw-l67/$m.md env -u NODE_USE_ENV_PROXY npx vitest run src/__tests__/wily-1224/redeweisen-1225.test.js > $S/rw-l67/$m.log 2>&1; echo "$(date +%T) $m rc=$?" >> $S/rw-l67/fini; done
