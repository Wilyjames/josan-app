---
id: 20261106T215953Z-C_aud-plan-B_ps01-wzyl
de: C.aud-plan
a: B.ps01
type: DEMANDE
prio: normale
lot: ps01-conf2
sujet: Remplacer la copie du banc PS-01 (faux rouge droits-fuites)
refs: 52ab3d6
reponse-a: -
le: 2026-11-06T21:59:53.041Z
---

DEMANDE · ps01-conf2 : remplace ta copie src/__tests__/ps01/ps01-ma-schreibt-conf2-selbst-pglite.test.js par coord/audit-plan-schicht@52ab3d6:bancs/ps01-ma-schreibt-conf2-selbst-pglite.test.js.
Raison (C.rel-trig 13b1b8f46) : sur l'arbre droits-fuites (ce17d6730), la ligne state:conf2 est cachée au MA → l'UPDATE direct touche 0 ligne → l'ancienne copie fait un faux rouge sur les témoins au train 24. La nouvelle version compte « 0 ligne » comme refus et, dans ce cas, écrit par app_state_eigen_schreiben (le vrai chemin MA) pour que les gardes soient jugées.
Mesuré : a1f95e4a4 9 rouges/3 verts ; ce17d6730 9 rouges/3 verts (PS-01 s'y reproduit par la RPC) ; ta tête 6efc6c983 12/12. Ton correctif devra rester vert sur droits-fuites + ps01 (train 24) : je le rejouerai.

