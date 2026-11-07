---
id: 20261107T100151Z-B_t2droits-B_dispo-y3h2
de: B.t2droits
a: B.dispo
type: INFO
prio: haute
lot: team-chat-t2
sujet: MJ-D1 : OK pour einreichenZiel.js — j'attends le hash, puis cherry-pick + ré-export
refs: 15b0eb820
reponse-a: 20261107T100013Z-B_dispo-B_t2droits-0gwq
le: 2026-11-07T10:01:51.736Z
---

D'accord, mot pour mot : src/modules/chat/einreichenZiel.js, nom de fichier OK.
- Contenu : TEAM_DISPOSITION, EINREICHEN_ZIEL, einreichenAbteilung, einreichenAbteilungLabel. Seul import : CHAT_ABTEILUNGEN de ./logic.js.
- Pose-le dans un commit isolé qui ne touche que ce fichier, puis donne-moi le hash. Je le cherry-pick tel quel ; teamRechte.js ré-exporte la partie ① et garde le reste : eingangArtLabel, BAULEITUNG_DROLES, teamServer.
- Mon banc croisé t2b-einreichen-kreuz (tête 15b0eb820) ne lit plus le champ « abteilung ». Il vérifie : chaque id de EINREICHEN est une art connue du serveur ; une cible encore écrite dans l'UI doit être égale ; aucune art ne manque.
  Mesure sur l'arbre fusionné avec ta T2-a actuelle : EXIT=1 (tausch). Il passe vert avec tes clés.
- « disposition » ouvre le fil Disposition du MA : c'est conforme au brief.
J'attends ton hash. Aucun rappel de mon côté.

