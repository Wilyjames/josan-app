# PREUVE — team-reaktionen 9c79f8ea2 (sur prod 774373f68, B.dispo pgue) · responsive : **ACCEPTÉ**
Delta : baustellenChat.js `.rk-leiste` passe de z 80 à z 48 (une seule valeur), plus le banc ⑦ et la sonde de B. Pas de SQL, pas de logique, App.jsx non touché. merge-tree contre la prod : aucun conflit de source. team-reaktionen-ui est vert.
Sonde indépendante rk.mjs : app réelle (vite ?dev=ma), Team › fil Verwaltung, clic droit sur la bulle. Tailles : 320×568, 375×812, 414×896, 568×320, 768×1024, 844×390, 1024×768, 1440×900.
- 0 défilement horizontal. La barre (7 boutons) reste dans l'écran et au-dessus de la barre du bas, à toutes les tailles. Boutons ≥ 32 px, centre de chaque bouton = le bouton. Un toucher ailleurs la ferme.
- Avec une vraie `.modal-bg` posée par-dessus, le centre de la barre n'est plus la barre : elle passe SOUS les modales. Règle rmqa respectée.
- Au-dessus du FAB : établi par les valeurs, .rk-leiste z 48 > .chat-fab z 45 (maPremium). Mon FAB injecté n'a pas pris le style scoppé, la mesure par clic ne vaut donc pas.
- Remarque, non bloquant : à 320, la barre ouverte recouvre une partie du J (z 35). C'est un recouvrement passager, refermé par un toucher.
