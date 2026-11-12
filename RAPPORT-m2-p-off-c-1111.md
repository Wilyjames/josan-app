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

## CORRECTION du chef M2.chef-profils, 15:37Z — PR-off-c-01 n'est PAS verte ; fait neuf PR-off-c-03
La sonde `off-c-01-retour-compte.rouge.mjs` (TMPDIR/BANK_TMP neuf /tmp/bk-* à chaque passage) **bascule d'une passe à l'autre** :
| passage | tête | ergebnis | ecrituresSousLAutreCompte | demandesAuServeurApresRetour | file |
|---|---|---|---|---|---|
| 31g (14:5xZ, pilote) | f59d789c19 | VERT | — | 1 | {} |
| 31g (rejoué) | f59d789c19 | VERT | **1** | 1 | {} |
| 31h | f59d789c19 + 5f5420910f | ROUGE | 0 | 0 | fuelreq, notifv2, eventlog garés « konto_rueckkehr » |
| 31i (×2) | 2788771e1e | ROUGE | 0 | 0 | garés |
| 31i | f59d789c19 + 50b269f5a7 | VERT | **1** | 1 | {} |
Lecture : course. Soit la file reste garée au retour du Mitarbeiter, sans sortie (= PR-off-c-01, rouge), soit la file part pendant que l'AUTRE compte (master) est connecté : la Kraftstoff-Anfrage du Mitarbeiter est écrite sous la session de l'autre compte (ecrituresSousLAutreCompte = 1), et le banc la compte « verte » parce qu'elle est au serveur une fois. Les deux issues sont fautives.
→ Le vert annoncé au 31g est RETIRÉ. **PR-off-c-03 (fait neuf, haute)** : file hors ligne d'un compte vidée sous la session d'un autre compte après changement de compte sur le même appareil (storage.js, même chemin que PR-off-c-01). La sonde actuelle ne doit plus compter « vert » si ecrituresSousLAutreCompte > 0 (à durcir).

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@53678ab554) — par le chef M2.chef-profils, 15:55Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-c-01-retour-compte-file-sans-sortie.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `off-c-01-retour-compte.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {
- `off-c-02-horloge-fausse.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@c600df34a1) — par le chef M2.chef-profils, 16:35Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 0, bancs cassés : 0.
- `off-c-01-retour-compte-file-sans-sortie.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `off-c-01-retour-compte.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {
- `off-c-02-horloge-fausse.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:45Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `off-c-01-retour-compte-file-sans-sortie.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `off-c-01-retour-compte.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {
- `off-c-02-horloge-fausse.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {

## Rejeu au EXPRESS 31q + 37 EIN — contre-rejeu (vert surprenant) — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:52Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `off-c-01-retour-compte-file-sans-sortie.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `off-c-01-retour-compte.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {
- `off-c-02-horloge-fausse.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {

## Rejeu au EXPRESS 31q + 37 EIN — contre-rejeu (vert surprenant) — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:55Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `off-c-01-retour-compte-file-sans-sortie.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `off-c-01-retour-compte.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {
- `off-c-02-horloge-fausse.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {

## Rejeu au TRAIN 32c EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:28Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `off-c-01-retour-compte-file-sans-sortie.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `off-c-01-retour-compte.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {
- `off-c-02-horloge-fausse.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@3b3815f013) — par le chef M2.chef-profils, 20:14Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `off-c-01-retour-compte-file-sans-sortie.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `off-c-01-retour-compte.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {
- `off-c-02-horloge-fausse.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:26Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `off-c-01-retour-compte-file-sans-sortie.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `off-c-01-retour-compte.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {
- `off-c-02-horloge-fausse.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a8a8357607) — par le chef M2.chef-profils, 22:39Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `off-c-01-retour-compte-file-sans-sortie.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `off-c-01-retour-compte.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {
- `off-c-02-horloge-fausse.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a2556406b4) — par le chef M2.chef-profils, 23:04Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `off-c-01-retour-compte-file-sans-sortie.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `off-c-01-retour-compte.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {
- `off-c-02-horloge-fausse.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {

## Rejeu au EXPRESS 32p EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:26Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `off-c-01-retour-compte-file-sans-sortie.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `off-c-01-retour-compte.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {
- `off-c-02-horloge-fausse.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 00:14Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `off-c-01-retour-compte-file-sans-sortie.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `off-c-01-retour-compte.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {
- `off-c-02-horloge-fausse.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:29Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 2, bancs cassés : 0.
- `off-c-01-retour-compte-file-sans-sortie.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `off-c-01-retour-compte.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {
- `off-c-02-horloge-fausse.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {
