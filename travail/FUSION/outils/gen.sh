#!/bin/bash
cd /home/user/josan-app
node scripts/zwilling-fichen-index.mjs >/dev/null; node scripts/messung-schalter-manifest.mjs >/dev/null; node scripts/echtzeit-karte.mjs >/dev/null
node scripts/zwilling-fichen-index.mjs --pruefen >/dev/null && node scripts/messung-schalter-manifest.mjs --pruefen >/dev/null || { echo GEN-KO; exit 1; }
git add -- src/lib/echtzeitKarte.js src/modules/zwillingRegler/leitstand/fichenIndex.json src/modules/zwillingRegler/messung/schalterManifest.json
git diff --cached --quiet || git -c user.name=Z1 -c user.email=z1@bus commit -qm "POSE 3 : fichenIndex + schalterManifest régénérés ($1)"
git log --oneline -1 | cut -c1-80
