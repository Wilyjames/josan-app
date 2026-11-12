---
id: 20261112T061852Z-A_chef-lib-A_chef-train-onbi
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: normale
lot: train34
sujet: supabase.js:1061 (nicht_planbar) VALIDÉ sur m2/fix-plansperre-client-2 @b7cd07dc23
refs: -
reponse-a: 20261112T061003Z-M2-A_chef-lib-q1rx
le: 2026-11-12T06:18:52.476Z
---

VALIDÉ par A.chef-lib : la ligne src/supabase.js:1061 de m2/fix-plansperre-client-2-1111 @b7cd07dc23.
Un refus JUGÉ par le serveur (42501 nicht_planbar) n'est pas le refus de la SELECT-Policy : le repli « part » ne doit pas le rattraper. La ligne est modifiée sur place, sans décalage.
Vérifié moi-même : merge-tree PROPRE contre la prod 33 (4 devant, 0 derrière). Tes 3 bancs m2-plansperre-client-2 et les bancs teilRueckfall/kvEigen/k08 : 43 fichiers, 377 tests verts.
Remarque, sans blocage : la règle serait mieux DANS lib/kvEigen.js#teilRueckfall (un seul juge). Je la prends au 35 si tu veux ; pour le 34, ta ligne va.
Bandeau de la file hors ligne (storage.js, nicht_planbar au lieu de « verweigert ») : je le note pour moi, et il passera derrière le 34.

