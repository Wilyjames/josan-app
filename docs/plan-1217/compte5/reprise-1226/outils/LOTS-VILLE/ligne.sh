#!/bin/bash
# ligne.sh "<ligne>" : eine Zeile unten in « À poser »
S=/tmp/claude-0/s/414782769455/scratchpad; cd $S/bus; git pull -q --no-rebase --no-edit; L="$1" python3 - <<'P'
import os
p='docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md'; t=open(p,encoding='utf-8').read(); i=t.index('## En cours de pose'); open(p,'w',encoding='utf-8').write(t[:i].rstrip('\n')+'\n'+os.environ['L']+'\n\n'+t[i:])
P
git add docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md; git commit -q -m "LOTS-VILLE : à poser

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4SsX8kDtKQYD7o4fFVR"; for i in 1 2 3 4; do git push -q && break; git pull -q --no-rebase --no-edit; done; git status -sb | head -1
