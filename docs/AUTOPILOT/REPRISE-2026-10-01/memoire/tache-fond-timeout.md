---
name: tache-fond-timeout
description: "Le paramètre timeout de l'outil Bash ne tue pas une tâche run_in_background ; un premier plan qui dépasse est basculé en arrière-plan, pas tué ; pour un travail de plusieurs heures, lancer en fond et armer un Monitor persistant sur le journal"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: ac1b5fb5-4b85-4cfd-b983-3a701b91bea9
  modified: 2026-09-11T08:27:28.232Z
---

11.09.2026, LAUF 2 du Vollunternehmenstest (14 jours à rejouer, plusieurs heures). Mesuré dans la session : une commande de premier plan qui dépasse ses 120 s est « moved to the background » (pas tuée) ; des tâches lancées avec `run_in_background` et un timeout de 3 600 000 ms ont tourné 25 minutes sans incident ; le rejeu lancé avec 600 000 ms n'a pas été interrompu au bout de dix minutes.

**Why:** hésiter à lancer un travail long par peur du timeout, ou le relancer « pour être sûr », rejoue des gestes idempotents mais coûte des heures et sème le doute dans les registres.

**How to apply:**
- Travail long : `run_in_background: true`, sortie redirigée dans un fichier du scratchpad (`EXIT=$?` lu dans le fichier, jamais dans un tube).
- Suivi sans sondage : `Monitor` persistant sur le journal (`tail -n 0 -F fichier | grep --line-buffered -E "^===== |_EXIT=|Error"`), une notification par jour de campagne et à la fin.
- Ne jamais dormir en premier plan (`sleep` bloqué) : une boucle `until grep -q … ; do sleep 2; done` en arrière-plan rend UNE notification quand la condition est vraie.
- Un arrêt par TaskStop tue le bash mais pas forcément la descendance node/Chrome : après un arrêt forcé, vérifier `ps -ef | grep tag.mjs` et les écluses `CHROME-<profil>` avant de relancer.
Lié : [[enchainement-sans-pause]], [[deploiement-code-sortie]], [[port-ouvert-navigateur-mort]].
