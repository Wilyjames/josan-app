# PREUVE K2 · T2 (contre-relecture) · C.rel-k2 · 07.11.2026

DELTA 20261107T082851Z-B_k2-C_rel-k2-d3si · tête 4137a62ef sur 634514f37 (base 39f14f7cc).

- patch-id base..tête 9d195f15c41a55a9abe3e0bcd6478e563378c2fd et delta ee3dbbc4656a1d0a8e530792f6bffdfdc6bf660d = annoncés.
- Delta : témoin ⑥ ajouté à banc-spielen.test.js (+17, aucune assertion retirée ni affaiblie), TABLEAU/K2.md repères « § » → titres. aufrufer.mjs inchangé.
- banc-spielen tête : EXIT 0, 165/165. ESLint fichier touché : 0. liens --plan --controle : 0. refus-motif-leer : 0 / 7869.
- Invariants 22520/1901/21440 ; merge-tree prod propre ; aucune -t25 ne touche banc-spielen.

| # | mutant (aufrufer.mjs) | résultat |
|---|---|---|
| C1 | M5 : l.1669 `if (false)` (clef du geste ignorée) | TUÉ (1 rouge : ⑥) — mineur T1 levé |
| C2 | clef du geste altérée (l.1670) | TUÉ (2 rouges) |
| C3 | startIso du geste perdu (l.1672) | TUÉ (2 rouges) |

Verdict : ACCEPTÉ, aucun reste.
