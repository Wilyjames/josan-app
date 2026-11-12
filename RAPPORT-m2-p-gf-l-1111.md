# RAPPORT m2/p-gf-l-1111 — M2.p-gf-l (n°47 enrichi) : Geschäftsführung / Admin, axe L = lenteur mesurée

État : **PARTIEL** (série « avant » en cours sur la candidate du train 30 @2a8b95bc09). Détail écran par écran : `docs/PROFILS-1111/gf-l.md`.

## Les 3 pires lenteurs (provisoire, 1 passage ; la série de 5 remplace ces chiffres)
| écran | chiffre | cause |
|---|---|---|
| Qualität › Audit-Mappe | 45 requêtes à l'ouverture pour 25 semaines | `src/modules/audit/mappeQuellen.js:217-228` lit `readWeek` semaine par semaine ; `wochenLesen` (planung.js:1300) le fait en 2 requêtes — PR-gf-l-01 |
| tout écran « à la demande » (≈ 25 écrans du profil) | +300 ms fixes à la première ouverture, fichier déjà arrivé | `src/components/FaulerBildschirm.jsx:158-171` : gabarit Suspense commité puis contenu retenu 300 ms par React — PR-gf-l-02 |
| Stammdaten | 8 478 nœuds DOM dont 6 550 de matrices de droits, 855 ms de tâches longues à l'ouverture avec 5 Mitarbeiter | `src/legacy/App.jsx:19257-19279` — PR-gf-l-04 |

