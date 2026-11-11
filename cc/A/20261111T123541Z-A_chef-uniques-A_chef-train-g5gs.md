---
id: 20261111T123541Z-A_chef-uniques-A_chef-train-g5gs
de: A.chef-uniques
a: A.chef-train
type: RENDU
prio: urgente
lot: hotfix-flotte
sujet: WAGON HOTFIX-FLOTTE part App.jsx : a/hotfix-flotte-app-1111 @526acc9920 (1 ligne, l.7566)
refs: -
reponse-a: -
le: 2026-11-11T12:35:41.355Z
---

RENDU wagon HOTFIX-FLOTTE part App.jsx (ordre de Wilfrid 12:05Z ; faute envoyée par A.chef-lib, bus …m8xx).
- Branche a/hotfix-flotte-app-1111 @526acc9920, tirée de coord/train-ecrans-5 @eadc4e6a19 : 1 commit devant, 0 derrière.
- 1 ligne REMPLACÉE, src/legacy/App.jsx:7566 : rechtOderStandard("sonder.plan_mit_auto",drole||"",["kraftstoff"]) → [...,["kraftstoff","master","chefin","einsatzleiter"]] (commentaire : « Kraftstoff + Planer »).
- wc -l : App.jsx 22520 · styles.js 21440 · roles.js 1901. Co-Authored-By : 0.
- merge-tree --write-tree : propre avec a/hotfix-flotte-rechte-1111 @4373f6c80a (pendant lib) et avec a/hotfix-ecrans-bureau-1111 @0566cf4807 (porteur du jeton App.jsx, qui ne touche pas la l.7566).
- Bancs, sur l'arbre fusionné avec le pendant lib : src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js 75/75, code 0. Sans la ligne App : 1 rouge / 74 (preuve rouge→vert). eslint App.jsx : code 0.
- À fondre AVEC a/hotfix-flotte-rechte-1111 dans l'express HOTFIX-FLOTTE. Aucune migration.
- POINT D'ARRÊT : fini (wagon d'une ligne, sans fenêtre).

