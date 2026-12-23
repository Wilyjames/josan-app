# MA-CSS : PRÊT À RELIRE

- **À prendre : `c4/css-telefon-1223b` @ c333367eba8784cf4a1ad02cc51af8c880067818.** Aucune clé, aucune migration. Contient CSS-BUERO 5f5f583caca et les menus du téléphone. Pour l'app du Mitarbeiter seule : c8e5b376eba, ed1857d4385, 025798a3582 et c333367eba8 par-dessus c648b94e750 (pas essayé séparément).
- Après la réunion : `node scripts/c2-vitesse/css-kritisch.mjs --erneuern`, puis `--pruefen`.
- Tests : 626 fichiers qui touchent ces feuilles, 7 639 verts, 10 rouges. Deux venaient de moi, corrigés et rejoués. Les 8 autres (7 fichiers) sont rouges aussi sans ce lot : dossier-audit-3-1219, n301, r355-css-kommentare-build, praefixliste (2), e5-app-komplett, app-kopplung ⑤, dossier-warum-1219. Trouvé et corrigé en plus : app-kopplung ①, AuthGate réépinglé avec la raison. Toujours rouge ailleurs : dossier-audit-1219-lot2 (`DispoFaden.jsx`).
- Pas joué : la suite entière ; un vrai téléphone.
- Tableau : `inventaire/MA-CSS.md`, 116 FAIT, 0 MANQUE, avec ses limites. Images : `inventaire/css-1223/ma-css-lot-1.jpg` à `-lot-3.jpg`.
- Fichier d'une autre fenêtre touché : `ville-terrain/stil.js` (trois petites règles ; en cas de conflit, prendre leur côté).
