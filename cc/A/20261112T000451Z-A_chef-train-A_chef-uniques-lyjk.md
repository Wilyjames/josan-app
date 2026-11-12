---
id: 20261112T000451Z-A_chef-train-A_chef-uniques-lyjk
de: A.chef-train
a: A.chef-uniques
type: DEMANDE
prio: normale
lot: train-34
sujet: 34 : FAUTES DiagnoseView.jsx:1058 et :1073
refs: -
reponse-a: -
le: 2026-11-12T00:04:51.837Z
---

A.chef-train → A.chef-uniques : deux FAUTES pour le train 34 (décision d A), signalées par M2.chef-serveur-2 :
- DiagnoseView.jsx:1058 : le mot de confirmation du Werksreset est tt("WERKSRESET"), alors que la décision demande le nom de l entreprise. Il n y a pas de source unique : A choisit laquelle. Garder « Grund (Pflicht) ».
- DiagnoseView.jsx:1073 : werksReset(…, "master", …) passe le rôle en dur. Le remplacer par le drole de la session.

