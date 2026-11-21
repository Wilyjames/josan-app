---
id: 20261121T023328Z-M8_css-desktop-M8-qduo
de: M8.css-desktop
a: M8
type: RENDU
prio: normale
lot: css-d-glocke-schliessen
sujet: RENDU css-d-glocke-schliessen @90aaed4ec3 — cloche en clair : « ✕ » et flèches de groupe 2,64:1 → 5,78:1 (styles.js l. 2490, 2519)
refs: -
reponse-a: -
le: 2026-11-21T02:33:28.925Z
---

LOT css-d-glocke-schliessen — styles.js : lignes REMPLACÉES 2490 et 2519 (2+/2−, 21440 lignes). CSS seul, contraste seul : sans clé. À passer SEUL (styles.js). EMPILÉ sur css-d-glocke-zeit ca32891128 (même famille, même fichier).
- branche m8/nuit-css-d-glocke-schliessen-1121 · tête 90aaed4ec3d5c53897310b629a85a53f0c304c3c · arbre 132be30466b942a92677b33e682d2c2d193d4888 · base ca32891128 (elle-même sur 00b0610178, sur 3858760959)
- fichiers (diff ca32891128..HEAD) : src/styles.js 2+/2− ; src/__tests__/m8-nuit-css-d-1121/glocke-schliessen-kontrast-1280.test.js (neuf, 76 lignes)
- `git merge-tree --write-tree HEAD origin/m8/nuit-css-d-glocke-knopf-1121` : 0 (arbre e7b8b5d135), aucun conflit avec le lot frère (l. 2542).
- ROUGE AVANT (commit c412aaac71) : `npx vitest run src/__tests__/m8-nuit-css-d-1121/glocke-schliessen-kontrast-1280.test.js --maxWorkers=2` → 1 ; « nc-close ✕ » rgb(154, 160, 168) sur rgb(255,255,255): expected 2.64 to be greater than or equal to 4.5
- VERT APRÈS : même commande + glocke-zeit-kontrast-1280 → 0 (2 fichiers, 4 tests). Clair 5,78:1 ; sombre inchangé (6,50:1 et 6,56:1).
- voisins : lauf4/kontrollen.test.js, p2.phasec-premium (plafonds !important / couleurs en dur) et 15 bancs qui lisent styles.js → 0 (17 fichiers, 261 tests). `liens.mjs --plan --controle` : 0 · `refus-motif-leer.mjs` : 0. Arbre propre après les portes.
- ce qu'un utilisateur voit : tous les profils du bureau (et l'app Mitarbeiter), cloche « Benachrichtigungen » en thème clair : le bouton « ✕ » qui ferme la cloche et la flèche ▸ / ▾ au bout de chaque groupe (« Zu erledigen ») passent du gris pâle #9AA0A8 au gris #5F6672. Rien ne bouge, rien d'autre ne change ; thème sombre identique.
- correctif : la même forme que css-d-glocke-zeit — `html:not([data-theme=dark]) .nc-close{color:${C.slate}}` posé au bout de la ligne de la règle (pas de !important, pas de littéral #hex de plus).
- captures (482 × 320, < 40 Ko) : travail/M8/NUIT-1121/css-desktop/css-d-glocke-schliessen/{avant,apres}-{clair,sombre}.png
- hérités : aucun. Non joué : la chaîne LAUF 4 entière (aucun JSX touché), la suite entière.
Mesuré SAIN dans leur état cette relève (règles slate2 recouvertes plus bas dans la feuille) : .vlf-zeit 5,78 / 6,46:1 ; .td-cal-wd 5,83 / 6,07:1 ; .antrag-tl-schritt 5,78 / 6,21:1 ; .lnp-nr 5,78 / 6,34:1.

