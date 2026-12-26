#!/bin/bash
# lot.sh "<ligne sans date>" : une ligne VERT dans À poser, puis pousser
: "${S:?Arbeitsordner setzen}"; cd $S/bus; for i in 1 2 3 4 5; do git pull -q --no-rebase origin reprise/plan-1217 || exit 1
if ! grep -qF "$(echo "$1" | cut -d' ' -f1)" docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md; then python3 - "$1" "$(date +%H:%M)" <<'P'
import sys
f="docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md";s=open(f).read();i=s.index("\n## En cours de pose")
open(f,"w").write(s[:i].rstrip("\n")+f"\n- **VERT (Z3, {sys.argv[2]})** : {sys.argv[1]}\n"+s[i:])
P
git add docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md; git commit -q -m "Z3 : un lot dans « À poser »

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4Sv2EXMo2E7GfQ7VrjP"; fi
git push -q origin HEAD:reprise/plan-1217 2>/dev/null && { echo poussé; exit 0; }; sleep 2; done; echo "PAS poussé"
