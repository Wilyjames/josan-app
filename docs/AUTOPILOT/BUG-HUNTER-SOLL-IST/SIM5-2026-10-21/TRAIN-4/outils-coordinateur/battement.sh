#!/bin/bash
# usage: battement.sh <fichier list_sessions>
S=/tmp/claude-0/-home-user-josan-app/d23b0bf9-5c3d-5ea8-9f59-e9dcfe571188/scratchpad
date -u +"UTC %H:%M"
cd /home/user/wt-journal && git pull -q --no-rebase origin sim5/kampagne >/dev/null 2>&1
LAST=$(cat $S/.last-kampagne 2>/dev/null); NOW=$(git rev-parse origin/sim5/kampagne)
[ -n "$LAST" ] && git log --format="%h %an? %s" $LAST..$NOW | grep -v "Coordinateur cloud\|^.\{10\} Merge" | cut -c1-150
echo $NOW > $S/.last-kampagne
echo "staging sain écrit: $(grep -c '« staging sain »\s*$\|^## .*staging sain' docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/COORDINATION.md)"
cd /home/user/josan-app
for b in sim5/korrektur-o1 sim5/korrektur-o4 sim5/korrektur-o6 sim5/korrektur-r26 sim5/korrektur-baustelle-fk sim5/feature-istzeiten-zentral sim5/train-2-lauf4 sim5/korrektur-chat-203 sim5/korrektur-rechnungsausgang sim5/korrektur-kosten; do
  n=$(git ls-remote origin $b | cut -c1-9); o=$(grep "^$b " $S/.heads 2>/dev/null | cut -d' ' -f2)
  [ "$n" != "$o" ] && echo "NOUVEAU $b $o -> $n"; echo "$b $n"; done > $S/.heads.new; grep NOUVEAU $S/.heads.new; grep -v NOUVEAU $S/.heads.new > $S/.heads
python3 - "$1" <<'PY'
import re,json,sys
t=open(sys.argv[1]).read()
a=json.load(open("/tmp/claude-0/-home-user-josan-app/d23b0bf9-5c3d-5ea8-9f59-e9dcfe571188/scratchpad/relance.json"))["agents"]
print(" ".join(f'{v["nom"]}={(re.search(r"STATUS_BUCKET_(\w+)",t[t.find(i):t.find(i)+4000]) or [None,"?"])[1]}' for i,v in a.items()))
PY
cd /home/user/josan-app; git fetch -q origin 'refs/heads/sim5/kap-*:refs/remotes/origin/sim5/kap-*' 2>/dev/null
for r in $(git for-each-ref --format='%(refname:short)' 'refs/remotes/origin/sim5/kap-*'); do
  git log --format="RENDU-HORS-KAMPAGNE $r %h %s" origin/sim5/kampagne..$r 2>/dev/null | grep -iE "(créneau|creneau) [0-9#]*\s*rendu" | grep -viE "Merge|pas de cr|toujours pas|attends|Material rendu" | head -2; done
