# MA-DESIGN-B2 · barre du bas MA (puis appui à B1 : Brett, groupes, Sakra, Unterweisung)

Branche `claude/ma-design-b2`, base B1 `8b5f17b44c` (script partagé `scripts/maquette/maquette-umwandeln.mjs`) sur prod `d74040e7a0`.
À fusionner : `claude/ma-design-3` (MaTabIcon.jsx, jeton App.jsx L738/L19914/L19916) dès qu'elle sera sur origin.
Source : `coord/uebergabe` `maquettes/ma-mitarbeiter-app.html` @ 78c2eecb84 (v22), vues = la `.tabbar` avec chacun des 6 onglets actif.

| Date | État |
|---|---|
| 08.11 | Conversion brute : `src/modules/maTabbarB2/roh/*.roh.jsx` (6) + `ma-nav.css` (copie préfixée `.mtb2`, contre-vérifiée à l'octet). Konfig `scripts/maquette/ma-nav.konfig.json`. ESLint 0. `maquette-vergleich` EXIT=1 : il compare la page entière, et la maquette montre le panneau de démo puis l'écran, la barre sous le pli → option de découpe sur l'élément demandée à B1. Aucun branchement ; App.jsx non touché (pas de jeton). |
| 08.11 | Rouge de la comparaison EXPLIQUÉ. ① La barre est translucide (fond blanc à 92 %, flou de 14 px) : l'écran Heute transparaît derrière elle, alors que le ROH est vide → `verbergen` (visibility:hidden des deux côtés) sur #main, .status, .scrim, .sheet, .toast. ② `#demo` (panneau de démo, 166,47 px) cale la barre à y = ….25 au lieu de ….78 : les glyphes sont tramés sur une autre fraction de pixel → `maquette_ohne: ["#demo"]` (display:none). ③ Ce masquage doit être posé AVANT le premier rendu (addInitScript, à DOMContentLoaded) : posé après, Chromium garde le tramage de l'ancienne position (189 px, contre-preuve : la même maquette masquée tôt = 0 px face à son propre DOM isolé). Sonde locale (non commitée) : **0 px / 32760 sur les 6 vues, tolérance 0**. Clés ajoutées à ma konfig ; leur prise en charge dans `maquette-vergleich.mjs` est demandée à B1 (son fichier). |
