#!/bin/bash
# usage: tour10.sh "<ligne de note pour 00-COORD2 §6b>"   -> âges des états, note, prompt, push
S=/tmp/claude-0/s/431028195639/scratchpad; cd $S/bus || exit 1
git fetch -q origin reprise/plan-1217 && git merge -q --no-edit FETCH_HEAD
N=$(date -u +%s); T=$(date -u +%H:%MZ)
for f in docs/plan-1217/compte2/etat/*.md; do c=$(git log -1 --format=%ct -- $f); echo "$(( (N-c)/60 )) min ${f##*/}"; done
F=docs/plan-1217/compte2/etat/00-COORD2.md
python3 - "$F" "$T" "$1" <<'PY'
import sys,re;p,T,note=sys.argv[1:4];t=open(p).read()
t=re.sub(r"Mis à jour : 22\.12\.2026 \d\d:\d\dZ","Mis à jour : 22.12.2026 "+T,t)
if note: t=t.replace("## 6c. LES 10 POINTS","- "+T+" "+note+"\n\n## 6c. LES 10 POINTS",1)
open(p,"w").write(t)
PY
timeout 100 bash docs/plan-1217/compte2/outils-coord2/prompt-reprise.sh >/dev/null
git add $F docs/plan-1217/compte2/PROMPT-REPRISE-COORD2.md && git -c user.name=COMPTE2 -c user.email=compte2@bus commit -q -m "COORD2: état $T, prompt de reprise

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_013TyqLHrk3FbtwnUwvU93ET"
for i in 1 2 3 4; do timeout 60 git push -q origin HEAD:reprise/plan-1217 && break; git fetch -q origin reprise/plan-1217 && git merge -q --no-edit FETCH_HEAD; done
git status -sb | head -1; wc -l < docs/plan-1217/compte2/PROMPT-REPRISE-COORD2.md
