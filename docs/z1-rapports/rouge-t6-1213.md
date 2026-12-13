# Rapport Z1 — tranche 6 sur 8 (rouge-t6-1213)

Branche : `z1/rouge-t6-1213`, partie de `z1/zwilling-fusion-1213` @ f8a23b79e8.
Liste : `git ls-tree -r --name-only 60650ad04d | grep -E '\.test\.(js|jsx|mjs|ts|tsx)$' | grep -v browser | sort | split -n l/8 -d - /tmp/sh_` → `/tmp/sh_06`, **1192 fichiers** (de `src/modules/ln/__tests__/n196-die-karte-nannte-niemanden.test.js` à `src/modules/projekte/__tests__/n123-projekt-loeschen.test.js`).

## Méthode
- `npm ci`, puis les 1192 fichiers EXÉCUTÉS par paquets de 100 (12 paquets) :
  `TZ=<fuseau> npx vitest run <paquet> --exclude '**/*-browser.test.*' --exclude '**/browser/**' --maxWorkers=3`
- d'abord en `TZ=UTC`, puis en `TZ=Europe/Berlin`. Résultats lus dans le rapport JSON de vitest.

## Rouges trouvés
**Aucun.** Aucun fichier ni aucun test rouge, dans aucun des deux fuseaux. Aucun rouge dû à un délai dépassé.

## Corrections
Aucune : rien à corriger. Aucun fichier de code ni de test modifié (seul ce rapport est ajouté).
Paie, App.jsx, clés interdites, KATALOG : non touchés.

## Ce qui reste rouge
Rien.

Un seul test n'est pas « passé » : il est **sauté par sa condition prévue**, pas désactivé :
`src/modules/ma-design/__tests__/ba01-app-heute-tueren-patch.test.js` — `it.skipIf(gesetzt)` : le test vérifie qu'un patch
d'App.jsx peut encore s'appliquer ; il se saute lui-même quand le patch est déjà posé dans App.jsx (c'est le cas). C'est
le comportement voulu écrit dans le banc (« ce banc le dit au lieu de rougir »), pas un contournement.

## Compteurs exacts
| Fuseau | Fichiers | Fichiers rouges | Tests | Verts | Rouges | Sautés (condition) |
|---|---|---|---|---|---|---|
| UTC | 1192 | 0 | 9580 | 9579 | 0 | 1 |
| Europe/Berlin | 1192 | 0 | 9580 | 9579 | 0 | 1 |

Les 12 paquets sont sortis avec le code 0 dans les deux fuseaux.
