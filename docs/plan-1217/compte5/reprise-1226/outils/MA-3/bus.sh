#!/bin/bash
# bus.sh "message" : pull (fusion), commit, push, sans force ; jusqu'à 5 essais
S=__S__; cd $S/buswt; git add docs/plan-1217/planspiel-direkt-1223/prets/NICHT-GELESEN-1224.md docs/plan-1217/planspiel-direkt-1223/prets/bilder-ma3 docs/plan-1217/planspiel-direkt-1223/prets/AUDIT-SERVEUR-1224.md docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md docs/plan-1217/planspiel-direkt-1223/prets/MA-3-SACHEN.md docs/plan-1217/compte4/reprise-1224/MA-3.md
git commit -q -m "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4Ss6DYz8Tf9q8Ne4F4y"
for i in 1 2 3 4 5; do git fetch -q --filter=blob:none --no-tags origin reprise/plan-1217 && git merge -q --no-edit FETCH_HEAD 2>&1 | tail -3; git diff --name-only --diff-filter=U; git push -q origin HEAD:reprise/plan-1217 2>&1 | grep -v "^remote" ; [ "$(git ls-remote origin reprise/plan-1217 | cut -f1)" = "$(git rev-parse HEAD)" ] && { echo "Bus: $(git rev-parse --short HEAD)"; exit 0; }; sleep 2; done; echo NICHT
