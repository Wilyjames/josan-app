#!/bin/bash
# derniers commits des revues encore en cours
cd /home/user/josan-app
L="abwesenheit chat datencenter diagnose-demo dispoteam dokumentation durchfuehrung"
git fetch -q origin $(for b in $L; do echo a/rev-$b-1111; done) 2>&1|tail -1
for b in $L; do echo "$b: $(git log -1 --format='%h %cd %s' --date=format:%H:%M origin/a/rev-$b-1111 | cut -c1-140)"; done
grep -h "QUESTION AU GROUPE 2" -A 2 /tmp/claude-0/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/scratchpad/chefs/groupe-[134567].md | cut -c1-600
tail -5 /tmp/claude-0/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/scratchpad/chefs/BRIEF.md | grep -c "AVENANT 14"
