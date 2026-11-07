#!/bin/bash
cd /home/user/josan-app
BASE=8b38f205d; T=origin/coord/$1; shift
S=/tmp/claude-0/-home-user-josan-app/9d37302e-cf6f-5ce4-aca7-85c234d6ce7b/scratchpad/w; mkdir -p $S
blob(){ git rev-parse -q --verify "$1:$2" 2>/dev/null || echo none; }
: > $S/seen
for A in "$@"; do
  MB=$(git merge-base $A $BASE)
  for F in $(git diff --name-only $MB $A); do
    echo "$F" >> $S/seen
    b=$(blob $BASE $F); m=$(blob $MB $F); a=$(blob $A $F); t=$(blob $T $F)
    if [ "$t" = "$a" ]; then continue; elif [ "$b" = "$m" ]; then st=DIFF; elif [ "$t" = "$b" ]; then st=BASEKEPT;
    else
      st=UNION-MAN
      if [ $m != none ] && [ $b != none ] && [ $a != none ] && [ $t != none ]; then
        git cat-file -p $m > $S/m; git cat-file -p $b > $S/b; git cat-file -p $a > $S/a
        if git merge-file -p $S/b $S/m $S/a > $S/r 2>/dev/null; then
          if [ "$(git hash-object $S/r)" = "$t" ]; then st=UNION-AUTO-OK; else st=UNION-AUTO-DIFFERS; fi
        else st=UNION-CONFLIT; fi
      fi
    fi
    echo "$A $st $F"
  done
done | sort -u
sort -u $S/seen > $S/seen2
git diff --name-only $BASE $T | sort | comm -23 - $S/seen2 | sed 's/^/EXTRA /'
