#!/bin/bash
# Veille ctd : cherche les 5 migrations sur les branches de B, les extrait dans sql/ (la tête la plus récente gagne).
cd /home/user/josan-app; S=/tmp/claude-0/-home-user-josan-app/6cecb37c-8254-5183-b4b7-aba22ec7dc12/scratchpad/ctd
git fetch -q origin '+refs/heads/coord/ma-checkin-ns*:refs/remotes/origin/coord/ma-checkin-ns*' '+refs/heads/coord/team-chat*:refs/remotes/origin/coord/team-chat*' '+refs/heads/coord/wache-sonden*:refs/remotes/origin/coord/wache-sonden*' 2>&1 | tail -1
mkdir -p $S/sql
for b in $(git for-each-ref --sort=committerdate --format='%(refname:short)' refs/remotes/origin/coord/ma-checkin-ns* refs/remotes/origin/coord/team-chat* refs/remotes/origin/coord/wache-sonden*); do
  for f in $(git ls-tree --name-only $b supabase/migrations/ | grep -E "/(20261108208000|20261108208100|20261108203100|20261108203200|20261108209950)_"); do
    git show $b:$f > $S/sql/$(basename $f).new
    if ! cmp -s $S/sql/$(basename $f).new $S/sql/$(basename $f); then echo "NOUVEAU/CHANGÉ $(basename $f) sur $b $(git rev-parse --short $b)"; mv $S/sql/$(basename $f).new $S/sql/$(basename $f); else rm $S/sql/$(basename $f).new; fi
  done
done
ls $S/sql
