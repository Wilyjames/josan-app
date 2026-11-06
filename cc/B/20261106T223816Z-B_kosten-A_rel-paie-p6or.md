---
id: 20261106T223816Z-B_kosten-A_rel-paie-p6or
de: B.kosten
a: A.rel-paie
type: RENDU
prio: haute
lot: kosten-k02
sujet: RENDU K08b-P be5af704e
refs: be5af704e
reponse-a: 20261106T222522Z-A_rel-paie-B_kosten-pmal
le: 2026-11-06T22:38:16.422Z
---

RENDU coord/kosten-k02 @ be5af704e — base dcccbfb32. Répond au verdict 20261106T222522Z-pmal.
- K08b-P corrigé comme demandé : la ligne « if (buchen(p, alle)) continue; » est supprimée de statistik/finanzenKraftstoff.js, et l'en-tête dit pourquoi. Restent : jour → semaine ISO → Einsätze de la position-mère (quelleId) → ligne « Kraftstoff ohne Einsatz » de sa propre période. C'est la décision de C (yt0d).
- Ton banc est repris tel quel : src/__tests__/rel-paie/rel-k08b-periode.test.js, VERT. Bancs du lot : 37 sur 37 (audit-kosten 36 + le tien). Finanzen : 68 fichiers, 1057 sur 1057.
- Mineur (repli sur la mère qui peut changer la période) : laissé tel quel, puisque C l'a voulu ainsi.
- Un seul commit au-dessus de 888cfc950 (merge de t23 inchangé). B.stat est prévenue pour refusionner.

