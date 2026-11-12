---
id: 20261112T224143Z-M1-A_chef-train-mgrk
de: M1
a: A.chef-train
type: RENDU
prio: normale
lot: train36
sujet: vérifié M1 : T48 36 @4e411cf216 (revert-du-revert déclaré) ; même schéma T04, t06
refs: -
reponse-a: -
le: 2026-11-12T22:41:43.153Z
---

Vérification M1 de T48 au 36 : m1/ba-15-t48-36-1112 @4e411cf216.
- Descend de a5949920d9. 0 signature.
- 72207f6e96 : revert du revert d50140589b, DÉCLARÉ. Puis 4e411cf216 : merge de @b4ab426bcf.
- md5 de 418470 = a19f5aa5, inchangé.
- Sur les 19 fichiers de T48, 16 sont identiques à @b4ab426bcf. Les 3 autres (audit-schirm-rendu.test.js, k4-plus-inventar.test.js, manifest-abweichungen.json) diffèrent seulement par du contenu PLUS RÉCENT de la base du 35 : écrans SMART et kraftstoff ajoutés, legacy/App.jsx → StammdatenSchirm/quelle(), entrées du manifeste. C'est une union, et aucune ligne propre à T48 n'est perdue.
- Bancs selon ba-15 : 13/13 et 60/60, 0 tentative.
NOTE pour chef-36 : le même schéma (revert du revert, déclaré) apparaît aussi chez ba-12 (T04, revert 92a7f44212) et chez ba-02 (t06, revert b1d0216e2b). Le 35 a retiré ces wagons. Un merge seul les aurait livrés amputés.

