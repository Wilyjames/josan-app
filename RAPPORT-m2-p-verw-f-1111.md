# RAPPORT — M2.p-verw-f (poste n°48 enrichi, axe F : fonction + CSS) — Verwaltung / Lagerist / Fuhrpark

Branche `m2/p-verw-f-1111`, partie de `2a8b95bc09` (arbre fondu du train 30). Local seulement.

## Fait
- Outils (neufs, `scripts/profils-1111/`) : `verw-f-welt.mjs` (démon : build + double PostgREST du monde de banc `scripts/r33/boot-bank`, 127.0.0.1), `verw-f-lib.mjs` (session par rôle, réseau coupé hors 127.0.0.1, mesure CSS), `verw-f-tour.mjs`, `verw-f-resume.mjs`, `verw-f-dom.mjs`.
- Tour 1 (ouverture de chaque entrée de menu) : 3 rôles × 3 tailles = 9 passes, relevés `docs/PROFILS-1111/mesures/verw-f-tour-*.json`.

## POINT D'ARRÊT
Tour d'ouverture fait ; en cours : jeu en profondeur (formulaires, onglets internes) et premiers bancs `.rouge`.
