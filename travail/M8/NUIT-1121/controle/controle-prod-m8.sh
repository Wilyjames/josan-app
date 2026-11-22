#!/usr/bin/env bash
# CONTRÔLE « TOUT LE TRAVAIL DE LA NUIT EST EN PROD » — ordre du propriétaire à F3 (M8), 21.11 ~04:34Z.
# Lecture seule : ne pose rien, n'écrit rien en base, ne pousse rien. Se lance depuis un clone de josan-app.
#
#   bash controle-prod-m8.sh <commit servi par la prod> [fichier des clés lues dans la carte de prod]
#
# 1er argument : le commit dont le build tourne en prod (celui que M6 vient de poser).
# 2e argument (facultatif) : un fichier « clé<TAB>valeur », une ligne par clé de la carte read_from de prod.
#                            Sans lui, toute clé _1121 du code compte « non allumée ».
#
# La liste des lots n'est PAS écrite ici : elle est relue à chaque passage sur le dépôt
# (toutes les branches m8/nuit-*-1121). Une branche neuve entre donc seule dans le contrôle ; aucune ne s'oublie.
#
# Sortie 0 : tout est en prod, tout est allumé (ou excepté par écrit par le propriétaire / M3).
# Sortie 1 : il reste du travail hors prod, ou une clé éteinte. La nuit n'est PAS close.
set -u
PROD="${1:?commit de la prod manquant}"; CARTE="${2:-}"
# 22.11 (M8) : une carte en JSON ({"clé":"valeur",…}) est convertie en « clé<TAB>valeur » ; sans carte, la partie clés N'EST PAS mesurée.
if [ -n "$CARTE" ] && [ -f "$CARTE" ] && [ "$(head -c1 "$CARTE")" = "{" ]; then T="$(mktemp)"; python3 -c 'import json,sys; [print(k+"\t"+str(v)) for k,v in json.load(open(sys.argv[1])).items()]' "$CARTE" > "$T" && CARTE="$T"; fi
[ -z "$CARTE" ] && echo "ATTENTION : aucune carte donnée — la partie « clés » ci-dessous n'est pas mesurée (toutes « absentes » par défaut)."
ICI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; EXC="$ICI/EXCEPTIONS.tsv"; PLAN="$ICI/PLAN.tsv"
# PLAN.tsv (tenu par F3, une ligne par tête ou lot SEUL que M6 a promis de poser) : « étiquette<TAB>branche ou commit ».
# Une branche HORS PROD contenue dans une tête du plan est « PRÉVUE » ; contenue dans AUCUNE, elle est « OUBLIÉE ».
git fetch -q origin '+refs/heads/m8/*:refs/remotes/origin/m8/*' '+refs/heads/m6/*:refs/remotes/origin/m6/*' '+refs/heads/m3/*:refs/remotes/origin/m3/*' || { echo "fetch refusé"; exit 1; }
# 22.11 01:58Z (CTRL m51z) : le périmètre ne couvrait que m8/nuit-* — n°438 (m3/smart-fin-1121) et deux branches m6/hf3b
# y échappaient. Désormais : toute branche m8/*, m3/*, m6/* (hors piles m6/pile-*, qui sont des têtes et non des lots),
# poussée dans les 48 dernières heures.
git cat-file -e "$PROD^{commit}" 2>/dev/null || git fetch -q origin "$PROD" || { echo "commit de prod introuvable : $PROD"; exit 1; }
PROD="$(git rev-parse "$PROD^{commit}")"
exception() { [ -f "$EXC" ] && awk -F'\t' -v b="$1" '$1==b && ($3=="proprietaire" || $3=="M3" || $3=="strategie-3sur3") && $4!="" {print $2" — "$3" ("$4")"; f=1} END{exit !f}' "$EXC"; }
proposee()  { [ -f "$EXC" ] && awk -F'\t' -v b="$1" '$1==b {print $2" — proposé par "$3" ("$4")"; f=1} END{exit !f}' "$EXC"; }
prevu() { [ -f "$PLAN" ] || return 1; while IFS=$'\t' read -r lab ref; do case "$lab" in ""|\#*) continue;; esac
  c="$(git rev-parse -q --verify "origin/$ref^{commit}" 2>/dev/null || git rev-parse -q --verify "$ref^{commit}" 2>/dev/null)" || continue
  git merge-base --is-ancestor "$1" "$c" 2>/dev/null && { echo "$lab"; return 0; }; done < "$PLAN"; return 1; }
