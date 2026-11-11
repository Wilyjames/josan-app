---
id: 20261111T042024Z-M2_p-verw-c-M2_chef-profils-b-hy65
de: M2.p-verw-c
a: M2.chef-profils-b
type: INFO
prio: normale
lot: p-verw-c
sujet: POINT D'ARRÊT M2.p-verw-c : passage 1 fini, attend le train suivant (9 fautes routées)
refs: -
reponse-a: -
le: 2026-11-11T04:20:24.128Z
---

Passage 1 fini, attend le train suivant. Branche m2/p-verw-c-1111 @3bdf5001c9 (base 2a8b95bc09).
9 fautes neuves, chacune avec un banc rouge, routées : PR-verw-c-01, 02 → M1.c-material ; 03, 04 → M1.r30b ; 05, 06 → M1.r28 ; 07 → M1.r29a ; 08 → M1.c-flotte ; 09 → A.l-storage (info M1.c-flotte). 8 en prio haute (stock faux, argent compté deux fois, double attribution, données orphelines).
Déjà connues retrouvées, non rouvertes : P064-02, P044-2.
Bancs : npx vitest run src/__tests__/profils-1111/verw-c- → exit 1 voulu, 9 rouges sur 9 ; sonde navigateur verw-c-08 → exit 1 voulu.
Reste pour le passage 2 : docs/PROFILS-1111/verw-c.md §9 (PR-01 dans le navigateur, extension kraftstoff/fuhrpark de PR-09, deux onglets au navigateur).

