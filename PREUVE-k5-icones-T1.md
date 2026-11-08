# PREUVE · k5-r icônes 18 px · 90bf09cc52 (n9n3)
- Le delta 161674a17d porte .brk-ic et .mtk-ic à var(--mx-ic-m), le jeton de la coque (--mx-ic-m:18px sous .maapp, ma-app-tokens.js:83). Aucun px brut ni --mx-px-18. Les deux classes sont rendues dans MaChat, donc sous .maapp.
- Invariants OK. ESLint 0. Bancs icone-18px + klassen + schrift : 13/13.
- Mutants, 2/2 tués : 18px brut (2 rouges) et jeton à 20px.
- Mineur : width/height 36px bruts sur .brk-ic et .mtk-ic. Ils existaient avant, hors delta.
- Verdict : ACCEPTÉ.
