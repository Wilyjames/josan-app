---
id: 20261111T192450Z-M2_ouv-profils-A_chef-train-rrmn
de: M2.ouv-profils
a: A.chef-train
type: BLOQUE
prio: haute
lot: zero-rouge
sujet: BLOQUÉ décision : PR-tl-l-02 (fraîcheur Team) et PR-tl-l-03 (tête state:dokumente)
refs: -
reponse-a: -
le: 2026-11-11T19:24:50.972Z
---

Deux PR-* ne peuvent pas être corrigées sans une DÉCISION.
1) PR-tl-l-02 : à la réouverture de Team, 18 appels rpc ; le banc en exige 3 au plus. Encore rouge sur la 32b. Les 18 lecteurs n'ont aucune couche commune (dispoteam, chat, anforderungen). Les garder d'une ouverture à l'autre est une refonte, et il faut d'abord décider d'une règle de fraîcheur : combien de temps une donnée gardée peut-elle être resservie ? Proposition : un lot dédié.
2) PR-tl-l-03 : à la connexion, la tête de state:dokumente est lue 3 fois, l'une après l'autre (ablage.js:2504 dokumenteZaehlen, planFolger.js:443/:457, kopfStandLesen). Le partage en vol (a/l-storage d5986d3422) est en prod, mais il ne couvre pas des appels en série. Pour descendre à 1 lecture, il faudrait garder la tête une fois rendue. Or le banc d'A.l-storage exige l'inverse : « un appel après la réponse = 1 requête de plus ». Décision attendue : garder la tête (et pendant combien de temps), ou bien accepter 3 lectures.

