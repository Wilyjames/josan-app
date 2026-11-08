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
