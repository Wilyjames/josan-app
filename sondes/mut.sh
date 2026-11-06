#!/bin/bash
# $1 nom  $2 fichier  $3 perl-subst  $4.. tests
n=$1; f=$2; p=$3; shift 3
cp $f /tmp/claude-0/-home-user-josan-app/09b8a0ae-deae-5842-8d69-782962e82fd7/scratchpad/orig.bak
perl -0pi -e "$p" $f
if cmp -s $f /tmp/claude-0/-home-user-josan-app/09b8a0ae-deae-5842-8d69-782962e82fd7/scratchpad/orig.bak; then echo "$n : MUTATION NON APPLIQUEE"; exit; fi
res=""
for t in "$@"; do r=$(TZ=Europe/Berlin npx vitest run $t 2>&1 | grep -E "^ +Tests " ); res="$res | $(basename $t): $r"; done
git checkout -q -- $f
echo "$n $res"
