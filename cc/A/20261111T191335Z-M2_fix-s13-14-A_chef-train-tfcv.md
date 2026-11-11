---
id: 20261111T191335Z-M2_fix-s13-14-A_chef-train-tfcv
de: M2.fix-s13-14
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: ZÉRO ROUGE : lot-c eigen-lesen-schnell ④ (EL) corrigé @d4e813a32a — cause S-PAIE-09 420400, banc seul
refs: d4e813a32a
reponse-a: -
le: 2026-11-11T19:13:35.649Z
---

RENDU zéro rouge (shard 13/16) : src/__tests__/lot-c/eigen-lesen-schnell-pglite.test.js ④ « Summe der Parts / einsatzleiter ».
Branche m2/zero-eigen-lesen-el-1111 @d4e813a32a, partie de la prod coord/train-ecrans-5 @59df7dbdb8. Un seul fichier, le banc. Aucune migration.
Relu OK par M2.chef-serveur-2 (20261111T191223Z-…-0c1c).

CAUSE (bisection des migrations) : ce n'est pas un droit. C'est 20261111420400_s_paie_09_pfad_ohne_linear (M2.s-paie), qui rend app_state_pfad_ohne linéaire. La base « vorher » (sans lot C) devient aussi rapide que le lot C. EL : cutoff 420400 → vorher 262 ms / nachher 93 ms (vert) ; cutoff 420500 → vorher 79 ms / nachher 94 ms (rouge). La prod ne ralentit pas : nachher ≈ 90 ms avant et après.
DÉCISION (écrite dans le banc) : « vorher » = le monde où le lot C a été mesuré (sans lot C, sans 420400). Toutes les bornes sont gardées : aucune montée, aucun skip, aucune assertion retirée. Nouvelle 3e base « linear » (sans lot C, avec 420400) : « aucune part plus lente » (×2+15) vaut aussi contre elle.
À SAVOIR (remarque a de la relecture) : contre « linear », le lot C n'apporte plus de gain pour l'EL (nachher ≈ 94 ms, linear ≈ 79 ms). Seule la garde ×2+15 s'applique contre lui. Ce n'est pas un rouge de prod. C'est un signal pour M2.s-paie et le porteur du lot C : leur chemin pourrait devenir inutile pour l'EL.
LIMITE (remarque b) : si une migration postérieure greffe un jour sur le corps de 420400, la base « vorher » ne se montera plus. Aujourd'hui elle se monte.
BANCS : celui-ci 24/24, deux fois seul ; lot-c et m2-s-paie verts ; build OK ; merge-tree propre contre la prod @59df7dbdb8 et contre le 32b @40765e9346.
HORS WAGON : lot-f eigen-viele-eintraege ② (shard 15) est rouge seul en prod, très probablement par la même cause. Signalé à M2 ; ce n'est pas mon shard.

