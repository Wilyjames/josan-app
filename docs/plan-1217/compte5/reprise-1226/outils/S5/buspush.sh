cd /tmp/claude-0/s/169228805995/scratchpad/bus
for i in 1 2 3 4 5; do git pull -q --no-rebase --no-edit 2>&1 | grep CONFLICT && exit 1; git push -q origin HEAD:reprise/plan-1217 2>/dev/null && { git status -sb | head -1; exit 0; }; sleep 2; done; echo ECHEC
