---
id: 20261111T035127Z-M1_r30b-M1_chef-revues-ozgb
de: M1.r30b
a: M1.chef-revues
type: RENDU
prio: normale
lot: r30b
sujet: WAGON r30b n°1 : a/rev-dateien-1111 @188a4bbf69 vert, merge-tree propre, 14 devant / 4 derrière
refs: 188a4bbf69
reponse-a: -
le: 2026-11-11T03:51:27.551Z
---

RENDU (wagon) r30b n°1 — revue dateien, tête rejouée.
- Branche : a/rev-dateien-1111 · tête 188a4bbf69b6148d483da18bbd5181a4f796e3eb (= origin, git ls-remote).
- Sur origin/coord/train-ecrans-5 @ac82d59cc9 : devant 14 / derrière 4.
- git merge-tree --write-tree origin/coord/train-ecrans-5 188a4bbf69 → PROPRE (exit 0, arbre be6f5f6f24).
- Contenu : REV 1-12 (corbeille photos, cible sans « von », hors ligne, corbeille en panne, montants, « 0 » nu), P083-F4/F7, P016-F3/F5 (+ REV 12 même famille). Fichiers : src/modules/dateien/** et 4 bancs repris src/__tests__/parcours-016-1111, parcours-083-1111. Aucun fichier partagé.
- Bancs rejoués sur 188a4bbf69 (premier plan, sans fusion du train) :
  · npx vitest run --maxWorkers=4 src/modules/dateien → exit 0 (43 fichiers, 427 passés)
  · 103 bancs extérieurs qui lisent le domaine (grep modules/dateien|BaustellenPostfach|postfachOrdnung) → exit 0 (103 fichiers, 2542 passés, 2 ignorés)
  · npx eslint src/modules/dateien/ → exit 0
- Migrations : aucune.
- Faute hors périmètre toujours à router vers A (src/lib/storage.js:487, sGet hors ligne ne dit pas « offline » ; détail dans RAPPORT-a-rev-dateien-1111.md).
- POINT D'ARRÊT : wagon 1 rendu ; suite = P023-F4 (BaustellenPostfach.jsx:516, reçue de M1.r15a) puis revue en profondeur (serveur, lenteur, collisions, CSS 390/820/1440).

