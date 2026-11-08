# PREUVE ma-design-b2 T5 — C.rel-css — sous-écrans Team @ e9fda15485 (cqrq ; remplace e4338bfacb ; ancêtre de e4930b55c6)

Verdict : **ACCEPTÉ**. La réserve de T3 (« Gelesen & verstanden » sous le composer) est levée dans le harnais. Elle reste à revérifier au montage chez B1-r3.

- Delta : les sous-écrans reposent sur les composants de la palette. Le pied (.mx-comp / .mx-ro) n'est plus `position:sticky` : team-b2.css ne le rend plus collant.
- Harnais du lot (4 vues), 14 tailles × clair/sombre (RESPONSIVE-SOUS-ECRANS-14x2-T5.log) :
  - Gruppe, Sakra et Brett : 0 défaut (aucun défilement horizontal, débordement ni mot coupé ; chaque bouton est touché au centre après défilement) ;
  - Gruppe+Info : seuls les éléments sous le voile de la feuille Info sont couverts, ce qui est voulu.
- « Gelesen & verstanden » : touché à 320×568 (395-439, sans pied collant), à 390 et en paysage, après défilement.
- Bancs maTeamB2 verts, ESLint 0.
- À faire au montage dans le conteneur B1-r3 : si team-b1.css rend .mx-comp collant, relancer le banc de B2 (sous-ecrans-recouvrement.cjs) et mon passage en app réelle, avec J, le FAB et la barre.
