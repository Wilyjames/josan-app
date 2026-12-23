# Z4-NAV-KLICK — un clic dans la navigation répond tout de suite (23.12.2026)

Branche `c4/app-nav-klick-1223` @ 11090f7401f, base `reprise/c2-h97-tete-1223` @ 0fad5020b90. **PRÊT à poser, clé éteinte.** Aucune migration. App.jsx pas touché.
Clé : `perf:nav_sofort_1223` (fiche `docs/schalter/perf-nav-sofort-1223.md`). COORD2 seul allume.

## Le défaut
L'entrée touchée n'était marquée qu'après le calcul et le dessin de tout l'écran suivant. Et la leiste STEUERUNG de la Geschäftsführung, tout en bas, recalculait l'année entière pendant le clic.

## Mesuré (h97, Geschäftsführung, processeur ×4, un passage, données inventées) : du geste à la première image qui répond, puis nouvel écran
| | 1440 éteinte | 1440 allumée | 390 éteinte | 390 allumée |
|---|---|---|---|---|
| Fuhrpark | 2 824 / 2 809 ms | 40 / 224 ms | 3 352 / 3 356 ms | 152 / 529 ms |
| Wochenplan | 1 104 / 1 139 | 32 / 1 434 | 1 552 / 1 446 | pas mesuré (raté du banc) |
| Stammdaten | 968 / 959 | 32 / 1 023 | 2 496 / 2 395 | 136 / pas mesuré |
| Koordination | 488 / 763 | 56 / 284 | 800 / 1 155 | 104 / 552 |
| ☰ | – | – | 256 | 56 |

**Ce qui reste lent** : Wochenplan et Stammdaten réagissent tout de suite, mais leur écran met toujours 1 à 2,4 s à venir à ×4. C'est la suite.

## Contrôlé
- 6 945 tests verts autour des fichiers touchés. 3 rouges identiques sur h97 seul (`constats-repli-1219`, `css-kritisch-1221` ×2 : empreinte à renouveler avec `node scripts/c2-vitesse/css-kritisch.mjs --erneuern`). `css-start-schirme-1222` n'a pas pu tourner ici (navigateur absent), ici comme sur h97. La suite entière n'a pas tourné.
- Leiste STEUERUNG : mêmes mots et nombres, clé éteinte et allumée (Koordination, Fuhrpark).
- Animations réduites : la ligne dorée est là, immobile, pendant le calcul (testé dans le navigateur ; avant, elle ne se montrait pas).
- Les mesures et les 6 945 tests datent de eacf52a3f77 ; après la réunion avec 0fad5020b90, 103 tests ciblés verts.
- Un seul clic arrive à l'app ; la dernière touche gagne ; les droits sont jugés comme hier.

## Pour C2-VITESSE
Je prends : le clic du menu, la leiste STEUERUNG, l'ouverture de Stammdaten. Je te laisse Wochenplan, Anträge, Leistungsnachweise (ta ligne dans SUITE-C2). Banc : `scripts/app-start-1223/nav-klick.mjs`.