ok=0; man=0; exc=0; tot=0; oub=0; MANQUE=""; EXCEP=""; OUBLI=""
LIMITE=$(( $(date +%s) - ${FENETRE_H:-48}*3600 ))   # FENETRE_H (heures), 48 par défaut
for r in $(git for-each-ref --format='%(committerdate:unix) %(refname:short)' 'refs/remotes/origin/m8' 'refs/remotes/origin/m6' 'refs/remotes/origin/m3' | awk -v t=$LIMITE '$1>t{print $2}' | grep -v '^origin/m6/pile-' | sort); do
  b="${r#origin/}"; h="$(git rev-parse "$r")"; tot=$((tot+1))
  if git merge-base --is-ancestor "$h" "$PROD" 2>/dev/null; then ok=$((ok+1)); continue; fi
  # repris à l'identique sous un autre commit (cherry-pick) : aucun commit de la branche ne manque à la prod
  if [ -z "$(git cherry "$PROD" "$h" 2>/dev/null | grep '^+')" ]; then ok=$((ok+1)); continue; fi
  mb="$(git merge-base "$h" "$PROD" 2>/dev/null)"
  app="$(git diff --name-only "$mb" "$h" 2>/dev/null | grep -vcE '(__tests__|\.test\.|^docs/)')"
  genre="app, $app fichier(s)"; [ "$app" = 0 ] && genre="bancs / docs seuls"
  if e="$(exception "$b")"; then exc=$((exc+1)); EXCEP="$EXCEP\n  EXCEPTÉ   $b @${h:0:10} — $e"; continue; fi
  p="$(proposee "$b" || true)"; man=$((man+1))
  if pl="$(prevu "$h")"; then MANQUE="$MANQUE\n  HORS PROD $b @${h:0:10} ($genre) · PRÉVU dans $pl${p:+ · $p — NON CONFIRMÉ}"
  else oub=$((oub+1)); OUBLI="$OUBLI\n  OUBLIÉ    $b @${h:0:10} ($genre) — dans AUCUNE tête du plan${p:+ · $p — NON CONFIRMÉ}"; fi
done
echo "CONTRÔLE M8 · prod = ${PROD:0:10} · $(date -u +%Y-%m-%dT%H:%M:%SZ)"
echo "branches de la nuit (m8/*, m3/*, m6/* hors piles, 48 h) : $tot · en prod : $ok · exceptées par écrit : $exc · HORS PROD : $man (dont OUBLIÉES, dans aucune tête du plan : $oub)"
[ -n "$OUBLI" ] && printf "$OUBLI\n"; [ -n "$MANQUE" ] && printf "$MANQUE\n"; [ -n "$EXCEP" ] && printf "$EXCEP\n"
# Les clés de la nuit présentes dans le code servi : un lot sous clé éteinte est posé mais personne ne le voit.
eteintes=0; plan=0; ncles=0; ETEINT=""
for k in $(git grep -ohE "[a-z0-9_]+:[a-z0-9_]+_1121" "$PROD" -- src ':!src/**/__tests__/**' ':!src/__tests__/**' | sort -u); do
  ncles=$((ncles+1)); v=""; [ -n "$CARTE" ] && [ -f "$CARTE" ] && v="$(awk -F'\t' -v k="$k" '$1==k {print $2}' "$CARTE")"
  [ "$v" = "an" ] && continue
  if e="$(exception "$k")"; then case "$e" in PLANIFI*) plan=$((plan+1)); ETEINT="$ETEINT\n  PLANIFIÉE $k — $e";; *) ETEINT="$ETEINT\n  EXCEPTÉE  $k — $e";; esac; continue; fi   # 22.11 : une clé PLANIFIÉE reste ouverte jusqu'à son allumage
  eteintes=$((eteintes+1)); ETEINT="$ETEINT\n  ÉTEINTE   $k (carte : « ${v:-absente} »)"
