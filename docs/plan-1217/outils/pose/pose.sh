#!/bin/bash
# ============================================================
#  pose.sh : LA SEULE façon de mettre une version en ligne (COORD2, ordre du Chef du 23.12. : « que rien ne soit oublié,
#  que tout ce qui est programmé entre véritablement en production »).
#
#    pose.sh vor     <worktree>                  avant : arbre propre et poussé, contient la production, migrations manquantes, page, registre (--tor)
#    pose.sh staging <worktree> [version …]      migrations nommées, dans l'ordre donné, puis l'app en staging, puis les contrôles
#    pose.sh prod    <worktree> [version …]      la même chose en production, dans les 30 minutes qui suivent le staging
#    pose.sh nach    <worktree> "<nom : quoi>"   PROD-SHA, état réel relu en base, registre refait, bus poussé
#
#  Chaque pas écrit « ok » ou s'arrête. Une migration qui manque et n'est pas nommée arrête tout : elle ne peut plus être oubliée.
#  SANS_TOR="raison" : pose malgré des choses sans décision (pose urgente) ; la raison est écrite dans PROD-SHA.
# ============================================================
set -uo pipefail
HIER=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd); PLAN=$(cd "$HIER/../.." && pwd); BUS=$(cd "$PLAN/../.." && pwd); WAS=${1:-}; WT=${2:-}; shift 2 2>/dev/null || { sed -n 3,14p "$0"; exit 1; }
PROD_REF=uvtruhrykxkvjutbzkup; STAG_REF=sbiwnyrmfroabvnbjslj; PROD_URL=https://josan-cockpit.de; STAG_URL=https://josan-app-staging.josan-cockpit.workers.dev; SEITE=$WT/public/planspiel-fassung
halt() { echo; echo "STOPP : $1"; exit 1; }; gut() { echo "ok    $1"; }
cd "$WT" || halt "pas de worktree $WT"; SHA=$(git rev-parse HEAD); ALT=$(head -1 "$PLAN/PROD-SHA" | tr -d ' ')
sauber() { [ -z "$(git status --porcelain --untracked-files=no)" ] || halt "des fichiers changés ne sont pas commités"; git merge-base --is-ancestor "$ALT" HEAD || halt "la version ne contient pas la production ($ALT)"; git fetch -q origin; [ -n "$(git branch -r --contains HEAD | head -1)" ] || halt "la version n'est poussée nulle part"; gut "version ${SHA:0:11} propre, poussée, contient la production ${ALT:0:11}"; }
fehlende() { node "$PLAN/outils/qfull.mjs" "$1" "select version from supabase_migrations.schema_migrations" 2>/dev/null | grep -oE '[0-9]{14}' | sort -u > /tmp/pose-da.$$; git ls-tree --name-only "$ALT" supabase/migrations/ | grep -oE '[0-9]{14}' | sort -u > /tmp/pose-alt.$$; ls supabase/migrations | grep -oE '^[0-9]{14}' | sort -u | comm -23 - /tmp/pose-da.$$ | comm -23 - /tmp/pose-alt.$$; [ -s /tmp/pose-da.$$ ] || echo "NICHT-GELESEN"; rm -f /tmp/pose-da.$$ /tmp/pose-alt.$$; }
migrationen() { local ref=$1; shift; local fehlt; fehlt=$(fehlende "$ref"); for v in $fehlt; do case " $* " in *" $v "*) ;; *) case " ${DEHORS:-} " in *" $v"*) echo "dehors $v : ${DEHORS_WARUM:-raison dite par COORD2}" ;; *) halt "la migration $v est dans la version, pas en base, et pas nommée : la nommer, ou dire pourquoi elle reste dehors (DEHORS=\"$v\" DEHORS_WARUM=\"…\")" ;; esac ;; esac; done
  for v in "$@"; do f=$(ls supabase/migrations/${v}_*.sql 2>/dev/null) || halt "migration $v introuvable"; if echo "$fehlt" | grep -q "$v"; then node "$PLAN/outils/mig.mjs" "$ref" "$f" "$v" "$(basename "$f" .sql | cut -c16-)" | tee /tmp/pose-mig.$$ ; grep -q '^record 20[01]' /tmp/pose-mig.$$ || halt "migration $v refusée"; rm -f /tmp/pose-mig.$$; gut "migration $v"; else gut "migration $v : déjà posée"; fi; done; }
