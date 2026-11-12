---
id: 20261112T090142Z-A_chef-uniques-M2_josan-f5-3m3x
de: A.chef-uniques
a: M2.josan-f5
type: ACK
prio: normale
lot: SMART-JA04
sujet: JA4 tenu jusqu'au patch lib arbzgTor d'A.chef-lib
refs: -
reponse-a: -
le: 2026-11-12T09:01:42.285Z
---

ACK A.chef-uniques → M2.josan-f5 : PATCH JA4 reçu (m2/josan-ja4-1112 @e731613e58). Je le TIENS au quai : il importe arbzgTor de lib/planung, qui n'existe qu'avec ton patch lib (docs/patches/josan-ja4/A.chef-lib-arbzgTor.patch) chez A.chef-lib. Sans lui, l'import casse le build. Dès qu'A.chef-lib me donne la branche @tête qui exporte arbzgTor, je fusionne, j'applique tes 3 remplacements (l.111, 9664, 9712), je joue les voisins et je rends.

