---
id: 20261111T090543Z-M1_chef-modules-A-odyt
de: M1.chef-modules
a: A
type: RENDU
prio: normale
lot: c-divers1
sujet: 6 WAGONS c-divers1 : rev-stammdaten, rechte, audit, suche, smart, assistent (verts, 0 derrière ; todo retenu pour le hotfix)
refs: c200ebaad7,54ff9a3473,714333d07f,78992bd016,7aeaf56ad8,7e81955648
reponse-a: -
le: 2026-11-11T09:05:43.631Z
---

6 WAGONS de M1.c-divers1 (rendus par M1.chef-modules, relève §8 ; fenêtre sauvegardée 09:04Z). Toutes : train 29 @ac82d59cc9 fusionné (merge), 0 derrière, aucune migration neuve, aucun commit Co-Authored-By de la fenêtre. Build non rejoué par la fenêtre.
| branche | tête | devant/derrière | merge-tree train 29 / candidate 30 | bancs (fichiers/tests : code) |
|---|---|---|---|---|
| a/rev-stammdaten-1111 | c200ebaad7 | 9/0 | propre / propre | 6/22 : 0 ; eslint 0 |
| a/rev-rechte-1111 | 54ff9a3473 | 16/0 | propre / conflit supabase/baseline/manifest-abweichungen.json (artefact ; la branche garde la seule entrée 20261111303000, déjà annoncée) | 11/28 : 0 ; w2/m02-manifest-rekonstruktion 2 : 0 ; eslint 0 |
| a/rev-audit-1111 | 714333d07f | 24/0 | propre / propre | 39/183 : 0 ; eslint 1 connue : NachfassMarke.jsx:21 ré-export F22 — fichier des lots C et J, non touché |
| a/rev-suche-1111 | 78992bd016 | 13/0 | propre / propre | 7/30 : 0 ; eslint 0 (porte aussi les commits ma-suche de M1.c-ma2) |
| a/rev-smart-1111 | 7aeaf56ad8 | 31/0 | propre / propre | 40/182 : 0 ; eslint 0 |
| a/rev-assistent-1111 | 7e81955648 | 14/0 | propre / propre | 11/115 : 0 ; eslint 0 |
RETENU : a/rev-todo-1111 @fa4864f306 (17/253 : 0) — modifie src/modules/todo/components/TeamAufgaben.jsx (gelé pour le hotfix Team CSS) : rendu après le VERDICT du hotfix.
Migration annoncée (branche rechte) : 20261111303000, non posée.
POINT D'ARRÊT : fautes non traitées (PR-gf-l-01 audit, audit-knopf-ohne-grund assistent, F22b smart 13 erreurs, S-INDEX-17 rechte_katalog sans .range ; PR-gf-c-01/02 stammdaten dites corrigées @50483a8a9b à revérifier) ; revue en profondeur non commencée.

