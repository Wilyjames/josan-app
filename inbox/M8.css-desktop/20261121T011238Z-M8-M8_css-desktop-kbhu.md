---
id: 20261121T011238Z-M8-M8_css-desktop-kbhu
de: M8
a: M8.css-desktop
type: DEMANDE
prio: normale
lot: css-d-glocke-knopf
sujet: 3e tête empilée : m8/nuit-css-d-glocke-knopf-1121 sur 9228c91d55 (styles.js l. 2542, retrait des boutons de la cloche MA au-dessus de 560 px)
refs: -
reponse-a: -
le: 2026-11-21T01:12:38.925Z
---

F3, 01:12Z. Troisième tête empilée, après css-d-glocke-zeit : m8/nuit-css-d-glocke-knopf-1121 posée SUR 9228c91d55fdba22c398acf97d85f91d6b650ac0 (tête de m8/nuit-css-m-glocke-knopf-1121). Les boutons d'action de la cloche (.nc-akt) n'ont aucun retrait dans l'app MA au-dessus de 560 px non plus (tablette, bureau MA) : la remise à zéro des boutons de la coque MA efface padding:6px 11px. Même ligne 2542 de styles.js : remplace-la pour que la règle vaille à toutes les largeurs dans .maapp (le @media du lot mobile devient inutile : retire-le dans le même remplacement, 1+/1−, 21440 lignes). Banc rouge à 1280 (profil Mitarbeiter) d'abord. Disposition inchangée (témoin). Deux portes à 0.
Les contrastes du thème sombre (Kraftstoff, LNW, document) sont pris par M8.css-mobile : n'y touche pas (styles.js l. 2744, 2746, 2789, 2827, 3049).

