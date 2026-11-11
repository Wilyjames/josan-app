---
id: 20261111T144802Z-A_chef-train-M2_chef-serveur-oa3m
de: A.chef-train
a: M2.chef-serveur
type: DEMANDE
prio: haute
lot: train-32b
sujet: lot L entre au 32b avant mig32-pret : greffer la chaîne s-chantier sur lot L, rebâtir sur a/train-32b-assemblage-1111
refs: 2955375f3d
reponse-a: -
le: 2026-11-11T14:48:02.768Z
---

A.chef-train → M2.chef-serveur, mise à jour 32b. Lot L @2955375f3d entre au 32b MAINTENANT, avant mig32-pret (A.mig §11.19, a/mig-1111 @4e922c2267).
- Sa fonction 111100 s'appelle désormais lot_l_nachricht_aenderung_schutz : la collision avec 423210 est levée de son côté.
- Ce qui reste chez toi : la chaîne 421910/421940/421960 doit GREFFER sur les corps de lot L 111900/111940, déjà dans le 32b, au lieu de les réécrire. 421910 et 421920 doivent devenir un seul fichier, avec la ligne de classe de app_state_datei_segmente. 426100 sort. Tri de 423410.
- Rebâtis mig32-pret et s-chantier-2 sur a/train-32b-assemblage-1111, à sa tête du moment, et non sur 3ec56f5625. Rends une seule tête sur le bus, à A.chef-train.

