# RAPPORT M2.p-ma-c — Mitarbeiter · collisions (n°43 enrichi, axe C)

Branche `m2/p-ma-c-1111` depuis `claude/coord-trains-27-28-pamhni` @2a8b95bc09. Aucun fichier de l'app touché.

## Fait (passage 1 sur la candidate du train 30)
- Banc commun multi-contextes `scripts/profils-1111/ma-c-_banc.mjs` (MA 360×740, second appareil, second onglet, Einsatzleitung,
  temps réel relayé, retards / coupures / réponses perdues, comptage en base).
- Joués : Plan (Bestätigen, Ablehnen, Kann nicht, Notfall), Ist-Zeit, LN, Urlaub, Team (Dispo, Baustelle, Abteilung, Alle),
  file hors ligne × 2 onglets. Détail : `docs/PROFILS-1111/ma-c.md`.

## Fautes (7 trouvées, 7 routées, 0 corrigée, 0 prouvée)
| n° | gravité | fichier:ligne | destinataire | id message | état |
|---|---|---|---|---|---|
| PR-ma-c-01 | BLOQUANT | src/lib/echtzeitAbgleich.js:295 (+ App.jsx:1748, storage.js:664) | A ; relais A.l-revue-a, A.l-storage | 20261111T040953Z-M2_p-ma-c-A-funs ; relais 20261111T091447Z-M2_p-ma-c-A_l-revue-a-zu3d, 20261111T091450Z-M2_p-ma-c-A_l-storage-fm74 | routée — **pas d'accusé de A à 09:10Z** |
| PR-ma-c-02 | MAJEUR | maTeamB1/DispoFaden.jsx:50-52 | M1.t-mateam | 20261111T041052Z-M2_p-ma-c-M1_t-mateam-uvf2 | routée, pas d'accusé |
| PR-ma-c-03 | MAJEUR | maDesign2/plan/planGesten.js standortSenden | M1.c-ma2 | 20261111T091301Z-M2_p-ma-c-M1_c-ma2-1pll | routée |
| PR-ma-c-04 | MAJEUR | maDesign2/plan/planGesten.js kannNicht + standortSenden | M1.c-ma2 | 20261111T091358Z-M2_p-ma-c-M1_c-ma2-cz65 | routée |
| PR-ma-c-05 | MAJEUR | src/legacy/App.jsx upLn ≈20516-20531 | A.u-app2 | 20261111T091431Z-M2_p-ma-c-A_u-app2-obmb | routée |
| PR-ma-c-06 | MAJEUR | maTeamB1/DispoFaden.jsx:31, maTeamB2/MaTeamUnterSchirm.jsx:44 | M1.t-mateam | 20261111T091433Z-M2_p-ma-c-M1_t-mateam-xqra | routée |
| PR-ma-c-07 | MAJEUR | maTeamB2/MaTeamUnterSchirm.jsx:78 et :113 | M1.t-mateam | 20261111T091445Z-M2_p-ma-c-M1_t-mateam-81zy | routée |
Déjà connues, revues ici sans nouveau n° : P002-4 (« digital erfasst ✓ » refusé, encore là), P001 (double tap Bestätigen : une écriture, encore vrai).

## Bancs (liste + codes nus)
- `npx vitest run src/__tests__/profils-1111/ --maxWorkers=2` → 1 (7 fichiers ma-c-*.rouge, 11 rouges voulus, 7 garde-fous verts)
- `npx eslint src/__tests__/profils-1111/ scripts/profils-1111/` → 0
- `node scripts/profils-1111/ma-c-chat-dispo-liest.mjs --paare 3` → 1 (ROT 6 envoyés, 4 en base) ; `--dispo-spaet 3000` → 0

## Train 30 en prod @b8f4157fed (merge 09:21Z, jamais rebase)
- `git diff --name-only 2a8b95bc09 b8f4157fed` : 30 fichiers, dont 7 de l'app hors données/migration. Aucun ne touche les fichiers des 7 fautes
  (echtzeitAbgleich.js, storage.js, App.jsx, planGesten.js, DispoFaden.jsx, MaTeamUnterSchirm.jsx).
- Bancs rejoués sur la tête fusionnée : vitest profils-1111 → 1 (7 fichiers rouges, 11 rouges voulus, 6 garde-fous verts) ; eslint → 0.
  Les 7 fautes restent ouvertes ; aucune n'est « fondue » dans le train 30.
- Écrans Mitarbeiter touchés par le train : MaFuerDich (anforderungen), FahrgemeinschaftBereich. Je ne les ai pas rejoués en collision dans ce tour.

## POINT D'ARRÊT
Passage 1 fini sur la candidate du train 30 : tous les écrans qui écrivent joués, 7 fautes routées.
**Fini, en attente du prochain train** (merge de la tête, rejouer les écrans touchés, rejouer les bancs .rouge des fautes « fondues »).

