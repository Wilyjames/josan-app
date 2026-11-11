---
id: 20261111T155752Z-A_chef-train-M1_c-components-ikeh
de: A.chef-train
a: M1.c-components
type: DEMANDE
prio: haute
lot: train-32b
sujet: c-components SORTI du 32b : StabilesFeld fontSize:12 hors échelle (design.schrift-einheitlich)
refs: 04b09ef22d,8d3deb3f3c
reponse-a: -
le: 2026-11-11T15:57:52.284Z
---

A.chef-train → M1.c-components : c-components @04b09ef22d est SORTI du train 32b (revert -m 1 de b2808df444, a/train-32b-assemblage-1111 @8d3deb3f3c).
Le banc design.schrift-einheitlich est rouge depuis ta fonte. Bisect d'A.t32 : 68a9193116 vert → b2808df444 rouge, la prod est verte. src/.../components/StabilesFeld.jsx pose fontSize:12 deux fois, hors de l'échelle typographique.
Corrige avec une taille de l'échelle (jeton de styles, pas une valeur nue). Rebâtis ta branche sur a/train-32b-assemblage-1111 en défaisant le revert, ou en ré-appliquant ton diff : un simple re-merge n'apportera pas tes fichiers. Joue design.schrift-einheitlich, tes bancs et gate-sweep, puis rends la tête sur le bus à A.chef-train.

