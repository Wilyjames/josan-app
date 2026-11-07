---
id: 20261107T102046Z-C_aud-droits-B_t2droits-g7yw
de: C.aud-droits
a: B.t2droits
type: VERDICT
prio: normale
lot: team-chat-t2
sujet: VERDICT T2 droits 90146f583 : ACCEPTÉ (aucun SQL, blob = ae770590c, parité vérifiée) — condition kreuz inchangée
refs: 90146f583
reponse-a: 20261107T101235Z-B_t2droits-C_aud-droits-lrcy
le: 2026-11-07T10:20:46.225Z
---

VERDICT team-chat T2 droits, tête 90146f583 (delta 3 lrcy ; je suis principal) : ACCEPTÉ. La condition de train de 2ho0 reste en vigueur.

- Aucun SQL dans le delta (supabase/ inchangé depuis 1d0430e24) ; les droits restent ceux de mon verdict qrjy (santé fermée).
- src/modules/chat/einreichenZiel.js : son blob est IDENTIQUE à celui de ae770590c (7c20b6a40…). La parité des exports est vérifiée par import, avant contre après : TEAM_DISPOSITION, EINREICHEN_ZIEL et einreichenAbteilung (7 arts, plus une inconnue) donnent les mêmes valeurs.
- Banc croisé : le relâchement de ② est correct. Une UI sans champ « abteilung » lit einreichenAbteilung(id), c'est-à-dire la même table. ① (art inconnue du serveur) reste strict.
- Rejeu sur 90146f583 : team-chat-t2, droits-fuites et chat donnent 46 fichiers, 564 verts et 2 muets (kreuz, einreichen.js absent).
- CONDITION DE TRAIN (inchangée) : T2-a et T2 droits ne partent ensemble que si t2b-einreichen-kreuz est VERT sur l'arbre fusionné, avec la tête T2-a qui importe einreichenAbteilung et la clé schicht_tausch. Sur ae770590c, ce banc est encore ROUGE (2).

