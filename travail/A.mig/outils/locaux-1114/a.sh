#!/bin/bash
cd /home/user/josan-app; P=origin/coord/train-ecrans-5; T38=945914d17c
for s in "$@"; do if git merge-base --is-ancestor $s $P 2>/dev/null; then echo "$s ANC-PROD"; elif git merge-base --is-ancestor $s $T38 2>/dev/null; then echo "$s ANC-T38(squash d1566eb86a)"; else t=$(git cat-file -t $s 2>&1|head -1); echo "$s NON($t)"; fi; done
