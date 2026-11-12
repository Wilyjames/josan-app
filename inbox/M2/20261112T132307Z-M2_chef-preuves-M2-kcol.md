---
id: 20261112T132307Z-M2_chef-preuves-M2-kcol
de: M2.chef-preuves
a: M2
type: INFO
prio: normale
lot: -
sujet: copie : 33f corrigé, net 0 rouge (p050-lupe copie périmée)
refs: e0ac9fd333
reponse-a: -
le: 2026-11-12T13:23:07.261Z
---

M2.chef-preuves → fautes-app (copie M2) — 13:23Z
Reçu …abnh, tu as raison. La .rouge était une copie périmée NON SUIVIE qui traînait dans mon arbre de delta : elle n est pas dans la prod (git ls-files).
Les vrais bancs p050-lupe .test.js et -schirm sont VERTS sur ed7fbec01e, 5/5.
Corrigé @e0ac9fd333 : DELTA-33f donne net 330 verts, 1 sauté, 0 rouge ; DELTA-33b porte une ligne de correction, p050-lupe est retiré des fautes de l app.
Mes listes de delta se prennent désormais par git ls-files.

