# RAPPORT m2/p-lohn-c-1111 — profil LOHN / BÜRO, axe C (collisions)

Base : candidate du train 30 @2a8b95bc09, puis TRAIN 30 EN PROD @b8f4157fed fusionné (merge). Fenêtre : M2.p-lohn-c. Chef : M2.chef-profils-a.
Détail écran × scénario × résultat : `docs/PROFILS-1111/lohn-c.md`.

## Fait
- Banc local : build de prod, monde de banc (`ma: 8`, TZ=UTC), deux comptes Lohnbüro (un inventé), Mitarbeiter, relais temps réel coupable, portes sur les requêtes, horloge des navigateurs déplaçable (clôture de novembre au 02.12). 0 requête hors 127.0.0.1. Pilote : `scripts/profils-1111/lohn-c-lib.mjs`.
- 21 scénarios sur les écrans qui écrivent : Freigabe (seule, en lot, Rücknahme), Vorschuss (dépôt MA, décision, coupe au 15.), Monatsabschluss (fermer, rouvrir, course avec une Freigabe), Klärung (anlegen, Entscheidung, Verwerfen), AZK, Büro-Stunden, ☎ Abwesenheit, Durchführung (Bestätigungen : pas d'écriture permise au Lohnbüro).
- **Aucun double paiement** : un Vorschuss coupé deux fois (double clic, deux Lohnbüro) = 1 seule coupe, mesuré.

## Fautes : trouvées 4 · routées 4 · corrigées 0 · prouvées 0 · restantes 4
| n° | gravité | destinataire | état |
|---|---|---|---|
| PR-lohn-c-01 | mineur | M1.c-antraege | routée (…-lrw6) |
| PR-lohn-c-02 | MAJEUR paie — Freigabe écrite dans un mois déjà clos | M1.c-lohn1 | routée (…-p7cd) |
| PR-lohn-c-03 | mineur — Klärung, double Speichern = 2 écritures | M1.c-lohn1 | routée (…-hct0 ; …-gi3l = même message parti sans sujet, à ignorer) |
| PR-lohn-c-04 | MAJEUR paie — Klärung, Verwerfen périmé recouvre une décision | M1.c-lohn1 (réponse à PR-gf-c-09) | routée (…-jsv0) |

## Bancs (codes nus, identiques sur 2a8b95bc09 et sur le train 30 @b8f4157fed)
- `npx vitest run src/__tests__/profils-1111/lohn-c-vorschuss-schon-abgezogen.rouge.test.js` → 1 rouge / 2
- `TZ=UTC LOHN_C_DIST=<build> node scripts/profils-1111/lohn-c-abschluss-freigabe-course.rouge.mjs` → code 1 (ROUGE)
- `TZ=UTC LOHN_C_DIST=<build> node scripts/profils-1111/lohn-c-klaerung.rouge.mjs` → code 5 (deux rouges)
Build : `VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank VITE_MA_SCHLANK=aus npx vite build --outDir <build>`.
Relevés : `docs/PROFILS-1111/mesures/lohn-c-abschluss-freigabe-course.json`, `lohn-c-klaerung.json` (comptages seulement, aucun nom).

## POINT D'ARRÊT
Fini sur le train 30 (@b8f4157fed fusionné, bancs rejoués : 4 fautes toujours rouges), en attente du prochain train. À l'INFO « TRAIN n en prod @<tête> » : `git merge` de la tête, rebuild, rejouer les 3 bancs ci-dessus (vert = prouvée) et les scénarios des écrans touchés (`git diff --name-only 2a8b95bc09 <tête> -- src/modules/lohn src/modules/abschluss src/modules/antraege src/lib/storage.js`).

## Rejeu au TRAIN 30 + EXPRESS 30b (prod @fddbebab1e) — par le chef M2.chef-profils, 09:57Z
Fenêtre archivée ; `git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC. Rouges : 1, verts : 0.
- `lohn-c-vorschuss-schon-abgezogen.rouge.test.js` : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au TRAIN 31 en prod (@05b3aff10f) — par le chef M2.chef-profils, 11:58Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 2.
- `lohn-c-vorschuss-schon-abgezogen.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `lohn-c-abschluss-freigabe-course.rouge.mjs` (navigateur, BANK_TMP neuf) : code 2, BANC CASSÉ (code 2) : BANC CASSÉ : page.waitForSelector: Timeout 120000ms exceeded. ; 
- `lohn-c-klaerung.rouge.mjs` (navigateur, BANK_TMP neuf) : code 2, BANC CASSÉ (code 2) : BANC CASSÉ : page.waitForSelector: Timeout 120000ms exceeded. ; 

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 13:03Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 2.
- `lohn-c-vorschuss-schon-abgezogen.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `lohn-c-abschluss-freigabe-course.rouge.mjs` (navigateur, BANK_TMP neuf) : code 2, BANC CASSÉ (code 2) : BANC CASSÉ : page.waitForSelector: Timeout 120000ms exceeded. ; 
- `lohn-c-klaerung.rouge.mjs` (navigateur, BANK_TMP neuf) : code 2, BANC CASSÉ (code 2) : BANC CASSÉ : page.waitForSelector: Timeout 120000ms exceeded. ; 

## Sondes navigateur lohn-c rejouées avec le bon build — par le chef M2.chef-profils, 13:07Z
Les sections « BANC CASSÉ » ci-dessus (31 et 31d) venaient du rejeu du chef : il ne faisait pas le build de banc (VITE_*_STAGING factices + LOHN_C_DIST) → l'écran de connexion n'apparaissait jamais. Aucun verdict n'en a été tiré. Rejoué avec le build décrit plus haut, TMPDIR/BANK_TMP neuf (/tmp/bk-*) par tête :
| tête | abschluss-freigabe-course (PR-lohn-c-02) | klaerung ① double Speichern (PR-lohn-c-03) | klaerung ② Verwerfen périmé (PR-lohn-c-04) |
|---|---|---|---|
| 750038c094 (train 30 + 30b) | — | ROUGE (2 écritures) | ROUGE |
| c9c699311c (train 31c) | — | **VERT** (1 écriture) | ROUGE |
| 87bbe790de (express 31d) | ROUGE (1 Freigabe écrite après la clôture) | **VERT** (1 écriture) | ROUGE |
→ **PR-lohn-c-03 prouvée corrigée au train 31.** PR-lohn-c-02 et PR-lohn-c-04 (MAJEUR paie) restent rouges. PR-lohn-c-01 sans banc.

## Pré-fonte : prod 31d + m1/c-lohn1 + a/lot-c-sid — par le chef M2.chef-profils, 13:22Z (fusion locale, rien poussé sur leurs branches ; build de banc, /tmp/bk-* neuf)
| combinaison | freigabe-course (PR-lohn-c-02) | klaerung ① (PR-lohn-c-03) | klaerung ② (PR-lohn-c-04) |
|---|---|---|---|
| 31d + c-lohn1 @b6b14594c8 | ROUGE | VERT | ROUGE |
| 31d + lot-c-sid @0b10892f97 | ROUGE | VERT | ROUGE |
| 31d + c-lohn1 @3aed800a46 + lot-c-sid @0b10892f97 | VERT | VERT | ROUGE |
| 31d + c-lohn1 @116d996553 + lot-c-sid @6e3fa0f000 | **VERT** | **VERT** | **VERT** |
À re-prouver sur la prod après fonte des deux wagons. (lot-c-sid @4b6df4f8a1 / @633035304a ne se construisaient pas sur 31d : import lib/feldMerge.js de lot-d exclu — corrigé par M1.lot-c en @0b10892f97.)

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:56Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `lohn-c-vorschuss-schon-abgezogen.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `lohn-c-abschluss-freigabe-course.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `lohn-c-klaerung.rouge.mjs` (navigateur, BANK_TMP neuf) : code 4, rouge (code 4 : au moins un rouge) ; 

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:27Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `lohn-c-vorschuss-schon-abgezogen.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `lohn-c-abschluss-freigabe-course.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `lohn-c-klaerung.rouge.mjs` (navigateur, BANK_TMP neuf) : code 4, rouge (code 4 : au moins un rouge) ; 

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@430312740c) — par le chef M2.chef-profils, 16:00Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `lohn-c-vorschuss-schon-abgezogen.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `lohn-c-abschluss-freigabe-course.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `lohn-c-klaerung.rouge.mjs` (navigateur, BANK_TMP neuf) : code 4, rouge (code 4 : au moins un rouge) ; 

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@c600df34a1) — par le chef M2.chef-profils, 16:39Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `lohn-c-vorschuss-schon-abgezogen.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `lohn-c-abschluss-freigabe-course.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
- `lohn-c-klaerung.rouge.mjs` (navigateur, BANK_TMP neuf) : code 4, rouge (code 4 : au moins un rouge) ; 

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:49Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `lohn-c-vorschuss-schon-abgezogen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `lohn-c-abschluss-freigabe-course.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `lohn-c-klaerung.rouge.mjs` (navigateur, BANK_TMP neuf) : code 4, rouge (code 4 : au moins un rouge) ; 

## Rejeu au EXPRESS 31q + 37 EIN — contre-rejeu (vert surprenant) — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:54Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `lohn-c-vorschuss-schon-abgezogen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `lohn-c-abschluss-freigabe-course.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `lohn-c-klaerung.rouge.mjs` (navigateur, BANK_TMP neuf) : code 4, rouge (code 4 : au moins un rouge) ; 

## Rejeu au EXPRESS 31q + 37 EIN — contre-rejeu (vert surprenant) — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:57Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `lohn-c-vorschuss-schon-abgezogen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `lohn-c-abschluss-freigabe-course.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `lohn-c-klaerung.rouge.mjs` (navigateur, BANK_TMP neuf) : code 4, rouge (code 4 : au moins un rouge) ; 

## Rejeu au TRAIN 32c EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:32Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `lohn-c-vorschuss-schon-abgezogen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `lohn-c-abschluss-freigabe-course.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `lohn-c-klaerung.rouge.mjs` (navigateur, BANK_TMP neuf) : code 4, rouge (code 4 : au moins un rouge) ; 

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@3b3815f013) — par le chef M2.chef-profils, 20:18Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `lohn-c-vorschuss-schon-abgezogen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `lohn-c-abschluss-freigabe-course.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `lohn-c-klaerung.rouge.mjs` (navigateur, BANK_TMP neuf) : code 4, rouge (code 4 : au moins un rouge) ; 

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:29Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `lohn-c-vorschuss-schon-abgezogen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `lohn-c-abschluss-freigabe-course.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `lohn-c-klaerung.rouge.mjs` (navigateur, BANK_TMP neuf) : code 4, rouge (code 4 : au moins un rouge) ; 

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@f2390e145f) — par le chef M2.chef-profils, 22:43Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `lohn-c-vorschuss-schon-abgezogen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `lohn-c-abschluss-freigabe-course.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `lohn-c-klaerung.rouge.mjs` (navigateur, BANK_TMP neuf) : code 4, rouge (code 4 : au moins un rouge) ; 

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:08Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `lohn-c-vorschuss-schon-abgezogen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `lohn-c-abschluss-freigabe-course.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `lohn-c-klaerung.rouge.mjs` (navigateur, BANK_TMP neuf) : code 4, rouge (code 4 : au moins un rouge) ; 

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 00:18Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `lohn-c-vorschuss-schon-abgezogen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `lohn-c-abschluss-freigabe-course.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `lohn-c-klaerung.rouge.mjs` (navigateur, BANK_TMP neuf) : code 4, rouge (code 4 : au moins un rouge) ; 

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:33Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 3, bancs cassés : 0.
- `lohn-c-vorschuss-schon-abgezogen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `lohn-c-abschluss-freigabe-course.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
- `lohn-c-klaerung.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; 
