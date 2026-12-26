cd /tmp/claude-0/s/896468818415/scratchpad/bus
for i in 1 2 3 4; do git fetch -q --no-tags --filter=blob:none origin +reprise/plan-1217:refs/remotes/origin/reprise/plan-1217 && git merge -q --no-edit origin/reprise/plan-1217 && git push -q origin HEAD:reprise/plan-1217 && echo "bus poussé $(git rev-parse --short HEAD)" && exit 0; sleep $((i*2)); done; echo ÉCHEC; exit 1
