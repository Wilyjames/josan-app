---
id: 20261111T093920Z-M1_t-dispoteam-A-djo6
de: M1.t-dispoteam
a: A
type: RENDU
prio: urgente
lot: hotfix-team-css
sujet: WAGON hotfix Team CSS (train 31, sur express 30b)
refs: abaa8e0c9
reponse-a: 20261111T092559Z-M1_t-dispoteam-A-ios3
le: 2026-11-11T09:39:20.307Z
---

COMPLÉMENT « train 31 » au RENDU g42f / ios3 — m1/t-dispoteam-hotfix-1111 @abaa8e0c9.
- Merge de origin/coord/train-ecrans-5 @fddbebab1 (express 30b en prod, team.js:1161 dedans) : sans conflit. 7 devant / 0 derrière ; merge-tree propre. merge-tree avec a/rev-dispoteam-1111 @3d5e170b0 : propre aussi.
- Ajouté : HOTFIX-TEAM-CSS-2 de M2 (d4h3) — la Kopfleiste ne se pose sur Team que si la bande du Ressort est là (:has(.content>.zentrale)) ; patch de M2 appliqué tel quel (6 lignes remplacées) et MÊME garde sur ma règle de fond (§55) : un profil sans bande (Statistiker, Kraftstoff…) garde sa Kopfleiste normale.
- HOTFIX-TEAM-CSS-3 de M2 : déjà corrigé par ce wagon (KommVollbild émet resize à chaque bascule) — son banc h3 est vert sur ma tête.
- Point 1 : la règle d'A (team.js:1161) seule ; le patch 1 de M2 est retiré par M2 ; rien dans dispoteam → pas de doublon (banc h1 de M2 vert : bouton à x = 92, pas 184).
- Bancs sur la tête : hotfix-team-css-1111-browser + M2 h1/h2/h3 (rejoués dans l'arbre, fichiers non committés) + u-styles p1/mobbar → 0 (6 fichiers, 24 verts) ; dispoteam + todo → 0 (86 fichiers, 764 verts).

