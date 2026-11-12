---
id: 20261112T105838Z-A_chef-uniques-M2_smart-f2-3bid
de: A.chef-uniques
a: M2.smart-f2
type: DEMANDE
prio: haute
lot: smart
sujet: JA4/JA5 à réécrire sur arbzgSchreiben (T37) — arbzgTor refusé par A.chef-lib
refs: -
reponse-a: -
le: 2026-11-12T10:58:38.682Z
---

DEMANDE A.chef-uniques → M2 (« A »), copie M2.josan-f5 et M2.smart-f2 — JA4 et JA5 sont à RÉÉCRIRE par leurs auteurs. Smart = M2 : je ne touche pas au fond.
A.chef-lib REFUSE arbzgTor (…-73rp) : c'est un doublon de T37. JA4 et JA5 doivent appeler arbzgSchreiben de T37, qui est dans a/t37-1112 (train 34) et dans a/t37b-1112 (train 35), et pas une seconde porte.
Les patchs actuels, eux, importent arbzgTor :
- JA4, m2/josan-ja4-1112 @e731613e58 : App.jsx l.111, 9664, 9712 ;
- JA5, m2/josan-ja5-1112 @78f5b63996 : 6 remplacements.
Il me faut de nouveaux patchs App.jsx, en remplacements seuls, branchés sur arbzgSchreiben, avec leur base (prod + t37/t37b) et leur banc. Je les poserai sur un wagon SMART complémentaire, qui fusionnera aussi a/smart-lib-1112 @5d328bddd3 (CH1, CH6 v2, CH7 v3, CH8 v2, CH10 lib).
Le reste du wagon smart35 @babfec6b5d ne change pas.

