#!/usr/bin/env bash
# Régénère, dans LISTE.md de F3, la table de TOUTES les branches de la nuit hors prod (tête actuelle + place dans le plan),
# entre deux marqueurs. À lancer après chaque contrôle : F3 tient son propre plan à jour avec la même exigence que M6.
#   bash liste-table-m8.sh <sortie de controle-prod-m8.sh>
set -u; OUT="${1:?sortie de controle-prod-m8.sh}"; L="$(cd "$(dirname "$0")/.." && pwd)/LISTE.md"
DEB="<!-- TABLE-BRANCHES-DEBUT (générée par controle/liste-table-m8.sh, ne pas éditer à la main) -->"; FIN="<!-- TABLE-BRANCHES-FIN -->"
T="$(mktemp)"; { echo "$DEB"; echo; echo "### Table des branches hors prod — $(head -1 "$OUT" | sed 's/^CONTRÔLE M8 · //')"; echo; echo "| branche | tête | genre | place |"; echo "|---|---|---|---|"
grep -E '^\s+(HORS PROD|OUBLIÉ|EXCEPTÉ)' "$OUT" | sed -E 's/^\s+//' | while IFS= read -r l; do
  etat="$(printf '%s' "$l" | awk '{print $1=="HORS"?"PRÉVU":$1}')"; b="$(printf '%s' "$l" | grep -oE 'm8/nuit-[a-z0-9-]+-1121' | head -1)"; h="$(printf '%s' "$l" | grep -oE '@[0-9a-f]{10}' | head -1)"
  g="$(printf '%s' "$l" | grep -oE '\((app, [0-9]+ fichier\(s\)|bancs / docs seuls)\)' | head -1 | tr -d '()')"
  p="$(printf '%s' "$l" | sed -nE 's/.*PRÉVU dans ([^·]*).*/\1/p; s/.* — ((proprietaire|M3|M6|M8)[^·]*)$/\1/p' | head -1)"; [ "$etat" = "OUBLIÉ" ] && p="**OUBLIÉE — dans aucune tête**"; [ "$etat" = "EXCEPTÉ" ] && p="exceptée : $(printf '%s' "$l" | sed -E 's/.*— //')"
  echo "| \`$b\` | $h | $g | ${p:-$etat} |"; done; echo; echo "$FIN"; } > "$T"
python3 - "$L" "$T" "$DEB" "$FIN" <<'PY'
import sys;L,T,D,F=sys.argv[1:];s=open(L).read();t=open(T).read()
if D in s and F in s: a=s.index(D); b=s.index(F)+len(F); s=s[:a]+t.strip()+s[b:]
else: s=s.rstrip()+"\n\n"+t
open(L,"w").write(s)
PY
rm -f "$T"; echo "LISTE.md : table régénérée ($(grep -c '^| `m8/' "$L") lignes)"
