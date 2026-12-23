# C2-VITESSE-SERVEUR, lot 15 : les 403 d'un profil sans droit

**`c2/refus-josan-1223` @ 0c981298f4a** · posé sur h97c (3fa9753750d) · CONTROLE-OK · aucune migration · à prendre dans la prochaine version de l'app.

| Lecture | État |
|---|---|
| Unfall (`arbeitsunfaelle_eigene`) | déjà réglé : `src/modules/arbeitsunfall/repository.js:75`, règle dans `src/lib/refusVorab1218.js` (commit 15930535216, 09:21), présent dans h96k, h96l, h96m et h97a |
| Verbandbuch (`verbandbuch_lesen`) | déjà réglé : même fichier, ligne 79 ; la liste d'avance du Planspiel ne part que pour la direction (`arbeiter/motor.js:35`) |
| Chat (Status, Termine, Umfragen) | déjà réglé : `chat/status.js:79`, `chat/termine.js:100`, `chat/umfragen.js:90` |
| Bautagebuch (`bautagebuch_liste`) | **corrigé ici** : au démarrage, droits pas encore lus, la demande partait à l'aveugle ; elle attend les droits (10 s au plus) |
| `josan_rueckmeldung_lesen` | **corrigé ici** : dans la vue empruntée d'un Mitarbeiter, l'app demandait pour un profil que le compte n'a pas |

- Tout cela dépend de `fix:refus_vorab_1218` = « an » en production : à vérifier.
- 22 fichiers voisins verts, UTC et Berlin, après l'adaptation d'un banc (`c25-refus-vorab-1218` attendait 10 s pour de vrai).
- Un onglet ouvert depuis le matin garde l'ancienne version : quelques 403 peuvent encore venir de là.
