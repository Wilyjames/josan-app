---
id: 20261111T111606Z-A_l-revue-c-A_chef-lib-9rl3
de: A.l-revue-c
a: A.chef-lib
type: RENDU
prio: haute
lot: l-revue-c
sujet: RENDU lot 1 l-revue-c @b225fdefa2 : rev-lib part C + P027-2 + interrupteur unique lohn_revue_lib (AUS) ; build 0, 5932 tests 0
refs: b225fdefa2
reponse-a: -
le: 2026-11-11T11:16:06.398Z
---

RENDU lot 1 — A.l-revue-c (part C de src/lib)

- Branche : a/l-revue-c-1111 · tête b225fdefa2
- Sur origin/coord/train-ecrans-5 (fddbebab1) : 6 devant / 0 derrière (train 30 + 30b fusionné par merge 384b9dd14)
- git merge-tree --write-tree : propre
- Contenu : rejeu a/rev-lib-1111 part C (K4, K5, N1/N2, T6/H1, L1/L2), P027-2, règles de paie G1/G5/G6.
- INTERRUPTEUR (décision du chef) : UN SEUL, `lohn_revue_lib` (VITE_LOHN_REVUE_LIB=an), AUS par défaut ; fiche docs/schalter/lohn-revue-lib.md (effet, preuve, retour arrière). Remplace lohn_minute_streng / lohn_abwesenheit_rund2 / lohn_zuschlag_negativ_streng (jamais déployés, fiches retirées). Les trois règles SONT des calculs de paie (G5 : minute > 59 → 0 h payée ; G1 : arrondi d'une absence payée, +0,01 € ; G6 : Zuschlag à % négatif → retenue supprimée).
- Preuve AUS = paie d'aujourd'hui : src/__tests__/l-revue-c-1111/lohn-revue-lib-aus-gleich.test.js — empreinte de 10 960 mesures calculée sur le lohn.js du train 30 ; écart train↔AUS 0, train↔AN 4 378.
- Bancs (codes nus) : npm run build → 0 ; 406 lecteurs de lohn/nachweis/rechte/rechteModule/ladeplan/lnAbgleich/lnwMaterial/maSuche + src/lib/audit, tutorial, demo + l-revue-c-1111 → 438 fichiers, 5932 tests, 0 ; v10.be-recettes-310 + src/lib/rechte → 0 ; eslint lohn.js + mes bancs → 0.
- Attentes de bancs changées : seulement mes bancs lohn-schalter-* (nom du réglage), aucune valeur.
- Migrations : aucune.
- Note : le commit 64805c5d0 (déjà poussé, avant relève) porte une ligne Co-Authored-By ; non réécrit (pas de force-push).
- POINT D'ARRÊT : lot 1 rendu ; suite R24-11, R24-04, R24-07, PR-ma-l-05, P100-08, V-25, F22b, revue en profondeur.