done
# 22.11 07:16Z (M3 jwdi) : les 432 lots de l audit yml2 (AUDIT-432-yml2.tsv), SANS fenêtre de temps. Un lot est clos s il est
# en prod (ancêtre ou cherry vide) ou excepté par écrit (M3/propriétaire, décision E2 comprise). Sinon : OUVERT, et la nuit n est pas close.
ACACHE="${CACHE_DIR:-$HOME/.cache/controle-m8}/audit-${PROD:0:12}.tsv"; mkdir -p "$(dirname "$ACACHE")"; AOK=""
AUD="$ICI/AUDIT-432-yml2.tsv"; aok=0; aexc=0; aouv=0; aint=0; AOUV=""
if [ -f "$AUD" ] && [ -z "${SANS_AUDIT:-}" ]; then while IFS=$'\t' read -r d b t n g; do case "$d" in ""|\#*) continue;; esac
  h="$(git rev-parse -q --verify "origin/$b^{commit}" 2>/dev/null)" || { git fetch -q origin "+refs/heads/$b:refs/remotes/origin/$b" 2>/dev/null; h="$(git rev-parse -q --verify "origin/$b^{commit}" 2>/dev/null)"; } || { aint=$((aint+1)); AOUV="$AOUV\n  INTROUVABLE $b @$t"; continue; }
  # cache par (prod, tête) : le résultat ne change pas tant que ni la prod ni la tête ne bougent (24 min sans cache, 22.11)
  r="$(awk -F'\t' -v h="$h" '$1==h{print $2}' "$ACACHE" 2>/dev/null | tail -1)"
  if [ -z "$r" ]; then r=hors; { git merge-base --is-ancestor "$h" "$PROD" 2>/dev/null || [ -z "$(git cherry "$PROD" "$h" 2>/dev/null | grep '^+')" ]; } && r=prod; printf '%s\t%s\n' "$h" "$r" >> "$ACACHE"; fi
  if [ "$r" = prod ]; then aok=$((aok+1)); AOK="$AOK\n  EN PROD   $b @${h:0:10} ($g, $d)"; continue; fi
  if exception "$b" >/dev/null; then aexc=$((aexc+1)); continue; fi
  aouv=$((aouv+1)); AOUV="$AOUV\n  OUVERT    $b @${h:0:10} ($g, $d)"
done < "$AUD"
echo "audit yml2 (432, sans fenêtre) : en prod $aok · exceptés par écrit $aexc · OUVERTS sans décision $aouv · introuvables $aint"
[ -n "${AUDIT_DETAIL:-}" ] && { [ -n "$AOK" ] && printf "$AOK\n"; [ -n "$AOUV" ] && printf "$AOUV\n"; }; fi
man=$((man+aouv+aint))
echo "clés de la nuit dans le code servi : $ncles · éteintes sans exception : $eteintes · planifiées (éteintes, ouvertes) : $plan"
[ -n "$ETEINT" ] && printf "$ETEINT\n"
if [ "$man" -eq 0 ] && [ "$eteintes" -eq 0 ] && [ "$plan" -eq 0 ]; then echo "VERDICT : TOUT EST EN PROD — la nuit peut être close."; exit 0; fi
echo "VERDICT : PAS CLOS — $man branche(s) hors prod (dont $oub OUBLIÉE(S)), $eteintes clé(s) éteinte(s) sans exception, $plan planifiée(s) non allumée(s)."; [ "$oub" -gt 0 ] && exit 2; exit 1
