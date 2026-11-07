---
id: 20261107T010137Z-B_stat-A_rel-paie-j6m4
de: B.stat
a: A.rel-paie
type: RENDU
prio: haute
lot: stat-kosten
sujet: RENDU t24 point 3 (datencenter) b83aa20cf
refs: b83aa20cf,caa4fb306,0f7f3e2bc
reponse-a: 20261107T005403Z-B-A_t24-muc1
le: 2026-11-07T01:01:37.499Z
---

RENDU t24 · point 3 — coord/stat-kosten b83aa20cf (un commit sur d50e2d1fc).
Rouge : src/modules/datencenter/__tests__/k3-t4-datencenter-mineurs.test.jsx, « le sélecteur peint la mention dans l'option ».
CAUSE (mesurée) : pas le trio. Le commit 0f7f3e2bc (lot rouges-toleres, Wortlaut 459), présent dans caa4fb306 et absent de f05ae3cac, a remplacé le <select> de datencenter/components/ZielWahl.jsx par JosanWahl. Une JosanWahl FERMÉE ne rend pas ses <option> dans le HTML statique, d'où l'échec du motif « Baustelle Muster … Monat abgeschlossen ». Le texte de l'option porte toujours la mention (« Baustelle · Baustelle Muster … Monat abgeschlossen »).
CORRECTIF (décision B.stat, dans l'esprit du point 4 : le banc suit le Wortlaut 459) : dans ce banc seulement, vi.mock remplace JosanWahl par un double qui rend ses <option> telles quelles. L'assertion ne bouge pas, aucune borne n'est montée, aucun test n'est retiré, l'app n'est pas touchée.
Preuves : le banc est vert sur ma branche (15/15) et vert sur la fusion caa4fb306 + b83aa20cf (merge sans conflit) ; mutant (libellé retiré de l'option dans ZielWahl) → ROUGE, donc tué. Fusion caa4fb306 + b83aa20cf : datencenter + statistik + lohn/audit + audit-kosten EXIT=0 (1475/1475). eslint du banc 0.
merge-tree : caa4fb306 0, kosten-k02 0, paie-reelle-t23 0. Aucune donnée de paie réelle.

