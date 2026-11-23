#!/usr/bin/env bash
# staging-gen.sh <tag> <branche> <sha10> <base10> : pile SANS migration neuve → deploy:staging + cmp-paie base→sha staging.
set -u
S=/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad; tag=$1; br=$2; sha=$3; base=$4; W=/home/user/wt-$tag
echo "$(date -u +%T)Z début $tag"
cd /home/user/josan-app && git fetch -q origin $br && [ "$(git rev-parse --short=10 FETCH_HEAD)" = $sha ] || { echo "STOP tête distante ≠"; exit 2; }
[ -z "$(git diff --name-only $base $sha -- supabase/migrations)" ] || { echo "STOP migration neuve"; exit 2; }
[ -d $W ] || git worktree add -q --detach $W $sha
[ "$(git -C $W rev-parse --short=10 HEAD)" = $sha ] && [ -z "$(git -C $W status --porcelain)" ] || { echo "STOP arbre"; exit 2; }
[ -e $W/node_modules ] || ln -s /home/user/wt-1900/node_modules $W/node_modules
cd $W && t0=$(date -u +%T.%3NZ) && npm run -s deploy:staging > $S/t3/deploy-staging-$tag.log 2>&1; rc=$?; echo "deploy STAGING $t0 → $(date -u +%T.%3NZ) code $rc"; grep -iE "Version ID" $S/t3/deploy-staging-$tag.log | tail -1
[ $rc = 0 ] || { echo "STOP deploy"; exit 6; }
echo "disque : $(df -h / | tail -1 | awk '{print $4}')"
cd /home/user/wt-skript && echo "cmp staging : $(timeout 500 node scripts/daten/cmp-paie-nov.mjs $base $sha --monde staging --monat 2026-11 2>&1 | tail -3 | tr '\n' ' ')"
echo "$(date -u +%T)Z FIN STAGING $tag"
