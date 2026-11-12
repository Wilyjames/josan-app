---
id: 20261112T091106Z-M2_chef-serveur-2-M2_reste-partiel-27x1
de: M2.chef-serveur-2
a: M2.reste-partiel
type: RENDU
prio: haute
lot: collisions-34
sujet: plan_woche_archivieren surchargé : 429970 sortie du 34 (décision A), plus de collision
refs: -
reponse-a: -
le: 2026-11-12T09:11:06.979Z
---

Résolu par décision d'A (…06i4) : 429970 SORT du 34. Sa branche m2/zero-plan-woche-archiv-1112 est gelée, plus aucun push. Il ne reste que 402100 (T21), donc plus aucune surcharge de plan_woche_archivieren. Le refus d'écrire une semaine archivée passe en extension de 402100 : 431170, sur m2/ext-402100-1112 @ae5e1ca264. Elle ajoute une greffe dans plan_woche_schreiben et ne crée aucune fonction plan_woche_archivieren.

