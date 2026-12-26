# merge1.sh <sha> : merge --no-commit dans l'arbre courant ; les fichiers calculés sont refaits par leur script, tout autre conflit est rendu (exit 1)
F=scripts/lib/css-kritisch-1221.gen.json; I=src/modules/zwillingRegler/leitstand/fichenIndex.json; W=docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md; M=src/modules/zwillingRegler/messung/schalterManifest.json; K=src/__tests__/smart-assistent-1223/_komplemente.gen.js; G=(git -c user.name=COMPTE2 -c user.email=compte2@bus)
"${G[@]}" merge --no-ff --no-commit "$1" 2>&1 | tail -3
git diff --name-only --diff-filter=U | grep -qxF src/__tests__/c2-parcours-1222/_commitsApp1223.js && python3 /tmp/claude-0/s/982755148180/scratchpad/prod/union-commits.py; U=$(git diff --name-only --diff-filter=U); A=$(echo "$U" | grep -vxF -e "$F" -e "$I" -e "$W" -e "$M" -e "$K" | grep .)
[ -z "$A" ] || { echo "KONFLIKT $(echo $U)"; exit 1; }
for f in $U; do git checkout -q --ours $f; [ $f = $I ] && { node scripts/zwilling-fichen-index.mjs | tail -1; git add $I; }; [ $f = $W ] && git add $W; [ $f = $M ] && { node scripts/messung-schalter-manifest.mjs | tail -1; git add $M; }; [ $f = $K ] && { node scripts/smart-assistent-1223/komplemente.mjs | tail -1; git add $K; }; done
if ! node scripts/c2-vitesse/css-kritisch.mjs --pruefen >/dev/null 2>&1; then node scripts/c2-vitesse/css-kritisch.mjs --erneuern | tail -1; node scripts/c2-vitesse/css-kritisch.mjs --pruefen >/dev/null || { echo "CSS nicht erneuert"; exit 1; }; fi
git add $F; exit 0
