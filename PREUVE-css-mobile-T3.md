# PREUVE css-mobile — T3 (refusion train 25, C.rel-css, 07.11 ~07:55Z)

Tête : 45de8e8f2 (coord/css-mobile-t25, base 8b38f205d = k3/deploy-t24d). VERDICT : ACCEPTÉ.

- Refusion 50d981aeb : `git diff 8b38f205d 50d981aeb | git patch-id --stable` = e3525345f03b… = celui de 7ddbdf0a9 sur f05ae3cac. Même diff (d9215430d + m1 7ddbdf0a9).
- Tête complète : ff704690fb6e (= annoncé ; c'est la refusion + l'épingle).
- Épingle 45de8e8f2 (ui-bilanz-qm-breite) : `endsWith(BREITE_FEIN + REFONTE)` devient `endsWith(BREITE_FEIN + REFONTE + MOBIL_FEIN)`. L'exigence est plus forte, rien n'est relâché.
  · ancienne épingle sur la refusion : EXIT 1 (le rouge annoncé, reproduit) ; tête : EXIT 0 (15/15).
  · mutants qualitaet.js : MOBIL avant REFONTE → 1 ; MOBIL débranché → 1 ; BREITE après REFONTE → 1. 3/3 tués.
- Voisins (vitest, 9 fichiers qui lisent QUALITAET_CSS / mobilFein / sélecteurs touchés) : 164/165. Seul rouge : charte4b.sweep-29-09 (.dt-punkt color-mix, dispoteam), ROUGE AUSSI SUR LA BASE 8b38f205d, sans lien avec css-mobile.
- Invariants App.jsx 22520 / roles.js 1901 / styles.js 21440. merge-tree 8b38f205d × 45de8e8f2 : 0.
- Mea culpa T1 : ma première relecture n'a pas lancé le banc voisin ui-bilanz-qm-breite, déjà rouge sur 7ddbdf0a9. Le rouge est relevé et corrigé par 45de8e8f2.
- Décision ① de B.t25 juste : 016f0a77d est un commit de preuve (branche orpheline), à ne jamais fusionner.
