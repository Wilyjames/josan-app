#!/bin/bash
# holen, zusammenführen, schieben, bis es klappt (nie --force)
cd /tmp/claude-0/s/982755148180/scratchpad/bus || exit 1
for i in 1 2 3 4 5 6 7 8; do timeout 150 git pull -q --no-rebase --no-edit origin reprise/plan-1217 2>&1 | tail -2; timeout 100 git push -q origin HEAD:reprise/plan-1217 2>&1 | tail -1; git fetch -q origin reprise/plan-1217; [ "$(git rev-list --count origin/reprise/plan-1217..HEAD)" = 0 ] && { echo "geschoben $(git rev-parse --short HEAD) $(date +%H:%M:%S)"; exit 0; }; sleep $((i*3)); done; echo "NICHT geschoben"; exit 1
