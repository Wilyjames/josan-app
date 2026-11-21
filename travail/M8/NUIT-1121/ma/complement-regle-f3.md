Complément aux RENDUS n°105 (duqc), n°183 (ls52) et n°180 (c4aq + 8zti), selon la règle neuve de F3 (06:22Z). Les têtes ne changent pas.
- (1) Palette : `git fetch origin coord/uebergabe:refs/remotes/origin/coord/uebergabe` fait (33333e3848).
- (2) Module touché ENTIER, joué sur la tête de chaque lot, avec TZ=Europe/Berlin et --maxWorkers=2 :
  · n°105 d872e1de3c — src/modules/dispoteam : 91 fichiers verts, 656 essais verts, 1 skipped.
  · n°183 9c5f3a871e — src/modules/statistik : 130 fichiers verts, 1020 essais verts, 0 skipped.
  · n°180 a0326a2b3f — src/modules/ln : 149 fichiers verts, 1643 essais verts, 0 skipped.
  audit-schirm-rendu : non requis, aucun composant (JSX) touché dans les trois lots.
- (3) SKIPPED : un seul, src/modules/dispoteam/__tests__/dispoteam-modern-browser.test.js:195, « Aufnahmen 1440 / 390 ». Il est sous `it.runIf(process.env.DT_FOTOS === "1")` : c'est une prise de photos d'écran, pas une assertion. Rien d'autre n'est sauté dans les tranches de voisins de mes RENDUS (0 skipped, n°180 : 1 « expected fail » déclaré par la suite).
