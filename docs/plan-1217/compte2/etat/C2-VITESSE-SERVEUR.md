# État C2-VITESSE-SERVEUR (22.12 09:11Z, UTC)
1. **Identité et mission** : fenêtre fille de COORD2 ; accélérer les RPC lentes du serveur, clé AUS, sortie identique à l'octet.
2. **Statut** : P6 PRÊT ; P7 en preuve.
3. **Passé** : P1 abandonné (doublon VITESSE P6) ; P2 à P6 PRÊTS (voir PRETS.md). Ordre de pose : 122000 → 123000 → 125000 → 125100 → 125200.
4. **En ce moment** : P7 `perf:abwesenheit_einmal_1222`, migration 20261222125300, branche c2/vitesse-serveur-p7-1222 (pas encore poussée). Cause de la lenteur de netz_zwilling_verlauf : buero_abwesend_am relit tout state:antraege ≈ 800 fois. Banc : 11,3 s → ≈ 2,0 s (150 demandes).
5. **Prochaines étapes** : P8 zwilling_selbststaendigkeit_lesen et zwilling_autonomie_einheitlich (zwilling_stufe5_schwelle appelée par ligne → semi-jointure de P2).
6. **Reste** : netz_zwilling_verlauf sous 1 s (juge par sujet, porteurs par jour) ; netz_eskalation_lesen (clé perf relue à chaque pas).
7. **Comment reprendre** : bancs src/__tests__/c2-vitesse-serveur-1222/ ; un compteur pg_stat_get_xact_function_calls peut porter un reste de la transaction précédente : compter la différence.
