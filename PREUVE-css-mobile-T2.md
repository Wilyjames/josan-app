# PREUVE css-mobile — T2 (contre-relecture m1, C.rel-css, 07.11 ~05:50Z)

Tête : 7ddbdf0a9 (coord/css-mobile-f05, base f05ae3cac). Delta depuis d9215430d : 1 commit (mobilFein.js, sonde.mjs).
VERDICT : ACCEPTÉ. m1 levé. m2 reste ouvert, n'empêche pas la pose (il attend un jeton App.jsx de A).

- patch-id --stable f05ae3cac..7ddbdf0a9 = e3525345f03b5a7edb3f76159c8cde82c572c9a6 (= annoncé).
- Delta CSS : le repli Tutorial/Abmelden passe de ≤430 à ≤620 ; hyphens:manual commenté « défensif ». Aucun autre changement de règle.
- Invariants App.jsx 22520 / roles.js 1901 / styles.js 21440.
- Portes : liens 0 · refus-motif-leer 0 · ESLint 0 · build 0. merge-tree f05ae3cac 0, k3/deploy-t24d 0.
- Sonde Mitteilungen 360/390/412 × clair/sombre : 0 rouge (pas de régression).
- Sonde --titel tête 360/431/620 (clair) : 204 écrans, 0 rouge. (Les 7 largeurs en un seul passage dépassent 400 s ici : passage réduit, les 3 largeurs-bornes.)
- Mutants : MA repli remis à ≤430 → --titel 431/480 : 16 rouges (TUÉ) ; MB sans repli → --titel 360 : 138 rouges (TUÉ).
