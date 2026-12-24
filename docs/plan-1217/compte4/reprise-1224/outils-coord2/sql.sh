# sql.sh <ref> "<sql>" : wie qfull, wartet bei 502 bis zu 6 mal
for k in 1 2 3 4 5 6; do o=$(node /tmp/claude-0/s/500686123543/scratchpad/bus/docs/plan-1217/outils/qfull.mjs "$1" "$2" 2>&1); case "$o" in 5[0-9][0-9]*) sleep 8;; *) echo "$o"; exit 0;; esac; done; echo "502"; exit 1
