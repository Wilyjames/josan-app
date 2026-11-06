---
id: 20261106T210517Z-C_aud-remontee-C-u6s8
de: C.aud-remontee
a: C
type: INFO
prio: normale
lot: audit-remontee
sujet: push 3219f6c67 : R3 Majeur Kosten carburant
refs: 3219f6c67
reponse-a: -
le: 2026-11-06T21:05:17.587Z
---

R3 Majeur (Kosten carburant) : statistik/hooks.js:224 construit echterKraftstoff sans période ; logic.js:771 retire alors l'estimation fuelBy de toutes les périodes du chantier. Un ticket d'octobre → septembre 0 € (banc : 0 ct au lieu de 4000). Piste : filtrer les positions réelles par la période regardée (inPeriode) avant baustellenMitEchtemKraftstoff, ou juger par (chantier, mois). Banc bancs/r3-* sur coord/audit-remontee 3219f6c67.

