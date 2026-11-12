# RAPPORT — M2.p-dispo-f (n°45 enrichi) · Einsatzleitung / Dispo · axe F (fonction + CSS 3 tailles)

Branche `m2/p-dispo-f-1111`, depuis `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30).
Chef : M2.chef-profils-a. Je TROUVE et PROUVE ; je ne corrige pas l'app. Avenants 1, 2, 3 de la consigne appliqués.

## Fait
- Tournée CSS des 35 écrans (+ hubs, + 37 sous-onglets) × 3 tailles ; tournée « ce que la Dispo ne doit pas voir » ;
  gestes de fonction sur Bestätigungen, Team (P047-F1), Fuhrpark lecture seule, Koordination, Anträge.
- Détail écran par écran : `docs/PROFILS-1111/dispo-f.md`. Relevés : `docs/PROFILS-1111/mesures/dispo-f-css-t30.json`, `dispo-f-sicht-t30.json`.

## Fautes — trouvées 5 / routées 2 / doublons 2 / signalée 1 / corrigées 0 / prouvées 0
| n° | gravité | destinataire | état |
|---|---|---|---|
| PR-dispo-f-01 champs < 16 px au téléphone | MAJEUR | = PR-tl-f-01 (A.u-styles) | doublon, banc fourni |
| PR-dispo-f-02 Bestätigungen : deux Schichten même jour, deux lignes identiques | mineur | M1.c-antraege | routée (id au bus ci-dessous) |
| PR-dispo-f-03 date vide 2,64:1 | mineur | = PR-tl-f-02 (A.u-styles) | doublon, banc fourni |
| PR-dispo-f-04 tablette : étoile 28 px, « ✎ » 10 px de large | mineur | A.u-styles (réponse à PR-tl-f-03) | routée |
| PR-dispo-f-05 Team, aperçu 4,22:1 | mineur | M2.hotfix-team-css | signalée |
Bloquant connu P047-F1 : ENCORE LÀ sur la candidate.

## Chiffres « avant » (train 30)
390 : champs < 16 px 131/216, cibles < 44 px 46/2372, contraste 36/3563, débordement 0. 820 : 217/218, 345/2318, 37/3719, 0.
1440 : 218/219 (souris), contraste 42/3753, 0. Requêtes hors 127.0.0.1 : 0. Console : 0. HTTP ≥ 400 : 0.

## Bancs (liste + codes nus)
- `src/__tests__/profils-1111/dispo-f-felder-16px-telefon.rouge.test.js` — 6 rouges, 1 témoin vert → code 1
- `src/__tests__/profils-1111/dispo-f-ziele-44px-tablet.rouge.test.js` — 2 rouges, 1 témoin vert → code 1
  (les deux : `npx vitest run src/__tests__/profils-1111/` → 8 rouges, 2 verts, code 1)
- `scripts/profils-1111/dispo-f-schirm-rouge.mjs --dist <build>` (TZ=UTC) — 3 rouges, 4 verts → code 1
- Sondes de mesure (code 0) : `dispo-f-css-rundgang.mjs --tief`, `dispo-f-sicht.mjs` ; harnais `dispo-f-bank.mjs`.

## Gestes de fonction joués (sans faute neuve)
Bestätigungen › Rückmeldung erfassen / Ganze Woche bestätigt ; Abwesenheit erfassen (vide, sans date, bis < von, Krank sur
Schicht planifiée → Planungsqualität + Cockpit, doublon refusé) ; Aufgabe zuweisen (vide, espaces, 400 car. + emoji, double
tap → 1 seule) ; Fuhrpark lecture seule ; P047-F1 ENCORE LÀ. Le reste des gestes du profil est couvert par les parcours
021–030 et 031–040 (liste dans docs/PROFILS-1111/dispo-f.md), non rejoué.

## Train 30 en prod @b8f4157fe — fusionné (merge fedb5e454), bancs rejoués
- Delta 2a8b95bc09 → b8f4157fe : 30 fichiers, aucun ne touche UnbestaetigtBoard.jsx, styles.js ni kommRahmen.css.
- Bancs sur le train 30 : vitest profils-1111 → code 1 (8 rouges, 2 verts) ; dispo-f-schirm-rouge → code 1 (3 rouges, 4 verts). Inchangé : rien n'est encore fondu.
- Essai en avance (Chromium, worktree jetable) sur a/u-styles-1111 @c53760efc (train 31) :
  PR-dispo-f-01 (= PR-tl-f-01) VERT (6/6) ; PR-dispo-f-03 (= PR-tl-f-02) VERT (5,78:1) ; PR-dispo-f-04 ROUGE (étoile 28 px, « ✎ » 10 px, pas encore traitée) ;
  PR-dispo-f-05 (Team) ROUGE ; PR-dispo-f-02 non touchée (module bestaetigung).
- À prouver au train 31 : 01 et 03 sur la tête du train.

## POINT D'ARRÊT
fini, en attente du prochain train. Tous les écrans du profil joués sur la candidate du train 30 (CSS 3 tailles, visibilité,
gestes non couverts par les parcours) ; 5 fautes : 2 routées, 2 doublons notés, 1 signalée à M2.hotfix-team-css.
Au prochain INFO « TRAIN n en prod » : merge de la tête, rejouer les 3 bancs rouges + les 2 tournées, prouver P023-D1 AUS/AN.

## Rejeu au TRAIN 31 en prod (@05b3aff10f) — par le chef M2.chef-profils, 11:52Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `dispo-f-felder-16px-telefon.rouge.test.js` (vitest) : code 1, rouge ; Tests 7 skipped (7)
- `dispo-f-ziele-44px-tablet.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 skipped (3)

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:57Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `dispo-f-felder-16px-telefon.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 7 passed (7)
- `dispo-f-ziele-44px-tablet.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:37Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 2, bancs cassés : 0.
- `dispo-f-felder-16px-telefon.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 7 passed (7)
- `dispo-f-ziele-44px-tablet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:08Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 2, bancs cassés : 0.
- `dispo-f-felder-16px-telefon.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 7 passed (7)
- `dispo-f-ziele-44px-tablet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@50b269f5a7) — par le chef M2.chef-profils, 15:41Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 2, bancs cassés : 0.
- `dispo-f-felder-16px-telefon.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 7 passed (7)
- `dispo-f-ziele-44px-tablet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@dcf2597a06) — par le chef M2.chef-profils, 16:22Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 2, bancs cassés : 0.
- `dispo-f-felder-16px-telefon.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 7 passed (7)
- `dispo-f-ziele-44px-tablet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@ce9a01c266) — par le chef M2.chef-profils, 18:24Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 2, bancs cassés : 0.
- `dispo-f-felder-16px-telefon.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 7 passed (7)
- `dispo-f-ziele-44px-tablet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au TRAIN 32b EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:59Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 2, bancs cassés : 0.
- `dispo-f-felder-16px-telefon.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 7 passed (7)
- `dispo-f-ziele-44px-tablet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au TRAIN 32c EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:24Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 2, bancs cassés : 0.
- `dispo-f-felder-16px-telefon.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 7 passed (7)
- `dispo-f-ziele-44px-tablet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@5e8e53fdf1) — par le chef M2.chef-profils, 19:59Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 2, bancs cassés : 0.
- `dispo-f-felder-16px-telefon.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 7 passed (7)
- `dispo-f-ziele-44px-tablet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 32h EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@9a67ffc849) — par le chef M2.chef-profils, 21:07Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 2, bancs cassés : 0.
- `dispo-f-felder-16px-telefon.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 7 passed (7)
- `dispo-f-ziele-44px-tablet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@9a67ffc849) — par le chef M2.chef-profils, 21:11Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 2, bancs cassés : 0.
- `dispo-f-felder-16px-telefon.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 7 passed (7)
- `dispo-f-ziele-44px-tablet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 32i EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:35Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 2, bancs cassés : 0.
- `dispo-f-felder-16px-telefon.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 7 passed (7)
- `dispo-f-ziele-44px-tablet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@cb69b5f7e8) — par le chef M2.chef-profils, 22:24Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 2, bancs cassés : 0.
- `dispo-f-felder-16px-telefon.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 7 passed (7)
- `dispo-f-ziele-44px-tablet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@34e8932e3e) — par le chef M2.chef-profils, 22:49Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 2, bancs cassés : 0.
- `dispo-f-felder-16px-telefon.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 7 passed (7)
- `dispo-f-ziele-44px-tablet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 32p EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:10Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 2, bancs cassés : 0.
- `dispo-f-felder-16px-telefon.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 7 passed (7)
- `dispo-f-ziele-44px-tablet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 23:59Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 2, bancs cassés : 0.
- `dispo-f-felder-16px-telefon.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 7 passed (7)
- `dispo-f-ziele-44px-tablet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:15Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 2, bancs cassés : 0.
- `dispo-f-felder-16px-telefon.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 7 passed (7)
- `dispo-f-ziele-44px-tablet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
