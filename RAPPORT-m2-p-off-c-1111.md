# RAPPORT M2.p-off-c — passage 1 (hors ligne + PWA, tous profils, axe COLLISIONS)

Branche m2/p-off-c-1111. Base : candidate du train 30 @2a8b95bc09. Local seulement.

## Fait
- Outil local : build de prod + double Supabase PGlite, plusieurs utilisateurs (contextes) et onglets (pages), compte des écritures, porte réseau (`abbruch`, `nach_abbruch`, retenue). scripts/profils-1111/off-c-boot.mjs, off-c-build.mjs, off-c-gestes.mjs.
- 9 scénarios joués en navigateur, 5 par lecture. Détail : docs/PROFILS-1111/off-c.md.

## Fautes
- PR-off-c-01 (haute) — storage.js:1029 + OfflineLeiste.jsx:295 : saisie hors ligne garée « konto_rueckkehr » au retour du compte, aucune sortie sur l'écran Mitarbeiter (0 écriture pour 1 saisie). → A.l-storage, msg 20261111T041746Z-M2_p-off-c-A_l-storage-a6ff ; double 20261111T041756Z-M2_p-off-c-M2_chef-profils-b-5t1e. Bancs : src/__tests__/profils-1111/off-c-01-retour-compte-file-sans-sortie.rouge.test.js ; node scripts/profils-1111/off-c-01-retour-compte.rouge.mjs.
- PR-off-c-02 (normale) — Kraftstoff-Anfrage datée par l'horloge du téléphone, le serveur ne date pas. → M2.chef-serveur, msg 20261111T041759Z-M2_p-off-c-M2_chef-serveur-y1ge ; double 20261111T041802Z-M2_p-off-c-M2_chef-profils-b-kfg1. Banc : node scripts/profils-1111/off-c-02-horloge-fausse.rouge.mjs.

## Vert (pas de faute)
Double clic, réponse coupée puis rejeu, deux onglets qui rejouent, `online` répété, F5 au milieu du rejeu, ligne changée par un autre pendant la coupure : toujours 1 demande pour 1 saisie, file vide, changement de l'autre gardé. Sonde : node scripts/profils-1111/off-c-03-collisions.mjs (code 0 aujourd'hui ; garde-fou de non-régression).

## Connus, non re-signalés
P100-06 = P070-01 (Neu laden hors ligne), S060-2 (horloge en retard et filet), PR-verw-c-09 (rejeu et unicité), PR-off-l-01 (rejeu N²) : les écritures en trop vues ici (2 à 9 par saisie, journal compris) en relèvent.

## Reste (passage 2)
- Ancien onglet + nouveau service worker avec deux builds différents (non joué).
- Rejouer 01, 02, 03 dès le train qui porte a/l-horsligne-1111 et a/l-supakv-1111 (vert = prouvée corrigée).

POINT D'ARRÊT : passage 1 fini, attend le train suivant.

## Rejeu au TRAIN 31 en prod (@05b3aff10f) — par le chef M2.chef-profils, 11:50Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-c-01-retour-compte-file-sans-sortie.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `off-c-01-retour-compte.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {
- `off-c-02-horloge-fausse.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:55Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-c-01-retour-compte-file-sans-sortie.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `off-c-01-retour-compte.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {
- `off-c-02-horloge-fausse.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:52Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `off-c-01-retour-compte-file-sans-sortie.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `off-c-01-retour-compte.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {
- `off-c-02-horloge-fausse.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {

## Rejeu au EXPRESS 31h en prod (@50b269f5a7) — par le chef M2.chef-profils, 15:29Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-c-01-retour-compte-file-sans-sortie.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `off-c-01-retour-compte.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {
- `off-c-02-horloge-fausse.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {
