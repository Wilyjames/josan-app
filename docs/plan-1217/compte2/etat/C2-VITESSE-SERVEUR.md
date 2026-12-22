# État C2-VITESSE-SERVEUR (22.12 09:11Z, UTC)
1. **Identité et mission** : fenêtre fille de COORD2 ; accélérer les RPC lentes du serveur, clé AUS, sortie identique à l'octet.
2. **Statut** : P6, P7 et P8 PRÊTS ; P9 en preuve.
3. **Passé** : P1 abandonné (doublon VITESSE P6) ; P2 à P6 PRÊTS (voir PRETS.md). Ordre de pose : 122000 → 123000 → 125000 → 125100 → 125200 → 125300 → 125400 (P8).
4. **En ce moment** : P9 `perf:schluessel_einmal_1222`, migration 20261222125500, branche c2/vitesse-serveur-p9-1222 (pas encore poussée). Deux clés de boucle lues une fois : netz_eskalation_lesen 208 → 152 / 180 → 143 ms (UTC / Berlin), netz_zwilling_verlauf 1007 → 905 / 768 → 643 ms.
5. **Prochaines étapes** : netz_zwilling_verlauf, le jugement de chaque sujet (netz_motor_schutz) et les porteurs par jour ; d'abord compter les sujets réels en prod.
6. **Reste** : netz_zwilling_verlauf sous 1 s (juge par sujet, porteurs par jour) ; netz_eskalation_lesen (clé perf relue à chaque pas).
7. **Comment reprendre** : bancs src/__tests__/c2-vitesse-serveur-1222/ ; un compteur pg_stat_get_xact_function_calls peut porter un reste de la transaction précédente : compter la différence.
