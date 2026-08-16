# TEST-ULTIME — PERFORMANCE BUDGETS

Ne jamais inventer silencieusement un seuil métier.

Ordre :
1. Wortlaut explicite ;
2. budget produit déjà documenté ;
3. sinon baseline mesurée, même environnement, même volume, même viewport.

| mesure | écran/geste | données/volume | viewport | source du budget | baseline | budget | dernière mesure | état |
|---|---|---|---|---|---|---|---|---|

Mesures candidates :
- premier rendu ;
- interaction/drag/drop ;
- recalcul assistant ;
- recherche/filtre ;
- listes 200+ ;
- nombre de requêtes ;
- taille bundle/chunk ;
- state/KV ;
- export lourd.

A14 établit d'abord le contexte de mesure avant de juger une régression.
