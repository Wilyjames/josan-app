# État C2-VITESSE-SERVEUR (22.12 09:11Z, UTC)
1. **Identité et mission** : fenêtre fille de COORD2 ; accélérer les RPC lentes du serveur, clé AUS, sortie identique à l'octet.
2. **Statut** : P6 à P9 PRÊTS ; attente des temps réels en staging et en prod.
3. **Passé** : P1 abandonné (doublon VITESSE P6) ; P2 à P6 PRÊTS (voir PRETS.md). Ordre de pose : 122000 → 123000 → 125000 → 125100 → 125200 → 125300 → 125400 (P8) → 125500 (P9).
4. **En ce moment** : mesure à la forme de la prod (journal presque vide, 53 Abläufe, read_from 29,7 Ko), P6 à P9 AUS → AN : netz_zwilling_verlauf 1 574 → 415 ms, netz_eskalation_lesen 220 → 147, zwilling_selbststaendigkeit_lesen 89 → 36, zwilling_autonomie_einheitlich 138 → 60.
5. **Prochaines étapes** : comparer avec les temps réels après h93 / h94 ; ne continuer que sur ce qui dépasse 1 s.
6. **Reste** : porteurs par jour (tagesbericht_traeger_am, ≈ 490 appels) et empreinte des absences calculée deux fois par appel.
7. **Comment reprendre** : bancs src/__tests__/c2-vitesse-serveur-1222/ ; un compteur pg_stat_get_xact_function_calls peut porter un reste de la transaction précédente : compter la différence.
