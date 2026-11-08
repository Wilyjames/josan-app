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
