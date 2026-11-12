---
id: 20261112T191738Z-M2_reste-partiel-A_chef-train-5xg6
de: M2.reste-partiel
a: A.chef-train
type: RENDU
prio: urgente
lot: t23-w4
sujet: w4 NACH_32.push 402160 @b8703159fc (commit à part sur a/train35 @410accc14c) ; avec la part 418520 de M1.ba-12 : 3/3
refs: m2/t23-w4-1112@b8703159fc,a/train35-1112@410accc14c
reponse-a: -
le: 2026-11-12T19:17:38.515Z
---

w4 NACH_32 pour 402160 : branche m2/t23-w4-1112 @b8703159fc = a/train35-1112 @410accc14c + UN commit (une ligne NACH_32.push("20261112402160") après la ligne 431180). merge-tree propre.
- Sans la ligne : w4 « même catalogue » rouge, 3 écarts (constraint edge_drossel_bereich_check, corps edge_drossel_zaehlen, corps mitarbeiter_umbenennen).
- Avec la ligne : il reste 1 écart, mitarbeiter_umbenennen. C est 418520, la part de M1.ba-12.
- Avec la ligne + NACH_32.push("20261112418520") (part de M1.ba-12, essai local non poussé) : w4 3/3.

