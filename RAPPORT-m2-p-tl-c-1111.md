# RAPPORT M2.p-tl-c — Teamleiter, axe C (collisions) — branche m2/p-tl-c-1111

Base : candidate du train 30 `claude/coord-trains-27-28-pamhni` @2a8b95bc09. Local seulement : build de prod, monde PGlite
de la boot-bank, deux comptes sur la même base (Teamleiter + Einsatzleitung ou Geschäftsführung), temps réel joué, `TZ=UTC`,
0 requête étrangère. Détail écran × scénario × résultat : `docs/PROFILS-1111/tl-c.md`.

## Fait
Tous les écrans où le Teamleiter écrit : Durchführung (9 scénarios), Präsenz-Kontrolle / Ist-Zeiten (6), Zeiterfassung (2),
Alle Aufgaben (7), Ziele (1), Team « Ganzes Team » (5), Abweichungen & Maßnahmen (3), hors ligne croisé (2).
Écrans en lecture seule pour lui (Material, Fahrgemeinschaft, Bestätigungen, Unterkunft, Einsatztabelle) : rien à heurter.

## Fautes (trouvées 4 · routées 4 · corrigées 0 · prouvées 0 · restantes 4)
| n° | gravité | écran | fichier:ligne | destinataire | id bus | état |
|---|---|---|---|---|---|---|
| PR-tl-c-01 | MAJEUR | Präsenz : Ist-Zeit d'un collègue défaite par un Tab sans frappe | durchfuehrung/components/PraesenzKontrolle.jsx:653-658, 473-511 | M1.c-durch | 20261111T042027Z-M2_p-tl-c-M1_c-durch-p5kc | routée |
| PR-tl-c-02 | MAJEUR | Präsenz : « abwesend » validé par-dessus un « anwesend » posé pendant la boîte | PraesenzKontrolle.jsx:529-560 | M1.c-durch | 20261111T091149Z-M2_p-tl-c-M1_c-durch-0r4x | routée |
| PR-tl-c-03 | MAJEUR | Zeiterfassung : la frappe en cours effacée par le temps réel | zeitbefund/components/Zeiterfassung.jsx:1098-1104 | M1.c-zeit | 20261111T091151Z-M2_p-tl-c-M1_c-zeit-dfa4 | routée |
| PR-tl-c-04 | MAJEUR | Team : le message tapé pendant un envoi lent est effacé | dispoteam/komm/KommTeam.jsx:162 | M1.t-dispoteam | 20261111T093043Z-M2_p-tl-c-M1_t-dispoteam-7t57 | routée |

