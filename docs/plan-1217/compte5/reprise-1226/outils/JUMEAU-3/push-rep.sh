#!/bin/bash
# usage: push-rep.sh "message"  (dans le worktree rep : commit de prets/, pull, push ; conflit de FILE-LOTS → les deux côtés)
cd ${S:-/tmp/claude-0/s/909545301215/scratchpad}/rep || exit 1
git add docs/plan-1217/planspiel-direkt-1223/prets/AUDIT-JUMEAU-3.md docs/plan-1217/planspiel-direkt-1223/prets/bilder-JUMEAU-3 docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md docs/plan-1217/planspiel-direkt-1223/prets/MOTEURS-PREUVE-1225.md
git commit -q -m "$1

Claude-Session: https://claude.ai/code/session_01UVC4SqfHpxWdPPSyhS2XoN" || true
for i in 1 2 3 4; do
  if ! git pull -q --no-rebase origin reprise/plan-1217 2>/dev/null; then
    python3 - <<'PY'
import re
p='docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md'; s=open(p).read()
s=re.sub(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> [0-9a-f]+\n', lambda m: m.group(2)+m.group(1), s, flags=re.S); open(p,'w').write(s)
PY
    if git diff --name-only --diff-filter=U | grep -v FILE-LOTS-1224.md | grep -q .; then echo "CONFLIT AILLEURS"; git diff --name-only --diff-filter=U; exit 2; fi
    git add docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md; git commit -q -m "JUMEAU-3: réunion avec reprise/plan-1217 (file des lots, les deux côtés gardés)"
  fi
  git push -q origin HEAD:reprise/plan-1217 2>/dev/null && { echo "poussé $(git rev-parse --short HEAD)"; exit 0; }; sleep $((i*3))
done; echo "PAS POUSSÉ"; exit 3
