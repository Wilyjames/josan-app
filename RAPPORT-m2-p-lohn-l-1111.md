# RAPPORT m2/p-lohn-l-1111 — profil LOHN / BÜRO, axe L (lenteur mesurée)

Fenêtre M2.p-lohn-l (reprise par M2.p-ma-l le 11.11 ~09:40Z, sur ordre de M2.chef-profils-a) · base : candidate du train 30 @2a8b95bc09 ;
train 30 en prod @b8f4157fed fusionné (merge 2539081d1).

## Fait
- Banc local des sondes (`scripts/profils-1111/lohn-l-*.mjs`) : build de prod, monde de banc, 0 requête hors 127.0.0.1.
- Tableau AVANT : masque, connexion, 23 écrans (lohn) et 26 écrans (verwaltung), 3 tailles, 5 passages — `docs/PROFILS-1111/lohn-l.md`.
- Profil CPU de l'ouverture de Lohn sur un mois plein inventé : deux doubles calculs prouvés (bancs `.rouge`).
- Sonde serveur jouée (`lohn-l-serveur.mjs`) : lohn 95 / verwaltung 108 lectures distinctes ; aucune table sans index utilisable
  (rejeu `enable_seqscan = off`), pas de `select *`, pas de lecture sans limite > 100 Ko ; 2 RPC > 100 ms → `mesures/lohn-l-serveur.json`.

## Pires lenteurs (téléphone 390, CPU ×4, médiane)
1. Lohn (automatisch) : froid 1 669 ms (pire 1 753), tâche longue 421 ms, 1 219 ms de script ; chaud 827 ms (pire 1 001).
2. connexion → menu : 2 628 ms (pire 3 023), 28 requêtes, 2 doublons.
3. Anträge 856 ms, Datencenter 849 ms, Stundenlöhne 740 ms, Kommunikation 735 ms (25 requêtes) à froid.

## Fautes (trouvées 3 · routées 3 · corrigées 0 · prouvées 0)
| n° | gravité | quoi | destinataire | id bus | état |
|---|---|---|---|---|---|
| PR-lohn-l-01 | MAJEUR | `src/lib/woche.js:971` allEinsaetze redéplie tout le plan à chaque appel (8× par ouverture, 285 weekEinsaetze) | A.l-woche | 20261111T094128Z-M2_p-ma-l-A_l-woche-wmly | routée |
| PR-lohn-l-02 | MAJEUR | `src/modules/lohn/azkAuszahlungMonat.js:219-234` AZK-Entscheid quadratique (1 067 comparaisons de noms par Einsatz) | M1.c-lohn1 | 20261111T094130Z-M2_p-ma-l-M1_c-lohn1-9pki | routée |
| PR-lohn-l-03 | mineur | serveur : `dokumente_offene_pflicht_zaehlen` bâtit toute la liste pour un compte (81–111 ms) ; `plan_wochen_lesen` 189 ms | M2.chef-serveur | 20261111T094408Z-M2_p-ma-l-M2_chef-serveur-xpp5 | routée |
Doublons vérifiés sur le bus avant envoi : aucun.

## Bancs (codes nus)
- `npx vitest run src/__tests__/profils-1111/lohn-l-01-alleinsaetze-doppelt.rouge.test.js src/__tests__/profils-1111/lohn-l-02-azk-uebersicht-quadratisch.rouge.test.js` → 1 (4 rouges voulus, 3 témoins verts), sur l'arbre fusionné train 30
- `TZ=UTC node scripts/profils-1111/lohn-l-serveur.mjs --neu-bauen` → 0

## Non fait
- `lohn-l-lohn.mjs` (Lohn geste par geste, 5 passages) : relevé non rejoué dans cette reprise (économie) ; les chiffres de Lohn viennent du tableau d'écrans et du profil CPU.
- Jeu gonflé (avenant 2) : pas fait pour Lohn ; le banc lohn-l porte déjà un mois plein inventé (60 personnes, 25 semaines).

## POINT D'ARRÊT
« avant » fait, en attente du prochain train. Au train n : `git merge` de la tête, rejouer les deux vitest `.rouge`, `lohn-l-ecrans.mjs`, `lohn-l-serveur.mjs`
(et `lohn-l-lohn.mjs`), chiffres « après » dans `docs/PROFILS-1111/lohn-l.md` (`lohn-l-tableau.mjs --avant`).

## Rejeu au TRAIN 31 en prod (@05b3aff10f) — par le chef M2.chef-profils, 11:53Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `lohn-l-01-alleinsaetze-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)
- `lohn-l-02-azk-uebersicht-quadratisch.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:59Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `lohn-l-01-alleinsaetze-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)
- `lohn-l-02-azk-uebersicht-quadratisch.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:54Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `lohn-l-01-alleinsaetze-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)
- `lohn-l-02-azk-uebersicht-quadratisch.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:25Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `lohn-l-01-alleinsaetze-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)
- `lohn-l-02-azk-uebersicht-quadratisch.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@430312740c) — par le chef M2.chef-profils, 15:58Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `lohn-l-01-alleinsaetze-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)
- `lohn-l-02-azk-uebersicht-quadratisch.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@c600df34a1) — par le chef M2.chef-profils, 16:38Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `lohn-l-01-alleinsaetze-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)
- `lohn-l-02-azk-uebersicht-quadratisch.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:48Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `lohn-l-01-alleinsaetze-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)
- `lohn-l-02-azk-uebersicht-quadratisch.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au TRAIN 32c EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:30Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `lohn-l-01-alleinsaetze-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)
- `lohn-l-02-azk-uebersicht-quadratisch.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@3b3815f013) — par le chef M2.chef-profils, 20:17Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `lohn-l-01-alleinsaetze-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)
- `lohn-l-02-azk-uebersicht-quadratisch.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:28Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `lohn-l-01-alleinsaetze-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)
- `lohn-l-02-azk-uebersicht-quadratisch.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@f2390e145f) — par le chef M2.chef-profils, 22:42Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `lohn-l-01-alleinsaetze-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)
- `lohn-l-02-azk-uebersicht-quadratisch.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:06Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `lohn-l-01-alleinsaetze-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)
- `lohn-l-02-azk-uebersicht-quadratisch.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 00:16Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `lohn-l-01-alleinsaetze-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)
- `lohn-l-02-azk-uebersicht-quadratisch.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:32Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `lohn-l-01-alleinsaetze-doppelt.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)
- `lohn-l-02-azk-uebersicht-quadratisch.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
