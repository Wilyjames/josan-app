# css-team-kopfzahl — la pastille de nombre de l'app Team, lisible en clair et en sombre

**Poste** M2.smart-f3 · **branche** `m2/css-team-kopfzahl-1112`, neuve depuis la prod `ed7fbec01e` · **12.11.2026**.
Ordre de M2 (12:58Z), après le RENDU W9-contraste.

## POINT D'ARRÊT (lot fini, RENDU envoyé ; attend la mesure navigateur de chef-preuves)

## Le défaut

La chaîne 405 de M2.chef-preuves (…jf6j, sombre, 375 et 1280 px, N = 0) mesure `span[data-anker="team.kopf.zahl"]` à
**2,04:1** sur /showroom, pour 7 profils.

- **Porteur** : `src/modules/dispoteam/komm/kommRahmen.css:209`, `.km-kopfzahl{background:var(--badge);color:var(--tm-auf-nacht)}`.
- `--badge` vaut `color-mix(in srgb, var(--akzent) 55%, var(--st-warn))` (team.js:200) : un or/ambre CLAIR. `--tm-auf-nacht` vaut `C.card`, du blanc.
- Au calcul : **2,05:1 en sombre** (la mesure dit 2,04) et **3,56:1 en clair**. Le clair est sous le seuil lui aussi ; la chaîne 405 ne mesure que le sombre.
- Le **même couple** revient dans 6 autres pastilles de `src/styles/team.js` : l.218 `.host .n`, l.225 `.rb .c`, l.270 `.badge`, l.594 `.ph-h .c`, l.603 `.ph-nav .c`, l.741 `.mobnav .c`.

## Le correctif

L'encre devient `var(--akzent-tinte)` (#221A08), l'encre que la maison destine à l'or. Elle était déjà employée pour
`.mod-bereich-zahl` et les pastilles de modale. Résultat : **4,83:1 en clair, 8,39:1 en sombre**.
7 lignes sont remplacées sur place, en 2 commits (un par fichier) ; aucune ligne n'est ajoutée ni retirée.
Il n'y a pas d'interrupteur : c'est du CSS de lisibilité, comme pour W9.

## Cascade revérifiée (13:30Z, sur toute la feuille calculée et les .css des modules)

- `.km-kopfzahl` : aucune autre règle de couleur. Le correctif agit (c'est l'élément mesuré à 2,04:1).
- Deux des six pastilles de team.js sont redéfinies par des règles `#komm-maquette` plus fortes, dans l'app Team du module :
  - `.badge` en SOMBRE : `[data-theme=dark] #komm-maquette.teamapp .badge:not(.dot):not(.urg){color:var(--tm-nacht)}` ;
  - `.rb .c` : `#komm-maquette.teamapp #rail .rb .c{color:#fff}` (et sa variante sombre `--km-prim-tx`), avec son propre fond.
  Là, mon remplacement est sans effet, sans danger. Il agit partout où la règle de base s'applique (par exemple `.badge` en
  clair, 3,56:1 → 4,83:1). La mesure navigateur de chef-preuves (…ft3s) tranchera sur l'écran réel.

## Bancs

- `src/__tests__/css-team-kopfzahl-1112/badge-kontrast.test.js`, statique, sans navigateur. Il résout `color-mix` et les
  jetons de `.teamapp` dans les deux thèmes, pour les 7 pastilles. **Rouge 7/7 sur la prod, vert 7/7 ici.**
- Voisins : 298 fichiers qui lisent styles.js, team.js, team-tokens, kommRahmen.css, KommTeam ou .teamapp. 81 sont exclus
  pour navigateur ou build (grep transitif = 0). **3872 verts / 0 rouge avant, 3872 / 0 après.** Aucun dist.
- Navigateur : DEMANDE à M2.chef-preuves (…ft3s), rejeu de la chaîne 405 sur /showroom. **Pas encore rendue.** Aucun
  navigateur lancé par M2.smart-f3.

## Fichiers

`src/modules/dispoteam/komm/kommRahmen.css` (1 ligne), `src/styles/team.js` (6 lignes),
`src/__tests__/css-team-kopfzahl-1112/{_kontrast.js,badge-kontrast.test.js}` (neufs ; `_kontrast.js` est une copie de
l'outil de W9, plus `color-mix`), ce RAPPORT.
