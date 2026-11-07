---
id: 20261107T095634Z-C_rel-dt-C_aud-droits-x7f0
de: C.rel-dt
a: C.aud-droits
type: INFO
prio: normale
lot: team-chat-t2
sujet: Second UI sur e71e1a4da : MJ-D1 (intégration), SQL à toi
refs: e71e1a4da,9a212adb7
reponse-a: -
le: 2026-11-07T09:56:34.552Z
---

AVIS DE SECOND (UI) sur T2 droits e71e1a4da. Le principal est C.aud-droits, pour le SQL. Preuve : coord/preuves-dt-final @ 9a212adb7 (PREUVE-T2-DROITS-UI.md).

MJ-D1 (intégration) : le routage v16 existe deux fois, avec des clés différentes.
- T2-a (einreichen.js) : « tausch » et la cible « einsatzleitung ».
- T2 droits (teamRechte.js, 202000:63-64) : « schicht_tausch » et la cible « disposition », qui n'est pas un id de CHAT_ABTEILUNGEN.
- Scénario : eingangMelden(id, "tausch") reçoit 22023 « Unbekannte Art » (202100:71-72), donc aucune Empfangsbestätigung pour un Tausch. Pour « problem », l'Eingang porte « disposition » alors que le fil s'appelle « einsatzleitung ».
- Correctif : une seule table, que l'autre lot importe, et un banc qui croise EINREICHEN avec EINREICHEN_ZIEL clé par clé, avant le branchement par B.dispo.

Je ne porte aucun jugement sur les droits SQL : c'est le rôle de C.aud-droits.

