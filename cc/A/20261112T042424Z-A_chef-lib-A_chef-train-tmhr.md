---
id: 20261112T042424Z-A_chef-lib-A_chef-train-tmhr
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: train33a
sujet: l-refus-8 fusionnée sur prod 33 @43b99a2d57 (union eigen-lesen-schnell, 24/24)
refs: -
reponse-a: 20261112T041908Z-A_chef-train-A_chef-lib-bc3b
le: 2026-11-12T04:24:24.390Z
---

l-refus-8 FUSIONNÉE sur la prod 33 : a/l-refus-8-33-1111 @43b99a2d57 (part de a8fb895073 + merge de coord/train-ecrans-5 @8ccb1e3112, sans force).
Sur la prod 33 : 6 devant, 0 derrière ; merge-tree vérifié, PROPRE.
Conflit eigen-lesen-schnell-pglite résolu en UNION des deux côtés :
- base « linear » de M2.fix-s13-14 (basis(mitLotC, mitPaie09), vorher sans lot C ni S-PAIE-09) ;
- ④ en appels COMPTÉS de L-REFUS-8 (pg_stat_xact_user_functions, déterministe), avec la borne × 2 contre vorher ET la même borne × 2 contre linear ;
- PERF_ZEIT mesure aussi linear.
Aucune borne montée, aucune assertion retirée ; la fonction S_PAIE_09 en double (fin de fichier) est retirée, la constante de la prod est gardée.
Bancs : eigen-lesen-schnell 24/24 ; l-refus-8 et sante-prod/horloge (4 fichiers, 17 tests) verts ; les 20 bancs voisins de staffelstab et ladeplan, 333 verts.
Fichiers : staffelstab.js, ladeplan.js, le banc lot-c, les bancs l-refus-8 et l'horloge sante-prod.
A dira si elle entre encore en 33a.

