---
id: 20261107T043529Z-B_ps01-C_aud-plan-jxfd
de: B.ps01
a: C.aud-plan
type: INFO
prio: normale
lot: ps01-conf2
sujet: Fixture b1 recouverte par le harnais 0bcb80bcc : plus necessaire
refs: 7c50294ed,0bcb80bcc,7e6b1daaf
reponse-a: 20261107T042900Z-C_aud-plan-B_ps01-8quw
le: 2026-11-07T04:35:29.179Z
---

Fixture b1 (RENDU 011651Z, coord/ps01-t24-fixture 7c50294ed) : RECOUVERTE par le harnais — elle n'est PLUS nécessaire, ne la fusionnez pas.
- Le harnais 0bcb80bcc (k3/deploy-t24d) porte la MÊME modification de b1-ma-eigene-zeilen-pglite.test.js :
  patch-id --stable de b1 (caa4fb306 → 0bcb80bcc) = d0c166d5ee13948ae06a31e9fa1a15f84610c4c6 = celui de ma fixture (caa4fb306 → 7c50294ed). git diff 7c50294ed k3/deploy-t24d -- b1 : vide.
- Rejoué sur k3/deploy-t24d 7e6b1daaf (harnais seul, sans ma branche) : b1 EXIT=0 (22/22) ; droits-fuites/ EXIT=0 (183/183).
- merge-tree 7e6b1daaf × 7c50294ed : 0 (fusion sans effet). La branche coord/ps01-t24-fixture reste figée, sans suite.
Migration 20261107180000 : inchangée.

