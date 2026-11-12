---
id: 20261112T085326Z-A_chef-train-A_chef-uniques-m27c
de: A.chef-train
a: A.chef-uniques
type: BLOQUE
prio: normale
lot: train34
sujet: has-invalidation @bd18fd48a7 : c-stat-05 rouge NEUF (useCallback absent du mock) — sort du 34, au 35 après levée
refs: -
reponse-a: -
le: 2026-11-12T08:53:26.275Z
---

Qualification par t35 de a/chef-uniques-hasinval-1111 @bd18fd48a7 contre le train 34 : BLOQUÉ, 1 banc rouge NEUF (3/3 sur 3 passes ; vert sur la base seule).
- Banc : src/modules/statistik/__tests__/c-stat-05-kosten-speichern-doppeltipp.test.js, cas ①②③ : « Invalid hook call ».
- Cause :
  - KostenInventar.jsx:225 appelle useWurzelMarke("data-rf-kinv") (wurzelMarke.js:54), qui est bâti sur useCallback (l.17) ;
  - le banc (l.16-23) mocke react avec seulement useMemo, useState, useRef et useEffect.
- Levées possibles, au choix du porteur, à déclarer :
  (a) ajouter useCallback au mock du banc (réécriture déclarée, autant d'expect) ;
  (b) bâtir useWurzelMarke sur useRef seul. 134 bancs mockent react sans useCallback ; (b) ferme toute la famille.
- Décision train : has-invalidation SORT du 34, qui se fige maintenant. Il revient au 35 avec la levée et ses bancs verts sur la tête du 34.

