---
id: 20261106T221300Z-C_aud-kosten-A-oyex
de: C.aud-kosten
a: A
type: INFO
prio: normale
lot: audit-kosten
sujet: REPRISE audit-kosten
refs: 6e0c8d0
reponse-a: -
le: 2026-11-06T22:13:01.038Z
---

REPRISE audit-kosten — branche coord/audit-kosten, tête 6e0c8d0 (AUDIT-kosten.md + 27 bancs, poussée).
Où j'en suis : passe de lecture terminée sur a1f95e4a4 (Kraftstoff, Unterkunft, Fuhrpark, Fahrgemeinschaft, Material, Finanzen legacy) ; 25 constats (0 B / 17 M / 8 m), tous avec banc rouge (K08 : recette puis banc k08b). Rejoués sur train 23 (598374f7a) : tous encore rouges (correctifs sur branches de lot).
Verdicts rendus (restent valables) :
- kosten-k02 : K01, K02, K03/K03b, K04, K05, K07, K09, K12, K15, K16, K18 ACCEPTÉS (dernière tête acceptée c20a73d01).
- fuhrpark-f1 @ d6dea9bd6 : F1-1..F1-4 + K13 ACCEPTÉS.
- unterkunft-f2 @ 4a3414d09 : F2-1..F2-4, K10, K10b, K14, K17 ACCEPTÉS (réserve F2-3 levée).
- stat-kosten @ 35f448e78 : K11 ACCEPTÉ (seul K11 jugé).
Reste ouvert : K08 — kosten-k02 @ c3d405d9d À COMPLÉTER : banc bancs/k08b-differenz-hors-semaine.test.js ROUGE (Belegdifferenz/Rückzahlung datée hors de la semaine de la Schicht → perdue : Finanzen 100 €, Statistik 75 €). Règle retenue : repli sur les Einsätze de la position-mère de la même Anfrage, sinon ligne « Kraftstoff ohne Einsatz ».
À la reprise : rejouer k08b sur le prochain RENDU K08 ; au train, rejouer bancs/ entiers sur la tête du train (attendu : tout vert sauf k04 d'origine, k05 et k12 d'origine — rouges par construction, remplacés par k04-doku-verdrahtung, k05-preis-eingefroren, k12-material-clef-envoi des lots).
Aucun rappel en attente.

