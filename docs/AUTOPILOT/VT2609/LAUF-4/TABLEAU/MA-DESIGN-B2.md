# MA-DESIGN-B2 · barre du bas MA (puis appui à B1 : Brett, groupes, Sakra, Unterweisung)

Branche `claude/ma-design-b2`, base B1 `8b5f17b44c` (script partagé `scripts/maquette/maquette-umwandeln.mjs`) sur prod `d74040e7a0`.
À fusionner : `claude/ma-design-3` (MaTabIcon.jsx, jeton App.jsx L738/L19914/L19916) dès qu'elle sera sur origin.
Source : `coord/uebergabe` `maquettes/ma-mitarbeiter-app.html` @ 78c2eecb84 (v22), vues = la `.tabbar` avec chacun des 6 onglets actif.

| Date | État |
|---|---|
| 08.11 | Conversion brute : `src/modules/maTabbarB2/roh/*.roh.jsx` (6) + `ma-nav.css` (copie préfixée `.mtb2`, contre-vérifiée à l'octet). Konfig `scripts/maquette/ma-nav.konfig.json`. ESLint 0. `maquette-vergleich` EXIT=1 : il compare la page entière, et la maquette montre le panneau de démo puis l'écran, la barre sous le pli → option de découpe sur l'élément demandée à B1. Aucun branchement ; App.jsx non touché (pas de jeton). |
