# Preuve A.rel-paie : kosten-k02 @ ac04a0267 (K08 / K08b), relecture du 06.11.2026

Verdict : À REPRENDRE (1 Majeur, correction d'une ligne).

## Bancs (TZ=Europe/Berlin, codes bruts)
- Tête ac04a0267 : k08-finanzen-kraftstoff, k08b-differenz-hors-semaine, k08b-ohne-einsatz → EXIT=0 (7/7).
- Base c3d405d9d (finanzenKraftstoff.js et App.jsx d'avant K08b) : bancs k08b → EXIT=1 (4 rouges). Rouge sur la base, vert sur la tête.
- rel-paie/rel-k08b-periode.test.js (ce commit) sur la tête : EXIT=1, « octobre: expected 50 to be +0 ».

## Majeur K08b-P : le repli « tous les Einsätze du chantier » change la période
Position payée le 20.11 sur BS-A ; BS-A n'a d'Einsatz qu'en octobre ; pas de position-mère.
`kraftstoffJeEinsatz` la pose sur les Einsätze d'octobre : carte Finanzen octobre +50 €, novembre 0 €,
alors que la Statistik met 50 € en novembre. Le critère du verdict de C (yt0d : « total carte = Statistik »)
ne tient plus pour chaque période. Ce repli va AU-DELÀ de la décision de C (mère, sinon ligne « ohne Einsatz »).

Correction : retirer `if (buchen(p, alle)) continue;` (finanzenKraftstoff.js, 2e passe).
Mutant appliqué : les 8 bancs (les 7 de B + le mien) sont VERTS. La position tombe alors dans « Kraftstoff ohne Einsatz »,
dans sa période.

## Le reste, jugé bon
- Repli sur la position-mère (même quelleId), ligne OHNE_EINSATZ dans les 4 tables, filtre `imZeitraum`.
- App.jsx 584/17182/17183 : remplacements purs, 22520 lignes.
- Mineur (non bloquant) : le repli sur la mère peut lui aussi changer la période, par exemple une Prüfung en novembre
  pour une avance d'octobre. C l'a décidé ainsi : je l'accepte.

## Contre-relecture : be5af704e (base train 23 dcccbfb32) — ACCEPTÉ
- La ligne « if (buchen(p, alle)) continue; » est retirée ; mon banc rel-k08b-periode est repris.
- audit-kosten + rel-paie : EXIT=0 (18 fichiers, 37/37). App.jsx : 22520 lignes ; diff -U0 contre dcccbfb32 = les mêmes 8 lignes accordées qu'à ac04a0267.
- Rebase 888cfc950 : les fichiers du lot sont identiques à ac04a0267 ; seul App.jsx a bougé, sous l'effet du train 23.
