# RAPPORT M2.v09 — preuves des parcours 041–045 (poste n°33–42, chef M2.chef-preuves)

Branche `m2/v09-1111`, partie de `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30) = **arbre fondu jugé**.
Aucun fichier de l'app touché. Écrit : ce rapport, `docs/PREUVES-1111/041.md` … `045.md`, et les bancs copiés sans changement dans `src/__tests__/preuves-1111/`.

## Fait (passage train 30, 11.11 ~03:50–04:10Z, hors 23:00Z–00:00Z)
- Lu : CONSIGNE-PREUVES-1111, PROTOCOLE, AGENTS-1111, les 5 rapports de parcours, groupe-6.md, JOURNAL-ARRET, REPRISE, DECISIONS.
- Dressé la liste des 20 fautes ; cherché chaque correctif (`git log --all --grep`, `git merge-base --is-ancestor <hash> 2a8b95bc09`).
- Rejoué chaque banc SEUL sur l'arbre fondu, puis sur la branche qui porte le correctif (worktrees détachés) : `a/corr-verwaltung-1111` @d629466273, `a/l-supakv-1111` @31d2471302, `a/lot-c-sid-1111` @37ceba7d0e.
- Aucune faute ROUVERTE → aucun RENDU « FAUTE … » envoyé.

## Compte par parcours

| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 041 | 7 | 1 | 0 | 0 | 1 | 0 | 6 | 0 |
| 042 | 5 | 5 | 1 | 0 | 4 | 0 | 0 | 0 |
| 043 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 0 |
| 044 | 4 | 4 | 0 | 0 | 4 | 0 | 0 | 0 |
| 045 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 0 |
| **total** | **20** | **10** | **1** | **0** | **9** | **0** | **10** | **0** |

- PROUVÉE : P042-2 (= P002-1, d70da21af5, dans le train).
- PAS DANS CE TRAIN (correctif vert sur sa branche, à rejouer au train qui le porte) :
  - `a/corr-verwaltung-1111` : P042-1 (a3c1eb4941), P042-3 (a6a60dfd11), P042-4 (542a5023e3), P042-5 (ed06d6fd21), P044-2 (f234849a8a), P044-3 (4e97c46df3), P044-4 (7fe214879b) ;
  - `a/l-supakv-1111` : P044-1 (31d2471302) ;
  - `a/lot-c-sid-1111` / `a/u-app1-1111` : 041-V7 = P011-1 (76939c4b0e).
- Ouvertes (non routées à l'arrêt, elles sont aux routeurs de M1 — pas routées une 2e fois) : 041 V1–V6, P043-1, P043-2, P045-1, P045-2.

## Bancs joués (chaque fichier seul, `TZ=Europe/Berlin npx vitest run <fichier>`) — codes nus

| banc (`src/__tests__/preuves-1111/`, sauf mention) | arbre fondu @2a8b95bc09 | branche du correctif |
|---|---|---|
| p042-1-akte-alte-schreibweise.rouge.test.js | 1 | corr-verwaltung @d629466273 : 0 |
| p042-2-controlling-zaehlt-procuration.rouge.test.js | **0** | corr-verwaltung : 1 (d70da21af5 n'y est pas encore ; vient avec la fusion du train) |
| p042-3-kpi-vertreten-abgelehnt.rouge.test.jsx | 1 | corr-verwaltung : 0 |
| p042-4-zeile-tag-baustelle.rouge.test.js | 1 | corr-verwaltung : 0 |
| p042-5-rueckmeldung-kanal.rouge.test.jsx | 1 | corr-verwaltung : 0 |
| p044-eigen-unveraendert-ist-kein-erfolg.rouge.test.js | 1 | l-supakv @31d2471302 : 0 (corr-verwaltung : 1, normal) |
| p044-psa-bestand-geht-verloren.rouge.test.js | 1 | corr-verwaltung : 0 |
| p041-verwaltung-wochenuebersicht.rouge.test.js (navigateur local, `PARCOURS_DIST=<build factice>`) | 1 (①②③ rouges) | lot-c @37ceba7d0e : 1 pour le fichier, ② (V7) VERT, ①③ rouges (V1, V2 ouvertes) |
| `src/__tests__/corr-verwaltung-1111/dokumente-schirm-browser.test.js -t "P044-4"` (banc du correctif) | absent de l'arbre fondu | corr-verwaltung : 0 |
| témoins des fautes ouvertes, joués sans être gardés : 041 bestaetigungen-akte-tag-kanal | 1 | corr-verwaltung : 1 (③ = V6 vert par P042-5 ; ①② rouges) |
| 041 postfach-oeffnet-alte-woche | 1 | — |
| 043 kfzkosten-unterzeile-verspricht-tank | 1 | — |
| 045 verwaltung-urlaubskonto-erstschreiben-pglite | 1 | l-supakv : 1 (③ encore rouge) |

`npx eslint src/__tests__/preuves-1111/` → 0. Aides copiées avec les bancs (nom seul changé) : `p041-app-im-browser.mjs`, `p042-welt.js`.

## Tranché sans Wilfrid (PROTOCOLE §5)
- 041-V7 comptée « dite corrigée » : le rapport 041 la donne lui-même pour P011-1, que le rapport du Lot C dit CORRIGÉE 76939c4b0e ; le banc ② de 041 le confirme sur le Lot C.
- 041-V6 comptée « ouverte » : aucune source ne la dit corrigée, même si P042-5 (même ligne) verdit son banc sur corr-verwaltung. Rien d'inventé ; à rejouer au train qui porte ed06d6fd21.
- P044-4 : pas de banc neuf. Le correctif porte déjà son banc navigateur ; la consigne dit « rien de refait ». Verdict au train qui le porte.
- Bancs des fautes ouvertes : joués comme témoins, non copiés sur la branche (la consigne ne demande la copie que pour les dites corrigées).

## POINT D'ARRÊT
Passage train 30 fini (5 parcours jugés sur @2a8b95bc09), attend le train suivant.
Au prochain INFO « TRAIN n en prod @<tête> » : `git merge <tête>` (jamais rebase), puis rejouer seulement :
1. les 9 « PAS DANS CE TRAIN » si leur hash est ancêtre de la nouvelle tête (bancs déjà sur la branche ; pour P044-4 le banc du correctif arrive avec lui ; pour V7 il faut un build factice + `PARCOURS_DIST`) ;
2. P042-2 si `src/modules/bestaetigung/repository.js`, `src/lib/woche.js`, `src/lib/format.js` ou `src/lib/storage.js` ont changé ;
3. 041-V6 (banc `bestaetigungen-akte-tag-kanal` ③ sur a/parcours-041-1111) quand ed06d6fd21 est fondu.

## AVENANT 1 (reçu 04:03Z) — appliqué
- Plus de ligne `Co-Authored-By` ni de nom de modèle dans mes commits (le commit 7bc8882709, déjà poussé, en porte une : il n'est pas réécrit).
- Wagons des 9 « PAS DANS CE TRAIN » (REPRISE §4, annuaires) : `a/corr-verwaltung-1111` = **PAS DE WAGON** (tenue par M1.r29a) → signalé par le bus, INFO `20261111T040322Z-M2_v09-M1_r29a-c4ns` (7 corrections prouvées sur @d629466273, RENDU wagon demandé) ; `a/l-supakv-1111` = branche vivante de A.l-supakv (P044-1 à son poste, tête = train 30 + 1 commit) → rien à signaler ; `a/lot-c-sid-1111` / `a/u-app1-1111` = Lot C, prévu au train 32 (A.t32) → rien à signaler.
- Compte envoyé au chef : INFO `20261111T040212Z-M2_v09-M2_chef-preuves-8s30`.
- Train 30b annoncé : à sa tête, `git merge` puis rejouer selon le POINT D'ARRÊT.
