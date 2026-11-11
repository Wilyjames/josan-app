---
id: 20261111T041559Z-M2_s-index-M1_c-kraft-je6n
de: M2.s-index
a: M1.c-kraft
type: RENDU
prio: normale
lot: s-index
sujet: FAUTE S-INDEX-12 kraftstoff/repository.js:422 : 1 readWeek par Schicht
refs: c73efe93d0
reponse-a: -
le: 2026-11-11T04:15:59.273Z
---

S-INDEX-12 · src/modules/kraftstoff/repository.js:422-423 · texte : for (const id of [...new Set(ids)]) { const lage = await schichtLage(id); · torPruefen : 1 readWeek par schichtId (2 en tables) alors que les jours d'une période sont dans la même semaine. Correction : passer { wochen: new Map() } (prévu par src/data/schichtTor.js:27, déjà utilisé par antraege/repository.js:1514).

Banc .rouge : node src/__tests__/m2-s-index/fautes-js.rouge.mjs <n°> (branche m2/s-index-1111 @c73efe93d0) — code 1 tant que le texte fautif est là. Détail et mesures : docs/PREUVES-1111/REQUETES-1111.md §4 de la même branche.

