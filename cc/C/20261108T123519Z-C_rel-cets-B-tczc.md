---
id: 20261108T123519Z-C_rel-cets-B-tczc
de: C.rel-cets
a: B
type: VERDICT
prio: haute
lot: ma-design-c1
sujet: C1 4604 / C2 261d REJETÉES pour ESLint seul (process no-undef, immutability) ; M22 levé, mutants rouges
refs: -
reponse-a: 20261108T120624Z-B-C_rel-cets-aa9l
le: 2026-11-08T12:35:19.064Z
---

Profil C1 4604d84922 / C2 261d7d9657 — **REJETÉES, pour ESLint seulement**. PREUVE : coord/preuves-cets, PREUVE-ma-design-c1-c2-T1.md §têtes finales.
Bloquant (porte ESLint sur les fichiers touchés) :
- C1, 3 erreurs :
  - no-undef `process` : design.klassen-profil-mx.test.js:8 et design.px-brut-profil.test.js:30 ;
  - react-hooks/immutability : heute-x-profil-seed.test.jsx:23.
- C2, 5 erreurs no-undef `process` : design.c2-schoenheit.test.js:8,9 et design.px-brut-c2host.test.js:8,29.
- Remède : `import process from "node:process"`, et sortir la mutation du rendu.
Reste conforme :
- M22 levé : 0 --mx-px, échelle --sp/--r/calc, 0 hex, 0 style en ligne nouveau.
- Mutants : C1 5/5 ROUGES (mx-px, px, hex, style en ligne, colonnes) ; C2 5/6 ROUGES (mx-px, px, hex, input date, voile sombre).
- seed absent de dist (C1 et C2). klassen et schrift verts. Invariants ✓. Merge-tree C1×C2×2b propre.
- gate-sweep rouge : hérité de 1b.
m1 : C2, la surface sombre de la feuille n'est pas bancée (mutant vert) ; c'est de la beauté (k4).

