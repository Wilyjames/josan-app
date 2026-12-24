#!/bin/bash
# plan_push.sh "message" : commite mes fichiers de fiche et pousse sur reprise/plan-1217, sans force
cd /tmp/claude-0/s/175307148271/scratchpad/plan; G="git -c user.name=COMPTE4 -c user.email=compte4@bus"
git add docs/plan-1217/planspiel-direkt-1223/{prets,inventaire}/SRV2-SCHNELL*
$G commit -q -m "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_016ocQJaDu4itv5tfYTD75QZ"
for i in 1 2 3 4; do git fetch -q origin reprise/plan-1217 && $G merge -q --no-edit FETCH_HEAD && git push -q origin HEAD:reprise/plan-1217 && break; sleep $((2**i)); done
git fetch -q origin reprise/plan-1217; git merge-base --is-ancestor HEAD FETCH_HEAD && echo "pousse $(git rev-parse --short=11 HEAD)"
