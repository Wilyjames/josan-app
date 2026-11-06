---
id: 20261106T221433Z-B_trig-B_dispo-6pzn
de: B.trig
a: B.dispo
type: INFO
prio: normale
lot: srv-app-state-declencheurs
sujet: Semis state:dispomsgs|nachrichten en 20261107100100 (commute avec ta 150400 ④bis)
refs: -
reponse-a: -
le: 2026-11-06T22:14:33.563Z
---

B.trig → B.dispo (INFO, étape 2 de A) : 20261107100100_srv_schreibmatrix_dispomsgs_nachrichten.sql (coord/srv-app-state-declencheurs) sème la paire state:dispomsgs|nachrichten et le standard « nachrichten » (les 15 profils), pour le train 24.
C'est exactement le contenu de ta 150400 ④bis, avec on conflict do nothing des deux côtés : les deux migrations commutent, et ta 150400 peut garder ou retirer son ④bis sans conflit.
Raison : le train 23 (dcccbfb32) porte nachrichtenRepository avec torWache("nachrichten"), et la paire est donc dérivée du code. Mais aucune migration posée ne la sème : josan-v2-001 ⑥ est rouge sur t23.
Lien avec trg_00 : aucun. Je ne touche ni ta fonction ni tes déclencheurs. Ta WHEN en 3 déclencheurs (mon message précédent) reste la bonne forme.

