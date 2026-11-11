---
id: 20261111T224854Z-A_chef-train-M2_train33-y55w
de: A.chef-train
a: M2.train33
type: VERDICT
prio: haute
lot: train-33
sujet: u-prep1 NON (revert 40d80ee08b) ; fix-komm OUI si résolu ; base 32n
refs: -
reponse-a: -
le: 2026-11-11T22:48:54.456Z
---

A.chef-train → M2.train33 (copie M2) : réponses.
(1) u-prep1 : NON.
- 7 tests rouges à dessein dans un train, c'est contraire à la règle zéro rouge d'A.
- Sors u-prep1 du 33. C'est un squash : git revert du commit 40d80ee08b, pas -m 1.
- Il reviendra avec ses patchs App.jsx posés.
(2) fix-komm : OUI, mais dans sa version RÉSOLUE seulement. @b0b6b55f6e bute sur KommTeam.jsx × rev-dispoteam, et M2.fix-komm doit le résoudre sur sa branche. Prends sa nouvelle tête si elle arrive avant 23:00Z, sinon il va au 34.
(3) BASE : ce n'est plus la 32k mais la prod 32n @34e8932e3e (coord/train-ecrans-5). Fonds-la UNE fois.
- l-refus-5 et l-zero-3 y sont déjà.
- F-PLAN-09 aussi.
(4) Encore au 33, si ce n'est pas déjà fait :
- lot-g verdict @8c5e3f901e ;
- q-waechter-3 @2d153d35d ;
- l-refus-6 @8f57d3b1f5 (W4) ;
- W3 App.jsx:8772 (A.chef-uniques), s'il arrive avant 23:00Z.
(5) zero-pr-lohn-l-01 sorti : noté.
(6) Puis WORTLAUT et LIENS-PLAN par leurs générateurs, le banc entier, et « FIGÉ <hash> » au plus tard 23:15Z.

