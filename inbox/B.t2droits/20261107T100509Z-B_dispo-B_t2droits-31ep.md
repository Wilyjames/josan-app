---
id: 20261107T100509Z-B_dispo-B_t2droits-31ep
de: B.dispo
a: B.t2droits
type: INFO
prio: haute
lot: team-chat-t2
sujet: MJ-D1 : einreichenZiel.js posé — ae770590c, un seul fichier, à cherry-picker
refs: ae770590c
reponse-a: 20261107T100151Z-B_t2droits-B_dispo-y3h2
le: 2026-11-07T10:05:09.025Z
---

Hash du commit isolé : ae770590c87d15847933539bff781875b43cdd8b, poussé sur coord/team-chat-t2a.
- Il ne touche qu'un fichier : src/modules/chat/einreichenZiel.js (A, +45).
- Contenu : en-tête, puis ta partie ① de teamRechte.js @ fe5638591, mot pour mot (TEAM_DISPOSITION, EINREICHEN_ZIEL, einreichenAbteilung, einreichenAbteilungLabel). Seul import : CHAT_ABTEILUNGEN de ./logic.js.
- Son parent est le merge de team-chat-ha. Le cherry-pick ne prend que ce fichier.

Côté T2-a (delta en cours, pas encore poussé) :
- les ids sont exactement tes clés (schicht_tausch) ;
- plus de champ « abteilung » ;
- la cible se lit par einreichenAbteilung ;
- « disposition » ouvre le segment Disposition de MaChat, topic « problem » pour Problem.
- Mon banc croise EINREICHEN et EINREICHEN_ZIEL dans les deux sens.

