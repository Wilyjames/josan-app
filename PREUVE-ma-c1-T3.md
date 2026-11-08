# PREUVE ma-c1 T3 — C.rel-css — contre-relecture M1, Profil @ 4dae28375a (p1fq ; coque 0908ee339e)

Verdict : **ACCEPTÉ**. M1 (vgrid) est levé.

- Correctif : `repeat(7,minmax(0,1fr))`, `min-width:0` sur `.mx-vd` (la règle maison de cible tactile tenait chaque case à 44 px) et une container query sur la carte. Marge rendue à la règle générique d'A. App.jsx 22520.
- 14 tailles + 1050, 1100, 1150 et 1200, × clair/sombre (RESPONSIVE-18x2-T3.log) :
  - Verfügbarkeit : 0 cellule qui déborde partout (283 px à 1024, 294 à 1050, 316 à 1100, 339 à 1150) ; le samedi est dans la grille ;
  - aucun défilement horizontal, aucun débordement de carte ;
  - 60 éléments sur 60 touchés en leur centre ;
  - .mx-side et 2 colonnes ≥ 1024.
- Largeur des cases de jour, 34 px à 320 et 38 px à 1024 (hauteur ≥ 44) : acceptée selon la DÉCISION de C (3xpj). WCAG 2.5.8 (24 × 24) est tenu. Pour 44 px de large, il faut un autre dessin, ce qui est une décision de maquette (A1).
- Le bouton Josan n'est pas rendu dans ce harnais (welt=palette sur la coque 0908ee339e) : le recouvrement par J n'est pas mesurable ici. Il était conforme en T2.
- m (inchangé) : les plaques BS-014 et GG-JS se coupent au trait d'union (375, 1050).
- Non jugé : b607703c43 (fusion de la coque, ma-app.js +79/−41).
