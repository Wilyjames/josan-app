# RAPPORT — M2.p-off-f (n°49 enrichi) — hors ligne + PWA, tous profils, axe F

Branche `m2/p-off-f-1111` · base candidate train 30 @2a8b95bc09 · chef M2.chef-profils-b · 11.11.2026.
Reprise d'une session précédente (PROTOCOLE §8) : rien refait, repris de 1c67282268.

## Point d'arrêt
**Train 30 rejoué, attend le train suivant.** Pas de passage 3.

## Ce qui est poussé
- `docs/PROFILS-1111/off-f.md` — fautes, bloquantes rejouées, relevé du passage, non joué.
- Bancs .rouge (exécutent les fichiers LIVRÉS) : `src/__tests__/profils-1111/off-f-0{1,2,3,4}-*.rouge.test.js` + `off-f-sw-coquille.js` (montage commun). `npx vitest run src/__tests__/profils-1111/off-f-` : 6 rouges voulus, 3 témoins verts.
- Sondes à l'écran (`scripts/profils-1111/`, code 0 vert / 1 rouge / 2 banc cassé) :
  - `off-f-banc.mjs` (banc commun), `off-f-sonde.mjs` (PR-off-f-01, 04, et 03 dans la chaîne de 04), `off-f-passage.mjs` (relevé F, `--json`).
  - `off-f-bloq-p010-1.mjs`, `off-f-bloq-p100-06.mjs`, `off-f-bloq-046-1.mjs` (bloquantes connues, non rouvertes).
- Mesures : `docs/PROFILS-1111/mesures/off-f-passage.json` (28 Ko).

## Fautes (4 trouvées, 4 routées, 0 VERDICT)
| n° | gravité | fichier:ligne | destinataire | message bus | train 30 |
|---|---|---|---|---|---|
| PR-off-f-01 | haute | public/sw.js:459 — page légale devient la copie hors ligne | A | 20261111T083832Z-M2_p-off-f-A-4fzp | ROUGE (banc 3/3, écran 3/3) |
| PR-off-f-03 | haute | public/boot-wache.js:13-27 — « Neu laden » hors ligne vide caches + SW | A | 20261111T083834Z-M2_p-off-f-A-e52j | ROUGE (banc ; écran cache 25 → 0) |
| PR-off-f-04 | haute | public/sw.js:123-138 — nouvelle coquille sans ses assets | A | 20261111T083836Z-M2_p-off-f-A-jsfo (+ complément 20261111T090625Z-M2_p-off-f-A-3s9i) | ROUGE (banc ; écran 2/2) |
| PR-off-f-02 | normale | src/styles.js:2772-2773 — `.off-leiste` sans safe-area | A.u-styles | 20261111T083838Z-M2_p-off-f-A_u-styles-wlqp | ROUGE (banc ; Chromium 12/12 : 6 profils × 390/820). Corrigée selon A.u-styles sur a/u-styles-1111 @8f516434de (train 31) : à juger au Chromium (off-f-passage.mjs), pas au banc statique qui ne lit pas `:is()` / `:not(#…)` |
Double court au chef : 20261111T083840Z-M2_p-off-f-M2_chef-profils-b-hkmg. Aucun doublon (PR-off-l-04 = autre ligne de sw.js).

## Bloquantes connues, à l'écran (candidate @2a8b95bc09 → train 30 @b8f4157fed)
- P010-1 = P100-07 : ROUGE → ROUGE (2 profils, session effacée hors ligne).
- P100-06 = P070-01 : garde du cache VERTE → VERTE ; texte « Neue Version verfügbar » hors ligne ROUGE → ROUGE (FaulerBildschirm.jsx:118-125).
- 046-1 : ROUGE → ROUGE (témoin vert).

## Train 30 (prod @b8f4157fed), fusionné le 11.11 ~09:25Z (merge, pas rebase)
- Le train ne touche aucun fichier hors ligne/PWA (`git diff --name-only 2a8b95bc09 b8f4157fed -- src/lib src/modules/pwa public vite.config.*` : un seul test de src/lib).
- Tout rejoué sur un build neuf : bancs .rouge 6 rouges / 3 témoins verts ; off-f-sonde 6 rouges ; 3 sondes bloquantes comme ci-dessus ; passage F 78/90 verts, les 12 rouges = PR-off-f-02 (mesures : docs/PROFILS-1111/mesures/off-f-passage-train30.json). Mise à jour de version verte cette fois (observation instable, toujours à instruire).
- Aucune faute prouvée corrigée → aucun message aux propriétaires.

## Observation non fichée
Mise à jour de version : le nouveau worker reste en attente de 40 s à plus de 180 s dans 8 essais sur 11 (cause non isolée, aucune clause du Wortlaut sur le délai) ; il allonge la fenêtre de PR-off-f-04 (complément envoyé à A). À instruire au passage suivant.

## À chaque « TRAIN n en prod »
`git merge` de la tête (jamais rebase) ; rejouer : vitest des 4 bancs .rouge ; `node scripts/profils-1111/off-f-sonde.mjs --neu-bauen` ; les 3 `off-f-bloq-*.mjs` ; `off-f-passage.mjs`. Vert = faute prouvée corrigée → message au chef.

## Rejeu au TRAIN 31 en prod (@05b3aff10f) — par le chef M2.chef-profils, 11:47Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:52Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)

## Rejeu au TRAIN 32a en prod (@d9e9e62d4a) — par le chef M2.chef-profils, 14:28Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:37Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:08Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@50b269f5a7) — par le chef M2.chef-profils, 15:41Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@dcf2597a06) — par le chef M2.chef-profils, 16:21Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@ce9a01c266) — par le chef M2.chef-profils, 18:23Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)

## Rejeu au TRAIN 32b EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:59Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)

## Rejeu au TRAIN 32c EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:23Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@5e8e53fdf1) — par le chef M2.chef-profils, 19:59Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)

## Rejeu au EXPRESS 32h EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@9a67ffc849) — par le chef M2.chef-profils, 21:07Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@9a67ffc849) — par le chef M2.chef-profils, 21:10Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)

## Rejeu au EXPRESS 32i EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:35Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@cb69b5f7e8) — par le chef M2.chef-profils, 22:24Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@34e8932e3e) — par le chef M2.chef-profils, 22:49Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)

## Rejeu au EXPRESS 32p EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:10Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 23:58Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:15Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 1, bancs cassés : 0.
- `off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `off-f-02-kein-netz-band-safe-area.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
