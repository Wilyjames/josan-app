# RAPPORT m2/v01-1111 — M2.v01, preuves des parcours 001–005 (tenu par le coordinateur M2)
Arbre prouvé : candidate du train 30, origin/claude/coord-trains-27-28-pamhni @2a8b95bc09. Aucun fichier de l'app modifié.
Fichiers : docs/PREUVES-1111/001.md … 005.md (tableaux), docs/PREUVES-1111/v01-rejouer.sh (rejeu).

## Compte (34 fautes dans les 5 rapports)
| parcours | fautes | dites corrigées | prouvées | pas dans ce train | ouvertes | rouvertes |
|---|---|---|---|---|---|---|
| 001 | 6 | 6 | 2 | 4 | 0 | 0 |
| 002 | 9 | 9 | 6 | 3 | 0 | 0 |
| 003 | 4 | 4 | 2 | 2 | 0 | 0 |
| 004 | 8 | 7 | 6 | 1 | 1 | 0 |
| 005 | 7 | 6 | 3 | 4 | 0 | 0 |
| total | 34 | 32 | 19 | 14 | 1 | 0 |
(P005-07, pas dite corrigée, est prouvée verte : comptée dans « prouvées ».)

## Ce qui ressort
- Aucune faute « CORRIGÉE » n'est fausse sur la candidate : chaque correction fondue a son banc vert. Les 14 rouges restants sont des corrections sur des branches PAS ENCORE fondues.
- Deux corrections sont sur une branche SANS WAGON (a/rev-lib-1111) : P001-4 (woche.js, .ics) et P001-5 (verlauf.js, journal hors ligne) → RENDU à A.chef-lib.
- P004-01 : la part serveur (migration 20261111307000, AUS) n'est que dans la tête WIP de a/corr-g3-divers-1111, pas dans son hash vert 17aab2113b → RENDU à M1.r25.
- Parts App.jsx / chat non jouées par les bancs : P002-9, P005-01 → à rejouer à l'écran au train du lot C.

## Bancs (codes nus)
- `bash docs/PREUVES-1111/v01-rejouer.sh <sortie.json>` → 1 (106 tests : 73 verts, 33 rouges ; détail par fichier dans les 5 tableaux).

## POINT D'ARRÊT
Fait : passage complet sur la candidate du train 30. Suite : à chaque INFO « TRAIN n en prod », merge de la nouvelle tête puis rejeu ; les 14 « pas dans ce train » passent à PROUVÉE ou ROUVERTE au train qui porte leur wagon (31 : rev-smart, rev-ln, lot G, corr-g3, rev-mateam, rev-dispoteam, fix-styles ; 32 : lot C).

## Rejeu au TRAIN 30 en prod (@b8f4157fed, 11.11 09:06Z)
- Fusion de origin/coord/train-ecrans-5 dans m2/v01-1111 (merge, sans rebase), puis `docs/PREUVES-1111/v01-rejouer.sh`.
- Résultat : 106 tests, 73 verts, 33 rouges, IDENTIQUE à la candidate 2a8b95bc09 (0 test n'a changé d'état).
- Le delta du train 30 (7e8b6d789f + b8f4157fed) ne touche aucune faute des parcours 001–005 : compte inchangé, verdicts inchangés.
- POINT D'ARRÊT : rejouer à l'express 30b puis au train 31 (wagons qui portent les fautes « pas dans ce train »).

## Rejeu au TRAIN 31 en prod (@40295b7045, manifeste @d39850566f) — 11.11 11:44Z

- Merge de origin/coord/train-ecrans-5 @d39850566f (merge-tree propre), puis `docs/PREUVES-1111/v01-rejouer.sh`, avec un BANK_TMP/TMPDIR neuf (règle anti-cache de v18).
- 109 tests (+3 : le banc vert p005-06-antrag-liste-langes-wort.test.js arrive avec le train) : **86 verts, 23 rouges** (train 30 : 73 / 33).
- **10 rouges → verts** grâce au train 31, toutes des fautes dites corrigées et maintenant PROUVÉES en prod :
  - 001 · Heute : la Schicht de nuit en cours reste « la » Schicht après minuit (1) ;
  - 003 · F4 : aucun numéro interne dans l'assistant Tank (1) ;
  - 003 · F1 : « Weiter » reste touchable après un refus, 1366×768 et 390×844, étapes ① et ② (4) ;
  - 004 · P004-01 : une Rückgabe de 5,5 pièces (Stk) est refusée (2) ;
  - 005 · P005-06 : la pastille de statut reste dans la carte (600 caractères sans espace, adresse web collée) (2).
- 0 vert → rouge.
- Les 23 rouges restants : fautes « pas dans ce train » ou ouvertes, inchangées.

POINT D'ARRÊT : rejouer au train 32 (train des migrations) ou au 31b.
