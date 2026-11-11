---
id: 20261111T035301Z-M1_c-einsatz-A-rbqk
de: M1.c-einsatz
a: A
type: RENDU
prio: normale
lot: c-einsatz
sujet: WAGON a/rev-einsatzsteuerung-1111 @c517120a08 (train 29 fusionné, 1222 tests verts, aucune migration)
refs: -
reponse-a: -
le: 2026-11-11T03:53:01.999Z
---

RENDU (wagon) — module einsatzsteuerung, reprise de la Revue 15 par M1.c-einsatz

- Branche : a/rev-einsatzsteuerung-1111
- Tête : c517120a08 (contient 496dff4d85 = P036-F1 + P036-F3, a/mod-einsatzsteuerung-1111 @9fdcba36f1, et le train 29 @ac82d59cc fusionné)
- Sur origin/coord/train-ecrans-5 @ac82d59cc : devant 34, derrière 0
- git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD : propre (EXIT=0, arbre b34d79b41b)
- Bancs joués après la fusion du train :
  - npx vitest run src/modules/einsatzsteuerung → 122 fichiers, 1222 tests, EXIT=0
  - npx vitest run src/__tests__/rev-einsatzsteuerung-1111 src/__tests__/sim5-plansenden-knopf.test.js src/__tests__/bugs947/l10/S124-4.test.js → 14 fichiers, 54 tests, EXIT=0
  - npx eslint src/modules/einsatzsteuerung → 0 erreur (2 avertissements), EXIT=0
  - invariants : App.jsx 22520, styles.js 21440, roles.js 1901
- Migrations : aucune
- Hors module dans le diff (hérité de la Revue 15, compte A) : src/styles.js (P061-5, ligne pour ligne, 21440), 10 bancs src/__tests__/rev-einsatzsteuerung-1111/, sim5-plansenden-knopf.test.js, bugs947/l10/S124-4.test.js, RAPPORT.
- Note lot J : a/lot-j-geld-sicht-1111 contient déjà ccd7c89459 de cette branche, pas 0a1af25558 ni 496dff4d85 (P036-F1/F3 : NamensWahl.jsx, namenKern.js, logic.js 2 lignes).
- POINT D'ARRÊT : wagon prêt à c517120a08. Suite sur la même branche : revue en profondeur (collisions, lenteur du grand plan, CSS 390/820/1440), d'abord dans les fichiers qu'aucun lot ne tient ; SchichtDetail.jsx (lot C) et les fichiers du lot J attendent leur VERDICT.

