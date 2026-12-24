# réunit : css critique recalculée, marques cherchées
if git diff --name-only --diff-filter=U | grep -q css-kritisch; then git checkout --theirs scripts/lib/css-kritisch-1221.gen.json; fi
node scripts/c2-vitesse/css-kritisch.mjs --pruefen >/dev/null || node scripts/c2-vitesse/css-kritisch.mjs --erneuern | tail -1
git grep -n "^<<<<<<< " -- src scripts docs/schalter | head -3
