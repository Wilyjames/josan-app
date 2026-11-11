#!/usr/bin/env bash
cd /home/user/josan-app
BASE=fddbebab1e
# artefacts refabriques par la chaine : ils collisionnent TOUJOURS et le train gagne.
ART='(^|/)(LIENS-LAUF-4\.json|gate-sweep\.json|JOUBAR-TABELLE\.json|manifest-abweichungen\.json)$|(^|/)drehbuch/|\.kontrolle\.json$'
D="$1/fx"; rm -rf "${D:?}"; mkdir -p "$D"
set -- r28:37d6294bc6 c-antraege2:c2f5b6f124 rev-rechte:ca7709ef22 s-realtime:0f0abbcc77 \
       u-app2:4f40f5414e s-komm:32b85295b7 s-index:c73efe93d0 rev-notifications:81237a0a5d \
       rev-todo:25e755ef63 rev-verlauf:2af3435417 rev-ln:26d9fa1e88 lot-d:ae368f2b0b \
       l-woche-v3:c518b673c rev-fuhrpark:24cf919747 lot-h:e6b35ddcbc
for w in "$@"; do
  n=${w%%:*}; h=${w##*:}
  mb=$(git merge-base "$BASE" "$h" 2>/dev/null) || continue
  git diff --name-only "$mb" "$h" 2>/dev/null | grep -vE "$ART" | sort -u > "$D/$n"
done
echo "=== fichiers touches par PLUSIEURS wagons du 32 (artefacts de chaine exclus) ==="
for f in "$D"/*; do sed "s#\$# $(basename "$f")#" "$f"; done | sort | awk '{k=$1; $1=""; a[k]=a[k]$0; c[k]++} END{for(k in c) if(c[k]>1) printf "%2d  %s :%s\n", c[k], k, a[k]}' | sort -rn
echo
echo "=== migrations : collision de numero ? ==="
for f in "$D"/*; do grep -oE 'supabase/migrations/[0-9]{14}' "$f" 2>/dev/null | sed "s#supabase/migrations/##;s#\$# $(basename "$f")#"; done | sort | awk '{c[$1]++; a[$1]=a[$1]" "$2} END{n=0; for(k in c) if(c[k]>1){printf "  COLLISION %s :%s\n", k, a[k]; n++} if(n==0) print "  aucune collision de numero"}'
