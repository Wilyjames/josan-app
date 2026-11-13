# Archive — fichiers source orphelins (13.11.2026, M2.s-lib37, OUI écrit de M2 03:24Z)

Ces 6 fichiers ne sont atteints ni par le bundle de prod, ni par aucun test, script, outil d'aperçu (werkzeug) ou
chargement DEV. Ils sont DÉPLACÉS (git mv, historique gardé), pas supprimés. Chemin d'archive = `archiv/src-orphelins-1113/` + chemin d'origine.

| origine | preuve |
|---|---|
| `src/styles/kopfPremium.js` | débranché le 05.11 (`src/styles/breiteFein.js` l.43 : « débranché, import retiré ») ; aucun import |
| `src/styles/wochenplanPremium.js` | débranché le 05.11 (`breiteFein.js` l.45) ; aucun import |
| `src/modules/ma-design/vorschau/HeuteVorschau.jsx` | aperçu ; `vorschau/heuteSeed.js` l.3 : « que l'app n'importe pas » ; aucun outil ni test ne le monte |
| `src/modules/ma-design/MaKopf.jsx` | seul importeur : HeuteVorschau.jsx (ci-dessus) ; 0 test |
| `src/modules/maTeamB1/__vorschau__/VTeamChatsSeedBreit.jsx` | aucun outil werkzeug, script ni test ne le cite |
| `src/modules/maTeamB2/__vorschau__/VGruppeInfoB.jsx` | aucun outil werkzeug, script ni test ne le cite |

## Méthode
1. `vite build` avec la config du dépôt et un greffon qui écrit `getModuleIds()` (adresses factices) : 2649 modules atteints ;
   118 fichiers `src/**` (hors tests) non atteints sur 2086.
2. Résolveur d'imports sur tout le dépôt (statiques, dynamiques, require, new URL, vi.mock, vi.importActual, import.meta.glob),
   puis `git grep` du nom de fichier (chaînes, readFileSync, outils .cjs). Liste complète : bus `travail/s-lib37/orphelins-source.md`.
3. Aucun fichier protégé (BEWEIS, drehbuch, JOURS-BANC, JOUBAR, ORAKEL-*, WELT-DUMP, gate-sweep) ne les cite.

## Retour
```sh
A=archiv/src-orphelins-1113; for f in $(cd "$A" && git ls-files src); do git mv "$A/$f" "$f"; done
```
Les imports relatifs internes (HeuteVorschau → MaKopf, heuteSeed…) restent valides une fois les fichiers revenus à leur place.
