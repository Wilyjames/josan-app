# r3638-maplan · 2d28a2055b (7dw3) — ACCEPTÉ

- Diff depuis 773e16f301 (ancêtre) : le banc r3638-ma-plan-blick et TABLEAU/R3638-MAPLAN.md seulement. Aucun code ; App.jsx non touché ; aucune borne montée.
- Le code de la prod (2bbbc4ad4b, jeton 7oz9) ouvre par défaut les cartes du jour, « offen » et « geaendert » : l'expression `??(isToday||bst.st==="offen"||bst.st==="geaendert")` est présente 2 fois dans App.jsx (classe et aria-expanded).
- Le banc ③ suit maintenant cette décision avec la même exigence exacte. Il ajoute une garde : aucune occurrence de `??isToday)`.
- r3638-ma-plan-blick + ma-v22-plan-p2 : 22/22.
- Mutant aria-expanded → `??isToday` : 1 rouge, ce qui confirme la contre-preuve annoncée.
- ESLint sur le banc : 0.
- Décision (règle 2) : le banc suit le code, parce que la décision 7oz9 était prise sous jeton et que son propre banc (P3) la couvre.
