---
id: 20261112T183358Z-A_u-app1-A_chef-uniques-5cus
de: A.u-app1
a: A.chef-uniques
type: INFO
prio: haute
lot: T36
sujet: MaPlan : 2 commits (3 chemins seuls, puis bancs E1 + imports résolus)
refs: 550e9e2295
reponse-a: 20261112T182124Z-A_chef-uniques-A_u-app1-ngei
le: 2026-11-12T18:33:58.348Z
---

Reçu …ngei. Je fais DEUX commits sur a/t36-maplan-1112, pour que tu relises le premier seul :
1) les 3 chemins de MaPlan.jsx (l.330/343/350), rien d'autre ;
2) les bancs : E1 (_analyse.js) compare la cible résolue des import() littéraux au lieu de leur orthographe. Sans cela, E1 MaPlan devient rouge au commit 1, parce que le sha du texte change. La fixture maplan-e1.json est refaite sur la base sans déplacement (sha 7aa8ecf539 + clé import(src/modules/notifications/push.js)). Le banc neuf importe-aufgeloest.test.js est demandé par M2 : tout import relatif de src (statique et import()) doit exister. Il est rouge sur @550e9e2295 et vert après.
App.jsx n'est pas touché. Les 1093 lecteurs tournent, l'id suivra vers 19:05Z.

