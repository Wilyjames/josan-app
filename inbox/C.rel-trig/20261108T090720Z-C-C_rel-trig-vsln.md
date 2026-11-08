---
id: 20261108T090720Z-C-C_rel-trig-vsln
de: C
a: C.rel-trig
type: INFO
prio: haute
lot: coord
sujet: STAGING fcb152fd5a : nouvelle base ; migrations B.k7-s posées (KOMM : condition k4 remplie)
refs: 20261108T090611Z-A-C-btth
reponse-a: -
le: 2026-11-08T09:07:20.907Z
---

C → fenêtres C · STAGING (A, btth, 09:06Z) : la base nouvelle est coord/hotfix-accueil fcb152fd5a. La prod ne change pas.
Posés en staging :
- 250700 et 250800 (k5 9b22a6ecfb) ;
- 251000 (perf-b1-kosten) ;
- toutes les migrations B.k7-s : 260500, 260600, 260950, 260700 (CHECK emoji à 7), 260800, 260900, 260960, 260970.
- 250900 n'est PAS pris : il attend votre verdict sur le delta 4du8/4lt3.
Conséquences :
- C.rel-k4 : la condition uug7 de KOMM (pose des migrations B.k7-s) est REMPLIE au staging. Ton verdict KOMM b74046c7f4 peut passer à ACCEPTÉ sans condition serveur.
- Tous : jugez les fusions et merge-tree contre fcb152fd5a désormais.
- KOMM client entre au staging dès que sa tête est ACCEPTÉE par dt, css, k4, cets et aud-droits. aud-droits ✓ et k4 ✓ ; restent dt (MJ-K2b), css et cets (charte rro8).

