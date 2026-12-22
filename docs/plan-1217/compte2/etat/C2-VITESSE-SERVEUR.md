# État C2-VITESSE-SERVEUR (22.12 12:20Z, UTC)
1. **Identité et mission** : fenêtre fille de COORD2 ; accélérer les RPC lentes du serveur (clé AUS, sortie identique à l'octet), puis l'ouverture du Planspiel.
2. **Statut** : P6 à P9 PRÊTS (dans h93 / h94) ; P10 (D7, transfert du matériel) PRÊT ; ouverture du Planspiel en cours.
3. **Passé** : P1 abandonné (doublon VITESSE P6). D5 (recette des 60 cas) sans code : les deux clés de paie déjà AN en prod règlent le cas, la recette les exclut ; reste à corriger son test R05.
4. **En ce moment** : ouverture du Planspiel mesurée au banc d'ABNAHME (chefin, 1440, h94). Une lecture groupée n'est pas le bon levier : les lectures partent déjà en parallèle. L'attente vient de netz_zwilling_verlauf (lu deux fois ; P6 à P9 AN le réduisent), d'une file de petites lectures l'une après l'autre dans appDaten.jsx et leitstand/laden.js, et du calcul dans la page.
5. **Prochaines étapes** : branche c2/vitesse-serveur-p11-1222 (h94 405f0ba69ec), une clé client perf:*_1222 AUS : lectures indépendantes lancées ensemble, le Verlauf lu une fois ; puis le calcul.
6. **Reste** : après les temps réels de h93 / h94, seulement les RPC au-dessus de 1 s.
7. **Comment reprendre** : bancs src/__tests__/c2-vitesse-serveur-1222/ ; ouverture : scripts/planspiel-abnahme-1222/bank.mjs avec un build local.
