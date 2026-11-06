# FAUL-HORS-LIGNE — LAUF 4, compte B (coordinateur B)

Base : a1f95e4a4 (prod, train 22). Branche : coord/faul-hors-ligne.

## But
Les 13 écrans faul d'App.jsx rendus dans MA / MaAntraege / MaChat s'ouvrent hors ligne après une première visite en ligne, même jamais ouverts.

## Remède (côté SW, aucune ligne d'App.jsx, aucun fichier du lot lenteur)
- `scripts/lib/ma-vorrat.mjs` (plugin Vite) : chunk qui CONTIENT chaque écran + fermeture des imports statiques + CSS → inscrit dans `dist/sw.js` (marqueur `[] /*__MA_VORRAT__*/`). Build en erreur si un écran n'a pas de chunk ou si le marqueur manque.
- `public/sw.js` : `maVorratLaden()` dans `install`, après `kernVorladen()`. `fetch` seulement (aucun `import()` → jamais `vite:preloadError` / hartNeuLaden) ; rien si `onLine === false` ou `saveData` ; s'arrête si le réseau tombe en route ; un échec est nommé, ne retire rien ; un fichier déjà au cache n'est pas retéléchargé ; 15 s par fichier.
- `vite.config.js` : branche le plugin.

## Coût
Liste : 20 fichiers, 1 473 745 o br, dont les chunks de démarrage que le MA télécharge déjà (geteilt, stil, vendor, vendor-start, index… ; HTTP immutable → pas de double téléchargement). Ajouté au repos pour un MA : 10 écrans ≈ 42,3 Ko br + `geteilt-spaet` 176,4 Ko br (importé par 7 des écrans : sans lui, pas d'ouverture hors ligne) ≈ 219 Ko br. /assets en cache après repos : 25 (borne 140).

## Bancs
- `scripts/faul-hors-ligne/ma-offline.mjs` (navigateur, build prod réel) : `--modus offline` (13/13 hors ligne, nouvel onglet) ; `--modus coupure` (dérivé de sonde-coupure : coupure aussitôt après connexion, 25 s, aucune navigation, 0 `vite:preloadError`, aucune entrée perdue, nouvel onglet hors ligne ouvre l'app).
- `src/__tests__/faul-hors-ligne/sw-ma-vorrat.test.js` (10 cas, code livré).

## État
- 06.11 (2) : branchement déplacé (`PLAN.plugin`, l. 4 et 31 de vite.config.js) pour ne pas toucher les lignes de ad4ddf8e8 ; `git merge-tree ad4ddf8e8` sans conflit. Tête : offline 0 (13/13), coupure 0, build 0, ESLint 0. Arbre fusionné avec ad4ddf8e8 : offline 0 (13/13), coupure 0 (40/40 gardées).
- 06.11 : a1f95e4a4 offline EXIT=1 (3/13), coupure EXIT=0 ; après correctif offline EXIT=0 (13/13), coupure EXIT=0 ; unitaire EXIT=0 ; mutants M1 onLine, M2 saveData, M3 fermeture, M4 install (unitaire + navigateur), M5 effacement, M6 CSS : tous EXIT=1 (tués). Portes liens 0, refus 0, ESLint 0, build prod 0. RENDU.

## Mineurs T1 (branche coord/faul-hors-ligne-m, base 023358e58 ACCEPTÉ, preuve a7317ca15)
- m-1 : le vorrat ne peut plus faire tomber le worker. `vorratAnstossen` a son `.catch`, et l'appel dans `fetch` est sous `try`. Mutant R5 tué.
- m-2 : budget global `VORRAT_BUDGET_MS` de 60 s. Chaque fetch est coupé à min(15 s, reste du budget) ; au-delà, les fichiers restants sont nommés « (Budget) » et rien n'est retiré. Mutants R8, R9 et R10 tués.
- m-3 (décision) : le vorrat sort de `install`. Il part au premier `fetch` servi par le worker, 8 s plus tard, gardé en vie par `FetchEvent.waitUntil`. Un seul passage à la fois ; un passage complet clôt le vorrat ; un passage incomplet est repris 60 s plus tard au plus tôt.
  - Raison : décision du 06.09 et Wilfrid le 14.10 (citée dans sw.js, `activate`) : « quand on fait un update pendant que quelqu'un travaille, ça le déconnecte ». Une mise à jour doit être immédiate et ne pas gêner. Le Wortlaut n'en parle pas, on tranche par analogie.
  - Pourquoi pas `activate` : tant que son waitUntil n'est pas résolu, les fetch de la page attendent.
  - Ce que ça apporte en plus : le démarrage de la page passe avant le vorrat, et un vorrat empêché hors ligne à l'installation est repris au retour du réseau.
- État 06.11 : unitaire 0 (14 cas) ; offline 0 (13/13) ; coupure 0 (28/28) ; 18 fichiers de test voisins du SW 0 ; mutants R5, R8, R9, R10, R11, R12, R13, R14, M1 et M2 tous à 1 (tués) ; ESLint 0, liens 0, refus 0, build 0.
- 06.11 (2) : l'appel `vorratAnstossen(e)` est descendu sous `const istSkript` pour ne pas toucher la ligne ?frisch que corrige B.notif. merge-tree 0 contre coord/notif-bout-en-bout, ad4ddf8e8 et k3/deploy-t23. Unitaire 0, offline 0 (13/13), coupure 0, ESLint 0, build 0.

## Rebase sur la prod du train 23 (dcccbfb32) — branche coord/faul-hors-ligne-t23
- Contenu : 540834a02 (ACCEPTÉ T2) plus n-2 (a1a2b9d33, test de VORRAT_VERZUG_MS, qui tue N9), appliqués en UN commit (diff net a1f95e4a4..a1a2b9d33). Aucune ligne de LENTEUR touchée ; sw.js est identique entre les trains 22 et 23.
- n-1 gardé tel quel : la connexion MA déclenche le vorrat. Un repli « sans attente » dans activate ne garantit pas que le worker reste en vie.
- État 22:3xZ : unitaire 0 (15) ; ma-offline offline 0 (13/13, 131 assets, borne 140) ; coupure 0 (28/28) ; 29 fichiers SW + lenteur-0611 0 (259 tests) ; lenteur faul-offline 0 (14/14) ; lenteur sonde-coupure 0 ; merge-tree notif-bout-en-bout 0 ; ESLint 0, liens 0, refus 0, build 0 ; invariants 22520/1901/21440.
