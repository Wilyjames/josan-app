# RAPPORT — M2.p-lohn-f (n°46, profil LOHN / BÜRO, axe F) — branche m2/p-lohn-f-1111

Base : candidate du train 30 `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (aucun nouveau train reçu sur le bus).
Détail écran par écran : `docs/PROFILS-1111/lohn-f.md`. Relevés : `docs/PROFILS-1111/mesures/lohn-f-*.json`.

## Fait
- Sonde locale neuve (build prod + monde de banc TZ=UTC + Chromium, 0 requête étrangère), contrôleur CSS, tour des 31 écrans du profil × 3 tailles (390, 820, 1440).
- Ce que le Büro ne doit pas voir : menu = DISPO_ALLOW.lohn ; 34 liens profonds interdits → tous sur /lage, 0 montant.
- Sommes vérifiées à la main sur 3 états du banc (290,00 → 516,81 → 366,81) : justes, sauf l'affichage d'une ligne de détail (PR-lohn-f-01).
- Exports CSV / PDF / XLSX / DATEV téléchargés et lus : amputés aux lignes freigegeben = Décision 27, voulu.
- Durchführung, Bestätigungen (droit manquant bien dit), Anträge, Abwesenheiten, Konditionen, AZK, Abzüge, Freigabe joués.

## Fautes (3 neuves) — trouvées 3 / routées 3 / corrigées 0 / prouvées 0 / restantes 3
| n° | gravité | fichier:ligne | destinataire | id bus | état |
|---|---|---|---|---|---|
| PR-lohn-f-01 | MAJEUR | src/modules/lohn/components/LohnBereich.jsx:140 (arrondi d'affichage, 213,52 au lieu de 213,53) | M1.c-lohn1 | 20261111T091739Z-M2_p-lohn-f-M1_c-lohn1-d7jl | routée |
| PR-lohn-f-02 | mineur | src/modules/fahrgemeinschaft/kaskadeRefus.js:24 (cascade FG refusée en silence quand la paie constate) | M1.c-flotte | 20261111T091746Z-M2_p-lohn-f-M1_c-flotte-ut83 | routée |
| PR-lohn-f-03 | mineur CSS | src/styles.js:8132 (onglets Lohn 32–33 px de large) | A.u-styles | 20261111T091748Z-M2_p-lohn-f-A_u-styles-ukve | routée |
Faits neufs sur fiches existantes : PR-tl-f-01 (champs < 16 px aussi à 820 : tout le Lohn en 13,5 px) → réponse à A.u-styles (bus 8ad42d5a54, --reponse-a 20261111T040954Z-M2_p-tl-f-A_u-styles-15h9) ; Team showroom contraste 1,10:1 → M2.hotfix-team-css (20261111T091912Z-M2_p-lohn-f-M2_hotfix-team-css-sxyy).
Déjà connues, encore là (pas de n° neuf) : P052-4 (Nachweis, taux fixe : 7,5 × 17,00 € ≠ 150,00 €), PR-gf-c-09 (Klärung « Senden » sans garde), P058-3/P098-6, P058-4/P098-5, P058-1, P055-F6, P095-Q1 (fait Lohn : absent d'Abzüge), PR-tl-f-02, PR-gf-f-02, P039 (400 malformed array).

## Bancs (liste + codes nus)
- `TZ=UTC npx vitest run src/__tests__/profils-1111` → code 1 (voulu : 4 rouges, 3 témoins verts) ; avec la ligne 140 en `euro(rund2(x))`, les 3 rouges de PR-lohn-f-01 passent (vérifié à la main : rund2(213,525) = 213,53 ; rund2(77,165) = 77,17).
- Sondes : `TZ=UTC node scripts/profils-1111/lohn-f-sonde.mjs scripts/profils-1111/lohn-f-tour.mjs --rolle lohn --groesse 390|820|1440` → code 0 ; `… lohn-f-verboten.mjs` → code 0.
- Aucun fichier de l'app, aucune migration, aucun banc existant modifié.

## Train 30 en prod @b8f4157fed (INFO 09:20Z)
Fusionnée dans la branche (merge 0635f577af, sans rebase). `git diff --name-only 2a8b95bc09 b8f4157fed` sur LohnBereich.jsx, kaskadeRefus.js, styles.js, roles.js, durchfuehrung/repository.js : **aucun changement** → les 3 fautes restent ouvertes. Bancs rejoués : `TZ=UTC npx vitest run src/__tests__/profils-1111` → code 1, mêmes 4 rouges, 3 verts (voulu). PR-tl-f-01/02/03 corrigées au train 31 chez A.u-styles : à rejouer au Chromium à ce train-là.

## POINT D'ARRÊT
**Fini, en attente du prochain train.** Tous les écrans du profil Lohn/Büro joués sur la candidate du train 30 (31 écrans × 3 tailles, 8 onglets de Lohn automatisch, Klärung, Nachweis, Durchführung, Anträge, exports), 3 fautes neuves routées (ids ci-dessus), 2 faits neufs envoyés en réponse. À l'INFO « TRAIN n en prod @<tête> » : `git merge` de la tête, `git diff --name-only 2a8b95bc09 <tête> -- src/modules/lohn src/styles.js src/modules/fahrgemeinschaft src/modules/durchfuehrung`, rejouer `TZ=UTC npx vitest run src/__tests__/profils-1111` (vert = prouvée) et le tour CSS des écrans touchés.

## Rejeu au TRAIN 31 en prod (@05b3aff10f) — par le chef M2.chef-profils, 11:53Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `lohn-f-01-detailzeile-cent.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `lohn-f-02-fg-kaskade-recht.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:59Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `lohn-f-01-detailzeile-cent.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `lohn-f-02-fg-kaskade-recht.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:54Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `lohn-f-01-detailzeile-cent.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `lohn-f-02-fg-kaskade-recht.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:25Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `lohn-f-01-detailzeile-cent.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `lohn-f-02-fg-kaskade-recht.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@430312740c) — par le chef M2.chef-profils, 15:58Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `lohn-f-01-detailzeile-cent.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `lohn-f-02-fg-kaskade-recht.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@c600df34a1) — par le chef M2.chef-profils, 16:37Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `lohn-f-01-detailzeile-cent.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `lohn-f-02-fg-kaskade-recht.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:48Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `lohn-f-01-detailzeile-cent.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `lohn-f-02-fg-kaskade-recht.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)

## Rejeu au TRAIN 32c EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:30Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `lohn-f-01-detailzeile-cent.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `lohn-f-02-fg-kaskade-recht.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@3b3815f013) — par le chef M2.chef-profils, 20:17Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `lohn-f-01-detailzeile-cent.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `lohn-f-02-fg-kaskade-recht.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:28Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `lohn-f-01-detailzeile-cent.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `lohn-f-02-fg-kaskade-recht.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@f2390e145f) — par le chef M2.chef-profils, 22:41Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `lohn-f-01-detailzeile-cent.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `lohn-f-02-fg-kaskade-recht.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:06Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `lohn-f-01-detailzeile-cent.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `lohn-f-02-fg-kaskade-recht.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 00:16Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `lohn-f-01-detailzeile-cent.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed | 1 passed (4)
- `lohn-f-02-fg-kaskade-recht.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:31Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 2, bancs cassés : 0.
- `lohn-f-01-detailzeile-cent.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 4 passed (4)
- `lohn-f-02-fg-kaskade-recht.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
