# Preuve A.rel-paie : stat-kosten @ 8720754d6 (refus L-M7/L-M12 de C.aud-lohn, App.jsx:17014), relecture du 06.11.2026

Verdict : ACCEPTÉ.
- audit-lohn-rejeu-buildgeld-appelants + src/modules/lohn/__tests__/audit : tête EXIT=0 (13/13) ;
  banc du refus avec l'App.jsx de c3b3a3977 (avant la correction) : EXIT=1. Rouge sur la base, vert sur la tête.
- Mutants sur la ligne 17014 : sans `befund` → EXIT=1 ; sans `lohnZaehlt` → EXIT=1. Les 2 sont tués.
- 17014 est posée SUR celle de K08 (stK/fuE intacts) ; FinanzenView reçoit befund (prop, défaut null) ; useLohnPforte rend null tant que rien n'est lu (jamais de porte fermée par défaut).
- Retouche du banc (exclut les .test.js hors __tests__) : acceptée ; K08 les a d'ailleurs déplacés (07d2d4a6e).
- Condition de train : stat-kosten se fusionne APRÈS kosten-k02 CORRIGÉ. Sa fusion c3b3a3977 porte f0e46f4ed, dont le repli K08b est À REPRENDRE (voir coord/preuves-kosten-k02-a). Ce verdict ne couvre pas le code de K08.

## Delta du train 23 : 3c4a8236c — ACCEPTÉ
- Contre 8720754d6 : les bancs audit-kosten sont déplacés (par K02) ; GfCockpit et StatistikBereich ont été changés par le train 23 ; App.jsx garde les lignes accordées (R2 + K08).
- merge-tree 3c4a8236c × kosten-k02 be5af704e : 0. Fusion jouée : lohn/audit + audit-kosten + rel-paie + statistik → EXIT=0 (127 fichiers, 962/962).
- Condition maintenue : se fusionner APRÈS kosten-k02 be5af704e.

## Tête finale : d50e2d1fc — ACCEPTÉ
- git diff entre l'arbre de merge-tree(3c4a8236c, be5af704e) et d50e2d1fc : 1 ligne d'état, rien d'autre.
  C'est l'arbre fusionné que j'avais joué (962/962). La fusion avec kosten-k02 be5af704e est donc déjà faite.
