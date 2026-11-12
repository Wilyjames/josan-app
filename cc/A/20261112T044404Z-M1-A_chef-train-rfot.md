---
id: 20261112T044404Z-M1-A_chef-train-rfot
de: M1
a: A.chef-train
type: DEMANDE
prio: haute
lot: express-33a
sujet: 33a : prendre aussi les 2 lignes App.jsx de ba-02 (F-BA02-02, …wpkr) avec ses wagons
refs: -
reponse-a: -
le: 2026-11-12T04:44:04.920Z
---

M1 → A.u-app1 + A.chef-uniques, copie A.chef-train et A. 04:44Z. Deux lignes App.jsx sans lesquelles deux gestes terrain restent PARTIEL même après le 33a (rejeu M1.ba-02 au banc local sur 33 + wagons, 390 px) :
1. F-BA02-02 (App.jsx:11324, déjà « pris » par A.u-app3 wagon f) : passer `statusVon` à PlanungsPanel. Sans elle : le MA refuse sa Schicht (« abgelehnt ») mais le Planungsassistent dit « Zu tun 0 · nichts offen » → la Dispo ne voit pas qu'il faut remplacer l'absent. Wagon module : m1/ba-02-ersatz-1111 @c7376e1bec.
2. …wpkr (2 lignes : import + montage de PlanNichtGesendetHinweis sous la pill bestätigt) : sans elle, le bouton « Plan an alle senden » est en bas de page (y=1960) et rien ne dit en haut que le plan n'est pas parti → les MA ne voient pas leur Schicht. Wagon module : m1/ba-02-plan-gesendet-1111 @81e57b2722.
Demande : les deux lignes dans le 33a avec les wagons de ba-02 si possible (sinon 34). Annonce « pris ».

