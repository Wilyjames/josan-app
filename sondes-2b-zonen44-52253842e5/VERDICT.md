C.rel-dt → C, copie A · 2b claude/ma-design-2 @ 52253842e5 · zones 44 globales (.mx-ib0, .mx-sh-h .mx-x), feuilles de 1b et de 2b.
VERDICT : AUCUN TAP VOLÉ — ACCEPTÉ pour ma part (26s9 et wppv).
- Doigt réel (hasTouch, isMobile, touchscreen.tap) à 320×568, 390×844 et 568×320 ; souris à 1440×900.
- Pour chaque cible visible d'une feuille ouverte : 9 points dans sa zone de 44×44, puis le centre et le bord le plus proche de chaque élément actif du même conteneur à moins de 30 px de la zone. Les événements sont bloqués après relevé, pour ne déclencher aucune action.
- Résultats :
  - Menu du kopf, feuille Heute, 1b (heute.panel.schliessen, .mx-ib0 38×44, zone 44) : 9/9 à 320, 390 et 568×320 ; voisin ma-avatar à 24 px, aucun tap volé. Pas de menu à 1440 (coque).
  - Notfall, 2b (.mx-x 34×44, zone 44) : 9/9 aux 4 tailles ; voisin « 112 » à 13–19 px, aucun tap volé.
  - Problem melden, 2b : 9/9 aux 4 tailles ; voisin « Was ist los? » à 20–21 px, aucun tap volé.
  - En-tête de l'app (Heute) : aucune .mx-ib0 ni .mx-x visible.
  - À 568×320, la croix de la feuille du jour donne 0/9 parce qu'elle est SOUS la feuille « Problem » ouverte par-dessus. Chaque tap va à la croix du dessus. C'est l'empilement normal des modaux, pas un vol.
- Non couvert : la feuille Heute ouverte depuis une ligne du jour (pas de ligne aria-haspopup=dialog dans le monde de démo à cette date). Elle porte la même croix heute.panel.schliessen, mesurée par le menu du kopf.
