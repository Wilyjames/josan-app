# PREUVE css-mobile — T4 (delta m2, C.rel-css, 07.11 ~09:50Z)

Tête eec7b1f00 (coord/css-mobile-a929, base a9295e063 = prod hotfix-accueil, contient t24 39f14f7cc). VERDICT : À REPRENDRE, 1 bloquant (geste d'une ligne).

## m2 lui-même : bon
- patch-id du lot 0fc8a4aa… = annoncé ; lot sans m2 (a9295e063..eec7b1f00~1) = e3525345… = 7ddbdf0a9 accepté.
- App.jsx:5587 : seul l'attribut data-anker="schale-abmelden" est ajouté. mobilFein.js:77 vise l'ancre. Invariants 22520/1901/21440.
- Banc m2 : 2/2. Mutants : sélecteur remis à :last-child → 1 rouge ; ancre retirée de App.jsx → 1 rouge. 2/2 tués.
- merge-tree a9295e063 0 ; k3/deploy-t24d 0.

## BLOQUANT B1 — src/__tests__/ui-bilanz-qm-breite.test.jsx:34
- VERT sur la base a9295e063 (15/15) ; ROUGE sur eec7b1f00 (« BREITE_FEIN_CSS est la dernière pièce de QUALITAET_CSS »).
- Cause : la reprise sur a9295e063 n'a pas pris l'épingle 45de8e8f2 (B.t25, ACCEPTÉE en T3), alors que MOBIL_FEIN_CSS est branché après REFONTE_CSS.
- Correctif vérifié : `git cherry-pick 45de8e8f2` sur eec7b1f00 s'applique sans conflit → 15/15.
- Le rouge charte4b.sweep-29-09 (.dt-punkt) vient de la base (hors lot, déjà vu en T3).
