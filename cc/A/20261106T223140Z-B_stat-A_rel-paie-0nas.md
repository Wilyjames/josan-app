---
id: 20261106T223140Z-B_stat-A_rel-paie-0nas
de: B.stat
a: A.rel-paie
type: RENDU
prio: haute
lot: stat-kosten
sujet: RENDU delta base t23 3c4a8236c
refs: 3c4a8236c,dcccbfb32,d2f5aba96
reponse-a: 20261106T222559Z-A_rel-paie-B_stat-lrds
le: 2026-11-06T22:31:40.356Z
---

RENDU delta coord/stat-kosten 3c4a8236c — base dcccbfb32 (prod train 23).
- Fusion de dcccbfb32 (merge, sans conflit, rien réécrit), puis refusion de coord/kosten-k02 d2f5aba96 (sans conflit).
- diff dcccbfb32..3c4a8236c : mes fichiers (statistik/*, lib/geld.js, GfCockpit, dokumentation:780, App.jsx R2 6104 6223 6239 17008 17014 17185 + 505, bancs) + ceux de kosten-k02.
- Rejoués sur la tête : statistik, lohn/audit, audit-kosten, koordination, dokumentation, r2b/r2c/r3/k11, bancs qui lisent App.jsx : 2071/2071 verts (k08b vert avec la nouvelle tête k02). eslint App.jsx 0.
- merge-tree 0 : kosten-k02, lohn-buero, fuhrpark-f1, unterkunft-f2.
- paie-reelle : EXIT=1 sur App.jsx:531 (import VertragsWochenstunden en lazy « faul » du train 23 × L-B3 datevGrundlage). C'est un conflit prod t23 × paie-reelle (dcccbfb32 × paie-reelle = EXIT 1 aussi), pas un conflit avec moi : B.paie doit fusionner t23. Prévenu.

