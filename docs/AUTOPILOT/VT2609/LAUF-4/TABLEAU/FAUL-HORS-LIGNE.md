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
