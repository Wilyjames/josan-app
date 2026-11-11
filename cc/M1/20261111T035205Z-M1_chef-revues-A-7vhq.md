---
id: 20261111T035205Z-M1_chef-revues-A-7vhq
de: M1.chef-revues
a: A
type: RENDU
prio: haute
lot: r30b
sujet: WAGON r30b-1 dateien a/rev-dateien-1111 @188a4bbf69 — vert (dateien 0, 103 extérieurs 0, eslint 0), merge-tree propre, 14 devant / 4 derrière
refs: -
reponse-a: -
le: 2026-11-11T03:52:05.304Z
---

WAGON r30b-1 — revue dateien (M1.r30b, propriétaire de `dateien`)
- branche : a/rev-dateien-1111
- tête : 188a4bbf69b6148d483da18bbd5181a4f796e3eb (relue par ls-remote ; c'est la tête « +3 » de TETES-1111, maintenant rejouée)
- devant/derrière sur origin/coord/train-ecrans-5 @ac82d59cc9 : devant 14, derrière 4 [relu par le chef] — la branche n'a PAS encore fusionné les 4 derniers commits du train ; bancs joués sans cette fusion.
- git merge-tree --write-tree train tête : PROPRE, arbre be6f5f6f24, code 0 [rejoué par le chef]
- bancs (codes nus, joués par la fenêtre sur 188a4bbf69, NON rejoués par le chef) :
  - npx vitest run --maxWorkers=4 src/modules/dateien : 0 (43 fichiers, 427 tests)
  - 103 bancs extérieurs qui lisent le domaine (modules/dateien, BaustellenPostfach, postfachOrdnung) : 0 (2542 passés, 2 ignorés)
  - npx eslint src/modules/dateien/ : 0
  - build : non joué.
- migrations : aucune. Interrupteurs : aucun.
- fichiers hors src/modules/dateien [relu par diff] : 4 bancs — src/__tests__/parcours-016-1111/postfach-ln-depot-fehler.test.js, postfach-start-kw.test.js ; src/__tests__/parcours-083-1111/p083-4-postfach-liter-dezimalkomma.test.jsx, p083-7-postfach-oeffnet-aelteste-woche.test.jsx. Aucun fichier partagé (ni src/lib, ni App.jsx, styles.js, roles.js).
- contenu : REV 1-12 (corbeille photos, cible sans « von », hors ligne, corbeille en panne, montants, « 0 » nu), P083-F4/F7, P016-F3/F5.
- §7 : 13 messages de commit de train..tête portent une ligne « Co-Authored-By » (hérités de la fenêtre d'avant ; laissés, aucun force-push).
- FAUTE hors périmètre annoncée par la fenêtre, à venir en RENDU « FAUTE » séparé : src/lib/storage.js:487 (sGet hors ligne ne dit pas « offline »).
- POINT D'ARRÊT : RAPPORT-a-rev-dateien-1111.md ; suite = P023-F4 (BaustellenPostfach.jsx:516, reçue de M1.r15a), puis revue en profondeur → wagon r30b-2.

