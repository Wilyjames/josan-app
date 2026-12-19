# POSE N — ordre de fusion final recommandé (fenêtre DOSSIER, 19.12.2026 ~00:50)

Base : l'essai de B `reprise/pose-1218-n-essai` @ 2dabda9b7e (lignes 1–13, 15–24, 26, 28, 31, 32, 34–37, 39–41, 43, 45, 46 de
POSE-N-LISTE.md y sont déjà, aux sha listés). Restent 17 branches (+ 44 mz-ios-pdf et 47 p-signal-innen, sans sha à cette heure).

Méthode (lecture seule, rien poussé sur l'essai) :
- essai à blanc dans un arbre jetable : chaque branche fusionnée sur l'essai, dans l'ordre ci-dessous (fusion annulée si conflit) ;
- `git merge-tree` sur chaque paire des 17 branches pour les conflits ENTRE elles (registres exclus) ;
- l'ordre des migrations est celui de l'outil `scripts/migrations-pose-n/audit.mjs` (reprise/dossier-migrations-pose-n-1218 @ 26de9dcd10).

« Registres » = conflits attendus, sans fond, résolus comme d'habitude : `vertretung-pglite` NACH et `g6-inverse-gardes` SANS_AUCH
(union triée, même ligne), `fichenIndex.json` / `schalterManifest.json` (régénérés par leurs scripts), ETAT-CIBLE (union d'entrées),
`docs/plan-1217/etat/*.md`, `REGISTRE-LIVRAISON.md` (union / régénéré par COORD).

## Ordre

| # | Liste | Branche @ tête | Migrations | Conflits (hors registres) → résolution |
|---|---|---|---|---|
| 1 | 25 | wochenplan-gleichzeitig-1218 @ b688ca6796 | — | aucun |
| 2 | 51 | start-rpc-1218 @ b70495d079 | — | aucun |
| 3 | 50 | planspiel2-signale-szene-1218 @ 32efa4d44d | — | aucun |
| 4 | 61 | raccord-c2-patchs-js-03b-1218 @ e3cd0ff9a9 | — | aucun (03b sur f43, déjà dans l'essai) |
| 5 | 14 | planspiel2-ablauf-innen-1218 @ 69fbf7081e | — | `lesen/innen/ansicht/InnenAnsicht.jsx` (contre l'essai et contre 3) → PLANSPIEL-2 : union (la branche est ancienne : la rebaser sur l'essai est plus sûr) |
| 6 | 52 | planspiel3-sicht-ma-1218 @ 65dd1c8023 | — | `lesen/innen/baustelle.js`, `berichte.js`, `profil/kern.js`, `lesen/liste.js` (contre l'essai ; 3 d'entre eux aussi contre 3) → PLANSPIEL-3, APRÈS 3 et 5 (F52 garde MA : garder la garde ET les liens Signale) |
| 7 | 27 | rouges-403-1218 @ 17df74ae46 | **560000** | registres seuls |
| 8 | 29 | fuhrpark-gleichzeitig-1218 @ d195cd1653 | — | `src/modules/fuhrpark/repository.js` contre 7 (403 : trois appels gardés, fix403.js ; ici : écriture à deux onglets) → union des deux gardes, ROUGES + TERRAIN ; `scripts/recette-r7-1218/zwei-tabs-schirme*.mjs` contre l'essai → TERRAIN |
| 9 | 54 | raccord-zwei-tabs-c1-1218 @ 3f245fef9b | **580000, 581000** | registres seuls |
| 10 | 49 | dossier-r6-zwei-tabs-1218 @ 50213c418f | **590000** | registres seuls |
| 11 | 56 | dossier-c2-patchs-1218 @ da0351a8bd | **595000–595400** | `v2/dossier/__tests__/reinheit.test.js` contre 10 : même exclusion `__tests__` des deux côtés, commentaires différents → garder une ligne |
| 12 | 57 | dossier-c2-patchs-n-1218 @ 00702d4079 | **595600** | `v2/dossier/speicher.js` contre 10 : `entscheiden` — garder, dans cet ordre, la garde F50 `nichtBuero` (avant tout appel), la relecture G7, la réservation 590000, puis l'ordre et `nein` ; signature `{ handeln, rpc, ctx, karte, relesen, nein, akteur }` |
| 13 | 59 | dossier-rouges-n-1218 @ c4631e4c39 | — | `n3-q2-1213/7-ereignis-start-pglite.test.js` contre 12 : `NACH_661000` = [730000, 730700, 200000, 595600] (ordre de pose), `toHaveLength(4)` |
| 14 | 30 | b-projekte-deckel-1218 @ 48e8da908d | **600000** | registres seuls (« avant tout pont_1218 ») |
| 15 | 60 | raccord-c2-patchs-js-1218 @ 8c66c4ccd0 | — | `c2-relecture-pose-m/relecture-pose-m.test.js` contre 11 : union — B1–B4 en `it` (RACCORD, Planspiel), B6 en `it` (DOSSIER, F40 S1), B5 reste `it.fails` ; `v2/ansicht/__tests__/_c2-maquette-gemeinsam.js` contre l'essai → RACCORD |
| 16 | 53 | c-probe-fix-1218 @ 4aa7b552bd | — | registres seuls |
| 17 | 55 | dossier-migrations-pose-n-1218 @ 26de9dcd10 | — | aucun (outil + rapport) ; à rejouer en dernier : `node scripts/migrations-pose-n/audit.mjs --base HEAD --rejouer --md docs/plan-1217/audit/MIGRATIONS-POSE-N.md` |
| — | 44, 47 | mz-ios-pdf-1218, p-signal-innen-1218 | ? | pas de sha : à placer après 16 |

Ordre des migrations neuves après la prod (20261218160000) : … 550000, **560000** (7), 570000, **580000, 581000** (9), **590000** (10),
**595000–595400** (11), **595600** (12), **600000** (14), 20261219503600. 595000–595400 exigent 540300 (déjà dans l'essai).

## Après la fusion (à vérifier, UTC + Berlin, un fichier à la fois)

- `vertretung-pglite` (NACH : 560000, 580000, 581000, 590000, 595000–595600, 600000), `g6-inverse-gardes` (SANS_AUCH : 560000, 590000,
  595000–595300, 595600 + ceux de RACCORD/B s'ils en ont), `wache1`, `t12-etat-cible` (reste rouge tant que l'entrée
  `zwilling:chat_ereignis_1219` du compte 2 manque), `w4/migrationen-versionen-eindeutig`, `keine-paie`, `garde-paie`.
- Dossier : `speicher-r6`, `speicher-r6-pglite`, `g7-vorpruefung(-pglite)`, `k1-zweiter(-pglite)`, `c2-f50-buero-garde-1219`,
  `zwei-tabs-c1/dossier-r6-zwei-tabs-pglite`, `f40-s1-grund`, `reinheit`.
- `n3-q2-1213/7-ereignis-start-pglite`, `zwillingRegler/concept-reste-1213-pglite` (verts avec 13).
- L'outil d'audit (17) : 0 défaut attendu hors t12 / compte 2.

## Points d'attention

- 12 × 10 (speicher.js) est le seul conflit de CODE côté dossier ; la garde F50 doit précéder la réservation (sinon un compte
  hors bureau réserve une option sans pouvoir décider).
- 8 × 7 (fuhrpark/repository.js) est le seul conflit de code entre deux fenêtres différentes : à faire relire par ROUGES et TERRAIN.
- 5 et 6 (Planspiel) touchent des fichiers que l'essai a déjà modifiés (f43, abdeckung, nurSelbst) : les propriétaires résolvent.
