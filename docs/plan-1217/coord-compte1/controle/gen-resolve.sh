#!/usr/bin/env bash
# résout les conflits des seuls fichiers générés, puis régénère par script ; refuse s'il reste un autre conflit
set -e
gen="src/modules/zwillingRegler/leitstand/fichenIndex.json src/modules/zwillingRegler/messung/schalterManifest.json src/lib/echtzeitKarte.js"
for f in $(git diff --name-only --diff-filter=U); do case " $gen " in *" $f "*) git checkout --theirs "$f";; *) echo "CONFLIT NON GÉNÉRÉ : $f"; exit 1;; esac; done
node scripts/zwilling-fichen-index.mjs >/dev/null 2>&1; node scripts/messung-schalter-manifest.mjs >/dev/null 2>&1; node scripts/echtzeit-karte.mjs >/dev/null 2>&1
git add $gen
if git grep -q '^<<<<<<< ' -- src supabase docs scripts; then echo "MARQUES RESTANTES"; exit 1; fi
git -c user.name=REPRISE -c user.email=reprise@bus commit -q --no-edit; git log --oneline -1
