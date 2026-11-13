# Lot chunk-plan (train 39, décision M4 n°26) — MESURE seulement, rien de poussé dans le code
Mesuré le 13.11 21:58Z sur le build factice de a/train38-1113 @4d2b6100ca : 140 fichiers = 127 js + 1 mjs + 8 css + 4 pdf. Borne MAX_ASSETS 140 (public/sw.js) : on n'y touche pas.

## Candidat principal : les 14 morceaux « *.demodata »
- 14 fichiers, 17,2 Ko gzip en tout (de 0,5 à 2,2 Ko chacun).
- 13 sont chargés par src/lib/demoWeltOktober.js (table SCHRITTE, l.41-61), l'un après l'autre, pendant le semis de la démo seulement. Le 14e (hostMagazine.demodata) est chargé par App.jsx l.1450.
- Proposition : un groupe « demodata » dans scripts/lib/chunk-plan.mjs (test : chemin src/lib/demo/*.demodata.js), avant geteilt-spaet. Effet attendu : 14 → 1 fichier, soit 13 places libres. Variante prudente : sans hostMagazine (12 places).
- Coût : le premier semis charge 17 Ko gzip d'un coup au lieu de 14 petits. Hors démo : 0 octet.
- Besoins des lots en attente : hotfix perf 2 (+2), D15 fzteam (+1). Il reste donc au moins 9 places.

## À faire au 39 (après le jeton de scripts/lib/chunk-plan.mjs donné par M4)
1. Une règle de groupe, remplacée et non insérée si le fichier a une borne de lignes (à vérifier).
2. Bancs : src/__tests__/k4-chunk-plan.test.js, r35-chunk-gruppen.test.js, audit2-perf/p2-keine-fassaden-chunks.test.js, et tous les lecteurs de vite.config.js et de chunk-plan.mjs (grep), rejoués sous piège.
3. Build : nombre de fichiers ≤ 140, taille de index, geteilt et geteilt-spaet inchangée.
4. Mesure nav37 (démo et login MA) avant tout BON.
