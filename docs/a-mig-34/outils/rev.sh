#!/bin/bash
# usage: rev.sh <tag> <branche> ; pose les migrations propres à la branche (vs train-ecrans-5) sur n28, rejeu, diff, bancs qui citent la version
pg_isready -q -h /tmp/pg424 -p 54424 || { rm -f /tmp/pg424/data/postmaster.pid; su postgres -c "/usr/lib/postgresql/16/bin/pg_ctl -D /tmp/pg424/data -l /tmp/pg424/pgX.log -o '-p 54424 -k /tmp/pg424' start -w" >/dev/null; }
T=$1; B=origin/$2; R=/tmp/pg424/rv/$T; rm -rf "${R:?}"; mkdir -p $R
cd /home/user/josan-app
fs=$(git diff --name-only --diff-filter=AMR origin/coord/train-ecrans-5...$B -- supabase/migrations | sort)
P="psql -h /tmp/pg424 -p 54424 -U postgres"
$P -qc "drop database if exists rv_$T" -c "create database rv_$T template n28" 2>&1 | grep -v NOTICE
for f in $fs; do git show $B:$f > $R/$(basename $f); echo "$(md5sum < $R/$(basename $f) | cut -c1-32) $(basename $f)"; done
for f in $(ls $R/*.sql 2>/dev/null); do $P -v ON_ERROR_STOP=1 -q -1 -d rv_$T -f $f > $R/pose.log 2>&1 || { echo "ÉCHEC pose $(basename $f)"; grep -i error $R/pose.log | head -3; }; done
$P -At -d rv_$T -f /tmp/pg424/snap.sql > $R/a
for f in $(ls $R/*.sql 2>/dev/null); do $P -v ON_ERROR_STOP=1 -q -1 -d rv_$T -f $f > $R/rej.log 2>&1 || { echo "ÉCHEC rejeu $(basename $f)"; grep -i error $R/rej.log | head -3; }; done
$P -At -d rv_$T -f /tmp/pg424/snap.sql > $R/b
echo "rejeu diff: $(diff $R/a $R/b | wc -l)"
tests=$(for t in $(git diff --name-only --diff-filter=AMR origin/coord/train-ecrans-5...$B | grep -E '\.test\.jsx?$' | sort -u); do git show $B:$t | grep -qE "playwright|chromium|puppeteer" && echo "EXCLU (navigateur) $t" >&2 || echo $t; done)
echo "bancs: $(echo $tests | wc -w)"
W=/tmp/pg424/wt_$T; rm -rf "${W:?}"; git worktree add -q --detach $W $B && ln -s /home/user/josan-app/node_modules $W/node_modules
(cd $W && env -u VITE_SUPABASE_URL -u VITE_SUPABASE_KEY $(env | grep -oE "^VITE_SUPABASE_[A-Z_]+" | sed "s/^/-u /") timeout 550 npx vitest run $tests 2>&1 | grep -E 'Test Files|Tests |FAIL' | head -8)
git worktree remove --force $W
