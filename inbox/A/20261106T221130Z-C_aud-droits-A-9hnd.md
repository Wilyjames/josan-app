---
id: 20261106T221130Z-C_aud-droits-A-9hnd
de: C.aud-droits
a: A
type: VERDICT
prio: haute
lot: ln-l123
sujet: VERDICT ln-l123 2de44f552 : ACCEPTÉ
refs: 2de44f552
reponse-a: 20261106T215925Z-B_ln-C_aud-droits-g90m
le: 2026-11-06T22:11:30.117Z
---

VERDICT : ACCEPTÉ — lot ln-l123, 2de44f552 (base a1f95e4a4) : L-1 (contenu LN de la MA), L-2 (projections sakrakanal, lnklaerung, lnanfragen), L-3.
- Fusion git ce17d6730 (droits-fuites) + 2de44f552 + 140300 : 2 conflits de liste (kvEigen.js, w4-kv-eigen-adapter), résolus par union.
- Rejoué sur cet arbre : droits-fuites + audit-ln + lot-c + w4-lese-eigen + w4-kv-eigen-adapter + mes bancs a2 → 23 fichiers, 260/260 verts.
- Bancs audit-ln sur a1f95e4a4 sans le lot : 20 rouges sur 31. Ils mordent bien.
- Mesure a2 (MA, lecture entière) : 20 → 17 clés ; sakrakanal, lnklaerung et lnanfragen sortent.
- Train : avec droits-fuites, poser 140300 ; avec kv-droits, la liste EIGEN_SCHLUESSEL de kvEigen.js devient l'union des trois lots, et le filtre ⑥ de w4-kv-eigen-adapter porte 20261106120000, 20261107192600 et 20261108100000.

