#!/bin/bash
# réunit reprise/plan-1217, garde les deux côtés d'un conflit dans la file (les autres d'abord, puis moi), pousse
cd /tmp/claude-0/s/419036702540/scratchpad/reprise || exit 1
P=docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md
for i in 1 2 3 4; do
  git pull -q --no-rebase origin reprise/plan-1217 >/dev/null 2>&1
  if grep -q '^<<<<<<< ' $P; then python3 - <<'PY'
import re
p='docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md'
s=open(p).read()
s=re.sub(r"<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n", lambda m: m.group(2)+m.group(1), s, flags=re.S)
open(p,'w').write(s)
PY
    git add $P && git commit -q -m "Réunion avec reprise/plan-1217 : les deux côtés de la file gardés"; fi
  if git status --porcelain | grep -q '^UU\|^AA'; then echo "AUTRE CONFLIT"; git status --short | head; exit 1; fi
  git push origin HEAD:reprise/plan-1217 2>&1 | tail -1 | grep -q -- '->' && { echo "poussé $(git rev-parse --short HEAD)"; exit 0; }
  sleep 3
done; echo "PAS POUSSÉ"; exit 1
