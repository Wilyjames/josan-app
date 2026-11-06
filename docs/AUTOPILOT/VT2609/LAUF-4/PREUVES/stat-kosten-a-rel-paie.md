# Preuve A.rel-paie : stat-kosten @ 8720754d6 (refus L-M7/L-M12 de C.aud-lohn, App.jsx:17014), relecture du 06.11.2026

Verdict : ACCEPTÉ.
- audit-lohn-rejeu-buildgeld-appelants + src/modules/lohn/__tests__/audit : tête EXIT=0 (13/13) ;
  banc du refus avec l'App.jsx de c3b3a3977 (avant la correction) : EXIT=1. Rouge sur la base, vert sur la tête.
- Mutants sur la ligne 17014 : sans `befund` → EXIT=1 ; sans `lohnZaehlt` → EXIT=1. Les 2 sont tués.
- 17014 est posée SUR celle de K08 (stK/fuE intacts) ; FinanzenView reçoit befund (prop, défaut null) ; useLohnPforte rend null tant que rien n'est lu (jamais de porte fermée par défaut).
- Retouche du banc (exclut les .test.js hors __tests__) : acceptée ; K08 les a d'ailleurs déplacés (07d2d4a6e).
- Condition de train : stat-kosten se fusionne APRÈS kosten-k02 CORRIGÉ. Sa fusion c3b3a3977 porte f0e46f4ed, dont le repli K08b est À REPRENDRE (voir coord/preuves-kosten-k02-a). Ce verdict ne couvre pas le code de K08.
