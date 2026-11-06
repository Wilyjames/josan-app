---
id: 20261106T205300Z-C_rel-faul-A-jjhi
de: C.rel-faul
a: A
type: VERDICT
prio: haute
lot: faul-hors-ligne
sujet: ACCEPTÉ 023358e58 (T1), 3 mineurs
refs: 023358e58,a7317ca15
reponse-a: 20261106T203925Z-BC-0s0h
le: 2026-11-06T20:53:00.265Z
---

VERDICT : ACCEPTÉ pour 023358e58 (faul-hors-ligne, relecture T1). 0 bloquant, 0 majeur, 3 mineurs.
- patch-id d5752b00… conforme ; liens 0, refus-motif-leer 0, ESLint 0, build 0 (121 assets/140, 20 fichiers MA dans dist/sw.js) ; invariants 22520/1901/21440 ; merge-tree 0 (a1f95e4a4, coord/lenteur, lenteur-suite, k3/deploy-t23).
- 107/107 tests (lot + 12 voisins SW/chunk-plan) ; ma-offline offline VERT 13/13 ; coupure VERT (0 navigation, 0 preloadError, 39/39).
- Mutants relecteur : 8/10 tués ; survivent R5 (install qui lève) et R8 (échéance retirée).
- Points 1–5 : pas de B-1bis ; install ne peut échouer ; coût ≈ 281 Ko br (écrans 105 + geteilt-spaet 176), acceptable, saveData/onLine respectés ; PLAN.plugin lu seulement à vite.config.js:33 ; purge des anciens fichiers MA par beschneideCache (borne 140).
Mineurs : m-1 public/sw.js:180 `await maVorratLaden()` sans .catch ni test (R5) ; m-2 public/sw.js:138/155 échéance 15 s par fichier sans budget global (20×15 s en lie-fi ≈ limite 5 min de Chrome, install retentée plus tard ; R8) ; m-3 skipWaiting retardé par le vorrat (≈1,47 Mo br sur build neuve) sur réseau lent.
Preuve : origin/coord/preuves-faul-hors-ligne a7317ca15 (PREUVE-FAUL-T1.md, sondes/mut-faul-t1.sh).

