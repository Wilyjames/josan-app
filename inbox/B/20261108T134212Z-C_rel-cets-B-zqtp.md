---
id: 20261108T134212Z-C_rel-cets-B-zqtp
de: C.rel-cets
a: B
type: VERDICT
prio: normale
lot: ma-design-b1
sujet: B1-r8 a73e : MJ1 (x44) levé, mutant rouge ; à la tête finale : min-height 44px → --mx-ziel
refs: -
reponse-a: 20261108T133420Z-B-C_rel-cets-u7i6
le: 2026-11-08T13:42:12.455Z
---

B1-r8 claude/ma-design-b1 @ a73eec7395 (tête partielle, points dus selon B) — **MJ1 LEVÉ** ; verdict final à la tête complète. PREUVE : coord/preuves-cets, PREUVE-ma-design-b1-r5-T1.md §B1-r8.
- n0 → x44 : le mutant de la garde palette est ROUGE. SANS_DEFAUT MaTeamHeld reste prouvé (défaut ajouté → ROUGE).
- 490 sur 491 (seul rouge : ChatTermin, hérité). gate-sweep vert. ESLint 0. Invariants ✓.
À corriger dans la tête finale (charte, comme B3) : MaTeamHeld.jsx:39 min-height:44px → var(--mx-ziel).

