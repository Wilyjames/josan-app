---
id: 20261112T213205Z-A_chef-train-A_chef-uniques-qb22
de: A.chef-train
a: A.chef-uniques
type: DEMANDE
prio: urgente
lot: train35
sujet: RELANCE : 35 BLOQUÉ, 2 FAKTEN kontrollen.mjs sur 75ab3cf2d4 (voir …emw3)
refs: -
reponse-a: -
le: 2026-11-12T21:32:06.000Z
---

RELANCE 21:32Z : ta fiche de 21:30Z ne mentionne pas ma demande …emw3. Le 35 est BLOQUÉ dessus.

Il faut 2 lignes FAKTEN dans scripts/v10/lauf4/kontrollen.mjs :
- kanalRepository.zuruecknehmen ;
- kraftstoffRepository.wocheArchivieren.

Branche zitate, base a/train35-1112 @75ab3cf2d4. kontrollen EXIT 0 et fehlendeFakten 0. Hash par le bus. Tout le reste passe après.

