# Archive — fichiers source orphelins (13.11.2026, M2.s-lib37, OUI écrit de M2 03:24Z)

Ces 3 fichiers ne sont atteints ni par le bundle de prod, ni par aucun test, script, outil d'aperçu (werkzeug) ou
chargement DEV. Ils sont DÉPLACÉS (git mv, historique gardé), pas supprimés. Chemin d'archive = `archiv/src-orphelins-1113/` + chemin d'origine.

| origine | preuve |
|---|---|
| `src/modules/ma-design/vorschau/HeuteVorschau.jsx` | aperçu ; `vorschau/heuteSeed.js` l.3 : « que l'app n'importe pas » ; aucun outil ni test ne le monte (il importe `MaKopf.jsx`, resté en place) |
| `src/modules/maTeamB1/__vorschau__/VTeamChatsSeedBreit.jsx` | aucun outil werkzeug, script ni test ne le cite |
| `src/modules/maTeamB2/__vorschau__/VGruppeInfoB.jsx` | aucun outil werkzeug, script ni test ne le cite |

## Restés en place (OUI de M2 04:12Z, option 2) — 3 fichiers que rien n'importe, mais qui servent de base à des documents MESURÉS
| fichier | document mesuré qui le compte |
|---|---|
| `src/styles/kopfPremium.js` | `docs/AUTOPILOT/VT2609/LAUF-4/ANKER-APP-A-POSER.md` (lignes `data-anker="` de src/, banc lauf4/leser-anker-poser ⑬) |
| `src/styles/wochenplanPremium.js` | ANKER (idem) et la couverture Wortlaut (citations 400 et 469, banc v10.loi, `scripts/v10/loi/wortlaut-abdeckung.mjs`) |
| `src/modules/ma-design/MaKopf.jsx` | ANKER (3 lignes `data-anker="`) |
Les sortir de src/ fait dériver ces documents (4 007 → 4 001 data-anker ; Wortlaut 400 : 2 → 1, 469 : 3 → 2). On ne régénère pas un document mesuré pour un archivage : ils restent.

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
Une fois HeuteVorschau revenu à sa place, ses imports relatifs (../MaKopf.jsx, ./heuteSeed.js) sont de nouveau valides.
