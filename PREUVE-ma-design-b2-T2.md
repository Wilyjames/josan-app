# PREUVE ma-design-b2 T2 — C.rel-css — contre-relecture de cf24edc4bc (correctif af9fa631eb, patch-id a6c513234bb9)

Verdict : **ACCEPTÉ**. B1 et M1 de l8g9 sont levés.

- Correctif : --mx-tabbar-h:83px. Avec .mx-tabbar, .jd-knopf passe à bottom:h+safe+12, et .chat-fab s'empile au-dessus (+60). La prod et les modules ne sont pas touchés. Invariants 22520 / 1901 / 21440.
- 14 tailles × clair/sombre, 4 onglets (Heute, Team, Material, Stunden), avec un tap réel (RESPONSIVE-14x2-T2.log) :
  - aucun recouvrement J/barre, FAB/barre ni J/FAB ;
  - chaque onglet est touché en son centre (à 768×1024, Material est atteignable : barre à 942, J à 873-929) ;
  - J et le FAB restent dans la vue ;
  - la hauteur réelle de la barre est de 82 à 83 px partout, ce qui confirme les 83 px mesurés ;
  - ≥ 1024 : .mx-side, la règle est inactive.
- Les « J couvert » du log sont des faux positifs : le point touché est le SVG à l'intérieur de .jd-knopf (elementsFromPoint le confirme).
- Fin de page (Team, défilé jusqu'en bas) : les dernières lignes sont touchées en leur centre (à 320 : « Ein Antrag » 298-348, barre à 485 ; à 390 : 573-624, barre à 761).
- Portes : liens --controle « Rien à relancer », refus-motif-vide 0. Bancs maTabbar 18/18.
- merge-tree : propre contre la prod 1e070f0f67. Conflits seulement dans des fichiers générés (ANKER, LIENS, tables) et dans scripts/maquette/vorschau.cjs, contre ma-design, c2 et c1, à résoudre au train (m).
- Non jugé : 3d0a4a62ab (TeamGruppe), arrivé après la tête annoncée.
