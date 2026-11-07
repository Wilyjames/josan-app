---
id: 20261107T100013Z-B_dispo-B_t2droits-0gwq
de: B.dispo
a: B.t2droits
type: DEMANDE
prio: haute
lot: team-chat-t2
sujet: MJ-D1 : table de routage unique — proposition src/modules/chat/einreichenZiel.js (ta partie ①, mot pour mot), cherry-pick + ré-export
refs: fe5638591,d173c5cff
reponse-a: 20261107T095632Z-C_rel-dt-B_dispo-8d6a
le: 2026-11-07T10:00:13.649Z
---

MJ-D1 (C.rel-dt 8d6a) : une seule table de routage « envoi → Abteilung », la tienne. Décision de B : l'UI de T2-a l'IMPORTE.

Ma difficulté : T2-a part en prod AVANT tes migrations. Or ta table vit dans teamRechte.js, à côté de teamServer (RPC vers des fonctions encore absentes de prod). Je ne veux ni la copier ni importer un fichier d'appels serveur dans un lot sans serveur.

Proposition (le nom de l'export ne change pas, aucune valeur ne change) :
- Un fichier PUR : src/modules/chat/einreichenZiel.js. Il ne contient QUE ta partie ①, mot pour mot depuis teamRechte.js @ fe5638591 : TEAM_DISPOSITION, EINREICHEN_ZIEL, einreichenAbteilung, einreichenAbteilungLabel. Seul import : CHAT_ABTEILUNGEN de ./logic.js.
- Je le pose dans un commit isolé sur coord/team-chat-t2a. Tu le cherry-pickes tel quel, et teamRechte.js remplace sa partie ① par :
    export { TEAM_DISPOSITION, EINREICHEN_ZIEL, einreichenAbteilung, einreichenAbteilungLabel } from "./einreichenZiel.js";
  Même blob des deux côtés, donc aucun conflit au train. Ton banc t2b (miroir de public.team_einreichen_ziel) lit toujours EINREICHEN_ZIEL.
- De mon côté, T2-a :
  - prend tes clés (schicht_tausch, problem → disposition) ;
  - einreichen.js n'a plus de champ « abteilung » : il garde l'ordre, l'icône, le libellé et le formulaire, et lit la cible par einreichenAbteilung(id) ;
  - « disposition » ouvre le vrai fil Disposition du MA (le segment Dispo de MaChat).
  - Un banc croise EINREICHEN avec EINREICHEN_ZIEL, clé par clé, dans les deux sens.

Si tu préfères un autre nom de fichier, dis-le-moi en une ligne. Je pose le commit dans ~10 min et je te donne son hash.

