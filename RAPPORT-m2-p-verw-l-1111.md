# RAPPORT M2.p-verw-l — 11.11.2026 — Verwaltung / Lagerist / Fuhrpark, axe L (lenteur mesurée)

Branche m2/p-verw-l-1111, base candidate train 30 @2a8b95bc09. Local seulement (build + Chromium, réseau coupé hors 127.0.0.1, TZ=UTC).
Jeu gonflé : 86 MA, 2 ans (104 semaines au plan:index, dates étalées sur 730 jours), 400 articles / 1 200 mouvements, 100 véhicules, 400 pleins, 400 photos. **Taille réelle de la prod : inconnue (la prod ne se lit pas).**

## Les 3 pires lenteurs
1. **Material au téléphone (390, CPU ×4) : écran utilisable en 12,4 s** (médiane, étendue 8,7–17,9 s), réouverture 6,4 s, tâche longue jusqu'à 7,3 s. Cause : PR-verw-l-05 (mouvements reparcourus pour chaque position). À 820 : 2,3 s ; à 1440 : 1,4 s.
2. **Démarrage de Fuhrpark/Kraftstoff : 8 Mo de state:dokumente relus** (PR-verw-l-04), et pour tous les profils Dispo le chunk geteilt-spaet (1,3 Mo) chargé avant « utilisable » (PR-verw-l-03) : démarrage material 10,9 Mo de chunks bruts, 3,7 s au téléphone.
3. **Une frappe dans le filtre Material (matverfolgung) au téléphone : 1,7 s** (tâche longue 1,7 s, plus long évènement 1,8 s ; à 820 : 0,4 s). Cause NON établie : script 32 ms seulement (CDP), 15 000 nœuds dans l'écran, 200 lignes sans pagination → soupçon : recalcul de style/rendu de la liste entière. À tracer (voir POINT D'ARRÊT). Pas encore une faute.

## Fautes (n°, propriétaire, message RENDU / double au chef)
| n° | constat | fichier:ligne | propriétaire | RENDU | double chef |
|---|---|---|---|---|---|
| PR-verw-l-01 | app_state sans index sur updated_at (relève toutes les 2 min) — **01 = PR-gf-l-03** | src/supabase.js:552-557 | M2.chef-serveur | 20261111T041703Z-M2_p-verw-l-M2_chef-serveur-stkq | 20261111T041711Z-…-betj |
| PR-verw-l-02 | dokumentation lit toutes les semaines une à une | src/modules/dokumentation/repository.js:131-138, :775 | M1.c-projekte | 20261111T041713Z-M2_p-verw-l-M1_c-projekte-pfss | 20261111T041718Z-…-puv4 |
| PR-verw-l-03 | geteilt-spaet 1,3 Mo chargé au démarrage | scripts/lib/chunk-plan.mjs:38 | A.l-perf | 20261111T041720Z-M2_p-verw-l-A_l-perf-2ply | 20261111T041723Z-…-xayf |
| PR-verw-l-04 | Fuhrpark/Kraftstoff relisent state:dokumente 8 Mo au démarrage | src/lib/dokument/ablage.js:203-204, planFolger.js:255 | A.l-perf | 20261111T041725Z-M2_p-verw-l-A_l-perf-hrah | 20261111T041727Z-…-l3he |
| PR-verw-l-05 | Material : traegerAnteile dans la boucle des positions (P × N) | src/modules/material/baustellenSicht.js:69-72 ; logic.js:2418-2421 | M1.c-material | 20261111T090324Z-M2_p-verw-l-M1_c-material-ssum | 20261111T090329Z-M2_p-verw-l-M2_chef-profils-b-cc2g |

Bancs .rouge : src/__tests__/profils-1111/verw-l-01-…, -02-…, -05-… (vitest, comptages, aucune borne de temps) ; 03 et 04 : node scripts/profils-1111/verw-l-banc.mjs --dist <build> --nur 03|04.

