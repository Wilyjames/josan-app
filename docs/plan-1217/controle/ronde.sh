#!/bin/bash
# RONDE COORD2 — contrôle unique, à lancer à CHAQUE ronde depuis le bus (cwd = racine du bus).
# Sort 1 s'il y a une ACTION. Aucune lecture de fichier de paie : seulement le bus, des sha et des noms de branches.
# Usage : bash docs/plan-1217/controle/ronde.sh
export LC_ALL=C.UTF-8   # (a) sans cela, [ÊE] et É ne trouvent rien en locale POSIX
cd "$(git rev-parse --show-toplevel)" || exit 2
git fetch -q origin reprise/plan-1217 && git merge -q --no-edit FETCH_HEAD >/dev/null 2>&1
git fetch -q origin 'refs/heads/c3/*:refs/remotes/origin/c3/*' 'refs/heads/reprise/pose-1218-n-essai:refs/remotes/origin/reprise/pose-1218-n-essai' 2>/dev/null
P=$(head -1 docs/plan-1217/PROD-SHA); E=$(git rev-parse origin/reprise/pose-1218-n-essai)
T=$(git rev-parse -q --verify origin/c3/train-essai-5 || echo "")
ACT=0; act(){ echo "ACTION  $*"; ACT=1; }; info(){ echo "info    $*"; }
info "prod=${P:0:10} essai=${E:0:10} train5=${T:0:10}"
# 1. la prod servie = PROD-SHA ?
IDX=$(curl -s https://josan-cockpit.de/ | grep -oE 'index-[A-Za-z0-9_-]+\.js' | head -1)
grep -q "${IDX%.js}" docs/plan-1217/PROD-SHA && info "site sert $IDX (inscrit)" || act "site sert $IDX, absent de PROD-SHA"
# 2. PRÊT (PRETS.md + MESSAGES-C3) : dernier sha par branche
SRC="docs/plan-1217/PRETS.md docs/plan-1217/compte3/MESSAGES-C3.md"   # PRETS.md = source de vérité ; MESSAGES-C3 lu aussi par prudence
grep -hE 'PR[ÊE]T( \(| :| HOTFIX|\*\*)' $SRC | grep -viE 'REFUS|refusé|PAS ACCEPT|ATTENTE' | grep -oE '(c3|reprise)/[A-Za-z0-9._-]+ @[0-9a-f]{7,40}' | awk '{d[$1]=$2} END{for(b in d) print b, d[b]}' | sort > /tmp/ronde_prets.$$
echo "info    $(wc -l < /tmp/ronde_prets.$$) lots PRÊT lus (0 = ALERTE outil)"; [ -s /tmp/ronde_prets.$$ ] || act "ronde.sh n'a lu AUCUN PRÊT : outil ou locale cassé"
EXCLU=$(grep -hoE 'EXCLU[^|]{0,3}(c3|reprise)/[A-Za-z0-9._-]+' $SRC | grep -oE '(c3|reprise)/[A-Za-z0-9._-]+' | sort -u)
while read b s; do s=${s#@}; git cat-file -e "$s^{commit}" 2>/dev/null || { act "PRÊT $b @$s : sha inconnu (fetch ?)"; continue; }
  tete=$(git rev-parse -q --verify "origin/$b" 2>/dev/null)
  git merge-base --is-ancestor $s $P && continue
  git merge-base --is-ancestor $s $E && continue
  [ -n "$T" ] && git merge-base --is-ancestor $s $T && continue
  echo "$EXCLU" | grep -qx "$b" && continue
  grep -P "^$b\t${s:0:10}\t" docs/plan-1217/controle/destinations.tsv | grep -qvP "\tHOTFIX PROD[^\t]*\(PR" && continue   # une ligne « HOTFIX PROD (PRÊT …) » écrite par C3 n'est PAS un placement
  # PRÊT (train 6 …) avec lot_fini CONTROLE-OK sur ce sha = placé au train 6
  grep -qE "PR[ÊE]T \(train [67][^)]*\).{0,300}$b @${s:0:10}" docs/plan-1217/PRETS.md && grep -P "\t$b\t${s:0:10}" docs/plan-1217/controle/FILE-PROD.tsv | grep -q CONTROLE-OK && continue
  # train 6 : un PRÊT (train 6) contenu dans le dernier train 6 annoncé est placé
  T6=$(grep -P "^c3/train-essai-6\t" docs/plan-1217/controle/destinations.tsv | tail -1 | cut -f2)
  [ -n "$T6" ] && git merge-base --is-ancestor $s $T6 2>/dev/null && continue
  # (b) hotfix prod : seulement le sha qui suit directement « HOTFIX PROD … <branche> @ »
  if grep -hoE "HOTFIX PROD[^@]{0,120}$b @[0-9a-f]{7,40}" $SRC | grep -q "@${s:0:10}"; then
    git merge-base --is-ancestor $P $s && act "HOTFIX PROD À DÉPLOYER : $b @$s" || act "HOTFIX $b @${s:0:10} NE CONTIENT PAS la prod ${P:0:10} → renvoyer au compte 3 (fusionner la prod en avant)"; continue; fi
  act "PRÊT hors prod/essai/train5 : $b @$s"
done < /tmp/ronde_prets.$$
# 3. lot_fini : chaque PRÊT doit avoir une ligne CONTROLE-OK sur son sha
while read b s; do s=${s#@}; s10=${s:0:10}
  git merge-base --is-ancestor $s $P 2>/dev/null && continue
  echo "$EXCLU" | grep -qx "$b" && continue   # (c)
  grep -P "\t$b\t$s10" docs/plan-1217/controle/FILE-PROD.tsv | grep -q CONTROLE-OK || act "lot_fini manquant : $b $s10"
done < /tmp/ronde_prets.$$; rm -f /tmp/ronde_prets.$$
# 4. branches c3 sans destination (ni prod, ni essai, ni train5, ni verdict écrit)
for r in $(git for-each-ref --format='%(refname:short)' refs/remotes/origin/c3/); do b=${r#origin/}; s=$(git rev-parse $r)
  git merge-base --is-ancestor $s $P || git merge-base --is-ancestor $s $E || { [ -n "$T" ] && git merge-base --is-ancestor $s $T; } && continue
  grep -qP "^$b\t${s:0:10}\t" docs/plan-1217/controle/destinations.tsv && continue   # destination inscrite pour CE sha
  # n°77 : contenu dans la tête VIVANTE de c3/train-essai-6 = placé au train 6 (plus d'inscription à la main)
  T6L=$(git rev-parse -q --verify origin/c3/train-essai-6 2>/dev/null); [ -n "$T6L" ] && [ "$b" != "c3/train-essai-6" ] && git merge-base --is-ancestor $s $T6L && continue
  # n°47-7 : lot du train 5 dont C3 a lui-même fait le lot_fini OK sur CE sha → placé (pas de double contrôle)
  grep -qE "PR[ÊE]T \(train 5[^)]*\) $b @" docs/plan-1217/PRETS.md && grep -P "\t$b\t${s:0:10}" docs/plan-1217/controle/FILE-PROD.tsv | grep -q CONTROLE-OK && continue
  # n°77 : idem pour un PRÊT (train 6) sur CE sha avec lot_fini CONTROLE-OK : placé (en attente de fusion par K-TRAIN-6)
  grep -qE "PR[ÊE]T \(train [67][^)]*\).{0,300}$b @${s:0:10}" docs/plan-1217/PRETS.md && grep -P "\t$b\t${s:0:10}" docs/plan-1217/controle/FILE-PROD.tsv | grep -q CONTROLE-OK && { info "PRÊT train 6/7, à fusionner : $b ${s:0:10}"; continue; }
  grep -qE "$b.*(REMPLAC|ABANDON|EXCLU|NON PROUV|ÉCART)" $SRC docs/plan-1217/compte3/ORDRES-C3.md && continue   # verdict définitif écrit
  age=$(( ( $(date +%s) - $(git log -1 --format=%ct $s) ) / 60 ))
  if [ $age -lt 90 ]; then info "en cours (${age} min) : $b ${s:0:10}"; continue; fi   # travail actif : pas oublié
  act "branche OUBLIÉE (sans destination, immobile depuis ${age} min) : $b ${s:0:10} (lot_fini puis ligne dans controle/destinations.tsv)"
done
# 4b. ancienneté : un TRAIN-PRÊT doit contenir l'essai ET la prod actuels
grep -hoE 'TRAIN-PR[ÊE]T[^@]{0,80}@[0-9a-f]{7,40}' docs/plan-1217/PRETS.md | tail -1 | grep -oE '[0-9a-f]{7,40}$' | while read t; do
  git cat-file -e "$t^{commit}" 2>/dev/null || continue
  git merge-base --is-ancestor $t $E && continue
  git merge-base --is-ancestor $E $t || act "dernier TRAIN-PRÊT ${t:0:10} ne contient pas l'essai ${E:0:10}"
  git merge-base --is-ancestor $P $t || info "dernier TRAIN-PRÊT ${t:0:10} ne contient pas la prod ${P:0:10} (fusion de la prod à faire à la pose)"
done
# 5. BESOIN COORD2 des 2 dernières heures non soldés (à lire)
git log --since='2 hours ago' -p -- docs/plan-1217/compte3/MESSAGES-C3.md docs/plan-1217/PRETS.md | grep -E '^\+.*BESOIN( COORD2)?' | grep -viE 'LEVÉ|fait' | cut -c2-200 | sed 's/^/LIRE    /'
[ $ACT = 0 ] && echo "RONDE OK : rien à faire" || echo "RONDE : ACTIONS CI-DESSUS"
exit $ACT
