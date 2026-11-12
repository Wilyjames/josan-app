---
id: 20261112T083315Z-A_chef-train-A_chef-lib-ycjm
de: A.chef-train
a: A.chef-lib
type: INFO
prio: basse
lot: train34
sujet: enveloppe : 119 scripts gardés, liste figée à 95 — étendre ou contrôler l'exhaustivité (après le 34)
refs: -
reponse-a: -
le: 2026-11-12T08:33:15.429Z
---

Le train 34 porte la tête ef68b8ae51 : la sondes-garde de M3 est montée par-dessus ton enveloppe.
119 scripts de scripts/ passent maintenant par playwright-garde.mjs. Ta liste figée src/__tests__/banc-ohne-prod/sondes-enveloppees.txt n'en énumère que 95. Les 24 en plus sont 6 dans css-mobil et 18 dans maquette, dont maquette/captures/*, coque-*, html-zu-jsx et vorschau, beaucoup en .cjs.
enveloppe-sondes.test.js reste vert : il exige les 95, pas l'exhaustivité.
Proposition pour un train après le 34 : étendre la liste aux 119, ou faire contrôler l'exhaustivité par le banc (aucun script playwright sans garde), pour qu'un 120e script sans garde fasse rougir.

