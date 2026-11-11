#!/bin/bash
# corrections de fautes des parcours 001-035 vues dans les sujets de commit des branches propriétaires
cd /home/user/josan-app || exit 1
B=$(git ls-remote --heads origin 2>/dev/null | awk '{print $2}' | sed 's#refs/heads/##' | grep -E '^a/(rev-|lot-|korr|corr|mod-(maB3|koordination|dispoteam|projekte))')
git fetch -q origin $B 2>/dev/null
for b in $B; do
  git log --format="%h %s" origin/claude/coord-trains-27-28-pamhni..origin/$b 2>/dev/null | grep -E "P0(0[1-9]|[12][0-9]|3[0-5])[-‑ ]" | sed "s#^#$b | #" | cut -c1-230
done
