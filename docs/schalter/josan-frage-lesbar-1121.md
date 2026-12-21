# josan:frage_lesbar_1121

- **Clé** : `app_config.read_from["josan:frage_lesbar_1121"]` — allumée : `"an"` (`schalterAn(K) === true` dans un try/catch : `frageLesbarAn`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteur** : `src/modules/assistent/frageLesbarStil.js` (`frageLesbarEinsetzen`, appelée par `AssistentFrage.jsx` dans un `useInsertionEffect`).
- **État à la livraison** : AUS (clé neuve, 21.11.2026, lot 5 de `m3/smart-fin-1121`). Aucune migration.

## Pourquoi
Sur l'écran Josan-Assistent (le grand, `.ja.ja-gross`), la bulle de la question posée a un fond de nuit (`#1B2537`) et son texte est mesuré `rgb(28, 32, 39)` : foncé sur foncé, on ne lit pas ce qu'on vient d'écrire. Le défaut est en prod (`adf5082f8f` porte les deux règles) : la refonte colore la bulle (`.ja-frage`), mais `styles.js` donne au texte (`.ja-frage-t`) une couleur explicite `var(--tinte)`.

## AUS (défaut)
Rien n'est posé : l'écran d'hier, au pixel près.

## AN
Une feuille d'une règle est posée une fois dans `<head>` (id `josan-frage-lesbar-1121`) : `.shell .ja.ja-gross .ja-frage .ja-frage-t{color:inherit}`. Le texte hérite de la couleur de la bulle (blanc en thème clair, `#EDE6D3` en thème sombre). Rien d'autre ne change ; le petit assistant (tiroir, Heute) n'est pas touché, sa bulle est claire.

## Preuve
`src/modules/assistent/__tests__/frage-lesbar-1121.test.js` (le défaut dans les sources ; témoin des cartes ; AUS = aucune feuille ; AN = la règle, posée une fois). Mesure au navigateur (local, démo) : AUS `rgb(28, 32, 39)` sur `rgb(27, 37, 55)` ; AN `rgb(255, 255, 255)`.

## Retour arrière
Retirer la valeur (la feuille n'est plus posée au chargement suivant).
