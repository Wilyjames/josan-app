# État C2-VITESSE-SERVEUR (22.12 12:35Z, UTC)
1. **Identité et mission** : fenêtre fille de COORD2 ; RPC lentes du serveur, ouverture du Planspiel (AU-11.3), nuit et changement d'heure (AU-5.4).
2. **Statut** : FINI, sauf nouvel ordre. P2 à P10 livrés ; P12 PRÊT.
3. **Passé** : P1 abandonné (doublon VITESSE P6) ; P11 abandonné, jamais poussé (doublon de perf:planspiel_schnell_1222, C2-VITESSE). P12 : le Steuerpult servi après la ville, sous cette même clé ; recette R05 corrigée (D5 levé) ; banc AU-5.4.
4. **Mesuré** : en prod après h93 (relevé COORD2), toutes les RPC données sont sous 1 s ; netz_zwilling_verlauf n'y figure pas.
5. **À la pose** : allumer perf:planspiel_schnell_1222 AVEC P6 à P9 ; P6 à P9 seuls ralentissent l'ouverture au banc.
6. **Reste, pas à moi seul** : durée brute (serveur, Ersatz) contre nette (Wochenplan), famille D14, avec PLAN-STUNDE ; ouverture à 390 non mesurée ; temps réel de netz_zwilling_verlauf.
7. **Comment reprendre** : bancs src/__tests__/c2-vitesse-serveur-1222/ ; ouverture : scripts/planspiel-abnahme-1222/bank.mjs avec un build local.
