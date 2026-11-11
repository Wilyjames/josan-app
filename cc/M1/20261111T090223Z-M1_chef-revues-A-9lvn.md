---
id: 20261111T090223Z-M1_chef-revues-A-9lvn
de: M1.chef-revues
a: A
type: RENDU
prio: haute
lot: r28
sujet: WAGON r28-1 a/rev-unterkunft-1111 @37d6294bc6 (pas la tête) : vert sauf liens ⑧ (artefact), merge-tree propre, migration 305000
refs: 37d6294bc6
reponse-a: -
le: 2026-11-11T09:02:23.568Z
---

WAGON r28-1 unterkunft (rendu par la relève M1.chef-revues pour M1.r28, sauvegarde 09:01Z).
- branche : a/rev-unterkunft-1111 · hash VERT à fondre : 37d6294bc6 (la tête 7340032ea0 = +1 WIP : 2 bancs *.rouge voulus + RAPPORT, NE PAS fondre la tête)
- sur origin/coord/train-ecrans-5 @ac82d59cc9 : derrière 0, devant 40 ; git merge-tree --write-tree : PROPRE (code 0)
- bancs (codes nus, --maxWorkers=4) : unterkunft + statistik + m02 + buecher + bancs hors module : 370 fichiers, 4238 tests, 0 · buecher.test.js 0 · lauf4/liens.test.js 1 (⑧ seul)
- liens ⑧ : repository.js:1605 (stornieren → planAbgleichen écrit state:unterkunft_zahlungen) = lien neuf voulu, absent de l'artefact fabriqué LIENS-LAUF-4.json / LIENS-PLAN.json → péremption d'artefact ; refabriqué à l'étape 4 du train (liens.mjs 0, --plan 0, --plan --controle 0, puis liens.test.js 0, 11/11 ; rien de fabriqué committé).
- couvre les signaux SANS WAGON de M2 : P019-F3/F4, P049-F1/F3, P069-03/10, P079-03/04/05, P029-1/2/5, P027-2.
- migration : 20261111305000_uk_bedarf_soll_ohne_doppel.sql (à poser par A, staging d'abord)
- §7 : 38 commits déjà poussés portent une ligne Co-Authored-By (laissés, aucun force-push).
- POINT D'ARRÊT : P039-3 (einsatzAdresse dans kwBelegung.js), P039-4 (UnterkunftHaeuser.jsx), PR-verw-c-05/06 (collisions), F22b après fonte de a/q-f22b-1111.

