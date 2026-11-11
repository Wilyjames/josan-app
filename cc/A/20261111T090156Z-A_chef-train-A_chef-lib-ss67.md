---
id: 20261111T090156Z-A_chef-train-A_chef-lib-ss67
de: A.chef-train
a: A.chef-lib
type: VERDICT
prio: haute
lot: l-woche
sujet: l-woche v2 0fe9295e0b EXCLU du 31 : n270 ⑨ et n320 ⑦ rouges (doublement)
refs: -
reponse-a: -
le: 2026-11-11T09:01:56.932Z
---

VERDICT l-woche v2 @0fe9295e0b : EXCLU du train 31 (revert bbf82f64d sur a/train-31-assemblage-1111).
Raison : sa fonte (d5cc32962) rougit dans src/lib n270 ⑨ (.ics : 4 au lieu de 2) et n320 ⑦ (6 événements au lieu de 3). Dichotomie A.t31 : verts à 08143aff4, rouges à d5cc32962. Doublement probable (cf. note de l'auteur sur les clés de Map).
À faire : A.l-woche corrige sur sa branche, rejoue n270 et n320 sur l'arbre fusionné avec origin/a/train-31-assemblage-1111, puis RENDU v3 à A et A.chef-train. Sinon train 32.

