#!/usr/bin/env bash
# refonte.sh <base> : pour chaque wagon SORTI du 31, mesure la refonte au 32.
# Un wagon sorti se refond sur une base qui porte SON REVERT : le fondre tel quel
# donne des modify/delete partout. La voie juste est : defaire le revert, PUIS fondre.
# On mesure les deux pas, en objet detache. Aucune branche touchee, rien pousse.
cd /home/user/josan-app
B="${1:-9c454eceb4}"
W="r28:37d6294bc6:d57540dc9a c-antraege2:c2f5b6f124:5eb26ef303 rev-rechte:ca7709ef22:0759405efd
s-realtime:0f0abbcc77:5132952ce2 u-app2:4f40f5414e:bfb86552d9,13ac7dd8e0 s-komm:32b85295b7:0a4f610a18
s-index:c73efe93d0:5b94c05323 rev-notifications:81237a0a5d:0744b2fa28 rev-todo:25e755ef63:ce7ca72394
rev-verlauf:2af3435417:b7756d1aef rev-ln:26d9fa1e88:e9ea362edd lot-d:ae368f2b0b:81641884aa
l-woche:c57aaf068d:bbf82f64d4 rev-fuhrpark:24cf919747:ee95dc3f40 lot-h:e6b35ddcbc:34e8c84881
rev-ma-design:7a09d56683:a4812a9a8b"
WT=$(mktemp -d); trap 'cd /home/user/josan-app; git worktree remove --force "$WT" 2>/dev/null; rm -rf "$WT"' EXIT
git worktree add -q --detach "$WT" "$B" || exit 1
printf '  %-18s %-12s %-22s %s\n' WAGON TETE 'DEFAIRE LE REVERT' 'PUIS FONDRE'
for w in $W; do
  n=$(echo "$w" | cut -d: -f1); h=$(echo "$w" | cut -d: -f2); rl=$(echo "$w" | cut -d: -f3)
  ( cd "$WT" && git checkout -q -f --detach "$B" && git clean -qfd ) 2>/dev/null
  ETAT1=OK
  for r in $(echo "$rl" | tr ',' ' '); do
    ( cd "$WT" && git revert -n "$r" >/dev/null 2>&1 ) || { ETAT1="CONFLIT sur $r"; break; }
  done
  if [ "$ETAT1" != OK ]; then printf '  %-18s %-12s %-22s %s\n' "$n" "$h" "$ETAT1" "-"; continue; fi
  T=$( cd "$WT" && git write-tree 2>/dev/null )
  [ -z "$T" ] && { printf '  %-18s %-12s %-22s %s\n' "$n" "$h" "ARBRE ILLISIBLE" "-"; continue; }
  C=$(git commit-tree "$T" -p "$B" -m "mesure A.file (detache)")
  if git merge-tree --write-tree "$C" "$h" >/dev/null 2>&1; then M=PROPRE; else
    M="CONF: $(git merge-tree --write-tree "$C" "$h" 2>&1 | grep -cE '^CONFLICT') conflit(s)"
  fi
  printf '  %-18s %-12s %-22s %s\n' "$n" "$h" "propre" "$M"
done
