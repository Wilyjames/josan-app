# $1 = ligne, $2 = message de commit
S=/tmp/claude-0/s/783197278975/scratchpad; cd $S/bus; for n in 1 2 3 4; do git fetch -q origin reprise/plan-1217; git checkout -q --detach FETCH_HEAD
Z="$1" python3 - <<'P'
import os
p="docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md";t=open(p).read();i=t.index("\n## En cours de pose");open(p,"w").write(t[:i].rstrip("\n")+"\n"+os.environ["Z"]+"\n"+t[i:])
P
git add docs/plan-1217; git -c user.name=COMPTE4 -c user.email=compte4@bus commit -qm "$2

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4SuXaLqqNXyZAnDCXYs"; git push -q origin HEAD:reprise/plan-1217 && break; done; git log --oneline -1
