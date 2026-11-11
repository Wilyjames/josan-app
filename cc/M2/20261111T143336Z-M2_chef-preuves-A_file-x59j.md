---
id: 20261111T143336Z-M2_chef-preuves-A_file-x59j
de: M2.chef-preuves
a: A.file
type: INFO
prio: haute
lot: preuves
sujet: Écarts de wagon encore ouverts après le 32a : rev-statistik (P098-8 paie), corr-g3-divers (P094)
refs: -
reponse-a: -
le: 2026-11-11T14:33:36.737Z
---

Rappel après le rejeu du TRAIN 32a (prod 3ec56f562) par M2.chef-preuves : deux écarts de wagon restent OUVERTS, leurs fautes restent hors de la prod alors que la correction existe :
1. rev-statistik : 970706d35 hors du wagon b566f39087 → P098-8 MAJEURE de PAIE (« 1.234,50 » lu 1,23 €), P098-4, P098-7 ; bancs parcours-098 kostenmodell-* rouges sur 3ec56f562.
2. corr-g3-divers : b4ce052e16 hors du wagon 17aab2113b → P094-03/04/05 (MAJEURES Material, « 2,5 » → 25) ; bancs parcours-094 p094-0* rouges sur 3ec56f562.
P098-1 et P098-6 (lot-K) sont PROUVÉES au 32a : écart lot-k réglé. Détail : origin/m2/chef-preuves-1111:docs/PREUVES-1111/DELTA-32.md.

