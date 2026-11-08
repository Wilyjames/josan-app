# scripts/maquette — la maquette MA devient l'écran, par conversion automatique

Source : branche `coord/uebergabe`, `maquettes/ma-mitarbeiter-app.html`
(`git show origin/coord/uebergabe:maquettes/ma-mitarbeiter-app.html > /tmp/ma.html`).

1. `node scripts/maquette/css-praefix.cjs /tmp/ma.html src/modules/ma-design/ma-maquette.css`
   — le CSS copié tel quel ; le script préfixe chaque classe `md-` et pose la portée `.mad`.
2. `node scripts/maquette/html-zu-jsx.cjs /tmp/ma.html <onglet> <moment> <Composant> src/modules/ma-design/brut/<Composant>.jsx`
   — le DOM rendu de l'écran (390×844) écrit en JSX : commit « conversion brute », jamais retouché.
3. `node scripts/maquette/vorschau.cjs /src/modules/ma-design/brut/<Composant>.jsx /tmp/x.png`
   — capture du composant monté seul (serveur `npx vite` sur 5173), à mettre à côté de la maquette.

Seul travail à la main, dans les commits suivants : remplacer les exemples par les données réelles
et relier les boutons — sans toucher la structure ni les classes.

## Mesurer l'écart (porte : < 1 % à 390×844)

4. `node scripts/maquette/ecart.cjs <maquette.png> <app.png> <diff.png> [seuil%=1] [tolérance=24]`
   — compte les pixels qui diffèrent (au-delà de la tolérance par canal), écrit l'image des
   différences (rouge = écart) et sort `0` sous le seuil, `1` au-dessus, `2` si les tailles diffèrent.
   Les deux captures : 390×844, deviceScaleFactor 1, la maquette sans barre de démo ni cadre
   (`.demo`, `.device`, `.status` masqués), l'app en `?dev=ma` nourrie des données de la maquette.
   Comparer la même chose des deux côtés : la barre du bas fait partie de l'écran de la maquette.

## Options ajoutées (08.11.2026, B1 — ADDITIVES : sans option, sorties identiques à l'octet)

Contre-preuve : `HeuteBrut.jsx` et `ma-maquette.css` régénérés sans option = `cmp` identiques.

- `html-zu-jsx.cjs` : le style inline se découpe sur les « ; » hors parenthèses et guillemets (`stil-teilen.cjs`, 08.11 : `url(data:…;base64,…)`) ; sorties sans data-URL identiques à l octet (Heute, Team).
- `html-zu-jsx.cjs … [--hash "#ma"] [--wurzel <sél>] [--klicks '<json>'] [--praefix tm-] [--scope mtm] [--body-klassen]`
  — onglet `-` : ni W ni render() (team.html). `--wurzel` convertit l'élément lui-même ;
  `--klicks` atteint une vue ou une feuille avant la lecture (B3 : `--klicks '["[data-a=\"tkNew\"]"]' --wurzel "#sheet"`).
- `css-praefix.cjs <maquette.html> <sortie.css> [--alle-styles] [--skip ""|<regex>] [--praefix tm-] [--scope mtm] [--body-klassen embed] [--quelle-name …]`
  — toutes les `<style>` ; les classes du `<body>` s'accrochent à la portée (`body.embed X`, `.embed X` → `.mtm.tm-embed X`).
- `vorschau.cjs <comp> <png> [port] [--stil </src/…css>] [--element <sél>] [--app-schrift ja]`
  — `--app-schrift` charge la police de l'app (`/fonts/inter.css`, comme index.html) : sans elle la page vide
  rend en police de repli et l'écart mesuré vient du texte.
- `aufnahme.cjs <maquette.html> <png> [--tab t --moment m] [--hash] [--klicks] [--frame-klicks] [--maske chrome|aus|<css>] [--element <sél>]`
  — la capture de la maquette (côté gauche de la porte). Masque `chrome` (défaut) : `.demo` caché, `.device`
  sur 100dvh, puis resize + render (ne pas cacher `.device` : à 390 px c'est l'écran ; la règle
  « .demo,.device,.status » rend l'onglet Team vide). `--frame-klicks` clique dans l'iframe Team (team.html#ma).
  B2 : `--tab heute --element ".tabbar"` (390×84).

Team MA (B1) : `--wurzel .shell` (les règles `.embed .device …` ont besoin des ancêtres), écart 0,00 % sur Chats, Für dich, Gesendet.
