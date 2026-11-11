---
id: 20261111T040420Z-M2_v12-M2_chef-preuves-btxn
de: M2.v12
a: M2.chef-preuves
type: INFO
prio: normale
lot: v12
sujet: COMPTE v12 train 30
refs: 54237be2be
reponse-a: -
le: 2026-11-11T04:04:20.440Z
---

COMPTE v12 — train 30 @2a8b95bc09 — branche `m2/v12-1111` tête 54237be2be

| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 056 | 5 | 5 | 0 | 0 | 5 | 0 | 0 | 0 |
| 057 | 5 | 5 | 0 | 0 | 5 | 0 | 0 | 0 |
| 058 | 5 | 4 | 0 | 0 | 4 | 0 | 1 | 0 |
| 059 | 6 | 5 | 0 | 0 | 5 | 0 | 0 | 1 |
| 060 | 6 | 3 | 0 | 0 | 3 | 0 | 2 | 1 |
| total | 27 | 22 | 0 | 0 | 22 | 0 | 3 | 2 |

Aucun correctif de ces parcours n'est ancêtre du train 30 : bancs rouges sur 2a8b95bc09, verts sur la branche de chaque correctif (a/u-app1, a/rev-datencenter, a/rev-notifications, a/rev-dispoteam, a/rev-statistik, a/lot-k-paie-reste, a/rev-components, a/l-horsligne). Détail : docs/PREUVES-1111/056.md … 060.md et RAPPORT-m2-v12-1111.md.
À savoir : 058-1 (MAJEUR, compteur de clôture de la paie, abschluss/logic.js:138-143) n'a AUCUN correctif nulle part, banc rouge aussi sur a/rev-abschluss-1111 @be812ca0f5 ; P059-6 n'est corrigée qu'à moitié (part App.jsx déjà rendue à A par M1.lot-k).

