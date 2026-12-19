# Non-régression de la PROD e975655dc8 contre 5ad3b1a410 (RECETTE, compte 2, 19.12.2026)

Reprise de la non-régression interrompue à 15/321 (prod 9d0a695fed, compte 1). Refaite de zéro sur la prod actuelle e975655dc8.
Horloge : début 09:57Z, verdict 10:45Z (date -u).

## Montage
- Deux worktrees détachés : `e975655dc8` (prod) et `5ad3b1a410` (base). Rien sur la prod réelle, aucun déploiement.
- Liste : 408 fichiers par fuseau.
  - grille v2 (`src/modules/v2/**/*.test.js(x)`) et `ZUSATZ_DATEIEN` (beweise.js) ;
  - tous les bancs de `src/modules/planspiel1215` ;
  - les bancs modifiés entre 5ad3 et e975 (29) ;
  - les bancs qui citent un fichier changé (basisNull1219, fixPlanspiel*, projekteKeinFalschesGruen1219, FahrzeugBedarf, ErloesSchirm,
    LvLosePanel, ProjektDokumentation, KetteResteKarte, PlanIstAbgleich, fichenIndex, schalterManifest, ueberwachung).
  - Le diff 5ad3..e975 ne contient aucun fichier de paie.
- Chaque fichier est joué seul, avec `--maxWorkers=1`, en UTC puis en Europe/Berlin, sous la wache de C
  (`node --import paie-garde.wache.mjs`, copiée de reprise/c-paie-scripts-1219 dans le scratchpad, jamais committée).
- Pas de carte prod forcée. La carte forcée du compte 1 faisait rougir les bancs qui jouent eux-mêmes la clé AUS.
- Les fichiers refusés par la wache ont été rejoués avec les 3 `vi.mock` autorisés : lohnKontoProfile, lohnEntscheide1111,
  lohnGruppeQuelle. Ils sont posés par un setup local (scratchpad), jamais committé.

## Résultat (détail par fichier : `nonreg-e975-1219.tsv`)
| classe | UTC | Berlin |
|---|---|---|
| VERT | 192 | 192 (mêmes fichiers) |
| rouge réel | 0 | 0 |
| skipped hérité (app-pruefung-1215 : 9 passed, 1 skipped) | 1 | 1 |
| NON PROUVÉ, refus de la wache au chargement | 202 | 202 |
| NON PROUVÉ, banc navigateur (Vite sert la paie, refus) | 13 | 13 |

- app-pruefung-1215 : même résultat sur 5ad3b1a410 (9 passed, 1 skipped). C'est un `describe.skipIf` d'environnement, et le banc est
  identique sur les deux révisions. Il est donc hérité.
- **AUCUNE RÉGRESSION PROUVÉE.**
- Les 4 rouges annoncés par le compte 1 sont tous des refus de la wache au chargement, et non des échecs :
  fix-planspiel-laufend-null-1219, fix-planspiel-null-1218, kein-falsches-gruen-erloes-1219, baustellen-1218.
  Ils sont donc NON PROUVÉS. Ce ne sont pas des régressions.
- Bancs modifiés 5ad3..e975 (29) :
  - **16 VERTS** : 12 bancs Planspiel innen et ansicht, eskalation-leer-1219, relecture-planspiel, namen-uuid-1219,
    ueberwachung-namen-1219 ;
  - **13 NON PROUVÉS** : fix-planspiel-null-1218, fix-planspiel-laufend-null-1219, les 4 kein-falsches-gruen (erloes, projekte,
    basis-km, zeitbefund), probe-fest-1219, maquette-sichtbar-1218, namen-hotfix-i165-1219, diagnose-register-projektion-lecteurs,
    et 3 bancs navigateur (fakezahlen ×2, visuel-1219).

## Boot-bank
`scripts/visuel-v2-1219/visuel.mjs` (prod, chefin, 1280, clair) sous la wache : **REFUSÉE au build** (lecture de woche.js).
Elle est donc NON PROUVÉE. Elle n'a pas été lancée hors de la wache.

## Ce qui bloque la preuve
Refus de la wache comptés sur les deux passages, tous fuseaux confondus. Le refus a toujours lieu avant ouverture : aucune paie lue.

| fichier refusé | refus |
|---|---|
| woche.js | 1387 |
| lohn.js | 605 |
| lohnKontoProfile.js | 496 (avant les mocks) |
| lohnEntscheide1111 | 110 |
| lohnGruppeQuelle | 94 |
| LohnAusgleichHinweis.jsx | 90 |
| nachweis.js | 82 |
| lohnEinstellungenWirkung | 69 |

Aucun mock n'est autorisé pour woche.js ni pour lohn.js. Pour réduire la part NON PROUVÉE, il faut une décision de COORD2 ou de C :
étendre la liste des mocks, ou adopter l'opt-in du bouchon vite (reprise/c-paie-optin-1219).
