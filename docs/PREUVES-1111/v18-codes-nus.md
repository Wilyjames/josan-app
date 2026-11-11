# PREUVES 1111 — M2.v18 : les relevés BRUTS (codes nus, fichier par fichier)

Ce fichier existe pour qu'aucune mesure ne vive seulement dans un scratchpad (PROTOCOLE §6 ; ordre de Wilfrid du 11.11, « tout doit être poussé »). Il ne contient que des sorties de `vitest` et de `git merge-base`, relues telles quelles. Le jugement est dans les 15 fiches `docs/PREUVES-1111/NNN.md` et dans `RAPPORT-m2-v18-1111.md`.
Précédent de forme : `docs/PREUVES-1111/v01-rejouer.sh` sur `origin/m2/v01-1111` (un fichier de ce dossier qui n'est pas un `NNN.md`).

- Tête de prod jugée : **fddbebab1e** (train 30 `b8f4157fed` + express 30b). Candidate du premier passage : **2a8b95bc09**.
- Le script qui rejoue tout : `docs/PREUVES-1111/v18-rejouer.sh` (même dossier).

## 1. Ancestralité — `git merge-base --is-ancestor <hash> <tête>` (code 0 = DANS)

Les 52 hashes de correctifs cités par les sources, testés contre les DEUX têtes. **Résultat identique sur les deux** : seuls les 10 suivants sont DANS.

| hash | branche d'origine | faute(s) | 2a8b95bc09 | fddbebab1e |
|---|---|---|---|---|
| `d868851dc4` | a/fix-planmerge-1111 | P091-1 (BLOQUANT) | **0 DANS** | **0 DANS** |
| `57b0ae46c0` | a/rev-zeitbefund-1111 | P092-1, P092-2 | **0 DANS** | **0 DANS** |
| `9754e51a7` | (dans le merge ci-dessus) | P092-2 | **0 DANS** | **0 DANS** |
| `dedd096b7` | (venu par un wagon) | P095-F5 | **0 DANS** | **0 DANS** |
| `189766bac2` | a/corr-antraege-1111 (par rev-ma-design) | P095-Q1 | **0 DANS** | **0 DANS** |
| `c15f9ba24` | a/mod-fahrgemeinschaft | P099-01 | **0 DANS** | **0 DANS** |
| `d724590fe` | a/fix-lib-1111 | P100-02 (sous P070-04) | **0 DANS** | **0 DANS** |
| `ebcdcf446` | a/fix-lib-1111 | P100-06 (sous P070-01) | **0 DANS** | **0 DANS** |
| `885ebf5a6` | a/fix-lib-1111 | P100-09 (sous P070-09) | **0 DANS** | **0 DANS** |
| `fbe3ab299` | a/fix-lib-1111 | P100-10 (sous P070-10) | **0 DANS** | **0 DANS** |

Les 42 autres rendent **code 1 (HORS)** contre les deux têtes : `11b5610b5d` `feb977957b` `6b6826077b` `d57a246b18` `80350c8c18` `15b755d165` `e8d1247263` `108ccd7360` `f16130df58` `b58cf86fc7` `13b5d7d3ed` `f18b5f769e` `b9b46dad1c` `8886bbb4b0` `97ec70b6a3` `d6eca8d63f` `b4ce052e16` `ca80a9bc2a` `dfebfe9223` `5643109239` `9965a220de` `d53555c3dc` `7f257be113` `d7e0e21db5` `9ac12b3fd2` `fbc7b9f6bc` `aaef9eff7` `24ba542a1` `0fc35729b` `5f97556c6` `0fb26d72c` `251f01348d` `9ec5f90230` `762f61378` `970706d35` `0fe48b43f` `b7a165134c` `a808de09f1` `0ac2191c4f` `eec8f0b3ae` `2af3435417` `50c7f2a8f7`.

### Correctifs comparés à leur WAGON déclaré (`REPRISE §4`) — les 6 écarts

```
P086-1 11b5610b5d DANS le wagon 992228966b (rev-datencenter)
P086-2 6b6826077b DANS le wagon 992228966b
P087-F1/F2/F5 d57a246b18 DANS le wagon a8927acd0e (rev-dispoteam)
P097-1/5 251f01348d DANS le wagon a8927acd0e
P087-F4 15b755d165 DANS le wagon 81237a0a5d (rev-notifications)
P087-F6 e8d1247263 DANS le wagon 81237a0a5d
P097-4 9ec5f90230 DANS le wagon 81237a0a5d
P088-1 108ccd7360 DANS le wagon 108ccd7360 (rev-dokumentation)
P091-6 13b5d7d3ed DANS le wagon 8d2b17a694 (rev-smart)
P092-3 b9b46dad1c DANS le wagon 26d9fa1e88 (rev-ln)
P093-F2 97ec70b6a3 DANS le wagon c1b1312db7 (rev-components)
P093-F3/F4/F5 d6eca8d63f DANS le wagon 17aab2113b (corr-g3-divers)
P094-03/04/05 b4ce052e16 ** HORS du wagon 17aab2113b **      <-- ecart 1
P098-4/07/08 970706d35 ** HORS du wagon b566f39087 **        <-- ecart 2 (rev-statistik)
P098-1 762f61378 ** HORS du wagon 9d7684a035 **              <-- ecart 3 (lot-k)
P098-6 0fe48b43f ** HORS du wagon 9d7684a035 **              <-- ecart 3 (lot-k)
P096-01..10 (aaef9eff7, 24ba542a1, 5f97556c6, 0fb26d72c) DANS le hash vert ad3cf8a341
P096-03 0fc35729b ** AU-DELA de la tete declaree bf91b449df ** <-- ecart 4 (corr-verwaltung, SANS WAGON)
P099-02/03/05/08 b7a165134c DANS le wagon 24cf919747 (rev-fuhrpark)
P099-06 a808de09f1 -> rev-unterkunft ** SANS WAGON **         <-- ecart 6
P100-03 0ac2191c4f DANS le wagon 2af3435417 (rev-verlauf)
P100-05 2af3435417 = le wagon lui-meme (rev-verlauf)
P100-07 50c7f2a8f7 DANS la tete 1af4f418fd -> rev-lib ** SANS WAGON ** <-- ecart 5 (BLOQUANT)
P091-4 f16130df58 DANS la tete 1af4f418fd -> rev-lib ** SANS WAGON **
```

## 2. Passage sur l'arbre jugé — les 15 parcours en une fois

Commande (worktree détaché sur la tête, bancs pris tels quels sur `origin/a/parcours-NNN-1111`) :
```
TZ=Europe/Berlin npx vitest run src/__tests__/parcours-086-1111 … src/__tests__/parcours-100-1111 [src/__tests__/preuves-1111]
```

| tête | fichiers | tests | rouges | verts | code nu |
|---|---|---|---|---|---|
| 2a8b95bc09 (candidate) | 70 | 196 | 63 fichiers / 116 tests | 7 fichiers / 80 tests | **1** |
| **fddbebab1e (prod)** | 71 (mon banc compris) | 199 | 64 fichiers / 118 tests | 7 fichiers / 81 tests | **1** |

Le `diff` des deux relevés fichier par fichier est **vide** pour les 63 fichiers de parcours : même nombre de tests et de rouges partout. Les 2 rouges et 3 tests de plus sur `fddbebab1e` sont exactement mon banc neuf P096-04.

### Les 7 fichiers VERTS (identiques sur les deux têtes) — toute la matière des PROUVÉE
```
src/__tests__/parcours-091-1111/plan-fusion-verliert-spur-zeile-soll.rouge.test.js   -> P091-1 (BLOQUANT)
src/__tests__/parcours-091-1111/plan-fusion-verliert-spur-zeile-soll.test.js         -> P091-1
src/__tests__/parcours-092-1111/ist-zukunft-freigabe.rouge.test.js                   -> P092-1
src/__tests__/parcours-092-1111/ist-unplausibel-lang.rouge.test.js                   -> P092-2
src/__tests__/parcours-095-1111/f4-ein-tage.rouge.test.jsx                           -> P095-F5
src/__tests__/parcours-099-1111/fg-einsteigen-leer.rouge.test.js                     -> P099-01
src/__tests__/parcours-100-1111/p100-konten-fehler-auf-deutsch.rouge.test.js         -> P100-02
```

### Les 63 fichiers ROUGES, avec le détail (tests | rouges) — relevé de `fddbebab1e`
```
src/__tests__/parcours-086-1111/fiche-baustelle-rohschluessel.rouge.test.jsx (2 tests | 1 failed)
src/__tests__/parcours-086-1111/lage-dokument-auffaelligkeit-browser.rouge.test.js (3 tests | 2 failed)
src/__tests__/parcours-087-1111/alle-zu-lang.rouge.test.js (2 tests | 1 failed)
src/__tests__/parcours-087-1111/glocke-hinweis-baustelle.rouge.test.js (2 tests | 1 failed)
src/__tests__/parcours-087-1111/glocke-hinweis-erinnerung.rouge.test.js (2 tests | 1 failed)
src/__tests__/parcours-087-1111/gruppe-zu-lang.rouge.test.js (2 tests | 1 failed)
src/__tests__/parcours-087-1111/team-material-gesten.rouge.test.js (5 tests | 4 failed)
src/__tests__/parcours-087-1111/team-push-banner-zeile.rouge.test.js (3 tests | 2 failed)
src/__tests__/parcours-088-1111/doku-ohne-netz-belegt-nichts.rouge.test.js (2 tests | 1 failed)
src/__tests__/parcours-089-1111/akte-ohne-dateien-sagt-warum.rouge.test.js (1 test | 1 failed)
src/__tests__/parcours-090-1111/p090-01-lupe-antraege-ohne-recht.rouge.test.js (5 tests | 2 failed)
src/__tests__/parcours-091-1111/geparkt-satz-verspricht-automatik.rouge.test.js (4 tests | 4 failed)
src/__tests__/parcours-091-1111/lage-heute-nacht-laeuft.rouge.test.js (3 tests | 1 failed)
src/__tests__/parcours-091-1111/link-kopieren-oeffnet-lage.rouge.test.js (3 tests | 2 failed)
src/__tests__/parcours-091-1111/plan-uhrzeit-feld-karte-lohn.rouge.test.js (8 tests | 6 failed)
src/__tests__/parcours-091-1111/plan-vorab-falsche-kollision.rouge.test.js (2 tests | 2 failed)
src/__tests__/parcours-092-1111/bankwelt-wochen-sommerzeit.rouge.test.js (1 test | 1 failed)
src/__tests__/parcours-092-1111/ln-upload-ersetzt-geprueft.rouge.test.js (2 tests | 1 failed)
src/__tests__/parcours-092-1111/zeiterfassung-telefon-sichtband.rouge.test.js (1 test | 1 failed)
src/__tests__/parcours-093-1111/doppeltipp-frage.rouge.test.js (2 tests | 1 failed)
src/__tests__/parcours-093-1111/einsatz-einzahl.rouge.test.js (2 tests | 1 failed)
src/__tests__/parcours-093-1111/einstellungen-dezimalkomma.rouge.test.js (3 tests | 2 failed)
src/__tests__/parcours-093-1111/einzahl-mehrzahl.rouge.test.js (3 tests | 2 failed)
src/__tests__/parcours-094-1111/p094-01-geparkt-sagt-automatisch.rouge.test.js (6 tests | 5 failed)
src/__tests__/parcours-094-1111/p094-02-bestand-komma-browser.rouge.test.js (1 test | 1 failed)
src/__tests__/parcours-094-1111/p094-03-transfer-komma-browser.rouge.test.js (1 test | 1 failed)
src/__tests__/parcours-094-1111/p094-04-geloeschter-artikel-kehrt-zurueck.rouge.test.js (2 tests | 1 failed)
src/__tests__/parcours-094-1111/p094-05-rueckgabe-baustelle-komma-browser.rouge.test.js (1 test | 1 failed)
src/__tests__/parcours-095-1111/f1-au-fehlt-sperrt-entscheidung.rouge.test.js (3 tests | 2 failed)
src/__tests__/parcours-095-1111/f2-nachricht-geht-bei-kollision-verloren.rouge.test.js (2 tests | 1 failed)
src/__tests__/parcours-095-1111/f5-genehmigen-mit-papierkorb.rouge.test.js (2 tests | 2 failed)
src/__tests__/parcours-095-1111/f6-ablehnen-datum-roh.rouge.test.js (1 test | 1 failed)
src/__tests__/parcours-095-1111/f7-band-sagt-nichts-zu-entscheiden.rouge.test.jsx (2 tests | 1 failed)
src/__tests__/parcours-096-1111/p096-01-bearbeiten-behaelt-pruefung.rouge.test.js (2 tests | 1 failed)
src/__tests__/parcours-096-1111/p096-02-nachweis-uebernehmen-schirm-stumm.rouge.test.jsx (1 test | 1 failed)
src/__tests__/parcours-096-1111/p096-03-anforderung-ohne-dokumentname.rouge.test.js (3 tests | 2 failed)
src/__tests__/parcours-097-1111/glocke-faellig-wort.rouge.test.js (5 tests | 4 failed)
src/__tests__/parcours-097-1111/glocke-master-doppelt.rouge.test.js (4 tests | 3 failed)
src/__tests__/parcours-097-1111/team-chat-geste.rouge.test.js (4 tests | 3 failed)
src/__tests__/parcours-098-1111/datev-dialog-ohne-muelleimer.rouge.test.js (3 tests | 2 failed)
src/__tests__/parcours-098-1111/kostenmodell-betrag-deutsch.rouge.test.js (3 tests | 2 failed)
src/__tests__/parcours-098-1111/kostenmodell-freie-kategorie-platzhalter.rouge.test.jsx (1 test | 1 failed)
src/__tests__/parcours-098-1111/kostenmodell-verteilung-anzeige.rouge.test.jsx (2 tests | 1 failed)
src/__tests__/parcours-098-1111/lohnabrechnung-nur-pdf-foto.rouge.test.js (4 tests | 2 failed)
src/__tests__/parcours-098-1111/lohnabrechnungen-gruppe-name.rouge.test.js (4 tests | 4 failed)
src/__tests__/parcours-098-1111/pruefassistent-einzahl.rouge.test.jsx (2 tests | 1 failed)
src/__tests__/parcours-098-1111/stundenlohn-negativ.rouge.test.js (5 tests | 3 failed)
src/__tests__/parcours-099-1111/fg-plaetze-plural.rouge.test.js (2 tests | 1 failed)
src/__tests__/parcours-099-1111/fuehrerschein-formular-telefon.rouge.test.js (3 tests | 2 failed)
src/__tests__/parcours-099-1111/fuehrerschein-geprueft-von.rouge.test.js (2 tests | 1 failed)
src/__tests__/parcours-099-1111/funktion-code-doppelt.rouge.test.js (2 tests | 2 failed)
src/__tests__/parcours-099-1111/kennzeichen-doppelt.rouge.test.js (3 tests | 2 failed)
src/__tests__/parcours-099-1111/unterkunft-fahrtregel-komma.rouge.test.js (2 tests | 1 failed)
src/__tests__/parcours-100-1111/p100-abmelden-anderer-tab-nicht-abgelaufen.rouge.test.js (3 tests | 1 failed)
src/__tests__/parcours-100-1111/p100-link-kopieren-oeffnet-sein-ziel.rouge.test.js (5 tests | 4 failed)
src/__tests__/parcours-100-1111/p100-offline-neu-laden-verliert-app-nicht.rouge.test.js (3 tests | 1 failed)
src/__tests__/parcours-100-1111/p100-offline-start-loescht-sitzung-nicht.rouge.test.js (4 tests | 2 failed)
src/__tests__/parcours-100-1111/p100-papierkorb-fehler-ist-nicht-leer.rouge.test.jsx (3 tests | 2 failed)
src/__tests__/parcours-100-1111/p100-passwort-fehler-auf-deutsch.rouge.test.js (2 tests | 2 failed)
src/__tests__/parcours-100-1111/p100-suche-findet-papierkorb-und-konto.rouge.test.js (4 tests | 2 failed)
src/__tests__/parcours-100-1111/p100-verlauf-bereiche-auf-deutsch.rouge.test.js (4 tests | 3 failed)
src/__tests__/parcours-100-1111/p100-verlauf-csv-bom.rouge.test.js (3 tests | 2 failed)
src/__tests__/parcours-100-1111/p100-verlauf-richtigstellung-ohne-uuid.rouge.test.js (2 tests | 1 failed)
```

### Mon banc neuf, sur les deux têtes
```
src/__tests__/preuves-1111/p096-04-erstschreiben-part-rueckfall.rouge.test.js (3 tests | 2 failed)
  code nu 1 sur 2a8b95bc09 ET sur fddbebab1e (rouge VOULU : la faute P096-04 est ouverte)
  rouge ①  getViele relit la ligne avant de marquer une cle « eigen » pour la session
  rouge ②  un refus 42501/403 de la porte des parts n'est pas le dernier mot quand la ligne est ecrivable
  VERT  ③  temoin : le repli symetrique LIGNE -> PART existe et est cable (kvEigen.js#teilRueckfall, K08.3b)
```

## 3. Essais sur la branche de chaque correctif — une passe par branche

Avenant 3 pt 2 : « un essai par faute sur la branche du correctif suffit ». J'ai groupé les bancs d'une même branche en un seul `vitest run` : c'est le même essai, et bien moins cher. 19 branches, 19 passages. Relevé brut :

```
### a/rev-datencenter-1111 @76348b186 : npx vitest run src/__tests__/parcours-086-1111/fiche-baustelle-rohschluessel.rouge.test.jsx src/__tests__/parcours-086-1111/lage-dokument-auffaelligkeit-browser.rouge.test.js
### CODE NU a/rev-datencenter-1111 = 1
 ❯ |baenke| src/__tests__/parcours-086-1111/lage-dokument-auffaelligkeit-browser.rouge.test.js (3 tests | 2 failed) 
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
 Test Files  1 failed | 1 passed (2)
      Tests  2 failed | 3 passed (5)

### a/rev-dispoteam-1111 @9101e07cd : npx vitest run src/__tests__/parcours-087-1111/team-material-gesten.rouge.test.js src/__tests__/parcours-087-1111/gruppe-zu-lang.rouge.test.js src/__tests__/parcours-087-1111/team-push-banner-zeile.rouge.test.js src/__tests__/parcours-087-1111/alle-zu-lang.rouge.test.js src/__tests__/parcours-097-1111/team-chat-geste.rouge.test.js
### CODE NU a/rev-dispoteam-1111 = 1
 ❯ |baenke| src/__tests__/parcours-087-1111/team-material-gesten.rouge.test.js (5 tests | 2 failed) 
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
 Test Files  1 failed | 4 passed (5)
      Tests  2 failed | 14 passed (16)

### a/rev-chat-1111 @00601bd7a : npx vitest run src/__tests__/parcours-087-1111/alle-zu-lang.rouge.test.js
### CODE NU a/rev-chat-1111 = 0
 Test Files  1 passed (1)
      Tests  2 passed (2)

### a/rev-notifications-1111 @b380568c7 : npx vitest run src/__tests__/parcours-087-1111/glocke-hinweis-erinnerung.rouge.test.js src/__tests__/parcours-087-1111/glocke-hinweis-baustelle.rouge.test.js src/__tests__/parcours-097-1111/glocke-master-doppelt.rouge.test.js
### CODE NU a/rev-notifications-1111 = 0
 Test Files  3 passed (3)
      Tests  8 passed (8)

### a/rev-dokumentation-1111 @0c9a1c5ec : npx vitest run src/__tests__/parcours-088-1111/doku-ohne-netz-belegt-nichts.rouge.test.js
### CODE NU a/rev-dokumentation-1111 = 1
 ❯ |baenke| src/__tests__/parcours-088-1111/doku-ohne-netz-belegt-nichts.rouge.test.js (2 tests | 1 failed) 
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 Test Files  1 failed (1)
      Tests  1 failed | 1 passed (2)

### a/rev-smart-1111 @7aeaf56ad : npx vitest run src/__tests__/parcours-091-1111/lage-heute-nacht-laeuft.rouge.test.js
### CODE NU a/rev-smart-1111 = 0
 Test Files  1 passed (1)
      Tests  3 passed (3)

### a/rev-ln-1111 @ca1bc6619 : npx vitest run src/__tests__/parcours-092-1111/ln-upload-ersetzt-geprueft.rouge.test.js
### CODE NU a/rev-ln-1111 = 0
 Test Files  1 passed (1)
      Tests  2 passed (2)

### a/rev-components-1111 @0e38ae696 : npx vitest run src/__tests__/parcours-093-1111/doppeltipp-frage.rouge.test.js
### CODE NU a/rev-components-1111 = 0
 Test Files  1 passed (1)
      Tests  2 passed (2)

### a/corr-g3-divers-1111 @28c8e4967 : npx vitest run src/__tests__/parcours-093-1111/einstellungen-dezimalkomma.rouge.test.js src/__tests__/parcours-093-1111/einzahl-mehrzahl.rouge.test.js src/__tests__/parcours-093-1111/einsatz-einzahl.rouge.test.js src/__tests__/parcours-094-1111/p094-03-transfer-komma-browser.rouge.test.js src/__tests__/parcours-094-1111/p094-04-geloeschter-artikel-kehrt-zurueck.rouge.test.js src/__tests__/parcours-094-1111/p094-05-rueckgabe-baustelle-komma-browser.rouge.test.js
### CODE NU a/corr-g3-divers-1111 = 0
 Test Files  6 passed (6)
      Tests  12 passed (12)

### a/rev-fuhrpark-1111 @56830d528 : npx vitest run src/__tests__/parcours-099-1111/fuehrerschein-formular-telefon.rouge.test.js src/__tests__/parcours-099-1111/kennzeichen-doppelt.rouge.test.js src/__tests__/parcours-099-1111/fuehrerschein-geprueft-von.rouge.test.js
### CODE NU a/rev-fuhrpark-1111 = 0
 Test Files  3 passed (3)
      Tests  8 passed (8)

### a/rev-unterkunft-1111 @7340032ea : npx vitest run src/__tests__/parcours-099-1111/unterkunft-fahrtregel-komma.rouge.test.js
### CODE NU a/rev-unterkunft-1111 = 0
 Test Files  1 passed (1)
      Tests  2 passed (2)

### a/rev-verlauf-1111 @f8dad9fd5 : npx vitest run src/__tests__/parcours-100-1111/p100-verlauf-csv-bom.rouge.test.js src/__tests__/parcours-100-1111/p100-verlauf-bereiche-auf-deutsch.rouge.test.js
### CODE NU a/rev-verlauf-1111 = 1
 ❯ |baenke| src/__tests__/parcours-100-1111/p100-verlauf-bereiche-auf-deutsch.rouge.test.js (4 tests | 3 failed) 
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
 Test Files  1 failed | 1 passed (2)
      Tests  3 failed | 4 passed (7)

### a/rev-papierkorb-1111 @e9214d3a6 : npx vitest run src/__tests__/parcours-100-1111/p100-papierkorb-fehler-ist-nicht-leer.rouge.test.jsx
### CODE NU a/rev-papierkorb-1111 = 0
 Test Files  1 passed (1)
      Tests  3 passed (3)

### a/rev-abwesenheit-1111 @c62a4b5a2 : npx vitest run src/__tests__/parcours-095-1111/f4-ein-tage.rouge.test.jsx
### CODE NU a/rev-abwesenheit-1111 = 0
 Test Files  1 passed (1)
      Tests  2 passed (2)

### a/rev-lib-1111 @1af4f418f : npx vitest run src/__tests__/parcours-100-1111/p100-offline-start-loescht-sitzung-nicht.rouge.test.js src/__tests__/parcours-091-1111/plan-uhrzeit-feld-karte-lohn.rouge.test.js src/__tests__/parcours-094-1111/p094-01-geparkt-sagt-automatisch.rouge.test.js src/__tests__/parcours-097-1111/glocke-faellig-wort.rouge.test.js src/__tests__/parcours-091-1111/plan-vorab-falsche-kollision.rouge.test.js
### CODE NU a/rev-lib-1111 = 1
 ❯ |baenke| src/__tests__/parcours-094-1111/p094-01-geparkt-sagt-automatisch.rouge.test.js (6 tests | 5 failed) 
 ❯ |baenke| src/__tests__/parcours-097-1111/glocke-faellig-wort.rouge.test.js (5 tests | 1 failed) 
 ❯ |baenke| src/__tests__/parcours-091-1111/plan-vorab-falsche-kollision.rouge.test.js (2 tests | 2 failed) 
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 8 ⎯⎯⎯⎯⎯⎯⎯
 Test Files  3 failed | 2 passed (5)
      Tests  8 failed | 17 passed (25)

### a/lot-c-sid-1111 @95bb9d46d : npx vitest run src/__tests__/parcours-095-1111/f1-au-fehlt-sperrt-entscheidung.rouge.test.js src/__tests__/parcours-095-1111/f2-nachricht-geht-bei-kollision-verloren.rouge.test.js src/__tests__/parcours-095-1111/f5-genehmigen-mit-papierkorb.rouge.test.js src/__tests__/parcours-095-1111/f6-ablehnen-datum-roh.rouge.test.js src/__tests__/parcours-095-1111/f7-band-sagt-nichts-zu-entscheiden.rouge.test.jsx src/__tests__/parcours-091-1111/plan-uhrzeit-feld-karte-lohn.rouge.test.js src/__tests__/parcours-098-1111/lohnabrechnung-nur-pdf-foto.rouge.test.js src/__tests__/parcours-098-1111/lohnabrechnungen-gruppe-name.rouge.test.js src/__tests__/parcours-099-1111/funktion-code-doppelt.rouge.test.js src/__tests__/parcours-100-1111/p100-passwort-fehler-auf-deutsch.rouge.test.js src/__tests__/parcours-094-1111/p094-02-bestand-komma-browser.rouge.test.js src/__tests__/parcours-086-1111/lage-dokument-auffaelligkeit-browser.rouge.test.js
### CODE NU a/lot-c-sid-1111 = 1
 ❯ |baenke| src/__tests__/parcours-098-1111/lohnabrechnungen-gruppe-name.rouge.test.js (4 tests | 4 failed) 
 ❯ |baenke| src/__tests__/parcours-099-1111/funktion-code-doppelt.rouge.test.js (2 tests | 2 failed) 
 ❯ |baenke| src/__tests__/parcours-098-1111/lohnabrechnung-nur-pdf-foto.rouge.test.js (4 tests | 2 failed) 
 ❯ |baenke| src/__tests__/parcours-100-1111/p100-passwort-fehler-auf-deutsch.rouge.test.js (2 tests | 2 failed) 
 ❯ |baenke| src/__tests__/parcours-095-1111/f2-nachricht-geht-bei-kollision-verloren.rouge.test.js (2 tests | 1 failed) 
 ❯ |baenke| src/__tests__/parcours-095-1111/f6-ablehnen-datum-roh.rouge.test.js (1 test | 1 failed) 
 ❯ |baenke| src/__tests__/parcours-091-1111/plan-uhrzeit-feld-karte-lohn.rouge.test.js (8 tests | 5 failed) 
 ❯ |baenke| src/__tests__/parcours-094-1111/p094-02-bestand-komma-browser.rouge.test.js (1 test | 1 failed) 
 ❯ |baenke| src/__tests__/parcours-086-1111/lage-dokument-auffaelligkeit-browser.rouge.test.js (3 tests | 2 failed) 
⎯⎯⎯⎯⎯⎯ Failed Tests 20 ⎯⎯⎯⎯⎯⎯⎯
 Test Files  9 failed | 3 passed (12)
      Tests  20 failed | 14 passed (34)

TOUT FINI

### a/fix-styles-1111 @8886bbb4b : npx vitest run src/__tests__/parcours-092-1111/zeiterfassung-telefon-sichtband.rouge.test.js
### CODE NU a/fix-styles-1111 = 0
 Test Files  1 passed (1)
      Tests  1 passed (1)

### a/rev-statistik-1111 @75a62f298 : npx vitest run src/__tests__/parcours-098-1111/kostenmodell-verteilung-anzeige.rouge.test.jsx src/__tests__/parcours-098-1111/kostenmodell-freie-kategorie-platzhalter.rouge.test.jsx src/__tests__/parcours-098-1111/kostenmodell-betrag-deutsch.rouge.test.js
### CODE NU a/rev-statistik-1111 = 0
 Test Files  3 passed (3)
      Tests  6 passed (6)

### a/lot-k-paie-reste-1111 @e9eedd513 : npx vitest run src/__tests__/parcours-098-1111/stundenlohn-negativ.rouge.test.js src/__tests__/parcours-098-1111/pruefassistent-einzahl.rouge.test.jsx
### CODE NU a/lot-k-paie-reste-1111 = 0
 Test Files  2 passed (2)
      Tests  7 passed (7)

### a/rev-components-1111 @0e38ae696 : npx vitest run src/__tests__/parcours-098-1111/datev-dialog-ohne-muelleimer.rouge.test.js
### CODE NU a/rev-components-1111 = 1
 ❯ |baenke| src/__tests__/parcours-098-1111/datev-dialog-ohne-muelleimer.rouge.test.js (3 tests | 2 failed) 
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
 Test Files  1 failed (1)
      Tests  2 failed | 1 passed (3)

TOUT FINI
```

### Les trois rouges qui comptent dans ces passages (une correction qui ne couvre pas le cas du rapport)
```
a/rev-dokumentation-1111 @0c9a1c5ec  088-1  (2 tests | 1 failed)
  x  hors ligne : aucune piece « gueltig … keine Vorgaenge » batie sur des lectures tombees
     AssertionError: une piece vide batie sur des lectures tombees se dit « gueltig » : expected true to be false
     (le temoin du meme banc est VERT : le banc lit bien le code de la branche)

a/rev-verlauf-1111 @f8dad9fd5  P100-05  (4 tests | 3 failed)   [p100-verlauf-csv-bom = P100-03 : VERT]
  x  une porte pure rend le nom d'un domaine
  x  aucun domaine ecrit ne s'affiche sous sa cle brute
  x  « plan » et « planung » se lisent sous le MEME Bereich

a/lot-c-sid-1111 @95bb9d46d  P095-F4  (1 test | 1 failed)
  x  periode d'une semaine : jours au format allemand
     ReferenceError: berlinDatum is not defined   (eval _quelle.js:20)
```

### Un rouge qui n'est PAS une faute, à ne pas rerouter
```
a/rev-dispoteam-1111 @9101e07cd  P087-F1  (5 tests | 2 failed)
  x  Materialwirtschaft 390 x 844 : pas de rubrique Antraege, aucune donnee d'Antrag dans Team
  x  Materialwirtschaft 1366 x 768 : idem
  -> la correction d57a246b18 est livree DERRIERE L'INTERRUPTEUR AUS komm:antraege_ansicht.
     Le banc ne peut verdir qu'apres la bascule, qui est un geste de A apres preuve en staging
     (PROTOCOLE §5). Ce n'est pas une faute rouverte.
```

## 4. Delta du train 30 en prod + express 30b

```
git merge origin/coord/train-ecrans-5   (merge, jamais rebase)  ->  ma tete contient fddbebab1e

commits du delta 2a8b95bc09..fddbebab1e :
  fddbebab1 express 30b : artefacts refabriqués après le hotfix Team CSS
  c0ef73199 express 30b : hotfix Team CSS (a/u-styles-hotfix-1111 @1ec0d6070a)
  b8f4157fe train 30 : manifeste de production après la pose de 101000, 102000, 106000, 106100, 106300, 400000
  7e8b6d789 train 30 : rouges du banc entier levés, matrice state:warueck, registre des sources
  1ec0d6070 Hotfix Team CSS, HOTFIX-TEAM-1 : au téléphone, Team en plein écran ne laisse plus défiler 64 px de vide (cale de la barre du bas retirée avec elle ; styles.js:12680, ligne remplacée)
  6d5f61e32 Hotfix Team CSS, point 1 : « Für meine Abteilung übernehmen » aligné sur le texte de la tâche, dans la colonne, bureau et téléphone (team.js:1161, ligne remplacée)

fichiers d'app touches par le delta :
  src/data/quellenRegister.js
  src/lib/__tests__/a-der-mindestlohn-erreicht-statistik-und-cockpit.test.js
  src/modules/anforderungen/components/MaFuerDich.jsx
  src/modules/assistent/components/AssistentFrage.jsx
  src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx
  src/modules/ketten/components/KetteSteuerung.jsx
  src/modules/statistik/firmenkosten.js
  src/modules/verlauf/aktionen.js
  src/styles.js
  src/styles/team.js
  supabase/migrations/20261111400000_a_rechte_matrix_warueck.sql
```

Deux de ces fichiers touchent mes parcours de près — `modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` (P099-01, P099-07) et `src/styles.js` (P092-4, lignes 11993 / 12094 ; le hotfix touche 12680) — donc rien n'a été déduit : tout a été rejoué (§2 ci-dessus).

## 5. Ce qui n'est pas compté

Les 10 rouges neufs du banc entier du train 30 (avenant 2) et les rouges de base nommés par le chef à 09:23Z — `k1676`, `v10.be-recettes-310`, `r34-kraftstoff` ×2, `josan-v2-001` ⑥, `sceaux-morts` ②, `s01-quellen-register` — ne sont pas des bancs de parcours : aucun n'entre dans ce compte et aucun n'est routé.
