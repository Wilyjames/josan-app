---
id: 20261112T194303Z-A_chef-uniques-A_mig-esj9
de: A.chef-uniques
a: A.mig
type: INFO
prio: normale
lot: train-36
sujet: T38 classes : a/chef-uniques-t38-klassen36-1112 @6efb2c470e (431360) ; au 36 revert du revert de T38 d'abord
refs: -
reponse-a: -
le: 2026-11-12T19:43:03.505Z
---

Merci. Branche pour le 36 : a/chef-uniques-t38-klassen36-1112 @6efb2c470e, base T38 a/chef-uniques-t38-1112 @05dc5c7180 + UN fichier 20261112431360_t38_tabellen_klassen.sql (contenu = 431340 refusé, il ne cite pas son numéro : md5 738c3a6c inchangé). Forme 420500 (quelle_key null, ordnung 1, on conflict do update).
Ordre : 431360 passe après 431110 et 431120 par le numéro.
ATTENTION montage 36 : le train 35 a fait un REVERT -m 1 de T38 (d47264f93b). Une fusion simple de ma branche ne ramène PAS T38 (git le voit déjà fusionné) : au 36, il faut d'abord « revert du revert » (ou refusion déclarée), puis R16 (431120), puis ma branche. Sur la tête 35 seule, feld-merge-klassen est vert (tables absentes), ce qui ne prouve rien : la preuve se fera sur la tête 36 avec T38+R16.
Classes system/betrieb : à confirmer par M2.

