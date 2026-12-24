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

## 24.12 : deux formes de plus (K11)
Relevé avec le compteur de Chrome, règle par règle, à l'ouverture de la Lage au téléphone : 41 règles jamais appliquées pesaient à elles seules autant que ce que ce lot fait gagner. Trois causes :
- la règle entière dans une parenthèse : `:is(.a .b, .c .d)` → `.a .b, .c .d` ;
- une liste de classes au milieu, devant une simple balise : `:is(.a, .b) button` → `.a button, .b button` (60 classes au plus) ;
- 27 règles dont le sélecteur vient d'un `${…}` : la feuille `app-stil` repasse une fois entière.

La priorité est complétée par des `:not(.nie)` toujours vrais. Environ 130 sélecteurs changent ; la feuille `app-stil` passe de 2,54 à 2,57 millions de caractères.

| Téléphone 360, médiane des trois passages | avant | après |
|---|---|---|
| Lage : toute la page recalculée, sans frein | 19,5 ms | 15,4 ms |
| Plan : pareil | 38,5 ms | 25,3 ms |
| Ouverture de la Lage, processeur ×4 : temps de style (deux passages de 8 ouvertures) | 577 et 561 ms | 518 et 477 ms |
| Ouverture de la Lage, temps total | — | pas de différence mesurable (le bruit est plus grand) |

Mêmes styles : sur la même page affichée, ancien puis nouveau sélecteur, ::before et ::after compris, clair et sombre : 0 différence sur 170 états (tous les écrans du menu de la Geschäftsführung à 360, six à 1440, les onglets du Mitarbeiter). 47 des 137 règles changées y trouvent un élément ; les autres sont vérifiées sur 27 000 éléments fabriqués d'après les sélecteurs (89 des 132 règles de la feuille y trouvent un élément, 0 écart ; le reste : la même forme `:nth-child(n)` répétée par colonne).

## Ce que la feuille entière coûte encore
Avec les seules règles que la Lage utilise (78 000 caractères sur 2,53 millions), le recalcul tombe à 10 ms et la Lage s'ouvrirait au mieux 0,8 s plus tôt (processeur ×4). On ne peut pas y arriver sans risque : les pages du bureau partagent les mêmes gros paquets, et la preuve par les fichiers ne met de côté qu'un quart de la feuille. Une liste relevée à l'écran a déjà laissé « Profil wählen » sans mise en page (22.12.). Règles jamais utilisées nulle part : 892 sur 21 996, 88 000 caractères, 13 000 une fois comprimés ; les ôter ne se verrait pas.

**Bancs** : `src/__tests__/c2-tempo-1223/css-entfalten.test.js`, `css-has-eben.test.js` ; `scripts/lib/css-entfalten.mjs` ; `scripts/css-messung-1223/entfalten-gleich.mjs` (mêmes styles calculés, sur la même page).
