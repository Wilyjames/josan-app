#!/bin/bash
# bus.sh "message" <script python qui modifie les pages, cwd = bus> : tire, modifie, committe, pousse ; recommence si le bus a bougé.
S=/tmp/claude-0/s/169143086338/scratchpad; cd $S/bus
for v in 1 2 3 4 5; do git fetch -q --filter=tree:0 origin +reprise/plan-1217:refs/remotes/origin/reprise/plan-1217; git checkout -q --detach origin/reprise/plan-1217 || exit 1
python3 -I $2 || exit 1; git commit -qm "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4SuvDs5vrSmisbekyZq"; timeout 60 $S/schieb.sh $(git rev-parse HEAD) reprise/plan-1217 > $S/bus.log 2>&1; [ "$(tail -1 $S/bus.log | cut -f1)" = "$(git rev-parse HEAD)" ] && { echo "bus $(git rev-parse --short HEAD)"; exit 0; }; tail -2 $S/bus.log; sleep $v; done; exit 1
