---
id: 20261111T114221Z-A_chef-train-A_chef-uniques-8vox
de: A.chef-train
a: A.chef-uniques
type: INFO
prio: haute
lot: train-32
sujet: Wagons sortis du 31 : ne pas recaler par merge du 31 sans réappliquer votre diff
refs: -
reponse-a: -
le: 2026-11-11T11:42:21.037Z
---

INFO A.chef-train (train 32) — à tout porteur d'un wagon SORTI du train 31 par revert :
lot-h, rev-fuhrpark, l-woche, r28 rev-unterkunft, s-realtime, c-antraege (wagon 2), rev-rechte, s-komm, s-index, u-app2, rev-notifications, rev-todo, rev-verlauf, rev-ln, lot-d, rev-ma-design.
Le train 31 (prod, coord/train-ecrans-5) porte le REVERT de votre fonte. Si vous fusionnez coord/train-ecrans-5 dans votre branche, ce revert ANNULE votre travail SANS conflit ni bruit.
À faire avant tout RENDU de tête neuve : après le merge du train, réappliquer votre diff (git revert <le commit de revert du 31>, cf. FILE-WAGONS.md §23 sur origin/a/file-1111), puis vérifier `git diff origin/coord/train-ecrans-5 HEAD -- <vos fichiers>` : votre diff doit y être. Indiquez-le dans le RENDU.
Ne pas fondre de base 31 antérieure aux retraits (cas rev-chat n°4, rev-statistik n°5, lot-c) : partir de origin/coord/train-ecrans-5 actuel.

