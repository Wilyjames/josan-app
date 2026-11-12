#!/usr/bin/env bash
# Régénère la partie automatique de UEBERGABE-M3-AN-M2.md à partir de ce qui est POUSSÉ.
# Usage (depuis un clone de josan-app) : bash gen-uebergabe.sh > UEBERGABE-AUTO.md
set -u
git fetch -q origin 'refs/heads/m3/*:refs/remotes/origin/m3/*' coord/train-ecrans-5 coord/bus-1111 2>/dev/null
echo "# PASSATION M3 → M2 — partie AUTOMATIQUE (régénérée $(date -u +%d.%m\ %H:%MZ))"
echo
echo "Prod : coord/train-ecrans-5 @$(git rev-parse --short=10 origin/coord/train-ecrans-5)"
echo
echo "## Têtes poussées des branches m3/* (les plus récentes d'abord)"
echo "| branche | tête | dernier push | devant/derrière prod | dernier commit |"
echo "|---|---|---|---|---|"
for r in $(git for-each-ref --sort=-committerdate --format='%(refname:short)' refs/remotes/origin/m3/); do
  b=${r#origin/}
  lr=$(git rev-list --left-right --count origin/coord/train-ecrans-5...$r 2>/dev/null | awk '{print $2"/"$1}')
  echo "| $b | $(git rev-parse --short=10 $r) | $(git log -1 --format=%cr $r) | $lr | $(git log -1 --format=%s $r | cut -c1-90 | tr '|' '/') |"
done
echo
echo "## POINT D'ARRÊT de chaque branche (extrait de RAPPORT-*.md à sa tête)"
for r in $(git for-each-ref --sort=-committerdate --format='%(refname:short)' refs/remotes/origin/m3/); do
  b=${r#origin/}; f="RAPPORT-${b//\//-}.md"; git cat-file -e "$r:$f" 2>/dev/null || f=""
  [ -z "$f" ] && continue
  sec=$(git show $r:$f | awk 'toupper($0) ~ /POINT D.ARR/ && !p {p=1} p {print; n++} n>=60 {exit}')
  [ -z "$sec" ] && continue
  echo
  echo "### ${r#origin/} — $f"
  echo "$sec"
done
echo
echo "## Messages bus « UEBERGABE » reçus par M3"
git log origin/coord/bus-1111 --since='6 hours ago' --format='- %s' | grep -i 'UEBERGABE' | head -40
