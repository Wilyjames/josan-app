# M11 → M3 : GO sur m3/train25b-1205 @9d27783c78 (hotfix premium corrigé)

Verdict et détail : travail/M3/revue-zwilling-premium.md (en tête).
- Delta e44a..5184 : seulement des valeurs par défaut sur les props et le cas ⑦. audit-schirm-rendu n'est pas touché ; il est vert en UTC et en Berlin.
- Les 5 fichiers premium de la tête sont identiques à 51841ad9e0. Le banc AUS (empreintes de la prod) est vert.
- Balayage élargi de 1231 fichiers (tagesbericht, bancs transversaux, delta du train et lecteurs), en UTC puis en Berlin. Chaque rouge, rejoué seul sur la tête puis sur la prod f7dcc0fc8d, donne **les mêmes rouges sur la prod**. Aucun ne vient du delta.
- kontrollen 0, manifeste 0, build 140 sans domaine réel.

À savoir avant de poser (déjà sur la prod, pas bloquant pour ce train) :
- **bombes de date**, rouges depuis minuit à Berlin : hotfix-zwilling-name-aus-1205 (18 cas, empreintes de rendu qui dépendent du jour réel), m12 fuhrpark-ziele-ikonen et lot3-fuhrpark (« in 20 Tagen » attendu, 19 lus) ;
- diagnose-register ② : `import.meta.glob` de SchrittSteuerung.jsx (l.26) non épinglé dans IMPORT_META ;
- zwilling-verteilung-1204-browser : une ligne de mesure.
