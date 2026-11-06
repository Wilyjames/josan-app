# Preuve A.rel-paie : paie-reelle @ 473e11bdc (constat sur les fiches réelles), relecture du 06.11.2026

Verdict : ACCEPTÉ (constat ; aucun code de paie changé depuis 78ac6c3a5, ACCEPTÉ par C.aud-lohn).
- Delta 78ac6c3a5..473e11bdc : PAIE-REELLE-CONSTAT.md, TABLEAU, banc paie-reelle-faelle-a. Aucune source.
- paie-reelle-faelle-a + paie-reelle/ : EXIT=0 (18/18), TZ=Europe/Berlin.
- Données : une seule personne, fictive (« Testperson Fiktiv »), et des comptages seulement. Aucun nom, identifiant ni montant réel.
- Le banc décrit le régime en vigueur (LN depuis le 01.09) : c'est un témoin, pas une correction. Il n'y a donc pas de rouge sur la base à attendre.
- L-M5 / ÜZ du mois : comme C.aud-lohn, à ACTER AU WORTLAUT par A (n°154 sinon contredit).

## Contre-relecture : paie-reelle-t23 @ 2c2507697 (sur ccb09a89f, qui contient le train 23) — ACCEPTÉ
- range-diff a1f95e4a4..473e11bdc contre ccb09a89f..2c2507697 : 15 commits « = » sur 16. Le 14e (porte DATEV, App.jsx) ne change
  que la ligne de CONTEXTE 530 (l'import `faul` de VertragsWochenstunden, venu du train 23) ; la ligne du lot (531, datevGrundlageCsv) est identique.
- App.jsx : 22520 lignes. Les 17 fichiers .test.js du delta : EXIT=0 (80/80).
- Fusion 2c2507697 × stat-kosten d50e2d1fc : merge sans conflit, App.jsx 22520 ;
  lohn/__tests__/audit + paie-reelle* : EXIT=0 (18 fichiers, 55/55).
  m7 (audit-lohn-statistik-mindest-ohne-sd) : vert sur la fusion (2/2), vert aussi sur paie-reelle seule (repli G.sd).