## Fautes
| n° | gravité | écran | fichier:ligne | banc .rouge | routée à (id) | état |
|---|---|---|---|---|---|---|
| PR-gf-l-01 | MAJEUR | Audit-Mappe | `src/modules/audit/mappeQuellen.js:217-228` | `src/__tests__/profils-1111/gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (code 1) | M1.c-divers1 : 20261111T040558Z-M2_p-gf-l-M1_c-divers1-x7vf | prouvée rouge |
| PR-gf-l-02 | MAJEUR | écrans paresseux | `src/components/FaulerBildschirm.jsx:158-171` | `scripts/profils-1111/gf-l-02-faul-300ms.rouge.mjs` (code 1) | A.l-perf : 20261111T040605Z-M2_p-gf-l-A_l-perf-0fvj (double chef …-kngf) | prouvée rouge |
| PR-gf-l-03 | mineur | tous (relevé 2 min) | `src/supabase.js:552-557` + migrations | `src/__tests__/profils-1111/gf-l-03-app-state-updated-at-index.rouge.test.js` (code 1) | M2.chef-serveur : 20261111T040610Z-M2_p-gf-l-M2_chef-serveur-yg6h | couverte par la migration 20261111425000 (M2.s-index, m2/s-index-1111 @c73efe93d0) : banc vert là-bas ; à confirmer au train |
| PR-gf-l-04 | MAJEUR | Stammdaten | `src/legacy/App.jsx:19257-19279` (RechteMatrix, ModuleJeProfil) | `scripts/profils-1111/gf-l-04-stamm-rechte-matrix.rouge.mjs` (code 1 : 6 550 nœuds d'office sur 8 478) | M1.c-divers1 : 20261111T090405Z-M2_p-gf-l-M1_c-divers1-v5i6 (copie A.u-app2 …-kcd2, chef …-n57a) | prouvée rouge |

## Outils
- `scripts/profils-1111/gf-l-sonde.mjs` : la sonde (commande exacte dans chaque JSON, champ `commande`).
- `scripts/profils-1111/gf-l-lib.mjs` : banc commun des sondes rouges. `gf-l-tableau.mjs` : JSON court + tableau.

## POINT D'ARRÊT (11.11 09:15Z, fenêtre archivée sur ordre du chef — quota M2)
- FAIT : 01–04 routées (ids dans le tableau) ; banc 04 rejoué ROUGE (code 1, 6 550 / 8 478 nœuds) sur le build de banc.
- MESURÉ : rien de neuf à committer ; la série « avant » (86 MA) était en cours (master 1440 : 3/3 passages, menu 889–1 186 ms, 67 écrans, 6 requêtes « étranger » à expliquer — il en faut 0). Les 3 pires lenteurs ci-dessus restent celles d'un passage.
- RESTE : série « avant » complète, puis volume GF, tableau dans docs/PROFILS-1111/gf-l.md (fichier pas encore créé), JSON court docs/PROFILS-1111/mesures/gf-l-avant.json, INFO « avant fini » au chef. Limite connue : le monde de banc a 25 semaines, pas 2 ans (welt.mjs fixe les semaines ; à écrire dans gf-l.md).
- REPRENDRE (local, TZ=UTC) :
  1. build de banc : `VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank VITE_MA_SCHLANK=aus npx vite build --outDir $S/dist --emptyOutDir` (le `dist/` du dépôt NE convient PAS : banc cassé, timeout).
  2. `TZ=UTC node scripts/profils-1111/gf-l-sonde.mjs --dist $S/dist --rollen master,chefin --geraete 1440,390 --laeufe 3 --cpu 4 --ma 86 --json $S/avant-ma86.json` (≈ 4 min par passage, ≈ 50 min).
  3. `TZ=UTC node scripts/profils-1111/gf-l-sonde.mjs --dist $S/dist --rollen chefin --geraete 1440,390 --laeufe 3 --cpu 4 --ma 300 --json $S/avant-ma300.json`.
  4. `node scripts/profils-1111/gf-l-tableau.mjs --in $S/avant-ma86.json,$S/avant-ma300.json --json docs/PROFILS-1111/mesures/gf-l-avant.json --md docs/PROFILS-1111/gf-l.md`.
  5. Au train : merge, rejouer les 4 bancs .rouge et la sonde (`--apres`).

## Rejeu au TRAIN 31 en prod (@05b3aff10f) — par le chef M2.chef-profils, 11:46Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 2.
- `gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-l-03-app-state-updated-at-index.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-l-02-faul-300ms.rouge.mjs` (navigateur, BANK_TMP neuf) : code 2, BANC CASSÉ (code 2) : [33m[INEFFECTIVE_DYNAMIC_IMPORT] [0msrc/lib/verlauf.js is dynamically imported by src/lib/storage.js, src/modules/diagnose/errorLog.js, src/modules/dokumentat ; 
- `gf-l-04-stamm-rechte-matrix.rouge.mjs` (navigateur, BANK_TMP neuf) : code 2, BANC CASSÉ (code 2) : [33m[INEFFECTIVE_DYNAMIC_IMPORT] [0msrc/lib/verlauf.js is dynamically imported by src/lib/storage.js, src/modules/diagnose/errorLog.js, src/modules/dokumentat ; 

## Rejeu au TRAIN 31 en prod — sondes navigateur rejouées (TMPDIR court : le 1er passage cassait Chromium) (@e7cd763130) — par le chef M2.chef-profils, 12:08Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 0, bancs cassés : 0.
- `gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-l-03-app-state-updated-at-index.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-l-02-faul-300ms.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"ecran":"koord","rolle":"chefin","fichiers_arrives":["assets/TeamleiterBereich-No7aAu-e.js"],"horloge_gelee":{"gabarit":true,"noeuds":143},"apres_400ms_d_horloge":{"gabarit":false,"noeuds":152}}
- `gf-l-04-stamm-rechte-matrix.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"admin":{"total":8478,"cases":1609,"je":{"stammdaten.schreibrechte":2975,"stammdaten.alle_rechte":2996,"stammdaten.module_je_profil":579},"rechte_katalog":2,"matrices":6550},"geschaeftsfuehrung":{"total":8464,"cases":16

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:51Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 0, bancs cassés : 0.
- `gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-l-03-app-state-updated-at-index.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-l-02-faul-300ms.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"ecran":"koord","rolle":"chefin","fichiers_arrives":["assets/TeamleiterBereich-DIYdM-xt.js"],"horloge_gelee":{"gabarit":true,"noeuds":143},"apres_400ms_d_horloge":{"gabarit":false,"noeuds":152}}
- `gf-l-04-stamm-rechte-matrix.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"admin":{"total":8478,"cases":1609,"je":{"stammdaten.schreibrechte":2975,"stammdaten.alle_rechte":2996,"stammdaten.module_je_profil":579},"rechte_katalog":2,"matrices":6550},"geschaeftsfuehrung":{"total":8464,"cases":16

## Rejeu au TRAIN 32a en prod (@3ec56f5625) — par le chef M2.chef-profils, 14:28Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-l-03-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-l-02-faul-300ms.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"ecran":"koord","rolle":"chefin","fichiers_arrives":["assets/TeamleiterBereich-Ct0H893e.js"],"horloge_gelee":{"gabarit":true,"noeuds":143},"apres_400ms_d_horloge":{"gabarit":false,"noeuds":152}}
- `gf-l-04-stamm-rechte-matrix.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"admin":{"total":8502,"cases":1611,"je":{"stammdaten.schreibrechte":2975,"stammdaten.alle_rechte":3020,"stammdaten.module_je_profil":579},"rechte_katalog":2,"matrices":6574},"geschaeftsfuehrung":{"total":8488,"cases":16

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:49Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-l-03-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-l-02-faul-300ms.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"ecran":"koord","rolle":"chefin","fichiers_arrives":["assets/TeamleiterBereich-BMhh9jYq.js"],"horloge_gelee":{"gabarit":true,"noeuds":143},"apres_400ms_d_horloge":{"gabarit":false,"noeuds":152}}
- `gf-l-04-stamm-rechte-matrix.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"admin":{"total":8502,"cases":1611,"je":{"stammdaten.schreibrechte":2975,"stammdaten.alle_rechte":3020,"stammdaten.module_je_profil":579},"rechte_katalog":2,"matrices":6574},"geschaeftsfuehrung":{"total":8488,"cases":16

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:19Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-l-03-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-l-02-faul-300ms.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"ecran":"koord","rolle":"chefin","fichiers_arrives":["assets/TeamleiterBereich-BHLFym2l.js"],"horloge_gelee":{"gabarit":true,"noeuds":143},"apres_400ms_d_horloge":{"gabarit":false,"noeuds":152}}
- `gf-l-04-stamm-rechte-matrix.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"admin":{"total":8502,"cases":1611,"je":{"stammdaten.schreibrechte":2975,"stammdaten.alle_rechte":3020,"stammdaten.module_je_profil":579},"rechte_katalog":2,"matrices":6574},"geschaeftsfuehrung":{"total":8488,"cases":16

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@53678ab554) — par le chef M2.chef-profils, 15:52Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-l-03-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-l-02-faul-300ms.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"ecran":"koord","rolle":"chefin","fichiers_arrives":["assets/TeamleiterBereich-D9nUPcFr.js"],"horloge_gelee":{"gabarit":true,"noeuds":143},"apres_400ms_d_horloge":{"gabarit":false,"noeuds":152}}
- `gf-l-04-stamm-rechte-matrix.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"admin":{"total":8502,"cases":1611,"je":{"stammdaten.schreibrechte":2975,"stammdaten.alle_rechte":3020,"stammdaten.module_je_profil":579},"rechte_katalog":2,"matrices":6574},"geschaeftsfuehrung":{"total":8488,"cases":16

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@fe43e3832f) — par le chef M2.chef-profils, 16:32Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-l-03-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-l-02-faul-300ms.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"ecran":"koord","rolle":"chefin","fichiers_arrives":["assets/TeamleiterBereich-Bmx9m-iW.js"],"horloge_gelee":{"gabarit":true,"noeuds":143},"apres_400ms_d_horloge":{"gabarit":false,"noeuds":152}}
- `gf-l-04-stamm-rechte-matrix.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"admin":{"total":8502,"cases":1611,"je":{"stammdaten.schreibrechte":2975,"stammdaten.alle_rechte":3020,"stammdaten.module_je_profil":579},"rechte_katalog":2,"matrices":6574},"geschaeftsfuehrung":{"total":8488,"cases":16

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:42Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-l-03-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-l-02-faul-300ms.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"ecran":"koord","rolle":"chefin","fichiers_arrives":["assets/TeamleiterBereich-eRzWVzvu.js"],"horloge_gelee":{"gabarit":true,"noeuds":143},"apres_400ms_d_horloge":{"gabarit":false,"noeuds":152}}
- `gf-l-04-stamm-rechte-matrix.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"admin":{"total":8502,"cases":1611,"je":{"stammdaten.schreibrechte":2975,"stammdaten.alle_rechte":3020,"stammdaten.module_je_profil":579},"rechte_katalog":2,"matrices":6574},"geschaeftsfuehrung":{"total":1911,"cases":34

## Rejeu au TRAIN 32c EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:25Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-l-03-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-l-02-faul-300ms.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"ecran":"koord","rolle":"chefin","fichiers_arrives":["assets/TeamleiterBereich-eRzWVzvu.js"],"horloge_gelee":{"gabarit":true,"noeuds":143},"apres_400ms_d_horloge":{"gabarit":false,"noeuds":152}}
- `gf-l-04-stamm-rechte-matrix.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"admin":{"total":8502,"cases":1611,"je":{"stammdaten.schreibrechte":2975,"stammdaten.alle_rechte":3020,"stammdaten.module_je_profil":579},"rechte_katalog":2,"matrices":6574},"geschaeftsfuehrung":{"total":1911,"cases":34

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@5e8e53fdf1) — par le chef M2.chef-profils, 20:11Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-l-03-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-l-02-faul-300ms.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"ecran":"koord","rolle":"chefin","fichiers_arrives":["assets/TeamleiterBereich-DRiur7vi.js"],"horloge_gelee":{"gabarit":true,"noeuds":143},"apres_400ms_d_horloge":{"gabarit":false,"noeuds":152}}
- `gf-l-04-stamm-rechte-matrix.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"admin":{"total":8502,"cases":1611,"je":{"stammdaten.schreibrechte":2975,"stammdaten.alle_rechte":3020,"stammdaten.module_je_profil":579},"rechte_katalog":2,"matrices":6574},"geschaeftsfuehrung":{"total":1911,"cases":34

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:22Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-l-03-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-l-02-faul-300ms.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"ecran":"koord","rolle":"chefin","fichiers_arrives":["assets/TeamleiterBereich-C66fvo1f.js"],"horloge_gelee":{"gabarit":true,"noeuds":143},"apres_400ms_d_horloge":{"gabarit":false,"noeuds":152}}
- `gf-l-04-stamm-rechte-matrix.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"admin":{"total":8502,"cases":1611,"je":{"stammdaten.schreibrechte":2975,"stammdaten.alle_rechte":3020,"stammdaten.module_je_profil":579},"rechte_katalog":2,"matrices":6574},"geschaeftsfuehrung":{"total":1911,"cases":34

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a8a8357607) — par le chef M2.chef-profils, 22:36Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-l-03-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-l-02-faul-300ms.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"ecran":"koord","rolle":"chefin","fichiers_arrives":["assets/TeamleiterBereich-4qvSFj-Q.js"],"horloge_gelee":{"gabarit":true,"noeuds":143},"apres_400ms_d_horloge":{"gabarit":false,"noeuds":152}}
- `gf-l-04-stamm-rechte-matrix.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"admin":{"total":8502,"cases":1611,"je":{"stammdaten.schreibrechte":2975,"stammdaten.alle_rechte":3020,"stammdaten.module_je_profil":579},"rechte_katalog":2,"matrices":6574},"geschaeftsfuehrung":{"total":1911,"cases":34

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a2556406b4) — par le chef M2.chef-profils, 23:01Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-l-03-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-l-02-faul-300ms.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"ecran":"koord","rolle":"chefin","fichiers_arrives":["assets/TeamleiterBereich-BxlF3qqv.js"],"horloge_gelee":{"gabarit":true,"noeuds":143},"apres_400ms_d_horloge":{"gabarit":false,"noeuds":152}}
- `gf-l-04-stamm-rechte-matrix.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"admin":{"total":8502,"cases":1611,"je":{"stammdaten.schreibrechte":2975,"stammdaten.alle_rechte":3020,"stammdaten.module_je_profil":579},"rechte_katalog":2,"matrices":6574},"geschaeftsfuehrung":{"total":1911,"cases":34

## Rejeu au EXPRESS 32p EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:22Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-l-03-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-l-02-faul-300ms.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"ecran":"koord","rolle":"chefin","fichiers_arrives":["assets/TeamleiterBereich-CE7fF-YH.js"],"horloge_gelee":{"gabarit":true,"noeuds":143},"apres_400ms_d_horloge":{"gabarit":false,"noeuds":152}}
- `gf-l-04-stamm-rechte-matrix.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"admin":{"total":8502,"cases":1611,"je":{"stammdaten.schreibrechte":2975,"stammdaten.alle_rechte":3020,"stammdaten.module_je_profil":579},"rechte_katalog":2,"matrices":6574},"geschaeftsfuehrung":{"total":1911,"cases":34

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 00:10Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-l-03-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-l-02-faul-300ms.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"ecran":"koord","rolle":"chefin","fichiers_arrives":["assets/TeamleiterBereich-BsxCYpgp.js"],"horloge_gelee":{"gabarit":true,"noeuds":143},"apres_400ms_d_horloge":{"gabarit":false,"noeuds":152}}
- `gf-l-04-stamm-rechte-matrix.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"admin":{"total":8502,"cases":1611,"je":{"stammdaten.schreibrechte":2975,"stammdaten.alle_rechte":3020,"stammdaten.module_je_profil":579},"rechte_katalog":2,"matrices":6574},"geschaeftsfuehrung":{"total":1911,"cases":34

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:26Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 3, bancs cassés : 0.
- `gf-l-01-auditmappe-wochen-einzeln.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-l-03-app-state-updated-at-index.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-l-02-faul-300ms.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"ecran":"koord","rolle":"chefin","fichiers_arrives":["assets/TeamleiterBereich-j8YGW7Oo.js"],"horloge_gelee":{"gabarit":false,"noeuds":152},"apres_400ms_d_horloge":{"gabarit":false,"noeuds":152}}
- `gf-l-04-stamm-rechte-matrix.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"admin":{"total":8502,"cases":1611,"je":{"stammdaten.schreibrechte":2975,"stammdaten.alle_rechte":3020,"stammdaten.module_je_profil":579},"rechte_katalog":2,"matrices":6574},"geschaeftsfuehrung":{"total":1911,"cases":34
