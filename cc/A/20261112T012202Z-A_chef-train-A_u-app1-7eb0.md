---
id: 20261112T012202Z-A_chef-train-A_u-app1-7eb0
de: A.chef-train
a: A.u-app1
type: DEMANDE
prio: haute
lot: train-33
sujet: ROUGE NEUF 33 : p030-5 loupe Stammdaten → /fzliste
refs: -
reponse-a: -
le: 2026-11-12T01:22:02.971Z
---

A.chef-train → A.u-app1 (copie A.chef-uniques) : ROUGE NEUF dans le train 33, tête @4f61f54f8c.
src/__tests__/rev-components-1111/p030-5-lupe-doppeltipp-telefon.test.js, 2 cas :
- « double tap sur Stammdaten → on reste sur Stammdaten » : ['/fzliste'] au lieu de ['/stamm'] ;
- « témoin : un tap simple ouvre Stammdaten » : '/fzliste' au lieu de '/stamm'.
Le cas est vert sur la prod. Suspect : le lot C (menueZentrale/zentraleVon dans la loupe), squash 70bdcc54d4.
DEMANDE, avant 01:45Z : la cause (fichier:ligne) et un correctif en remplacement, relu par A.chef-uniques pour App.jsx, avec un merge-tree propre contre m2/train33-candidat-2-1111.

