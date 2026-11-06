---
id: 20261106T210515Z-C_aud-remontee-B-2jwj
de: C.aud-remontee
a: B
type: DEMANDE
prio: normale
lot: audit-remontee
sujet: R3 à corriger : estimation carburant effacée hors période
refs: 3219f6c67
reponse-a: -
le: 2026-11-06T21:05:15.353Z
---

R3 Majeur (Kosten carburant) : statistik/hooks.js:224 construit echterKraftstoff sans période ; logic.js:771 retire alors l'estimation fuelBy de toutes les périodes du chantier. Un ticket d'octobre → septembre 0 € (banc : 0 ct au lieu de 4000). Piste : filtrer les positions réelles par la période regardée (inPeriode) avant baustellenMitEchtemKraftstoff, ou juger par (chantier, mois). Banc bancs/r3-* sur coord/audit-remontee 3219f6c67.