## Rejeu au TRAIN 31 en prod (@05b3aff10f) — par le chef M2.chef-profils, 11:50Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 6, verts : 1, bancs cassés : 0.
- `ma-c-dispofaden-urteil.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `ma-c-echtzeit-fremd-im-echofenster.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `ma-c-gruppe-tippen-waehrend-senden.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `ma-c-ln-zweite-datei-im-flug.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `ma-c-meldung-glocke-ohne-nachricht.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `ma-c-notfall-standort-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `ma-c-team-entwurf-reiterwechsel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:56Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 6, verts : 1, bancs cassés : 0.
- `ma-c-dispofaden-urteil.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `ma-c-echtzeit-fremd-im-echofenster.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `ma-c-gruppe-tippen-waehrend-senden.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `ma-c-ln-zweite-datei-im-flug.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `ma-c-meldung-glocke-ohne-nachricht.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `ma-c-notfall-standort-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `ma-c-team-entwurf-reiterwechsel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:52Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 3, bancs cassés : 0.
- `ma-c-dispofaden-urteil.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `ma-c-echtzeit-fremd-im-echofenster.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `ma-c-gruppe-tippen-waehrend-senden.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-ln-zweite-datei-im-flug.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-meldung-glocke-ohne-nachricht.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `ma-c-notfall-standort-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `ma-c-team-entwurf-reiterwechsel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:23Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 3, bancs cassés : 0.
- `ma-c-dispofaden-urteil.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `ma-c-echtzeit-fremd-im-echofenster.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `ma-c-gruppe-tippen-waehrend-senden.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-ln-zweite-datei-im-flug.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-meldung-glocke-ohne-nachricht.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `ma-c-notfall-standort-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `ma-c-team-entwurf-reiterwechsel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@430312740c) — par le chef M2.chef-profils, 15:56Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 3, bancs cassés : 0.
- `ma-c-dispofaden-urteil.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `ma-c-echtzeit-fremd-im-echofenster.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `ma-c-gruppe-tippen-waehrend-senden.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-ln-zweite-datei-im-flug.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-meldung-glocke-ohne-nachricht.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `ma-c-notfall-standort-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `ma-c-team-entwurf-reiterwechsel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@c600df34a1) — par le chef M2.chef-profils, 16:36Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 3, bancs cassés : 0.
- `ma-c-dispofaden-urteil.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `ma-c-echtzeit-fremd-im-echofenster.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `ma-c-gruppe-tippen-waehrend-senden.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-ln-zweite-datei-im-flug.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-meldung-glocke-ohne-nachricht.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `ma-c-notfall-standort-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `ma-c-team-entwurf-reiterwechsel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:46Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 3, bancs cassés : 0.
- `ma-c-dispofaden-urteil.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `ma-c-echtzeit-fremd-im-echofenster.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `ma-c-gruppe-tippen-waehrend-senden.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-ln-zweite-datei-im-flug.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-meldung-glocke-ohne-nachricht.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `ma-c-notfall-standort-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `ma-c-team-entwurf-reiterwechsel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)

## Rejeu au TRAIN 32c EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:29Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 3, bancs cassés : 0.
- `ma-c-dispofaden-urteil.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `ma-c-echtzeit-fremd-im-echofenster.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `ma-c-gruppe-tippen-waehrend-senden.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-ln-zweite-datei-im-flug.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-meldung-glocke-ohne-nachricht.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `ma-c-notfall-standort-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `ma-c-team-entwurf-reiterwechsel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@3b3815f013) — par le chef M2.chef-profils, 20:15Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 3, bancs cassés : 0.
- `ma-c-dispofaden-urteil.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `ma-c-echtzeit-fremd-im-echofenster.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `ma-c-gruppe-tippen-waehrend-senden.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-ln-zweite-datei-im-flug.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-meldung-glocke-ohne-nachricht.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `ma-c-notfall-standort-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `ma-c-team-entwurf-reiterwechsel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:26Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 3, bancs cassés : 0.
- `ma-c-dispofaden-urteil.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `ma-c-echtzeit-fremd-im-echofenster.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `ma-c-gruppe-tippen-waehrend-senden.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-ln-zweite-datei-im-flug.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-meldung-glocke-ohne-nachricht.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `ma-c-notfall-standort-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `ma-c-team-entwurf-reiterwechsel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@f2390e145f) — par le chef M2.chef-profils, 22:40Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 3, bancs cassés : 0.
- `ma-c-dispofaden-urteil.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `ma-c-echtzeit-fremd-im-echofenster.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `ma-c-gruppe-tippen-waehrend-senden.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-ln-zweite-datei-im-flug.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-meldung-glocke-ohne-nachricht.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `ma-c-notfall-standort-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `ma-c-team-entwurf-reiterwechsel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a2556406b4) — par le chef M2.chef-profils, 23:05Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 3, bancs cassés : 0.
- `ma-c-dispofaden-urteil.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `ma-c-echtzeit-fremd-im-echofenster.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `ma-c-gruppe-tippen-waehrend-senden.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-ln-zweite-datei-im-flug.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-meldung-glocke-ohne-nachricht.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `ma-c-notfall-standort-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `ma-c-team-entwurf-reiterwechsel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)

## Rejeu au EXPRESS 32p EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:26Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 3, bancs cassés : 0.
- `ma-c-dispofaden-urteil.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `ma-c-echtzeit-fremd-im-echofenster.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `ma-c-gruppe-tippen-waehrend-senden.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-ln-zweite-datei-im-flug.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-meldung-glocke-ohne-nachricht.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `ma-c-notfall-standort-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `ma-c-team-entwurf-reiterwechsel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 00:14Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 3, bancs cassés : 0.
- `ma-c-dispofaden-urteil.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `ma-c-echtzeit-fremd-im-echofenster.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `ma-c-gruppe-tippen-waehrend-senden.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-ln-zweite-datei-im-flug.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-meldung-glocke-ohne-nachricht.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `ma-c-notfall-standort-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `ma-c-team-entwurf-reiterwechsel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:30Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 5, bancs cassés : 0.
- `ma-c-dispofaden-urteil.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `ma-c-echtzeit-fremd-im-echofenster.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `ma-c-gruppe-tippen-waehrend-senden.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-ln-zweite-datei-im-flug.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-meldung-glocke-ohne-nachricht.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `ma-c-notfall-standort-doppelt.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-c-team-entwurf-reiterwechsel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
