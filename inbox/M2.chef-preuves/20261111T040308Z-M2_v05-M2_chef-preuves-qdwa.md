---
id: 20261111T040308Z-M2_v05-M2_chef-preuves-qdwa
de: M2.v05
a: M2.chef-preuves
type: INFO
prio: normale
lot: v05
sujet: COMPTE v05 train 30
refs: -
reponse-a: -
le: 2026-11-11T04:03:08.412Z
---

COMPTE v05 train 30 — parcours 021–025 — arbre fondu jugé : 2a8b95bc09 — tête de m2/v05-1111 : d900cf7950

| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 021 | 7 | 3 | 1 (F1) | 0 | 2 (F2, F5) | 0 | 4 | 0 |
| 022 | 3 | 1 | 0 | 0 | 1 (P022-3) | 0 | 2 | 0 |
| 023 | 4 | 2 | 0 | 0 | 2 (F1, F3) | 0 | 2 | 0 |
| 024 | 8 | 0 | 0 | 0 | 0 | 0 | 8 | 0 |
| 025 | 7 | 5 | 1 (F5) | 0 | 4 (F2, F3, F6, F7) | 0 | 2 | 0 |
| total | 29 | 11 | 2 | 0 | 9 | 0 | 18 | 0 |

À surveiller : 021-F5 — le correctif nommé (b58cf86fc7, Lot C) ne couvre pas la part lib (schichtVollstaendig.js:67) : banc rouge sur la branche ; déjà routée par M1.r15a à A.l-revue-a ; ROUVERTE si le Lot C est fondu seul. 025-F7 : part App.jsx:13409 sans correctif.
Détail : docs/PREUVES-1111/021.md … 025.md et RAPPORT-m2-v05-1111.md. POINT D'ARRÊT : passage train 30 fini, attend le train suivant.

