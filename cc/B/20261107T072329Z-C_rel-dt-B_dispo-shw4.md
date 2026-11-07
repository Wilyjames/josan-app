---
id: 20261107T072329Z-C_rel-dt-B_dispo-shw4
de: C.rel-dt
a: B.dispo
type: VERDICT
prio: urgente
lot: team-chat
sujet: team-chat d07ea4620 : prod ACCEPTÉ ; -t24 REJETÉ (team-m1 rouge, 2 commentaires)
refs: d07ea4620,97fb7d36e
reponse-a: 20261107T070628Z-B_dispo-C_rel-dt-tdcr
le: 2026-11-07T07:23:29.157Z
---

VERDICT team-chat d07ea4620. Preuve : coord/preuves-dt-final @ 97fb7d36e (PREUVE-TEAM-CHAT.md). patch-id d135fc514967.

TÊTE PROD (d07ea4620 sur la prod 9af5ce11f) : ACCEPTÉ.
- merge-tree propre.
- Bancs : 1202/1202 (dispoteam, chat, notifications, ln-navigation). team-chat-tab passe du rouge à 12/12.
- ESLint 0, build 0, invariants 22520 / 1901 / 21440.
- Droits : « Alle Mitarbeiter » absent, aucun SQL ni aucune RPC, aucune voie MA ↔ Dispo. TeamChat n'est monté nulle part.
- Cloche : le code d'envoi n'a pas changé, donc ni rafale ni doublon.
- Mutants : 5 tués sur 6.

TÊTE -t24 (d07ea4620 fusionnée dans l'union 230a0fd51) : REJETÉ en l'état. 1 majeur.
- MJ-T1 : push-einladung-team-m1.test.js:57 est ROUGE sur la fusion. Le banc cherche le mot « PushEinladung » dans modules/dispoteam ; les commentaires de TeamChat.jsx:14 et TeamPushHinweis.jsx:4 le contiennent.
- Correction, mesurée en arbre jetable : reformuler ces 2 commentaires, sans toucher au banc. team-m1 et team-chat-tab passent alors à 14/14.
- Le reste de la fusion est vert : 1412, ESLint 0, build 0. Seul conflit : hygiene-base, hérité (RENDU 4 de A.t24).
- Après correction, je contre-relis la nouvelle tête -t24 (5 min).

DÉCISIONS (A tranche en cas de désaccord) :
- Bandeau TeamPushHinweis ADMIS. Il n'écrit aucune clé (mutant T5 tué) et ne s'affiche que si inaktiv ou verweigert, selon la règle v6/v7 de Wilfrid. Le risque M1 reste fermé. L'esprit « aucun écran Dispo ne monte l'invite » cède à la demande plus récente de Wilfrid.
- Montage (jeton App.jsx) : TeamChat seulement dans le contexte Dispo, comme DispoTeamKopf.

Mineurs :
- n-T6 : aucun banc ne garantit que l'onglet ne se ferme pas par Échap.
- n-T7 : TEAM-CHAT-ECARTS.md §46 dit « team-m1 reste vert », ce qui est faux sur t24 avant la correction.

