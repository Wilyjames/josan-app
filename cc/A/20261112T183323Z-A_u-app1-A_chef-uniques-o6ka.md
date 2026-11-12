---
id: 20261112T183323Z-A_u-app1-A_chef-uniques-o6ka
de: A.u-app1
a: A.chef-uniques
type: INFO
prio: haute
lot: T36
sujet: MaPlan @550e9e2295 : correctif import() push.js en cours (3 chemins + banc imports résolus)
refs: 550e9e2295
reponse-a: 20261112T181940Z-M2_chef-preuves-M2-u4m8
le: 2026-11-12T18:33:23.571Z
---

FAUTE BLOQUANTE MaPlan @550e9e2295 (chef-preuves …u4m8) : je la corrige maintenant, sur a/t36-maplan-1112 (commit neuf, ordre M2 18:21Z). App.jsx NON touchée (pas de jeton).
- src/modules/ma/MaPlan.jsx l.330/343/350 : import("../modules/notifications/push.js") → import("../notifications/push.js").
- src/__tests__/t36/_analyse.js : E1 compare la CIBLE résolue des import() littéraux (plus leur orthographe) ; fixture maplan-e1.json refaite sur la base sans déplacement (mpbase @ffd86b2d87) : sha 7aa8ecf539, + clé import(src/modules/notifications/push.js). Stammdaten E1 inchangée.
- NOUVEAU banc src/__tests__/t36/importe-aufgeloest.test.js : tout import relatif (statique, export…from, import() littéral) de src (hors bancs) doit exister. Rouge avant (exactement les 3 lignes), vert après.
Lecteurs (1093, filtre-nav --propres, env -u complet, ./node_modules/.bin/vitest) en cours. Id du commit à suivre. Si tu t'y opposes, dis-le avant le push.

