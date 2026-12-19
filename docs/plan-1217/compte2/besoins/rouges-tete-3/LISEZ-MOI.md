# besoins/rouges-tete-3 (I141) — BESOIN COMPTE 1

Tête de référence : `reprise/pose-1218-n-essai` @ **05c243159a** (fusion 281). Vérifié avec `git apply --check` sur cette tête.
Chaque banc a été joué seul, avec `--maxWorkers=1`, en TZ=UTC et en TZ=Europe/Berlin. Le grep `failed|skipped|:: *$` est vide sur chaque journal vert.

## 01-zwilling-suite-tor-faul.patch (cause C1 : A61, fusion 130)
- **Quoi** : `src/modules/v2/ansicht/zwilling/__tests__/zwilling-suite-1218-chromium.test.js`. La scène assemblée (BUEHNE) remplit la
  porte `kern/appTor.js` comme l'app, en ajoutant `import * as __torFaul from "src/components/FaulerBildschirm.jsx"` sur la ligne d'import
  existante (0 ligne ajoutée). C'est **la même forme** que celle posée par C1 dans c2-maquette-tafel et c2-maquette-nachweis (926377d969).
- **Cause exacte** : depuis A61 (1eac85cb73, **fusion 130**, 910c98ab13), `ergebnisHost` et les autres hôtes chargent leur écran par
  `kern/appFaul.js`. Cette fonction ne rend rien tant que FaulerBildschirm.jsx n'a pas déposé `faul` et `h` dans la porte. La scène de zwilling-suite
  n'importe pas FaulerBildschirm, donc `[data-anker="v2.ergebnis"]` ne s'attache jamais (attente de 20 s). 926377d969 a corrigé les maquettes, mais pas cette suite.
- **Garde** : aucune assertion ne change ; seule la scène reçoit le dépôt de l'app.

| banc | tête seule UTC / Berlin | tête + 01, UTC / Berlin |
|---|---|---|
| zwilling/zwilling-suite-1218-chromium | 0/4 / 0/4 (délai locator v2.ergebnis) | 4/4 / 4/4 |

## Patchs retirés (caducs, C1 a corrigé la même cause)
| ancien patch (e7dbbd552c) | corrigé par C1 | banc sur 05c243159a (UTC / Berlin) |
|---|---|---|
| V2Krise.jsx l.15, commentaire sans « src/supabase.js » | a0dfb4b1a2 (fusion 251) | ecrans-172-1217 25/25 / 25/25 |
| recette R33, déposants de kern/appTor.js | 926377d969 (#262) | recette 24/24 / 24/24 |
| (BESOIN kern : appFaul importait react) | 926377d969 | kern 20/20 / 20/20 |
