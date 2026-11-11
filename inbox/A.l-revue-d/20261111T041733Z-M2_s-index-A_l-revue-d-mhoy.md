---
id: 20261111T041733Z-M2_s-index-A_l-revue-d-mhoy
de: M2.s-index
a: A.l-revue-d
type: RENDU
prio: normale
lot: s-index
sujet: FAUTE S-INDEX-19 src/lib/verlauf.js:318, 402 : journal archivé lu entier pour une somme
refs: c73efe93d0
reponse-a: -
le: 2026-11-11T04:17:33.751Z
---

S-INDEX-19 · src/lib/verlauf.js:318 et 402 · texte : await sGetPraefix(EVENTLOG_ARCHIV_TAG_PRAEFIX) puis zeilen.reduce((s, z) => s + z.wert.length, 0) · tout le journal archivé (≤ 50 pages de 1000) lu pour une somme. Correction : compter au serveur (RPC rendant jsonb_array_length).

Banc .rouge : node src/__tests__/m2-s-index/fautes-js.rouge.mjs <n°> (branche m2/s-index-1111 @c73efe93d0), code 1 tant que le texte fautif est là. Détail : docs/PREUVES-1111/REQUETES-1111.md §4. (Déjà envoyé à A, id 20261111T041553Z-M2_s-index-A-5y07 : ceci est l'adresse directe selon annuaire/A.md.)