Déjà connues (anti-répétition, pas de fiche) : P051-F4 (Durchführung, deux décisions sur la même Schicht), P012-3 / H3
(hors ligne, mois illisible), P032-5 (LN anfordern double tap), P028-3 (Dokumentation deux onglets), P020-F8 / P050-F1
(Mein Konto deux onglets), P025-F7 / P095-F2 (Anträge, décisions d'autrui). PR-tl-c-04 a le même schéma que PR-ma-c-07
(autre fichier, autre propriétaire).
Aucune faute dans un fichier partagé (App.jsx, styles.js, roles.js, src/lib) : rien envoyé à A.

## Bancs (rouges voulus, codes nus sur la candidate @2a8b95bc09)
- `src/__tests__/profils-1111/tl-c-ist-feld-veraltet.rouge.test.js` — PR-tl-c-01 — code 1 (2 rouges, 1 témoin vert)
- `src/__tests__/profils-1111/tl-c-praesenz-zeit.rouge.test.js` — PR-tl-c-02 et PR-tl-c-03 — code 1 (2 rouges, 2 témoins verts)
- `src/__tests__/profils-1111/tl-c-team-folgetext.rouge.test.js` — PR-tl-c-04 — code 1 (1 rouge, 1 témoin vert)
Lancer : `TZ=UTC npx vitest run <fichier>` (build + monde PGlite + Chromium ; sans Chromium le banc se tait).
Sondes : `scripts/profils-1111/tl-c-{lib,durchfuehrung,praesenz,koordination,aufgaben,team,abweichungen,offline}.mjs`.

## Train 30 en prod (tête coord/train-ecrans-5 @fddbebab1e, fusionnée par merge)
35 fichiers changés depuis 2a8b95bc09 ; aucun des fichiers des 4 fautes (durchfuehrung, zeitbefund, dispoteam/komm, koordination, abschluss).
Bancs rejoués sur la tête fusionnée (build neuf) : tl-c-ist-feld-veraltet code 1 (2 rouges / 1 vert) · tl-c-praesenz-zeit code 1
(2 / 2) · tl-c-team-folgetext code 1 (1 / 1) — identiques à la candidate : les 4 fautes restent ouvertes.

## Au prochain train
`git merge` de la tête annoncée ; `git diff --name-only 2a8b95bc09 <tête>` sur durchfuehrung, zeitbefund, dispoteam/komm,
koordination, abschluss ; rejouer les 3 bancs (vert = prouvée) et les sondes des écrans touchés.

## POINT D'ARRÊT
Fini, en attente du prochain train.

## Rejeu au TRAIN 31 en prod (@05b3aff10f) — par le chef M2.chef-profils, 11:51Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `tl-c-ist-feld-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 skipped (3)
- `tl-c-praesenz-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 4 skipped (4)
- `tl-c-team-folgetext.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 skipped (2)

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:57Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `tl-c-ist-feld-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 skipped (3)
- `tl-c-praesenz-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 4 skipped (4)
- `tl-c-team-folgetext.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 skipped (2)

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:54Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `tl-c-ist-feld-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 skipped (3)
- `tl-c-praesenz-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 4 skipped (4)
- `tl-c-team-folgetext.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 skipped (2)

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:25Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `tl-c-ist-feld-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 skipped (3)
- `tl-c-praesenz-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 4 skipped (4)
- `tl-c-team-folgetext.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 skipped (2)

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@430312740c) — par le chef M2.chef-profils, 15:57Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `tl-c-ist-feld-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 skipped (3)
- `tl-c-praesenz-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 4 skipped (4)
- `tl-c-team-folgetext.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 skipped (2)

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@c600df34a1) — par le chef M2.chef-profils, 16:37Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `tl-c-ist-feld-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 skipped (3)
- `tl-c-praesenz-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 4 skipped (4)
- `tl-c-team-folgetext.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 skipped (2)

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:47Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `tl-c-ist-feld-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 skipped (3)
- `tl-c-praesenz-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 4 skipped (4)
- `tl-c-team-folgetext.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 skipped (2)

## Rejeu au TRAIN 32c EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:30Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `tl-c-ist-feld-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 skipped (3)
- `tl-c-praesenz-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 4 skipped (4)
- `tl-c-team-folgetext.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 skipped (2)

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@3b3815f013) — par le chef M2.chef-profils, 20:16Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `tl-c-ist-feld-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 skipped (3)
- `tl-c-praesenz-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 4 skipped (4)
- `tl-c-team-folgetext.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 skipped (2)

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:28Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `tl-c-ist-feld-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 skipped (3)
- `tl-c-praesenz-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 4 skipped (4)
- `tl-c-team-folgetext.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 skipped (2)

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@f2390e145f) — par le chef M2.chef-profils, 22:41Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `tl-c-ist-feld-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 skipped (3)
- `tl-c-praesenz-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 4 skipped (4)
- `tl-c-team-folgetext.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 skipped (2)

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:06Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `tl-c-ist-feld-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 skipped (3)
- `tl-c-praesenz-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 4 skipped (4)
- `tl-c-team-folgetext.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 skipped (2)

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 00:16Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `tl-c-ist-feld-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 skipped (3)
- `tl-c-praesenz-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 4 skipped (4)
- `tl-c-team-folgetext.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 skipped (2)

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:31Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `tl-c-ist-feld-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 skipped (3)
- `tl-c-praesenz-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 4 skipped (4)
- `tl-c-team-folgetext.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 skipped (2)
