# `perf:css_entfalten_1223` — la même CSS, que le navigateur trie plus vite (interrupteur de BUILD)

Empfehlung: an

**Profil** : tous les comptes. Aucun écran, aucun texte, aucun droit ne change.
**Interrupteur** : au build, `VITE_PERF_CSS_ENTFALTEN_1223` (dans l'environnement ou une ligne `"an"` de `build-schalter.json`). Aucune clé dans `app_config`, aucune migration.
**Rückweg** : retirer la ligne et refaire le build. Éteint, le plugin n'existe pas : même paquet qu'avant.

## Ce qui se passait
Une règle qui finit par `:is(.a, .b)` n'a pas de tiroir : le navigateur l'essaie sur chaque élément. L'app en a plus de 500. À chaque changement de la page (un bloc arrive, une feuille se charge), toute la page est recomparée.

## Ce que fait le build
**1. Les listes.** `X :is(.a, .b)` devient `X .a, X .b`, à la même place dans la feuille, avec la même priorité. Au moindre doute (sélecteur inconnu, `${…}` dans le sélecteur), la règle reste comme elle est. Les sources ne bougent pas.

**2. Douze `:has()`.** Une règle comme `:has(*)` ou `:has(.a:not(.b))` oblige le navigateur à tout revoir dès qu'un nœud arrive, même une feuille dans `<head>`. Le build les remplace par une écriture de même sens et de même priorité (table `scripts/lib/css-has-eben.mjs`, avec la raison de chaque ligne). Un banc cherche ces formes dans toutes les sources : une nouvelle fait échouer le test.

## Mesuré (Lage, h96c, 360×780)
| | éteint | allumé |
|---|---|---|
| un changement de la page, sans frein | 62 ms | 39 ms |
| une feuille sans attribut ajoutée à `<head>`, sans frein | 70 ms | 2 ms |
| Lage avec chiffres, processeur ×4, `perf:app_tempo_1223` an | 9,6 s | 8,5 s |

Style calculé de tous les éléments, avant et après : 0 différence sur 47 pages (compte Geschäftsführung, 360, 820 et 1440 de large).

**Bancs** : `src/__tests__/c2-tempo-1223/css-entfalten.test.js`, `css-has-eben.test.js` ; `scripts/lib/css-entfalten.mjs`.
