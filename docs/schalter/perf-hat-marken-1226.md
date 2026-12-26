# `perf:hat_marken_1226` — la page ne se recalcule plus en entier à chaque ajout (interrupteur de BUILD)

Empfehlung: an, après les images avant/après

**Profil** : tous les comptes. Aucun écran, aucun texte, aucun droit ne change.
**Interrupteur** : au build, `VITE_PERF_HAT_MARKEN_1226` (une ligne `"an"` dans `build-schalter.json`). Il a besoin de `VITE_PERF_CSS_ENTFALTEN_1223` = `an` (déjà le cas). Aucune clé dans `app_config`, aucune migration.
**Rückweg** : retirer la ligne et refaire le build.

## Ce qui se passait
Environ 370 règles disent « si la page contient ceci, alors … » avec `:has()` sur un grand cadre : `body`, `.content`, `.maapp`. Dès qu'un seul élément arrive, le navigateur refait le style de tout ce qui est sous ce cadre.

## Ce que ça fait
L'app pose elle-même un attribut sur le cadre (`data-hat-…`, `src/lib/hatMarken1226.js`) avant que l'écran se dessine, et le build traduit la règle avec exactement la même priorité. Les sources ne bougent pas. Une règle neuve qui n'est pas dans la table reste un `:has()` : elle marche, elle est lente ; un essai demande alors `node scripts/hat-marken-1226.mjs`.

## Mesuré par Chrome : éléments recalculés pour UN ajout
| Écran | éteint | allumé |
|---|---|---|
| Lage, chefin, 390 | 2 947 | 38 |
| Lage, chefin, 1440 | 2 952 | 29 |
| Mitarbeiter, Heute, 390 | 308 | 297 (ses règles sont accrochées plus bas : paquet suivant) |

## Preuves
- `scripts/hat-marken-1226-pruefen/gleich.mjs` : tous les styles calculés de chaque écran, clair et sombre, avec les règles d'avant puis traduites.
- `scripts/hat-marken-1226-pruefen/klicken.mjs` : pendant des clics au hasard, chaque attribut comparé à ce que `:has()` dirait.
- Essais : `src/__tests__/hat-marken-1226/`.
