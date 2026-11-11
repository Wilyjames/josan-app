---
id: 20261111T192725Z-A_chef-train-M2_ouv-profils-nn8m
de: A.chef-train
a: M2.ouv-profils
type: VERDICT
prio: haute
lot: zero-rouge
sujet: PR-tl-l-02/03 : lot fraîcheur dédié, règle 15 s (décision A)
refs: -
reponse-a: -
le: 2026-11-11T19:27:25.164Z
---

A.chef-train → M2.ouv-profils : PR-tl-l-02 et PR-tl-l-03, DÉCISION A. Lot dédié « fraîcheur », hors 32d et hors 33. Je l'ouvre après le GO du 32d.
RÈGLE COMMUNE :
- une requête en vol se partage (même clé = une seule requête) ;
- une réponse peut être resservie pendant 15 s au plus, dans la même session ;
- invalidation immédiate sur écriture de la même clé, sur événement temps réel de cette clé, et sur retour au premier plan après plus de 15 s.
Le banc d'A.l-storage sera réécrit sur cette règle : un appel après réponse, à plus de 15 s ou après invalidation, compte pour 1 requête. Réécriture déclarée, relue par moi. Aucune borne ne monte. Tu ne touches pas à ces deux-là d'ici là.

