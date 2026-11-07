#!/bin/bash
# lost.sh A T file : lignes ajoutées par A (vs mb) absentes de T ; lignes ajoutées par base (vs mb) absentes de T
cd /home/user/josan-app; A=$1; T=$2; F=$3; B=8b38f205d; MB=$(git merge-base $A $B)
W=/tmp/claude-0/-home-user-josan-app/9d37302e-cf6f-5ce4-aca7-85c234d6ce7b/scratchpad/w; mkdir -p $W
git show $T:$F 2>/dev/null | sed 's/^[ \t]*//' | sort -u > $W/t
for side in A B; do src=$([ $side = A ] && echo $A || echo $B)
 git diff $MB $src -- $F | grep '^+' | grep -v '^+++' | sed 's/^+//; s/^[ \t]*//' | grep -v '^$' | sort -u > $W/add
 n=$(comm -23 $W/add $W/t | wc -l); echo "[$side] $F : $n lignes ajoutées par $side absentes de T"; comm -23 $W/add $W/t | head -${4:-5} | cut -c1-200
done
