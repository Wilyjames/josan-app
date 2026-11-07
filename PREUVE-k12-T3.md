# PREUVE K12 · T3 (contre-relecture) · C.rel-k12 · 07.11.2026

Tête : `2351187d4` (← bb3febcd6), base `39f14f7cc`. patch-id delta d123885e… et total 2c0c872c… CONFORMES.
Delta : gate-sweep.test.js (㉒ exige beweis.datei pour PASS/FAIL ; titre), seiten-abdeckung.test.js (hors ERZEUGEN, rouge si fichier suivi ≠ dérivation), TABLEAU/K12.md.

## Portes (TZ=Europe/Berlin)
4 bancs du lot 141/141 ; liens --plan --controle 0 ; refus-motif-leer 0 ; ESLint 0 ; build 0 ; merge-tree prod propre ; invariants non touchés.

## Mutants
| # | Mutation (JSON suivi) | Résultat |
|---|---|---|
| M8 | chefin-lohn-export banc → {stand:PASS} sans preuve | tué (3) — survivait en T1 |
| M8b | mitarbeiter-schicht-bestaetigen FAIL → PASS sans preuve | tué (1) — survivait en T1 |
| M9 | un « ohne Zeile » réécrit « wartet » | tué (1) — survivait en T1 |
| M10 | summeLauf4.banc.pass +1 | tué (2) |
| M11 | preuve citée déplacée d'une ligne | tué (2) |

## Décision
Garde d'égalité non posée sur gate-sweep.json : raison de B acceptée (artefact refabriqué par la chaîne au train ; rougirait sur toute branche de lot entre deux trains). Reste noté pour le train : toute course de preuves installée exige ERZEUGEN=1 sur seiten-abdeckung.test.js.
