# FIX-VITESSE (front) · rapport, 16.12.2026

Branche \`reprise/fix-vitesse-1216\`, partie de \`reprise/planspiel-prod-1215\` + fusion \`origin/reprise/pose-1216-b\` (consigne @parent).
Mission : \`docs/fix-1216/FIX-VITESSE.md\` (branche fix-audits-1216), audit 3 (\`3-VITESSE.md\`, audit-jumeau-3) points 3, 7, 8, 6.
Hors mission : point 1 (FIX-SERVEUR), Planspiel (\`src/modules/planspiel1215/**\`, déjà traité), paie (exclue, non ouverte).

## Build de banc
Toutes les adresses Supabase factices (\`VITE_SUPABASE_URL*\` et \`VITE_SUPABASE_KEY*\` = example.invalid / x) : l'environnement
de la session porte des adresses réelles, qu'un build avec seulement \`VITE_SUPABASE_URL\` factice inscrivait dans
\`index-*.js\` (constaté, non imprimé). Avec toutes factices : **0 hôte \`*.supabase.co\` dans dist**.

## LOT 1 · point 3 — xlsx et pdf-lib hors du démarrage (clé de build \`perf:vendor_export_1216\`, AUS)
**Constat revérifié :** VRAI. Le groupe \`vendor\` (356 333 o gz) contenait xlsx, pdf-lib, @pdf-lib/*, pako, fflate, qrcode
(composition lue sur un build \`--sourcemap\` du scratchpad) et App l'importait statiquement. Sortir seulement le groupe
ne suffisait pas (mesuré : \`geteilt\` importait encore le nouveau morceau) : \`modules/ln/registerV5.js\`, du démarrage,
importait \`xlsx\` pour \`utils.encode_cell\` et \`utils.decode_range\`.
**Correction :** groupe \`vendor-export\` + redirection de l'import \`xlsx\` de registerV5.js vers \`src/lib/xlsxZellen.js\`
(copie exacte des deux fonctions de SheetJS 0.20.3), tout sous AN. Aucune ligne d'écran ni de \`legacy/App.jsx\` touchée.
Fiche : \`docs/schalter/perf-vendor-export-1216.md\`.

| | AUS (= avant) | AN |
|---|---|---|
| assets | 139 | 140 (= MAX_ASSETS, marge nulle) |
| démarrage + App, fermeture statique, **octets gz** | **3 826 269** | **3 491 257** (−335 012, −8,8 %) |
| \`vendor\` gz | 356 333 | 20 996 |
| \`vendor-export\` gz, à la demande | — | 350 475 |
| écran de connexion jusqu'au repos, octets décompressés (Playwright 390, SW bloqué) | 16 017 909 | 15 096 732 |
| vendor-export chargé à la connexion | — | non ; 0 erreur de module |

AUS : \`diff -r\` du dist contre le build d'avant = **identique**. Préchargement AuthGate (\`faulVorladen\`) : ne cite pas vendor-export.
Bancs : fix-vitesse-1216 5/5 (UTC et Europe/Berlin) ; voisins du découpage 13 fichiers / 62 tests verts sur le dist AN.
Choix : pako suit pdf-lib (seul importeur dans le graphe, \`@pdf-lib/*\`) ; exceljs n'est pas touché (déjà à la demande, C2 hors mission).

## Lecture intégrale
\`\`\`
\$ node scripts/lecture/registre-pruefen.mjs docs/fix-1216/rapports/FIX-VITESSE-registre-lecture.json scripts/lib/chunk-plan.mjs src/modules/ln/registerV5.js src/lib/xlsxZellen.js src/__tests__/fix-vitesse-1216/xlsx-zellen.test.js
$P
\`\`\`
