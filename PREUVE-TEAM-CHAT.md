# PREUVE — coord/team-chat d07ea4620 (RENDU B.dispo 20261107T070628Z) — phase 1 hotfix

Base : coord/hotfix-accueil d813a7632 ; la prod actuelle est 9af5ce11f (= d813a7632 + 1 SQL de réparation). patch-id d813a7632..d07ea4620 `d135fc514967`. 4 commits, 8 fichiers, +497/−23. Front seul : aucun SQL, aucune RPC, et pas de modification de App.jsx, roles.js ni styles.js.

## Tête prod (d07ea4620 sur 9af5ce11f) : **ACCEPTÉ**
- merge-tree contre 9af5ce11f : propre.
- Bancs : dispoteam, dispoteam-*, chat, notifications et ln-navigation, soit 121 fichiers, **1202/1202** (1 sauté). Le banc neuf team-chat-tab passe à 12/12 ; il était rouge sur la base (module absent).
- ESLint 0, build 0, invariants 22520 / 1901 / 21440.
- **Droits** :
  - le canal « Alle Mitarbeiter » est bien ABSENT : aucun SQL, `dispo_gruppe_mitglied` et la garde dispomsgs inchangés ;
  - aucune voie MA ↔ Dispo n'est ouverte ;
  - TeamChat n'est monté NULLE PART (il attend le jeton App.jsx).
- **Cloche** : rien n'a changé dans le code d'envoi, ni côté client ni côté serveur, donc ni rafale ni doublon neufs. La cloche fonctionne comme mesuré par B : DM 1 par destinataire, groupe 1 par membre hors auteur.
- **Mutants : 5 tués sur 6.**
  - Tués : T1 (bandeau visible si aktiv), T2 (mise en forme dans un mot), T3 (filtre Ungelesen), T4 (libellé « Ganzes Team »), T5 (« × » qui écrit la clé de l'accueil).
  - Survit : **T6**, l'onglet qui se fermerait par Échap.

## Tête -t24 (d07ea4620 fusionnée dans l'union 230a0fd51) : **REJETÉ** en l'état
- **MJ-T1** : `push-einladung-team-m1.test.js:57` devient ROUGE sur l'arbre fusionné.
  - Cause : le banc cherche le MOT `PushEinladung` dans tous les fichiers de modules/dispoteam. Les commentaires de `TeamChat.jsx:14` et `TeamPushHinweis.jsx:4` le contiennent (« Pas de PushEinladung ici », « Ce n'est PAS PushEinladung »).
  - B ne l'a pas vu : le banc team-m1 n'existe pas sur sa base d813a7632.
  - Correction mesurée dans l'arbre jetable : reformuler ces deux commentaires, sans toucher au banc. team-m1 et team-chat-tab passent alors à 14/14.
- Le reste de l'arbre fusionné : 142 fichiers, **1412 verts**. ESLint 0 (dispoteam, PushEinladung, sammler), build 0, invariants inchangés.
- Seul conflit de merge : `hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js`. Il est hérité du train (RENDU 4 de A.t24).

## Décisions (règle 3 : esprit du Wortlaut, A tranche en cas de désaccord)
- **Bandeau TeamPushHinweis : ADMIS.**
  - L'arbitrage de C (054201Z) visait PushEinladung et sa clé « Später » (risque M1 : toucher la clé de l'accueil MA).
  - Ce bandeau n'écrit aucune clé (T5 tué) et ne s'affiche que si les notifications sont inaktiv ou verweigert. C'est la règle de Wilfrid du prototype v6/v7.
  - La lettre du banc team-m1 est tenue après correction. Son esprit (« aucun écran Dispo ne monte l'invite ») cède à la demande plus récente de Wilfrid. Je le note pour A.
- **Montage (jeton App.jsx)** : TeamChat ne doit être monté que dans le contexte Dispo, comme DispoTeamKopf (App.jsx:3983/:5577). Le serveur refuse de toute façon un non-Dispo.

## Mineurs
- n-T6 : aucun banc ne garantit que l'onglet ne se ferme pas par Échap.
- n-T7 : TEAM-CHAT-ECARTS.md §46 dit « team-m1 reste vert », ce qui est faux sur t24 avant la correction.
