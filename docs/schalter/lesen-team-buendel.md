# lesen:team_buendel

- **Clé** : `app_config.read_from["lesen:team_buendel"]` — allumée : `"an"`. Absente ou autre valeur : AUS.
- **Lecteur** : `src/modules/dispoteam/teamBuendel.js` (regroupeur posé sur `supabase.rest.fetch`), appelé par `kommServer.js`.
- **Serveur** : `supabase/migrations/20261111431000_team_buendel_lesen.sql` — fonction `team_buendel_lesen`
  (SECURITY INVOKER, un bloc par appel). Présente en prod (relevé du 17.11.2026). La clé y est absente.
- Lecture seule : aucune écriture ne change.

## AUS (défaut)
L'ouverture de Team lance 18 lectures RPC dans la même dizaine de millisecondes ; la file de 6 connexions du
navigateur les étale en 3 à 4 vagues (mesure M3.perf-team, 11.11.2026).

## AN
Les appels d'une liste FERMÉE de portes de lecture, partis dans la même fenêtre, sont envoyés en UNE requête
`team_buendel_lesen`. Chaque appelant reçoit sa part : le même corps que la porte seule, ou son erreur avec le
statut PostgREST. Une porte hors de la liste part comme avant.

## Banc
`src/modules/dispoteam/__tests__/perf-team-buendel-1111.test.js`.

## Retour arrière
Retirer la valeur : la requête repart telle quelle, rien n'est retenu.
