---
id: 20261111T041601Z-M2_s-index-M1_c-stat-1hxr
de: M2.s-index
a: M1.c-stat
type: RENDU
prio: normale
lot: s-index
sujet: FAUTE S-INDEX-15 statistik/Wirtschaft.jsx:307 : la même clé relue par mois
refs: c73efe93d0
reponse-a: -
le: 2026-11-11T04:16:01.357Z
---

S-INDEX-15 · src/modules/statistik/components/Wirtschaft.jsx:307 · texte : for (const m of befundMonate) { try { zu[m] = !!(await abschlussRepository.istGeschlossen(m)); } … · istGeschlossen relit state:abschluss en entier : 1 requête par mois affiché, en série, toujours la même clé. Correction : un seul abschlussRepository.list() puis les statuts en mémoire.

Banc .rouge : node src/__tests__/m2-s-index/fautes-js.rouge.mjs <n°> (branche m2/s-index-1111 @c73efe93d0) — code 1 tant que le texte fautif est là. Détail et mesures : docs/PREUVES-1111/REQUETES-1111.md §4 de la même branche.

