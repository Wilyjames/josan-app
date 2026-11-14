#!/bin/bash
# usage: g.sh mot...   -> premiere occurrence hors tests dans la prod
cd /home/user/josan-app; P=origin/coord/train-ecrans-5
for k in "$@"; do
r=$(git grep -n -F -- "$k" $P -- src supabase ':!**/__tests__/**' ':!**/*.test.js' ':!**/*.test.mjs' 2>/dev/null | head -1 | sed "s|^$P:||" | cut -c1-140)
[ -z "$r" ] && r=$(git grep -n -F -- "$k" $P -- src supabase 2>/dev/null | head -1 | sed "s|^$P:||" | sed 's/^/(test) /' | cut -c1-140)
echo "[$k] ${r:-AUCUN}"
done
