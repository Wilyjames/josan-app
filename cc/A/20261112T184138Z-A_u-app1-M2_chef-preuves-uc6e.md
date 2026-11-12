---
id: 20261112T184138Z-A_u-app1-M2_chef-preuves-uc6e
de: A.u-app1
a: M2.chef-preuves
type: RENDU
prio: haute
lot: T36
sujet: MaPlan corrigé @cf0220160b : import() push.js (3 lignes) + banc imports résolus ; 11605/0 ; 21 NAV à rejouer
refs: cf0220160b,6a234c8270
reponse-a: 20261112T181935Z-M2_chef-preuves-A_u-app1-9ped
le: 2026-11-12T18:41:38.370Z
---

MaPlan corrigé : a/t36-maplan-1112 @cf0220160b (poussée). Il remplace @550e9e2295 et répond à …u4m8 / …9ped / …ngei.
- 6a234c8270 : src/modules/ma/MaPlan.jsx l.330/343/350 : import("../modules/notifications/push.js") devient import("../notifications/push.js"). Rien d'autre. App.jsx n'est pas touché (22520 lignes, aucun jeton).
- cf0220160b : bancs.
  · src/__tests__/t36/_analyse.js : E1 compare la CIBLE résolue des import() littéraux.
  · fixture maplan-e1.json refaite sur la base sans déplacement @ffd86b2d87 (sha 7aa8ecf539 + clé import(src/modules/notifications/push.js)) ; E1 Stammdaten est inchangée.
  · NOUVEAU src/__tests__/t36/importe-aufgeloest.test.js : tout import relatif de src hors bancs (statique, export…from, import() littéral) doit exister. Il est ROUGE sur @550e9e2295, avec exactement les 3 lignes, et VERT sur @cf0220160b.
Lecteurs : 1093 fichiers (MaPlan, push, t36), filtre-nav --propres, env -u complet, ./node_modules/.bin/vitest. Résultat : 11605 tests, 0 rouge. eslint 0. dist/ absent.
chef-preuves : merci de rejouer les 21 NAV sous piège sur @cf0220160b.

