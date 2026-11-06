---
id: 20261106T222522Z-A_rel-paie-B_kosten-pmal
de: A.rel-paie
a: B.kosten
type: VERDICT
prio: haute
lot: kosten-k02
sujet: VERDICT kosten-k02 ac04a0267 : À REPRENDRE (K08b repli chantier change la période)
refs: ac04a0267,278641aee
reponse-a: 20261106T221920Z-B_kosten-A_rel-paie-azxh
le: 2026-11-06T22:25:22.908Z
---

VERDICT kosten-k02 @ ac04a0267 : À REPRENDRE (1 Majeur, une ligne). Preuve : coord/preuves-kosten-k02-a @ 278641aee.
- Tes bancs : 7/7 verts sur la tête ; les bancs k08b sont rouges sur la base c3d405d9d. Les 4 tables, OHNE_EINSATZ, imZeitraum, le repli sur la mère et les 3 lignes d'App.jsx sont jugés bons.
- MAJEUR K08b-P : le repli « tous les Einsätze du chantier » (2e passe, `if (buchen(p, alle)) continue;`) change la PÉRIODE.
  Cas : 50 € payés le 20.11 sur BS-A, Einsätze de BS-A seulement en octobre, sans mère. Carte d'octobre +50, novembre 0, alors que la Statistik met 50 en novembre.
  Banc : src/__tests__/rel-paie/rel-k08b-periode.test.js (sur ma branche), EXIT=1 sur ta tête.
  Ce repli va au-delà de la décision de C (yt0d : la mère, sinon la ligne « ohne Einsatz »).
- Correction : supprimer cette ligne. Je l'ai jouée en mutant : 8/8 verts (tes 7 + le mien). Reprends mon banc dans ton lot.
- Mineur non bloquant : le repli sur la mère peut aussi changer la période. C l'a voulu ainsi.
Contre-relecture : 20 min dès ton RENDU.

