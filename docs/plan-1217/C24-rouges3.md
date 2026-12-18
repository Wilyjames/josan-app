# C24 — rouges du shard UTC 3/4 (fenêtre C), sur pose-1217-k

Branche `reprise/c24-rouges3-1218`, depuis `reprise/pose-1217-k` 84201a787f. Aucun fichier de paie lu ; App.jsx,
AssistentFrage.jsx et les fichiers épinglés non touchés.

| Banc | Cause | Correction |
|---|---|---|
| audit-knopf-ohne-grund | boutons refusés sans titre | titres « Gerade nicht einstellbar » … sur leurs lignes (cherry-pick b420e9ed8b) ; WORTLAUT-ABDECKUNG régénéré |
| lot-h/pglite-modell | 20261216400100 et 400200 laissent `pg_temp.jumeau_ersetzen` dans la session : plus aucune image après le rang 1559 | les deux migrations retirent l'aide en fin (`drop function pg_temp.jumeau_ersetzen(...)`, sans effet en prod : déjà jouées, l'aide meurt avec la session) ; la fabrique juge « pas de table temporaire » sur les OBJETS du schéma temporaire |
| w4/k3-dokumente-vorversionen | 20261216100900 (work_mem, C3) altère une fonction absente du monde « sans la migration » | chaque `alter function` gardé par `to_regprocedure` (prod : les sept existent, même effet) |
| m2-dok-archiv ④ | attend `proconfig = [search_path]` ; 100900 (appliquée) ajoute `work_mem=16MB` | attente exacte `["search_path=public, pg_temp", "work_mem=16MB"]` |
| w2/m02-manifest-rekonstruktion | baseline prod du 17.12 08:11 (1584 migrations) | relue en prod par `node scripts/db-manifest.mjs produktion --schreiben` (lecture seule, 1600 migrations) |
| preuves-1111/p016-radar-karte-person | la démo se recale sur aujourd'hui, le banc vit le 02.11.2026 | horloge feinte au jour du banc pendant la construction (comme p016-tl-radar-ablauf) ; aucune assertion touchée |
| rechte/rollen-inventar-wache | 81 stellen neuves (lots 1214–1218) | rangées dans rollen-inventar-bestand.json selon l'arbitrage de la coordination ; aucun code changé ; liste : C24-rollen-inventar-neu.md |
| lauf4/liens ② ⑧ | le relevé prenait les flèches `() => import()` du préchargement `leitstandVorladen` (schnell.js:26, hotfix:leitstand_schnell_1214) pour des composants paresseux → lecteurs fictifs | liens.mjs : une flèche élément d'un tableau n'est pas un composant ; registre + table régénérés (7428 liens, seuls les lecteurs schnell.js:26 tombent) |
| audit-knopf-ohne-grund (contrôle final sur k) | 10 boutons neufs de pose-k (pupitre planspiel MotorPult/PultRegler, V2 Dossier/Selbst/LageVoll/SelbstFaelle/TerrainMa) refusent sans motif | `title` en allemand sur la MÊME ligne, `undefined` quand le bouton est actif (HTML actif identique) |
| a16c-ausfuehren-marken, hotfix-profil-1213-transversal | déjà corrigés sur k | rejoués verts |
| profils-1111/verw-c-sondes | ENVIRONNEMENT : exige `SONDES_DIST` (un dist construit AVANT vitest) | non contourné ; joué avec un dist factice (voir ci-dessous) |

## Résultats (un fichier à la fois, --maxWorkers=1)

| Banc | UTC | Europe/Berlin |
|---|---|---|
| lot-h/pglite-modell | 8/8 | 8/8 |
| w4/k3-dokumente-vorversionen | 28/28 | 28/28 |
| m2-dok-archiv-1112/dok-archiv-ohne-warten | 5/5 | 5/5 |
| fix-vitesse-1216/dokumente-work-mem | 3/3 | 3/3 |
| w2/m02-manifest-rekonstruktion | 2/2 | 2/2 |
| zwilling a16c-ausfuehren-marken-1204 | 4/4 | 4/4 |
| zwilling jumeau-motor-ids-1217 / jumeau-server-1216 | 5/5 · 5/5 | 5/5 · 5/5 |
| tagesbericht hotfix-profil-1213 / -transversal | 22/22 · 21/21 | 22/22 · 21/21 |
| preuves-1111/p016-radar-karte-person · koordination p016-f2 | 2/2 · 3/3 | 2/2 · 3/3 |
| lauf4 liens / liens-format / deckung-plan / bilan | 11/11 · 10/10 · 21/21 · 11/11 | 11/11 · 10/10 · 21/21 · 11/11 |
| profils-1111/verw-c-sondes (SONDES_DIST = dist factice) | 1/1 | 1/1 |
| audit-knopf 3/3, v10.loi 8/8, rollen-inventar-wache 13/13 | verts | verts |
| écrans touchés : pupitre ×4, V2 écrans/lage/selbst/terrain/anschluss/recette (dont 8 chromium), design.klassen, buendeln — 21 fichiers | 21/21 verts | 21/21 verts |

Build factice : 142 assets (≤ 400), 0 hôte de production ou de staging dans dist. Sans `SONDES_DIST`, verw-c-sondes
tombe sur sa garde « pas de dist construit AVANT vitest » : dépendance d'environnement, non contournée.

À la fusion : régénérer `node scripts/v10/lauf4/liens.mjs && node scripts/v10/lauf4/liens.mjs --plan` et
`WORTLAUT-ABDECKUNG` sur l'arbre fusionné (fichiers générés).
