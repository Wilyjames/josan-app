---
name: be-treiben-help-lance-un-tour
description: "be-treiben.mjs n'a pas de --help : tout argument inconnu lance un TOUR COMPLET sur le staging, en parallèle du tour en vol"
metadata:
  node_type: memory
  type: feedback
  originSessionId: fccced87-22ca-4882-8ef8-0327eb03354d
  modified: 2026-09-24T05:20:33.500Z
---

24.09 07:30 : pour « vérifier que be-treiben se charge » dans l'arbre d'intégration Temp/josan-integ-wt, j'ai lancé `node scripts/v10/kampagne/be-treiben.mjs --help`. Il n'y a pas d'aide : il a joué le Vorspiel, les semoirs, puis ouvert einsatzleiter pendant que le tour 6c jouait mitarbeiter → deux jeux d'écran ensemble (INDECIS assurés), registres SAAT écrits dans l'arbre d'intégration. Arrêté par TaskStop de la tâche de fond (le classifieur a refusé Stop-Process par PID).

**Why:** même piège que Bubblewrap (« --help EXÉCUTE », [[google-play-build]]) ; un conducteur de campagne n'est jamais un outil qu'on sonde par ses options.

**How to apply:** pour vérifier un .mjs de campagne, seulement `node --check` et `node -e "import('./x.mjs')"` (be-treiben : `import` exécute aussi, donc `--check` seul). Toute commande be-treiben / be-lauf / be-schluss en arrière-plan se lance avec un identifiant de tâche que TaskStop peut tuer. Voir [[agents-de-fond-mangent-la-ram]] (un seul jeu d'écran à la fois).
