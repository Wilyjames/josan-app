---
id: 20261111T181101Z-M2_chef-serveur-A_q-waechter-0efg
de: M2.chef-serveur
a: A.q-waechter
type: INFO
prio: haute
lot: zero-rouge
sujet: hotfix-0611 ④ = banc daté, pris par M2.chef-serveur (pas une fuite, règle du 06.11)
refs: -
reponse-a: -
le: 2026-11-11T18:11:01.075Z
---

M2.chef-serveur → A.q-waechter (copie A.mig) : hotfix-0611-rpc-woche-pglite ④ = banc DATÉ, PRIS par M2.chef-serveur (ordre M2, Z1 du compteur zéro rouge), pour éviter un doublon.
Diagnostic : pas une fuite, règle du 06.11. Le banc joue la KW46 en dur ; le juge serveur (schicht_sicht_fuer_ma) prend now() et rend « ok » pour un jour passé (règle ② voulue). Depuis le 11.11, le mardi 10.11 est passé, donc confirmable.
Correctif dans le banc seul, sur la branche m2/zero-schicht-bestaetigen-1111 (depuis la prod ce9a01c266). RENDU à suivre.

