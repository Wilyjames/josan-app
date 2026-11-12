# RAPPORT M2.p-off-l — hors ligne + PWA, tous profils, axe L (lenteur mesurée)

Branche `m2/p-off-l-1111`, créée depuis la candidate du train 30 `2a8b95bc09`. Chef : M2.chef-profils-b. Détail écran par écran, commandes exactes et tableaux : `docs/PROFILS-1111/off-l.md`. Relevés : `docs/PROFILS-1111/mesures/off-l-*-avant.json` (76 Ko, sans nom de personne).
Session passée à Opus 5.5 le 11.11 (~09:30 Berlin) **par le sélecteur de modèle, conversation gardée** : pas de remplacement nécessaire pour cette adresse (PROTOCOLE §8.4, même cas que le coordinateur).

## LES 3 PIRES LENTEURS (train 30, local, monde de banc : taille réelle inconnue)
1. **Réseau mort mais `navigator.onLine` vrai → l'app ne s'ouvre jamais** (Mitarbeiter, réouverture, Wi-Fi sans Internet) : « Keine Verbindung zum Server » à **7,3–7,7 s, 8/8 passes**, alors que l'appareil a le profil et le miroir. Cause : `src/AuthGate.jsx:616-623` et `:648-653`, la branche d'échec n'essaie pas la mémoire de l'appareil. **PR-off-l-03**.
2. **Une mise à jour qui change UN écran de 3 Ko fait retélécharger 7,4 Mo (2,0 Mo brotli) en 50 requêtes** ; 103 fichiers sur 133 changent de nom. Cause : cascade des empreintes, chaque chunk importe l'entrée `index-<empreinte>.js` qui porte la liste des écrans paresseux (`vite.config.js:32-40`, `scripts/lib/chunk-plan.mjs`, `App.jsx:700`). **PR-off-l-02**.
3. **Rejeu de la file hors ligne : séquentiel, 2 requêtes par entrée, et le disque en N²** : 500 entrées → 9,9 s en local (≈ 100 s estimées en 4G), 1 001 requêtes ; la file réécrite 500 fois (41 Mo écrits, ×250 sa taille) et relue 1 644 fois (137 Mo, ×827) ; 321 lectures de la file à chaque démarrage. Cause : `src/lib/storage.js:934-936`, `:955`, `:1335-1336`, `:3065-3066`. **PR-off-l-01**.

