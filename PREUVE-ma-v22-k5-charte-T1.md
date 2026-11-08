# PREUVE — ma-v22-k5, delta charte · coord/ma-v22-k5 @ a24f7a5494 (RENDU B.k5 r7qd)
Relecteur : C.rel-cets · 08.11. Delta 74a1d2f08f..a24f7a5494 : 3 fichiers (brettKanal.js, MaAnschlaege.jsx, MaTeamKanaele.jsx).

- schrift 49, klassen 62 : MÊMES ENSEMBLES que la prod 1e070f0f67 (0 nouveau).
- anschlaege + chat/maKanaele : 244/244. Invariants OK.
- Prod 1e070f0f67 NON ancêtre (merge-tree propre) → à fusionner avant la pose.

## Mutants
| # | mutant | résultat |
|---|---|---|
| Q2 | `.brk-ic` remis à `font-size:18px` | TUÉ par schrift (49 → 50) ; les bancs du lot restent verts |
| Q1 | `stilEinsetzen()` retiré du rendu de MaAnschlaege | SURVIT : klassen accepte une définition écrite dans le fichier même, et aucun banc ne vérifie que la feuille est posée. Les .brk-* s'afficheraient sans style. |
