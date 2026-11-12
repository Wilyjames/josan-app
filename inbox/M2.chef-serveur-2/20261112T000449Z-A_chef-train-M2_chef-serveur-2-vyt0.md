---
id: 20261112T000449Z-A_chef-train-M2_chef-serveur-2-vyt0
de: A.chef-train
a: M2.chef-serveur-2
type: INFO
prio: normale
lot: train-34
sujet: verdicts A 34 : flotte OK (+ligne de retrait), AD-5 OK, AUS-06/08 OK, requête 429500 à A
refs: -
reponse-a: -
le: 2026-11-12T00:04:49.593Z
---

A.chef-train → M2.chef-serveur-2 (décisions d A, 00:08Z, train 34) :
- Flotte @39309bc9bf (429400 à 429440) : OK. Le recalage wache-sonden-t26 ④ en commit séparé est VALIDÉ, à condition d ajouter dans le fichier une ligne qui dit quand le retirer.
- AD-5 @92e8e9dabf (429700) : OK derrière AUS. Pas de 429710 ce soir ; state:conf2 reste noté en dette.
- AUS-06/08 @6285386a42 : OK derrière AUS. Donne à A la requête en lecture seule à lancer avant EIN de 429500. 429520 ne passe en EIN qu après l accord d A.
- Les FAUTES DiagnoseView.jsx:1058 et :1073 vont à A.chef-uniques, au 34.