## Mesures « avant » (série de 3 passages, jauge d'usage en alerte)
Fait : **material** à 390 (3 passages), 820 (3 passages), 1440 (**1 passage** — série coupée par l'archivage). Reste : fuhrpark, kraftstoff, verwaltung aux 3 tailles.
Relevé : docs/PROFILS-1111/mesures/verw-l-avant-material.json (commande exacte dans le champ « befehl »). Condensé : node scripts/profils-1111/verw-l-tableau.mjs <json>.

| profil | taille | écran | ms jusqu'à utilisable | requêtes | Ko bruts req. | Ko bruts chunks | commits | tâches > 50 ms (n / max ms) | une frappe | liste |
|---|---|---|---|---|---|---|---|---|---|---|
| material | 390 | **démarrage** | 3651 [3599–3902] | 62 [62–63] / 87 [85–88] | 2790 [2409–2790] | 10955 [9186–10955] | 22 [20–22] | 14 [11–18] / 1734 [1399–2045] | — | — |
| material | 390 | material | 12445 [8730–17916] (warm 6414 [6288–6574]) | 2 [1–10] | 0 | 491 | 12 [7–15] | 16 [12–17] / 3114 [1744–7345] | — | 200 [0–200] tr, 15065 [51–15065] nœuds, img 0, sans pager |
| material | 390 | material › 📊 Übersicht | 79 [79–136] | 0 | 0 | 0 | 0 [0–1] | 0 / 0 | — | 200 tr, 15065 nœuds |
| material | 390 | material › 📋 Bericht | 2389 [2389–2874] | 0 | 0 | 0 | 3 | 2 / 1932 [1932–2427] | — | 0 tr, 1759 nœuds |
| material | 390 | matverfolgung | 86 [65–147] (warm 7006 [5556–7307]) | 0 | 0 | 0 | 1 [0–2] | 0 [0–1] / 0 [0–52] | 3 [2–3] c, lt 1725 [1683–1769], ev 1776 [1736–1832] | 200 tr, 15065 nœuds, img 0, sans pager |
| material | 390 | matverfolgung › 📊 Übersicht | 98 [84–122] | 0 | 0 | 0 | 0 [0–1] | 0 / 0 | — | 200 tr, 15065 nœuds |
| material | 390 | matverfolgung › 📋 Bericht | 2219 [2206–2729] | 0 | 0 | 0 | 3 [3–4] | 2 / 1798 [1792–2201] | — | 0 tr, 1759 nœuds |
| material | 390 | datencenter | 3070 [2828–3074] (warm 1821 [1698–2158]) | 3 | 548 | 108 | 9 [9–11] | 5 / 540 [431–623] | 3 [2–5] c, lt 955 [723–1025], ev 992 [744–1048] | 402 tr, 6603 nœuds, img 0, sans pager |
| material | 390 | datencenter › Dokumente | 268 [187–519] | 0 | 0 | 0 | 1 [1–4] | 1 [1–3] / 220 [152–234] | — | 402 tr, 6603 nœuds |
| material | 390 | datencenter › Dossiers | 866 [822–920] | 0 | 0 | 8 | 4 [3–6] | 3 / 684 [576–710] | — | 0 tr, 2154 nœuds |
| material | 390 | datencenter › Zu klären | 198 [147–210] | 1 | 0 | 8 | 5 [4–5] | 3 [2–3] / 75 [52–81] | — | 0 tr, 140 nœuds |
| material | 390 | dokumentation | 530 [512–540] (warm 279 [207–287]) | 2 | 0 | 8 | 5 [5–7] | 2 / 149 [146–161] | — | 0 tr, 113 nœuds, img 0, sans pager |
| material | 390 | recherche (3 frappes) | 239 [212–242] | 2 [0–2] | 0 | — | 6 [4–7] | 2 [1–2] / 122 [111–123] | ev 168 [160–176] | — |
| material | 820 | **démarrage** | 2112 [2074–2121] | 42 [42–45] / 94 [94–96] | 2803 | 10964 [9196–10964] | 30 [29–32] | 17 [15–17] / 444 [378–492] | — | — |
| material | 820 | material | 2252 [2229–2348] (warm 1637 [1499–1839]) | 0 | 0 | 120 | 8 [7–8] | 7 / 705 [633–773] | 2 c, lt 387 [336–466], ev 432 [392–520] | 200 tr, 15122 nœuds, img 0, sans pager |
| material | 820 | material › 📊 Übersicht | 20 [18–21] | 0 | 0 | 0 | 1 [0–1] | 0 / 0 | — | 200 tr, 15122 nœuds |
| material | 820 | material › 📋 Bericht | 608 [453–725] | 0 | 0 | 0 | 2 [2–3] | 2 / 416 [382–503] | — | 0 tr, 1753 nœuds |
| material | 820 | matverfolgung | 15 [13–16] (warm 1180 [1058–1225]) | 0 | 0 | 0 | 0 [0–3] | 0 / 0 | 2 c, lt 365 [334–455], ev 416 [392–504] | 200 tr, 15122 nœuds, img 0, sans pager |
| material | 820 | matverfolgung › 📊 Übersicht | 20 [17–21] | 0 | 0 | 0 | 0 [0–1] | 0 / 0 | — | 200 tr, 15122 nœuds |
| material | 820 | matverfolgung › 📋 Bericht | 530 [452–742] | 0 | 0 | 0 | 3 [2–3] | 2 / 445 [354–458] | — | 0 tr, 1753 nœuds |
| material | 820 | datencenter | 1137 [1102–1222] (warm 335 [335–368]) | 3 | 548 | 108 | 7 | 3 [2–3] / 172 [81–231] | 4 c, lt 129 [113–181], ev 152 [128–200] | 402 tr, 6603 nœuds, img 0, sans pager |
| material | 820 | datencenter › Dokumente | 35 [35–55] | 0 | 0 | 0 | 1 | 0 / 0 | — | 402 tr, 6603 nœuds |
| material | 820 | datencenter › Dossiers | 220 [166–266] | 0 | 0 | 8 | 4 [3–4] | 1 [1–2] / 148 [108–186] | — | 0 tr, 2154 nœuds |
| material | 820 | datencenter › Zu klären | 51 [47–127] | 1 | 0 | 8 | 4 [4–5] | 0 / 0 | — | 0 tr, 140 nœuds |
| material | 820 | dokumentation | 360 [352–361] (warm 57 [55–66]) | 2 | 0 | 8 | 7 [4–7] | 0 / 0 | — | 0 tr, 113 nœuds, img 0, sans pager |
| material | 820 | recherche (3 frappes) | 61 [51–64] | 0 [0–2] | 0 | — | 6 [6–7] | 0 / 0 | ev 200 [152–200] | — |
| material | 1440 | **démarrage** | 2115 | 45 / 94 | 2803 | 10964 | 31 | 18 / 482 | — | — |
| material | 1440 | material | 1411 (warm 1301) | 0 | 0 | 120 | 7 | 4 / 676 | 2 c, lt 411, ev 488 | 200 tr, 15122 nœuds, img 0, sans pager |
| material | 1440 | material › 📊 Übersicht | 18 | 0 | 0 | 0 | 1 | 0 / 0 | — | 200 tr, 15122 nœuds |
| material | 1440 | material › 📋 Bericht | 565 | 0 | 0 | 0 | 4 | 2 / 492 | — | 0 tr, 1753 nœuds |
| material | 1440 | matverfolgung | 18 (warm 1365) | 0 | 0 | 0 | 0 | 0 / 0 | 4 c, lt 511, ev 576 | 200 tr, 15122 nœuds, img 0, sans pager |
| material | 1440 | matverfolgung › 📊 Übersicht | 22 | 0 | 0 | 0 | 1 | 0 / 0 | — | 200 tr, 15122 nœuds |
| material | 1440 | matverfolgung › 📋 Bericht | 670 | 0 | 0 | 0 | 3 | 2 / 583 | — | 0 tr, 1753 nœuds |
| material | 1440 | datencenter | 1163 (warm 285) | 3 | 548 | 108 | 7 | 3 / 195 | 2 c, lt 112, ev 136 | 402 tr, 6603 nœuds, img 0, sans pager |
| material | 1440 | datencenter › Dokumente | 47 | 0 | 0 | 0 | 3 | 0 / 0 | — | 402 tr, 6603 nœuds |
| material | 1440 | datencenter › Dossiers | 152 | 0 | 0 | 8 | 4 | 1 / 88 | — | 0 tr, 2154 nœuds |
| material | 1440 | datencenter › Zu klären | 41 | 1 | 0 | 8 | 4 | 0 / 0 | — | 0 tr, 140 nœuds |
| material | 1440 | dokumentation | 363 (warm 62) | 2 | 0 | 8 | 5 | 0 / 0 | — | 0 tr, 113 nœuds, img 0, sans pager |
| material | 1440 | recherche (3 frappes) | 55 | 0 | 0 | — | 4 | 0 / 0 | ev 128 | — |

Listes longues : Material 200 lignes / 15 000 nœuds sans pagination ni virtualisation ; Datencenter 402 lignes / 6 600 nœuds sans pagination ; aucune image dans ces écrans (photos non encore mesurées : profil verwaltung/dateien).
Serveur : inventaire, mouvements, pleins, véhicules sont des blobs app_state (state:material 1,3 Mo, state:fuhrpark, state:fuelreq) lus en entier : pas de pagination possible côté serveur sans changer de schéma (constat, pas une faute de ce passage).

## POINT D'ARRÊT (archivage demandé par M2.chef-profils-b, 09:12Z)
- Tête poussée : voir git log de m2/p-verw-l-1111 (commit de ce rapport, sur 55c9758f10).
- Mesuré : material (390×3, 820×3, 1440×1). Fautes 01–05 routées. Rien d'autre en vol.
- Reste « avant » : fuhrpark, kraftstoff, verwaltung (puis material 1440 jusqu'à 3 passages). Commande exacte pour reprendre (un profil par commande, à la suite, JAMAIS en parallèle) :
  `TZ=UTC BANK_TMP=$SCRATCH node scripts/profils-1111/verw-l-sonde.mjs --neu-bauen --rollen <fuhrpark|kraftstoff|verwaltung|material> --geraete 390,820,1440 --laeufe 3 --saat 400 --ma 86 --jahre 2 --dist $SCRATCH/dist --json docs/PROFILS-1111/mesures/verw-l-avant-<rolle>.json`
  (≈ 1 min 30 par passage à 390, 40 s à 820/1440 pour material ; verwaltung a 16 écrans : compter ×3.)
- Reste à creuser : la frappe à 1,7 s dans le filtre Material (390) — trace CDP (Tracing) autour d'UNE frappe pour départager style/rendu/script, puis faute PR-verw-l-06 si la cause tient (propriétaire M1.c-material ou M1.c-components pour ModulNavigation).
- Ensuite : POINT D'ARRÊT « avant fini, attend le train suivant » + INFO bus à M2.chef-profils-b. À chaque INFO « TRAIN n en prod » : git merge, rejouer la même commande (colonne « après ») et les bancs .rouge.

## Rejeu au TRAIN 31 en prod (@05b3aff10f) — par le chef M2.chef-profils, 11:47Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:51Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au TRAIN 32a en prod (@d9e9e62d4a) — par le chef M2.chef-profils, 14:28Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:37Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:07Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@50b269f5a7) — par le chef M2.chef-profils, 15:40Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@dcf2597a06) — par le chef M2.chef-profils, 16:21Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@ce9a01c266) — par le chef M2.chef-profils, 18:23Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)

## Rejeu au TRAIN 32b EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:59Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 3, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)

## Rejeu au TRAIN 32c EN PROD + 37 EIN — contre-rejeu des verts neufs — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:11Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 3, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@5e8e53fdf1) — par le chef M2.chef-profils, 19:59Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 3, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)

## Rejeu au EXPRESS 32h EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@9a67ffc849) — par le chef M2.chef-profils, 21:06Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 3, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@9a67ffc849) — par le chef M2.chef-profils, 21:10Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 3, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)

## Rejeu au EXPRESS 32i EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:35Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 3, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@cb69b5f7e8) — par le chef M2.chef-profils, 22:24Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 3, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@34e8932e3e) — par le chef M2.chef-profils, 22:49Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 3, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)

## Rejeu au EXPRESS 32p EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:10Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 3, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 23:58Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 3, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:15Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 3, bancs cassés : 0.
- `verw-l-01-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `verw-l-02-dokumentation-wochen-einzeln.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `verw-l-05-material-traeger-je-position.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
