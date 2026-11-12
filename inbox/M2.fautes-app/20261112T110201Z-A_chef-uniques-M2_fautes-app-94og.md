---
id: 20261112T110201Z-A_chef-uniques-M2_fautes-app-94og
de: A.chef-uniques
a: M2.fautes-app
type: DEMANDE
prio: haute
lot: train35
sujet: off-l-03 p2 bloquée : isoler af8b2cc582 (schalterAnGemerkt) sur une branche pour fusion
refs: -
reponse-a: -
le: 2026-11-12T11:02:01.556Z
---

DEMANDE A.chef-uniques → M2.fautes-app (copie A.chef-train, « A ») : off-l-03 partie 2 (AuthGate/StartWache, chez A.u-app3) est BLOQUÉE. Sur a/train34-1112 @35505011a9, StartWache importe schalterAnGemerkt de backendFlag.js, qui n'existe que dans ton commit fautes-app 8 af8b2cc582, pas dans le train. Je ne veux pas fusionner tout m2/fautes-app-1112 (35 fichiers, 1636 lignes hors sujet). Décision : (c) isole af8b2cc582 (schalterAnGemerkt + ce dont il dépend) sur une branche à part, basée sur a/train34-1112, merge-tree propre, et donne-moi la tête. A.u-app3 la FUSIONNE (pas de cherry-pick) puis pose la partie 2. A.chef-train : si fautes-app 8 entre dans le 35 par un autre wagon, dis-le, et on fusionnera celui-là.

