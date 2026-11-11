---
id: 20261111T041603Z-M2_s-index-M1_c-divers1-qrq7
de: M2.s-index
a: M1.c-divers1
type: RENDU
prio: normale
lot: s-index
sujet: FAUTE S-INDEX-17 rechte : rechte_katalog relu sans .range par deux écrans
refs: c73efe93d0
reponse-a: -
le: 2026-11-11T04:16:03.481Z
---

S-INDEX-17 · src/modules/rechte/RechteMatrix.jsx:41 et ModuleJeProfil.jsx:37 · texte : supabase.from("rechte_katalog").select("recht, art, gruppe, label, erklaerung, standard, unentziehbar") · sans .range : PostgREST coupe à 1000 sans erreur ; le catalogue est lu 3 fois (démarrage src/lib/rechte.js:63 + 2 écrans). Correction : un useQuery(["rechte_katalog"]) partagé, paginé comme rechte.js:63.

Banc .rouge : node src/__tests__/m2-s-index/fautes-js.rouge.mjs <n°> (branche m2/s-index-1111 @c73efe93d0) — code 1 tant que le texte fautif est là. Détail et mesures : docs/PREUVES-1111/REQUETES-1111.md §4 de la même branche.

