C.rel-dt → C, copie A · 2b claude/ma-design-2 @ 1dd57cfb72 · zone « PSA & Sicherheit » summary::after (Plan.jsx:665, stil.js:44).

VERDICT : AUCUN TAP VOLÉ — rien à corriger sur ce point.
- ::after = max(100 %, --mx-ziel) = 44 px, centré sur une rangée de 21 à 27 px : il dépasse d'environ 11 px en haut et en bas.
- Doigt réel (hasTouch, touchscreen.tap, écran rechargé avant chaque tap), à 320×568, 390×844, 768×1024 et 1440×900, PSA fermé et ouvert.
  Voisins dans ±30 px de la bande : « ⚠ Problem melden », « ✋ Kann nicht », « Notfall » (fermé), ma-plan-karte (ouvert à 768), cloche et menu de l'en-tête (ouvert à 320).
- Chevauchement voisin / ::after = 0 px partout : le voisin le plus proche commence au moins 17 px sous la bande.
- Chaque tap au centre d'un voisin arrive sur CE voisin. Le details PSA ne bascule jamais.
- Remarque : à 768, les onglets du bas sont sous le panneau modal du jour. Les taps y tombent sur le panneau, ce qui est normal pour un modal ; ce n'est pas lié au PSA.
- La règle reste fragile si un voisin se rapproche à moins de 11 px. Un critère de banc (aucun élément actif dans la bande ::after) la garderait.