## Fait
- Outillage (`scripts/profils-1111/off-l-lib.mjs`) : build de prod réel, serveur local aux en-têtes de la prod, double Supabase en vrai serveur HTTP + WebSocket (sans `page.route`, qui coupe le cache HTTP), hors ligne forcé sur la session CDP de la sonde, 0 requête vers l'extérieur, nettoyage des noms avant écriture.
- Sondes : `off-l-demarrage` (froid en ligne / SW / second démarrage / hors ligne / réseau mort / bascule), `off-l-onglets` (écrans du menu en ligne puis hors ligne), `off-l-maj` (coût d'une mise à jour), `off-l-rejeu` (file 10/100/500), `off-l-tableau` (tableaux).
- Écrans mesurés : démarrage du Mitarbeiter (CPU×1 3 passes, CPU×4 5 passes) et de l'Einsatzleitung (bureau CPU×4, 3 passes) ; les 6 onglets du Mitarbeiter en ligne puis hors ligne (CPU×4) ; mise à jour de version (3 passes) ; rejeu de la file 10/100/500 (CPU×1) et 10/100 (CPU×4), 3 passes.

## Tableau des mesures (avant = candidate train 30 ; après = à chaque train)
| mesure (Mitarbeiter, téléphone CPU×4, médiane) | avant (train 30) | après |
|---|---|---|
| froid en ligne : barre de navigation | 1 639 ms [1 524–1 671] | |
| froid : fichiers / Ko bruts / Ko brotli | 32 / 8 199 / 2 137 | |
| froid : requêtes / Ko Supabase | 25 / 183 | |
| froid : tâches longues | 711 ms | |
| froid : localStorage lectures / écritures (dont file `ausstand`) | 588 / 101 (321) | |
| SW : activation ; cache après 1re visite | 59 ms ; 44 fichiers / 10,0 Mo | |
| SW : fichiers du build jamais en cache | 98 / 12,7 Mo (voulu, hors MA) | |
| hors ligne après 1re visite : fichiers en 504 | 1 (`/boot-wache.js`) | |
| second démarrage : barre de navigation | 1 484 ms [1 439–1 526] | |
| second démarrage : fichiers / Ko ; requêtes Supabase | 7 / 7 ; 25 (toutes refaites) | |
| froid hors ligne : écran utilisable | jamais (CPU×1 : déconnecté 3/3 à 9,8 s = P010-1) | |
| réseau mort : écran utilisable | jamais, bloquant à 7 626 ms (5/5) | |
| mise à jour d'un écran : fichiers renommés / retéléchargé | 103/133 ; 50 req., 7,4 Mo (2,0 Mo br) | |
| rejeu 60 entrées (banc) : écrit / relu × taille de la file | ×29,5 / ×92,6 | |
| rejeu 10 / 100 / 500 entrées, CPU×1 : durée ; requêtes | 0,21 s / 1,8 s / 9,9 s ; 21 / 201 / 1 001 | |
| rejeu 500 entrées : écrit / relu dans la file | 41 Mo (×250) / 137 Mo (×827) | |
| rejeu 10 / 100 entrées, CPU×4 : durée | 0,45 s / 3,4 s | |
| Einsatzleitung bureau CPU×4 : froid barre / réseau calme | 2 469 ms / 5 402 ms | |
| Einsatzleitung : froid hors ligne | déconnectée 3/3 à ~10,3 s (= P010-1) | |

## Fautes
| n° | propriétaire | message bus | état |
|---|---|---|---|
| PR-off-l-01 storage.js | A.l-storage | 20261111T042210Z-M2_p-off-l-A_l-storage-ko43 | routée, pas d'accusé |
| PR-off-l-02 cascade des empreintes | A.l-perf | à l'envoi de ce passage (voir bus) | routée |
| PR-off-l-03 AuthGate.jsx | A | 20261111T042212Z-M2_p-off-l-A-lfmi | routée, pas d'accusé |
| PR-off-l-04 sw.js KERN | A.l-perf | 20261111T042214Z-M2_p-off-l-A_l-perf-g4j0 | routée, pas d'accusé |
Double court au chef : 20261111T042217Z-M2_p-off-l-M2_chef-profils-b-kbcd. Corrigées : 0. Prouvées : 0 (aucun train en prod depuis la candidate 30).
Connues, citées sans fiche : P010-1 = P020-F4 = P060-F1 = P100-07 ; P100-06 = P070-01.

## Bancs (liste + codes nus, sur cette branche)
- `npx vitest run src/__tests__/profils-1111/off-l-01-file-quadratique.rouge.test.js` → **1** (3 rouges voulus, 1 témoin vert)
- `npx vitest run src/__tests__/profils-1111/off-l-04-coquille-boot-wache.rouge.test.js` → **1** (1 rouge voulu, 1 témoin vert)
- `node scripts/profils-1111/off-l-03-reseau-mort.rouge.mjs` → **1** (rouge voulu)
- `node scripts/profils-1111/off-l-maj.mjs --a DIST_A --b DIST_B` → **1** (103 renommés, borne 3)
Aucun banc existant modifié, aucune borne montée, aucun fichier de l'app touché.

## POINT D'ARRÊT — « avant fini, attend le train suivant »
- Fait et poussé : la série « avant » du train 30 (candidate @2a8b95bc09) : démarrages MA (×1, ×4) et Einsatzleitung (×4), précache du SW, onglets du MA, mise à jour de version, rejeu 10/100/500 ; 4 fautes routées, 4 bancs rouges.
- Prochain pas, à l'INFO « TRAIN n en prod @<tête> » : `git merge <tête>` (jamais rebase) ; puis, avec `export TZ=UTC BANK_TMP=<dossier>` :
  1. `node scripts/profils-1111/off-l-bauen.mjs $BANK_TMP/off-l-dist-A`
  2. bancs : `npx vitest run src/__tests__/profils-1111/` ; `node scripts/profils-1111/off-l-03-reseau-mort.rouge.mjs` ; `node scripts/profils-1111/off-l-maj.mjs --b-bauen` (code 0 = corrigée → PROUVÉE)
  3. sondes « après » : `off-l-demarrage.mjs --rolle mitarbeiter --cpu 4 --laeufe 3`, `--rolle mitarbeiter --cpu 1`, `--rolle einsatzleiter --cpu 4 --breite 1440` ; `off-l-rejeu.mjs --n 10,100,500 --cpu 1 --laeufe 3` ; `off-l-onglets.mjs --rolle mitarbeiter --cpu 4` ; chacune avec `--aus docs/PROFILS-1111/mesures/off-l-<sonde>-<train>.json`, puis `node scripts/profils-1111/off-l-tableau.mjs docs/PROFILS-1111/mesures` → colonne « après » ci-dessus.
- Pas fait (passage 2) : onglets des profils Dispo hors ligne (sonde prête : `off-l-onglets.mjs --rolle einsatzleiter --breite 1440`).

## Rejeu au TRAIN 31 en prod (@05b3aff10f) — par le chef M2.chef-profils, 11:47Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 1.
- `off-l-01-file-quadratique.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-l-04-coquille-boot-wache.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `off-l-03-reseau-mort.rouge.mjs` (navigateur, BANK_TMP neuf) : code 2, BANC CASSÉ (code 2) : BANK KAPUTT (montage): browserType.launch: Target page, context or browser has been closed ; 

## Rejeu au TRAIN 31 en prod — sondes navigateur rejouées (TMPDIR court : le 1er passage cassait Chromium) (@e7cd763130) — par le chef M2.chef-profils, 12:09Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-l-01-file-quadratique.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-l-04-coquille-boot-wache.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `off-l-03-reseau-mort.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; 

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:53Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-l-01-file-quadratique.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-l-04-coquille-boot-wache.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `off-l-03-reseau-mort.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; 

## Rejeu au TRAIN 32a en prod (@d9e9e62d4a) — par le chef M2.chef-profils, 14:29Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-l-01-file-quadratique.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-l-04-coquille-boot-wache.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `off-l-03-reseau-mort.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:50Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-l-01-file-quadratique.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-l-04-coquille-boot-wache.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `off-l-03-reseau-mort.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:20Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-l-01-file-quadratique.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-l-04-coquille-boot-wache.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `off-l-03-reseau-mort.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@53678ab554) — par le chef M2.chef-profils, 15:53Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-l-01-file-quadratique.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-l-04-coquille-boot-wache.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `off-l-03-reseau-mort.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@c600df34a1) — par le chef M2.chef-profils, 16:33Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-l-01-file-quadratique.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-l-04-coquille-boot-wache.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `off-l-03-reseau-mort.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:43Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-l-01-file-quadratique.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-l-04-coquille-boot-wache.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `off-l-03-reseau-mort.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au TRAIN 32c EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:26Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-l-01-file-quadratique.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-l-04-coquille-boot-wache.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `off-l-03-reseau-mort.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@5e8e53fdf1) — par le chef M2.chef-profils, 20:12Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-l-01-file-quadratique.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-l-04-coquille-boot-wache.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `off-l-03-reseau-mort.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:23Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-l-01-file-quadratique.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-l-04-coquille-boot-wache.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `off-l-03-reseau-mort.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a8a8357607) — par le chef M2.chef-profils, 22:37Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-l-01-file-quadratique.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-l-04-coquille-boot-wache.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `off-l-03-reseau-mort.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a2556406b4) — par le chef M2.chef-profils, 23:02Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-l-01-file-quadratique.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-l-04-coquille-boot-wache.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `off-l-03-reseau-mort.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 32p EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:23Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-l-01-file-quadratique.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-l-04-coquille-boot-wache.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `off-l-03-reseau-mort.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 00:11Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-l-01-file-quadratique.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-l-04-coquille-boot-wache.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `off-l-03-reseau-mort.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:27Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-l-01-file-quadratique.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-l-04-coquille-boot-wache.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `off-l-03-reseau-mort.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
