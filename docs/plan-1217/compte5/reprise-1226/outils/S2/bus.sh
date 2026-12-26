# bus.sh <message> <edit.py> : neueste Spitze holen, eigene Änderung darauf, push ohne force
S=/tmp/claude-0/s/642908017482/scratchpad; cd $S/bus-wt
for i in 1 2 3 4; do git fetch -q --no-tags --depth 1 origin reprise/plan-1217 && git checkout -q --detach FETCH_HEAD && python3 $2 && git add docs && git commit -q -m "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4Sv8urUaSJRLz5jXMeu" && git push -q origin HEAD:reprise/plan-1217 && { echo poussé $(git rev-parse --short HEAD); exit; }; git checkout -q -- docs; sleep 2; done; echo ÉCHEC
