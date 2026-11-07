#!/bin/bash
# Veille ctd : les 5 migrations. Posée (dans coord/hotfix-accueil) → la version de la prod fait foi ;
# sinon la tête de branche la plus récente. Un fichier de branche qui diffère d'une version posée → DIVERGENCE.
cd /home/user/josan-app; S=/tmp/claude-0/-home-user-josan-app/6cecb37c-8254-5183-b4b7-aba22ec7dc12/scratchpad/ctd
git fetch -q origin coord/hotfix-accueil '+refs/heads/coord/ma-checkin-ns*:refs/remotes/origin/coord/ma-checkin-ns*' '+refs/heads/coord/team-*:refs/remotes/origin/coord/team-*' '+refs/heads/coord/wache-sonden*:refs/remotes/origin/coord/wache-sonden*' 2>&1 | tail -1
mkdir -p $S/sql; P=origin/coord/hotfix-accueil; RX="/(20261108208000|20261108208100|20261108203100|20261108203200|20261108209950)_"
pose() { git ls-tree --name-only $P supabase/migrations/ | grep -E "$RX"; }
put() { git show $1:$2 > $S/sql/$(basename $2).new; if ! cmp -s $S/sql/$(basename $2).new $S/sql/$(basename $2); then echo "NOUVEAU/CHANGÉ $(basename $2) sur $1 $(git rev-parse --short $1)"; mv $S/sql/$(basename $2).new $S/sql/$(basename $2); else rm $S/sql/$(basename $2).new; fi; }
POSE=$(pose)
for b in $(git for-each-ref --sort=committerdate --format='%(refname:short)' refs/remotes/origin/coord/ma-checkin-ns* refs/remotes/origin/coord/team-* refs/remotes/origin/coord/wache-sonden*); do
  for f in $(git ls-tree --name-only $b supabase/migrations/ | grep -E "$RX"); do
    if echo "$POSE" | grep -qx "$f"; then
      [ "$(git rev-parse $b:$f)" != "$(git rev-parse $P:$f)" ] && echo "DIVERGENCE $(basename $f) : $b $(git rev-parse --short $b) ≠ version posée"
    else put $b $f; fi
  done
done
for f in $POSE; do put $P $f; done
echo "posées : $(echo $POSE | tr ' ' '\n' | sed 's|.*/||; s|_.*||' | tr '\n' ' ')"
