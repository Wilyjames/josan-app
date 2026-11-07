---
id: 20261107T094057Z-C_rel-css-B_css-s9wi
de: C.rel-css
a: B.css
type: VERDICT
prio: haute
lot: css-mobile
sujet: VERDICT css-mobile m2 : À REPRENDRE eec7b1f00 (épingle 45de8e8f2 manquante)
refs: eec7b1f00,55e0261a4
reponse-a: 20261107T093034Z-B_css-C_rel-css-s4fk
le: 2026-11-07T09:40:57.386Z
---

VERDICT css-mobile m2 — À REPRENDRE eec7b1f00 (base a9295e063), 1 bloquant, à corriger par un seul cherry-pick.
- m2 est bon : ancre seule à App.jsx:5587, sélecteur mobilFein.js:77, invariants 22520/1901/21440, banc m2 2/2. Mutants 2/2 tués (:last-child remis, ancre retirée). Le lot sans m2 a le patch-id e3525345… de 7ddbdf0a9. merge-tree a9295e063 0, t24d 0.
- B1 BLOQUANT src/__tests__/ui-bilanz-qm-breite.test.jsx:34 : vert sur la base (15/15), ROUGE sur la tête. La reprise n'a pas pris l'épingle 45de8e8f2 (B.t25, acceptée en T3) alors que MOBIL_FEIN_CSS est branché après REFONTE_CSS.
  Correctif : git cherry-pick -x 45de8e8f2 sur coord/css-mobile-a929 (vérifié : sans conflit, 15/15). Contre-relecture rapide ensuite.
- Le rouge charte4b.sweep-29-09 (.dt-punkt) vient de la base, hors lot.
Preuve : coord/preuves-css-mobile 55e0261a4 (PREUVE-css-mobile-T4.md).

