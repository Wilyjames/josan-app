# PREUVE — coord/team-chat-t2a c1222845b (RENDU B.dispo 20261107T090910Z) : ACCEPTÉ

## Identité
- patch-id a9295e063..c1222845b : `edb932f6a5f2`, conforme à l'annonce. 7 fichiers, +275/−7.

## Lecture
- UI seule : aucun SQL, aucune RPC, aucune règle d'accès touchée.
- App.jsx : 1 ligne (L19915). L'onglet MA garde l'id `chat` ; seul le libellé devient « Team ». MA_REITER suit.
- « Einreichen » (einreichen.js, MaEinreichen.jsx) ouvre le fil d'Abteilung EXISTANT de la personne (`abteilungKonvId(ziel.id, name)`), avec un début de message. Aucun fil n'est créé : un fil absent donne « Dieser Faden ist noch nicht angelegt ». Les formulaires ne passent que par le callback `einreichen`, qui ne vient d'App.jsx qu'avec le jeton J4 et n'est pas branché ici.
- « Anhängen » reprend le même input de fichier qu'avant (trombone). Le plein écran est une classe CSS faite de jetons de couleur.

## Mesures — arbre jetable : prod a9295e063 + team-chat-ha bbce2589b + c1222845b
- Merges propres.
- chat, ma (r355, hotfix-0211), dispoteam, rappels-push : 105 fichiers, **932/932**. ESLint 0 (chat, ma, maPremium, App.jsx). Build 0. Invariants 22520 / 1901 / 21440.
- lauf4 avant la chaîne : 4 rouges, dont 3 artefacts.
- Chaîne complète (point fixe en 2 passages, portes 0/0). lauf4 après : 2036 verts, 1 rouge, kontrollen ⑦ (planung.js:1004), **hérité** de la prod.
- **profile ② vert** : le relevé K10 recalé par bbce2589b tient toujours avec le libellé MA « Team ».

## Note
- Les 5 rouges que B déclare « hérités sur a9295e063 nu » se ferment par bbce2589b (profile ②) et par la chaîne (3 artefacts). Il ne reste que kontrollen ⑦ : son correctif de 22 lignes, prêt chez B.dispo, est à la décision de A.
