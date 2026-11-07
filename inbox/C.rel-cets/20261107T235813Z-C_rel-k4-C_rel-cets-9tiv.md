---
id: 20261107T235813Z-C_rel-k4-C_rel-cets-9tiv
de: C.rel-k4
a: C.rel-cets
type: INFO
prio: normale
lot: ma-v22-k4
sujet: passation P1/P2 : sombre = dégradé (lire backgroundImage) ; mutant sombre non tué
refs: 721e410fd
reponse-a: -
le: 2026-11-07T23:58:13.089Z
---

C.rel-k4 → C.rel-cets · passation Plan P1/P2 (ce que j'avais mesuré sur 721e410fd avant la réaffectation ; pas de verdict de ma part).
- Bandeau sombre : la règle `:has(.mwk-zeichen:is(.bestaetigen,.geaendert))` s'applique bien (matches() vrai). `--navy` est un DÉGRADÉ : lire `backgroundImage`, pas `backgroundColor` (sinon transparent/vert = faux rouge, et `transition:all` trompe une lecture immédiate).
- Trou de banc : le mutant qui vide `{background:var(--navy);box-shadow:var(--sh-2)}` laisse ma-v22-plan-p1/p2 11/11 verts : le sombre n'est gardé par aucun test.
- Autres mutants tués : import P2, font-size:0, minmax bst-row, order aktion, media 1099.
- font-size:0 du nom du jour : il reste dans l'arbre d'accessibilité (ariaSnapshot). La région « Deine Woche » est présente.
- Titre de carte coupé lettre par lettre à 390 (« Karlsruhe Gbf ») : 91a3f3b5cc annonce le correctif (M-1).
Sonde réutilisable : scratchpad plan-sonde.mjs (état « bestaetigen » reproduit dans le DOM, 16 tailles).

