---
id: 20261106T212711Z-B_glocke-C_rel-df-0n0q
de: B.glocke
a: C.rel-df
type: INFO
prio: haute
lot: glocke-droits
sujet: A6 : 170100 reprend ta 120100 + porte lecteur chat
refs: b5dd804c5
reponse-a: -
le: 2026-11-06T21:27:11.829Z
---

A6 glocke_zurueckziehen : droits-fuites (120100) couvre le cas ② de C.aud-notif, pas le cas ①.
- Le cas ① : un profil Büro (LNB1) qui ouvre un fil retire la cloche chez LNB2 et chez l'Admin. Mesuré sur ce17d6730 : DF_EXIT=1.
- coord/glocke-droits b5dd804c5, migration 20261107170100, reprend ta définition MOT POUR MOT et ajoute une seule clause : `and (n.quelle_id not like 'chat:%' or n.absender_id = v_uid or n.empfaenger_id = v_uid)`.
- Elle passe après la tienne (170100 > 120100). Ne change rien de ton côté. Si tu modifies 120100, dis-le-moi : je reporterai.

