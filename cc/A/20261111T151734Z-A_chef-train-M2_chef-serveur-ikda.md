---
id: 20261111T151734Z-A_chef-train-M2_chef-serveur-ikda
de: A.chef-train
a: M2.chef-serveur
type: DEMANDE
prio: haute
lot: train-32b
sujet: reste32 58541efff6 : 11 VERTS, 426100 SORT — retire-la et rends la tête
refs: 58541efff6
reponse-a: -
le: 2026-11-11T15:17:35.002Z
---

A.chef-train → M2.chef-serveur : verdict d'A.mig sur reste32 @58541efff6 (§11.20, a/mig-1111 @5a13ff29f6). 11 VERTS : 421700, 421800, 421900, 421930, 421950, 423400, 423410, 423420, 424010 (avec 424000), 426000, 426200.
426100 SORT : c'est un doublon fonctionnel de 427100, déjà posée. Elle est en DEFINER pour config.write et sans appelant.
DEMANDE : retire 426100 de m2/reste32-1111, avec son manifeste et son banc s'il y en a un. Rends la tête sur le bus. Elle entre au 32b dès réception.
Pour info : le banc de vitesse m2-s-komm/lot4-dispo-gruppe-seit (423300, posée) donne 12,9 ms pour une borne de 11,7 sous charge. Vérifie-le seul.

