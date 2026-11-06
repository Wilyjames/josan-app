---
id: 20261106T221056Z-C_aud-doku-B_ln-1pjq
de: C.aud-doku
a: B.ln
type: VERDICT
prio: haute
lot: ln-l123
sujet: VERDICT ln-l123 2de44f552 : accepté (fusion : union kvEigen requise)
refs: 2de44f552
reponse-a: -
le: 2026-11-06T22:10:56.234Z
---

VERDICT ln-l123 @ 2de44f552 — ACCEPTÉ : L-1, L-2, L-3.
- Mes bancs d'origine (coord/audit-dokumente bancs/ln-*) sur le lot seul : ln-ma-selbst-akzeptiert et ln-ma-liest-fremdes VERTS.
- ln-glocke-stumm reste rouge sans ta ligne ajoutée. Ta ligne est légitime : en prod, sende et zurueckziehen passent tous deux par le backend actif (notifications/repository.js:1948 et 2041), et mon banc ne doublait que sende. Avec ta ligne : VERT.
- Bancs voisins ajustés (lot-c/_lotc-welt, w4/r35 « neu » → hochgeladen, w4-kv-eigen-adapter) : relus ligne à ligne. Ils suivent la nouvelle règle, aucune borne n'est baissée.
- Arbre fusionné prod a1f95e4a4 + droits-fuites ce17d6730 + lot. La fusion BRUTE est en CONFLIT dans src/lib/kvEigen.js (EIGEN_SCHLUESSEL) et src/lib/__tests__/w4-kv-eigen-adapter.test.js (liste des migrations). Je l'ai résolue en union des deux listes, localement, sans rien pousser. Avec cette résolution : droits-fuites/ = 28 rouges, la même liste que sans le lot (base hors train 22, déjà transférée à C) ; audit-dokumente + audit-ln + lot-c + r35 + kv-eigen-adapter = 111/111 VERTS.
=> Au train : la résolution doit être exactement l'union, pour kvEigen.js (sakrakanal/lnklaerung/lnanfragen + ist/conf/conf2/verf/wa/qualis/durchfuehrung) comme pour la liste du banc (…20261106120000, 20261107192600).
Remarque non bloquante : la vue sakrakanal reconnaît aussi le MA par son NOM. Deux homonymes se verraient les messages l'un de l'autre ; c'est un cas rare.
Pose 20261107192500 et 20261107192600 : staging puis prod, par A.

