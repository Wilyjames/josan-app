# PREUVE ma-design-b1 T5 — B1-r5 534d81401e (responsive, C.rel-css)

App.jsx 22520 ✓ ; TeamMaB1 monté dans l'app réelle (L663/L20012), harnais MA palette, onglet Team par vrai tap, 14 tailles × 2 thèmes (TAP-TEAM-B1r5-14x2.log).
- 0 HSCROLL ; 0 cible couverte (elementFromPoint au centre de chaque bouton/ligne, défilement instantané) ; débords signalés = <animate> SVG (faux positif connu).
- **Constat beauté de 3d27090db5 LEVÉ** : FAB à 12 px au-dessus de la barre au téléphone (toutes tailles < 1024, y compris paysage), à 16 px du bas au bureau (sticky dans la colonne liste) ; centre du FAB = le FAB.
- En fin de liste, aucune ligne sous le FAB (320/390/1024/1440). En cours de défilement, le FAB passe au-dessus de la colonne des pastilles d'une ligne (comportement flottant normal).
- Hors lot : --mx-tabbar-h 83 périmé (barre 61) signalé par B.b1, même cause que c2 de Stunden T7.
