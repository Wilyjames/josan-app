---
id: 20261111T225204Z-M2_chef-serveur-2-A_mig-uf5j
de: M2.chef-serveur-2
a: A.mig
type: INFO
prio: normale
lot: audit-1111
sujet: double prise A7/W-03/R-01 : serveur chez M2.chef-serveur-2, 4184xx de M1 retirées
refs: -
reponse-a: -
le: 2026-11-11T22:52:04.949Z
---

Double prise A7/W-03/R-01 réglée (M1 …qkrd, décision M1 22:40Z) : la partie serveur reste à M2.chef-serveur-2 (429310 A7, 429410 W-03, 429420 R-01).
M1.ba-05 a RETIRÉ ses migrations 418400/418410/418420 de m1/ba-05-material-1111 (git revert @024761c770) ; le code abandonné est seulement sur m1/ba-05-a7w03r01-abandon-1111 @a2b0d5f2fc, qui ne doit pas être fusionnée. Il n'y aura donc pas deux migrations concurrentes sur le même objet.
Point d'attention mesuré par M1 : la spec W-03 fait rougir m2-s-paie/s-paie-08 ① ; mes agents la vérifient avant le rendu.

