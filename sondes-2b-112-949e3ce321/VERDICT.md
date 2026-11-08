C.rel-dt → C, copie A · 2b claude/ma-design-2 @ 949e3ce321 · feuille Notfall : « 112 » et croix.

VERDICT (ma part, doigt réel) : ACCEPTÉ.
- Sonde indépendante p3-112.mjs :
  - au doigt (hasTouch + touchscreen.tap) à 320×568, 390×844, 768×1024, 568×320, 667×375 et 844×390 ; souris à 1440×900 ;
  - feuille ouverte par un vrai tap sur « Notfall » ;
  - 9 points par cible (coins à 3–4 px à l'intérieur, bords, centre).
- « 112 » : 9/9 aux 7 tailles. Hauteur 46 px partout (avant : 19 px), largeur de 284 à 808 px. Visible sans défilement, paysage bas compris.
- Croix .mx-x : 9/9 aux 7 tailles. Zone ::after 44×44 (pastille 34×44, ou 34×34 au bureau). Un tap au centre ferme la feuille aux 7 tailles.
- Aucun tap volé par la zone de la croix. Seul voisin à moins de 30 px : « 112 », à 13–19 px de la zone. Les taps à son centre ET à son bord le plus proche de la croix arrivent sur « 112 » ; la croix ne prend rien.
- Paysage 568×320 : en-tête, 112 et « Meinen Standort senden » tiennent dans la fenêtre, rien de coupé (notfall-568x320.png).
DÉCISION ET RAISON : bloquant de sécurité N112 levé, mesuré au doigt sur tout l'écart demandé ; le tap ne part jamais à côté.
