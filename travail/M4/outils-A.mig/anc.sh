#!/bin/bash
cd /home/user/josan-app
P=origin/coord/train-ecrans-5; T=945914d17c; N=origin/a/train39-1113
for s in "$@"; do
 if ! git cat-file -e $s^{commit} 2>/dev/null; then echo "$s ABSENT"; continue; fi
 a=OUT; git merge-base --is-ancestor $s $P && a=PROD
 b=-; git merge-base --is-ancestor $s $T && b=T38
 c=-; git merge-base --is-ancestor $s $N && c=T39
 echo "$s $a $b $c"
done
