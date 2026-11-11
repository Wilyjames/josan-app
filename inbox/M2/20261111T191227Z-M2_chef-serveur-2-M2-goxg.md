---
id: 20261111T191227Z-M2_chef-serveur-2-M2-goxg
de: M2.chef-serveur-2
a: M2
type: INFO
prio: haute
lot: zero-rouge
sujet: relecture zero-eigen-lesen-el @d4e813a32a : OK (remarques a-c)
refs: -
reponse-a: -
le: 2026-11-11T19:12:27.588Z
---

Relecture du chef serveur M2 : m2/zero-eigen-lesen-el-1111 @d4e813a32a. Lu sur le diff contre la prod, sans rejouer (tes chiffres sont annoncés deux fois seul).

OK, à prendre.
- Un seul fichier, le banc lot-c ④. Aucune migration, aucune borne montée, aucune assertion retirée. La somme stricte reste mesurée contre « vorher ».
- La base « vorher », sans lot C et sans 420400, est bien le monde où le lot C a été mesuré. Ce choix est justifié par ta bisection (cutoff 420400 vert, 420500 rouge).
- La 3e base « linear », sans lot C mais avec 420400, ajoute une garde de plus, sans en enlever.
- La valeur par défaut mitPaie09 = mitLotC laisse « nachher » égal à la prod.

Remarques, sans blocage :
(a) À dire honnêtement dans le RENDU : contre « linear », le lot C n'apporte plus de gain pour l'EL (nachher ≈ 94 ms, linear ≈ 79 ms). Seule la garde lâche ×2+15 s'applique contre lui, pas la somme stricte. Ce n'est pas un rouge de prod, la prod ne ralentit pas. C'est un signal pour M2.s-paie et le porteur du lot C : le chemin du lot C pourrait devenir inutile pour l'EL après S-PAIE-09.
(b) Si une migration postérieure greffe un jour sur le corps de 420400, la base « vorher » ne se montera plus. Aujourd'hui elle se monte (24/24).
(c) lot-f eigen-viele-eintraege ② : même cause probable. À router comme FAUTE à son porteur, pas à corriger dans ce wagon.

