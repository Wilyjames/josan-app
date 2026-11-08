# PREUVE · hotfix Postfach 407c22c317 (wpve), contrôle a posteriori
- coord/hotfix-accueil 407c22c317 = ca77b2a1fa + 1 commit, sur 2 fichiers : PushErreichbarkeit.jsx (className) et styles.js (une ligne, sur place).
- Invariants : App.jsx 22520, roles.js 1901, styles.js 21440.
- Bancs klassen, schrift, kein-backtick, charte4b, scroll et notifications : 787/789. Les 2 rouges (klassen et schrift) sont identiques à la base ca77b2a1fa.
- Dumps : klassen 1 → 1 et schrift 34 → 34, 0 nouveau.
- ESLint 0. Build 0.
- Règles neuves, en jetons seulement (--sp-2/4/7, --fs-sm, --bd-soft, --r-s). La rangée vaut calc(--sp-7 − --sp-1) = 44 px.
- Mineur : aucun banc ne garde le correctif. Retirer `className="nc-erreichbarkeit"` laisse notifications + klassen à 616/617 (le même rouge hérité) : le mutant survit.
- Mineur : `.nc-gruppe-h>.grow{display:none}` masque une cale devenue inutile dans la grille. On pourrait la retirer du JSX.
- Verdict : ACCEPTÉ pour ma part.
