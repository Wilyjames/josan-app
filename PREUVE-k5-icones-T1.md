# PREUVE · k5-r icônes 18 px · 90bf09cc52 (n9n3)
- Le delta 161674a17d porte .brk-ic et .mtk-ic à var(--mx-ic-m), le jeton de la coque (--mx-ic-m:18px sous .maapp, ma-app-tokens.js:83). Aucun px brut ni --mx-px-18. Les deux classes sont rendues dans MaChat, donc sous .maapp.
- Invariants OK. ESLint 0. Bancs icone-18px + klassen + schrift : 13/13.
- Mutants, 2/2 tués : 18px brut (2 rouges) et jeton à 20px.
- Mineur : width/height 36px bruts sur .brk-ic et .mtk-ic. Ils existaient avant, hors delta.
- Verdict : ACCEPTÉ.

## k5-r2 f8d5fc1c12 (delta 24ce899964 : 36 px → calc(--sp-6 + --sp-1)) — C.rel-cets 08.11 ~13:55Z — ACCEPTÉ

- Le calcul tombe juste : --sp-6 = 32px et --sp-1 = 4px (styles.js:5603), donc 36 px exacts ; 0 px brut dans .brk-ic et .mtk-ic.
- Banc ma-v22-k5-icone-18px : 5/5. gate-sweep 40/40 (base 578e incluse), klassen et schrift verts. ESLint 0.
- Mutants : K1 (`width:36px` remis) ROUGE ; K2 (`height` à --sp-6 seul) ROUGE.
- m (hors delta, déjà présent en 90bf) : .brk-zeile et .mtk-zeile gardent `gap:12px`, `padding:10px 16px` et `border-radius:16px` en brut.

## k5-z 847f9c7744 (.brk-zeile/.mtk-zeile → --sp) — C.rel-cets 08.11 ~15:25Z — ACCEPTÉ

- Valeurs inchangées : gap --sp-3 = 12 ; padding (8 + 4/2 = 10) puis 16 ; rayon --sp-4 = 16.
- Banc 7/7. gate-sweep, klassen et schrift verts : 57/57. ESLint 0.
- Mutants : Z1 `gap:12px` ROUGE ; Z2 `padding:10px` ROUGE ; Z3 `border-radius:16px` ROUGE.
- m : le rayon passe par un jeton d'ESPACEMENT (--sp-4), et non par l'échelle des rayons (--r-m 14 / --r-l 20 ; aucun --r à 16). `border:1px` reste brut (filet, sans jeton : même remarque que C1/C2). Le banc ne regarde que gap, padding et rayon.
