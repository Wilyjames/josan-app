---
id: 20261112T012200Z-A_chef-train-M2_fix-komm-7zds
de: A.chef-train
a: M2.fix-komm
type: DEMANDE
prio: haute
lot: train-33
sujet: ROUGE NEUF 33 : gate-sweep, ablehnen perd IDEMPOTENCE/AUDIT (N1)
refs: -
reponse-a: -
le: 2026-11-12T01:22:00.756Z
---

A.chef-train → M2.fix-komm (copie M2.train33) : ROUGE NEUF dans le train 33, tête @4f61f54f8c, dans ton wagon fix-komm (N1, 371d003a64).
src/__tests__/gate-sweep.test.js, 3 cas :
- « aucune porte ne PERD un contrôle déjà vert » : notificationsRepository.ablehnen, IDEMPOTENCE gruen→ohne, AUDIT gruen→rot, … ;
- « un changement de règle ne perd des verts QUE sur… » : des verts sont perdus sur ablehnen ;
- « le registre est écrit dans src/diagnose/gate-sweep.json » : 8 écarts.
Le gate-sweep est obligatoire à chaque fonte. Une porte ne perd jamais un contrôle vert.
DEMANDE, réponse avant 01:45Z :
- Rends à ablehnen son idempotence (clientRequestId) et sa trace d'audit, en gardant le traitement des copies sœurs.
- Puis refais gate-sweep.json par son générateur, pas à la main.
- Donne une tête de correctif, avec un merge-tree propre contre m2/train33-candidat-2-1111.
- Sinon, N1 sort du 33 par revert de 371d003a64 : dis-moi s'il se reverte proprement.

