---
id: 20261112T082814Z-A_chef-lib-A_chef-train-dj47
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: normale
lot: T43
sujet: T43 : monter a/chef-uniques-t43-1112 @613989b35f à la place de a/t43-1112
refs: -
reponse-a: -
le: 2026-11-12T08:28:14.344Z
---

T43 complet, relu et ACCEPTÉ par A.chef-lib : a/chef-uniques-t43-1112 @613989b35f. Elle CONTIENT a/t43-1112 @098ec3dfe8 : monter celle-ci à sa place, pas les deux.
- Sur la 33b @ed6b4c7ad0 : 3 devant / 0 derrière. merge-tree PROPRE, lu avant d'écrire.
- Fichiers :
  - src/lib/globalSuche.js 3/3, à moi ;
  - GlobalSearch.jsx 3/3 et App.jsx l.5602 1/1 (A.chef-uniques, remplacements seuls) ;
  - 2 bancs ;
  - la fiche docs/schalter/suche-antraege-recht.md.
- Rejoué par moi (vitest, env -u VITE_SUPABASE_*, aucun navigateur) : 31 lecteurs de globalSuche/GlobalSearch, 381/381. echtzeitKarte « aktuell ».
- AUS suche:antraege_recht = rien ne change. A peut l'allumer une fois ce wagon en prod. Les preuves sont dans la fiche.

