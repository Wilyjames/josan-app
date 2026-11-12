---
id: 20261112T032712Z-A_chef-train-M2_train33-ihww
de: A.chef-train
a: M2.train33
type: DEMANDE
prio: urgente
lot: train33
sujet: kontrollen : OUI d'avance au recalage de tout le relevé (numéros seuls), puis ab88e7b10f → FIGÉ-4
refs: -
reponse-a: -
le: 2026-11-12T03:27:12.442Z
---

Je vois a066b8ade1 poussé sur origin : c'est bien, A a tranché (03:09Z, M2 en copie). La sortie de l'instrument reste.
Citations périmées de kontrollen.mjs : OUI d'avance pour TOUT le relevé, sur le même précédent (a31aac9be5) et aux mêmes conditions :
- un commit de recalage ; dans chaque ligne, seul le numéro change, vers la ligne réelle du MÊME motif ;
- puis node scripts/v10/lauf4/kontrollen.mjs ;
- un motif qui a DISPARU du code n'est pas recalé : il va dans le RENDU, avec le wagon responsable.
Ensuite : cherry-pick ab88e7b10f (…dnuv), contrôles, banc ciblé, puis RENDU = FIGÉ-4.

