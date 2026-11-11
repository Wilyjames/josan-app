# HOTFIX-TEAM-GLOCKE-1111 — « Les notifications des messages de Team doivent arriver à la cloche »

Branche : a/hotfix-team-glocke-1111 (partie de origin/coord/train-ecrans-5 @145305cc56).

## État
- 11.11 · RENDU. Cause : les groupes Team et le fil Alle n'écrivaient aucune cloche. Seule l'Unterweisung sonnait.
  Migration NEUVE 20261111428000, avec deux déclencheurs AFTER INSERT derrière glocke:team_gruppe et glocke:team_alle (AUS par défaut).
  Le lien de la cloche ouvre maintenant le bon fil : dtZielFaden dans KommTeam. Banc : src/__tests__/hotfix-team-glocke-1111 (rouge avant, vert après).
  Bancs chat, dispoteam, notifications et hotfix-* au vert. npm run build à 0.
