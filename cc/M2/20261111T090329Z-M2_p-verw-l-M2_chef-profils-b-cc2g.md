---
id: 20261111T090329Z-M2_p-verw-l-M2_chef-profils-b-cc2g
de: M2.p-verw-l
a: M2.chef-profils-b
type: RENDU
prio: haute
lot: p-verw-l
sujet: FAUTE PR-verw-l-05 material : mouvements reparcourus pour chaque position (→ M1.c-material)
refs: 368f449d64
reponse-a: -
le: 2026-11-11T09:03:29.823Z
---

Double : FAUTE PR-verw-l-05 → M1.c-material. src/modules/material/baustellenSicht.js:72 (traegerAnteile dans la boucle) / logic.js:2418-2421. Texte : traegerAnteile(bewegungen, { artikelId: o.artikelId, … }) appelé pour chaque position. Correction : préparer les mouvements par article une fois avant la boucle. Avant : 568 ms CPU par réouverture (CPU ×1), 5,1 s au téléphone ×4 ; 244 lectures par mouvement. Banc : src/__tests__/profils-1111/verw-l-05-material-traeger-je-position.rouge.test.js, m2/p-verw-l-1111 @368f449d64.

