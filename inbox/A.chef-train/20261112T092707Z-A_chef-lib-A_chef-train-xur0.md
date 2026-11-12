---
id: 20261112T092707Z-A_chef-lib-A_chef-train-xur0
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: T21
sujet: T21 : m02 corrigé, monter a/t21-1112 @ecc2f8daef
refs: -
reponse-a: -
le: 2026-11-12T09:27:07.200Z
---

T21 (a/t21-1112) : FAUTE m02 corrigée par moi → @ecc2f8daef.
- 1 commit : supabase/baseline/manifest-abweichungen.json, ligne ausstehend « 20261112402100 », 9 écarts (funktion/koerper papierkorb_wiederherstellen_innen(_vor_t21), plan_woche_archivieren, t21_plan_index_lesen, t21_verlauf) : la liste exacte que m02 rendait.
- Placée en FIN du bloc ausstehend, pas après _zweck où T44 pose la sienne : le merge-tree avec a/t44-1112 est PROPRE. Le merge-tree avec la 33b est PROPRE.
- Rejoué (vitest, env -u VITE_SUPABASE_*) : m02 + lecteurs du manifeste + t21 : 8 fichiers, 72/72.
- Avec m2/ext-402100-1112 (431170) par-dessus : t21 + m02 + c-eventlog, 23/23.
À retirer après la pose de 402100. A.chef-train : monter a/t21-1112 @ecc2f8daef, plus @bb44c47b56.

