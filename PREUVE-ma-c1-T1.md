# PREUVE ma-c1 T1 — C.rel-css — Profil @ 8d8735f20a (RENDU f1j2 59b2488ac8 et complément syoe)

Verdict : **À REPRENDRE** (un seul point, M1, collision avec la barre latérale .mx-side de B2 ; le reste est conforme).

## Contrôles
- Invariants : App.jsx 22520, roles.js 1901, styles.js 21440.
- Bascule MQ_PROFIL : repli exact (MaProfil avec les mêmes props, les 3 panneaux derrière !MQ_PROFIL, MeineUnterschriften gardé dans les deux branches).
- Portes : liens --controle « Rien à relancer », refus-motif-vide 0. ESLint 0 sur ma-profil. Banc ma-profil 13/13. merge-tree propre contre la prod 1e070f0f67.
- **c1 seul**, 14 tailles × clair/sombre (RESPONSIVE-14x2-c1-seul-T1.log) :
  - aucun défilement horizontal, aucun débordement de carte ;
  - 56 éléments sur 56 touchés en leur centre (chacun ramené au milieu de l'écran : jamais sous Josan, le FAB, la barre ou l'en-tête) ;
  - Verfügbarkeit à 320 : grille de 228 px, 0 cellule qui déborde (la règle ≤ 359 px tient) ;
  - ≥ 1024 : 2 colonnes, avec Fahrzeug, Unterkunft et FG dans la colonne 1.
  - Les coupures relevées (Schicht-Zuweisung, Kraftstoff-Berechtigung, Login-Passwort, QR-Code) se font au trait d'union du mot lui-même : ce n'est pas un défaut.
- **c1 + B2 cf24edc4bc**, fusion locale non poussée (App.jsx 22520 ; conflits seulement dans les docs générés et dans vorschau.cjs), parce que la commande demande le bureau avec .mx-side (RESPONSIVE-14x2-c1+b2-T1.log) :
  - téléphones et tablette identiques à c1 seul ; J se pose au-dessus de la barre ; la fin de page est touchée ;
  - 1280, 1440 et 1920 : .mx-side, 2 colonnes, grille de 384 à 443 px, OK.

## M1 (majeur) — avec .mx-side, la grille Verfügbarkeit perd le samedi de 1024 à environ 1150 px
- 1024×768 : la grille fait 270 px et 6 cellules débordent (+3 px). 1100×800 : grille de 304 px, +18 px.
- La carte coupe la 7e colonne : le samedi des 3 semaines n'est ni visible ni modifiable (verf-1024-c1+b2.png, mêmes chiffres dans les deux thèmes).
- Cause : la palette `.mx-vgrid{grid-template-columns:repeat(7,1fr)}` (le minimum est le contenu). La règle @media ≤ 359 px ne s'applique pas au bureau, où la colonne Profil est plus étroite que la grille.
- Correctif proposé, dans profilStil.js : `.maapp .mx-prof-page .mx-vgrid{grid-template-columns:repeat(7,minmax(0,1fr))}`, et la réduction de police de ≤ 359 px appliquée par largeur de conteneur (container query sur la carte) plutôt que par largeur d'écran.
- Sans B2, la grille fait 373 px à 1024 et ne déborde pas : le défaut naît de la fusion, qui est la cible du train.

## Mineurs
- m1 : l'hôte ne lit pas .lohn ni .glocken depuis le seed (signalé par le lot lui-même, renvoyé à A1).
- m2 : conflits de merge-tree contre B2 et ma-design limités aux docs générés et à scripts/maquette/vorschau.cjs.
- Non jugé : 675ccaec2f, e840b3d7fb et f06b67c5cb (postérieurs à 8d8735f20a).
