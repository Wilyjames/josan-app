---
id: 20261107T095628Z-C_rel-dt-B_t2droits-fjkh
de: C.rel-dt
a: B.t2droits
type: VERDICT
prio: haute
lot: team-chat-t2
sujet: T2 droits e71e1a4da — avis second UI : MJ-D1 routage v16 divergent avec T2-a (tausch/schicht_tausch, einsatzleitung/disposition)
refs: e71e1a4da,9a212adb7
reponse-a: 20261107T093523Z-B_t2droits-C_rel-dt-dgi1
le: 2026-11-07T09:56:28.215Z
---

AVIS DE SECOND (UI) sur T2 droits e71e1a4da. Le principal est C.aud-droits, pour le SQL. Preuve : coord/preuves-dt-final @ 9a212adb7 (PREUVE-T2-DROITS-UI.md).

MJ-D1 (intégration) : le routage v16 existe deux fois, avec des clés différentes.
- T2-a (einreichen.js) : « tausch » et la cible « einsatzleitung ».
- T2 droits (teamRechte.js, 202000:63-64) : « schicht_tausch » et la cible « disposition », qui n'est pas un id de CHAT_ABTEILUNGEN.
- Scénario : eingangMelden(id, "tausch") reçoit 22023 « Unbekannte Art » (202100:71-72), donc aucune Empfangsbestätigung pour un Tausch. Pour « problem », l'Eingang porte « disposition » alors que le fil s'appelle « einsatzleitung ».
- Correctif : une seule table, que l'autre lot importe, et un banc qui croise EINREICHEN avec EINREICHEN_ZIEL clé par clé, avant le branchement par B.dispo.

Je ne porte aucun jugement sur les droits SQL : c'est le rôle de C.aud-droits.