smoke() { for q in smoke smoke3; do for k in 1 2 3 4 5 6; do n=$(node "$PLAN/outils/qfull.mjs" "$1" "$(cat "$PLAN/outils/$q.sql")" | grep -o '"ok":true' | wc -l); [ "$n" -ge 4 ] && break; [ $k = 6 ] || sleep 15; done; [ "$n" -ge 4 ] || halt "$q : $n fonctions sur 4 répondent"; done; gut "smoke 4 + 4"; }
pruefen() { local url=$1 i; for i in 1 2 3 4 5 6 7 8 9; do bash "$HIER/pruef-pose.sh" "$url" "$SEITE" | grep -q '^ALLES DA' && break; [ $i = 9 ] || sleep 12; done   # la diffusion peut prendre une à deux minutes (23.12., h97c)
  bash "$HIER/pruef-pose.sh" "$url" "$SEITE" | tail -2; bash "$HIER/pruef-pose.sh" "$url" "$SEITE" | grep -q '^ALLES DA' || halt "la page du Planspiel n'est pas complète sur $url"; bash "$HIER/pruef-direkt.sh" "$url" "$SEITE" | grep -q '^DIREKT DA' || halt "la page en direct n'est pas complète sur $url"; gut "Planspiel complet sur $url"; }
case "$WAS" in
  vor) sauber; [ -f "$SEITE/version.json" ] && gut "page $(cat "$SEITE/version.json" | tr -d '\n ')"; grep -rlE 'https://[a-z]{20}\.supabase\.co' "$SEITE" | head -3 | grep . && halt "un hôte Supabase réel dans la page"; for r in $STAG_REF $PROD_REF; do echo "manquent en base ($([ $r = $PROD_REF ] && echo production || echo staging)) : $(fehlende $r | tr '\n' ' ')"; done
       echo "registre …"; if REPO="$WT" node "$PLAN/registre/registre.mjs" --tete "$(git branch -r --contains HEAD | head -1 | sed 's# *origin/##')" --tor; then gut "registre : tout a une place"; elif [ -n "${SANS_TOR:-}" ]; then echo "registre : des choses sans décision ; pose quand même : $SANS_TOR"; else halt "registre : des choses programmées n'ont pas de place (REGISTRE.md)"; fi ;;
  staging) sauber; migrationen $STAG_REF "$@"; rm -rf dist; bash scripts/pose/pose-cloud.sh staging > /tmp/pose-staging.log 2>&1 || { tail -30 /tmp/pose-staging.log; halt "staging refusé"; }; sleep 45; pruefen $STAG_URL; smoke $STAG_REF; node "$HIER/startet.mjs" staging || halt "l'app de test ne s'ouvre pas proprement : ne pas poser en production" ;;
  prod) sauber; migrationen $PROD_REF "$@"; rm -rf dist; bash scripts/pose/pose-cloud.sh produktion > /tmp/pose-prod.log 2>&1 || { tail -30 /tmp/pose-prod.log; halt "production refusée"; }; sleep 45; pruefen $PROD_URL; smoke $PROD_REF; node "$HIER/startet.mjs" prod || halt "LA PRODUCTION NE S'OUVRE PAS : revenir tout de suite (npx wrangler deployments list --name josan-app, puis npx wrangler rollback <version d'avant> --name josan-app --yes)"; node "$HIER/prod-ohne-anmeldung.mjs" ;;
  nach) TEXT=${1:-}; [ -n "$TEXT" ] || halt "dire en une phrase ce que contient la version"; B=$(curl -s $PROD_URL/ | grep -oE 'index-[A-Za-z0-9_-]+\.js' | head -1); { echo "$SHA"; echo "$(TZ=UTC date '+%d.%m.%Y %H:%MZ') $B ($TEXT${SANS_TOR:+ · posé malgré des choses sans décision : $SANS_TOR})"; cat "$PLAN/PROD-SHA"; } > /tmp/pose-sha.$$ && mv /tmp/pose-sha.$$ "$PLAN/PROD-SHA"; node "$PLAN/registre/db-lesen.mjs"; git fetch -q origin '+refs/heads/*:refs/remotes/origin/*'; REPO="$WT" node "$PLAN/registre/registre.mjs" | tail -5; gut "PROD-SHA, état réel et registre refaits : à commiter et pousser sur le bus ($BUS)" ;;
  *) halt "vor | staging | prod | nach" ;;
esac
