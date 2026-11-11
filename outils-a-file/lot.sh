#!/usr/bin/env bash
cd /home/user/josan-app
B="$1"; shift
# 63286234f1 (u-roles P029/P030) est EN PROD depuis coord/train-ecrans-5 @d39850566f :
# ancetre, contenu present, derriere l interrupteur stammdaten.schreiben_ohne_plan,
# Standard AUS, runbook docs/schalter/stammdaten-schreiben-ohne-plan.md, banc present.
# Le marqueur se declencherait sur TOUT wagon qui fusionne la base : il informe, il n alarme plus.
# Je ne leve pas de moi-meme une interdiction recue : au chef de dire s il doit disparaitre.
INTERDITS="63286234f1"
INTERDITS_NOTE="-en-prod-depuis-d39850566f"
printf '%-22s %-12s %-9s %-9s %-5s %-26s %s\n' WAGON HASH DER/DEV MERGE FICH MIGRATIONS NOTES
while [ $# -gt 0 ]; do
  N="$1"; H="$2"; shift 2
  SH=$(git rev-parse --short=10 "$H" 2>/dev/null) || { printf '%-22s %-12s HASH INCONNU\n' "$N" "$H"; continue; }
  if git merge-base --is-ancestor "$H" "$B" 2>/dev/null; then
      # sixieme regle : un wagon sorti reste un ancetre. C'est le CONTENU qui decide,
      # pas l'histoire -> on delegue a fondu.sh, qui sonde les fichiers ajoutes.
      V=$(bash "$(dirname "$0")/fondu.sh" "$B" "$H" 2>/dev/null | sed 's/^[0-9a-f]* : //')
      printf '%-22s %-12s %-9s %s\n' "$N" "$SH" "-" "${V:-DEJA FONDU}"; continue
  fi
  DD=$(git rev-list --left-right --count "$B...$H" | awk '{print $1"/"$2}')
  MB=$(git merge-base "$B" "$H")
  if git merge-tree --write-tree "$B" "$H" >/dev/null 2>&1; then M="PROPRE"; else
    C=$(git merge-tree --write-tree "$B" "$H" 2>&1 | grep -E '^CONFLICT' | sed 's/.*Merge conflict in //' | tr '\n' ',' | sed 's/,$//')
    case "$C" in supabase/baseline/manifest-abweichungen.json) M="REGISTRE";; *) M="CONF:$C";; esac
  fi
  F=$(git diff --name-only "$MB" "$H" | grep -c .)
  # migrations que le wagon AJOUTE par rapport a la TETE (pas a la base de fusion :
  # un wagon qui a fusionne une base de train montrerait sinon les migrations de cette base)
  MIG=$(comm -13 <(git ls-tree --name-only "$B" supabase/migrations/ | sort) <(git ls-tree --name-only "$H" supabase/migrations/ | sort) | sed 's#supabase/migrations/20261111##;s#_.*##' | tr '\n' ' ')
  MOD=$(git diff --name-status --diff-filter=MDR "$MB" "$H" -- supabase/migrations | wc -l)
  [ "$MOD" != "0" ] && MIG="$MIG POSEE-TOUCHEE:$MOD"
  NOTES=""
  for bad in $INTERDITS; do
    git merge-base --is-ancestor "$bad" "$H" 2>/dev/null && NOTES="$NOTES INTERDIT-$bad$INTERDITS_NOTE"
  done
  # fichiers sensibles : l'APPORT du wagon (base de fusion -> wagon). Quand le wagon est
  # tres en retard, ce chiffre reste son apport ; l'ecart avec la tete n'est pas un apport.
  for f in src/legacy/App.jsx src/styles.js src/lib/roles.js; do
    L=$(git diff --numstat "$MB" "$H" -- "$f" | awk '{print $1"+/"$2"-"}')
    [ -n "$L" ] && NOTES="$NOTES $(basename $f):$L"
  done
  [ "${DD%%/*}" -gt 50 ] && NOTES="$NOTES RETARD-${DD%%/*}"

  printf '%-22s %-12s %-9s %-9s %-5s %-26s %s\n' "$N" "$SH" "$DD" "$M" "$F" "${MIG:--}" "${NOTES:--}"
done
