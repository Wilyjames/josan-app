# MESURE POSE N — vitesse de démarrage, essai B contre prod

Fenêtre P, 19.12.2026. Demande COORD 04:05Z. **Aucune écriture dans l'app** : ce relevé seulement.

## Conditions

| | |
|---|---|
| prod | `3da90656fb` (pose-1219-hotfix5) |
| essai B | `c55125635a` (tête de `reprise/pose-1218-n-essai` à 04:05Z) |
| banc | `scripts/vitesse-1218/messen.mjs` de l'essai : build réel construit par le banc (adresses factices `*.staging.localhost`), double PGlite r33 (migrations de l'essai), Chromium, CPU ×4, Fast 3G, rôle chefin |
| clés | `PROD-STAND-1218.md` (277 clés de prod) + `tagesbericht:modul`, `concept:v2_ecran_mz_1217`, les mêmes des deux côtés |
| écrans | copie locale du banc (non suivie) qui attend un sélecteur visible : MZ = `[data-anker='mein-zwilling']`, Planspiel = `.ps1215 .pl-svg` (onglet `planspiel-reiter-planspiel`) |
| tours | 5 tours alternés (impairs : prod puis essai ; pairs : essai puis prod), en 390 et en 1280, même machine |

**Limite** : ce banc sert le JSON de l'API sans compression (l'option `--supa-gzip` de VITESSE 4 n'est pas dans l'essai). Les temps du Planspiel (≈ 14–15 s) sont donc gonflés. Dans les conditions de prod (gzip, têtes de documents, cache), l'ouverture est mesurée à part : voir plus bas.

## Résultats (médianes sur 5 tours, ms)

| mesure | 390 prod | 390 essai | Δ | 1280 prod | 1280 essai | Δ |
|---|---|---|---|---|---|---|
| premier affichage (formulaire) | 3 736 | 3 739 | +0,1 % | 3 832 | 3 856 | +0,6 % |
| LCP | 3 580 | 3 580 | 0 % | 3 700 | 3 716 | +0,4 % |
| app utilisable (menu) | 6 077 | 6 084 | +0,1 % | 6 126 | 6 130 | +0,1 % |
| interactif (calme du réseau) | 36 104 | 36 295 | +0,5 % | 36 157 | 36 482 | +0,9 % |
| ouverture Mein Zwilling (visible après clic) | 301 | 326 | +8,3 % | 314 | 345 | +9,9 % |
| ouverture Planspiel (visible après clic, JSON brut) | 13 802 | 14 656 | +6,2 % | 15 476 | 14 964 | −3,3 % |
| JS téléchargé jusqu'au menu (Ko) | 1 236 | 1 348 | +9,1 % | 1 236 | 1 348 | +9,1 % |

Les valeurs de chaque tour sont dans `mess/<côté>-<largeur>-<tour>.json` (scratchpad de la fenêtre P). Elles sont résumées ici :

| tour | MZ 1280 prod | MZ 1280 essai |
|---|---|---|
| 1 à 5 | 319, 272, 305, 314, 320 | 345, 372, 352, 245, 247 |

## Poids des chunks initiaux (`index.html` : script, modulepreload, css)

| build | fichiers | brut | gzip | assets au total |
|---|---|---|---|---|
| prod 3da90656fb | 4 | 1 082 Ko | 322 Ko | 156 |
| essai c55125635a | 4 | 1 084 Ko | 323 Ko | 167 |

Ce sont les mêmes 4 fichiers des deux côtés (index.js 563/565 Ko, vendor-start 477 Ko, index.css 40 Ko, rolldown-runtime 1 Ko). Aucune régression de poids.

## Régressions > 10 % : aucune

- **Mein Zwilling 1280** : +15 % sur les 3 premiers tours, **+9,9 % sur 5 tours**. La dispersion est de ±60 ms sur ≈ 300 ms (deux tours de l'essai à 245 ms).
  Contrôle par bissection, bornes construites par le banc, écran MZ seul, 3 mesures :

  | borne | MZ | médiane | tâches longues | médiane |
  |---|---|---|---|---|
  | `0c73d7f661` (ancêtre de la prod) | 290 / 302 / 244 | 290 | 403 / 505 / 270 | 403 |
  | essai `c55125635a` | 267 / 238 / 349 | 267 | 368 / 251 / 574 | 368 |

  L'essai n'est pas plus lent aux bornes : il n'y a rien à bisecter, et aucun lot n'est coupable.
- **JS jusqu'au menu +9,1 %** (+112 Ko) : c'est le morceau `geteilt-mz` (406 Ko bruts), préchargé pendant la vague. Il vient de la **fusion 93** (`37ccd0b036`, V2-MZ « mz-schnell », interrupteur de build `VITE_PERF_MZ_SCHNELL_1218`), qui sort Mein Zwilling de `geteilt-spaet`, `tagesbericht` et `spaet`. Le menu n'est pas retardé (+0,1 %). Le gain à froid de MZ est mesuré par V2-MZ (`docs/plan-1217/vitesse/MESURE-VITESSE4-MZ.md`).

## Planspiel dans les conditions de prod (lot `perf:planspiel_ouverture_1219`)

Banc VITESSE 4 (`--supa-gzip --dok-koepfe --prod-cache`), essai 813997e1de, `perf:planspiel_vorladen_1219` AN, survol puis clic. Ville SVG visible après le clic :

| largeur | ouverture AUS | ouverture AN |
|---|---|---|
| 1280 | 3 549 / 3 777 | **2 362 / 2 640** |
| 390 | 3 586 / 4 273 | **2 257 / 2 873** |

Branche `reprise/p-planspiel-ouverture-1219`, fiche `docs/schalter/perf-planspiel-ouverture-1219.md`.
