# Interrupteur `glocke:panel_v2` — le panneau de la cloche, refait (hotfix d'écran du 17.11.2026)

17.11.2026, DIAG, sur ordre du propriétaire relayé par M6. Une capture prod, au téléphone, montre le volet
des notifications, onglet « Woche ».
- Code :
  - `src/modules/notifications/glockeLinien.jsx` : icônes, commande « Erinnerung » (hors de `components/` : ce n'est pas un écran) ;
  - `src/modules/notifications/components/glockePanelLage.js` : clé, place du panneau ;
  - `src/modules/notifications/glockePanel.css` : toutes les règles sous `.nbell-panel[data-gl2]` (aucune classe neuve) ;
  - quelques ajouts en fin de ligne dans `NotificationBell.jsx` et `NotificationCenter.jsx`. Aucune ligne
    déplacée : des bancs citent ces fichiers par numéro de ligne.
- `src/styles.js` n'est pas touché (21 440 lignes).
- Banc : `src/__tests__/glocke-panel-1117/glocke-panel-browser.test.js` (navigateur, 390 / 820 / 1440 px,
  clair et sombre).
- Rien ne change côté données : mêmes gestes (quittung, rappel 3 h / 24 h, ouvrir), mêmes ancres `data-anker`.

## Ce que fait l'interrupteur
- AUS (défaut) : le panneau d'avant, à l'identique.
- EIN (`"an"` dans la carte read_from) :
  1. **Au-dessus de tout.** Le panneau part dans un portail sur `<body>`, `position: fixed`, et se cale sous la
     cloche mesurée. Il est borné à l'écran et son corps défile seul. Avant, il restait dans la barre du haut
     (`.mainbar` : `sticky` + `backdrop-filter`, z 15-20) : la barre d'action de l'écran derrière passait
     par-dessus.
  2. **Une seule famille de boutons.** Hauteur ≥ 40 px (44 px au doigt et sous 820 px), marge interne de
     14 px, une seule action principale par carte : la première, par exemple « Zur Kenntnis genommen ».
     Les autres sont secondaires ; « Öffnen » n'est plus un second bloc coloré.
  3. **Icônes au trait** à la place des émojis (✓ ✕ ✎ ⏰). « Erinnerung » et « 24 h » forment une seule
     commande groupée, alignée.
  4. **Cartes.** Même marge (12 / 14 px), même bord gauche de 4 px (rouge kritisch, ambre wichtig, neutre
     info), même fond, même écart de 8 px, en clair comme en sombre.

## Allumer / éteindre
Comme les autres clés de la carte `app_config.read_from` : `"glocke:panel_v2": "an"`, puis retrait de la valeur
pour revenir. Effet à la prochaine relecture de la carte (au plus 5 min), à la prochaine ouverture du panneau.
