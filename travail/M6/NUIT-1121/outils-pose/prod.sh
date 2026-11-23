#!/usr/bin/env bash
# prod.sh <tag> <sha10> <base10> <carte-avant.json> : pose PROD d'une pile SANS migration neuve : arbre, carte avant = dernière relue, deploy, carte INCHANGÉE, cmp 1b24 HEAD + base→sha, +5. Aucun DELETE.
set -u
S=/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad; B=/home/user/bus; C=$B/travail/M4/controle
tag=$1; sha=$2; base=$3; AV=$4; W=/home/user/wt-$tag
cd /home/user/josan-app
[ -z "$(git diff --name-only $base $sha -- supabase/migrations)" ] || { echo "STOP migration neuve"; exit 2; }
[ -d $W ] || git worktree add -q --detach $W $sha
[ "$(git -C $W rev-parse --short=10 HEAD)" = $sha ] && [ -z "$(git -C $W status --porcelain)" ] || { echo "STOP arbre"; exit 2; }
[ -e $W/node_modules ] || ln -s /home/user/wt-1900/node_modules $W/node_modules
cd /home/user/wt-pose
REPO=/home/user/wt-pose node $B/outils/m4/carte-md5.mjs production $S/t3/carte-avant-$tag.json; cmp -s $S/t3/carte-avant-$tag.json $AV || { echo "STOP carte avant ≠ $AV"; exit 3; }
T=$(date -u +%Y-%m-%dT%H:%M:%SZ); echo "POSE PROD $tag $T"
cd $W && t0=$(date -u +%T.%3NZ) && npm run -s deploy > $S/t3/deploy-prod-$tag.log 2>&1; rc=$?; echo "deploy PROD $t0 → $(date -u +%T.%3NZ) code $rc"; grep -iE "Version ID" $S/t3/deploy-prod-$tag.log | tail -1
[ $rc = 0 ] || { echo "STOP deploy prod"; exit 6; }
cd /home/user/wt-pose; REPO=/home/user/wt-pose node $B/outils/m4/carte-md5.mjs production $C/carte-prod-$tag-$sha-plus5.json; cmp -s $C/carte-prod-$tag-$sha-plus5.json $S/t3/carte-avant-$tag.json && echo "carte INCHANGÉE" || echo "STOP carte changée"
cd /home/user/wt-skript && echo "cmp prod 1b24 HEAD : $(timeout 400 node scripts/daten/cmp-paie-nov.mjs 1b24a72e31 HEAD --monde production --monat 2026-11 2>&1 | tail -1)" && echo "cmp prod $base→$sha : $(timeout 400 node scripts/daten/cmp-paie-nov.mjs $base $sha --monde production --monat 2026-11 2>&1 | tail -1)"
bash $S/plus5c.sh "$(date -u -d "$T +5 min" +%Y-%m-%dT%H:%M:%SZ)" $S/plus5-$tag.txt; O=$S/plus5-$tag.txt
e=$(grep -E "^\s+[0-9]+ (\||POST|GET|PATCH|PUT|DELETE)" $O | grep -v "Hook ran successfully" | grep -viE "Invalid login credentials|auth/v1/token|Email link is invalid or has expired|One-time token not found|^\s+[0-9]+ \| duration: " | wc -l)
echo "$(date -u +%T)Z $tag +5 : $(grep -m1 -oE 'index-[A-Za-z0-9_-]+\.js' $O) ; erreurs hors hooks=$e ; 42501=$(grep -m1 '^42501:' $O | awk '{print $2}') ; $(grep -m1 '^cloches' $O | cut -c1-60)"
echo "FIN $tag"
