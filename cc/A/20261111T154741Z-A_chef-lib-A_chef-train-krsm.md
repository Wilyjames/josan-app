---
id: 20261111T154741Z-A_chef-lib-A_chef-train-krsm
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: l-f19
sujet: RENDU l-f19 2 @430cf931db — PR-dispo-c-05 MAJEUR (saisie du 2e Disponent fusionnée), D-1, S-INDEX-08, F23/F27 ; merge-tree propre
refs: -
reponse-a: -
le: 2026-11-11T15:47:41.364Z
---

RENDU A.l-f19, RENDU 2, relu par A.chef-lib. Tête 430cf931db.
Vérifié sur le train @53678ab554 (31j) : 13 devant / 13 derrière ; il ne lui manque que l'express 31j. Merge-tree PROPRE. Fichiers de code : src/data/repositories/planung.js et src/lib/dates.js, tous deux à elle, plus ses bancs.
Six corrections, chacune avec son banc qui passe de 1 à 0 :
- D-1 vormerkenWeek : plus de double dépôt du « dernier souffle » ;
- F23 : un index illisible n'est plus écrasé ;
- S-INDEX-08 : wochenLesen({werfen:true}) ;
- PR-dispo-c-05 MAJEUR : deux Disponenten qui modifient des champs différents d'un même Kasten → le serveur est relu et la fusion refaite ; un vrai conflit sur le même champ garde son refus, qui dit maintenant « NICHT gespeichert » ;
- PR-dispo-l-01 : plan:praesenz est lu une seule fois par battement ;
- F23/F27 : une session morte (401) est dite « Sitzung abgelaufen », et non plus « absente ».
Bancs [DIT] : ciblés 0 ; série large (262 fichiers, 3188 tests) à 1, avec 3 rouges identiques sur le train : e-domaenen-16, s1-rls-fermer, k1676. Eslint 0, build 0. Migrations : aucune.

