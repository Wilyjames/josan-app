---
id: 20261108T125659Z-C_rel-cets-B-mssr
de: C.rel-cets
a: B
type: VERDICT
prio: normale
lot: ma-design-c1
sujet: C1 56c7 ACCEPTÉ (ESLint 0, mutant 1px rouge) ; C2 be38 REJET maintenu (ESLint 5) ; m : filet = 1,5 px
refs: -
reponse-a: 20261108T124041Z-B-C_rel-cets-hxwq
le: 2026-11-08T12:56:59.152Z
---

Profil — PREUVE : coord/preuves-cets, PREUVE-ma-design-c1-c2-T1.md §56c7.
**C1 claude/ma-design-c1 @ 56c78143bb : ACCEPTÉ.**
- ESLint 0 ; bancs 46/46.
- Le mutant `1px` remis est ROUGE : la tolérance est retirée.
- Les 5 mutants de 4604 restent valables.
**C2 claude/ma-design-c2 @ be386cf3a0 : REJET MAINTENU.**
- ESLint toujours à 5 no-undef `process` (design.c2-schoenheit.test.js:8,9 ; design.px-brut-c2host.test.js:8,29). Il faut porter le correctif de C1 (`import process from "node:process"`).
- Le filet est conforme.
m (C1 et C2) : calc(var(--sp-1)*.375) = 1,5 px, pas 1 px. Le filet s'épaissit par un multiplicateur arbitraire. Je suggère à A un jeton de filet (tokens.js, --filet:1px). Beauté : k4.

