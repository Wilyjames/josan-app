# État C2-VITESSE-SERVEUR (22.12 09:11Z, UTC)
1. **Identité et mission** : fenêtre fille de COORD2 ; accélérer les RPC lentes du serveur, clé AUS, sortie identique à l'octet.
2. **Statut** : P6 et P7 PRÊTS ; P8 en preuve.
3. **Passé** : P1 abandonné (doublon VITESSE P6) ; P2 à P6 PRÊTS (voir PRETS.md). Ordre de pose : 122000 → 123000 → 125000 → 125100 → 125200 → 125300 (P7).
4. **En ce moment** : P8 `perf:zwilling_stufe5_1222`, migration 20261222125400, branche c2/vitesse-serveur-p8-1222 (pas encore poussée). Banc : zwilling_selbststaendigkeit_lesen 85 → 32 ms, zwilling_autonomie_einheitlich 146 → 64 ms.
5. **Prochaines étapes** : P9 netz_zwilling_verlauf, le jugement de chaque sujet et les porteurs par jour.
6. **Reste** : netz_zwilling_verlauf sous 1 s (juge par sujet, porteurs par jour) ; netz_eskalation_lesen (clé perf relue à chaque pas).
7. **Comment reprendre** : bancs src/__tests__/c2-vitesse-serveur-1222/ ; un compteur pg_stat_get_xact_function_calls peut porter un reste de la transaction précédente : compter la différence.
