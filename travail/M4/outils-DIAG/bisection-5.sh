set -u
cd /root/wt-kontroll
F="src/__tests__/lauf4/ecran-leseplan.test.js src/__tests__/lauf4/befunde-01-auszug-monat-geschlossen.test.js src/__tests__/lauf4/banc-kraftstoff-erinnern-zweites-onglet.test.js src/__tests__/lauf4/banc-kraftstoff-erinnern-veraltet.test.js src/__tests__/lauf4/g-reihe-vie-de-l-objet.test.js"
for REF in 501f877d28 f5001e8a38 72db9cb3be 60cd4d69f2 dff8750d38 67fe5118f3; do
  git checkout --detach $REF >/dev/null 2>&1 || { echo "=== $REF : CHECKOUT ECHOUE"; continue; }
  PRESENTS=""; MANQUANTS=""
  for f in $F; do [ -f "$f" ] && PRESENTS="$PRESENTS $f" || MANQUANTS="$MANQUANTS $(basename $f)"; done
  echo "################ $REF · $(git log --oneline -1 | cut -c1-70)"
  [ -n "$MANQUANTS" ] && echo "   bancs absents à ce commit :$MANQUANTS"
  timeout 1800 npx vitest run $PRESENTS 2>&1 | grep -E "^ (❯|✓|×)|Test Files|Tests |AssertionError|absent le|≠|expected" | sed 's/^/   /' | head -40
done
git checkout -f m4/t41-codewiderspruch-uk-1114 >/dev/null 2>&1 && echo "### retour $(git log --oneline -1 | cut -c1-40) / $(git status --porcelain | wc -l) sale(s)"
