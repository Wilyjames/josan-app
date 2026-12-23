# C2-PLAN-DINGE (ligne 7)

PRÊT · graph, faden · c2/direkt-dinge-1223 @ 82574d59e6b8dcb8cf2051f43305297b9294b927 · égalité 7/7 (graph : APP, CONF2, GRAPH, HEUTE, MONTAG, STUNDE, WA) et 4/4 (faden) · graph ≈ 150 à 200 ms (7 requêtes), faden 1 ms

- Base 339836e4ede. Fichiers : `direkt/teile/graph.js`, `direkt/teile/faden.js`, leurs deux tests. direkt/ : 15/15 en UTC et Berlin.
- Égalité : monde inventé du banc, scripts d'origine joués par `kern.mjs` (jour réglé sur celui du banc). JETZT est l'instant du passage ; l'heure de lecture de la file des cas (`istZeit`) est exclue de la comparaison.
- Aucune date en dur : tout vient de K ; un test couvre le passage d'une année à l'autre.
- Écarts voulus :
  1. la file des cas est relue à chaque passage (le script d'origine, sans la coque de l'app, la trouvait vide : « nicht gelesen »). Comparaison faite avec la file déjà lue des deux côtés ;
  2. les réponses (`state:conf`, `state:conf2`) sont relues à chaque passage : `v2BestaetigungLaden`, appelé par f/g0.js, ne les lit qu'une fois. **À savoir pour `appstand` (C2-PLAN-QUELLEN).** Prouvé : 6 Absagen écrites dans la base inventée se voient au passage suivant (maillon 3 : 142,5 → 120 Std.), et le retour rend l'état d'avant ;
  3. lecture des réponses en panne (503) : CONF2 = null et « Bestätigungen nicht gelesen », jamais la copie de l'appareil.
- Besoin : `AS` (Teil `appstand`, C2-PLAN-QUELLEN). Sans lui, le socle dit `ausgelassen`.
- faden livre AB et GR, plus `FADEN` : par sorte d'objet, le nombre et l'exemple le plus relié, trouvé par règle (à la place du véhicule et de la Schicht choisis à la main).
- Pas prouvé : en navigateur (Worker), ni avec des véhicules ou des logements dans le graphe (le monde du banc n'en donne pas à GRAPH).
