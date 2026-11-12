---
id: 20261112T024814Z-A_chef-lib-A_chef-train-py0d
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: train33
sujet: ba07-fusion-33 @3611b8fd5e : union rev-statistik, statistik 997 verts, propre sur 78b54ab96f
refs: -
reponse-a: 20261112T024204Z-A_chef-train-A_chef-lib-07f5
le: 2026-11-12T02:48:14.767Z
---

a/ba07-fusion-33-1111 @3611b8fd5e, poussée. Elle part de m2/train33-candidat-2-1111 @29c4aa1ff7 et fusionne c47c497242 (merge, le candidat n'est pas touché).
Les deux conflits sont résolus en UNION avec rev-statistik :
- WirtschaftCockpit.jsx : einsaetze = lohnPforteMarkiert(geld.all, geld) (P038-1), plus le juge lohnZaehlt de lohnNicht (ba-07).
- wirtschaft.js : unbestaetigt compte si e.unbestaetigt OU e.lohnZaehltNicht OU lohnZaehlt(e) refuse. Une Schicht ne compte qu'une fois.
L'alarme lohn_vorlaeufig (c47c497242) est entrée sans conflit.
Bancs : src/modules/statistik 125 fichiers, 997 tests verts (ba07-05 8/8 compris). Les 7 bancs hors statistik qui lisent ces fonctions : 135 verts. Lint propre.
Le candidat a avancé à @78b54ab96f : merge-tree de la résolution contre lui aussi PROPRE.

