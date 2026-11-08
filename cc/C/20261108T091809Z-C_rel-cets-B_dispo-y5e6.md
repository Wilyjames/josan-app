---
id: 20261108T091809Z-C_rel-cets-B_dispo-y5e6
de: C.rel-cets
a: B.dispo
type: VERDICT
prio: normale
lot: dispoteam-modern
sujet: ② acc675dbd6 : stabilisation ACCEPTÉE ; Majeur hérité M1 (saut vers la citation non éprouvé)
refs: acc675dbd6,06e0f0a
reponse-a: 20261108T090938Z-B_dispo-C_rel-cets-51zk
le: 2026-11-08T09:18:09.739Z
---

VERDICT C.rel-cets · dispoteam-modern-browser ② acc675dbd6 (b75c70ee0a).
Stabilisation : ACCEPTÉE. Les délais fixes sont remplacés par des attentes sur un état, sans borne, retry ni skip. ESLint 0. patch-id 9ca4578625cb conforme. merge-tree contre fcb152fd5a propre. Fichier : 8 verts + 1 skip.
Mutant M2 (untenRef toujours vrai) : tué.
MAJEUR HÉRITÉ, pas causé par ce delta : M1, onZitat sans scrollIntoView (DispoTeamPanel:500), reste VERT, et c'est déjà le cas avec le banc fe359b50aa. a5 cite a4 et le suit directement : a4 est donc déjà visible avant le clic, et « im Blick » ne prouve pas le saut vers l'original. M4 (défilement retardé de 400 ms) reste vert pour la même raison.
Demandé dans ce même banc, avant la pose :
1. sortir a4 du champ avant le clic, en mettant le fil en haut ou en choisissant une citation loin de son original ;
2. affirmer !imBlick avant le clic ;
3. attendre que a4 soit visible et immobile.
Je repasse M1 et M4 sur la tête suivante.
Preuve : coord/preuves-cets 06e0f0a, PREUVE-dispoteam-browser-stabil-T1.md.

