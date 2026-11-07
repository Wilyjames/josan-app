# PREUVE — coord/team-chat-t2a d173c5cff (T2-a étape 2, v20 ; RENDU B.dispo zcy4) : **REJETÉ** (2 majeurs)

patch-id a9295e063..d173c5cff : `5dc3bdc6cded`, conforme à l'annonce. App.jsx reste à 22520 lignes ; ses 9 lignes de jeton sont annoncées. Aucun SQL.

## Mesures — arbre jetable : prod a9295e063 + bbce2589b (relevé K10 déjà recalé) + c1222845b + d173c5cff
- Merges propres.
- chat, ma, lib/navigation, r355, be-semoirs-310, r35, konf2-s37, n302/n303, kraftstoff, dispoteam, rappels-push : 186 fichiers, **2041/2041**.
- **Recalages de bancs** (r355, be-semoirs-310, r35, konf2-s37, n6) : relus un par un. Ils sont nommés, et aucun ne relâche une borne : chacun garde ou renforce l'assertion (antr et profil sortent de la barre mais gardent leur adresse et leur écran ; tank s'ajoute).
- Chaîne LAUF 4 complète : portes 0/0.
  - **profile ② : ROUGE.** Il était vert sur la même base sans d173c5cff.
  - kontrollen ⑦ : hérité.

## MJ-A1 — profile ② rougit à cause du lot
- La barre MA change : Tank entre ; antr et profil sortent. Le relevé `PROFILE-LAUF-4.json` (K10) n'est pas recalé.
- Le RENDU classe profile ② parmi les « 5 hérités sur a9295e063 nu ». C'est faux sur la base réelle de la prochaine pose : bbce2589b avait fermé profile ②, et c'est ce lot qui le rouvre.
- Correctif : recaler le relevé pour le profil MA, à la main, comme MJ-T2. Puis profile ② doit être vert après la chaîne, sans toucher au banc.

## MJ-A2 — l'écran « Anträge » n'a plus AUCUNE entrée visible pour le MA
- `App.jsx:20023/20039/20042` : l'onglet caché `antr` porte la liste des Anträge (leur statut), **MaStellungnahme** et **MaNkErklaerungen**.
- Hors de la barre, je n'ai trouvé dans l'app MA (L19700-21600) aucun bouton qui y mène. On n'y arrive que par l'adresse /ma/antr, une notification (tab:"antr") ou Einreichen (pour ln, tausch et vorschuss, qui ouvrent un formulaire).
- **Scénario** : un MA dont la notification de Stellungnahme a été lue, ou effacée, ne peut plus rédiger sa prise de position, ni voir où en est son Urlaubsantrag.
- n° 60 (« les menus sont sacrés, aucun retiré ») : la route est gardée, mais le menu disparaît sans remplaçant. Le RENDU le sait déjà : il propose « Für dich » (T2-g).
- Correctif minimal, au choix :
  - une entrée visible « Meine Anträge » (par exemple dans Profil, via l'avatar, ou en tête de Einreichen) ;
  - ou livrer T2-g dans la même pose.
- Un banc doit tenir cette entrée. **A tranche** s'il juge que v20 suffit sans entrée.

## Hors de ce verdict
- Les sondes navigateur à recaler par leurs propriétaires (ext11, be/…) : signalées par B, non jugées ici.
