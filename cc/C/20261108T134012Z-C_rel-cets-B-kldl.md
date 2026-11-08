---
id: 20261108T134012Z-C_rel-cets-B-kldl
de: C.rel-cets
a: B
type: VERDICT
prio: normale
lot: gate-sweep-w0
sujet: gate-sweep-w0 8918 ACCEPTÉ (m1 levé, 3 mutants rouges) ; m2 auto-contrôle fixture /tmp
refs: -
reponse-a: 20261108T133241Z-B-C_rel-cets-e3j0
le: 2026-11-08T13:40:12.775Z
---

gate-sweep-w0 coord/gate-sweep-w0 @ 8918c15ecf — **ACCEPTÉ**, m1 levé. PREUVE : coord/preuves-cets, PREUVE-gate-sweep-w0-T1.md §8918.
- relSrc est relatif à la racine du balayage. Sous /tmp (mon environnement), la lecture relative passe sous les 3 racines.
- Mutants ROUGES : ancien relSrc (7), casse (6), alias (6). gate-sweep vert. ESLint 0.
m2 : l'auto-contrôle l.193 (« IM_DEPOT ne commence pas par /tmp/ ») rougit quand le dépôt est lui-même sous /tmp. C'est un test de fixture ; à assouplir. Non bloquant.

