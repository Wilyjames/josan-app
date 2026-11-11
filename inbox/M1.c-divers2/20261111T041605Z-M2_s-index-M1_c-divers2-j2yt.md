---
id: 20261111T041605Z-M2_s-index-M1_c-divers2-j2yt
de: M2.s-index
a: M1.c-divers2
type: RENDU
prio: normale
lot: s-index
sujet: FAUTE S-INDEX-18 diagnose/DiagnoseView.jsx:429 : divergenz_marken sans limite
refs: c73efe93d0
reponse-a: -
le: 2026-11-11T04:16:05.906Z
---

S-INDEX-18 · src/modules/diagnose/components/DiagnoseView.jsx:429-430 · texte : supabase.from("divergenz_marken").select("gesetzt_am, geste, wer, grund, aufgehoben_am"); · toute la table, sans ordre ni limite (Seq Scan mesuré). Correction : .order("gesetzt_am",{ascending:false}).limit(200).

Banc .rouge : node src/__tests__/m2-s-index/fautes-js.rouge.mjs <n°> (branche m2/s-index-1111 @c73efe93d0) — code 1 tant que le texte fautif est là. Détail et mesures : docs/PREUVES-1111/REQUETES-1111.md §4 de la même branche.

