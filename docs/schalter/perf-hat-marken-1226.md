# `perf:hat_marken_1226` — la page ne se recalcule plus en entier à chaque ajout (interrupteur de BUILD)

Empfehlung: an, après les images avant/après

**Profil** : tous les comptes. Aucun écran, aucun texte, aucun droit ne change.
**Interrupteur** : au build, `VITE_PERF_HAT_MARKEN_1226` (une ligne `"an"` dans `build-schalter.json`). Il a besoin de `VITE_PERF_CSS_ENTFALTEN_1223` = `an` (déjà le cas). Aucune clé dans `app_config`, aucune migration.
**Rückweg** : retirer la ligne et refaire le build.

## Ce qui se passait
Environ 370 règles disent « si la page contient ceci, alors … » avec `:has()` sur un grand cadre : `body`, `.content`, `.maapp`. Dès qu'un seul élément arrive, le navigateur refait le style de tout ce qui est sous ce cadre.

## Ce que ça fait
L'app pose elle-même un attribut sur le cadre (`data-hat-…`, `src/lib/hatMarken1226.js`) avant que l'écran se dessine, et le build traduit la règle avec exactement la même priorité. Les sources ne bougent pas. Une règle neuve qui n'est pas dans la table reste un `:has()` : elle marche, elle est lente ; un essai demande alors `node scripts/hat-marken-1226.mjs`.

## Mesuré par Chrome : UN ajout dans la page (processeur ralenti 4 fois)
| Écran | éteint | allumé |
|---|---|---|
| Datencenter, chefin, 1440 | 820 ms, 11 172 éléments | 35 à 70 ms, 7 éléments (27 à 33 ms de mise en page) |
| Matverfolgung, chefin, 390 | 672 ms, 3 781 éléments | 18 ms, 23 éléments |
| Lage, chefin, 390 | 252 ms, 3 066 éléments | 18 à 44 ms, 8 à 118 éléments |
| Stamm, chefin, 390 | 262 ms, 2 927 éléments | 14 à 18 ms, 9 à 12 éléments |
| Plan, chefin, 1440 | 119 ms, 2 023 éléments | 12 ms, 6 éléments |
| Mitarbeiter, Heute, 390 | 24 ms, 311 éléments | 11 ms, 84 éléments |

Paquet 1 : les grands cadres. Paquet 2 : cartes, tableaux, listes (`ELTERN` et `BLOECKE` dans `scripts/lib/css-hat-marken-1226.mjs`), seulement les règles trouvées coupables sur les écrans mesurés.

## Preuves
- `scripts/hat-marken-1226-pruefen/gleich.mjs` : tous les styles calculés de chaque écran, clair et sombre, avec les règles d'avant puis traduites.
- `scripts/hat-marken-1226-pruefen/klicken.mjs` : pendant des clics au hasard, chaque attribut comparé à ce que `:has()` dirait.
- `scripts/hat-marken-1226-pruefen/zufall.mjs` : une page vide et des blocs au hasard ; les 104 questions y sont toutes passées, 0 faute.
- Essais : `src/__tests__/hat-marken-1226/`.
