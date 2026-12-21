# fusion.sh name sha — fusionne ; résout seulement les fichiers de registre ; s'arrête (exit 2) sur tout autre conflit.
S=${S:?scratchpad}; cd ${WT:-$S/wt-n}; n=$1; s=$2; L=$S/merge-n.log
if git -c user.name=REPRISE -c user.email=reprise@bus merge -q --no-edit -m "pose n essai : fusion $n ($s)" $s >/dev/null 2>&1; then echo "$n $s : OK sans conflit" | tee -a $L; exit 0; fi
U=$(git diff --name-only --diff-filter=U); notes=""; autre=""
for f in $U; do case "$f" in
  src/modules/v2/__tests__/c2-cles-2bis-1219.test.js) notes="$notes 2bis: $(python3 $S/outils/cles2bis.py) ;"; grep -q '^<<<<<<<' $f && autre="$autre $f" || git add "$f";;
  docs/v2-1216/REGISTRE-LIVRAISON.md) git checkout --ours "$f"; reg=1; notes="$notes REGISTRE régénéré ;";;
  src/modules/zwillingRegler/leitstand/fichenIndex.json|src/modules/zwillingRegler/messung/schalterManifest.json) git checkout --ours "$f"; notes="$notes $f régénéré ;";;
  *) autre="$autre $f";;
esac; done
if [ -n "$autre" ]; then echo "$n $s : CONFLITS DE FOND (arrêt) :$autre ; registre :$notes" | tee -a $L; exit 2; fi
[ -n "$reg" ] && node scripts/v2-registre/registre.mjs >/dev/null 2>&1 && git add docs/v2-1216/REGISTRE-LIVRAISON.md; node scripts/zwilling-fichen-index.mjs >/dev/null;
git add src/modules/zwillingRegler/leitstand/fichenIndex.json
git -c user.name=REPRISE -c user.email=reprise@bus commit -q --no-edit -m "pose n essai : fusion $n ($s) — registre :$notes"
echo "$n $s : CONFLITS registre :$notes" | tee -a $L
