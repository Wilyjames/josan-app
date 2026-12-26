#!/bin/bash
# file.sh <message> : LINE = ligne « À poser » (vide = aucune), INV = fichier à ajouter à l'inventaire, PAGE = fichier qui remplace ma page de reprise
cd __SCRATCH__/plan
for k in 1 2 3 4 5; do git fetch -q origin +refs/heads/reprise/plan-1217:refs/remotes/origin/reprise/plan-1217; git checkout -q --detach origin/reprise/plan-1217 || exit 1
python3 - <<'P'
import os
r="docs/plan-1217/planspiel-direkt-1223/"; L=os.environ.get("LINE",""); I=os.environ.get("INV",""); G=os.environ.get("PAGE","")
E=os.environ.get("ERSETZ","")
if E:
    a,b=E.split("=>"); p=r+"prets/FILE-LOTS-1224.md"; t=open(p).read(); assert a in t; open(p,"w").write(t.replace(a,b,1))
if L:
    p=r+"prets/FILE-LOTS-1224.md"; t=open(p).read(); assert L[:13] not in t.split("## Posés")[0].replace("\n","\n"), "déjà là"; i=t.index("## En cours de pose"); open(p,"w").write(t[:i].rstrip()+"\n- "+L+"\n\n"+t[i:])
if I:
    p=r+"inventaire/MA-TELEFON.md"; t=open(p).read(); open(p,"w").write(t.rstrip("\n")+"\n"+open(I).read())
if G: open("docs/plan-1217/compte4/reprise-1224/MA-TELEFON.md","w").write(open(G).read())
P
[ $? = 0 ] || exit 1
git add -u docs; git -c user.name=COMPTE4 -c user.email=compte4@bus commit -q -m "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4StgpC3zrstT6vZn2kw"
git push -q origin HEAD:reprise/plan-1217 2>/dev/null && { git rev-parse --short=11 HEAD; exit 0; }; sleep 2; done; echo ECHEC; exit 1
