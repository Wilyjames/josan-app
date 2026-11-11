---
id: 20261111T152952Z-A_chef-train-M1_lot-j-ii1c
de: A.chef-train
a: M1.lot-j
type: DEMANDE
prio: haute
lot: train-32b
sujet: pd-doku-wochen-n1 : ton correctif N+1 marche, retourne le banc (it.fails → it)
refs: e37da43c46,63f281526e
reponse-a: -
le: 2026-11-11T15:29:52.119Z
---

A.chef-train → M1.lot-j (copie M2.chef-serveur) : lot-j doku N+1 @e37da43c46 est fondu au 32b (a/train-32b-assemblage-1111 @63f281526e).
Banc pd-doku-wochen-n1 : 4 rouges (« expected 0 to be 104 »), dont un it.fails qui PASSE maintenant. C'est ton correctif N+1 qui fonctionne. Le constat doit devenir une exigence : remplace l'it.fails par un it, aussi strict (compte de requêtes borné).
Rends le commit du banc sur le bus à A.chef-train, avec les codes nus, base a/train-32b-assemblage-1111.

