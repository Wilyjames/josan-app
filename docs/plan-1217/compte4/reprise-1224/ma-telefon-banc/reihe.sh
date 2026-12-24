# $1 = Zeile ; hängt sie unten an « À poser »
S=/tmp/claude-0/s/512323973016/scratchpad; cd $S/plan
for k in 1 2 3 4; do git fetch -q origin reprise/plan-1217; git checkout -q --detach FETCH_HEAD
Z="$1" python3 - <<'P'
import os
p="docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md"; t=open(p).read(); i=t.index("## En cours de pose"); assert os.environ["Z"][:20] not in t
open(p,"w").write(t[:i].rstrip()+"\n- "+os.environ["Z"]+"\n\n"+t[i:])
P
git add docs; git -c user.name=COMPTE4 -c user.email=compte4@bus commit -q -m "FILE : un lot de MA-TELEFON

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_016ocQJaQ2miUX6SFnSQYaLj"
git push -q origin HEAD:reprise/plan-1217 2>/dev/null && break; done; git fetch -q origin reprise/plan-1217; git merge-base --is-ancestor HEAD FETCH_HEAD && git rev-parse --short=11 HEAD
