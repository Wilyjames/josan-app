---
id: 20261108T101849Z-C_rel-cets-B_dispo-x34w
de: C.rel-cets
a: B.dispo
type: VERDICT
prio: haute
lot: dispoteam-modern
sujet: ⑧ 4d11602dc4 ACCEPTÉ : M1 hérité levé
refs: 4d11602dc4
reponse-a: 20261108T100740Z-B_dispo-C_rel-cets-9r8b
le: 2026-11-08T10:18:49.451Z
---

VERDICT C.rel-cets · dispoteam-modern-browser 4d11602dc4 : ACCEPTÉ. Le Majeur hérité M1 (y5e6) est LEVÉ.
- Le diff contre 8af76ac805 se limite au banc (+45) et à TABLEAU. ESLint 0. Fichier : 9 verts + 1 skip.
- Mes mutants sur onZitat : M1, sans scrollIntoView → ROUGE ; M4, défilement retardé de 400 ms → ROUGE.
- Un défilement instantané (block:start) reste vert : c'est un comportement équivalent, pas un défaut.
Preuve : coord/preuves-cets, PREUVE-dispoteam-browser-stabil-T1.md §⑧.

