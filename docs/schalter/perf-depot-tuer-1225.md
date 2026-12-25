# perf:depot_tuer_1225 — cinq gros dépôts juste après la première image

- **Interrupteur de build** : `VITE_PERF_DEPOT_TUER_1225=an` dans `build-schalter.json` (agit seulement avec `VITE_PERF_MA_LEICHT_1223=an`). Aucune clé d'`app_config`, aucune migration.
- **Retour** : retirer la ligne de `build-schalter.json`, puis reconstruire. Les fichiers d'hier reviennent, la source ne change pas.

## Ce que cela fait

Les dépôts Kraftstoff, Material, Verwaltung, Unterkunft et Fuhrpark étaient chargés avec le noyau, alors que presque rien n'en sert avant la première image.
Au build, chaque `repository.js` devient une porte : ses clés, ses petites fonctions, et un objet du même nom pour chaque dépôt.
Le vrai fichier (`repository.echt.gebaut.js`, morceaux `geteilt-depot` et `geteilt-depot-ma`) arrive juste après la première image, ou au premier appel.

- Un appel fait avant l'arrivée attend, puis part au vrai dépôt, avec les mêmes arguments et dans le même ordre.
- Une fois arrivé, l'objet est le vrai dépôt.
- Un chargement tombé rejette l'appel : jamais un faux succès. L'appel suivant recharge.
- Hors ligne : les deux morceaux sont dans la réserve de chaque appareil.

## Limite connue

À la toute première visite, avant que la réserve hors ligne soit remplie, un geste fait dans la seconde qui suit la première image échoue avec son message si le réseau tombe à ce moment-là. Avant, il était gardé sur l'appareil.

## Fichiers

`scripts/lib/depot-tuer-1225.mjs` (la coupe), `src/lib/depotTuer1225.js` (la porte), `scripts/lib/chunk-plan.mjs` (les morceaux), `scripts/lib/start-kern.mjs`, `vite.config.js`.
Banc : `src/__tests__/depot-tuer-1225/`.
