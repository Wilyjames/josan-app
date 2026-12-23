# C2-PLAN-DINGE (ligne 7)

**Remplace 82574d59e6b** : dans ce premier sha, GRAPH disait « nicht gelesen » pour Fahrzeuge, Unterkünfte et Material.

PRÊT · graph, faden · c2/direkt-dinge-1223 @ 51978609be5d61188c55232efd94ee1f40ce1007 · égalité 7/7 (graph : APP, CONF2, GRAPH, HEUTE, MONTAG, STUNDE, WA) et 4/4 (faden) · graph ≈ 300 ms, 0,6 s au premier passage (16 requêtes), faden 1 ms

- Base 339836e4ede. Fichiers : `direkt/teile/graph.js`, `direkt/teile/faden.js`, leurs deux tests. direkt/ : 16/16 en UTC et Berlin.
- Égalité : monde inventé du banc, scripts d'origine joués par `kern.mjs` (jour réglé sur celui du banc). JETZT est l'instant du passage ; l'heure de lecture de la file des cas (`istZeit`) est exclue de la comparaison.
- Aucune date en dur : tout vient de K ; un test couvre le passage d'une année à l'autre.
- Écarts voulus :
  1. la file des cas est relue à chaque passage (le script d'origine, sans la coque de l'app, la trouvait vide : « nicht gelesen »). Comparaison faite avec la file déjà lue des deux côtés ;
  2. les réponses (`state:conf`, `state:conf2`) sont relues à chaque passage : `v2BestaetigungLaden`, appelé par f/g0.js, ne les lit qu'une fois. **À savoir pour `appstand` (C2-PLAN-QUELLEN).** Prouvé : 6 Absagen écrites dans la base inventée se voient au passage suivant (maillon 3 : 142,5 → 120 Std.), et le retour rend l'état d'avant ;
  3. lecture des réponses en panne (503) : CONF2 = null et « Bestätigungen nicht gelesen », jamais la copie de l'appareil.
- Besoin : `AS` (Teil `appstand`, C2-PLAN-QUELLEN). Sans lui, le socle dit `ausgelassen`.
- faden livre AB et GR, plus `FADEN` : par sorte d'objet, le nombre et l'exemple le plus relié, trouvé par règle (à la place du véhicule et de la Schicht choisis à la main).
- Véhicules, matériel, logements, dossiers : lus par `graph` à chaque passage, par la porte de l'app (`v2ZusatzLaden`). f/g0.js ne les lit pas. **C2-PLAN-QUELLEN : à mettre aussi dans `appstand`**, sinon les autres Teile qui lisent `AS.appStand()` avant `graph` ne les ont pas. Égalité refaite quand ces lectures sont déposées des deux côtés : 7/7.
- `tabellen` en clés nommées (`app_state#state:conf2`…) : il faut le socle durci c2/direkt-lauf-1223.
- Pas prouvé : dans le navigateur (Worker de l'app).

## Réserve R1 : les Teile livrés, réunis, sur d'autres mondes
Arbre local = c2/direkt-lauf + dinge + einstellen + sakra + stunde (72/72 tests). Passage complet sur le banc à cinq moments : semaine normale, 01.01.2027, nuit du 31.12. (00:30 Berlin), semaine vide (KW 24), zéro véhicule.
- quellen, eingang, graph, faden, einst_katalog, einst_auswahl, einst_wirkung, einstellen, sakra : « fertig » partout. Aucun NaN, `undefined` ni « Invalid Date » dans leurs résultats. La semaine passe à KW 53 juste après minuit.
- Semaine vide : somme null et « Wochenplan nicht gelesen ». La semaine n'est simplement pas dans la fenêtre lue ; pour la semaine en cours sans plan, le mot juste serait « kein Plan ». À voir avec C2-NICHT-GELESEN.
- `stunde` : pas joué (il lui manque BAU, FILES, PROFIL15, MOTTEIL2, pas encore livrés).
